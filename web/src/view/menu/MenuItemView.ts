import * as globals from '../../globals';
import { addListener, MOUSE_UP, isLeftButton } from '../../activeObjects/userInputController/UserInputController_';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { Factory } from '../../model/gameobjects/buildings/Factory';
import { ERROR } from '../../utils/DebugInfo';


var MenuItemView = function(menu){
	this.menu = menu;
	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.priceDiv = document.createElement("div");
	this.progressDiv = document.createElement("div");
	this.nDiv = document.createElement("div");
	this.clickDiv = new Image();
	this.impossibleDiv = document.createElement("div");

	this.img = new Image();

	var st;
	st = this.img.style;
	st.position = "absolute";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";

	st = this.titleDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = "0px";
	st.color = "#DDDDDD";

	st = this.priceDiv.style;
	st.position = "absolute";
	st.bottom = "0px";
	st.right = "0px";
	st.color = "#FFD700";

	st = this.progressDiv.style;
	st.position = "absolute";
	st.left = "0px";
	st.top = "0px";
	st.width = 0+"px";
	st.height = menu.ivH+"px";
	st.backgroundColor = "#0066ff";
	st.opacity = 0.8;
	st.filter = "Alpha(opacity=80)";

	st = this.nDiv.style;
	st.position = "absolute";
	st.bottom = "0px";
	st.left = "5px";
	st.color = "#DDDDDD";
	st.backgroundColor = "ffffcc";

	st = this.div.style;
	st.position = "relative";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";
	st.fontSize = "9px";
	st.backgroundColor = "#336633";
	st.cssFloat = "left";
	st.margin = "1px";
	st.bottom = "0px";
	st.right = "0px";

	st = this.clickDiv.style;
	st.position = "absolute";
	st.left = "0px";
	st.top = "0px";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";
	st.src = "/assets/alpha.png";

	st = this.impossibleDiv.style;
	st.position = "absolute";
	st.left = "0px";
	st.top = "0px";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";
	st.backgroundColor = "#ccccff";
	st.opacity = 0.8;
	st.filter = "Alpha(opacity=80)";

	this.div.appendChild(this.img);
	this.div.appendChild(this.titleDiv);
	this.div.appendChild(this.priceDiv);
	this.div.appendChild(this.progressDiv);
	this.div.appendChild(this.nDiv);
	this.div.appendChild(this.impossibleDiv);
	this.div.appendChild(this.clickDiv);
	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.onClick), this.clickDiv);
}

MenuItemView.prototype.menu = null;
MenuItemView.prototype.type = null;
MenuItemView.prototype.div = null;
MenuItemView.prototype.img = null;
MenuItemView.prototype.titleDiv = null;
MenuItemView.prototype.priceDiv = null;
MenuItemView.prototype.progressDiv = null;
MenuItemView.prototype.nDiv = null;
MenuItemView.prototype.clickDiv = null;
MenuItemView.prototype.impossibleDiv = null;
MenuItemView.prototype.locked = false;
/**
 *Update display the progress of the menu.
 *@param progress - Progress actions the running.
 */
MenuItemView.prototype.updateProgress = function(progress){
	this.progressDiv.style.width = (this.menu.ivW*progress/100)+"px";
	if(progress == 100){
		this.progressDiv.style.width = "0px";
	}
}
/**
 *This method shows the possibility of production of the menu objects.
 *@param isLocked - object is locked for the production of
 *@param showLock - display is prohibited
 */
MenuItemView.prototype.setLock = function(isLocked, showLock){
	if(arguments.length == 1){
		showLock = true;
	}
	// not required
//	if(this.type.price > this.menu.factory.player.money){
//		isLocked = true;
//	}
	this.locked = isLocked;
	if (isLocked && showLock) {
		this.impossibleDiv.style.width = this.menu.ivW+"px";
		this.impossibleDiv.style.height = this.menu.ivH+"px";
	} else {
		this.impossibleDiv.style.width = "0px";
		this.impossibleDiv.style.height = "0px";
	}
}
/**
 *This method updates nDiv.
 *@param n - the number of produced objects.
 */
MenuItemView.prototype.updateNdiv = function(n){
	if(n == 0){
		this.nDiv.innerHTML = "";
	}else{
		this.nDiv.innerHTML = n;
	}

}
/**
 *This method updates the menu.
 *@param type - type of display object in the menu
 */
MenuItemView.prototype.update = function(type){
	this.type = type;
	this.titleDiv.innerHTML = type.title;
	this.priceDiv.innerHTML = "$"+type.price;
	this.progressDiv.style.width = "0px";
	if(this.menu.factory instanceof Factory){
		if(this.menu.factory.produceAmountByType[type.id]!=null){
			if(this.menu.factory.produceAmountByType[type.id]==0){
				this.nDiv.innerHTML = "";
			}else{
				this.nDiv.innerHTML = this.menu.factory.produceAmountByType[type.id];
			}
		}else{
			this.nDiv.innerHTML = "";
		}
	}
	else{
		this.nDiv.innerHTML = "";
	}
	this.img.src = globals.config.imgById[type.icon].url;
	this.impossibleDiv.style.width = "0px";
	this.impossibleDiv.style.height = "0px";
}
/**
 *This method handles the mouse press.
 *@param e - event listeners
 */
MenuItemView.prototype.onClick = function(e){
	if(!this.locked){
		if(isLeftButton(e)){
			if(this.menu && this.menu.factory && this.type){
				this.menu.factory.addItemToProduce(this);
			} else {
				ERROR("MenuItemView.prototype.onClick(): this.menu && this.menu.factory && this.type - is false!!")
			}
		} else {
			if(this.menu && this.menu.factory && this.type){
				this.menu.factory.delItemToProduce(this.type);
			} else {
				ERROR("MenuItemView.prototype.onClick(): this.menu && this.menu.factory && this.type - is false!!")
			}
		}
	}
}

export { MenuItemView };
