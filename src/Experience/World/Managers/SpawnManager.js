import GameConfig from "../../Configs/GameConfig"
import * as THREE from "three"

export default class SpawnManager {
    constructor(car, scene) {
        this.scene = scene
        this.car = car
        this.entities = []
        this.managers = []

        this.laneCount = GameConfig.laneData.laneCount
        this.laneWidth = GameConfig.laneData.laneWidth
        this.minSpacing = GameConfig.spawnValues.minSpacing
        this.maxSpacing = GameConfig.spawnValues.maxSpacing
        this.startOffset = GameConfig.spawnValues.startOffset
    }

    registerManager(manager) {
        this.managers.push(manager)
    }

    getFreeLaneZ() {
        const half = Math.floor(this.laneCount / 2)
        const lane = Math.floor(Math.random() * this.laneCount)
        const x = (lane - half) * this.laneWidth

        const carZ = this.car.model.position.z
        const spacing = this.minSpacing + Math.random() * (this.maxSpacing - this.minSpacing)
        // new → place much farther ahead (positive direction if car moves forward -Z)
        const z = carZ - this.startOffset - spacing * 2
        console.log('Free lane Z:', z);
        return { x, z }
    }


    isPositionOccupied(x, z, radius = 5) {
        for (const e of this.entities) {
            const p = e.model.position
            const dx = p.x - x
            const dz = p.z - z
            if (Math.sqrt(dx * dx + dz * dz) < radius) return true
        }
        return false
    }

    spawnFromManagers() {
        // Difficulty scaling based on runtime
        if (!this.startTime) this.startTime = performance.now()
        const elapsed = (performance.now() - this.startTime) / 1000

        let obstacleChance = 0.6
        let collectableChance = 0.4
        if (elapsed > 30) { obstacleChance = 0.75; collectableChance = 0.25 }
        if (elapsed > 90) { obstacleChance = 0.85; collectableChance = 0.15 }

        // Randomly decide type
        const isCollectable = Math.random() < collectableChance
        const targetManagers = this.managers.filter(m =>
            isCollectable ? m.constructor.name.includes('Collectable')
                : m.constructor.name.includes('Obstacle')
        )

        if (targetManagers.length === 0) return

        // Choose random manager within that type
        const manager = targetManagers[Math.floor(Math.random() * targetManagers.length)]
        if (!manager.shouldSpawn()) return

        let x, z, attempt = 0
        do {
            const pos = this.getFreeLaneZ()
            x = pos.x
            z = pos.z
            attempt++
        } while (this.isPositionOccupied(x, z, 3) && attempt < 10)

        if (attempt >= 10) return

        const entity = manager.spawnEntity(x, z)
        if (!entity) return

        this.scene.add(entity.model)
        this.entities.push(entity)
    }


    update(delta) {
        const carZ = this.car.model.position.z
        const carBB = new THREE.Box3().setFromObject(this.car.model)

        this.spawnFromManagers()

        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i]
            e.update?.(delta)

            if (e.boundingBox && carBB.intersectsBox(e.boundingBox)) {
                if (e.onCollect) e.onCollect(this.car)
                else if (e.onCollision) e.onCollision(this.car)
                this.scene.remove(e.model)
                this.entities.splice(i, 1)
                continue
            }

            if (e.model.position.z > carZ + 10) {
                this.scene.remove(e.model)
                this.entities.splice(i, 1)
            }
        }
    }
}
