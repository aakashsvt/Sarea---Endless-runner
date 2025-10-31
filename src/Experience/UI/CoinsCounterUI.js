import Experience from "../Experience"

export default class CoinCounterUI {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter
        this.coins = 0
        this.getElements()
        this.registerEvents()
        this.updateUI()
    }
    
    registerEvents() {
        this.eventEmitter.on("coinCollected", () => {
            this.increment()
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
}
