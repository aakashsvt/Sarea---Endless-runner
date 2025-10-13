import * as THREE from 'three'
import Experience from '../../Experience.js'
import GameConfig from '../../Configs/GameConfig.js'

export default class SlowCharger {
    constructor(position) {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.resource = this.resources.items.slowChargerModel
        this.position = position
        this.batteryRecoveryAmount = GameConfig.chargerConfig.slowCharger.batteryRecoveryAmount
        this.type = "slowCharger"
        this.rotationSpeed = 0.02
        this.setModel()
        this.boundingBox = new THREE.Box3().setFromObject(this.model)
        this.active = true
        this.rotationSpeed = 0.03
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.model.scale.set(0.3, 0.3, 0.3)
        this.model.position.copy(this.position)
        this.scene.add(this.model)
    }

    update() {
        if (!this.active) return
        this.boundingBox.setFromObject(this.model)
        // this.model.rotation.y += this.rotationSpeed
    }

    onCollision() {
        this.experience.eventEmitter.trigger('chargePickup', [{
            chargeAmount: this.batteryRecoveryAmount,
            maxChargeReduction: 0
        }])
        this.model.visible = false
        this.active = false
    }
}
