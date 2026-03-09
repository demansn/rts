import { getEl } from '../UIController';
import { SubMenu } from './SubMenu';

/**
 * The main menu of the Map Editor.
 */
var MainMenu  = function() {
	this.div  = getEl("TopPanel");
	this.subMenu = new SubMenu();
}
/**
 * Subordinate to the menu.
 */
MainMenu.prototype.subMenu = null;
/**
 * Currently involved button
 */
MainMenu.prototype.curentButton = null;
/**
 * List of keys.
 */
MainMenu.prototype.buttons = [];
/**
 * The height of the button selection list item.
 */
MainMenu.prototype.btvH = 20;
/**
 * The width of the list item buttons
 */
MainMenu.prototype.btvW = 175;

/**
 * Add button.
 * @param button
 */
MainMenu.prototype.addButton = function(button){
	this.visibleButton(button);
	this.buttons.push(button);
}
/**
 * Display button in the menu.
 * @param button
 */
MainMenu.prototype.visibleButton = function(button){
	this.div.appendChild(button.div);
}
/**
 * Hide the button from the menu.
 * @param button
 */
MainMenu.prototype.hidenButton = function(button){
	this.div.removeChild(button.div);
}
/**
 * Enable the button.
 * @param button
 */
MainMenu.prototype.enableButton = function(button){
	if(this.curentButton){
		this.disableButton(this.curentButton);
	}
	button.activation();

	if(typeof(button.programmedFunction) == 'object'){
		for(var title in button.programmedFunction){
			if(typeof(button.programmedFunction[title]) == 'object'){
				alert("objeect")
			}else	if(typeof(button.programmedFunction[title]) == 'function'){
				alert("Function")
			}
		}
	}else	if(typeof(button.buttons) == 'function'){

		button.buttons();
	} else if (typeof(button.programmedFunction) == 'string'){
		var item = button.programmedFunction;
		this.subMenu.enableButtons(item);
	}

	this.curentButton = button;

}
/**
 * Disable button.
 * @param button
 */
MainMenu.prototype.disableButton = function(button){
	button.deactivation()
}

export { MainMenu };
