import { extendClass } from '../../utils/AdditionalFunctions';
import { BaseType } from './BaseType';

var PlayerType = function(data){
	this.init(data);
}
/**
 *Initialization type player.
 */
PlayerType.prototype.init = function(data){
	for (var p in data) {
		if(data[p] instanceof Array){
			this[p] = data[p].concat();
		} else {
			this[p] = data[p];
		}
	}
}

/**
 *The ID player.
 */
PlayerType.prototype.playerID = -1;
/**
 *The name player.
 */
PlayerType.prototype.playerName = "";
/**
 *The color player.
 */
PlayerType.prototype.playerColor = "";




extendClass(BaseType, PlayerType);

export { PlayerType };
