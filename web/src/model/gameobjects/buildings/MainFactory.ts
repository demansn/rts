import * as globals from '../../../globals';
import { generateActiveObjectID, getClosureInstanceFunc } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { Factory } from './Factory';
import { HTMLBuildingGraphicComponent } from './BasicBuilding';
import { LevelMap } from '../../level/LevelMap';
import { round, min } from '../../../utils/MathUtils';
import { addListener, removeListener, MOUSE_MOVE, MOUSE_UP, KEY_UP } from '../../../activeObjects/userInputController/UserInputController_';
import {
	STATE_CONSTRUCTION,
	STATE_PRODUCTION,
	STATE_REPAIRING,
	STATE_READY,
	STATE_CHECKING_PLACEMENT,
	INSTALL_LINE,
	INSTALL_ONCE
} from '../constants';
import { GROUND } from '../../level/Surface';



var MainFactory = function(type) {
	this.ID = generateActiveObjectID();
	this.player = globals.player;
	this.itemType = type;
	this.name = type.name;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.itemsToProduce = [];
	this.enableDetection();
	this.init();
}
/**
 *The current block when choosing a place to build
 */
MainFactory.prototype.currentMovementBlock = null;
/**
 *The possibility of building.
 */
MainFactory.prototype.canConstructHere = false;
/**
 *Coordinates diva displayed when selecting a location for the construction of buildings in line
 */
MainFactory.prototype.coordinatesDiva = {};
/**
 *Coordinates of the line on which the building will be constructed/
 */
MainFactory.prototype.coordinatesLine = null;
/**
 *Check the status of
 */
MainFactory.prototype.checkState = function(){
	switch(this.state)
	{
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
		case STATE_CHECKING_PLACEMENT:
			this.checkingPlacement();
	}
}
/**
 * Adding the object to produce
 * @param itemView - The object selected for production in the factory menu.
 */
MainFactory.prototype.addItemToProduce = function(itemView){
	this.itemsToProduce[0] = itemView.type;

	if (this.state === STATE_READY) {
		this.startNextProduction();
	}
}
/**
 *The function takes the factory in the state of production(STATE_PRODUCTION)
 */
MainFactory.prototype.produce = function(){
	this.state = STATE_PRODUCTION;
//this.div.style.backgroundImage = "url('./assets/tanks/simple/22.5.png')";
}
/**
 * Completion of production
 */
MainFactory.prototype.finishProduction = function(){
	this.waitForOkBtn();
}
/**
 *The function takes the factory after completion of production in the wait state of construction(WAITING_OK_CLICK)
 */
MainFactory.prototype.waitForOkBtn = function(){
	this.state = this.WAITING_OK_CLICK;
}
/**
 *Function displays factory from the wait state
 */
MainFactory.prototype.finishWaitingForOkBtn = function(){
	this.checkingPlacement();
}
/**
 *The function takes the factory into a state of make ready(STATE_READY).
 */
MainFactory.prototype.makeReady = function(){
	this.state = STATE_READY;
	if(globals.shopMenu.factory == this){
		globals.shopMenu.updateItemsLockState();
	}
//	if(this.itemsToProduce.length > 0){
//		this.startNextProduction();
//	}
}
/**
 *The function takes the factory into a wait state for location of structures (STATE_CHECKING_PLACEMENT)
 */
MainFactory.prototype.checkingPlacement = function(){
	this.state = STATE_CHECKING_PLACEMENT;
	this.canConstructHere = false;
	this.showCheckPlacementDiv();
}
/**
 *Function displays the status of the factory site selection for construction
 */
MainFactory.prototype.finishCheckingPlacement = function(){
	this.canConstructHere = false;
	this.hideCheckPlacementDiv();
	this.makeReady();
}

/**
 *Show div - "checkPlacementDiv"
 */
MainFactory.prototype.showCheckPlacementDiv = function(){
	globals.levelViewDiv.appendChild(this.checkPlacementDiv);
	this.addListeners();
}
/**
 *Hide div - "checkPlacementDiv"
 */
MainFactory.prototype.hideCheckPlacementDiv = function(){
	this.coordinatesLine = null;
	globals.levelViewDiv.removeChild(this.checkPlacementDiv);
	this.removeListeners();
}

/**
 *The method of waiting for a mouse click
 *@param e - event listeners
 */
MainFactory.prototype.onMouseUp = function(e){
	if (this.state === this.WAITING_OK_CLICK) {
		if (this.currentProducedItem!== null) {
			this.placeDivStyle.height = (LevelMap.blockSize*this.currentProducedItem.height)+"px";
			this.placeDivStyle.width = (LevelMap.blockSize*this.currentProducedItem.width)+"px";
		}
		this.finishWaitingForOkBtn();
	}
	globals.shopMenu.setActiveFactory(this);
}

MainFactory.prototype.onMouseMoveFunc = null;
/**
 *Function sends the coordinates of the mouse on the map to select a construction site handed over.
 *@param e - event listeners
 */
MainFactory.prototype.onMouseMove = function(e){
	/**
	 *coordinates of the cursor along the axis of x
	 */
	var lx = parseInt(e.clientX || e.pageX) - globals.map.viewX;
	/**
	 *coordinates of the cursor along the axis of y
	 */
	var ly = parseInt(e.clientY || e.pageY) - globals.map.viewY;
	/**
  *block maps
	*/
	var f = globals.map.getBlockByPosition(lx, ly, true);
	if(f && globals.map.getBlock(f.x + this.w-1, f.y + this.h-1)){
		if (this.coordinatesLine != null) {
		}else {
			this.placeDivStyle.left = f.rect.center.x + "px";
			this.placeDivStyle.top = f.rect.center.y + "px";
		}
		if(this.currentMovementBlock == f){
		}	else {
			if(this.coordinatesLine==null){
				this.verifyingConstructionFactory(f);
			}else{
				this.verifyingConstructionLine(f);
			}
		}
		this.currentMovementBlock = f;
	}
}
/**
 *Verifying the construction site on the possibility of building a building.
 *@param f - block maps
 */
MainFactory.prototype.verifyingConstructionFactory = function (f){
	/**
  *the chosen location for the construction of buildings
  */
	var placeToBuild = [];
	/**
	 *block to check
	 */
	var b;
	// fill placeToBuild array
	/**
	 *block map coordinates on an axis x,y
	 */
	var x, y;
	for(x = f.x; x<f.x+this.currentProducedItem.width; x++){
		for(y = f.y; y<f.y+this.currentProducedItem.height; y++){
			// map.getBlock() automaticaly checks if block (x, y) is out of range and returns undefined
			b = globals.map.getBlock(x, y);
			if(b){
				placeToBuild.push(b);
			}
		}
	}
	// check placeToBuild array
	/**
	 *can or can not build in the block map
	 */
	var canBuild = true;
	for(var i = 0; i < placeToBuild.length; i++){
		b = placeToBuild[i];
		if(!b.isPassable || !b.isEmpty() || b.surface != GROUND){
			canBuild = false;
			break;
		}
	}
	if (canBuild) {
		this.canConstructHere = true;
	}	else{
		this.canConstructHere = false;
	}
}
/**
*Verification of the construction site on the possibility of constructing buildings in a line.
*@param f - block maps
*/
MainFactory.prototype.verifyingConstructionLine = function (f){

	if (this.coordinatesLine.y==f.y && this.coordinatesLine.x==f.x) {
		this.coordinatesDiva.dhw = (LevelMap.blockSize*this.currentProducedItem.height);
		this.coordinatesDiva.dy = this.coordinatesLine.y;
		this.coordinatesDiva.dx = this.coordinatesLine.x;
		this.coordinatesDiva.dleft = this.coordinatesLine.rect.center.x
		this.coordinatesDiva.dtop = this.coordinatesLine.rect.center.y
		this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
		this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
		this.placeDivStyle.left = this.coordinatesDiva.dleft+"px";
		this.placeDivStyle.top = this.coordinatesDiva.dtop+"px";
	}
	else{
		// растягивание дива по вертикали
		if(this.coordinatesLine.y<f.y && this.coordinatesLine.x==f.x){
			if(f.y>this.coordinatesDiva.dy){
				this.coordinatesDiva.dy++;
				this.coordinatesDiva.dhw += (LevelMap.blockSize*this.currentProducedItem.height);
				this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
			}
			if(f.y<=this.coordinatesDiva.dy){
				this.coordinatesDiva.dy--;
				this.coordinatesDiva.dhw -= (LevelMap.blockSize*this.currentProducedItem.height);
				this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
			}

		}else	if(this.coordinatesLine.y>f.y && this.coordinatesLine.x==f.x){
			if(f.y<this.coordinatesDiva.dy){
				this.coordinatesDiva.dtop -=(LevelMap.blockSize*this.currentProducedItem.height);
				this.coordinatesDiva.dy--;
				this.coordinatesDiva.dhw += (LevelMap.blockSize*this.currentProducedItem.height);
				this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.top = this.coordinatesDiva.dtop+"px";
			}
			if(f.y>=this.coordinatesDiva.dy){
				this.coordinatesDiva.dtop +=(LevelMap.blockSize*this.currentProducedItem.height);
				this.coordinatesDiva.dy++;
				this.coordinatesDiva.dhw -= (LevelMap.blockSize*this.currentProducedItem.height);
				this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.top = this.coordinatesDiva.dtop+"px";
			}
		}
		// растягивание дива по горезонтали
		if(this.coordinatesLine.x<f.x && this.coordinatesLine.y==f.y){
			if(f.x>this.coordinatesDiva.dx){
				this.coordinatesDiva.dx++;
				this.coordinatesDiva.dhw += (LevelMap.blockSize*this.currentProducedItem.width);
				this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
			}
			if(f.x<=this.coordinatesDiva.dx){
				this.coordinatesDiva.dx--;
				this.coordinatesDiva.dhw -= (LevelMap.blockSize*this.currentProducedItem.width);
				this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
			}
		}else	if(this.coordinatesLine.x>f.x && this.coordinatesLine.y==f.y){
			if(f.x<this.coordinatesDiva.dx){
				this.coordinatesDiva.dleft -=(LevelMap.blockSize*this.currentProducedItem.width);
				this.coordinatesDiva.dx--;
				this.coordinatesDiva.dhw += (LevelMap.blockSize*this.currentProducedItem.width);
				this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.left = this.coordinatesDiva.dleft+"px";
			}
			if(f.x>=this.coordinatesDiva.dx){
				this.coordinatesDiva.dleft +=(LevelMap.blockSize*this.currentProducedItem.width);
				this.coordinatesDiva.dx++;
				this.coordinatesDiva.dhw -= (LevelMap.blockSize*this.currentProducedItem.width);
				this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.left = this.coordinatesDiva.dleft+"px";
			}
		}
		else{
			if(this.coordinatesLine.y!=f.y && this.coordinatesLine.x!=f.x){
				this.coordinatesDiva.dhw = (LevelMap.blockSize*this.currentProducedItem.height);
				this.coordinatesDiva.dy = this.coordinatesLine.y;
				this.coordinatesDiva.dx = this.coordinatesLine.x;
				this.coordinatesDiva.dleft = this.coordinatesLine.rect.center.x
				this.coordinatesDiva.dtop = this.coordinatesLine.rect.center.y
				this.placeDivStyle.width = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.height = this.coordinatesDiva.dhw+"px";
				this.placeDivStyle.left = this.coordinatesDiva.dleft+"px";
				this.placeDivStyle.top = this.coordinatesDiva.dtop+"px";
			}
		}
	}


	/**
  *the chosen location for the construction of buildings
  */
	var placeToBuild = [];
	/**
	 *block to check
	 */
	var b;
	// fill placeToBuild array
	/**
	 *block map coordinates on an axis
	 */
	var x, y, dx ,dy;
	dx = this.coordinatesDiva.dx;
	dy = this.coordinatesDiva.dy;
	if(this.coordinatesLine.x<this.coordinatesDiva.dx||this.coordinatesLine.y<this.coordinatesDiva.dy){
		for(x = this.coordinatesLine.x; x<=dx; x++){
			for(y = this.coordinatesLine.y; y<=dy; y++){
				// map.getBlock() automaticaly checks if block (x, y) is out of range and returns undefined
				b = globals.map.getBlock(x, y);
				if(b){
					placeToBuild.push(b);
				}
			}
		}
	}
	if (this.coordinatesLine.x>this.coordinatesDiva.dx||this.coordinatesLine.y>this.coordinatesDiva.dy){
		for(x = this.coordinatesLine.x; x>=dx; x--){
			for(y = this.coordinatesLine.y; y>=dy; y--){
				// map.getBlock() automaticaly checks if block (x, y) is out of range and returns undefined
				b = globals.map.getBlock(x, y);
				if(b){
					placeToBuild.push(b);
				}
			}
		}
	}

	// check placeToBuild array
	/**
	 *can or can not build in the block map
	 */
	var canBuild = true;
	for(var i = 0; i < placeToBuild.length; i++){
		b = placeToBuild[i];
		if(!b.isPassable || !b.isEmpty() || b.surface != GROUND){
			canBuild = false;
			break;
		}
	}
	if(canBuild){
		this.canConstructHere = true;
	}	else{
		this.canConstructHere = false;
	}
}
/**
 *Adding event listeners
 *@param e - event listeners
 */
MainFactory.prototype.addListeners = function(e){
	addListener(MOUSE_MOVE,this.onMouseMoveFunc);
	addListener(MOUSE_UP,this.onNewFactoryMouseUpFunc);
	addListener(KEY_UP,this.onKeyUpFunc);
}
/**
 *Removing event listeners
 *@param e - event listeners
 */
MainFactory.prototype.removeListeners = function(e){
	removeListener(MOUSE_MOVE, this.onMouseMoveFunc);
	removeListener(MOUSE_UP, this.onNewFactoryMouseUpFunc);
	removeListener(KEY_UP, this.onKeyUpFunc);
}
MainFactory.prototype.onKeyUpFunc = null;
/**
 *The method tracks the keystrokes.
 *@param e - event listeners
 */
MainFactory.prototype.onKeyUp = function(e){
	var key = e.keyCode || e.charCode;
	if(key == 27 && this.state == STATE_CHECKING_PLACEMENT){
		this.cancelPlacement();
	}
}
/**
 *Function cancels the choice of location for the construction of buildings.
 */
MainFactory.prototype.cancelPlacement = function(){
	this.hideCheckPlacementDiv();
	this.waitForOkBtn();
}
MainFactory.prototype.onNewFactoryMouseUpFunc = null;
/**
 *The construction of the building by pressing the mouse
 *@param e - event listeners
 */
MainFactory.prototype.onNewFactoryMouseUp = function(e){
	/**
	 *coordinates of the cursor along the axis of x
	 */
	const lx = parseInt(e.clientX || e.pageX) - globals.map.viewX;
	/**
	 *coordinates of the cursor along the axis of y
	 */
	const ly = parseInt(e.clientY || e.pageY) - globals.map.viewY;

	if(this.canConstructHere == true && globals.map.getBlockByPosition(lx,ly, true) == this.currentMovementBlock){
		if(this.currentProducedItem.installationType == INSTALL_LINE){
			this.installLine();
		} else {
			var facto = this.currentProducedItem.createInstanse();
			facto.setPosition(this.currentMovementBlock.rect.center.x,this.currentMovementBlock.rect.center.y);
			globals.pc.addActiveObject(facto);
			globals.player.addItemInstanse(facto);
			this.itemsToProduce.shift();
			this.finishCheckingPlacement();
		}
	}

}
/**
 *Production of the buildings under construction in line
 */
MainFactory.prototype.installLine = function(){
	if (this.coordinatesLine == null) {
		this.showCheckPlacementDiv();
		this.coordinatesLine = this.currentMovementBlock;
		this.coordinatesDiva.dhw = (LevelMap.blockSize*this.currentProducedItem.height);
		this.coordinatesDiva.dy = this.coordinatesLine.y;
		this.coordinatesDiva.dx = this.coordinatesLine.x;
		this.coordinatesDiva.dleft = this.coordinatesLine.rect.center.x
		this.coordinatesDiva.dtop = this.coordinatesLine.rect.center.y
	} else {
		if(this.canConstructHere == true){
			if(this.coordinatesLine.x<=this.coordinatesDiva.dx || this.coordinatesLine.y<=this.coordinatesDiva.dy){
				for(var x=this.coordinatesLine.x;x<=this.coordinatesDiva.dx; x++){
					for(var y=this.coordinatesLine.y;y<=this.coordinatesDiva.dy; y++){
						var facto = this.currentProducedItem.createInstanse();
						var wall = globals.map.getBlock(x, y);
						facto.setPosition(wall.rect.center.x,wall.rect.center.y);
						globals.pc.addActiveObject(facto);
						globals.player.addItemInstanse(facto);
					}
				}
			}else{
				for(var x=this.coordinatesLine.x;x>=this.coordinatesDiva.dx; x--){
					for(var y=this.coordinatesLine.y;y>=this.coordinatesDiva.dy; y--){
						var facto = this.currentProducedItem.createInstanse();
						var wall = globals.map.getBlock(x, y);
						facto.setPosition(wall.rect.center.x,wall.rect.center.y);
						globals.pc.addActiveObject(facto);
						globals.player.addItemInstanse(facto);
					}
				}
			}
			this.itemsToProduce.shift();
			this.finishCheckingPlacement();
		}
	}
}

/**
 *Check and call method returns the previous state of the factory.
 */
MainFactory.prototype.endCurrentState = function(){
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
		case STATE_READY:
			this.finishCheckingPlacement();
			break;
	}
}
/*
 * method for active object activity per step
 */
MainFactory.prototype.step = function(step) {
	if (this.isAlive) {
		if (this.state != STATE_READY) {
			if (this.state == STATE_PRODUCTION) {
				if (!this.isWaitingForEmptyBlock) {
					this.stateTime += globals.pc.stepDuration;
				}

				if (this.stateTime >= this.timeProduce) {
					this.stateTime = 0;
					this.progr = 0;
					if (globals.shopMenu.factory == this) {
						globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateProgress(0);
					}
					this.endCurrentState();
				} else {
					this.progr = min((this.stateTime / this.timeProduce)*100 + 1, 100).toFixed(0);
					if (globals.shopMenu.factory == this) {
						globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateProgress(this.progr);
					}
				}
			}

			if (this.state === STATE_CONSTRUCTION) {
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);

				if (this.stateTime >= this.timeConstruction) {
					this.stateTime = 0;
					this.progr = 0;
					this.endCurrentState();
				}
			}
			if (this.state == STATE_REPAIRING) {
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth-round(this.timeLeft / (this.timeRep));

				if(this.timeLeft < 0){
					this.endCurrentState();
				}
			}

			if (this.state == this.WAITING_OK_CLICK) {
				this.steps += 1;

				if (this.steps == 30) {
					this.op = 0.3;
				}
				if (this.steps == 60) {
					this.steps = 0;
					this.op = 1;
				}
			}

			this.graphicComponent.step(this);

			if(globals.shopMenu.factory == this){
				globals.shopMenu.updateItemsLockState();
			}
		}
	} else {
		this.stepsToDeath--;

		if (this.stepsToDeath === 0) {
			this.die();
		}
	}
}
/**
 * method for active object initialization
 */
MainFactory.prototype.init = function(){
	Factory.prototype.init.call(this);
	this.onNewFactoryMouseUpFunc = getClosureInstanceFunc(this, this.onNewFactoryMouseUp);
	this.onKeyUpFunc = getClosureInstanceFunc(this, this.onKeyUp);
	this.onMouseMoveFunc = getClosureInstanceFunc(this, this.onMouseMove);
	this.onMouseDownFunc = getClosureInstanceFunc(this, this.onMouseDown);

	this.checkState();
}

class HTMLMainFactoryGraphicComponent extends HTMLBuildingGraphicComponent {
	/**
	 *Div outputting information about the state of
	 */
	divInfo = null;
	/**
	 *Div of informing the completion of production
	 */
	divOK = null;
	/**
	 *Div showing when choosing a site for construction of the building
	 */
	checkPlacementDiv = null;
	/**
	 *The style div - "checkPlacementDiv"
	 */
	placeDivStyle = null;

	/*
	 *Create div - "checkPlacementDiv"
	 */
	createCheckPlacementDiv(gameObject){
		this.checkPlacementDiv = document.createElement("div");
		this.checkPlacementDiv.id = gameObject.ID + "_checkPlacementDiv";
		this.placeDivStyle = this.checkPlacementDiv.style;
		this.placeDivStyle.left = gameObject.x + "px";
		this.placeDivStyle.top = gameObject.y + "px";
		this.placeDivStyle.position = "absolute";

		this.setBorder(false);
	}

	/**
	 *Setting border div - placeDivStyle
	 */
	setBorder(canConstruct){
		const bs = round(-LevelMap.blockSize/2);
		this.placeDivStyle.border = "2px solid "+(canConstruct ? "rgb(0, 255, 0)" : "rgb(255, 0, 0)");
		this.placeDivStyle.marginLeft = (bs - 2)+"px";
		this.placeDivStyle.marginTop = (bs - 2)+"px";
	}

	/**
	 *Create a Div - "divOK"
	 */
	createDivOk(gameObject){
		// create divOK
		this.divOK = document.createElement("div");
		this.divOK.id = gameObject.ID + "_divOK";
		this.divOK.innerHTML = "<p style='vertical-align:middle;font-weight:bold;text-align: center;'>OK</p>";

		const bs = round(-LevelMap.blockSize / 2);
		const stOK = this.divOK.style;

		stOK.left = round(LevelMap.blockSize*gameObject.w / 2) + "px";
		stOK.top = round(LevelMap.blockSize*gameObject.h / 2) + "px";
		stOK.position = "absolute";
		stOK.background = "rgb(255, 255, 255)";
		stOK.width = LevelMap.blockSize + "px";
		stOK.height = LevelMap.blockSize + "px";
		stOK.marginLeft = bs + "px";
		stOK.marginTop = bs + "px";
		stOK.display = "none";

		this.div.appendChild(this.divOK);
	}
	init(gameObject) {
		super.init(gameObject);
		this.createDivOk();
		this.createCheckPlacementDiv();
	}

	updateInfo(gameObject) {
			if (gameObject.state == STATE_PRODUCTION) {
				this.divInfo.innerHTML = "status: produce <br>"+ "progress: " + gameObject.progr + "%"
			}

			if (gameObject.state == STATE_CONSTRUCTION) {
				this.divInfo.innerHTML = "status: construction  <br>"+ "progress: " + gameObject.progr + "%";
			}

			if (gameObject.state == STATE_REPAIRING) {
				this.divInfo.innerHTML = "status: repairing  <br>"+
					"health: " + gameObject.health + "<br>"+
					"time health: " + gameObject.timeLeft + "";
			}

			if (gameObject.isWaitingForEmptyBlock == true) {
				this.divInfo.innerHTML = "status: Ojidanie <br>"+
					"kolicestvo: " + gameObject.nt + "<br>"
			}

			if (gameObject.state == gameObject.WAITING_OK_CLICK){
				this.divInfo.innerHTML = "status: WAITING_OK_CLICK";
				this.divOK.childNodes[0].style.display = gameObject.op == 1 ? "block" : "none";
			}
	}

	step(gameObject) {
		super.step(gameObject);

		this.divOK.style.display = gameObject.state = gameObject.WAITING_OK_CLICK ? "block" : 'none';
		this.setBorder(gameObject.canConstructHere);
	}
	transitionState(exitState, enterState) {

	}
}

extendClass(Factory, MainFactory);

export { MainFactory, HTMLMainFactoryGraphicComponent };
