import * as globals from '../../../globals';
import { generateActiveObjectID, ActiveObject } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { PathFinder } from '../../../utils/PathFinder';
import { Rectangle, Point } from '../../../utils/Rectangle';
import { LevelMap } from '../../level/LevelMap';
import { sqrt, pow, min, max, abs, cos, sin, atan2, PI, round, random, getAngleBetweenPoints } from '../../../utils/MathUtils';
import { log } from '../../../utils/DebugInfo';
import { onMouseUpWaitingForTarget, cancelTargetSelectionOnScene } from '../../../activeObjects/userInputController/UserInputController_';


var TankScope = function(){};
TankScope.prototype.oldTx = 0;
TankScope.prototype.oldTy = 0;
TankScope.prototype.ctx = 0;
TankScope.prototype.cty = 0;
TankScope.prototype.dx = 0;
TankScope.prototype.dy = 0;
TankScope.prototype.ts = 0;
TankScope.prototype.cf = 0;
TankScope.prototype.np = 0;
TankScope.prototype.tBlocks = null;
TankScope.prototype.isMyBlock = false;
TankScope.prototype.tryNum = 0;
TankScope.prototype.md = 0;
TankScope.prototype.dxd = 0;
TankScope.prototype.dyd = 0;
TankScope.prototype.canMoveTo = false;
TankScope.prototype.b = null;
TankScope.prototype.bids = null;
TankScope.prototype.bta = null;

/**
 *
 */
class Tank {
	constructor(name) {
		this.ID = generateActiveObjectID();
		this.player = globals.player;
		this.name = name;
		this.x = 0;
		this.y = 0;
		this.w = LevelMap.blockSize;
		this.h = LevelMap.blockSize;
		this.rect = new Rectangle(this.x, this.y, this.w, this.h);
		this.scope = new TankScope();
		//this.enableDetection();
		this.init();
	}
}
/**
 *Width of the tank.
 */
Tank.prototype.w = 0;
/**
 *Height of the tank.
 */
Tank.prototype.h = 0;
Tank.prototype.rect = null;
/**
 *The coordinates of the selected object as a target, the x-axis
 */
Tank.prototype.tx = 0;
/**
 *The coordinates of the selected object as a target, the y-axis
 */
Tank.prototype.ty = 0;
/**
 *The active object is selected as the target
 */
Tank.prototype.to = null;
/**
 *The speed of movement of the tank
 */
Tank.prototype.speed = 3;
Tank.prototype.angle = 0;
Tank.prototype.lastAngle = 0;
Tank.prototype.blocks = null;
Tank.prototype.scope = null;
Tank.prototype.pf = null;
/**
 *Counter waiting.
 */
Tank.prototype.waitCounter = 0;
/**
 *Waiting time.
 */
Tank.prototype.waitDelay = 50;

Tank.animationByAngle = null;
/**
 *This method sets the coordinates of the target.
 *@param x -the coordinates of the x-axis
 *@param y -the coordinates of the y-axis
 */
Tank.prototype.setTargetCoords = function(x, y){
	this.div.style.border = "";//"1px inset rgb(0, 0, 255)";
	this.tx = x;
	this.ty = y;
	this.to = null;
}
/**
 *This method sets the object as a target.
 *@param ao - the active object
 */
Tank.prototype.setTargetObject = function(ao){
	this.div.style.border = "";//"1px inset rgb(0, 0, 255)";
	this.to = ao;
}
/**
 *This method deselects target.
 */
Tank.prototype.cancelTargetSelection = function(){
	this.div.style.border = "";
}

/**
 * on mouse tank up
 */
Tank.prototype.onMouseUp = function(e){
	if(!e.ctrlKey){
		cancelTargetSelectionOnScene();
	}
	this.div.style.border = "2px solid rgb(255, 0, 0)";
	onMouseUpWaitingForTarget.push(this);

	if(e.preventDefault){
		e.preventDefault();
	} else {
		e.returnValue = false;
	}
	return false;
}
/**
 * method for active object activity per step
 */
Tank.prototype.step = function(step){
	if(this.to){
		this.tx = this.to.x;
		this.ty = this.to.y;
	}
	if(this.tx == this.x && this.ty == this.y) {
		return;
	}
	var s = this.scope;
	var tb = globals.map.getBlockByPosition(this.tx, this.ty);
	var path = this.pf.path;
	if(s.oldTx != this.tx || s.oldTy != this.ty || !this.pf.isPathFree()){
		path = this.pf.getPath(new Point(tb.x, tb.y));
	}
	if(!this.pf.wait && path.length == 0){
		path = this.pf.getPath(new Point(tb.x, tb.y));
	}
	if(this.pf.wait){
		if(this.waitCounter == this.waitDelay){
			this.waitCounter = 0;
			this.waitDelay = round(random()*250);
			path = this.pf.getPath(new Point(tb.x, tb.y));
		} else {
			this.waitCounter++;
		}
		s.oldTx = this.tx;
		s.oldTy = this.ty;
		return;
	}


	s.b = path[this.pf.pos];
	if(s.b){
		if(s.b.rect.center.x == this.x && s.b.rect.center.y == this.y){
			this.pf.pos++;
			if(this.pf.pos < path.length){
				s.b = path[this.pf.pos];
			//log("ao "+this.ID+": new target point:"+s.b.rect.center.x.toFixed(0)+", "+s.b.rect.center.y.toFixed(0));
			} else {
				log("ao "+this.ID+": target point achieved =)");
				s.oldTx = this.tx;
				s.oldTy = this.ty;
				return;
			}
		}
		s.ctx = s.b.rect.center.x;
		s.cty = s.b.rect.center.y;
	} else{
		s.ctx = this.tx;
		s.cty = this.ty;
	}

	s.dx = 0;
	s.dy = 0;
	s.ts = 0;
	s.cf = 0;
	s.np = 0;
	s.tBlocks = [];
	s.isMyBlock = false;

	s.tryNum = 0;

	function calcWalkability(me){
		var cs = me.scope;
		cs.dx = cs.ctx - me.x;
		cs.dy = cs.cty - me.y;
		cs.ts = sqrt(pow(cs.dx, 2) + pow(cs.dy, 2));
		if(cs.ts == 0){
			alert("error: cs.ts == 0 !!!!");
		}
		cs.cf = min(me.speed, cs.ts)/cs.ts;
		if(isNaN(cs.cf)){
			alert("error: cs.cf is Nan !!!!");
		}
		cs.dx *= cs.cf;
		cs.dy *= cs.cf;
		cs.np = {
			x:cs.dx + me.x,
			y:cs.dy + me.y
		};
		//cs.tBlocks = globals.map.getBlocksByPosition(new Rectangle(cs.np.x - me.w/2, cs.np.y-me.h/2, me.w, me.h));
		cs.tBlocks = [globals.map.getBlockByPosition(cs.np.x, cs.np.y)];
		cs.canMoveTo = true;
		cs.bids = {};
		for (var i = 0; i < cs.tBlocks.length && cs.canMoveTo; i++) {
			cs.b = cs.tBlocks[i];
			if(!cs.b){
				alert("cs.b null!!! i: "+i);
			}
			cs.bids[cs.b.id] = true;
			cs.canMoveTo = cs.b.isEmpty() || cs.b.containsOnly(me.ID);
		}
		cs.tryNum++;
		return cs.canMoveTo;
	}
	var a;
	while (!calcWalkability(this)) {
		switch (s.tryNum) {
			case 1:
				a = atan2(s.dy, s.dx) - PI/2;
				s.ctx = this.x + this.w*cos(a);
				s.cty = this.y + this.h*sin(a);
				break;
			case 2:
				a = atan2(s.dy, s.dx) + PI/2;
				s.ctx = this.x + this.w*cos(a);
				s.cty = this.y + this.h*sin(a);
				break;
			case 3:
				s.ctx = this.x;
				s.cty = this.y;
				s.tryNum = 0;
				s.oldTx = this.tx;
				s.oldTy = this.ty;
				return;
				break;
			default:
				break;
		}
	}

	s.bta = {
		l:0,
		i:0,
		mi:(this.blocks ? this.blocks.length : 0)
	};

	while(this.blocks && s.bta.mi > s.bta.i++){
		s.b = this.blocks.shift();
		if(!s.bids[s.b.id]){
			s.b.removeObject(this);
		} else {
			s.bta[s.b.id] = true;
			s.bta.l++;
			this.blocks.push(s.b);
		}
	}
	if(s.bta.l != s.tBlocks.length){
		if(!this.blocks){
			this.blocks = [];
		}
		for (var i = 0; i < s.tBlocks.length; i++) {
			s.b = s.tBlocks[i];
			if(!s.bta[s.b.id]){
				this.blocks.push(s.b);
				s.b.addObject(this);
			}
		}
	}
	if(this.tx == this.x && this.ty == this.y) {
		s.oldTx = this.tx;
		s.oldTy = this.ty;
		return;
	}
	this.angle = round(getAngleBetweenPoints(s.dx, s.dy, this.angle));

	/*var np = {};
	this.angle = round(getAngleBetweenPoints(dx, dy, this.angle));
	var ta = parseFloat(Tank.animationByAngle[this.angle]);
	var ra = (ta+90)*toRadians;
	dx = -min(abs(dx), this.speed)*cos(ra);
	dy = -min(abs(dy), this.speed)*sin(ra);
	np.x = dx + this.x;
	np.y = dy + this.y;
	this.angle = round(ta);*/
	//log(this.angle, true);

	s.md = max(abs(s.dx), abs(s.dy));

	if (s.md > 1) {
		s.dxd = s.dx / s.md;
		s.dyd = s.dy / s.md;
		while (round(s.np.x - this.x) != 0 || round(s.np.y - this.y) != 0) {
			this.x += s.dxd;
			this.y += s.dyd;
		}
	} else {
		this.x = s.np.x;
		this.y = s.np.y;
	}
	this.x= round(this.x);
	this.y= round(this.y);
	this.rect.setPosition(this.x, this.y);
	s.oldTx = this.tx;
	s.oldTy = this.ty;
};

Tank.prototype.animate = function(){
	if(this.angle != this.lastAngle){
		this.div.style.backgroundImage = "url('./assets/tanks/simple/"+Tank.animationByAngle[this.angle]+".png')";
		this.lastAngle = this.angle;
	}
	this.div.style.left = this.x + "px";
	this.div.style.top = this.y + "px";
}
/**
* method for animation by angle initialization
*/
Tank.prototype.initAnglesMapForAnimation = function(){
	if(Tank.animationByAngle != null){
		return;
	}
	Tank.animationByAngle = [];
	var animAngle = 0;
	var animAngleStr = "0";
	var aaCounter = 0;
	var aaStep = 22.5;
	var i;
	for (i = 349; i < 360; i++) {
		Tank.animationByAngle[i] = animAngleStr;
		aaCounter++;
	}
	for (i = 0; i < 349; i++) {
		Tank.animationByAngle[i] = animAngleStr;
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
	 * method for active object initialization
	 */
Tank.prototype.init = function(){
	this.initAnglesMapForAnimation();
	this.div = document.createElement("div");
	this.div.id = this.ID;
	this.div.style.backgroundImage = "url('assets/tanks/simple/"+Tank.animationByAngle[this.angle]+".png')";
	this.div.style.border = "";//"1px inset rgb(0, 0, 255)";
	this.div.style.left = this.x+"px";
	this.div.style.top = this.y+"px";
	this.div.style.width = this.w+"px";
	this.div.style.height = this.h+"px";
	this.div.style.position = "absolute";
	this.div.style.marginLeft = round(-LevelMap.blockSize/2)+"px";
	this.div.style.marginTop = round(-LevelMap.blockSize/2)+"px";
	globals.aosLayerDiv.appendChild(this.div);
	this.pf = new PathFinder(this);
}
extendClass(ActiveObject, Tank);

export { Tank, TankScope };
