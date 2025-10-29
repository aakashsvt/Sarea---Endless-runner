import * as THREE from 'three'
import gsap from 'gsap'
import Experience from '../Experience.js'
import GameConfig from '../../../static/Configs/GameConfig.js'
import ChargingBar from '../UI/ChargingBar.js'
import UIManager from '../UI/UIManager.js'

export default class Car {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.camera = this.experience.camera
        this.time = this.experience.time
        this.resource = this.resources.items.carModel

        this.laneIndex = GameConfig.laneData.laneIndex
        this.laneCount = GameConfig.laneData.laneCount
        this.laneWidth = GameConfig.laneData.laneWidth
        this.speed = GameConfig.car.speed
        this.acceleration = GameConfig.car.acceleration
        this.wheelRadius = GameConfig.car.wheelRadius
        this.maxSpeed = GameConfig.car.maxSpeed
        this.charge = GameConfig.car.startCharge
        this.minBatteryHealth = GameConfig.car.minBatteryHealth
        this.currentMaxCharge = GameConfig.car.currentMaxCharge
        this.maxCharge = GameConfig.car.maxCharge
        this.chargeDecreaseRate = GameConfig.car.chargeDecreaseRate

        this.isSoftwareBoostActive = false
        this.currentSoftwareBoostTime = 0
        this.maxSoftwareBoostTime = GameConfig.softwareBoostConfig.maxSoftwareBoostTime

        this.isDead = false
        this.isLaneChanging = false
        this.elapsedTime = 0
        this.uiManager = new UIManager()
        this.chargingBar = this.uiManager.chargingBar
        this.audioManager = this.experience.audioManager
        this.setModel()
        this.registerEvents()
    }

    start() {
        this.speed = GameConfig.car.speed
        this.acceleration = GameConfig.car.acceleration
    }

    setModel() {
        this.model = this.resource.scene.clone()
        this.setInitialPosition()
        this.model.scale.set(GameConfig.car.scale, GameConfig.car.scale, GameConfig.car.scale)
        this.model.rotation.y = Math.PI
        this.scene.add(this.model)

        this.wheels = {}
        this.model.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                child.castShadow = true
                child.receiveShadow = true
                child.material.shadowSide = THREE.DoubleSide
            }
            if (child instanceof THREE.Group) {
                if (child.name === 'Wheel_Front_L') this.wheels.frontLeft = child
                if (child.name === 'Wheel_Front_R') this.wheels.frontRight = child
                if (child.name === 'Wheel_Rear_L') this.wheels.rearLeft = child
                if (child.name === 'Wheel_Rear_R') this.wheels.rearRight = child
            }
        })
    }

    async setInitialPosition() {
        const offset = (this.laneIndex - (this.laneCount - 1) / 2) * this.laneWidth
        this.model.position.set(offset, -0.03, -1.5)

        // Ensure user has interacted before this point
        // await this.audioManager.create('bgMusic', {
        //     url: '/sounds/engine-sound.mp3',
        //     type: 'global',
        //     volume: 0.5,
        //     loop: true
        // });

        // this.audioManager.play('bgMusic');
    }


    registerEvents() {
        this.eventEmitter.on('left', () => this.moveLeft())
        this.eventEmitter.on('right', () => this.moveRight())

        this.eventEmitter.on('chargePickup', (eventData) => {
            this.increaseCharge(eventData.chargeAmount)
            if (eventData.maxChargeReduction > 0)
                this.decreaseMaxCharge(eventData.maxChargeReduction)
        })

        this.eventEmitter.on('obstacleCollision', (eventData) => {
            this.decreaseCharge(eventData.damage)
        })

        this.eventEmitter.on('softwareBoostPickup', () => {
            this.isSoftwareBoostActive = true
            this.currentSoftwareBoostTime = 0
        })

        this.eventEmitter.on('gameOver', () => this.gameOver())
    }

    decreaseCharge(amount) {
        this.charge = Math.max(0, this.charge - amount)
        this.chargingBar.updateCharge(this.charge)
        if (this.charge <= 0 && !this.isDead)
            this.eventEmitter.trigger('gameOver')
    }

    increaseCharge(amount) {
        this.charge = Math.min(this.currentMaxCharge, this.charge + amount)
        this.chargingBar.updateCharge(this.charge)
    }

    decreaseMaxCharge(amount) {
        this.currentMaxCharge = Math.max(this.minBatteryHealth, this.currentMaxCharge - amount);
        if (this.charge > this.currentMaxCharge) this.charge = this.currentMaxCharge;
        this.chargingBar.currentMaxCharge = this.currentMaxCharge;
        this.chargingBar.updateCharge(this.charge);
    }

    increaseMaxCharge(amount) {
        this.currentMaxCharge = Math.min(this.maxCharge, this.currentMaxCharge + amount)
        this.chargingBar.increaseMaxCharge(amount)
    }

    moveLeft() {
        if (this.laneIndex > 0) {
            this.laneIndex--
            this.updatePosition()
        }
    }

    moveRight() {
        if (this.laneIndex < this.laneCount - 1) {
            this.laneIndex++
            this.updatePosition()
        }
    }

    updatePosition() {
        const targetX = (this.laneIndex - (this.laneCount - 1) / 2) * this.laneWidth
        const direction = targetX > this.model.position.x ? 1 : -1

        gsap.killTweensOf(this.model.position)
        gsap.killTweensOf(this.model.rotation)

        gsap.to(this.model.position, { x: targetX, duration: 0.35 })
        gsap.to(this.model.rotation, {
            y: Math.PI - (0.25 * direction),
            duration: 0.2,
            onComplete: () => {
                gsap.to(this.model.rotation, { y: Math.PI, duration: 0.2 })
            }
        })
    }

    gameOver() {
        console.log('Game Over')
        this.isDead = true
        this.eventEmitter.off('left')
        this.eventEmitter.off('right')
    }

    update() {
        if (this.isDead) return
        
        const delta = this.time.delta * 0.001
        this.elapsedTime += delta

        if (this.speed < this.maxSpeed) {
            this.speed += this.acceleration * delta
            if (this.speed > this.maxSpeed) {
                this.speed = this.maxSpeed
                console.log('max speed reached after seconds : ', this.elapsedTime);
            }
        }

        const previousZ = this.model.position.z
        this.model.position.z -= this.speed * delta
        const distanceMoved = previousZ - this.model.position.z

        const rotationAngle = distanceMoved / this.wheelRadius
 
        for (let wheel of Object.values(this.wheels)) wheel.rotation.x += rotationAngle

        if (this.isSoftwareBoostActive) {
            this.currentSoftwareBoostTime += delta
            if (this.currentSoftwareBoostTime >= this.maxSoftwareBoostTime) {
                this.isSoftwareBoostActive = false
                this.currentSoftwareBoostTime = 0
            }
        }
        else {
            const chargeDecrease = this.chargeDecreaseRate * delta * (this.speed / this.maxSpeed)
            this.decreaseCharge(chargeDecrease)
        }
    }
}

