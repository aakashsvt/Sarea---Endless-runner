import * as THREE from "three";
import GameConfig from "../../../../static/Configs/GameConfig";

const TYPES = GameConfig.types;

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

        // Track last spawn Z per lane by lane index (prevents overlaps)
        this.laneLastZ = new Array(this.laneCount).fill(-Infinity);

        // patterns produce items with zOffset relative to baseZ
        this.patterns = {
            type3BeforeType1: (laneIndex) => [
                { category: "obstacle", type: "type3", laneIndex, zOffset: 0 },
                { category: "obstacle", type: "type1", laneIndex, zOffset: 1 },
            ],

            // Type4 repeated (3-4)
            type4Line: (laneIndex) => {
                const count = 3 + Math.floor(Math.random() * 2); 
                return Array.from({ length: count }, (_, i) => ({
                    category: "obstacle",
                    type: "type4",
                    laneIndex,
                    zOffset: i * 1,
                }));
            },

            // Type2 repeated (3-4)
            type2Line: (laneIndex) => {
                const count = 3 + Math.floor(Math.random() * 2);
                return Array.from({ length: count }, (_, i) => ({
                    category: "obstacle",
                    type: "type2",
                    laneIndex,
                    zOffset: i * 1,
                }));
            },

            // Coins (3-4)
            coinLine: (laneIndex) => {
                const count = 3 + Math.floor(Math.random() * 2);
                return Array.from({ length: count }, (_, i) => ({
                    category: "collectable",
                    type: TYPES.COLLECTABLE.COIN,
                    laneIndex,
                    zOffset: i * 1.5, // coins closer
                }));
            },
        };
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

    laneIndexToX(laneIndex) {
        const half = Math.floor(this.laneCount / 2);
        return (laneIndex - half) * this.laneWidth;
    }

    getFreeLaneIndex(baseZ, requiredSpacing = 8) {
        const candidates = [];
        for (let i = 0; i < this.laneCount; i++) {
            const lastZ = this.laneLastZ[i];
            if (Math.abs(lastZ - baseZ) > requiredSpacing) candidates.push(i);
        }
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    choosePatternName() {
        const r = Math.random();
        if (r < 0.25) return "type3BeforeType1";
        if (r < 0.5) return "type4Line";
        if (r < 0.75) return "type2Line";
        return "coinLine";
    }

    spawnPatternAt(baseZ) {
        const patternName = this.choosePatternName();
        const requiredSpacing = 10;
        const laneIndex = this.getFreeLaneIndex(baseZ, requiredSpacing);
        if (laneIndex === null) {
            return false;
        }

        const items = this.patterns[patternName](laneIndex);
        console.log(items);
        
        const maxZOffset = Math.max(...items.map((it) => it.zOffset));
        console.log(maxZOffset);
        
        this.laneLastZ[laneIndex] = baseZ - maxZOffset;

        for (const it of items) {
            const x = this.laneIndexToX(it.laneIndex);
            const z = baseZ - it.zOffset;

            if (it.category === "obstacle") {
                if (this.obstacleManagers.length === 0) continue;
                const manager = this.obstacleManagers[0];
                const obstacle = manager.factory.create(it.type);
                obstacle.spawn(x, z);
                this.scene.add(obstacle.model);
                this.entities.push(obstacle);
                this.segmentObstacleCount++;
            } else if (it.category === "collectable") {
                if (this.collectableManagers.length === 0) continue;
                const manager = this.collectableManagers[0];
                const collectable = manager.factory.create(it.type, new THREE.Vector3(x, 0, z));
                this.scene.add(collectable.model);
                this.entities.push(collectable);
                this.segmentCollectableCount++;
            }

            this.segmentEntitiesCount++;
        }
        return true;
    }

    update(delta) {
        this.updatePhase();

        const carZ = this.car.model.position.z;
        const visibleDistance = GameConfig.spawnValues.visibleDistance;
        const phaseConfig = this.getPhaseConfig();

        while (this.nextSpawnZ > carZ - visibleDistance) {
            // attempt to spawn a pattern at nextSpawnZ; if lane busy we skip this zone
            this.spawnPatternAt(this.nextSpawnZ);

            // move to next spawn zone; randomize spacing between pattern groups
            this.nextSpawnZ -= this.minSpacing + Math.random() * (this.maxSpacing - this.minSpacing);
        }

        // segment end logic: spawn a charger (single) if needed
        if (this.segmentEntitiesCount >= phaseConfig.totalEntities) {
            if (!this.chargerSpawned && this.collectableManagers.length > 0) {
                // try to find a lane to place a charger farther back so it doesn't overlap
                const chargerLaneIndex = this.getFreeLaneIndex(this.nextSpawnZ - 5, 12);
                if (chargerLaneIndex !== null) {
                    const x = this.laneIndexToX(chargerLaneIndex);
                    const manager = this.collectableManagers[0];
                    const type = Math.random() < 0.5
                        ? TYPES.COLLECTABLE.SLOW_CHARGER
                        : TYPES.COLLECTABLE.FAST_CHARGER;
                    const charger = manager.factory.create(type, new THREE.Vector3(x, 0, this.nextSpawnZ - 5));
                    if (charger) {
                        this.scene.add(charger.model);
                        this.entities.push(charger);
                        this.chargerSpawned = true;
                    }
                }
            }

            // reset segment counters
            this.segmentEntitiesCount = 0;
            this.segmentObstacleCount = 0;
            this.segmentCollectableCount = 0;
            this.chargerSpawned = false;
        }

        // --- Collision + cleanup ---
        const carBB = new THREE.Box3().setFromObject(this.car.model);

        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            e.update?.(delta);

            let collided = false;

            // support both boundingSphere and boundingBox for entities
            if (e.boundingSphere) {
                collided = carBB.intersectsSphere(e.boundingSphere);
            } else if (e.boundingBox) {
                collided = carBB.intersectsBox(e.boundingBox);
            }

            if (collided) {
                e.onCollect?.(this.car);
                e.onCollision?.(this.car);
                this.scene.remove(e.model);
                if (e.bubble) this.scene.remove(e.bubble);
                this.entities.splice(i, 1);
                continue;
            }

            // cleanup far entities (in front of car)
            if (e.model.position.z > carZ + this.cleanupDistance) {
                this.scene.remove(e.model);
                if (e.bubble) this.scene.remove(e.bubble);
                this.entities.splice(i, 1);
            }
        }
    }
}
