import * as globals from '../../globals';
import { OfflineConnection } from './connections/OfflineConnection';
import { AJAXConnection } from './connections/AJAXConnection';
import { min, max, abs } from '../../utils/MathUtils';
import { DEBUG, ERROR } from '../../utils/DebugInfo';
import { applyCommands } from '../../activeObjects/userInputController/UserInputController_';


/////////////////////
//////DELIMITERS/////
/////////////////////

export var DELIM_CMD = "_";
export var DELIM_CMD_ARGS = "*";//*
export var DELIM_LIST_ELEMENTS = ".";
export var DELIM_RANGE = "-";

/////////////////////

export var ServerProxy = function(){
	this.commandsToSend = [];
	this.approvedCommands = [];
	this.commandsToApprove = [];
	this.canSend = false;
	// this.connection = new AJAXConnection(this);
	this.connection = new OfflineConnection(this);
}
ServerProxy.prototype.connection = null;
ServerProxy.prototype.canSend = true;
ServerProxy.prototype.commandsToSend = null;
ServerProxy.prototype.commandsToApprove = null;
ServerProxy.prototype.approvedCommands = null;
ServerProxy.prototype.callDelay = 100;
ServerProxy.prototype.requestsPerSecond = 10;
ServerProxy.prototype.lastCallTime = 0;
ServerProxy.prototype.lastCallInterval = 0;
ServerProxy.prototype.lastCallStep = 0;
// step for next call to server
ServerProxy.prototype.nextCallTime = 0;
ServerProxy.prototype.firstCallTime = 0;
ServerProxy.prototype.callsTotal = 0;
ServerProxy.prototype.am = 0;
ServerProxy.prototype.currentServerStep = 0;
ServerProxy.prototype.maxClientStep = -1;
ServerProxy.prototype.lastMaxClientStep = -1;
ServerProxy.prototype.ticksToWait = 0;

ServerProxy.prototype.connect = function(){
	this.connection.connect();
}
ServerProxy.prototype.onConnected = function(){
	// make last call time like it was set 500ms(callDelay) ago
	this.lastCallTime = new Date().getTime() - this.callDelay;
	this.firstCallTime = new Date().getTime();
	this.canSend = true;
	this.onInterval();
globals.pc.step = 0;
}
ServerProxy.prototype.onInterval = function(){
	if(!globals.pc.isSceneFinished){
		var usedDelay = 50;
		if(this.canSend && !globals.pc.isScenePaused){
			var сallTime = new Date().getTime();
			var usedDelay = min(this.callDelay*2 - (сallTime - this.lastCallTime), 500);
			if(usedDelay < 0){
				DEBUG("<b style='color:#55FF00'>ServerProxy.onInterval() usedDelay < 0!! callDelay:"+this.callDelay+", lastCallTime:"+(this.lastCallTime%100000)+", callTime:"+(сallTime%100000)+"</b>");
				usedDelay = max(0, usedDelay);
			}
			DEBUG("ServerProxy.onInterval() usedDelay: "+usedDelay);
			this.send();
			this.callsTotal++;
			this.lastCallTime = сallTime;
			this.lastCallStep = globals.pc.step;
			this.nextCallTime = сallTime + this.callDelay;
		}
	}
}

ServerProxy.prototype.step = function(step){
		if (this.canSend) {
			var currentTime = new Date().getTime();
			var usedDelay = min(this.callDelay * 2 - (currentTime - this.lastCallTime), 500);
			if(usedDelay < 0){
				DEBUG("<b style='color:#55FF00'>ServerProxy.step() usedDelay < 0!! callDelay:"+this.callDelay+", lastCallTime:"+(this.lastCallTime%100000)+", callTime:"+(currentTime%100000)+"</b>");
				usedDelay = max(0, usedDelay);
			}
			DEBUG("ServerProxy.onInterval() usedDelay: "+usedDelay);
			this.send();
			this.callsTotal++;
			this.lastCallTime = currentTime;
			this.lastCallStep = step;
			this.nextCallTime = currentTime + this.callDelay;
		}
}

ServerProxy.prototype.addCommand = function(cmd){
	this.commandsToSend.push(cmd);
}
ServerProxy.prototype.send = function(){
	if(this.canSend){
		this.canSend = false;
		var strToSend = "";
		while(this.commandsToSend.length > 0) {
			var cmd = this.commandsToSend.shift();
			this.commandsToApprove.push(cmd);
			strToSend = strToSend + cmd + DELIM_CMD;
		}
		if(strToSend.length > 0){
			strToSend = strToSend.substr(0, strToSend.length - 1);
		}
		this.connection.send(strToSend);
	} else {
		ERROR("ServerProxy.prototype.send() called when can't send package.")
	}
}
ServerProxy.prototype.firstReceive = function(str){
	this.receive(str);
	globals.pc.run();
}
ServerProxy.prototype.receive = function(str){
	try{
		var jsonObj = eval("var tempObj = "+str+";tempObj");
		this.approvedCommands = jsonObj.d ? jsonObj.d.split(DELIM_CMD) : [];
		this.connection.updateFrom = parseInt(jsonObj.f);
		this.currentServerStep = parseInt(jsonObj.ct);
		this.lastMaxClientStep = this.maxClientStep;
		this.maxClientStep = parseInt(jsonObj.et) - 1;

		var cmd, index, sp1, sp2;
		while(this.commandsToApprove.length > 0) {
			cmd = this.commandsToApprove.shift();
			index = cmd.indexOf(DELIM_CMD_ARGS);
			sp1 = cmd.substring(0, index);
			sp2 = cmd.substring(index);
			cmd = (parseInt(sp1) + parseInt(jsonObj.et)) + sp2;
			this.approvedCommands.push(cmd);
		}
		applyCommands(this.approvedCommands);
		this.am++;
		if(this.am > 2 && abs(this.currentServerStep - globals.pc.step) > this.ticksToWait){
			this.am = 0;
			var diff = this.currentServerStep - globals.pc.step;
			globals.pc.extraSteps = diff;
			DEBUG("ticks diff: " + diff + ", extraSteps: " + globals.pc.extraSteps);
		}
		this.canSend = true;
		this.lastCallInterval = new Date().getTime() - this.lastCallTime;
	} catch(err){
		ERROR(err);
	}
}
