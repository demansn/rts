var Shell = function (type){
	this.typeShell = type;
	this.damage = type.damage;
	this.speed = type.speed;
	this.active = true;
}
Shell.prototype.active = false;
Shell.prototype.shellDiv = null;
Shell.prototype.shellDivStyle = null;
Shell.prototype.x = 0;
Shell.prototype.y = 0;
Shell.prototype.lastX = -1;
Shell.prototype.lastY = -1;
Shell.prototype.tx = 0;
Shell.prototype.ty = 0;
Shell.prototype.dX = 0;
Shell.prototype.dY = 0;
Shell.prototype.ts = 0;
Shell.prototype.cf = 0;
Shell.prototype.damage = 0;
Shell.prototype.tcb = null;
Shell.prototype.currentCb= null;
Shell.prototype.affectedTarget = null;
Shell.prototype.speed = 0;
Shell.prototype.number = 0;
Shell.prototype.typeShell = null;


/**
 * This method creates div a shell.
 */
Shell.prototype.createShellDiv = function (){
	this.shellDiv = document.createElement("div");
	this.shellDiv.id = this.typeShell.title + this.number;
	this.shellDivStyle = this.shellDiv.style;
	this.shellDivStyle.left = this.x+"px";
	this.shellDivStyle.top = this.y+"px";
	this.shellDivStyle.width = 10+"px";
	this.shellDivStyle.height = 10+"px";
	this.shellDivStyle.position = "absolute";
	aosLayerDiv.appendChild(this.shellDiv);

	var img = new Image();
	img.src = config.imgById[this.typeShell.img].url;
	var imgSt = img.style;
	imgSt.width = this.shellDivStyle.width;
	imgSt.height = this.shellDivStyle.height;
	imgSt.position = "absolute";
	imgSt.left = "0px";
	imgSt.top = "0px";
	this.shellDiv.appendChild(img);
}
/**
 * This method deleted div a shell.
 */
Shell.prototype.hideShellDiv = function (){
	aosLayerDiv.removeChild(this.shellDiv);
}


var ControllerShells = function (ao){
	this.ID = ao.ID+"SC";
	this.ao = ao;
}
ControllerShells.prototype.shell = [];
/**
 * Created by shells.
 */
ControllerShells.prototype.activeShells = [];
/**
 * Active object that owns this controller.
 */
ControllerShells.prototype.ao = null;


ControllerShells.prototype.shellPathSelection = function(p, p2){

	var incx, incy, pdx, pdy, es, el, err;
	var x1 = p.x;
	var y1 = p.y;
	var x2 = p2.x;
	var y2 = p2.y;
	var dx = x2 - x1;
	var dy = y2 - y1;
	var  b = map.getBlock(x1, y1);
	var newPath = [b];

	incx = (dx > 0) ? 1 : (dx < 0) ? -1 : 0;
	incy = (dy > 0) ? 1 : (dy < 0) ? -1 : 0;

	dx = abs(x2 - x1);
	dy = abs(y2 - y1);

	if(dx > dy){
		pdx = incx;
		pdy = 0;
		es = dy;
		el = dx;
	}	else {
		pdx = 0;
		pdy = incy;
		es = dx;
		el = dy;
	}
	err = el/2;

	for(var t = 0; t < el; t++){
		err -= es;
		if (err < 0){
			err += el;
			x1 += incx;
			y1 += incy;
		} else {
			x1 += pdx;
			y1 += pdy;
		}
		b = map.getBlock(x1, y1);
		newPath.push(b);
		if(isDebugView){
			b.div.style.backgroundColor = this.ao.ID > 0 ? "#0000ff" : "#ff0000";
		}
	}
	this.distanceToTarget = newPath.length;
	return [0, newPath];
}
/**
 * This method subtracts one from the remaining shell of shells
 * @param id - ID shell
 * @return number shells
 */
ControllerShells.prototype.getNuberShell = function (id){
	var shells = this.ao.idNumberShells;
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
 */
ControllerShells.prototype.createShell = function (idShell){
	var id = idShell;
	var shell;
	var tr = this.ao.wControll.target;
	var numberShell = this.getNuberShell(id);
	if(numberShell){

		//создаем снаряд
		for( var i = 0; i < config.shells.length; i++){
			if(config.shells[i].id == id){
				shell = config.shells[i].createInstanse();
				break;
			}
		}
		shell.number = numberShell;
		shell.x = this.ao.x;
		shell.y = this.ao.y;
		shell.tcb =  map.getBlockByPosition(tr.cb.rect.center.x, tr.cb.rect.center.y);
		shell.tx = shell.tcb.rect.center.x;
		shell.ty = shell.tcb.rect.center.y;
		//shell.rect =  new Rectangle(shell.x, shell.y, 1, 1);
		//var tb = map.getBlockByPosition(shell.tcb.rect.center.x, shell.tcb.rect.center.y);
		//var b = map.getBlockByPosition(this.ao.x, this.ao.y);
		//shell.pathToTarget = this.shellPathSelection(new Point(b.x, b.y), new Point(tb.x, tb.y));
		shell.createShellDiv();
		this.activeShells.push(shell);
	}
}
ControllerShells.prototype.step = function (step){
	if(!pc.objById[this.ao.ID]){
		alert("error");
	}
	var newActiveShells = [];
	for(var i = 0;i < this.activeShells.length; i++){
		var shell = this.activeShells[i];
		if(shell.active){
			shell.currentCb = map.getBlockByPosition(shell.x, shell.y);
			if(shell.currentCb.numChildren){
				for(var n in shell.currentCb.list){
					var tr = shell.currentCb.list[n];
					if(tr != this.ao && shell.currentCb.rect.center.x == shell.tx && shell.currentCb.rect.center.y == shell.ty){
						shell.affectedTarget = tr;
						this.ao.wControll.damageEnemy(shell);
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

				/*shell.ts = sqrt(pow(shell.dx, 2) + pow(shell.dy, 2));
					if(shell.ts == 0){
				//		ERROR("shell : cs.ts == 0 !!!!");
					}
					shell.cf = min(shell.speed, shell.ts)/shell.ts;
					if(isNaN(shell.cf)){
					//	ERROR("shell : cs.cf is Nan !!!!");
					}
					shell.dx *= shell.cf;
					shell.dy *= shell.cf;*/
				shell.dx = shell.dx/shell.speed;
				shell.dy = shell.dy/shell.speed;

				shell.x = round(shell.dx + shell.x);
				shell.y = round(shell.dy + shell.y);
			//shell.rect.setPosition(shell.x, shell.y);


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
		if(shell.lastX != shell.x){
			shell.shellDivStyle.left = (shell.lastX = shell.x) + "px";
		}
		if(shell.lastY != shell.y){
			shell.shellDivStyle.top = (shell.lastY = shell.y) + "px";
		}
		if(shell.currentCb.rect.center.x == shell.tx && shell.currentCb.rect.center.y == shell.ty) {
			shell.hideShellDiv();
		}else{
			newActiveShells.push(shell);
		}
	}
	this.activeShells = newActiveShells;
}
extendClass(ActiveObject,ControllerShells);

export {}

