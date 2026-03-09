import * as globals from '../../globals';
import { getEl } from '../../view/UIController';
import { isUpPressed, isDownPressed, isLeftPressed, isRightPressed } from './UserInputController_';

function checkMapMovement(){

    var mainViewDiv = getEl("mainView");
    // move map on WASD begin
    if(isUpPressed){
        globals.map.viewY += globals.map.moveSpeed;
    }

    if(isDownPressed){
        globals.map.viewY -= globals.map.moveSpeed;
    }

    if(isLeftPressed){
        globals.map.viewX += globals.map.moveSpeed;
    }
    if(isRightPressed){
        globals.map.viewX -= globals.map.moveSpeed;
    }

    if (globals.map.viewY > 0) {
        globals.map.viewY = 0;
    }

    if (globals.map.viewX > 0) {
        globals.map.viewX = 0;
    }

    if (Math.abs(globals.map.viewX) + mainViewDiv.clientWidth  > (globals.map.width * globals.map.blockSize)) {
        globals.map.viewX = -((globals.map.width * globals.map.blockSize) - mainViewDiv.clientWidth);
    }

    if (Math.abs(globals.map.viewY) + mainViewDiv.clientHeight  > (globals.map.height * globals.map.blockSize)) {
        globals.map.viewY = -((globals.map.height * globals.map.blockSize) - mainViewDiv.clientHeight);
    }

    // set only changed coords
    if(globals.map.oldViewX !== globals.map.viewX){
        globals.levelViewDiv.style.left = (globals.map.oldViewX = globals.map.viewX) + "px";
    }
    if(globals.map.oldViewY !== globals.map.viewY){
        globals.levelViewDiv.style.top = (globals.map.oldViewY = globals.map.viewY) + "px";
    }
    // move map on WASD end
    setTimeout(checkMapMovement, 17);
}

export { checkMapMovement };
