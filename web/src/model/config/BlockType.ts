import * as globals from '../../globals';
import { ERROR } from '../../utils/DebugInfo';

var BlockType = function(data){
	this.init(data);
}
/**
 *ID type of the block.
 */
BlockType.prototype.id = -1;
/**
 *The name of block.
 */
BlockType.prototype.name = "";
/**
 *Passableness the block property.
 */
BlockType.prototype.passable = false;
/**
 *Solid or no solid block.
 */
BlockType.prototype.solid = false;
/**
 *The Image of block.
 */
BlockType.prototype.image = null;
/**
 *Initialize the block type.
 */
BlockType.prototype.img = 0;
BlockType.prototype.icon = 0;
BlockType.prototype.lowType = false;
BlockType.prototype.surface = 0;

BlockType.prototype.init = function(data){
	this.id = data.id;
	this.name = data.n;
	this.passable = data.p;
	this.solid = data.s;

	this.lowType = data.lowType;
	this.surface = data.surface;
	this.img = data.img;
	this.icon = data.icon;
	if(globals.config.imgById[data.img]){
		this.image = "url("+globals.config.imgById[data.img].url+")";
	} else {
		ERROR("config.imgById["+data.img+"] not found");
	}
}

export { BlockType };
