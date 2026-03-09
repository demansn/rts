

export var getEl = function(id){
	return document.getElementById(id);
};
export function getEventTargetId(event){
	var e = event || window.event;
	var targ;
	if (e.target) {
		targ = e.target
	}	else if (e.srcElement) {
		targ = e.srcElement;
	}
	// defeat Safari bug
	if (targ.nodeType == 3) {
		targ = targ.parentNode;
	}
	var tid=targ.id;
	return tid;
}
