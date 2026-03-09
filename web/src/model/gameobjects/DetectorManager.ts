class DetectorManager{}

DetectorManager.prototype.detectableItemsById = {};

/**
 * activeDetector - class that realized IDetector interface, like radar
 */
DetectorManager.prototype.activeDetector = null;

/**
 * adds object to detected items list
 * @param obj - object to add
 */
DetectorManager.prototype.addObject = function (obj){
	if(this.detectableItemsById[obj.ID] == null){
		this.detectableItemsById[obj.ID] = obj;
		if(this.activeDetector != null){
			this.activeDetector.addObj(obj);
		}
	}
}

/**
 * removes object from detected items list
 * @param obj - object to remove
 */
DetectorManager.prototype.removeObject = function(obj){
	var objToRemoveID = obj.ID;
	if(this.detectableItemsById[objToRemoveID] != null){
		if(this.activeDetector != null){
			this.activeDetector.removeObj(objToRemoveID);
		}
		delete this.detectableItemsById[objToRemoveID];
	}
}

/**
 * set active detector for displaying or processing detected objects
 * @param detector - new detector
 */
DetectorManager.prototype.setActiveDetector = function (detector){
	if(this.activeDetector != detector){
		if(this.activeDetector != null){
			this.activeDetector.stop();
		}
		this.activeDetector = detector;
		if(detector != null){
			detector.initObjects(this.detectableItemsById);
		}
	}
}

export { DetectorManager };
