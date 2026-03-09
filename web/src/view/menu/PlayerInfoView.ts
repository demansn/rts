import { getEl } from '../UIController';
import { ViewInformation } from './ViewInformation';

var PlayerInfoView  = function() {
	this.init();
}
PlayerInfoView.prototype.infoDiv = null;
PlayerInfoView.prototype.energy = null;
PlayerInfoView.prototype.resource = null;
PlayerInfoView.prototype.infoDiv = null;
PlayerInfoView.prototype.getInfoView = function (title){
	return new ViewInformation(title);
}
PlayerInfoView.prototype.init = function (){
	this.infoDiv  = getEl("information");
	this.energy = this.getInfoView("Energy");
	this.resource = this.getInfoView("Resourse");
	this.infoDiv.appendChild(this.energy.div);
	this.infoDiv.appendChild(this.resource.div);
}

export { PlayerInfoView };
