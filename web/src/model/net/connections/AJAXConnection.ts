import * as globals from '../../../globals';
import { getClosureInstanceFunc } from '../../gameobjects/ActiveObject';


export var AJAXConnection = function(proxy){
	this.proxy = proxy;
	/* Создание нового объекта XMLHttpRequest для общения с Web-сервером */
	try {
		this.request = new XMLHttpRequest();
	} catch (trymicrosoft) {
		try {
			this.request = new ActiveXObject("Msxml2.XMLHTTP");
		} catch (othermicrosoft) {
			try {
				this.request = new ActiveXObject("Microsoft.XMLHTTP");
			} catch (failed) {
				this.request = false;
			}
		}
	}

	if (!this.request)
		alert("Error initializing XMLHttpRequest!");

	this.updateFrom = 0;
}
AJAXConnection.prototype.gameId = 0;
AJAXConnection.prototype.updateFrom = 0;
AJAXConnection.prototype.request = false;
AJAXConnection.prototype.proxy = null;
//updateCmdHeader
AJAXConnection.prototype.h = null;

AJAXConnection.prototype.connect = function() {
	//initGame used here, just "i"
	var url = "/RTStr/cmd?a=i&g=" + this.gameId;
	this.request.open("POST", url, true);
	this.request.onreadystatechange = getClosureInstanceFunc(this, this.onConnect);
	this.request.send(null);
}
AJAXConnection.prototype.send = function(data) {
	//updateCmd used here, just "u"
	var r = this.request;
	var url = this.h + escape(data) + "&f=" + this.updateFrom;
	r.open("POST", url, true);
	//this.request.onreadystatechange = getClosureInstanceFunc(this, this.onStateChange);
	r.send(null);
}

AJAXConnection.prototype.onConnect = function() {
	if (this.request.readyState == 4) {
		if (this.request.status == 200) {
			var response = this.request.responseText;
			var ro = eval("var tempObj = "+response+";tempObj");
			this.gameId = ro.g;
			globals.pc.stepDuration = parseInt(ro.sd);
			this.proxy.callDelay = parseInt(ro.cd);
			this.proxy.requestsPerSecond = parseInt(ro.rps);
			this.proxy.ticksToWait = parseInt(ro.w);
			this.request.onreadystatechange = getClosureInstanceFunc(this, this.firstCallOnStateChange);
			this.h = "/RTStr/cmd?a=u&g=" + this.gameId + "&d=";
			this.proxy.onConnected();
		} else
			alert("connecting.. status is " + this.request.status);
	}
}
AJAXConnection.prototype.firstCallOnStateChange = function() {
	var r = this.request;
	if (r.readyState == 4) {
		if (r.status == 200) {
			var response = r.responseText;
			this.request.onreadystatechange = getClosureInstanceFunc(this, this.onStateChange);
			this.proxy.firstReceive(response);
		} else
			alert("status is " + r.status);
	}
}
AJAXConnection.prototype.onStateChange = function() {
	var r = this.request;
	if (r.readyState == 4) {
		if (r.status == 200) {
			var response = r.responseText;
			this.proxy.receive(response);
		} else
			alert("status is " + r.status);
	}
}
