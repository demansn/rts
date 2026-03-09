import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { BasicBuilding } from './BasicBuilding';

var Wall = function(type) {
	this.ID = generateActiveObjectID();
	this.player = globals.player;
	this.itemType = type;
	this.name = type.name;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.enableDetection();
	this.init();
}


extendClass(BasicBuilding, Wall);

export { Wall };
