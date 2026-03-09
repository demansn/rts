import * as globals from '../../globals';
import { getEl } from '../UIController';
import { extendClass } from '../../utils/AdditionalFunctions';
import { getClosureInstanceFunc } from '../../model/gameobjects/ActiveObject';
import { addListener, removeListener, MOUSE_MOVE, MOUSE_UP, KEY_UP } from '../../activeObjects/userInputController/UserInputController_';
import { LevelMap } from '../../model/level/LevelMap';
import { round } from '../../utils/MathUtils';
import { MainMenu } from './MainMenu';
import { MapEditToolsItemView } from './MapEditToolsItemView';

var ToolsMenu  = function() {

	this.init();
}

/**
 *An array of objects for which the displayed icons in the menu.
 */
ToolsMenu.prototype.currentItems  = [];

ToolsMenu.prototype.itemViewCache  = [];
ToolsMenu.prototype.menuDivView  = null;
ToolsMenu.prototype.itemsListDiv  = null;
ToolsMenu.prototype.tools  = null;
ToolsMenu.prototype.currentMovementBlock = null;
ToolsMenu.prototype.currentTool = null;
ToolsMenu.prototype.toolDiv = null;



ToolsMenu.prototype.ivW  = 50;
ToolsMenu.prototype.ivH  = 50;
/**
 *Setting border div - placeDivStyle
 */
ToolsMenu.prototype.setBorder = function(canConstruct){
	var bs = round(-LevelMap.blockSize/2);
	this.toolDiv.style.border = "2px solid "+(canConstruct ? "rgb(0, 255, 0)" : "rgb(255, 0, 0)");
	this.toolDiv.style.marginLeft = (bs - 2)+"px";
	this.toolDiv.style.marginTop = (bs - 2)+"px";
}
ToolsMenu.prototype.setTool = function(type){

	this.addListeners();
	this.currentTool = globals.config.mapBlockTypesById[type.id];
	this.toolDiv = document.createElement("div");
	globals.levelViewDiv.appendChild(this.toolDiv);
	this.setBorder();
	var st = this.toolDiv.style;
	st.position = "absolute";

	if(globals.config.mapBlockTypesById[type.id]) {
		st.height = LevelMap.blockSize +"px";
		st.width = LevelMap.blockSize +"px";
	}
}
ToolsMenu.prototype.putTool = function(){
	this.currentTool = null;
	globals.levelViewDiv.removeChild(this.toolDiv);
}
ToolsMenu.prototype.useTool = function(type){

	}
/**
 *Adding event listeners
 *@param e - event listeners
 */
ToolsMenu.prototype.addListeners = function(e){
	addListener(MOUSE_MOVE,this.onMouseMoveFunc);
	addListener(MOUSE_UP,this.onMouseUpFunc);
	addListener(KEY_UP,this.onKeyUpFunc);
}
/**
 *Removing event listeners
 *@param e - event listeners
 */
ToolsMenu.prototype.removeListeners = function(e){
	removeListener(MOUSE_MOVE, this.onMouseMoveFunc);
	removeListener(MOUSE_UP, this.onMouseUpFunc);
	removeListener(KEY_UP, this.onKeyUpFunc);
}
ToolsMenu.prototype.onKeyUpFunc = null;
/**
 *The method tracks the keystrokes.
 *@param e - event listeners
 */
ToolsMenu.prototype.onKeyUp = function(e){
	var key = e.keyCode || e.charCode;
	if(key == 27 && this.currentTool){
		this.putTool();
	}
}
ToolsMenu.prototype.onMouseMoveFunc = null;

ToolsMenu.prototype.onMouseMove = function(e){
	/**
	 *coordinates of the cursor along the axis of x
	 */
	var lx = parseInt(e.clientX || e.pageX) - globals.map.viewX;
	/**
	 *coordinates of the cursor along the axis of y
	 */
	var ly = parseInt(e.clientY || e.pageY) - globals.map.viewY;
	/**
  *block maps
	*/
	var f = globals.map.getBlockByPosition(lx, ly, true);
	if(f && globals.map.getBlock(f.x, f.y)){
		this.toolDiv.style.left = f.rect.center.x + "px";
		this.toolDiv.style.top = f.rect.center.y + "px";

		this.currentMovementBlock = f;
	} else {
		this.toolDiv.style.left = lx + "px";
		this.toolDiv.style.top = ly+ "px";
	}
}
ToolsMenu.prototype.onMouseUpFunc = null;
/**
 *The construction of the building by pressing the mouse
 *@param e - event listeners
 */
ToolsMenu.prototype.onMouseUps = function(e){
	/**
	 *coordinates of the cursor along the axis of x
	 */
	var lx = parseInt(e.clientX || e.pageX) - globals.map.viewX;
	/**
	 *coordinates of the cursor along the axis of y
	 */
	var ly = parseInt(e.clientY || e.pageY) - globals.map.viewY;
	var f = globals.map.getBlockByPosition(lx,ly, true);
	var targ  = document.getElementById("mainView");
	var targWidth  = parseInt(targ.offsetWidth);
	var targHeight = parseInt(targ.offsetHeight);

	if(targWidth > lx && targHeight > ly ) {

		if(f && f == this.currentMovementBlock) {
			globals.mapEdit.setTypeSurface(this.currentTool, f );
		}

	}
}
ToolsMenu.prototype.enableButton = function(button){
if(this.curentButton){
		this.disableButton(this.curentButton);
	}
	button.activation();

	if(typeof(button.programmedFunction) == 'function') {
		button.programmedFunction();
	}

	this.curentButton = button;

	this.setTool(button.type);
	}
/**
 * This method sets the active factory, for which you want to display the menu
 * @param factory - instance the factory.
 */
ToolsMenu.prototype.activation = function(ids){
	this.itemsIDs = ids;
	/**
  *item view
  */
	var iv;
	while(this.currentItems.length > 0){
		iv = this.currentItems.pop();
		this.itemsListDiv.removeChild(iv.div);
		this.reuseItemView(iv);
	}
	var items = this.itemsIDs;
	for(var i in items){
		/**
		 *item of object for which icon is displayed
		 */
		var item = items[i];
		iv = this.getItemView(item);
		this.itemsListDiv.appendChild(iv.div);
		this.currentItems.push(iv);
	}
}
ToolsMenu.prototype.diactivationTools = function(){

	}
/**
 *This method pushes the array "itemViewCache" objects "itemView".
 *@param itemView - object "MenuItemView"
 */
ToolsMenu.prototype.reuseItemView = function(itemView){
	this.itemViewCache.push(itemView);
}

ToolsMenu.prototype.getItemView = function(type){
	/**
  *item view
  */
	var iv;
	if(this.itemViewCache.length == 0){
		iv = new MapEditToolsItemView(this, type);
	}	else {
		iv = this.itemViewCache.pop();
	}
	iv.update(type);
	return iv;
}

ToolsMenu.prototype.getItemViewByTypeId = function(id){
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
 * Initialization menu divs.
 */
ToolsMenu.prototype.init = function(){
	this.menuDivView  = getEl("BottomPanel");
	this.itemsListDiv  = getEl("BottomPanel");
	this.div = this.menuDivView;
	this.onMouseUpFunc = getClosureInstanceFunc(this, this.onMouseUps);
	this.onKeyUpFunc = getClosureInstanceFunc(this, this.onKeyUp);
	this.onMouseMoveFunc = getClosureInstanceFunc(this, this.onMouseMove);
	this.onMouseDownFunc = getClosureInstanceFunc(this, this.onMouseDown);
}

extendClass(MainMenu,ToolsMenu);

export { ToolsMenu };
