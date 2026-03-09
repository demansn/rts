import * as globals from '../../globals';
import { getEl } from '../UIController';
import { MainMenu } from './MainMenu';
import { ButtonView } from './ButtonView';


/**
 * Menu the Map Editor
 * @param mapEdit
 */
var MapEditMenu  = function(mapEdit) {
	this.mapEdit = mapEdit
	this.init();
}

MapEditMenu.prototype.mapEdit = null;
/**
 * The main menu of the Map Editor.
 */
MapEditMenu.prototype.mainMenu = null;


/**
 * Main menu items
 */
MapEditMenu.prototype.menuItems = {};
/**
 * This method closes the menu map editor.
 */
MapEditMenu.prototype.close = function(){
	getEl('MenuMapEditView').style.visibility='hide';
	getEl('MenuMapEditView').parentNode.removeChild(getEl('MenuMapEditView'));
}
MapEditMenu.prototype.activation = function(){
	//установки кнопок меню редактора карт
	this.menuItems = {
		//Пункт главного меню
		"File":{
			//Пункты подменю
			"New map":function(){globals.mapEdit.newMap()},
			"Save map":function(){globals.mapEdit.saveMap()},
			"Load map":function(){globals.mapEdit.loadMap()},
			"Exit":function(){globals.mapEdit.exit()}
		},
		"Edit surface":{
			"set surface":globals.config.mapBlockTypesById
		},
		Buiding:{
			"Building":globals.config.buildings
		}

	};
	//инициализация кнопок меню
	for(var title in this.menuItems){

		var tbtn = new ButtonView(this.mainMenu,title,title);
		var items = this.menuItems[title]
		var buttons = []
		for(var item in items){
			var bt = new ButtonView(this.mainMenu.subMenu,item,items[item]);
			buttons.push(bt);
		}
		this.mainMenu.subMenu.addButtons(title,buttons);
		this.mainMenu.addButton(tbtn);
	}
}



/**
* Initialization menu.
*/
MapEditMenu.prototype.init = function(){

	this.mainMenu = new MainMenu();


}

export { MapEditMenu };
