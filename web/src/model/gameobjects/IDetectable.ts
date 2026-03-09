import * as globals from '../../globals';

class IDetectable { }

IDetectable.prototype.enableDetection = function(){
	globals.detectorManager.addObject(this);
}
IDetectable.prototype.disableDetection = function(){
	globals.detectorManager.removeObject(this);
}

export { IDetectable };
