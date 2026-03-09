import * as globals from '../../globals';
import { extendClass } from '../../utils/AdditionalFunctions';
import { Surface, SPAIS } from './Surface';
import { Rectangle } from '../../utils/Rectangle';
import { Resource } from './Resource';
import { LevelMap } from './LevelMap';
import { WARNING, ERROR } from '../../utils/DebugInfo';

export function LevelMapBlock(x, y, type){
	//type = new BlockType(data);
	this.x = x;
	this.y = y;
	this.id = x+","+y;
	this.blockType = type;
	this.isPassable = type.passable;
	this.isSolid = type.solid;

	this.rect = new Rectangle(x*LevelMap.blockSize,	y*LevelMap.blockSize, LevelMap.blockSize, LevelMap.blockSize);
	this.list = {};
	this.initSurface(type);
	this.init();


	this.resource = type.surface == SPAIS ? new Resource(this) : null;
	var w = globals.map.width;
	var h = globals.map.height;
	if(w < x){
		globals.map.width = x;
	}
	if(h < y){
		globals.map.height = y;
	}
	this.neighbors = [];
	this.remoteNeighbors = [];

}

/**
 * A property that holds spice.
 */
LevelMapBlock.prototype.resource = null;


/**
 *Id block.
 */
LevelMapBlock.prototype.id = null;
/**
 *Configuration of the block type.
 */
LevelMapBlock.prototype.blockType = null;
/**
 *The coordinates of the block on the x axis.
 */
LevelMapBlock.prototype.x = 0;
/**
 *The coordinates of the block on the x axis.
 */
LevelMapBlock.prototype.y = 0;
/**
 *An array of active objects on the same block maps.
 */
LevelMapBlock.prototype.list = [];
/**
 *isPassable - passableness the block property.
 */
LevelMapBlock.prototype.isPassable = true;
/**
 *isSolid - solid or no solid block
 */
LevelMapBlock.prototype.isSolid = true;
/**
 *The div block.
 */
LevelMapBlock.prototype.div = null;
/**
 *Count of active elements on the block.
 */
LevelMapBlock.prototype.numChildren = 0;
/**
 *An array of neighboring blocks of a block map.
 */
LevelMapBlock.prototype.neighbors = [];
/**
 * array of arrays by dist (elem 0 - array with itself, 1 - neighbors, 2 and more - remote neighbors)
 */
LevelMapBlock.prototype.remoteNeighbors = [];
/**
 *This method adds an array of "neighbors" all the neighboring blocks of the current block
 */
LevelMapBlock.prototype.initNeighbors = function(){
	var hasLeft = this.x > 0;
	var hasTop = this.y > 0;
	var hasRight = this.x < globals.map.width - 1;
	var hasBottom = this.y < globals.map.height - 1;

	// up/down/left/right
	// 0, -1
	if(hasTop){
		this.neighbors.push(globals.map.getBlock(this.x, this.y-1));
	}
	// 0, 1
	if(hasBottom){
		this.neighbors.push(globals.map.getBlock(this.x, this.y+1));
	}
	// -1, 0
	if(hasLeft){
		this.neighbors.push(globals.map.getBlock(this.x-1, this.y));
	}
	// 1, 0
	if(hasRight){
		this.neighbors.push(globals.map.getBlock(this.x+1, this.y));
	}
	// by diagonal
	// -1, -1
	if(hasLeft && hasTop){
		this.neighbors.push(globals.map.getBlock(this.x-1, this.y-1));
	}
	// 1, 1
	if(hasRight && hasBottom){
		this.neighbors.push(globals.map.getBlock(this.x+1, this.y+1));
	}
	// 1, -1
	if(hasRight && hasTop){
		this.neighbors.push(globals.map.getBlock(this.x+1, this.y-1));
	}
	// -1, 1
	if(hasLeft && hasBottom){
		this.neighbors.push(globals.map.getBlock(this.x-1, this.y+1));
	}

	//----------------------
	/*if(hasTop){
		if(hasLeft){
			this.neighbors.push(globals.map.getBlock(this.x-1, this.y-1));
		}
		this.neighbors.push(globals.map.getBlock(this.x, this.y-1));
		if(hasRight){
			this.neighbors.push(globals.map.getBlock(this.x+1, this.y-1));
		}
	}
	if(hasRight){
		this.neighbors.push(globals.map.getBlock(this.x+1, this.y));
		if(hasBottom){
			this.neighbors.push(globals.map.getBlock(this.x+1, this.y+1));
		}
	}
	if(hasBottom){
		this.neighbors.push(globals.map.getBlock(this.x, this.y+1));
		if(hasLeft){
			this.neighbors.push(globals.map.getBlock(this.x-1, this.y+1));
		}
	}
	if(hasLeft){
		this.neighbors.push(globals.map.getBlock(this.x-1, this.y));
	}*/

	// remote
	this.remoteNeighbors.push([this]);
	this.remoteNeighbors.push(this.neighbors);
}
/**
 *This method adds an array of "list" the active object
 *@param ao - the active object.
 */
LevelMapBlock.prototype.addObject = function(ao){
	if(this.list[ao.ID]){
		if(globals.isLoggerEnabled){
			WARNING("LevelMapBlock.addObject("+ao.ID+") - already present");
		}
	} else {
		this.list[ao.ID] = ao;
		this.numChildren++;
		if(globals.isDebugView){
			this.div.innerHTML = "<br><center><b>"+this.numChildren+"<b><center>";
		}
		if(this.numChildren > 1){
			var str = "";
			for(var id in this.list){
				str += id+";<br>";
			}
			ERROR("collision at ("+this.x+","+this.y+"), objects("+this.numChildren+"): "+str);
		}
	}
}
/**
 *Removing an active object from an array of "list".
 *@param ao - deletes the active object.
 */
LevelMapBlock.prototype.removeObject = function(ao){
	if(this.list[ao.ID]){
		if(delete this.list[ao.ID]){
			this.numChildren--;
			if(globals.isDebugView){
				this.div.innerHTML = "<br><center><b>"+this.numChildren+"<b><center>";
			}
		}
	} else {
		if(globals.isLoggerEnabled){
			WARNING("LevelMapBlock.removeObject("+ao.ID+") - not present");
		}
	}
}

/**
 *Check is there object with objID.
 */
LevelMapBlock.prototype.contains = function(objID){
	return this.list[objID];
}
/**
 *Check is there only one object with objID.
 */
LevelMapBlock.prototype.containsOnly = function(objID){
	return this.numChildren == 1 && this.contains(objID);
}
/**
 *This method checks the block of is empty.
 *@return true - is empty
 */
LevelMapBlock.prototype.isEmpty = function(){
	return this.numChildren == 0;
}
/**
 * This method checks the block of for no empty.
 * @return true - is not empty
 */
LevelMapBlock.prototype.isNotEmpty = function(){
	return this.numChildren != 0;
}
/**
 * This method replaces the block type.
 * @param type - a new type of block.
 */
LevelMapBlock.prototype.replacementBlock = function (type) {
	if(this.surface != type.surface) {
		this.blockType = type;
		this.isPassable = type.passable;
		this.isSolid = type.solid;

		this.div.removeChild(this.image);
		this.replacementSurface(type);
		this.div.appendChild(this.image);
	}
}
/**
* Initialization the block.
*/
LevelMapBlock.prototype.init = function(){
	this.div = document.createElement("div");
	this.div.id = "mapBlock"+this.id;
	this.div.style.color = "#00FF00";
	this.div.style.left = this.x*LevelMap.blockSize+"px";
	this.div.style.width = LevelMap.blockSize+"px";
	this.div.style.height = LevelMap.blockSize+"px";
	this.div.style.top = this.y*LevelMap.blockSize+"px";
	this.div.style.position = "absolute";
	this.div.style.overflow = "hidden";

	if(globals.isDebugView){
		this.div.innerHTML = "<div height='100%'></div><div height='100%' width='100%'><center><b>"+this.numChildren+"<b><center></div><div height='100%'></div>";
	}
	this.div.appendChild(this.image);
	globals.mapBlocksLayerDiv.appendChild(this.div);
}
extendClass(Surface,LevelMapBlock);
