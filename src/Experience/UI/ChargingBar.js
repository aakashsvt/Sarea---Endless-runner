import Experience from "../Experience"
import GameConfig from "../../../static/Configs/GameConfig"

export default class ChargingBar {
    constructor() {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.time = this.experience.time
        this.eventEmitter = this.experience.eventEmitter
        
        this.maxCharge = GameConfig.car.maxCharge
        this.currentMaxCharge = GameConfig.car.currentMaxCharge
        this.currentCharge = GameConfig.car.startCharge
        
        this.createHTML()
        this.updateChargingBar()
    }
    
    createHTML() {
        // Create container div
        this.container = document.createElement('div')
        this.container.className = 'health-bar'
        this.container.id = 'chargingBar'
        
        // Create max capacity layer (black)
        this.maxCapacityLayer = document.createElement('div')
        this.maxCapacityLayer.className = 'charge-layer max-capacity-layer'
        this.container.appendChild(this.maxCapacityLayer)
        
        // Create current max capacity layer ( blue)
        this.currentMaxLayer = document.createElement('div')
        this.currentMaxLayer.className = 'charge-layer current-max-layer'
        this.container.appendChild(this.currentMaxLayer)
        
        // Create current charge layer (yellow)
        this.currentChargeLayer = document.createElement('div')
        this.currentChargeLayer.className = 'charge-layer current-charge-layer'
        this.container.appendChild(this.currentChargeLayer)
        
        // Create "Current Charge" text label (positioned above the bar)
        this.currentChargeText = document.createElement('div')
        this.currentChargeText.className = 'charge-text current-charge-text'
        this.currentChargeText.textContent = 'Current Charge'
        this.container.appendChild(this.currentChargeText)
        
        // Create "Current Max Capacity" text label (positioned below the bar)
        this.currentMaxText = document.createElement('div')
        this.currentMaxText.className = 'charge-text current-max-text'
        this.currentMaxText.textContent = 'Current Max Capacity'
        this.container.appendChild(this.currentMaxText)
        
        // Create current charge value label (positioned inside the current charge bar)
        this.currentChargeValue = document.createElement('div')
        this.currentChargeValue.className = 'charge-value current-charge-value'
        this.currentChargeValue.textContent = `${Math.round(this.currentCharge)}`
        this.container.appendChild(this.currentChargeValue)
        
        // Create max charge capacity value label (positioned inside the max capacity bar)
        this.maxChargeValue = document.createElement('div')
        this.maxChargeValue.className = 'charge-value max-charge-value'
        this.maxChargeValue.textContent = `${Math.round(this.currentMaxCharge)}`
        this.container.appendChild(this.maxChargeValue)
        
        document.body.appendChild(this.container)
    }
    
    updateCharge(newCharge) {
        this.currentCharge = Math.max(0, Math.min(this.currentMaxCharge, newCharge))
        this.updateChargingBar()
    }
    
    decreaseCharge(amount) {
        this.currentCharge = Math.max(0, this.currentCharge - amount)
        this.updateChargingBar()
        
        if (this.currentCharge <= 0) {
            this.eventEmitter.trigger('gameOver')
        }
    }
    
    increaseCharge(amount) {
        this.currentCharge = Math.min(this.currentMaxCharge, this.currentCharge + amount)
        this.updateChargingBar()
    }
    
    decreaseMaxCharge(amount) {
        this.currentMaxCharge = Math.max(0, this.currentMaxCharge - amount)

        if (this.currentCharge > this.currentMaxCharge) {
            this.currentCharge = this.currentMaxCharge
        }
        this.updateChargingBar()
    }
    
    increaseMaxCharge(amount) {
        this.currentMaxCharge = Math.min(this.maxCharge, this.currentMaxCharge + amount)
        this.updateChargingBar()
    }
    
    updateChargingBar() {
        // Calculate percentages for the layers
        const currentMaxPercent = (this.currentMaxCharge / this.maxCharge) * 100
        const currentChargePercent = (this.currentCharge / this.maxCharge) * 100
        
        // Update the width of the layers
        this.currentMaxLayer.style.width = `${currentMaxPercent}%`
        this.currentChargeLayer.style.width = `${currentChargePercent}%`
        
        // Set CSS variables for positioning the text
        document.documentElement.style.setProperty('--current-max-percent', `${currentMaxPercent}%`)
        document.documentElement.style.setProperty('--current-charge-percent', `${currentChargePercent}%`)
        
        // Update value labels with rounded values
        this.currentChargeValue.textContent = `${Math.round(this.currentCharge)}`
        this.maxChargeValue.textContent = `${Math.round(this.currentMaxCharge)}`
    }
}
