import * as THREE from 'three'
import Experience from '../../Experience.js'
import GameConfig from '../../../../static/Configs/GameConfig.js'
import Bubble from '../../Utils/Bubble.js'

export default class SoftwareBoost {
    constructor(position) {
        console.log(position)
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.resource = this.resources.items.wrenchModel
        this.position = position
        this.type = 'softwareBoost'
        this.rotationSpeed = 0.03
        this.active = true

        this.setModel()
        this.createBubble()
        this.boundingSphere = new THREE.Sphere(this.bubble.position.clone(), 0.27)
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.model.scale.set(0.07, 0.07, 0.07)
        this.model.position.copy(this.position)
        this.model.position.y += 0.27
        this.model.rotation.z = Math.PI / 2
        this.model.castShadow = true
        this.model.receiveShadow = true
        this.scene.add(this.model)
    }

    createBubble() {
        const bubbleClass = new Bubble(0.27)
        this.bubble = bubbleClass.create(this.position.x, 0.25, this.position.z)
    }

    update() {
        if (this.active) {
            this.model.rotation.y += this.rotationSpeed
        }
    }

    onCollision() {
        this.experience.eventEmitter.trigger('softwareBoostPickup', [])
        this.model.visible = false
        this.bubble.visible = false
        this.active = false
    }
}
