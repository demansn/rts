import { extendClass } from '../../utils/AdditionalFunctions';
import { BaseType } from './BaseType';

var AnimationType = function(data){
	this.init(data);
}

AnimationType.prototype.reateAParentDiv = false;
AnimationType.prototype.imagesUrl	= null;
AnimationType.prototype.animFPS	= 0;
AnimationType.prototype.duration = 0;
AnimationType.prototype.repetition = false;
extendClass(BaseType, AnimationType);

export { AnimationType };
