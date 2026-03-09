import * as globals from '../../globals';
import { UNIT_ACTION, BUILDING_ACTION, TARGET_COORDS, TARGET_UNIT, TARGET_BUILDING } from '../../model/net/commands/NetworkCommands';
import { DELIM_CMD_ARGS, DELIM_LIST_ELEMENTS, DELIM_RANGE } from '../../model/net/ServerProxy';
import { DEBUG, ERROR, log, Logger, setInfo } from '../../utils/DebugInfo';
import { getEl } from '../../view/UIController';

var objAmount = 2;


/*
 * events handling
 */
// key states for WASD
var isUpPressed = false;
var isDownPressed = false;
var isLeftPressed = false;
var isRightPressed = false;
// charCodes
var uCC = "W".charCodeAt(0);
var dCC = "S".charCodeAt(0);
var lCC = "A".charCodeAt(0);
var rCC = "D".charCodeAt(0);

const KEYS = {
	M: 'M'.charCodeAt(0)
}


// constants for event listeners
var KEY_DOWN = ["onkeydown", "keydown"];
var KEY_UP = ["onkeyup", "keyup"];
var MOUSE_DOWN = ["onmousedown", "mousedown"];
var MOUSE_MOVE = ["onmousemove", "mousemove"];
var MOUSE_UP = ["onmouseup", "mouseup"];
var MOUSE_OUT = ["onmouseout","mouseout"];
var MOUSE_OVER = ["onmouseover","mouseover"];
var ieListenerFunc = null;
var isIE = (/MSIE (\d+\.\d+);/.test(navigator.userAgent));
try {
	if(isIE && window.opera){
		isIE = false;
	}
} catch(err) {
	ERROR(err);
}

var isAttachEventUsed = false;

if(document && document.body){
	ieListenerFunc = document["attachEvent"] || document.body["attachEvent"];
	isAttachEventUsed = (ieListenerFunc != undefined);
} else {
	alert("can't init listener func, page not loaded yet");
}

function isMouseLeftButton(e){
	return isIE ? e.button == 1 : e.button == 0;
}

function addListener(type, handler, domObject){
	if(!domObject){
		domObject = isAttachEventUsed ? document : window;
	}

	if(isAttachEventUsed){
		domObject.attachEvent(type[0], handler);
	} else {
		domObject.addEventListener(type[1], handler, true);
	}
}
function removeListener(type, handler, domObject){
	if(!domObject){
		domObject = isAttachEventUsed ? document : window;
	}

	if(isAttachEventUsed){
		domObject.detachEvent(type[0], handler);
	} else {
		domObject.removeEventListener(type[1], handler, true);
	}
}

function isLeftButton(e) {
	return isIE ? e.button == 1 : e.button < 1;
}
function isRightButton(e) {
	return isIE ? e.button == 2 : e.button == 1;
}
function onKeyDown(e) {
	var key = e.keyCode || e.charCode;
	//log(key);
	// key ustates
	if(key == uCC){
		isUpPressed = true;
	} else if(key == dCC){
		isDownPressed = true;
	} else if(key == lCC){
		isLeftPressed = true;
	} else if(key == rCC){
		isRightPressed = true;
	}
// end of key states
}
function onKeyUp(e) {
	var key = e.keyCode || e.charCode;
	//log(key);
	// key ustates
	if(key == uCC){
		isUpPressed = false;
	} else if(key == dCC){
		isDownPressed = false;
	} else if(key == lCC){
		isLeftPressed = false;
	} else if(key == rCC){
		isRightPressed = false;
	}
	// end of key states
	if(key === 32){
		globals.pc.toggle();
	} else if(key === 89){
		if(e.ctrlKey){
			globals.setIsTraceEnabled(!globals.isTraceEnabled);
			getEl("MenuView").style.visibility = "visible";
			if(globals.isTraceEnabled){
				getEl("MenuView").style.visibility = "hidden";
				if(!globals.logger){
					globals.setIsLoggerEnabled(true);
					globals.setLogger(new Logger());
					setInfo("Objects amount: "+objAmount.toString());
				}
			}
			if(globals.logger){
				globals.logger.setEnabled(globals.isLoggerEnabled);
			}
		} else {
			globals.setIsLoggerEnabled(!globals.isLoggerEnabled);
			if(globals.isLoggerEnabled && !globals.logger){
				globals.setLogger(new Logger());
				setInfo("Objects amount: "+objAmount.toString());
			}
			globals.logger.setEnabled(globals.isLoggerEnabled);
		}
	} else if (key === KEYS.M) {
		if (e.ctrlKey) {
			globals.map.isBlocksUnderMap = !globals.map.isBlocksUnderMap;
			if(globals.map.isBlocksUnderMap){
				globals.levelViewDiv.insertBefore(globals.mapBlocksLayerDiv, globals.mapLayerDiv);
			} else{
				globals.levelViewDiv.appendChild(globals.mapBlocksLayerDiv);
			}
		} else {
			if(globals.mapBlocksLayerDiv.style.visibility == "hidden"){
				globals.mapBlocksLayerDiv.style.visibility = "visible";
			} else {
				globals.mapBlocksLayerDiv.style.visibility = "hidden";
				if(globals.isDebugView){
					var mbs = globals.map.blocks;
					for(var bId in globals.map.blocks){
						mbs[bId].div.style.backgroundColor = "";
					}
				}
			}
		}
	} else if(e.ctrlKey && e.keyCode === 65){
		for (var id in globals.pc.objById) {
			var ao = globals.pc.objById[id];
			if(globals.pc.isUnit(ao) && ao.onMouseUp){
				ao.onMouseUp.call(ao, e);
			}
		}
	} else if(e.ctrlKey && e.keyCode == "C".charCodeAt(0)){
		globals.logger.logDiv.innerHTML = "";
	} else if(e.ctrlKey && e.keyCode == "R".charCodeAt(0)){
		globals.setIsDebugView(!globals.isDebugView);
	}
	if(e.preventDefault){
		e.preventDefault();
	} else {
		e.returnValue = false;
	}
	return false;
}
var onMouseUpCallbacksAmount = 0;
var onMouseUpWaitingForTarget = [];
var startDragPoint = {};
function onMouseDown(e) {
	if(isLeftButton(e)){
		startDragPoint = {
			x:parseInt(e.clientX || e.pageX),
			y:parseInt(e.clientY || e.pageY)
		};
		addListener(MOUSE_MOVE, onMouseMove);
		addListener(MOUSE_UP, onMouseDragUp);
	}
}
function onMouseMove(e) {
	var lx = parseInt(e.clientX || e.pageX);
	var ly = parseInt(e.clientY || e.pageY);
	globals.map.viewX += lx - startDragPoint.x;
	globals.map.viewY += ly - startDragPoint.y;
	startDragPoint.x = lx;
	startDragPoint.y = ly;
}
function onMouseDragUp(e) {
	var lx = parseInt(e.clientX || e.pageX);
	var ly = parseInt(e.clientY || e.pageY);
	globals.map.viewX += lx - startDragPoint.x;
	globals.map.viewY += ly - startDragPoint.y;
	startDragPoint.x = lx;
	startDragPoint.y = ly;
	removeListener(MOUSE_MOVE, onMouseMove);
	removeListener(MOUSE_UP, onMouseDragUp);
}
function onMouseUp(e) {
	if(isLeftButton(e)){
		var target = e.target || e.originalTarget || e.srcElement;
		//if(target != levelViewDiv && target != mapLayerDiv){
		if(target){
			if(!globals.pc.objById[target.id]){
				var p1 = target;
				while(p1){
					p1 = p1.parentNode;
					if(p1){
						var obj = globals.pc.objById[p1.id];
						if(obj && (globals.pc.isUnit(obj) || globals.pc.isBuiding(obj))){
							target = p1;
							break;
						}
					}
				}
			}
			var o = globals.pc.objById[target.id];
			if (globals.pc.isUnit(o)) {
				//log("click on "+target.id);
				if(onMouseUpWaitingForTarget.length !== 0 && !e.ctrlKey){
					sendTargetObjectCmd(o);
				} else if(o.onMouseUp){
					o.onMouseUp.call(o, e);
				}
			} else if (globals.pc.isBuiding(o)) {
				//log("click on "+target.id);
				if(onMouseUpWaitingForTarget.length != 0 && !e.ctrlKey){
					sendTargetObjectCmd(o);
				} else if(o.onMouseUp){
					o.onMouseUp.call(o, e);
				}
			} else if(target == globals.mapLayerDiv && onMouseUpWaitingForTarget.length != 0){
				var lx = parseInt(e.clientX || e.pageX) - globals.map.viewX;
				var ly = parseInt(e.clientY || e.pageY) - globals.map.viewY;
				//log("x,y:"+lx+", "+ly);
				var b = globals.map.getBlockByPosition(lx, ly);
				lx = b.rect.center.x;
				ly = b.rect.center.y;
				if (globals.isLoggerEnabled) {
					log("after mapping - x,y:"+lx+", "+ly);
				}
				sendTargetCoordsCmd(lx, ly);
			}
		}
	} else {
		cancelTargetSelectionOnScene();
	}
}
function cancelTargetSelectionOnScene(){
	while(onMouseUpWaitingForTarget.length > 0) {
		var ao = onMouseUpWaitingForTarget.pop();
		if (globals.isLoggerEnabled) {
			log("cancelTargetSelectionOnScene() ao: "+ao);
		}
		if (ao.cancelTargetSelection) {
			ao.cancelTargetSelection.call(ao);
		}
	}
}


var funcsByCmdName = {};
funcsByCmdName[BUILDING_ACTION] = null;
funcsByCmdName[UNIT_ACTION] = function(a){
	return function(){
		if (a[3].substr(0,1) == TARGET_COORDS){
			applyTargetCoordsCmd(a);
		} else {
			applyTargetObjectCmd(a);
		}
	}
};
function applyCommands(cmds){
	var cmdArgs, func;
	while(cmds.length > 0){
		cmdArgs = cmds.pop().split(DELIM_CMD_ARGS);
		func = funcsByCmdName[cmdArgs[1]];
		globals.pc.doAtStep(parseInt(cmdArgs[0]), func(cmdArgs), true);
	}
}
function applyTargetCoordsCmd(cmdArgs){
	var x, y, aos;
	aos = getIdListFromRange(cmdArgs[2]);
	x = cmdArgs[3].substr(1).split("z");
	y = parseInt(x[1], 35);
	x = parseInt(x[0], 35);

	while(aos.length > 0) {
		var ao = globals.pc.objById[aos.pop()];
		if (globals.isLoggerEnabled) {
			log("applyTargetCoords() ao: "+ao+", x: "+x+", y: "+y);
		}
		if(ao && ao.setTargetCoords){
			ao.setTargetCoords.call(ao, x, y);
		}
	}
}
function applyTargetObjectCmd(cmdArgs){
	var aos, target;
	aos = getIdListFromRange(cmdArgs[2]);
	target = globals.pc.objById[cmdArgs[3].substr(1)];
	while(aos.length > 0) {
		var ao = globals.pc.objById[aos.pop()];

		if (globals.isLoggerEnabled) {
			log("applyTargetObject() ao: "+ao+", target: "+target);
		}

		if(ao && ao.setTargetObject){
			ao.setTargetObject.call(ao, target);
		}
	}
}

// simple numeric sort 1 to 10 for array without equals values
function sortByAoId(a, b){
	return a.ID > b.ID ? 1 : -1;
}

function generateOptimizedIdList(aoList, validationFunc){
	var list = "";
	var lastID, lastIdInt = -10; // no second(-9) ID after this
	var currentIdInt;
	var processingRange = false;
	var rangeSize = 1;
	var ao;
	aoList.sort(sortByAoId);

	while(aoList.length > 0) {
		ao = aoList.shift();
		if(validationFunc(ao)){
			currentIdInt = parseInt(ao.ID, 36);
			if(currentIdInt - lastIdInt == 1){
				processingRange = true;
				lastID = ao.ID;
				rangeSize++;
			} else {
				if(processingRange){
					list = list + DELIM_RANGE + (rangeSize == 2 ? "" : lastID) + DELIM_LIST_ELEMENTS + ao.ID;
					processingRange = false;
					rangeSize = 1;
				} else {
					list = list + DELIM_LIST_ELEMENTS + ao.ID;
				}
			}
			lastIdInt = currentIdInt;
		}
	}
	if(processingRange){
		list = list + DELIM_RANGE + (rangeSize == 2 ? "" : lastID);
		processingRange = false;
	}
	list = list.substr(1);
	return list;
}
function getIdListFromRange(rangeStr){
	var firstId, lastId;
	var idList = [];
	var ranges = rangeStr.split(DELIM_LIST_ELEMENTS);
	var element;
	for(var i = 0; i < ranges.length; i++){
		element = ranges[i];
		if(element.indexOf(DELIM_RANGE) == -1){
			idList.push(element.toString(36));
		} else {
			var parsedRange = element.split(DELIM_RANGE);
			firstId = parseInt(parsedRange[0], 36);
			lastId = parsedRange[1] === "" ? firstId + 1 : parseInt(parsedRange[1], 36);
			for(var k = firstId; k <= lastId; k++){
				idList.push(k.toString(36));
			}
		}
	}
	return idList;
}

function sendTargetCoordsCmd(x, y){
	var list = generateOptimizedIdList(onMouseUpWaitingForTarget, function(ao){
		return ao && ao.setTargetCoords
	});
	var cmd = (globals.pc.step - globals.server.lastCallStep) + DELIM_CMD_ARGS + "u" + DELIM_CMD_ARGS + list + DELIM_CMD_ARGS + "m" + x.toString(35) + "z" + y.toString(35);
	globals.server.addCommand(cmd);
}
function sendTargetObjectCmd(target){
	var list = generateOptimizedIdList(onMouseUpWaitingForTarget, function(ao){
		return ao && ao.setTargetObject
	});
	var cmd = (globals.pc.step - globals.server.lastCallStep) + DELIM_CMD_ARGS + "u" + DELIM_CMD_ARGS + list + DELIM_CMD_ARGS + (globals.pc.isUnit(target) ? "u" : "b") + target.ID;
	globals.server.addCommand(cmd);
}
function initListeners(){
	if(document && document.body){
		addListener(KEY_DOWN, onKeyDown);
		addListener(KEY_UP, onKeyUp);
		addListener(MOUSE_UP, onMouseUp, globals.levelViewDiv);
		addListener(MOUSE_DOWN, onMouseDown, globals.mapLayerDiv);
		DEBUG("initListeners end");
	} else {
		if(globals.isDebugView){
			alert("page not loaded yet");
		}
		setTimeout(initListeners, 250);
	}
}

export {
	addListener,
	removeListener,
	isLeftButton,
	isRightButton,
	initListeners,
	onMouseUpWaitingForTarget,
	cancelTargetSelectionOnScene,
	sendTargetCoordsCmd,
	sendTargetObjectCmd,
	applyCommands,
	getIdListFromRange,
	generateOptimizedIdList,
	isUpPressed,
	isDownPressed,
	isLeftPressed,
	isRightPressed,
	MOUSE_DOWN,
	MOUSE_UP,
	MOUSE_MOVE,
	MOUSE_OUT,
	MOUSE_OVER,
	KEY_DOWN,
	KEY_UP,
	onKeyDown,
	onKeyUp,
	onMouseDown,
	onMouseUp
};
