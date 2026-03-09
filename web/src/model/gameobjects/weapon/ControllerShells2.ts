import * as globals from '../../../globals';
import { generateActiveObjectID, ActiveObject } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { AnimationController } from '../../../view/AnimationController';
import { round } from '../../../utils/MathUtils';

var Shell = function (type,owner){

	this.owner = owner;
	this.x = owner.x;
	this.y = owner.y;
	this.tcb =  globals.map.getBlockByPosition(owner.wControll.target.cb.rect.center.x, owner.wControll.target.cb.rect.center.y);
	this.tx = this.tcb.rect.center.x;
	this.ty = this.tcb.rect.center.y;

	this.typeShell = type;
	this.damage = type.damage;
	this.speed = type.speed;
	this.active = true;
	this.init();
}
Shell.prototype.affectedTarget = null;
Shell.prototype.typeShell = null;
Shell.prototype.active = false;

Shell.prototype.div = null;

Shell.prototype.w = 20;
Shell.prototype.h = 20;
Shell.prototype.x = 0;
Shell.prototype.y = 0;
Shell.prototype.lastX = -1;
Shell.prototype.lastY = -1;
Shell.prototype.tx = 0;
Shell.prototype.ty = 0;
Shell.prototype.dX = 0;
Shell.prototype.dY = 0;

Shell.prototype.speed = 0;
Shell.prototype.damage = 0;
Shell.prototype.tcb = null;
Shell.prototype.currentCb= null;

/**
 * This method deleted div a shell.
 */
Shell.prototype.hideShellDiv = function (){
	globals.aosLayerDiv.removeChild(this.div);
}
/**
 * This method creates div a shell.
 */
Shell.prototype.init = function (){

	var div = document.createElement("div");
	var st = div.style;
	st.left = this.x+"px";
	st.top = this.y+"px";
	st.width = this.w+"px";
	st.height = this.h+"px";
	st.position = "absolute";
	this.div = div;
	globals.aosLayerDiv.appendChild(this.div);
}

var ControllerShells = function (){
	this.ID = generateActiveObjectID();
}
/**
 * Created by shells.
 */
ControllerShells.prototype.activeShells = [];
/**
 * This method subtracts one from the remaining shell of shells
 * @param id - ID shell
 * @param owner - active object
 * @return number shells
 */
ControllerShells.prototype.getNuberShell = function (id,owner){
	var shells = owner.idNumberShells;
	for(var i in shells){
		if(shells[i][id] && shells[i][id] > 0){
			shells[i][id]--;
			var id_num = shells[i][id];
		}
	}
	return id_num;
}
/**
 * This method creates a shell.
 * @param idShell - ID shell.
 * @param ao - active object.
 */
ControllerShells.prototype.createShell = function (idShell , ao){
	var id = idShell;
	var owner = ao;
	var shell;
	//	var tr = owner.wControll.target;
	var numberShell = this.getNuberShell(id,owner);
	if(numberShell){

		shell = new Shell(globals.config.typesById[id],owner);
		this.activeShells.push(shell);

		var shellAn = new AnimationController(globals.config.animById[3],shell);
		shellAn.play(0);
		globals.pc.addActiveObject(shellAn);
	}
}
ControllerShells.prototype.step = function (step){
	var newActiveShells = [];
	for(var i = 0;i < this.activeShells.length; i++){
		var shell = this.activeShells[i];
		if(shell.active){
			shell.currentCb = globals.map.getBlockByPosition(shell.x, shell.y);
			if(shell.currentCb.numChildren){
				for(var n in shell.currentCb.list){
					var tr = shell.currentCb.list[n];
					if(tr != shell.owner){
						shell.tx = shell.currentCb.rect.center.x;
						shell.ty = shell.currentCb.rect.center.y;
						shell.affectedTarget = tr;
						shell.owner.wControll.damageEnemy(shell);
						shell.active = false;
					}
				}
			}
			if(shell.currentCb.rect.center.x == shell.tx && shell.currentCb.rect.center.y == shell.ty) {
				shell.active = false;
			}
			if(shell.active){
				shell.dx = shell.tx - shell.x;
				shell.dy = shell.ty - shell.y;

				shell.dx = shell.dx/shell.speed;
				shell.dy = shell.dy/shell.speed;

				shell.x = round(shell.dx + shell.x);
				shell.y = round(shell.dy + shell.y);
			}
		}
		newActiveShells.push(shell);
	}
	this.activeShells = newActiveShells;
}
ControllerShells.prototype.animate = function (){
	var newActiveShells = [];
	for(var i = 0;i < this.activeShells.length; i++){
		var shell = this.activeShells[i];
		var st = shell.div.style;
		if(shell.lastX != shell.x){
			st.left = (shell.lastX = shell.x) + "px";
		}
		if(shell.lastY != shell.y){
			st.top = (shell.lastY = shell.y) + "px";
		}
		if(!shell.active) {
			shell.hideShellDiv();
		}else{
			newActiveShells.push(shell);
		}
	}
	this.activeShells = newActiveShells;
}
extendClass(ActiveObject,ControllerShells);

export { ControllerShells, Shell };
