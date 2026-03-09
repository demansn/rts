import * as globals from '../../globals';
import { addListener, MOUSE_UP, isLeftButton } from '../../activeObjects/userInputController/UserInputController_';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { ERROR } from '../../utils/DebugInfo';



var MapEditToolsItemView = function(menu,title,func){
	this.menu = menu;

	this.performFunction = func;
	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.buttonDiv = document.createElement("div");
	this.clickDiv = new Image();

	this.img = new Image();

	var st;
	st = this.img.style;
	st.position = "absolute";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";

	//this.titleDiv.inerHTML = title;
	st = this.titleDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = "0px";
	st.color = "#DDDDDD";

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
	st.border = "2px solid rgb(0, 255, 0)";

	st = this.clickDiv.style;
	st.position = "absolute";
	st.left = "0px";
	st.top = "0px";
	st.width = menu.ivW+"px";
	st.height = menu.ivH+"px";
	st.src = "/assets/alpha.png";

	this.div.appendChild(this.img);
	this.div.appendChild(this.titleDiv);

	this.div.appendChild(this.clickDiv);
	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.onClick), this.clickDiv);

}

MapEditToolsItemView.prototype.menu = null;
MapEditToolsItemView.prototype.div = null;
MapEditToolsItemView.prototype.img = null;
MapEditToolsItemView.prototype.clickDiv = null;
MapEditToolsItemView.prototype.performFunction = null;
MapEditToolsItemView.prototype.active = false;
MapEditToolsItemView.prototype.currentTool = null;

MapEditToolsItemView.prototype.activation = function(){
	this.active = true;
	this.select();
};
MapEditToolsItemView.prototype.deactivation = function(){
	this.active = false;
	this.select();
};
/**
 *This method updates the menu.
 *@param type - type of display object in the menu
 */
MapEditToolsItemView.prototype.update = function(type){
	this.type = type;
	this.img.src = globals.config.imgById[type.icon].url;
};
MapEditToolsItemView.prototype.select = function(){
	if(this.active){
		this.div.style.border = "2px solid rgb(255, 255, 0)";
	} else {
		this.div.style.border = "2px solid rgb(0, 255, 0)";
	}
};

/**
 *This method handles the mouse press.
 *@param e - event listeners
 */
MapEditToolsItemView.prototype.onClick = function(e){

	if(isLeftButton(e)){
		if(this.menu){
				this.menu.enableButton(this);
		} else {
			ERROR("")
		}
	} else {
		if(this.menu){

		} else {
			ERROR("")
		}
	}

}

export { MapEditToolsItemView };
