import * as globals from '../../../globals';
import { generateActiveObjectID, ActiveObject } from '../ActiveObject';
import { extendClass, copyObject } from '../../../utils/AdditionalFunctions';
import { IUnit } from './IUnit';
import { PathFinder } from '../../../utils/PathFinder';
import { WeaponController } from '../weapon/WeaponController';
import { Rectangle, Point } from '../../../utils/Rectangle';
import { LevelMap } from '../../level/LevelMap';
import { sqrt, pow, min, max, round, getAngleBetweenPoints, sqrtFast } from '../../../utils/MathUtils';
import { DEBUG, ERROR } from '../../../utils/DebugInfo';
import { onMouseUpWaitingForTarget, cancelTargetSelectionOnScene } from '../../../activeObjects/userInputController/UserInputController_';


var TankFastScope = function(){};
TankFastScope.prototype.oldTx = -1;
TankFastScope.prototype.oldTy = -1;
TankFastScope.prototype.ctx = 0;
TankFastScope.prototype.cty = 0;
TankFastScope.prototype.dx = 0;
TankFastScope.prototype.dy = 0;
TankFastScope.prototype.ts = 0;
TankFastScope.prototype.cf = 0;
TankFastScope.prototype.np = 0;
TankFastScope.prototype.tBlocks = null;
TankFastScope.prototype.isMyBlock = false;
TankFastScope.prototype.tryNum = 0;
TankFastScope.prototype.md = 0;
TankFastScope.prototype.dxd = 0;
TankFastScope.prototype.dyd = 0;
TankFastScope.prototype.canMoveTo = false;
TankFastScope.prototype.b = null;
TankFastScope.prototype.bids = null;
TankFastScope.prototype.bta = null;


class TankFast {
	constructor(type) {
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
		this.idNumberShells = copyObject(type.idNumberShells);
		this.rect = new Rectangle(this.x, this.y, this.w, this.h);
		this.scope = new TankFastScope();
		this.enableDetection();
		this.init();
	}
}

TankFast.prototype.idNumberShells = null;
TankFast.prototype.toEnemy = null;
/**
 * Unit looks at the target.
 */
TankFast.prototype.looksAtTarget = false;

TankFast.prototype.wControll = null;
/**
 *Width of the tank.
 */
TankFast.prototype.w = 0;
/**
 *Height of the tank.
 */
TankFast.prototype.h = 0;
TankFast.prototype.rect = null;
/**
 *The coordinates of the selected object as a target, the x-axis
 */
TankFast.prototype.tx = 0;
/**
 *The coordinates of the selected object as a target, the y-axis
 */
TankFast.prototype.ty = 0;
/**
 *The active object is selected as the target
 */
TankFast.prototype.to = null;
/**
 *The speed of movement of the tank
 */
TankFast.prototype.speed = 0;
TankFast.prototype.chs = 0;
TankFast.prototype.angle = 0;
TankFast.prototype.lastAngle = 0;
TankFast.prototype.blocks = null;
TankFast.prototype.scope = null;
TankFast.prototype.pf = new PathFinder(this);
/**
 *Counter waiting.
 */
TankFast.prototype.waitCounter = 0;
/**
 *Waiting time.
 */
TankFast.prototype.waitDelay = 250;
/**
 *This property determines has or not a tank target.
 */
TankFast.prototype.hasTarget = false;
TankFast.animationByAngle = null;


TankFast.prototype.createControlls = function(){
	this.wControll = new WeaponController(this);
	globals.pc.addActiveObject(this.wControll);
}
TankFast.prototype.removeControlls = function(){
	globals.pc.removeActiveObject(this.wControll);
}
/**
 *This method sets the coordinates of the target.
 *@param x -the coordinates of the x-axis
 *@param y -the coordinates of the y-axis
 */
TankFast.prototype.setTargetCoords = function(x, y){
	this.setBorder(false);
	this.tx = x;
	this.ty = y;
	this.to = null;
	this.toEnemy = false;
	this.wControll.priorityTarget = null;
	this.hasTarget = true;
}

/**
 *This method sets the object as a target.
 *@param ao - the active object
 */
TankFast.prototype.setTargetObject = function(ao){
	this.setBorder(false);

	if(ao.player.id == this.player.id){
		this.toEnemy = ao;
		this.to = null;
		this.wControll.setPriorityTarget(ao);
	} else {
		this.to = ao;
		this.toEnemy = null;
	}
	this.hasTarget = true;
}
/**
 *This method deselects target.
 */
TankFast.prototype.cancelTargetSelection = function(){
	this.setBorder(false);
}

/**
 * on mouse TankFast up
 * @param
 */
TankFast.prototype.onMouseUp = function(e){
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
 *This method sets the coordinates of a free block.
 */
TankFast.prototype.setSpaceTargetCoords = function(){
	if(this.toEnemy){
		var f;
		var tr = this.toEnemy;
		var ao = this;
		var defendedBlocks = [];

		/**
	 *The range of guns by which the array is filled with "defendedBlocks".
	 */
		var r = ao.itemType.radiusOfAction;
		/**
	 *Coordinates placement of target on the x axis
	 */
		var bx = tr.cb.x;
		/**
	 *Coordinates placement of target on the y axis
	 */
		var by = tr.cb.y;
		var aox = ao.cb.x;
		var aoy = ao.cb.y;
		var i, x, y, nb, cb = tr.cb;

		var minX = max(0, bx - r);
		var maxX = min(globals.map.width - 1, bx + r);
		var minY = max(0, by - r);
		var maxY = min(globals.map.height - 1, by + r);
		if((sqrtFast[(bx - aox) + "," + (by - aoy)]) > r){

			// collecting all blocks in radius
			for(x = minX; x <= maxX; x++){
				for(y = minY; y <= maxY; y++){
					if((sqrtFast[(bx - x)+","+(by - y)]) <= r){
						nb = globals.map.getBlock(x, y);
						if(nb !== cb){
							if(!nb.numChildren){
								defendedBlocks.push(nb);
							}
						}
					}
				}
			}
			var p1 = new Point(aox, aoy);
			var minDistance = round(p1.distanseTo(defendedBlocks[0].x, defendedBlocks[0].y));
			for (i = 0; i < defendedBlocks.length; i++){
				f = defendedBlocks[i];
				minDistance = min(minDistance,round(p1.distanseTo(f.x, f.y)));
				if(minDistance == round(p1.distanseTo(f.x, f.y))){
					nb = globals.map.getBlock(f.x, f.y);
				}
			}

			this.tx = nb.rect.center.x;
			this.ty = nb.rect.center.y;
		} else {
			if(this.pf.path.length == 0){
				this.tx = ao.x;
				this.ty = ao.y;
			}
		}
	}
}
/**
 * method for active object activity per step
 */
TankFast.prototype.step = function(step){
	if(this.isAlive){
		if(this.hasTarget){
			if(this.to){
				if(this.to.health > 0){
					this.tx = this.to.cb.rect.center.x;
					this.ty = this.to.cb.rect.center.y;
				} else {
					this.to = null;
				}
			}
			if(this.toEnemy){
				if(this.toEnemy.health > 0){
					this.setSpaceTargetCoords();
				} else {
					this.toEnemy = null;
				}
			}
			if(this.tx == this.x && this.ty == this.y) {
				if(this.toEnemy){
					var dx = this.toEnemy.cb.rect.center.x - this.x;
					var dy = this.toEnemy.cb.rect.center.y - this.y;
					var angle = round(getAngleBetweenPoints(dx, dy, this.angle));
					this.looksAtTarget = this.lastAngle == angle ? true : false;
					if(!this.looksAtTarget){
						this.angle = angle;
					}
					return;
				}else{
					return;
				}
			}
			var s = this.scope;
			var tb = this.to ? this.to.cb : globals.map.getBlockByPosition(this.tx, this.ty);
			//var tb = this.to ? this.toEnemy ? this.setSpaceTargetCoords() : this.to.cb : globals.map.getBlockByPosition(this.tx, this.ty);

			if(!tb.rect.center.equalsxy(this.tx, this.ty)){
				ERROR("target block center and coords different!!");
			}
			var path = this.pf.path;
			var atCb = this.cb.rect.center.equalsxy(this.x, this.y);
			var atCbt = this.cbt.rect.center.equalsxy(this.x, this.y);
			if(atCb || atCbt){
				if(atCbt){
					this.setCurrentBlock(this.cbt);
				}
				//log("ao "+this.ID+" now at the center of block");
				if(s.oldTx != this.tx || s.oldTy != this.ty){
					//log("ao "+this.ID+": new target assigned, get path");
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
					if(!this.wControll.priorityTarget){
						this.hasTarget = false;
					}
				//log("ao "+this.ID+": target point achieved =)");

				}
			}
		}
	} else {
		this.stepsToDeath--;
		if(this.stepsToDeath == 0){
			this.die();
		}
	}

};

TankFast.prototype.animate = function(){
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
TankFast.prototype.initAnglesMapForAnimation = function(){
	if(TankFast.animationByAngle != null){
		return;
	}
	TankFast.animationByAngle = [];
	var animAngle = 0;
	var animAngleStr = "0";
	var aaCounter = 0;
	var aaStep = 22.5;
	var i;
	for (i = 349; i < 360; i++) {
		TankFast.animationByAngle[i] = animAngleStr;
		aaCounter++;
	}
	for (i = 0; i < 349; i++) {
		TankFast.animationByAngle[i] = animAngleStr;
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
TankFast.prototype.setBorder = function(isSelected){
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
TankFast.prototype.init = function(){
	this.initAnglesMapForAnimation();
	this.div = document.createElement("div");
	this.div.id = this.ID;
	var st = this.div.style;
	st.backgroundImage = "url('assets/tanks/simple/"+TankFast.animationByAngle[this.angle]+".png')";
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
extendClass(ActiveObject, TankFast);
extendClass(IUnit, TankFast);

export { TankFast, TankFastScope };
