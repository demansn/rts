import { getClosureInstanceFunc } from '../gameobjects/ActiveObject';
import { ERROR } from '../../utils/DebugInfo';

/*
 * class describes type of level map block
 */
var ImageType = function(data, onLoadedCallback){
	this.init(data, onLoadedCallback);
}
/**
 *The ID image.
 */
ImageType.prototype.id = -1;
/**
 *The URL image.
 */
ImageType.prototype.url = "";
/**
 *The image.
 */
ImageType.prototype.img = null;
/**
 *Property determines the image is loaded or not.
 */
ImageType.prototype.loaded = false;
/**
 *
 */
ImageType.prototype.onLoadedCallback = null;
/**
 *This method loads the image.
 */
ImageType.prototype.onLoad = function(){
	this.loaded = true;
	if(this.onLoadedCallback){
		this.onLoadedCallback();
	}
}
/**
 *This method aborts the loading of images.
 */
ImageType.prototype.onAbort = function(){
	this.loaded = false;
	ERROR("IMG load abort! id: "+this.id+", url: "+this.url);
}
/**
 *Initialization of the image.
 *@param data  - config
 *@param onLoadedCallback -
 */
ImageType.prototype.init = function(data, onLoadedCallback){
	this.id = data.id;
	this.url = data.url;
	this.loaded = false;
	this.onLoadedCallback = onLoadedCallback;
	this.img = new Image();
	this.img.onload = getClosureInstanceFunc(this, this.onLoad);
	this.img.onabort = getClosureInstanceFunc(this, this.onAbort);
	this.img.src = this.url;
}

export { ImageType };
