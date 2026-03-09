// Utility functions extracted from ActiveObject to break circular dependencies

var NEXT_ACTIVEOBJECT_ID = 0;

export function generateActiveObjectID() {
	return (NEXT_ACTIVEOBJECT_ID++).toString(36);
}

export function getClosureInstanceFunc(inst, func){
	return function(){
		func.apply(inst, arguments);
	}
}
