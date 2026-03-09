import * as globals from '../globals';
import { LevelMap } from '../model/level/LevelMap';
import { max, min } from './MathUtils';
import { getEl } from '../view/UIController';
import { checkMapMovement } from '../activeObjects/userInputController/checkMapMovement';
import { initListeners } from '../activeObjects/userInputController/UserInputController_';
import { PopUpWindow } from '../view/mapEditMenu/PopUpWindow';
import { MapEditMenu } from '../view/mapEditMenu/MapEditMenu';

var FILE = 'File';
var SURFACE = "Edit Surface";
function MapEdit(){
	this.init();
}

MapEdit.prototype.menu = null;


MapEdit.prototype.newMap = function () {

	var window = new PopUpWindow(size = {
		"5x5":{
			w:5,
			h:5
		},
		"10x10":{
			w:10,
			h:10
		},
		"50x50":{
			w:50,
			h:50
		},
		"100x100":{
			w:100,
			h:100
		},
		"200x200":{
			w:100,
			h:100
		},
		"200x200":{
			w:100,
			h:100
		},
		"300x300":{
			w:300,
			h:300
		},
		"400x400":{
			w:400,
			h:400
		},
		"500x500":{
			w:500,
			h:500
		}
	},"Выберите размер карты",function(size){
		globals.mapEdit.createMap(size)
	})
	window.create();
}

MapEdit.prototype.createMap = function(size){

	globals.map.width = size.w;
	globals.map.height = size.h;
	if(globals.map.oldW != globals.map.width){
		globals.map.oldW = globals.map.width;
		globals.levelViewDiv.style.width = (globals.map.width*globals.map.blockSize)+"px";
	}
	if(globals.map.oldH != globals.map.height){
		globals.map.oldH = globals.map.height;
		globals.levelViewDiv.style.height = (globals.map.height*globals.map.blockSize)+"px";
	}
	// создаем блоки
	var x, y;
	for (x = 0; x < globals.map.width; x++) {
		for (y = 0; y < globals.map.height; y++) {
			globals.map.addBlock(x, y, globals.config.mapBlockTypesById[31]);
		}
	}
	// generating neighbors for each block in map
	for (x = 0; x < globals.map.width; x++) {
		for (y = 0; y < globals.map.height; y++) {
			globals.map.getBlock(x, y).initNeighbors();
		}
	}

	checkMapMovement()
	//startScene()
	initListeners();
}
MapEdit.prototype.saveMap = function () {

	}
MapEdit.prototype.loadMap = function () {
	alert('load Map');
}
MapEdit.prototype.exit = function () {
	this.menu.close();
	getEl('welcomeDiv').style.display='block';
};
MapEdit.prototype.setTypeSurface = function (type,cb) {

	var neighbors = cb.neighbors;
	var modified = [];
	var surface = type.surface;
	/**
	 * Previous surface.
	 */
	var pSurface = cb.surface;

	var mNeighbors;
	var levelN = 1;
	var bl;
	var i;

	for(i = 0; i < neighbors.length; i++){
		neighbors[i].resetBitMask();
	}

	if(type.lowType) {
		cb.resetBitMask();
	} else {
		cb.setBitMaskUnit();
	}

	cb.replacementBlock(type);
	modified[cb.id] = cb;

	if(surface == pSurface) {
		//устанавливаемая поверхность такогоже типа как и заменяемая
		for(i = 0; i < neighbors.length; i++) {
			neighbors[i].replacementBlock(type);
			modified[neighbors[i].id] = neighbors[i];
		}
	} else if (surface > pSurface) {
		// Устанавилваемая поверхность старшего типа чем у блока на котором заменяется поверхность

		//surface--
		while(surface > pSurface) {

			surface--
			this.setSurfaceNeighbors(cb, surface, levelN);

			for(var id in mNeighbors) {

				if(!modified[mNeighbors[id].id]) {
					modified[mNeighbors[id].id] = mNeighbors[id];
				}

			}
			levelN++

		}
	} else if(surface < pSurface){
		// Устанавилваемая поверхность младшего типа чем у блока на котором заменяется поверхность

		levelN = 1;
		while(surface < pSurface){
			mNeighbors = this.setSurfaceNeighbors(cb, surface, levelN);
			for(var id in mNeighbors){
				if(!modified[mNeighbors[id].id]){
					modified[mNeighbors[id].id] = mNeighbors[id];
				}
			}
			levelN++
			surface++
		}
	}



	for(var id in modified){
		bl =	modified[id];
		bl.setBitsBasedNeighbors();
		bl.updateImageSurfase();
	}


}
MapEdit.prototype.setSurfaceNeighbors = function (cb,surface,levelNeighbors) {

	var neighbors = [];
	var neighbor;

	var x,y;
	var minX = max(0, cb.x-levelNeighbors);
	var maxX = min(globals.map.width - 1, cb.x+levelNeighbors);
	var minY = max(0, cb.y-levelNeighbors);
	var maxY = min(globals.map.height - 1, cb.y+levelNeighbors);
	/**
	 * cb top  left corner
	 */
	var cbTC = globals.map.getBlock(minX, minY);
	/**
	 * cb bottom right corner
	 */
	var cbBC = globals.map.getBlock(maxX, maxY);
	neighbors[cbTC.id] = cbTC;
	neighbors[cbBC.id] = cbBC;


	if(cbTC.y == cb.y-levelNeighbors){
		//двигаемся от вернего правого угла по x
		y = cbTC.y
		for( x = cbTC.x; x <= maxX; x++){
			neighbor = globals.map.getBlock(x, y);
			if(!neighbors[neighbor.id]){
				neighbors[neighbor.id] = neighbor;
			}
		}
	}
	if(cbTC.x == cb.x-levelNeighbors){
		//двигаемся от вернего правого угла по y
		x = cbTC.x
		for( y = cbTC.y; y <= maxY; y++){
			neighbor = globals.map.getBlock(x, y);
			if(!neighbors[neighbor.id]){
				neighbors[neighbor.id] = neighbor;
			}
		}
	}

	if(cbBC.y == cb.y+levelNeighbors){
		//двигаемся от вернего правого угла по x
		y = cbBC.y
		for( x = cbBC.x; x >= minX; x--){
			neighbor = globals.map.getBlock(x, y);
			if(!neighbors[neighbor.id]){
				neighbors[neighbor.id] = neighbor;
			}
		}
	}
	if(cbBC.x == cb.x+levelNeighbors){
		//двигаемся от верхнего правого угла по y
		x = cbBC.x
		for( y = cbBC.y; y >= minY; y--){
			neighbor = globals.map.getBlock(x, y);
			if(!neighbors[neighbor.id]){
				neighbors[neighbor.id] = neighbor;
			}
		}
	}
	/**
	 * type of block installed
	 */
	var tbI;
	//Ищем тип необходимой поверхности
	for(var id in globals.config.mapBlockTypesById){
		if(globals.config.mapBlockTypesById[id].surface == surface){
			tbI = globals.config.mapBlockTypesById[id];
			break;
		}
	}
	//Заменяем поверхность блоков

	for(id in neighbors) {

		if(cb.surface == neighbors[id].surface) {

			continue;
		}
		if(surface > neighbors[id].surface) {
			neighbors[id].replacementBlock(tbI);
		}
		if(surface < neighbors[id].surface) {
			neighbors[id].replacementBlock(tbI);
		}

	}

	for(id in neighbors) {
		neighbors[id].setBitsBasedNeighbors();
		neighbors[id].updateImageSurfase();
	}
}
MapEdit.prototype.setSurfaceNeighbors = function (cb,surface) {
	var neighbors = cb.neighbors;

	for(var id in neighbors) {

		if(neighbors[id].surface < surface)
		neighbors[id].replacementBlock(type);

	}

}
MapEdit.prototype.init = function () {
	this.menu = new MapEditMenu(this);
}

export { MapEdit, FILE, SURFACE };
