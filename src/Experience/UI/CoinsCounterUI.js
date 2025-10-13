import Experience from "../Experience"

export default class CoinCounterUI {
    constructor() {
        this.experience = new Experience()
        this.eventEmitter = this.experience.eventEmitter

        this.coins = 0

        this.createHTML()
        this.updateUI()

        this.eventEmitter.on("coinCollected", () => {
            this.increment()
        })
    }

    createHTML() {
        this.container = document.createElement("div")
        this.container.id = "coinCounterContainer"

        this.text = document.createElement("span")
        this.text.className = "coin-count"
        this.text.textContent = this.coins

        this.icon = document.createElement("img")
        this.icon.className = "coin-icon"
        this.icon.src = "./textures/Images/coin.png"

        this.container.appendChild(this.text)
        this.container.appendChild(this.icon)
        document.body.appendChild(this.container)
    }

    increment() {
        this.coins++
        this.updateUI()
    }

    updateUI() {
        this.text.textContent = this.coins
    }
}
