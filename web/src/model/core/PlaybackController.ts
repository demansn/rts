import * as globals from '../../globals';
import { TypeName } from '../config/TypeName';
import { OnceAction } from './OnceAction';
import { DEBUG, ERROR, log, setFps, setInfo } from '../../utils/DebugInfo';
import { checkMapMovement } from '../../activeObjects/userInputController/checkMapMovement';

/**
 * класс управляющий активными объектами
 */
class PlaybackController {

}

PlaybackController.prototype.intervalID = "";
PlaybackController.prototype.step = 0;
PlaybackController.prototype.objById = {};
PlaybackController.prototype.activeObjects = [];

PlaybackController.prototype.moveTime = 0;
PlaybackController.prototype.currentFrameTime = 0;
PlaybackController.prototype.lastFrameSecond = 0;
PlaybackController.prototype.frames = 0;
PlaybackController.prototype.stepDuration = 25;
PlaybackController.prototype.maxLowFps = Number.MAX_VALUE;

PlaybackController.prototype.isScenePaused = false;
PlaybackController.prototype.isSceneFinished = false;
PlaybackController.prototype.isStarted = false;

PlaybackController.prototype.lastSecondStep = 0;
PlaybackController.prototype.lastLowFps = 0;
PlaybackController.prototype.debugStrs = "";
PlaybackController.prototype.extraSteps = 0;
/**
 *Main array of active objects.
 */
// PlaybackController.prototype.activeObjects = [];
PlaybackController.prototype.aosPresent = {};

/**
 *Repository ID of active sites for removing at the end of the stage steps.
 */
PlaybackController.prototype.aosToRemove = {};
PlaybackController.prototype.hasRemovedAOs = false;

PlaybackController.prototype.simpleUpToTimeFlag = false;
PlaybackController.prototype.simpleUpToTime = function() {
	return this.simpleUpToTimeFlag;
}
PlaybackController.prototype.isMomeventUpToTime = function() {
	var upto = this.moveTime >= this.currentFrameTime;
	if(upto && this.extraSteps > 0){
		this.extraSteps--;
		this.moveTime -= this.stepDuration;
	}
	return upto && this.extraSteps == 0;
}

/**
 *Main function to be called N times per second.
 */
PlaybackController.prototype.onInterval = function() {
	if (this.isScenePaused) {
		this.setTimeout(this.stepDuration);
	} else {
		if (this.currentFrameTime > this.lastFrameSecond) {
			this.lastFrameSecond = this.currentFrameTime + 1000;

			if (this.lastLowFps < this.maxLowFps && this.frames < 10) {
				this.lastLowFps++;
				if (this.lastLowFps === this.maxLowFps) {
					alert("this.lastLowFps: "+this.lastLowFps)
					this.isMomeventUpToTime = this.simpleUpToTime;
				}
			}
			if (globals.isLoggerEnabled) {
				setFps("("+(this.lastLowFps < this.maxLowFps ? "R) ":"S) ")+this.frames + " / "+(this.step - this.lastSecondStep));
				setInfo("step " + globals.pc.step + " | " + "objects: "+globals.pc.activeObjects.length.toString()+" | net delay: "+globals.server.lastCallInterval+" | calls: "+globals.server.callsTotal+"<BR><HR>");
			}
			this.lastSecondStep = this.step;
			this.frames = 0;

			this.setNewSizeLevelViewDivIfNecessary();
		} else {
			this.frames++;
		}

		this.simpleUpToTimeFlag = false;

		while (!this.isScenePaused && !this.isMomeventUpToTime() && globals.server.maxClientStep > this.step) {
			this.step++;
			// check delayed funcs
			this.checkOnceFunctions(true);
			//recordOrReplay();
			this.checkOnceFunctions();
			this.stepActiveObjects();

			if (this.hasRemovedAOs) {
				this.removeActiveObjects();
				this.hasRemovedAOs = false;
			}

			this.simpleUpToTimeFlag = true;
			this.moveTime += this.stepDuration;

			if (this.extraSteps < 0) {
				this.moveTime += -this.stepDuration * this.extraSteps;
				this.extraSteps = 0;
			}
		}

		this.animateActiveObject();

		if (!this.isSceneFinished) {
			this.currentFrameTime = new Date().getTime();

			if (globals.server.canSend && globals.server.nextCallTime <= this.currentFrameTime) {
				globals.server.onInterval();
			}

			this.setTimeout(this.getDelay());
		} else {
			this.isStarted = false;
			this.isSceneFinished = false;

			if(globals.isLoggerEnabled){
				log("Engine stopped. Ready to run again.");
			}
		}
	}
};

PlaybackController.prototype.onStep = function() {

};

PlaybackController.prototype.setNewSizeLevelViewDivIfNecessary = function() {
	if (globals.map.oldW !== globals.map.width) {
		globals.map.oldW = globals.map.width;
		globals.levelViewDiv.style.width = (globals.map.width*globals.map.blockSize+globals.map.blockSize)+"px";
	}
	if (globals.map.oldH !== globals.map.height) {
		globals.map.oldH = globals.map.height;
		globals.levelViewDiv.style.height = (globals.map.height*globals.map.blockSize+globals.map.blockSize)+"px";
	}
};

PlaybackController.prototype.stepActiveObjects = function() {
	for (let i = 0; i < this.activeObjects.length; i++) {
		let ao = this.activeObjects[i];

		if (!this.aosToRemove[ao.ID]) {
			ao.step(this.step);
		}
	}
};

PlaybackController.prototype.removeActiveObjects = function() {
	var newAOs = [];
	for(var i = 0; i < this.activeObjects.length; i++){
		var aoID = this.activeObjects[i].ID;
		if(this.aosToRemove[aoID]){
			this.aosToRemove[aoID] = false;
			this.aosPresent[aoID] = false;
		} else {
			newAOs.push(this.activeObjects[i]);
		}
	}
	this.activeObjects = newAOs;
};

PlaybackController.prototype.animateActiveObject = function() {
	for(let i = 0;i < this.activeObjects.length; i++){
		let ao = this.activeObjects[i];

		if (ao.animate) {
			ao.animate();
		}
	}
};

PlaybackController.prototype.setTimeout = function(delay) {
	window.setTimeout(this.onInterval.bind(this), delay);
};

PlaybackController.prototype.getDelay = function() {
	var delay = this.stepDuration - (this.currentFrameTime - this.moveTime);
	//var delay = this.stepDuration - (nextFrameTime - this.currentFrameTime);
	return Math.max(delay, 20);
};

/**
 *Check whether there is a method step in the active object.
 */
PlaybackController.prototype.isAO = function(o) {
	return o && o.step;
};
/**
 *Check whether the object units (movable equipment or infantry).
 */
PlaybackController.prototype.isUnit = function(o) {
	return o && o.typeClass === TypeName.UNIT;
};
/**
 *Check whether the object building.
 */
PlaybackController.prototype.isBuiding = function(o) {
	return o && o.typeClass === TypeName.BUILDING;
};

PlaybackController.prototype.onceActionsCache = new Array();
PlaybackController.prototype.onceActionsCacheMap = new Array();
PlaybackController.prototype.onceFunctions = new Array();
PlaybackController.prototype.onceBeforeFunctions = new Array();
PlaybackController.prototype.currentFuncs = new Array();
/**
 * @param delay - ticks amount before start <br>(this value always increased by <b>1</b>, to avoid  the omission of func execution if delay is <b>0</b>)
 * @param func - function that will be executed
 * @param beforeReplay - execute before replay or after
 */
PlaybackController.prototype.once = function(delay, func, beforeReplay) {
	var funcs = beforeReplay ? this.onceBeforeFunctions : this.onceFunctions;
	funcs.push(this.getOnceAction().apply(delay + this.step + 1, func, beforeReplay));
}
/**
 * @param step - ticks amount before start <br>(this value always increased by <b>1</b>, to avoid  the omission of func execution if delay is <b>0</b>)
 * @param func - function that will be executed
 * @param beforeReplay - execute before replay or after
 */
PlaybackController.prototype.doAtStep = function(step, func, beforeReplay) {
	var funcs = beforeReplay ? this.onceBeforeFunctions : this.onceFunctions;
	if(this.step >= step){
		ERROR("PlaybackController.prototype.doAtStep("+step+") - step is less than or equals to current scene step.\nserver.maxClientStep:"+globals.server.maxClientStep);
	}

	funcs.push(this.getOnceAction().apply(step, func, beforeReplay));
}

PlaybackController.prototype.checkOnceFunctions = function(beforeReplay) {
	this.currentFuncs = beforeReplay ? this.onceBeforeFunctions : this.onceFunctions;
	var oa;
	for (var i = 0; i < this.currentFuncs.length; i++) {
		oa = this.currentFuncs[i];
		if (oa.step == this.step) {
			oa.func();
			DEBUG("checkOnceFunctions(): executed at step "+this.step);
			this.reuseOnceAction(this.currentFuncs.splice(i--, 1)[0]);
		}
	}
}

PlaybackController.prototype.clearOnceFunctions = function() {
	while (this.onceBeforeFunctions.length > 0) {
		this.reuseOnceAction(this.onceBeforeFunctions.shift());
	}
	while (this.onceFunctions.length > 0) {
		this.reuseOnceAction(this.onceFunctions.shift());
	}
}

PlaybackController.prototype.getOnceAction = function() {
	var action = this.onceActionsCache.length > 0 ? this.onceActionsCache.shift() : new OnceAction();
	this.onceActionsCacheMap[action.id] = false;

	return action;
}

PlaybackController.prototype.reuseOnceAction = function(action) {
	if (!this.onceActionsCacheMap[action.id]) {
		this.onceActionsCacheMap[action.id] = true;
		this.onceActionsCache.push(action);
	}
}

/**
 *This method puts the engine on pause.
 */
PlaybackController.prototype.pause = function() {
	this.isScenePaused = true;
}
/**
 *This method resumes the engine after a pause.
 */
PlaybackController.prototype.resume = function() {
	this.isScenePaused = false;
}

PlaybackController.prototype.toggle = function() {
	this.isScenePaused = !this.isScenePaused;
	if(!this.isScenePaused){
		this.moveTime = new Date().getTime();
		this.currentFrameTime = globals.pc.moveTime;
	}
}
/**
 *This method starts the engine management.
 */
PlaybackController.prototype.run = function() {
	DEBUG("maxLowFps: "+globals.pc.maxLowFps);
	DEBUG("pc.stepDuration: "+globals.pc.stepDuration);
	DEBUG("meaned FPS: "+(1000/globals.pc.stepDuration).toFixed(0));

	var inst = this;
	this.moveTime = new Date().getTime();
	this.currentFrameTime = this.moveTime;
	this.isStarted = true;
	inst.onInterval.call(inst);
	checkMapMovement();
};

/**
 * This method stops the engine management.
 */
PlaybackController.prototype.stop = function() {
	this.isSceneFinished = true;
};

PlaybackController.prototype.addActiveObject = function(ao) {
	if(this.isAO(ao) && !this.aosPresent[ao.ID]){
		this.activeObjects.push(ao);
		this.aosPresent[ao.ID] = true;
		this.objById[ao.ID] = ao;

		// check if ao marked for remove, so set mark to false
		if(this.aosToRemove[ao.ID]){
			this.aosToRemove[ao.ID] = false;
		}
	}
};

PlaybackController.prototype.removeActiveObject = function(ao) {
	if(this.isAO(ao) && this.aosPresent[ao.ID] && !this.aosToRemove[ao.ID]){
		this.hasRemovedAOs = true;
		this.aosToRemove[ao.ID] = true;

		delete this.objById[ao.ID];
	}
};

export { PlaybackController };
