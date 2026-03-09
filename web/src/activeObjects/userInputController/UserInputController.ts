import { ActiveObject } from '../../model/gameobjects/ActiveObject';
import { UserInputListener } from './UserInputListener';

class UserInputController extends ActiveObject {
    constructor(props) {
        super(props);

        this.#userInput = new UserInputController();
    }

    step() {

    }
}

export { UserInputController };
