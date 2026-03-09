import { addListener, MOUSE_UP, isLeftButton } from '../../activeObjects/userInputController/UserInputController_';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { ERROR } from '../../utils/DebugInfo';

/**
 * Button.
 * @param menu - Menu button to which it belongs.
 * @param title - Signature button and id.
 * @param func - The programmed function is executed when the button is activated.
 */
var ButtonView = function(menu,title,func){

	this.menu = menu;
	this.id = title;
	this.programmedFunction = func;
	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.buttonDiv = document.createElement("div");
	this.clickDiv = new Image();

	this.img = new Image();
	/**
	 * The height of the button.
	 */
	var h = menu.btvH;
	/**
	 * The width of the button.
	 */
	var w = menu.btvW;

	var st;
	st = this.img.style;
	st.position = "absolute";
	st.width = w+"px";
	st.height = h+"px";

	this.titleDiv.innerHTML = title;
	st = this.titleDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = w/2-title.length +"px";
	st.color = "#FFFF00";

	st = this.div.style;
	st.position = "relative";
	st.width = w+"px";
	st.height = h+"px";
	st.fontSize = "9px";
	st.backgroundColor = "#DA70D6";
	st.cssFloat = "left";
	st.margin = "3px";
	st.bottom = "0px";
	st.right = "0px";

	st = this.clickDiv.style;
	st.position = "absolute";
	st.left = "0px";
	st.top = "0px";
	st.width = w+"px";
	st.height = h+"px";
	st.src = "/assets/alpha.png";
	st.cursor="pointer";

	this.div.appendChild(this.img);
	this.div.appendChild(this.titleDiv);
	this.div.appendChild(this.clickDiv);

	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.onClick), this.clickDiv);
}
/**
 * ID button
 */
ButtonView.prototype.id = "";
/**
 * The programmed function is executed when the button is activated.
 */
ButtonView.prototype.programmedFunction = null;
/**
 * Menu button to which it belongs.
 */
ButtonView.prototype.menu = null;
ButtonView.prototype.div = null;
ButtonView.prototype.img = null;
ButtonView.prototype.titleDiv = null;
ButtonView.prototype.clickDiv = null;
/**
 * Button is active.
 */
ButtonView.prototype.active = false;
/**
 * This method activates the button.
 */
ButtonView.prototype.activation = function(){
	this.active = true;
	this.select();
}
/**
 * This method deactivate the button.
 */
ButtonView.prototype.deactivation = function(){
	this.active = false;
	this.select();
}
/**
 * This method allocates an activated button.
 */
ButtonView.prototype.select = function(){
	if(this.active){
		this.div.style.backgroundColor = "#336699";
	} else {
		this.div.style.backgroundColor = "#DA70D6";
	}
}
/**
 *This method handles the mouse press.
 *@param e - event listeners
 */
ButtonView.prototype.onClick = function(e){
	if(isLeftButton(e)){
		if(this.menu){
			this.menu.enableButton(this);
		} else {
			ERROR("non menu buttonView:"+this.titleDiv.innerHTML);
		}
	} else {
		if(this.menu){
			this.menu.enebledButton(this);
		} else {
			ERROR("non menu buttonView:"+this.titleDiv.innerHTML);
		}
	}
}

export { ButtonView };
