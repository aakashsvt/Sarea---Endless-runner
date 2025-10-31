import Experience from "../Experience";

export default class StartScreen {
    constructor() {
        this.experience = new Experience();
        this.eventEmitter = this.experience.eventEmitter;
        this.audioManager = this.experience.audioManager
        this.startScreen = document.querySelector(".start-screen");
        this.startButton = null;
        this.cartButton = null;
        this.coinsUI = null;
        this.getUIElements();
        this.registerEvents();
    }

    getUIElements() {
        if (!this.startScreen) return;
        this.startButton = this.startScreen.querySelector(".start-btn");
        this.cartButton = this.startScreen.querySelector(".cart-btn-start");
        this.coinsUI = this.startScreen.querySelector(".coins-ui-start");
    }

    show() {
        if (this.startScreen)
            this.startScreen.style.display = "flex";
    }

    hide() {
        if (this.startScreen)
            this.startScreen.style.display = "none";
    }


    registerEvents() {
        this.eventEmitter.on("loadingCompleted", () => {
            this.show();
        });
        this.eventEmitter.on("goHome", () => {
            this.show();
        });

        if (this.startButton) {
            this.startButton.addEventListener("click", () => {
                this.hide();
                this.eventEmitter.trigger('gameStart')
                // this.onGameStart()
            });
        }
    }

    async onGameStart() {
        await this.audioManager.create('gameStartAudio', {
            url: '/sounds/game-start.mp3',
            type: 'global',
            loop: false,
            volume: 0.5,
        })
        this.audioManager.play('gameStartAudio')
    }
}
