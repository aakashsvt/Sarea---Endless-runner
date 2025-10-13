import Coin from './Coin.js'
import FastCharger from './FastCharger.js'
import SlowCharger from './SlowCharger.js'
import SoftwareUpdate from './SoftwareBoost.js'

export default class CollectableFactory {
    constructor() {
        this.types = {
            coin: (position) => new Coin(position),
            slowCharger: (position) => new SlowCharger(position),
            fastCharger: (position) => new FastCharger(position),
            softwareUpdate: (position) => new SoftwareUpdate(position),
        }
    }

    create(type, position) {
        if (!this.types[type]) {
            return this.createFallback(position)
        }
        return this.types[type](position)
    }

    createFallback(position) {
        console.warn("Creating fallback collectable.")
        return new SlowCharger(position)
    }
}
