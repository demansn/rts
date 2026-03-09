import * as globals from '../../../globals';
import { generateActiveObjectID, ActiveObject } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { IUnit } from './IUnit';
import { PathFinder } from '../../../utils/PathFinder';
import { Rectangle, Point } from '../../../utils/Rectangle';
import { LevelMap } from '../../level/LevelMap';
import { sqrt, pow, min, max, round, getAngleBetweenPoints, sqrtFast } from '../../../utils/MathUtils';
import { DEBUG, ERROR } from '../../../utils/DebugInfo';
import { onMouseUpWaitingForTarget, cancelTargetSelectionOnScene } from '../../../activeObjects/userInputController/UserInputController_';
import { TypeName } from '../../config/TypeName';
import { FactoryProcessingResources } from '../buildings/FactoryProcessingResources';
import { TankFast } from './TankFast';


var CollectorResourcesScope = function(){};
CollectorResourcesScope.prototype.oldTx = -1;
CollectorResourcesScope.prototype.oldTy = -1;
CollectorResourcesScope.prototype.ctx = 0;
CollectorResourcesScope.prototype.cty = 0;
CollectorResourcesScope.prototype.dx = 0;
CollectorResourcesScope.prototype.dy = 0;
CollectorResourcesScope.prototype.ts = 0;
CollectorResourcesScope.prototype.cf = 0;
CollectorResourcesScope.prototype.np = 0;
CollectorResourcesScope.prototype.tBlocks = null;
CollectorResourcesScope.prototype.isMyBlock = false;
CollectorResourcesScope.prototype.tryNum = 0;
CollectorResourcesScope.prototype.md = 0;
CollectorResourcesScope.prototype.dxd = 0;
CollectorResourcesScope.prototype.dyd = 0;
CollectorResourcesScope.prototype.canMoveTo = false;
CollectorResourcesScope.prototype.b = null;
CollectorResourcesScope.prototype.bids = null;
CollectorResourcesScope.prototype.bta = null;


var WAIT = 0
var UNLOADING = 1;
var COLLECT = 2;
var INIT = 3;
var CHOICE = 4;

var CollectorResources = function (type){
	this.ID = generateActiveObjectID();

	this.player = globals.player;
	this.itemType = type;
	this.name = type.name || 0;
	this.x = 0;
	this.y = 0;
	this.speed = type.speed;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.maxHealth = type.maxHealth;
	this.rect = new Rectangle(this.x, this.y, this.w, this.h);
	this.scope = new CollectorResourcesScope();
	this.enableDetection();
	this.init();
}

CollectorResources.prototype.action = INIT;
CollectorResources.prototype.time = 0;
/**
 *Flag of the collector load
 */
CollectorResources.prototype.loaded = false;
/**
 *The volume of collector.
 */
CollectorResources.prototype.volume = 0;
/**
 * Factory for processing of spice.
 **/
CollectorResources.prototype.factory = null;


CollectorResources.prototype.tCb = null;

/**
 * The array of blocks with spice.
 */
CollectorResources.prototype.resources = [];
/**
 * Current block with spice.
 */
CollectorResources.prototype.cbRes = null;
/**
 *Width of the tank.
 */
CollectorResources.prototype.w = 0;
/**
 *Height of the tank.
 */
CollectorResources.prototype.h = 0;
CollectorResources.prototype.rect = null;
/**
 *The coordinates of the selected object as a target, the x-axis
 */
CollectorResources.prototype.tx = 0;
/**
 *The coordinates of the selected object as a target, the y-axis
 */
CollectorResources.prototype.ty = 0;
/**
 *The active object is selected as the target
 */
CollectorResources.prototype.to = null;
/**
 *The speed of movement of the tank
 */
CollectorResources.prototype.speed = 0;
CollectorResources.prototype.chs = 0;
CollectorResources.prototype.angle = 0;
CollectorResources.prototype.lastAngle = 0;
CollectorResources.prototype.blocks = null;
CollectorResources.prototype.scope = null;
CollectorResources.prototype.pf = new PathFinder(this);
/**
 *Counter waiting.
 */
CollectorResources.prototype.waitCounter = 0;
/**
 *Waiting time.
 */
CollectorResources.prototype.waitDelay = 10;
/**
 *This property determines has or not a tank target.
 */
CollectorResources.prototype.hasTarget = false;
CollectorResources.prototype.animationByAngle = null;
/**
 * Search for spice processing plant.
 */
CollectorResources.prototype.setFactory = function(){
	var factories = [];
	var ao = this;
	var fact;

	for(var p in this.player.instance){
		if(this.player.instance[p].typeClass === TypeName.BUILDING && this.player.instance[p].itemType.resourceId == ao.itemType.resourceId){
			factories.push(this.player.instance[p]);
		}
	}
	var aoTl = ao.cb.rect.tl;
	var minDistance = round(aoTl.distanseTo(factories[0].x, factories[0].y));
	var distance;
	for (var i = 0; i < factories.length; i++){
		if((distance = round(aoTl.distanseTo(factories[i].x, factories[i].y))) <= minDistance){
			minDistance = distance;
			fact = factories[i];
		}
	}
	this.factory = fact;
}
/**
 * This method looks at the map of spice.
 */
CollectorResources.prototype.searchResources = function(){
	var cb;
	for(var x = 0; x < globals.map.width; x ++){
		for(var y = 0; y < globals.map.height; y++){
			cb = globals.map.getBlock(x, y);
			if(cb.resource  && cb.resource.volume > 0){
				this.resources.push(cb);
			}
		}
	}
}
/**
 * Search for the next block with spice
 */
CollectorResources.prototype.searchNextResource = function(){
	var resources = this.resources;
	var res;
	var ao = this;
	var cbRes = null;

	var newResources = [];
	while(resources.length > 0){
		cbRes  = resources.pop();
		if(cbRes.resource.volume > 0){
			newResources.push(cbRes)
		}
	}


	var tl = ao.cb.rect.tl;
	var distance;
	cbRes  = newResources[0];

	if(cbRes){

		var minDistance = round(tl.distanseTo(cbRes.rect.x, cbRes.rect.y));
		for(var i = 0; i < newResources.length; i++){
			cbRes = newResources[i];
			if(cbRes.isPassable &&	cbRes.isEmpty()){
				distance = round(tl.distanseTo(cbRes.rect.x, cbRes.rect.y))
				if(distance <= minDistance){
					minDistance = distance;
					res = cbRes;
				}
			}
		}
	}
	this.resources = newResources;
	this.cbRes = res;
}
/**
 * This method unloads collector.
 * @param vol - amount of spice discharge at once
 * @return amount of spice discharge at once
 */
CollectorResources.prototype.unloadingResources = function(vol){
	if(this.volume > 0){
		this.volume -= vol;
		return vol;
	} else{
		this.volume = 0;
		this.loaded = false;
		return 0;
	}
}
CollectorResources.prototype.setTargetCoords = function(x, y){
	this.setBorder(false);

	this.to = null;
	var cb = globals.map.getBlockByPosition(x, y);
	this.toMove(x, y);

	if(cb.resource && cb.resource.volume > 0){
		this.cbRes = cb;
		this.endCurrentAction();
	} else {
		this.wait()
	}
}

/**
 * This method sets the object as a target.
 *@param ao - the active object
 */
CollectorResources.prototype.setTargetObject = function(ao){
	this.setBorder(false);
	if(ao.player.id == this.player.id){
		if(ao.typeClass === TypeName.BUILDING && ao instanceof FactoryProcessingResources){
			this.factory = ao;
			if(this.volume > 0 && ao.entry){
				this.unloading();
				this.to = null;
			} else {
				this.to = ao;
				this.toMove(this.to.cb.rect.center.x, this.to.cb.rect.center.y);
				this.wait();
			}
		} else {
			this.to = ao;
			this.toMove(this.to.cb.rect.center.x, this.to.cb.rect.center.y);
			this.wait();
		}
	}
}
/**
 * This method deselects target.
 */
CollectorResources.prototype.cancelTargetSelection = function(){
	this.setBorder(false);
}

/**
 * on mouse TankFast up
 * @param
 */
CollectorResources.prototype.onMouseUp = function(e){
	if(this.isAlive){
		if(!e.ctrlKey){
			cancelTargetSelectionOnScene();
		}
		this.setBorder(true);
		onMouseUpWaitingForTarget.push(this);

		if(e.preventDefault){
			e.preventDefault();
		} else {
			e.returnValue = false;
		}
		return false;
	}
}
/**
 * Assembly of spice.
 */
CollectorResources.prototype.assemblyResources = function(){
	var oneRes = 10;
	if(this.volume >= this.itemType.maxVolume){
		this.volume = this.itemType.maxVolume;
		this.loaded = true;
		this.cbRes = null;
	} else {
		if(this.cbRes.resource.volume > 0){
			this.volume += this.cbRes.resource.takeResources(oneRes);
		} else {
			this.cbRes = null;
		}
	}
}
CollectorResources.prototype.endCurrentAction = function(){
	switch(this.action){
		case CHOICE:
			this.actionChoice();
			break;
		case COLLECT:
			this.collectEnd();
			break;
		case UNLOADING:
			this.unloadingEnd();
			break;
		case INIT:
			this.initEnd();
			break;
		case WAIT:
			this.waitEnd();
			break;
	}
};
CollectorResources.prototype.toMove = function(x,y){
	this.tx = x;
	this.ty = y;
	this.hasTarget = true;
}
CollectorResources.prototype.unloading = function(){
	this.action = UNLOADING;
}
CollectorResources.prototype.collect = function() {
	this.action = COLLECT;
}
CollectorResources.prototype.wait = function() {
	this.action = WAIT;
}
CollectorResources.prototype.actionChoice = function() {
	this.action = CHOICE;
}
CollectorResources.prototype.initEnd = function() {
	this.actionChoice();
}
CollectorResources.prototype.unloadingEnd = function() {
	this.actionChoice();
}
CollectorResources.prototype.collectEnd = function() {
	this.actionChoice();
}

CollectorResources.prototype.waitEnd = function() {
	this.actionChoice();
}
CollectorResources.prototype.move = function () {

	var tb = this.to ? this.to.cb : globals.map.getBlockByPosition(this.tx, this.ty);
	if(!tb.rect.center.equalsxy(this.tx, this.ty)){
		ERROR("target block center and coords different!!");
	}
	var s = this.scope;
	var path = this.pf.path;
	var atCb = this.cb.rect.center.equalsxy(this.x, this.y);
	var atCbt = this.cbt.rect.center.equalsxy(this.x, this.y);
	if(atCb || atCbt){
		if(atCbt){
			this.setCurrentBlock(this.cbt);
		}
		if(s.oldTx != this.tx || s.oldTy != this.ty){
			this.pf.tryCount = 0;
			path = this.pf.getPath(new Point(tb.x, tb.y));
			s.oldTx = this.tx;
			s.oldTy = this.ty;
		} else if(!this.pf.wait && path.length == 0){
			DEBUG("ao "+this.ID+": !wait && path.length == 0, get path");
			path = this.pf.getPath(new Point(tb.x, tb.y));
		}
		if(this.pf.wait){
			if(globals.isDebugView){
				this.div.title = "status: WAIT";
			}
			if(this.waitCounter == this.waitDelay){
				this.waitCounter = 0;
				this.waitDelay = PathFinder.getNextWaitDelay();
				//log("ao "+this.ID+": wait counter finished, get path");
				path = this.pf.getPath(new Point(tb.x, tb.y));
			} else {
				this.waitCounter++;
			}
			return;
		}
	}

	s.b = path[this.pf.pos];
	if(s.b){
		if(s.b.rect.center.equalsxy(this.x, this.y)){
			if(s.b != this.cb){
				this.setCurrentBlock(s.b);
			}

			var waitFromThisPos = this.pf.pos == this.pf.waitFromPos;
			if(waitFromThisPos || !this.pf.isPathFree()){
				/*if(waitFromThisPos){
						log("ao "+this.ID+": marked to wait from this pos ("+this.pf.waitFromPos+"), trying get new path");
					} else {
						log("ao "+this.ID+": path not free, trying get new path");
					}*/
				path = this.pf.getPath(new Point(tb.x, tb.y));
				if(this.pf.wait){
					//log("ao "+this.ID+": new path unavailable now");
					if(this.waitCounter == this.waitDelay){
						this.waitCounter = 0;
						this.waitDelay = PathFinder.getNextWaitDelay();
						//log("ao "+this.ID+": wait counter finished, get path");
						path = this.pf.getPath(new Point(tb.x, tb.y));
					} else {
						this.waitCounter++;
					}
					return;
				}
			}
			this.pf.pos++;
			if(this.pf.pos < path.length){
				s.b = path[this.pf.pos];
				this.setNextBlock(s.b);
			//log("ao "+this.ID+": new target point:"+s.b.rect.center.x.toFixed(0)+", "+s.b.rect.center.y.toFixed(0));
			} else {
				if(this.to){
					this.setCurrentBlock(s.b);
					this.setNextBlock(s.b);
				//log("ao "+this.ID+": target object so close as possible =)");
				} else {
				//log("ao "+this.ID+": target point achieved =)");
				}

				if(globals.isDebugView){
					this.div.title = "status: STAY";
				}
				return;
			}
		}
		s.ctx = s.b.rect.center.x;
		s.cty = s.b.rect.center.y;
	} else {
		if(this.to){
			s.ctx = this.tx;
			s.cty = this.ty;
			return;
		} else {
			//ERROR("ao "+this.ID+": s.b == null");
			s.ctx = this.tx;
			s.cty = this.ty;
			this.pf.wait = true;
			return;
		}
	}

	if(globals.isDebugView){
		this.div.title = "status: MOVE";
	}

	s.dx = s.ctx - this.x;
	s.dy = s.cty - this.y;

	s.ts = sqrt(pow(s.dx, 2) + pow(s.dy, 2));
	if(s.ts == 0){
		ERROR("ao "+this.ID+": cs.ts == 0 !!!!");
	}
	s.cf = min(this.speed, s.ts)/s.ts;
	if(isNaN(s.cf)){
		ERROR("ao "+this.ID+": cs.cf is Nan !!!!");
	}
	s.dx *= s.cf;
	s.dy *= s.cf;

	this.angle = round(getAngleBetweenPoints(s.dx, s.dy, this.angle));

	this.x = round(s.dx + this.x);
	this.y = round(s.dy + this.y);
	this.rect.setPosition(this.x, this.y);

	if(this.tx == this.x && this.ty == this.y) {
		s.oldTx = this.tx;
		s.oldTy = this.ty;

		this.setCurrentBlock(tb);
		this.setNextBlock(tb);

		if(this.to){
			alert("this.tx == this.x && this.ty == this.y and TO!!!");
			globals.pc.isScenePaused = true;
		//log("ao "+this.ID+": target object so close as possible
		} else {

			this.hasTarget = false;

		//log("ao "+this.ID+": target point achieved =)");

		}
	}
}
/**
 * method for active object activity per step
 */
CollectorResources.prototype.step = function(step){
	if(this.isAlive){

		if(this.action == INIT){
			if(globals.isDebugView){
				this.div.title = "action: INIT";
			}
			this.setFactory();
			this.searchResources();
			this.endCurrentAction();
			return;
		}
		//To choose action
		if(this.action == CHOICE){
			if(globals.isDebugView){
				this.div.title = "action: CHOICE";
			}
			if(this.to){
				if(this.to.health > 0){
					this.toMove(this.to.cb.rect.center.x, this.to.cb.rect.center.y);
				} else {
					this.to = null;
				}
			} else

			//The collector is completely loaded
			if(this.loaded){
				if(this.factory){
					if(this.factory.health > 0){
						this.toMove(this.factory.entry.rect.center.x, this.factory.entry.rect.center.y);
						this.unloading();
					} else {
						this.factory = null;
						this.wait();
						return;
					}
				}
			} else {
				if(this.resources.length > 0){
					if(this.cbRes){
						if(this.x == this.cbRes.rect.center.x && this.y == this.cbRes.rect.center.y){
							//Spice assemblage
							this.collect();
						}
						if(this.cbRes.isPassable && this.cbRes.isEmpty()){
							//To move to a spice
							this.toMove(this.cbRes.rect.center.x, this.cbRes.rect.center.y)
						} else {
							if(!this.cbRes.containsOnly(this.ID)){
								this.searchNextResource();
							}
						}
					} else {
						this.searchNextResource();
					}
				} else {
					if(this.volume > 0){
						this.toMove(this.factory.entry.rect.center.x, this.factory.entry.rect.center.y);
						this.unloading();
					} else{
						this.wait();
						return;
					}
				}
			}
		}

		//spice collect
		if(this.action == COLLECT){
			if(globals.isDebugView){
				this.div.title = "action: COLLECT";
			}
			if(!this.loaded && this.cbRes){
				this.time += globals.pc.stepDuration;
				if(this.time > this.itemType.timeAssembly){
					this.time = 0;
					this.assemblyResources();
				}
			} else {
				this.endCurrentAction();
			}
		}

		//spiece unloading
		if(this.action == UNLOADING){
			if(globals.isDebugView){
				this.div.title = "action: UNLOADING";
			}
			if(this.factory){
				if(this.factory.health > 0){
					if(this.x == this.factory.entry.rect.center.x && this.y == this.factory.entry.rect.center.y){
						this.factory.requestUnloading();
						return;
					}
				} else {
					this.factory = null;
					this.wait();
					return;
				}
			}
		}

		//If the collector in wait
		if(this.action == WAIT){
			if(globals.isDebugView){
				this.div.title = "action: WAIT";
			}
		}

		if(this.hasTarget){
			if(this.tx == this.x && this.ty == this.y) {
				return;
			}
			this.move();
		}
	} else {
		//It is dead
		this.stepsToDeath--;
		if(this.stepsToDeath == 0){
			this.die();
		}
	}
};

CollectorResources.prototype.animate = function(){
	if(this.isAlive){
		var tds = this.div.style;
		if(this.angle != this.lastAngle){
			tds.backgroundImage = "url('./assets/tanks/simple/"+TankFast.animationByAngle[this.angle]+".png')";
			this.lastAngle = this.angle;
		}
		if(this.lastX != this.x){
			tds.left = (this.lastX = this.x) + "px";
		}
		if(this.lastY != this.y){
			tds.top = (this.lastY = this.y) + "px";
		}
	}
}
/**
* method for animation by angle initialization
*/
CollectorResources.prototype.initAnglesMapForAnimation = function(){
	if(CollectorResources.animationByAngle != null){
		return;
	}
	CollectorResources.animationByAngle = [];
	var animAngle = 0;
	var animAngleStr = "0";
	var aaCounter = 0;
	var aaStep = 22.5;
	var i;
	for (i = 349; i < 360; i++) {
		CollectorResources.animationByAngle[i] = animAngleStr;
		aaCounter++;
	}
	for (i = 0; i < 349; i++) {
		CollectorResources.animationByAngle[i] = animAngleStr;
		aaCounter++;
		if(aaCounter > aaStep){
			aaCounter = 0;
			animAngle += aaStep;
			animAngleStr = animAngle.toFixed(1);
			if(animAngleStr.substr(animAngleStr.length - 2) != ".5"){
				animAngleStr = animAngleStr.substr(0, animAngleStr.length - 2);
			} else {
				aaCounter = 1;
			}
		}
	}
}
/**
*This method sets the red border of the object selected as a target
*@param isSelected -
*/
CollectorResources.prototype.setBorder = function(isSelected){
	var st = this.div.style;
	var bs = round(-LevelMap.blockSize/2);
	if(isSelected){
		st.border = "2px solid rgb(255, 0, 0)";
		st.marginLeft = (bs - 2)+"px";
		st.marginTop = (bs - 2)+"px";
	} else {
		st.border = "";
		st.marginLeft = bs+"px";
		st.marginTop = bs+"px";
	}
}
/**
* method for active object initialization
*/
CollectorResources.prototype.init = function(){
	this.initAnglesMapForAnimation();
	this.div = document.createElement("div");
	this.div.id = this.ID;
	var st = this.div.style;
	st.backgroundImage = "url('assets/tanks/simple/"+CollectorResources.animationByAngle[this.angle]+".png')";
	st.backgroundPosition = "center";
	st.backgroundSize = "70%";
	st.backgroundRepeat = "no-repeat";
	st.left = this.x+"px";
	st.top = this.y+"px";
	st.width = (LevelMap.blockSize*this.w)+"px";
	st.height = (LevelMap.blockSize*this.h)+"px";
	st.position = "absolute";
	this.setBorder(false);
	globals.aosLayerDiv.appendChild(this.div);
	this.pf = new PathFinder(this);
	this.createControlls();
	this.pf.maxPathLength = 1;

	if(globals.isDebugView){
		this.div.title = "status: STAY";
	}

}
extendClass(ActiveObject, CollectorResources);
extendClass(IUnit, CollectorResources);

export { CollectorResources, CollectorResourcesScope };
