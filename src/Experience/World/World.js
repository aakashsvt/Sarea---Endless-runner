import * as THREE from 'three'
import Experience from '../Experience.js'
import InputHandler from '../Systems/InputHandler.js'
import Environment from './Environment.js'
import Car from './Car.js'
import City from './City.js'
import ObstacleManager from './Managers/ObstacleManager.js'
import CollectableFactory from './Collectables/CollectableFactory.js'
import CollectableManager from './Managers/CollectableManager.js'
import ObstacleFactory from './Obstacles/ObstacleFactory.js'
import SpawnManager from './Managers/SpawnManager.js'
import UIManager from '../UI/UIManager.js'

export default class World {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter
        this.scene = this.experience.scene
        this.resources = this.experience.resources
        this.camera = this.experience.camera
        this.isGameOver = false

        this.resources.on('ready', () => {
            this.inputHandler = new InputHandler()
            this.uiManager = new UIManager()
            this.car = new Car()
            this.city = new City(this.car)
            this.environment = new Environment()

            // Factories
            this.obstacleFactory = new ObstacleFactory();
            this.collectableFactory = new CollectableFactory();

            // Managers
            this.obstacleManager = new ObstacleManager(this.obstacleFactory);
            this.collectableManager = new CollectableManager(this.collectableFactory, this.car);

            // Unified spawn system
            this.spawnManager = new SpawnManager(this.car, this.scene);

            // ✅ Explicit type tags (no constructor name dependency)
            this.spawnManager.registerManager(this.obstacleManager, "obstacle");
            this.spawnManager.registerManager(this.collectableManager, "collectable");


            this.registerEvents()
        })

    }

    registerEvents() {
        this.eventEmitter.on('gameOver', () => this.gameOver())
    }

    gameOver() {
        this.isGameOver = true
        this.eventEmitter.off('gameOver', this.gameOver)
    }

    update() {
        if (this.isGameOver) return
        if (this.car) {
            this.car.update()
            this.camera.update(this.car.model.position)
            this.environment.update(this.car.model.position)
            this.spawnManager.update(this.experience.time.delta * 0.001)
            this.uiManager.update()
        }
        if (this.city) {
            this.city.update()
        }
    }
}