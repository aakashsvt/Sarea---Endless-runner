import GameConfig from "../../../static/Configs/GameConfig"
import Experience from "../Experience"

export default class SoftwareBoostTimer {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter
        this.time = this.experience.time

        this.duration = GameConfig.softwareBoostConfig.maxSoftwareBoostTime
        this.elapsed = 0
        this.running = false

        this.createHTML()
        this.hide()

        this.eventEmitter.on("softwareBoostPickup", () => {
            this.start()
        })

        this.eventEmitter.on("gameOver", () => {
            // this.hide()
            this.running = false
        })
    }

    createHTML() {
        this.container = document.createElement("div")
        this.container.id = "boostTimerContainer"
        this.container.innerHTML = `
        <svg viewBox="0 0 120 120" class="boost-timer-svg">
            <circle class="bg-ring" cx="60" cy="60" r="50"></circle>
            <circle class="progress-ring" cx="60" cy="60" r="50"></circle>
            <circle class="inner-circle" cx="60" cy="60" r="38"></circle>
        </svg>
        `
        document.body.appendChild(this.container)

        this.radius = 50
        this.circumference = 2 * Math.PI * this.radius
        this.progressRing = this.container.querySelector(".progress-ring")
        this.progressRing.style.strokeDasharray = this.circumference
        this.progressRing.style.strokeDashoffset = this.circumference
    }

    start() {
        this.elapsed = 0
        this.running = true
        this.show()
        this.update(0)
    }

    update() {
        if (!this.running) return
        this.elapsed += this.time.delta / 1000
        const t = Math.min(this.elapsed / this.duration, 1)
        const offset = this.circumference * t
        this.progressRing.style.strokeDashoffset = offset

        if (this.elapsed >= this.duration) {
            this.running = false
            this.hide()
            this.progressRing.style.strokeDashoffset = this.circumference
        }
    }

    show() {
        this.container.style.display = "block"
    }

    hide() {
        this.container.style.display = "none"
    }
}
