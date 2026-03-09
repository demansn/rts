class UserInputListener {
    #targetHTMLElement = null;
    constructor({targetHTMLElement, elementListeningUserInput}) {
        this.#targetHTMLElement = targetHTMLElement;

        elementListeningUserInput.addEventListener('pointerup', this.#onPointerUp.bind(this));
        elementListeningUserInput.addEventListener('pointerdown', this.#onPointerDown.bind(this));
        elementListeningUserInput.addEventListener('keydown', this.#onKeyDown.bind(this));
        elementListeningUserInput.addEventListener('keyup', this.#onKeyUp.bind(this));
        elementListeningUserInput.addEventListener('keypress', this.#onKeyPress.bind(this));
    }

    #onKeyPress(e) {
        console.log(e);
    }

    #onKeyDown(e) {
        console.log(e);
    }

    #onKeyUp(e) {
        console.log(e);
    }

    #onPointerUp(e) {
        console.log(e);
    }

    #onPointerDown(e) {
        console.log(e);
    }
}

export { UserInputListener };
