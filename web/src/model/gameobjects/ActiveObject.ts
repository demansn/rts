import * as globals from '../../globals';
import { round, random } from '../../utils/MathUtils';
import { ERROR } from '../../utils/DebugInfo';
import { generateActiveObjectID, getClosureInstanceFunc } from './activeObjectUtils';
import { AnimationController } from '../../view/AnimationController';

class ActiveObject {
	constructor(itemType) {
		this.ID = generateActiveObjectID();
		this.name = itemType.i || 0;
		this.itemType = itemType;
		this.player = globals.player;
		this.init();
	}

	get typeClass() {
		return this.itemType.typeName;
	}
}

ActiveObject.prototype.stepsToDeath = null;
ActiveObject.prototype.x = 150;
ActiveObject.prototype.y = 150;
ActiveObject.prototype.lastX = -1;
ActiveObject.prototype.lastY = -1;
ActiveObject.prototype.cb = null;
ActiveObject.prototype.cbt = null;
/**
 *The maximum health of the active object.
 */
ActiveObject.prototype.maxHealth = 1;
/**
 *The current health of the active object.
 */
ActiveObject.prototype.health  = 1;
/**
 *Installed configuration of the type of the active object.
 */
ActiveObject.prototype.itemType = null;
/**
 *
 */
ActiveObject.prototype.player = null;
/**
 *This method sets the empty block of map the active object.
 */
ActiveObject.prototype.setCurrentBlock = function(b){
	if(this.cb && (!this.cbt || (this.cb.id != this.cbt.id && this.cb.id != b.id))){
		if(globals.isDebugView){
			this.cb.div.style.border = "";
		}
		this.cb.removeObject(this);
	} else {
	//log("ao "+this.ID+": setCurrentBlock("+b.id+"): not removed from old block "+(this.cb ? this.cb.id : null));
	}
	this.cb = b;
	if(globals.isDebugView){
		this.cb.div.style.border = "2px solid rgb(100, 0, 100)";
	}
	if(!this.cb.containsOnly(this.ID)){
		this.cb.addObject(this);
	}
}
ActiveObject.prototype.isAlive = true;
ActiveObject.prototype.death = function(){
	const ao = this;

	if (ao.isAlive) {
		ao.health = 0;
		ao.isAlive = false;
		const explosion = new AnimationController(globals.config.animById[2], this);

		explosion.play(0);
		this.stepsToDeath = explosion.animFrames.length;

		globals.pc.addActiveObject(explosion);
	}
}
ActiveObject.prototype.leaveDebris = function(){
	//var sbc = globals.map.getBlock(this.cb.x, this.cb.y).rect.center;
	var explosion = new AnimationController(globals.config.animById[1], this);
	//explosion.setPosition(sbc.x, sbc.y);
	explosion.play(0);
	globals.pc.addActiveObject(explosion);
}
/**
*Complete removal of the active object
*/
ActiveObject.prototype.die = function(){
	var f;
	var t = this;
	var x,y;
	t.health = 0;
	t.div.parentNode.removeChild(t.div);
	if(t.cb){
		for( x = t.cb.x; x <= t.cb.x + t.itemType.width - 1;x++){
			for( y = t.cb.y; y <= t.cb.y + t.itemType.height - 1;y++){
				f = globals.map.getBlock(x, y);
				f.removeObject(t);
			}
		}
		if(t.cbt && t.cb != t.cbt){
			for( x = t.cbt.x; x <= t.cbt.x + t.itemType.width - 1;x++){
				for( y = t.cbt.y; y <= t.cbt.y + t.itemType.height - 1;y++){
					f = globals.map.getBlock(x, y);
					f.removeObject(t);
				}
			}
		}
	} else if (t.cbt != null) {
		for( x = t.cbt.x; x <= t.cbt.x + t.itemType.width - 1;x++){
			for( y = t.cbt.y; y <= t.cbt.y + t.itemType.height - 1;y++){
				f = globals.map.getBlock(x, y);
				f.removeObject(t);
			}
		}
	} else {
		alert("ActiveObject.prototype.die: t.cb and t.cbt are null!");
	}
	this.leaveDebris();
	t.disableDetection();
	t.removeControlls();
	globals.pc.removeActiveObject(t);
}

ActiveObject.prototype.enable = function(){
	this.enableDetection();
	globals.pc.addActiveObject(this);
	this.div.style.display = "block";
};

ActiveObject.prototype.disable = function(){
	var f;
	var x,y;

	this.div.style.display = "none";
	if(this.cb){
		for( x = this.cb.x; x <= this.cb.x + this.itemType.width - 1;x++){
			for( y = this.cb.y; y <= this.cb.y + this.itemType.height - 1;y++){
				f = globals.map.getBlock(x, y);
				f.removeObject(this);
			}
		}
		if(this.cbt && this.cb != this.cbt){
			for( x = this.cbt.x; x <= this.cbt.x + this.itemType.width - 1;x++){
				for( y = this.cbt.y; y <= this.cbt.y + this.itemType.height - 1;y++){
					f = globals.map.getBlock(x, y);
					f.removeObject(this);
				}
			}
		}
	} else if(this.cbt){
		for( x = this.cbt.x; x <= this.cbt.x + this.itemType.width - 1;x++){
			for( y = this.cbt.y; y <= this.cbt.y + this.itemType.height - 1;y++){
				f = globals.map.getBlock(x, y);
				f.removeObject(this);
			}
		}
	} else {
		alert("ActiveObject.prototype.disable(): t.cb and t.cbt are null!");
	}
	this.cb = null;
	this.cbt = null;
	this.disableDetection();
	globals.pc.removeActiveObject(this);
}

ActiveObject.prototype.createControlls = function(){};
ActiveObject.prototype.removeControlls = function(){};

ActiveObject.prototype.setNextBlock = function(b){
	if(this.cbt && this.cbt.id != this.cb.id && this.cbt.id != b.id){
		if(globals.isDebugView){
			this.cbt.div.style.border = "";
		}
		this.cbt.removeObject(this);
	} else {
	//log("ao "+this.ID+": setNextBlock("+b.id+"): not removed from old block "+(this.cbt ? this.cbt.id : null));
	}
	this.cbt = b;
	if(globals.isDebugView){
		this.cbt.div.style.border = "2px solid rgb(100, 255, 100)";
	}
	if(!this.cbt.containsOnly(this.ID)){
		this.cbt.addObject(this);
	}
}
/**
*Set the position of the active object.
*@param x - Placement of coordinates on a map on the x axis
*@param y - Placement of coordinates on a map on the y axis
*/
ActiveObject.prototype.setPosition = function(x, y){
	var b = globals.map.getBlockByPosition(x, y);
	var isEmpty = b.isEmpty();
	if(isEmpty || b.containsOnly(this.ID)){
		this.x = x;
		this.y = y;
		this.setCurrentBlock(b);
		this.setNextBlock(b);
	} else {
		ERROR("can't set this position ("+x+","+y+"), block already busy!");
	}
};
/**
*The div active object.
*/
ActiveObject.prototype.div = "";
/**
*The image active object.
*/
ActiveObject.prototype.img = "";
/**
*The ID of the active object.
*/
ActiveObject.prototype.ID = -1;
/**
*The name of the active object
*/
ActiveObject.prototype.name = "";

/**
* method for active object activity per step
*/
ActiveObject.prototype.step = function(step) {
	var dx, dy;
	for (var i = 0; i < 50; i++) {
		dx = round(random()*3 - 1.5);
		dy = round(random()*3 - 1.5);
	}
	this.x+= dx;
	this.y+= dy;
};

/**
* method for active object animation
*/
ActiveObject.prototype.animate = function(){
	if(this.lastX != this.x){
		this.div.style.left = (this.lastX = this.x) + "px";
	}
	if(this.lastY != this.y){
		this.div.style.top = (this.lastY = this.y) + "px";
	}
}
/**
* method for active object initialization
*/
ActiveObject.prototype.init = function(){
	this.div = document.createElement("div");
	this.div.id = this.ID;
	this.div.innerHTML = "<b>"+this.ID+"<b>";
	this.div.style.left = this.x+"px";
	this.div.style.top = this.y+"px";
	this.div.style.position = "absolute";
	this.div.style.marginLeft = "50%";
	this.div.style.marginTop = "50%";
	globals.aosLayerDiv.appendChild(this.div);
}

export { ActiveObject, generateActiveObjectID, getClosureInstanceFunc, NEXT_ACTIVEOBJECT_ID };
