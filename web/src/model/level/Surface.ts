import * as globals from '../../globals';
import { Resource } from './Resource';

export var SPAIS = 1;
export var SAND = 2;
export var GROUND = 3;
export var MOUNTAIN = 4;

export class Surface {

}
/**
 * Bitmask sides.
 */
Surface.prototype.imegeMaskBitSides = {
	"0000":{
		left:0,
		top:0
	},
	"0001":{
		left:-50,
		top:0
	},
	"0010":{
		left:-100,
		top:0
	},
	"0011":{
		left:-150,
		top:-0
	},
	"0100":{
		left:-200,
		top:0
	},
	"0101":{
		left:-250,
		top:0
	},
	"0110":{
		left:-300,
		top:0
	},
	"0111":{
		left:-350,
		top:0
	},
	"1000":{
		left:-400,
		top:0
	},

	"1001":{
		left:-450,
		top:0
	},
	"1010":{
		left:-500,
		top:0
	},
	"1011":{
		left:-550,
		top:0
	},
	"1100":{
		left:-600,
		top:0
	},
	"1101":{
		left:-650,
		top:0
	},
	"1110":{
		left:-700,
		top:0
	},
	"1111":{
		left:-750,
		top:0
	}
}
/**
 * Bitmask vertices.
 */
Surface.prototype.imageMaskBitVertices = {
	"0000":{
		left:0,
		top:-50
	},
	"0001":{
		left:-50,
		top:-50
	},
	"0010":{
		left:-100,
		top:-50
	},
	"0011":{
		left:-150,
		top:-50
	},
	"0100":{
		left:-200,
		top:-50
	},
	"0101":{
		left:-250,
		top:-50
	},
	"0110":{
		left:-300,
		top:-50
	},
	"0111":{
		left:-350,
		top:-50
	},
	"1000":{
		left:-400,
		top:-50
	},

	"1001":{
		left:-450,
		top:-50
	},
	"1010":{
		left:-500,
		top:-50
	},
	"1011":{
		left:-550,
		top:-50
	},
	"1100":{
		left:-600,
		top:-50
	},
	"1101":{
		left:-650,
		top:-50
	},
	"1110":{
		left:-700,
		top:-50
	},
	"1111":{
		left:-750,
		top:-50
	}
}
/**
 *The imege block.
 */
Surface.prototype.image = null;
/**
 * The ID surface.
 */
Surface.prototype.surface = 0;
/**
 * Bit mask surface.
 */
Surface.prototype.bitMask = [];
/**
 * The younger type of surface.
 */
Surface.prototype.lowType = false;
/**
 * This method sets a bit in line with the neighbor.
 *@param nb - neighbor.
 *@param gB - bit number of neighbor.
 *@param sB - bit number of the current block.
 **/
Surface.prototype.setBitBasedNeighbor = function (nb,gB,sB) {
	/**
	 * bit is set.
	 */
	var bit;
	if(nb){
		if(this.surface == nb.surface){
			// у соседа поверхность такогоже типа как и у текущего блока
			bit = nb.getBitMask(gB);
		}
		if(this.surface > nb.surface){
			//у соседа поверхность младшего типа чем у текущего блока
			bit = 0;
		}
		if(this.surface < nb.surface){
			//у соседа поверхность старшего типа чем у текущего блока
			bit = 1;
		}
	} else {
		// соседнего блока нет
		bit = 1;
	}
	this.setBitMask(sB,bit);
}
/**
 * This method sets the bit mask in accordance with its neighbors.
 */
Surface.prototype.setBitsBasedNeighbors = function () {

	var hasLeft = this.x > 0;
	var hasTop = this.y > 0;
	var hasRight = this.x < globals.map.width - 1;
	var hasBottom = this.y < globals.map.height - 1;
	var neighbors = [];

	if(hasTop){
		neighbors.push(globals.map.getBlock(this.x, this.y-1));
	} else {
		neighbors.push(false);
	}

	if(hasBottom){
		neighbors.push(globals.map.getBlock(this.x, this.y+1));
	} else {
		neighbors.push(false);
	}

	if(hasLeft){
		neighbors.push(globals.map.getBlock(this.x-1, this.y));
	} else {
		neighbors.push(false);
	}

	if(hasRight){
		neighbors.push(globals.map.getBlock(this.x+1, this.y));
	} else {
		neighbors.push(false);
	}

	if(hasLeft && hasTop){
		neighbors.push(globals.map.getBlock(this.x-1, this.y-1));
	} else {
		neighbors.push(false);
	}

	if(hasRight && hasBottom){
		neighbors.push(globals.map.getBlock(this.x+1, this.y+1));
	} else {
		neighbors.push(false);
	}

	if(hasRight && hasTop){
		neighbors.push(globals.map.getBlock(this.x+1, this.y-1));
	} else {
		neighbors.push(false);
	}

	if(hasLeft && hasBottom){
		neighbors.push(globals.map.getBlock(this.x-1, this.y+1));
	} else {
		neighbors.push(false);
	}

	//neighbors
	//4 0 6
	//2 * 3
	//7 1 5

	// битовая маска 7,6,5,4,3,2,1,0
	// 7,6,5,4 - старший байт
	// 3,2,1,0 - младший байт
	for(var i = 0; i < neighbors.length; i++){
		switch (i) {
			case 0:
				//set bit bitMask[7] = neighbors[0].bitMask[6]
				this.setBitBasedNeighbor(neighbors[i], 6, 7)
				break;
			case 1:
				this.setBitBasedNeighbor(neighbors[i], 7, 6)
				break;
			case 2:
				this.setBitBasedNeighbor(neighbors[i], 4, 5)
				break;
			case 3:
				this.setBitBasedNeighbor(neighbors[i], 5, 4)
				break;
			case 4:
				this.setBitBasedNeighbor(neighbors[i], 2, 3)
				break;
			case 5:
				this.setBitBasedNeighbor(neighbors[i], 3, 2)
				break;
			case 6:
				this.setBitBasedNeighbor(neighbors[i], 0, 1)
				break;
			case 7:
				this.setBitBasedNeighbor(neighbors[i], 1, 0)
				break;
		}
	}
}
/**
 * This method sets each bit in the bit mask unit.
 */
Surface.prototype.setBitMaskUnit = function () {
	for(var i = 0; i < this.bitMask.length; i++){
		this.setBitMask(i, 1);
	}
}
/**
 * This method sets a bit in the bitmask.
 * @param n - number of bits in the bitmask.
 * @param bit - bit is set.
 */
Surface.prototype.setBitMask = function (n,bit) {
	this.bitMask[n] = bit;
}
/**
 * This method returns a bit
 * @param n - number of bits in the bitmask.
 * @return bit
 */
Surface.prototype.getBitMask = function (n) {
	return	this.bitMask[n];
}
/**
 * This method sets the bit mask to zero.
 */
Surface.prototype.resetBitMask = function () {
	for(var i = 0; i < this.bitMask.length; i++){
		this.setBitMask(i, 0);
	}
}
/**
 * This method updates the surface of the block.
 */
Surface.prototype.updateImageSurfase = function (){
	/**
	 * bit mask images of the surface
	 */
	var imageMask = this.imegeMaskBitSides;
	var str = "";
	var id = "";
	/**
	 * The younger type of surface.
	 */
	var low;

	for(var i = 0; i < this.bitMask.length; i++){
		if(i <= 3 && this.bitMask[i] == 1){
			imageMask = this.imageMaskBitVertices;
			low = false;
		}
		if(i > 3 && this.bitMask[i] == 1){
			imageMask = this.imegeMaskBitSides;
			low = true;
		}
	}
	for(i = 0; i < this.bitMask.length; i++){
		str += this.bitMask[i].toString();
	}

	id = low ? str.substr(4,8) : str.substr(0,4);

	if(imageMask[id]){
		var st = this.image.style;
		st.left = imageMask[id].left+"px";
		st.top = imageMask[id].top+"px";
	}
}
/**
 * Changing images of the surface
 * @param type - block type
 */
Surface.prototype.replacementSurface = function (type){
	this.surface = type.surface;
	this.resource = type.surface == SPAIS ? new Resource(this) : null;
	this.bitMask = type.lowType ? new Array(0,0,0,0,0,0,0,0) : new Array(1,1,1,1,1,1,1,1);

	var img = new Image();
	img.src = globals.config.imgById[this.blockType.img].url;
	var st = img.style;
	st.width = 800+"px";
	st.height = 100+"px";
	st.position = "absolute";
	this.image = img;
}
/**
 * Initialization of the surface.
 * @param type - block type
 */
Surface.prototype.initSurface = function (type){
	var img = new Image();
	img.src =globals.config.imgById[this.blockType.img].url;
	var st = img.style;
	st.width = 800+"px";
	st.height = 100+"px";
	st.position = "absolute";
	st.left = "-750px";
	st.top = "0px";
	this.image = img;

	this.lowType = type.lowType;
	this.surface = type.surface;
	this.bitMask = type.lowType ? new Array(0,0,0,0,0,0,0,0) : new Array(1,1,1,1,1,1,1,1);
	this.updateImageSurfase();
}
