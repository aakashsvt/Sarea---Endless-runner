import * as THREE from 'three'
import Experience from '../../Experience.js'

export default class Coin {
    static coinsCount = 0
    constructor(position) {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.eventEmitter = this.experience.eventEmitter
        this.resources = this.experience.resources
        this.resource = this.resources.items.coinModel
        this.position = position
        this.type = "coin"
        this.rotationSpeed = 0.03
        this.setModel()
        this.boundingBox = new THREE.Box3().setFromObject(this.model)
        this.active = true
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.model.scale.set(0.8, 0.8, 0.8)
        this.model.position.copy(this.position)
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
        Coin.coinsCount++
        console.log("Coin collected. Coin Count: ", Coin.coinsCount)
        this.eventEmitter.trigger('coinCollected')
        this.model.visible = false
        this.active = false
    }
}
