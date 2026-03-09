import * as globals from '../../../globals';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { ActiveObject } from '../ActiveObject';
import { IBuilding } from './IBuilding';
import { LevelMap } from '../../level/LevelMap';
import { round } from '../../../utils/MathUtils';
import { ERROR } from '../../../utils/DebugInfo';
import {
	STATE_CONSTRUCTION,
	STATE_PRODUCTION,
	STATE_REPAIRING,
	STATE_READY,
	STATE_WAITING_OK_CLICK,
	STATE_CHECKING_PLACEMENT,
	STATE_ATTACK,
	STATE_STOPPED,
	STATE_PROCESSING,
	INSTALL_ONCE,
	INSTALL_LINE
} from '../constants';

class BasicBuilding {
	graphicComponent = null;
}

/**
 * configurable parameters
 */

/**
 *Width of the building is measured in blocks.
 */
BasicBuilding.prototype.w = 0;
/**
 *Building height is measured in blocks.
 */
BasicBuilding.prototype.h = 0;
/**
*Progress actions the running.
*/
BasicBuilding.prototype.progr = 0;
/**
 *Display or not display a border.
 */
BasicBuilding.prototype.showBorder = true;
/**
 *The time of construction building.
 */
BasicBuilding.prototype.timeConstruction = 5000;
/**
 *Recovery time of one unit of health.
 */
BasicBuilding.prototype.timeRep = 100;
/**
 *Recovery time the health.
 */
BasicBuilding.prototype.timeLeft = 0;

/**
*While the factory in one of the states.
*/
BasicBuilding.prototype.stateTime = 0;
/**
 *The current state.
 */
BasicBuilding.prototype.state = STATE_CONSTRUCTION;

/**
 *The function checks the state and calls the appropriate function depending on the state.
 */
BasicBuilding.prototype.checkState = function(){
	switch(this.state) {
		case STATE_CONSTRUCTION:
			this.construction();
			break;
		case STATE_PRODUCTION:
			this.produce();
			break;
		case STATE_REPAIRING:
			this.repairing();
			break;
		case STATE_READY:
			this.makeReady();
	}
}
/**
 *Function converts a building into a state of construction.
 */
BasicBuilding.prototype.construction = function(){
	this.state = STATE_CONSTRUCTION;
//this.div.style.backgroundImage = "url('./assets/tanks/simple/22.5.png')";
}
/**
 *Function the completion of construction.
 */
BasicBuilding.prototype.finishConstruction = function(){
	this.makeReady();
//this.repairing();
}
/**
 *Function converts a building into a state of repairing.
 */
BasicBuilding.prototype.repairing = function(){
	this.timeLeft = (this.maxHealth - this.health)*(this.timeRep);
	this.state = STATE_REPAIRING;
//this.div.style.backgroundImage = "url('./assets/tanks/simple/0.png')";
}
/**
 *Completion of repairing.
 */
BasicBuilding.prototype.finishRepairing = function(){
	this.makeReady();
}
/**
 *The function takes the building into a state of make ready(STATE_READY).
 */
BasicBuilding.prototype.makeReady = function(){
	this.state = STATE_READY;
}
/**
 *The method of waiting for a mouse click
 *@param e - event listeners
 */
BasicBuilding.prototype.onMouseUp = function(e){
	// abstract
	e = e;
}
/**
 *Check and call method returns the previous state of the building.
 */
BasicBuilding.prototype.endCurrentState = function(){
	switch(this.state){
		case STATE_CONSTRUCTION:
			this.finishConstruction();
			break;
		case STATE_PRODUCTION:
			this.finishProduction();
			break;
		case STATE_REPAIRING:
			this.finishRepairing();
			break;

	}
};
/**
 * Function to add itself to all blocks under the building.
 * @param x - coordinate block map on the x axis
 * @param y - coordinate block map on the y axis
 */
BasicBuilding.prototype.setPosition = function(x, y){
	/**
	 *block maps
	 */
	const b = globals.map.getBlockByPosition(x, y);
	const isEmpty = b.isEmpty();

	if (isEmpty || b.containsOnly(this.ID)) {
		this.x = x;
		this.y = y;
		this.setCurrentBlock(b);
		this.setNextBlock(b);

		for (var xi = b.x; xi < b.x + this.w; xi++) {
			for(var yi = b.y; yi < b.y + this.h; yi++){
				if(!(xi == b.x && yi == b.y)){
					var block = globals.map.getBlock(xi, yi);
					block.addObject(this);
				}
			}
		}
	} else {
		ERROR("can't set this position (" + x + "," + y + "), block already busy!");
	}
};
BasicBuilding.prototype.animate = function(){
	this.graphicComponent.animate(this);
}

/*
 * method for active object activity per step
 */
BasicBuilding.prototype.step = function(step){
	if (this.isAlive) {
		if (this.state!=STATE_READY) {
			if (this.state == STATE_CONSTRUCTION) {
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);
				if(this.stateTime == this.timeConstruction){
					this.stateTime = 0;
					this.progr = 0;
					this.endCurrentState();
				}
			}
			if (this.state==STATE_REPAIRING) {
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth - round(this.timeLeft/(this.timeRep));
				if(this.timeLeft<0){
					this.endCurrentState();
				}
			}
		}

		this.graphicComponent.step(this);
	} else {
		this.stepsToDeath--;
		if (this.stepsToDeath === 0) {
			this.die();
		}
	}
};
/**
 * method for active object initialization
 */
BasicBuilding.prototype.init = function(){
	this.graphicComponent = new HTMLBuildingGraphicComponent();
	this.graphicComponent.init(this);
	this.checkState();
}

class GraphicComponent {
	init(gameObject) {}
	animate(gameObject) {}
}

class HTMLBuildingGraphicComponent {
	init(gameObject) {
		this.div = document.createElement("div");
		this.div.id = gameObject.ID;

		if(globals.showBuildingState){
			this.div.innerHTML = "<b>"+gameObject.ID+"<b>";
		}

		const st = this.div.style;
		st.left = gameObject.x + "px";
		st.top = gameObject.y + "px";
		st.position = "absolute";
		st.width = (LevelMap.blockSize*this.w)+"px";
		st.height = (LevelMap.blockSize*this.h)+"px";

		this.img = new Image();
		this.img.src = globals.config.imgById[gameObject.itemType.img].url;

		const imgSt = this.img.style;

		imgSt.width = st.width;
		imgSt.height = st.height;
		imgSt.position = "absolute";
		imgSt.left = "0px";
		imgSt.top = "0px";
		this.div.appendChild(this.img);
		//st.backgroundImage = "url('"+config.imgById[this.itemType.img].url+"')";
		// create divInfo
		this.divInfo = document.createElement("div");
		this.divInfo.id = gameObject.ID+"_divInfo";
		this.divInfo.innerHTML = "<b>"+gameObject.ID+"<b>";

		if (globals.showBuildingState) {
			this.div.appendChild(this.divInfo);
		}

		const bs = round(-LevelMap.blockSize/2);
		let borderOffset = 0;

		if (gameObject.showBorder) {
			borderOffset = 2;
			st.border = borderOffset + "px solid rgb(0, 255, 0)";
		}

		const margin = bs - borderOffset;
		st.marginLeft = margin + "px";
		st.marginTop = margin + "px";

		globals.aosLayerDiv.appendChild(this.div);
	}
	/**
	 *Display information about a status the building.
	 */
	updateInfo(gameObject) {
		if (globals.showBuildingState) {
			if(gameObject.state == STATE_PRODUCTION){
				this.divInfo.innerHTML = "status: production <br>"+
					"kolicestvo: " + gameObject.nt + "<br>"+
					"progress: " + gameObject.progr + "%"
			}

			if(gameObject.state == STATE_CONSTRUCTION){
				this.divInfo.innerHTML = "status: construction  <br>"+
					"progress: " + gameObject.progr + "%";
			}

			if(gameObject.state == STATE_REPAIRING){
				this.divInfo.innerHTML = "status: repairing  <br>"+
					"health: " + gameObject.health + "<br>"+
					"time health: " + gameObject.timeLeft + "";
			}

			if(gameObject.isWaitingForEmptyBlock == true){
				this.divInfo.innerHTML = "status: waiting for empty block <br>"+
					"kolicestvo: " + gameObject.nt + "<br>";
			}

			if(gameObject.state == STATE_ATTACK){
				this.divInfo.innerHTML = "status: attack <br>"
			}

			if (gameObject.state === STATE_READY) {
				this.divInfo.innerHTML = "status: Gotov";
			}
		}
	}
	step(gameObject) {
		this.updateInfo(gameObject);
	}
	animate(gameObject) {
		this.div.style.left = gameObject.x + "px";
		this.div.style.top = gameObject.y + "px";
	}
}

extendClass(ActiveObject, BasicBuilding);
extendClass(IBuilding, BasicBuilding);

export { BasicBuilding, GraphicComponent, HTMLBuildingGraphicComponent };
