import * as globals from '../../globals';
import { getEl } from '../UIController';
import { MenuItemView } from './MenuItemView';
import { MainFactory } from '../../model/gameobjects/buildings/MainFactory';
import { STATE_PRODUCTION, STATE_READY } from '../../model/gameobjects/constants';


var FactoryMenu  = function() {
	this.init();
}
/**
 *factory - class that realized Factory interface, like menu.
 */
FactoryMenu.prototype.factory  = null;
/**
 *An array of objects for which the displayed icons in the menu.
 */
FactoryMenu.prototype.currentItems  = [];
/**
 *Array for temporary storage of already created items to display icons in the menu.
 */
FactoryMenu.prototype.itemViewCache  = [];
FactoryMenu.prototype.menuDivView  = null;
FactoryMenu.prototype.titleDivView  = null;
FactoryMenu.prototype.currentFactoryIcon  = null;
FactoryMenu.prototype.itemsListDiv  = null;
FactoryMenu.prototype.progressDiv = null;

FactoryMenu.prototype.ivW  = 50;
FactoryMenu.prototype.ivH  = 50;

/**
 * This method sets the active factory, for which you want to display the menu
 * @param factory - instance the factory.
 */
FactoryMenu.prototype.setActiveFactory = function(factory){
	this.factory = factory;
	/**
  *item view
  */
	var iv;
	while(this.currentItems.length > 0){
		iv = this.currentItems.pop();
		this.itemsListDiv.removeChild(iv.div);
		this.reuseItemView(iv);
	}
	var items = this.factory.itemType.itemsIDs;
	for(var i = 0; i < items.length; i++){
		/**
		 *item of object for which icon is displayed
		 */
		var item = globals.config.typesById[items[i]];
		iv = this.getItemView(item);
		this.itemsListDiv.appendChild(iv.div);
		this.currentItems.push(iv);
	}
	this.updateItemsLockState();
}
/**
 *This method pushes the array "itemViewCache" objects "itemView".
 *@param itemView - object "MenuItemView"
 */
FactoryMenu.prototype.reuseItemView = function(itemView){
	this.itemViewCache.push(itemView);
}
/**
 *This method creates an icon menu or displays already created and updates the icon of the type
 *@param type -type of object for which icon is displayed
 *@return object "MenuItemView"
 */
FactoryMenu.prototype.getItemView = function(type){
	/**
  *item view
  */
	var iv;
	if(this.itemViewCache.length == 0){
		iv = new MenuItemView(this);
	}	else {
		iv = this.itemViewCache.pop();
	}
	iv.update(type);
	return iv;
}
/**
 *This method returns the item is an object you want to display an icon in the menu.
 *@param id - id type of object
 *@return item
 */
FactoryMenu.prototype.getItemViewByTypeId = function(id){
	var items = this.currentItems;
	/**
	*item of object for which icon is displayed
	*/
	var item = null;
	for(var i = 0; i < items.length; i++){
		if(items[i].type.id == id){
			item = items[i];
			break;
		}
	}
	return item;
}

/**
 *This method displays the menu, the ban on production of objects.
 */
FactoryMenu.prototype.updateItemsLockState = function(){
	/**
  *item is locked
  */
	var isLocked = false;
	var items = this.currentItems;
	/**
	 *id of the object produced
	 */
	var id = null;
	var i = 0;

	if(this.factory.state != STATE_PRODUCTION && this.factory.state != STATE_READY){
		for(i = 0; i < items.length; i++){
			isLocked = true;
			items[i].setLock(isLocked);
		}
	}	else {
		if(this.factory.state == STATE_PRODUCTION){
			if(this.factory instanceof MainFactory){
				id = this.factory.currentProducedItem.id;
				for(i = 0; i < items.length; i++){
					items[i].setLock(true, items[i].type.id != id);
				}
			}
		}	else {

			for(i = 0; i < items.length; i++){
				if(globals.player.money >= items[i].type.price){
					isLocked = false;
				} else {
					isLocked = true;
				}
				items[i].setLock(isLocked);
			}
		}
	}
}
/**
 * Initialization menu divs.
 */
FactoryMenu.prototype.init = function(){
	this.menuDivView  = getEl("MenuView");
	this.titleDivView  = getEl("menuCurrentTitle");
	this.currentFactoryIcon  = getEl("menuCurrentFactoryIcon");
	this.itemsListDiv  = getEl("menuItemsList");
}

export { FactoryMenu };
