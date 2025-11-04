import Experience from "../Experience"

export default class CoinCounterUI {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter
        this.coins = 0
        this.getElements()
        this.registerEvents()
        this.hide()
        this.updateUI()
    }

    registerEvents() {
        this.eventEmitter.on("coinCollected", () => {
            this.increment()
        })
        this.eventEmitter.on("gameStart", () => {
            this.coins = 0
            this.text.textContent = this.coins
            this.show()
        })
        this.eventEmitter.on("gameOver", () => {
            this.hide()
        })
        this.eventEmitter.on("goHome", () => {
            this.hide()
        })
    }

    getElements() {
        this.container = document.querySelector(".coins-ui-gameplay")
        this.text = document.querySelector(".coins-text-gameplay")
        this.text.textContent = this.coins
    }

    increment() {
        this.coins++
        this.updateUI()
    }

    updateUI() {
        this.text.textContent = this.coins
    }

    show() {
        if (this.container)
            this.container.style.display = 'flex'
    }

    hide() {
        if (this.container)
            this.container.style.display = 'none'
    }
}
