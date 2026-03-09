import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { BasicBuilding } from './BasicBuilding';
import { LevelMap } from '../../level/LevelMap';
import { round } from '../../../utils/MathUtils';
import { getEl } from '../../../view/UIController';
import { RadarView } from '../../../view/menu/RadarView';
import { STATE_CONSTRUCTION, STATE_REPAIRING, STATE_READY } from '../constants';

var Radar = function(type) {
	this.ID = generateActiveObjectID();
	this.player = globals.player;
	this.itemType = type;
	this.name = type.name;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.enableDetection();
	this.init();
}
/**
 *Div which displays div each object that is on the map.
 */
Radar.prototype.displayRadar = null;
/**
 *Counter objects added to the list "viewObjDiv".
 */
Radar.prototype.objectsAmount = 0;
/**
 *A dynamic list of objects which are initialized and displayed on the display radar div.
 */
Radar.prototype.viewObjDiv = {};
/**
 *This array is designed to make it all the displayed objects on the display of radar, before cleaning the display.
 */
Radar.prototype.casheViewObjDiv = [];
/**
 *Initialize the diva for each object.
 */
Radar.prototype.initObjects = function(objects){
	// clear objects list
	this.stop();

	for(var id in objects){
		this.addObj(objects[id]);
	}
}
/**
 *This function clears the screen and puts all of the objects "viewObjDiv" an array "casheViewObjDiv".
 */
Radar.prototype.stop = function(){
	if(this.objectsAmount > 0){
		for(var id in this.viewObjDiv){
			this.removeObj(id);
		}
	}
}
/**
 *This function adds a new object in  "viewObjDiv"
 *@param objToAdd - The object for which to initialize the div.
 */
Radar.prototype.addObj = function(objToAdd){
	var view;
	if(this.casheViewObjDiv.length > 0){
		view = this.casheViewObjDiv.pop();
		view.applyObject(objToAdd);
	}else{
		view = new RadarView(objToAdd);
	}
	this.viewObjDiv[objToAdd.ID] = view;
	this.displayRadar.appendChild(view.div);
	this.objectsAmount++;
}
/**
 * This function removes the objects from the viewObjDiv
 * @param objToRemoveID - ID of the object to be deleted.
 */
Radar.prototype.removeObj = function(objToRemoveID){

	var view;
	view = this.viewObjDiv[objToRemoveID];
	this.casheViewObjDiv.push(view);
	this.displayRadar.removeChild(view.div);
	delete this.viewObjDiv[objToRemoveID];
	this.objectsAmount--;
}
/**
 *This method updates the displayed objects on the display of radar
 */
Radar.prototype.scanning = function(){
	globals.detectorManager.setActiveDetector(this);
	for(var id in this.viewObjDiv){
		this.viewObjDiv[id].update();
	}
}
/**
 *Method for active object activity per step
 */
Radar.prototype.step = function(step){
	if(this.isAlive){
		if(this.state != STATE_READY){

			if(this.state == STATE_CONSTRUCTION){
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);
				this.updateInfo();
				if(this.stateTime >= this.timeConstruction){
					this.stateTime = 0;
					this.progr = 0;

					this.endCurrentState();
				}
			}
			if(this.state == STATE_REPAIRING){
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth - round(this.timeLeft/(this.timeRep));
				this.updateInfo();
				if(this.timeLeft < 0){
					this.endCurrentState();
				}
			}
		}
		if(this.state == STATE_READY || this.state == STATE_REPAIRING){
			this.scanning();
		}
	} else {
		this.stepsToDeath--;
		if(this.stepsToDeath == 0){
			this.die();
		}
	}
};
/**
 *Method for class initialization.
 */
Radar.prototype.init = function(){
	this.div = document.createElement("div");
	this.div.id = this.ID;
	if(globals.showBuildingState){
		this.div.innerHTML = "<b>"+this.ID+"<b>";
	}
	var st = this.div.style;
	st.left = this.x+"px";
	st.top = this.y+"px";
	st.position = "absolute";
	st.width = (LevelMap.blockSize*this.w)+"px";
	st.height = (LevelMap.blockSize*this.h)+"px";

	this.img = new Image();
	this.img.src = globals.config.imgById[this.itemType.img].url;
	var imgSt = this.img.style;
	imgSt.width = st.width;
	imgSt.height = st.height;
	imgSt.position = "absolute";
	imgSt.left = "0px";
	imgSt.top = "0px";
	this.div.appendChild(this.img);
	//st.backgroundImage = "url('"+config.imgById[this.itemType.img].url+"')";
	// create divInfo
	this.divInfo = document.createElement("div");
	this.divInfo.id = this.ID+"_divInfo";
	this.divInfo.innerHTML = "<b>"+this.ID+"<b>";
	if(globals.showBuildingState){
		this.div.appendChild(this.divInfo);
	}

	var bs = round(-LevelMap.blockSize/2);
	var borderOffset = 0;
	if(this.showBorder){
		borderOffset = 2;
		st.border = borderOffset + "px solid rgb(0, 255, 0)";
	}
	var margin = bs - borderOffset;
	st.marginLeft = margin + "px";
	st.marginTop = margin + "px";
	globals.aosLayerDiv.appendChild(this.div);
	this.displayRadar  = getEl("displayRadar");
	this.checkState();
}
extendClass(BasicBuilding, Radar);

export { Radar };
