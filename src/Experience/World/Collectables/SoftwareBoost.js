import * as THREE from 'three'
import Experience from '../../Experience.js'
import GameConfig from '../../Configs/GameConfig.js'

export default class SoftwareBoost {
    constructor(position) {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.resource = this.resources.items.wrenchModel
        this.position = position
        this.maxSoftwareUpdateTime = GameConfig.softwareBoostConfig.maxSoftwareUpdateTime
        this.type = "softwareBoost"
        this.rotationSpeed = 0.03
        this.setModel()
        this.boundingBox = new THREE.Box3().setFromObject(this.model)
        this.active = true
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.model.scale.set(0.08, 0.08, 0.08)
        this.model.position.copy(this.position)
        this.model.position.y += 0.2
        this.model.rotation.z = Math.PI / 2
        this.model.castShadow = true
        this.model.receiveShadow = true
        this.scene.add(this.model)
    }

    update() {
        if (!this.active) return
        this.model.rotation.y += this.rotationSpeed
        this.boundingBox.setFromObject(this.model)
    }

    onCollision() {
        this.experience.eventEmitter.trigger('softwareBoostPickup', [])
        this.model.visible = false
        this.active = false
    }
}
