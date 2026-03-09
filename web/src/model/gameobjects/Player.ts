import * as globals from '../../globals';
import { ActiveObject } from './ActiveObject';
import { extendClass } from '../../utils/AdditionalFunctions';
import { TypeName } from '../config/TypeName';


var Player  = function(type) {
	this.itemType = type;
	this.id = type.id
	this.money = 1000;
	this.instance = {};
	this.init();
}
/**
 *ID player.
 */
Player.prototype.id = null;
/**
 *Number of affordable energy.
 */
Player.prototype.energy  = 0;
/**
 *Amount of money available.
 */
Player.prototype.money  = 0;
/**
 *Array that contains all instance of active objects belonging to the player.
 */
Player.prototype.instance  = null;
Player.prototype.spice = 0;
/**
 *This method calculates the energy consumption of buildings Player
 */
Player.prototype.initw = function(){
	var s = 0;
	var ps = this.energy;
	if(this.instance!=null){
		for(var p in this.instance){
			if(this.instance[p].typeClass === TypeName.BUILDING){
				s+=this.instance[p].itemType.energyRequired;
			}
		}
	}
	ps-=s;
	if(ps<0){
		b=false;
	}else{
		b=true;
	}
	return b;
}

/**
 *Adding instanse of the object in an array of "instanse"
 *@param instanse - instanse the ative object
 */
Player.prototype.addItemInstanse = function(instanse){
	this.instance[instanse.ID] = instanse;
}
Player.prototype.addMoney = function(number){
	this.money += number;
}
Player.prototype.takeMoney = function(number){
	this.money -= number;
}
Player.prototype.updateInformation = function(){
	globals.info.energy.updateNumber(this.energy);
	globals.info.resource.updateNumber(this.money);
}
Player.prototype.step = function(step){
	this.updateInformation();
	}
extendClass(ActiveObject, Player);

export { Player };
