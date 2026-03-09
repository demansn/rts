import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { MachineGunTurret } from './MachineGunTurret';

var MissileDefenseTower = function(type) {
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

extendClass(MachineGunTurret, MissileDefenseTower);

export { MissileDefenseTower };
