import Experience from "../Experience";

export default class CoinsCollectScreen {
    constructor() {
        this.experience = new Experience();
        this.eventEmitter = this.experience.eventEmitter;

        this.coinsScreen = document.querySelector(".coins-collect-screen");

        this.homeButton = null;
        this.playAgainButton = null;
        this.coinsText = null;

        this.getUIElements();
        this.registerEvents();
    }

    getUIElements() {
        if (!this.coinsScreen) return;

        this.homeButton = this.coinsScreen.querySelector(".home-btn-coins");
        this.playAgainButton = this.coinsScreen.querySelector(".play-again-btn-coins");
        this.coinsText = this.coinsScreen.querySelector(".coin-middle-lower-coin-text");
    }

    show() {
        console.log('CoinsCollectScreen show', this.coinsScreen);
        if (this.coinsScreen){
            this.coinsScreen.style.display = "flex";
        }
    }

    hide() {
        if (this.coinsScreen)
            this.coinsScreen.style.display = "none";
    }

    setCoins(coins) {
        if (this.coinsText)
            this.coinsText.textContent = coins;
    }

    registerEvents() {
        this.eventEmitter.on("gameOver", () => {
            console.log('gameover from coins screen', this.eventEmitter);
            // this.setCoins(coinsCollected);
            setTimeout(() => {
                this.show();
            }, 1000);
        });

        if (this.homeButton) {
            this.homeButton.addEventListener("click", () => {
                this.hide();
                this.eventEmitter.trigger("goHome");
            });
        }

        if (this.playAgainButton) {
            this.playAgainButton.addEventListener("click", () => {
                this.hide();
                this.eventEmitter.trigger("gameStart");
            });
        }
    }
}
