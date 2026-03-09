import { addListener, MOUSE_UP, isLeftButton } from '../../activeObjects/userInputController/UserInputController_';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { ERROR } from '../../utils/DebugInfo';

var MapEditMenuButtonView = function(menu,title,func){
	this.menu = menu;
	this.parentItemName = title;
	this.performFunction = func;
	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.buttonDiv = document.createElement("div");
	this.clickDiv = new Image();


	this.img = new Image();
	var h = 20;
	var w = 175;
	var st;
	st = this.img.style;
	st.position = "absolute";
	st.width = w+"px";
	st.height = h+"px";

	this.titleDiv.innerHTML = title;
	st = this.titleDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = "0px";
	st.color = "#FFFF00";



	st = this.div.style;
	st.position = "relative";
	st.width = w+"px";
	st.height = h+"px";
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
	st.width = w+"px";
	st.height = h+"px";
	st.src = "/assets/alpha.png";


	this.div.appendChild(this.img);
	this.div.appendChild(this.titleDiv);

	this.div.appendChild(this.clickDiv);
	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.onClick), this.clickDiv);

}

MapEditMenuButtonView.prototype.menu = null;
MapEditMenuButtonView.prototype.div = null;
MapEditMenuButtonView.prototype.img = null;
MapEditMenuButtonView.prototype.titleDiv = null;
MapEditMenuButtonView.prototype.clickDiv = null;
MapEditMenuButtonView.prototype.performFunction = null;
MapEditMenuButtonView.prototype.active = false;

MapEditMenuButtonView.prototype.activation = function(){
	this.active = true;
	this.select();
}
MapEditMenuButtonView.prototype.deactivation = function(){
	this.active = false;
	this.select();
}
MapEditMenuButtonView.prototype.select = function(){
	if(this.active){
		this.div.style.backgroundColor = "#336699";
	} else {
		this.div.style.backgroundColor = "#336633";
	}
}

/**
 *This method handles the mouse press.
 *@param e - event listeners
 */
MapEditMenuButtonView.prototype.onClick = function(e){

	if(isLeftButton(e)){
		if(this.performFunction){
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

export { MapEditMenuButtonView };
