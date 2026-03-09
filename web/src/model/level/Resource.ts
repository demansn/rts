import * as globals from '../../globals';

export var Resource = function(bl){
	this.div = bl.div;
	this.volume = 100;
	this.init();
};

/**
 * An array of pictures.
 */
Resource.prototype.imgs = [];
/**
 * The current image of spice.
 */
Resource.prototype.img = null;
/**
 * The volume of spice in the block.
 */
Resource.prototype.volume = 0;
/**
 * Div block.
 */
Resource.prototype.div = null;

/**
 * This method takes and passes a certain volume of spice.
 * @param volume - the volume of spice that will be taken away and handed over to.
 * @return vol - returned amount of spice.
 */
Resource.prototype.takeResources = function (volume) {
	if(this.volume > 0){
		var  vol = (this.volume < volume) ? this.volume :volume
		this.volume -=vol;
	} else {
		this.volume = 0;
	}
	this.updatedImage();
	return vol;
}

/**
 * This method updates the image according to the volume of spice in the block.
 */
Resource.prototype.updatedImage = function () {
	var val = this.volume > 75 ? "100"
	:	this.volume > 50 ? "75"
	: this.volume > 25 ? "50"
	: this.volume > 0 ? "25"
	: "0";
	if(this.imgs[val]){
		if(this.imgs[val] != this.img){
			this.img = this.imgs[val];
			var st = this.div.lastChild.style.cssText;
			this.div.removeChild(this.div.lastChild);
			this.div.appendChild(this.img);
			this.div.lastChild.style.cssText = st;
		}
	}
}
Resource.prototype.init = function(){
	this.imgs = new Array();
	var img;
	img = new Image();
	img.src =globals.config.imgById[30].url;
	this.imgs["75"] = img;

	img = new Image();
	img.src =globals.config.imgById[31].url;
	this.imgs["50"] = img;

	img = new Image();
	img.src =globals.config.imgById[32].url;
	this.imgs["25"] = img;

	img = new Image();
	img.src =globals.config.imgById[33].url;
	this.imgs["0"] = img;
	}
