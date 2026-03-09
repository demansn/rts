import { addListener, MOUSE_UP } from '../../activeObjects/userInputController/UserInputController_';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { getEl } from '../UIController';
import { ButtonView } from './ButtonView';

/**
 * pop-up window
 * @param  list - list to initialize the list of selectable values.
 * @param  title - window title.
 * @param  func - function return values to the parent.
 */
var PopUpWindow = function(list,title,func){

	this.listValues = list;
	this.returnValue = func;

	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.buttonDivOk = document.createElement("div");
	this.buttonDivCancel = document.createElement("div");
	this.itemListView = document.createElement("div");
	this.clickCancelDiv = new Image();
	this.clickOkDiv = new Image();

	this.titleDiv.innerHTML = title;

	this.init();
}

PopUpWindow.prototype.div = null;
PopUpWindow.prototype.itemListView = null;
PopUpWindow.prototype.titleDiv = null;
PopUpWindow.prototype.clickOkDiv = null;
PopUpWindow.prototype.clickCancelDiv = null;
PopUpWindow.prototype.buttonDivOk = null;
PopUpWindow.prototype.buttonDivCancel = null;
/**
 * Function return values to the parent.
 */
PopUpWindow.prototype.returnValue = null;
/**
 * List of selectable values
 */
PopUpWindow.prototype.itemList = [];
/**
 * List to initialize the list of selectable values.
 */
PopUpWindow.prototype.listValues = null;
/**
 * The height of the button selection list item.
 */
PopUpWindow.prototype.btvH = 15;
/**
 * The width of the list item buttons
 */
PopUpWindow.prototype.btvW = 250;
/**
 * This method creates a window.
 */
PopUpWindow.prototype.create = function (){

	this.div.appendChild(this.titleDiv);
	this.div.appendChild(this.itemListView);
	this.div.appendChild(this.buttonDivOk);
	this.div.appendChild(this.clickOkDiv);
	this.div.appendChild(this.buttonDivCancel);
	this.div.appendChild(this.clickCancelDiv);

	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.apply), this.clickOkDiv);
	addListener(MOUSE_UP, getClosureInstanceFunc(this, this.cancel), this.clickCancelDiv);

	for(var id in this.listValues){
		var value = this.listValues[id];
		var button = new ButtonView(this,id,value);
		this.itemListView.appendChild(button.div);
		this.itemList.push(button);
	}
	var div = getEl('PopUpWindowViewDiv')
	div.style.visibility='visible';
	div.appendChild(this.div);
}
/**
 * This method closes the window.
 */
PopUpWindow.prototype.close = function (){
	var div = getEl('PopUpWindowViewDiv')
	div.style.visibility='hidden';
	this.div.parentNode.removeChild(this.div);
}
/**
 * This method deselects.
 */
PopUpWindow.prototype.cancel = function (){
	var st = this.buttonDivCancel.style;
	st.backgroundColor = "#DAA520";
	this.close();
}
/**
 * This method apply selection.
 */
PopUpWindow.prototype.apply = function (){
	var st = this.buttonDivOk.style;
	st.backgroundColor = "#DAA520"
	if(this.currenSelectItem){
		this.returnValue(this.currenSelectItem.programmedFunction);
		this.close();
	} else{
		alert("Choose one of the elements of the list, or click Cancel")
	}
}
/**
 * Enable the button
 */
PopUpWindow.prototype.enableButton = function (button){
	var item = this.getItem(button);
	if(this.currenSelectItem){
		this.disableButton(this.currenSelectItem)
	}
	item.activation();
	this.setCurrentItem(item)
}
/**
 * Disable button.
 */
PopUpWindow.prototype.disableButton = function (button){
	button.deactivation();
}
/**
 * This method returns a menu item
 * @param button - currently active button
 * @return itme - menu item
 */
PopUpWindow.prototype.getItem = function (button){
	var item;
	for(var i in this.itemList){
		if(this.itemList[i].id == button.id){
			item = this.itemList[i];
		}
	}
	return item;
}
/**
 * Set the current selected menu item.
 * @param item - menu item
 */
PopUpWindow.prototype.setCurrentItem = function (item){
	this.currenSelectItem = item;
}
/**
 * Initializing the Class.
 */
PopUpWindow.prototype.init = function (){
	var st;
	st = this.titleDiv.style
	st.position = "absolute";

	st.top = "0px";
	st.left = "50px";

	st = this.itemListView.style;
	st.position = "absolute";
	st.width = 270+"px";
	st.height = 155+"px";
	st.bottom = "30px";
	st.left = "15px";
	st.overflow = "auto";
	st.backgroundColor = "#FFFFE0";

	this.buttonDivOk.innerHTML = 'OK';
	st = this.buttonDivOk.style;
	st.position = "absolute";
	st.width = 40+"px";
	st.height = 15+"px";
	st.top = "175px";
	st.left = "25px";
	st.backgroundColor = "#FFFF00";

	st = this.clickOkDiv.style;
	st.position = "absolute";
	st.width = 40+"px";
	st.height = 15+"px";
	st.top = "175px";
	st.left = "25px";
	st.src = "/assets/alpha.png";

	this.buttonDivCancel.innerHTML = "Cancel";
	st = this.buttonDivCancel.style;
	st.position = "absolute";
	st.width = 40+"px";
	st.height = 15+"px";
	st.top = "175px";
	st.left = "225px";
	st.backgroundColor = "#FFFF00";

	st = this.clickCancelDiv.style;
	st.position = "absolute";
	st.width = 40+"px";
	st.height = 15+"px";
	st.top = "175px";
	st.left = "225px";
	st.src = "/assets/alpha.png";

	st = this.div.style;
	st.position = "relative";
	st.width = 300+"px";
	st.height = 200+"px";
	st.fontSize = "9px";
	st.backgroundColor = "#336633";
	st.cssFloat = "left";
	st.margin = "10px";
	st.bottom = "-20%";
	st.right = "-30%";
}

export { PopUpWindow };
