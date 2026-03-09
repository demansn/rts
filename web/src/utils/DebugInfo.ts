import * as globals from '../globals';
import { addListener, MOUSE_DOWN } from '../activeObjects/userInputController/UserInputController_';
import { getEl } from '../view/UIController';
import { max, min } from './MathUtils';


/*
 * Здесь инициализирцются обьекты для вывода тестовой информации
 *
 */
export var errorsTotal = 0;
export var warningsTotal = 0;
export var debugsTotal = 0;
export var startTime = new Date().getTime();
export var logArray = [];
export var logDisplayPos = 0;
export var logRowsPerPage = 200;


export function showPicksInfo(){
	globals.logInfoPicksDiv.innerHTML = "<b style='color:#FF0000'>"+errorsTotal+"</b><br><b style='color:#0000FF'>"+warningsTotal+"</b>";
}
export function Logger(){
	this.init();
}

Logger.prototype.fpsDiv = "";
Logger.prototype.logDiv = "";
Logger.prototype.infoDiv = "";
Logger.prototype.logDivContainer = "";
Logger.prototype.logListDivContainer = "";
Logger.prototype.setEnabled = function(value){
	if(value){
		if(globals.isTraceEnabled){
			logDisplayPos = max(logArray.length-logRowsPerPage, 0);
			showLogPage();
		}
	}
	this.logDivContainer.style.display = value ? 'block' : 'none';
}

export function showLogPage(){
	var s = "";
	var lastRecord = min(logArray.length, logDisplayPos+logRowsPerPage);
	for (var i = logDisplayPos;i < lastRecord; i++) {
		s = logArray[i]+"<br>"+s;
	}
	globals.logger.logDiv.innerHTML = s;
}
export function showPrevLogPage(){
	logDisplayPos = min(logArray.length-1, logDisplayPos+logRowsPerPage);
	showLogPage();
}
export function showNextLogPage(){
	logDisplayPos = max(0, logDisplayPos-logRowsPerPage);
	showLogPage();
}

Logger.prototype.init = function(){
	var logDivContainer = this.logDivContainer = document.createElement("div");
	logDivContainer.style.width = "100%";
	logDivContainer.style.height = "100%";

	globals.logViewDiv.appendChild(logDivContainer);

	this.fpsDiv = document.createElement("div");
	this.fpsDiv.innerHTML = "FPS:";
	logDivContainer.appendChild(this.fpsDiv);

	this.infoDiv = document.createElement("div");
	this.infoDiv.innerHTML = "Objects:";
	logDivContainer.appendChild(this.infoDiv);
	this.logDiv = document.createElement("div");
	this.logDiv.innerHTML = "";
	this.logListDivContainer = document.createElement("div");
	this.logListDivContainer.style.position = "absolute";
	this.logListDivContainer.style.width = "299px";
	this.logListDivContainer.style.top = "70px";
	this.logListDivContainer.style.bottom = "0px";
	this.logListDivContainer.style.overflow = "auto";
	this.logListDivContainer.appendChild(this.logDiv);
	logDivContainer.appendChild(this.logListDivContainer);

	// add event listeners for log paging buttons ("goto prev/next log page" buttons)
	addListener(MOUSE_DOWN, showPrevLogPage, getEl("prevLogPageBtn"));
	addListener(MOUSE_DOWN, showNextLogPage, getEl("nextLogPageBtn"));
}

// Logger is now created in main.ts after initDomRefs()

export function getTimer(){
	return new Date().getTime() - startTime;
}
export function timeStr(){
	return "["+(getTimer()/1000).toFixed(3)+", "+globals.pc.step+"] ";
}
export function DEBUG(str){
	debugsTotal++;
	showPicksInfo();
	log(str, "#0000FF");
	console.log(str);
}
export function WARNING(str){
	warningsTotal++;
	showPicksInfo();
	log(str, "#FF6A00");
	console.warn(str);
	globals.pc.isScenePaused = true;
}
export function ERROR(str){
	errorsTotal++;
	showPicksInfo();
	log(str, "#FF0000");
	console.error(str);
	globals.pc.isScenePaused = true;
}
export function log(str, color, clear){
	var s;
	if(color){
		s = "<b style='color:"+color+";'>"+timeStr()+str+"</b>";
	} else {
		s = timeStr()+str;
	}
	logArray.push(s);
if(globals.isLoggerEnabled && globals.isTraceEnabled){
		if(clear){
			globals.logger.logDiv.innerHTML = s + "<br>";
		} else {
			globals.logger.logDiv.innerHTML = s + "<br>"+globals.logger.logDiv.innerHTML;
		}
	}
}
export function setInfo(str){
	globals.logger.infoDiv.innerHTML = str;
}
export function setFps(str){
	globals.logger.fpsDiv.innerHTML = "FPS/SPS: "+str;
}
