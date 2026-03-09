import * as globals from '../../../globals';


export var OfflineConnection = function(proxy){
	this.proxy = proxy;
	this.updateFrom = 0;
}
OfflineConnection.prototype.gameId = 0;
OfflineConnection.prototype.updateFrom = 0;
OfflineConnection.prototype.proxy = null;

OfflineConnection.prototype.connect = function() {
	this.onConnect();
}
OfflineConnection.prototype.send = function(data) {
	this.onStateChange();
}

OfflineConnection.prototype.onConnect = function() {
	this.gameId = 0;
	globals.pc.stepDuration = 25;
	this.proxy.callDelay = 100;
	this.proxy.requestsPerSecond = 10;
	this.proxy.onConnected();
	globals.pc.run();
}
OfflineConnection.prototype.onStateChange = function() {
	this.proxy.receive("{ct:" + globals.pc.step + ",et:" + (globals.pc.step+4) + ",f:" + 0 + "}");
}
