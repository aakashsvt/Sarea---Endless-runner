import Experience from "../Experience"
import ChargingBar from "./ChargingBar.js"
import CoinCounterUI from "./CoinsCounterUI.js"
import SoftwareBoostTimer from "./SoftwareBoostTimer.js"
import StartCountdown from "./StartCountDown.js"

export default class UIManager {
    static instance = null

    constructor() {
        if (UIManager.instance) 
            return UIManager.instance
        UIManager.instance = this

        this.experience = new Experience()
        this.scene = this.experience.scene
        this.eventEmitter = this.experience.eventEmitter
        this.initUI()
    }

    initUI() {
        this.chargingBar = new ChargingBar()
        this.softwareBoostTimer = new SoftwareBoostTimer()
        this.coinCounterUI = new CoinCounterUI()
        this.startCountdown = new StartCountdown()
    }

    update() {
        if (this.softwareBoostTimer) this.softwareBoostTimer.update()
        if (this.startCountdown) this.startCountdown.update()
    }
}
