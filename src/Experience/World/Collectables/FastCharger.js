import * as THREE from 'three'
import Experience from '../../Experience.js'
import GameConfig from '../../Configs/GameConfig.js'

export default class FastCharger {
    constructor(position) {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.resource = this.resources.items.fastChargerModel
        this.position = position
        this.batteryRecoveryAmount = GameConfig.chargerConfig.fastCharger.batteryRecoveryAmount
        this.batteryDepletionValue = GameConfig.chargerConfig.fastCharger.batteryDepletionValue
        this.type = "fastCharger"
        this.rotationSpeed = 0.03
        this.setModel()
        this.boundingBox = new THREE.Box3().setFromObject(this.model)
        this.active = true
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.model.scale.set(0.03, 0.03, 0.03)
        this.model.position.copy(this.position)
        this.model.castShadow = true
        this.model.receiveShadow = true
        this.scene.add(this.model)
    }

    update() {
        if (!this.active) return
        // this.model.rotation.y += this.rotationSpeed
        this.boundingBox.setFromObject(this.model)
    }

    onCollision() {
        this.experience.eventEmitter.trigger('chargePickup', [{
            chargeAmount: this.batteryRecoveryAmount,
            maxChargeReduction: this.batteryDepletionValue
        }])
        this.model.visible = false
        this.active = false
    }
}
