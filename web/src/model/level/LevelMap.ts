import { LevelMapBlock } from './LevelMapBlock';
import { floor, max, min } from '../../utils/MathUtils';
import { ERROR } from '../../utils/DebugInfo';

export function LevelMap(){

}
LevelMap.prototype.blocks = {};

/**
 * use
 * isBlockEmpty(block) or isBlockEmpty(x, y)
 */
LevelMap.prototype.isBlockEmpty = function(){
	var block;
	if(arguments[0] instanceof LevelMapBlock){
		block = arguments[0];
	} else {
		block = this.blocks[arguments[0]+","+arguments[1]];
	}
	return block ? block.numChildren == 0 : true;
}

/**
 * add map block by type and coords
 */
LevelMap.prototype.addBlock = function(x, y, type){
	var b = this.blocks[x+","+y];
	if(!b && x>=0 && y>=0 && x<this.width && y<this.height){
		b = this.blocks[x+","+y] = new LevelMapBlock(x, y, type);
		this.blocksTotal++;
	}
	return b;
}
/**
 * returns map block by block x, y
 */
LevelMap.prototype.getBlock = function(x, y){
	var b = this.blocks[x + "," + y];
	if(!b && x >= 0 && y >= 0 && x < this.width && y < this.height){
		b = this.blocks[x + "," + y] = new LevelMapBlock(x, y);
		this.blocksTotal++;
	}
	return b;
}

/**
 * returns block by absolute x, y
 */
LevelMap.prototype.getBlockByPosition = function(x, y, disableError){
	var bx = floor(x/LevelMap.blockSize);
	var by = floor(y/LevelMap.blockSize);
	if(bx < 0 || by < 0 || bx>=this.width || by>=this.height){
		if(!disableError){
			ERROR("LevelMap.getBlockByPosition("+x+","+y+") error!! bx < 0 || by < 0 || bx>=this.width || by>=this.height");
		}
		return null;
	}
	return this.getBlock(bx, by);
}
/**
 * returns blocks array by absolute x, y and w, h
 */
LevelMap.prototype.getBlocksByPosition = function(rect){
	var tl = {
		x:floor(rect.tl.x/LevelMap.blockSize),
		y:floor(rect.tl.y/LevelMap.blockSize)
	};
	var bd = {
		x:floor(rect.br.x/LevelMap.blockSize),
		y:floor(rect.br.y/LevelMap.blockSize)
	};
	if(bx < 0 || by < 0 || bx >= this.width || by >= this.height){
		ERROR("LevelMap.getBlockByPosition() error!! bx < 0 || by < 0")
		return null;
	}
	var ba = [];
	for (var bx = tl.x; bx <= bd.x; bx++) {
		for (var by = tl.y; by <= bd.y; by++) {
			ba.push(this.getBlock(bx, by));
		}
	}
	return ba;
}
LevelMap.prototype.getBlocksByPosition = function(x,y,r){

	var cb = this.getBlock(x, y);
	var minX = max(0, cb.x - r);
	var maxX = min(this.width - 1, cb.x + r);
	var minY = max(0, cb.y - r);
	var maxY = min(this.height - 1, cb.y + r);
	var dX,dY;
	var ba = [];

	for(dX = minX; dX <= maxX; dX++){
		for(dY = minY; dY <= maxY; dY++){
				ba.push(this.getBlock(dX, dY));
		}
	}

	return ba;
}

LevelMap.prototype.oldW = 0;
LevelMap.prototype.oldH = 0;
LevelMap.prototype.width = 0;
LevelMap.prototype.height = 0;
LevelMap.prototype.moveSpeed = 30;
LevelMap.prototype.viewX = 0;
LevelMap.prototype.viewY = 0;
LevelMap.prototype.oldViewX = 0;
LevelMap.prototype.oldViewY = 0;
LevelMap.prototype.blocksTotal = 0;
LevelMap.prototype.blockSize = 50;
LevelMap.prototype.isBlocksUnderMap = false;
LevelMap.blockSize = 50;
