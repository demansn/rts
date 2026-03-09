import * as globals from '../globals';
import { generateActiveObjectID } from '../model/gameobjects/activeObjectUtils';
import { extendClass } from '../utils/AdditionalFunctions';
import { LevelMap } from '../model/level/LevelMap';


var AnimationController = function(type,ao) {
	this.ID = generateActiveObjectID();
	this.idAnim = type.id;
	this.animFPS = type.animFPS;
	this.duration = type.duration;
	this.repetition = type.repetition;
	this.x = ao.cb ? ao.cb.rect.x : ao.x;
	this.y = ao.cb ? ao.cb.rect.y : ao.y;
	this.height = ao.h;
	this.width = ao.w;
	if(type.reateAParentDiv){
		this.div = ao.div;
	} else {
		this.init();
	}

}
AnimationController.prototype.aoDiv = null;
AnimationController.prototype.repetition = false;
AnimationController.prototype.duration = 0;
AnimationController.prototype.height = 0;
AnimationController.prototype.width = 0;
/**
 *Id animation.
 */
AnimationController.prototype.idAnim = 0;
/**
 * Time of the animation.
 */
AnimationController.prototype.lengthOfTime = 0;
/**
 * The number of frames.
 */
AnimationController.prototype.animFPS = 0;
/**
 * Playback time of one frame.
 */
AnimationController.prototype.timeOneFrame = 0;
/**
 * Current time animation.
 */
AnimationController.prototype.currentTimeAnim = 0;
/**
 * An array of div the pictures.
 */
AnimationController.prototype.animFrames = [];
/**
 * Furrent frame.
 */
AnimationController.prototype.currentFrame = null;
/**
 *Current frame number.
 */
AnimationController.prototype.nCurrentFrame = 0;
AnimationController.prototype.playAnim = false;
/**
 * This method begins playback of the animation.
 *@param nFrame - the frame number.
 */
AnimationController.prototype.play = function(nFrame){
	this.initAnimation();
	this.timeOneFrame = (1000/this.animFPS);
	//this.changeOfFrame(nFrame);
	this.nCurrentFrame = nFrame;
	this.changeOfFrame(nFrame);
	this.playAnim = true;
}
/**
 * This method stops the playback of the animation on the selected frame.
 *@param nFrame - the frame number.
 */
AnimationController.prototype.gotoAndStop = function(nFrame){
	this.changeOfFrame(nFrame);
	this.stop();
}
/**
 * This method changes the displayed frame.
 *@param nFrame - the frame number.
 */
AnimationController.prototype.changeOfFrame = function(nFrame){
	if(this.currentFrame){
		this.div.removeChild(this.currentFrame);
	}
	this.currentFrame = this.animFrames[nFrame];
	this.div.appendChild(this.currentFrame);
}
/**
 * This method returns the current frame div.
 *@return div - current frame div
 */
AnimationController.prototype.getView = function(){
	var frame = this.currentFrame ? document.getElementById(this.currentFrame.id) : null;
	var divFrame = frame ? frame.parentNode : null ;
	return divFrame;
}
/**
 * This method stops the playback of the animation.
 */
AnimationController.prototype.stop = function(){
	this.playAnim = false;
}
/**
 * This method initializes the animation.
 */
AnimationController.prototype.initAnimation = function(){
	var urlImgs = globals.config.animById[this.idAnim].imagesUrl;
	var frames = [];

	for(var id in urlImgs){
		var imgFrame = new Image();
		imgFrame.src = urlImgs[id];
		imgFrame.id = this.idAnim + " " + this.ID + " animation"+id;
		var imgSt = imgFrame.style;
		imgSt.width = this.div.style.height;
		imgSt.height = this.div.style.width;
		imgSt.position = "absolute";
		imgSt.left = "0px";
		imgSt.top = "0px";
		frames.push(imgFrame);
	}
	this.animFrames = frames;
}
AnimationController.prototype.die = function(){
	var t = this;
	if(this.getView()) t.div.parentNode.removeChild(t.div);
	globals.pc.removeActiveObject(t);
}

AnimationController.prototype.step = function(step){

	if(this.playAnim){
		if(this.getView()){
			this.currentTimeAnim += globals.pc.stepDuration;
			if(this.currentTimeAnim > this.timeOneFrame){
				if(this.nCurrentFrame < this.animFrames.length){

					this.changeOfFrame(this.nCurrentFrame);
					this.nCurrentFrame++;
				}
				if(this.duration > 0){
					this.duration--;
					this.nCurrentFrame = 0;
				} else if(this.duration == 0){
					if(this.nCurrentFrame >= this.animFrames.length){
						this.nCurrentFrame = 0;
						if(!this.repetition){
							this.stop();
							this.die();
						}
					}
				} /*else if(this.duration < 0){
				if(this.nCurrentFrame >= this.animFrames.length){
					this.nCurrentFrame = 0;
					this.stop();
					this.die();
				}
			}		*/
				this.currentTimeAnim = 0;
			}
		} else {
			this.stop();
			this.die();
		}
	}
}
AnimationController.prototype.init = function(){
	this.div = document.createElement("div");
	var st = this.div.style;
	st.left = this.x+"px";
	st.top = this.y+"px";
	st.position = "absolute";
	st.width = (LevelMap.blockSize * this.height) + "px";
	st.height = (LevelMap.blockSize * this.width) + "px";

	globals.aosLayerDiv.appendChild(this.div);
}
// extendClass(ActiveObject, AnimationController) is called in main.ts to avoid circular dependency

export { AnimationController };
