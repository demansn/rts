import { getEl } from '../UIController';
import { extendClass } from '../../utils/AdditionalFunctions';
import { MainMenu } from './MainMenu';
import { ToolsMenu } from './ToolsMenu';



/**
 * Submenu of the main menu map editor.
 */
var SubMenu  = function() {
	this.div = getEl("CentralPanel");
	this.toolsMenu = new ToolsMenu();
}
SubMenu.prototype.toolsMenu = null;
/**
 * A list of buttons to display.
 */
SubMenu.prototype.curentViewButtos = [];
/**
 * Cache buttons.
 */
SubMenu.prototype.casheViewButtons = [];
/**
 * The height of the button selection list item.
 */
SubMenu.prototype.btvH = 20;
/**
 * The width of the list item buttons
 */
SubMenu.prototype.btvW = 175;
/**
 *  Add button, a menu item.
 * @param item
 * @param buttons
 */
SubMenu.prototype.addButtons  = function(item, buttons){
	var items = [];
	items[item]={
		buttons:buttons
	};
	this.casheViewButtons[item] = buttons;
}
/**
 * Enable the button.
 * @param button
 */
SubMenu.prototype.enableButton = function(button){
	if(this.curentButton){
		this.disableButton(this.curentButton);
	}
	button.activation();
if(typeof(button.programmedFunction) == 'array'){
	this.toolsMenu.activation(button.programmedFunction);

} else if(typeof(button.programmedFunction) == 'object'){
	this.toolsMenu.activation(button.programmedFunction);
		for(var title in button.programmedFunction){
			if(typeof(button.programmedFunction[title]) == 'object'){
			//	alert("objeect")
			}else	if(typeof(button.programmedFunction[title]) == 'function'){
				alert("Function")
			}
		}
	}else	if(typeof(button.programmedFunction) == 'function'){
		//If programmed function = function then execute it
			button.programmedFunction()

	} else if (typeof(button.programmedFunction) == 'string'){
		var item = button.programmedFunction;
		this.subMenu.enableButtons(item);
	}

	this.curentButton = button;

}
/**
 * Button to activate the menu item.
 * @param item - menu item.
 */
SubMenu.prototype.enableButtons = function(item){
	/**
	 * List of buttons
	 */
	var buttons = [];
	var button;

	if(this.curentViewButtos[item]){
	}else {
		for(var it in this.curentViewButtos){
			for(var i = 0; i < this.curentViewButtos[it].length; i++){
				button = this.curentViewButtos[it][i]
				this.disableButton(button);
				this.hidenButton(button);
			}
		}
		this.curentViewButtos = [];
		for(var bt in this.casheViewButtons[item]){
			button = this.casheViewButtons[item][bt];
			this.visibleButton(button);
			buttons.push(button);
		}
		this.curentViewButtos[item] = buttons;
	}
}
extendClass(MainMenu,SubMenu);

export { SubMenu };
