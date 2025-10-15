import * as THREE from "three";
import GameConfig from "../../../../static/Configs/GameConfig";

const TYPES = GameConfig.types; // shorthand for readability

export default class SpawnManager {
    constructor(car, scene) {
        this.scene = scene;
        this.car = car;
        this.entities = [];
        this.managers = [];

        const { laneData, spawnValues } = GameConfig;

        this.laneCount = laneData.laneCount;
        this.laneWidth = laneData.laneWidth;

        this.minSpacing = spawnValues.minSpacing;
        this.maxSpacing = spawnValues.maxSpacing;
        this.segmentLength = spawnValues.segmentLength;
        this.cleanupDistance = spawnValues.cleanupDistance;

        this.startOffset = spawnValues.startOffset;
        this.nextSpawnZ = -this.startOffset;

        this.startTime = performance.now();
        this.phase = "easy";

        this.segmentEntitiesCount = 0;
        this.segmentObstacleCount = 0;
        this.segmentCollectableCount = 0;
        this.chargerSpawned = false;

        this.obstacleManagers = [];
        this.collectableManagers = [];
    }

    registerManager(manager, type) {
        manager.spawnType = type;
        this.managers.push(manager);

        if (type === TYPES.SPAWN.OBSTACLE) this.obstacleManagers.push(manager);
        else if (type === TYPES.SPAWN.COLLECTABLE) this.collectableManagers.push(manager);
    }

    updatePhase() {
        const elapsed = (performance.now() - this.startTime) / 1000;
        const phases = GameConfig.phaseConfig;

        if (elapsed < phases.easy.duration) this.phase = "easy";
        else if (elapsed < phases.medium.duration) this.phase = "medium";
        else this.phase = "hard";
    }

    getPhaseConfig() {
        return GameConfig.phaseConfig[this.phase];
    }

    getCollectableType() {
        const rates = GameConfig.collectableSpawnRates[this.phase];
        const r = Math.random() * 100;
        let sum = 0;
        for (const [type, chance] of Object.entries(rates)) {
            sum += chance;
            if (r < sum) return type;
        }
        return TYPES.COLLECTABLE.COIN;
    }

    getFreeLaneX() {
        const half = Math.floor(this.laneCount / 2);
        const lane = Math.floor(Math.random() * this.laneCount);
        return (lane - half) * this.laneWidth;
    }

    spawnSingleEntity(z) {
        const phaseConfig = this.getPhaseConfig();
        const total = phaseConfig.totalEntities;
        const targetObstacleCount = Math.floor(total * phaseConfig.obstacleRatio);
        const targetCollectableCount = total - targetObstacleCount;

        if (this.segmentEntitiesCount >= total) return;

        let isObstacle = false;
        if (this.segmentObstacleCount < targetObstacleCount && this.segmentCollectableCount < targetCollectableCount) {
            const currentRatio = this.segmentObstacleCount / (this.segmentEntitiesCount || 1);
            if (currentRatio < phaseConfig.obstacleRatio) isObstacle = true;
        } else if (this.segmentObstacleCount < targetObstacleCount) {
            isObstacle = true;
        }

        let entity = null;
        const x = this.getFreeLaneX();

        if (isObstacle && this.obstacleManagers.length > 0) {
            const manager = this.obstacleManagers[Math.floor(Math.random() * this.obstacleManagers.length)];
            entity = manager.spawnEntity(x, z);
            if (entity) this.segmentObstacleCount++;
        } else if (!isObstacle && this.collectableManagers.length > 0) {
            const type = this.getCollectableType();
            if ([TYPES.COLLECTABLE.SLOW_CHARGER, TYPES.COLLECTABLE.FAST_CHARGER].includes(type)) {
                this.chargerSpawned = true;
            }

            const manager = this.collectableManagers[0];
            entity = manager.factory.create(type, new THREE.Vector3(x, 0, z));
            if (entity) this.segmentCollectableCount++;
        }

        if (entity) {
            this.scene.add(entity.model);
            this.entities.push(entity);
            this.segmentEntitiesCount++;
        }
    }

    update(delta) {
        this.updatePhase();

        const carZ = this.car.model.position.z;
        const visibleDistance = GameConfig.spawnValues.visibleDistance;

        while (this.nextSpawnZ > carZ - visibleDistance) {
            this.spawnSingleEntity(this.nextSpawnZ);
            this.nextSpawnZ -= this.minSpacing + Math.random() * (this.maxSpacing - this.minSpacing);
        }

        const phaseConfig = this.getPhaseConfig();
        if (this.segmentEntitiesCount >= phaseConfig.totalEntities) {
            if (!this.chargerSpawned && this.collectableManagers.length > 0) {
                const x = this.getFreeLaneX();
                const manager = this.collectableManagers[0];
                const type = Math.random() < 0.5
                    ? TYPES.COLLECTABLE.SLOW_CHARGER
                    : TYPES.COLLECTABLE.FAST_CHARGER;
                const charger = manager.factory.create(type, new THREE.Vector3(x, 0, this.nextSpawnZ - 5));
                if (charger) {
                    this.scene.add(charger.model);
                    this.entities.push(charger);
                }
            }

            this.segmentEntitiesCount = 0;
            this.segmentObstacleCount = 0;
            this.segmentCollectableCount = 0;
            this.chargerSpawned = false;
        }

        const carBB = new THREE.Box3().setFromObject(this.car.model);

        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            e.update?.(delta);

            let collided = false;

            // --- Check based on bounding type ---
            if (e.boundingSphere) {
                collided = carBB.intersectsSphere(e.boundingSphere);
            } 
            else if (e.boundingBox) {
                collided = carBB.intersectsBox(e.boundingBox);
            }

            // --- Handle collision ---
            if (collided) {
                e.onCollect?.(this.car);
                e.onCollision?.(this.car);
                this.scene.remove(e.model);
                if (e.bubble) this.scene.remove(e.bubble);
                this.entities.splice(i, 1);
                continue;
            }

            // --- Cleanup far entities ---
            if (e.model.position.z > carZ + this.cleanupDistance) {
                this.scene.remove(e.model);
                if (e.bubble) this.scene.remove(e.bubble);
                this.entities.splice(i, 1);
            }
        }
    }
}
