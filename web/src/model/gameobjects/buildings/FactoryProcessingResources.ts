import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { BasicBuilding } from './BasicBuilding';
import { STATE_CONSTRUCTION, STATE_PROCESSING, STATE_REPAIRING, STATE_READY } from '../constants';
import { TypeName } from '../../config/TypeName';
import { round } from '../../../utils/MathUtils';

var FactoryProcessingResources = function(type) {
	this.ID = generateActiveObjectID();
	this.player = globals.player;
	this.itemType = type;
	this.name = type.name;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.enableDetection();
	this.init();
}
/**
 * The current collector of resources
 */
FactoryProcessingResources.prototype.currentCollector = null;
/**
 * Entry into factory.
 */
FactoryProcessingResources.prototype.entry = null;
/**
 * Exit into factory.
 */
FactoryProcessingResources.prototype.exit = null;
/**
 * Collectors turn to unload resources
 */
FactoryProcessingResources.prototype.turn = [];
FactoryProcessingResources.prototype.volume = 100;
/**
 * Unloading time collector of resources.
 */
FactoryProcessingResources.prototype.timeProcessing = 0;
/**
 * Set the entry and exit to the factory.
 */
FactoryProcessingResources.prototype.setEntryAndExit = function(){

	var x,y;
	var entry;
	var exit;

	x = this.cb.x-1;
	y = this.cb.y+1;
	if(x >= 0){
		entry = globals.map.getBlock(x, y);
	}
	if(entry.isPassable && entry.isEmpty()){
		this.entry = entry;
	}
	x = this.cb.x+2;
	y = this.cb.y+1;
	if(x <= globals.map.width-1){
		exit  = globals.map.getBlock(x, y);
	}
	if(exit.isPassable && exit.isEmpty()){
		this.exit = exit;
	}
}
/**
 * The method creates a collector of resources.
 */
FactoryProcessingResources.prototype.createCollectorResources = function(){
	if(this.entry){
		var ao = globals.config.units[2].createInstanse();
		ao.setPosition(this.entry.rect.center.x, this.entry.rect.center.y);
		globals.pc.addActiveObject(ao);
	}
}
/**
 * Load in factory collector resources
 */
FactoryProcessingResources.prototype.collectorLoad = function(){
	this.currentCollector = this.turn.shift();
	this.currentCollector.disable();
}
/**
 * The request for unloading
 */
FactoryProcessingResources.prototype.requestUnloading = function(){
	if(this.entry.numChildren){
		for(var n in this.entry.list){
			var ao = this.entry.list[n]
			if(ao.typeClass === TypeName.UNIT && ao instanceof CollectorResources){
				if(ao.x == this.entry.rect.center.x && ao.y == this.entry.rect.center.y){
					this.entry.list[n].wait();
					this.turn.push(this.entry.list[n])
				}
			}
		}
	}
}
/**
 * Unload the collector from the factory
 */
FactoryProcessingResources.prototype.collectorUnload = function(){
	if(this.exit.isPassable && this.exit.isEmpty()){
		this.currentCollector.enable();
		this.currentCollector.setPosition(this.exit.rect.center.x,this.exit.rect.center.y);
		this.currentCollector.waitEnd();
		this.currentCollector = null;
	}
}
/**
 * Discharge of the collector of resources.
 */
FactoryProcessingResources.prototype.dischargeOfCollector = function(){
	var volume = 10;
	var number = this.currentCollector.unloadingResources(volume);
	this.player.addMoney(number);
}
/**
 * Start processing.
 */
FactoryProcessingResources.prototype.processing = function(){
	this.state = STATE_PROCESSING;
}
/**
 * Finish processing.
 */
FactoryProcessingResources.prototype.finishProcessing = function(){
	this.state = STATE_READY;
}

FactoryProcessingResources.prototype.checkState = function(){
	switch(this.state) {
		case STATE_CONSTRUCTION:
			this.construction();
			break;
		case STATE_PROCESSING:
			this.processing();
			break;
		case STATE_REPAIRING:
			this.repairing();
			break;
		case STATE_READY:
			this.makeReady();
	}
}
FactoryProcessingResources.prototype.endCurrentState = function(){
	switch(this.state){
		case STATE_CONSTRUCTION:
			this.finishConstruction();
			break;
		case STATE_PROCESSING:
			this.finishProcessing();
			break;
		case STATE_REPAIRING:
			this.finishRepairing();
			break;
	}
};
FactoryProcessingResources.prototype.step = function() {
	if(this.isAlive){
		if(this.state!=STATE_READY){
			if(this.state == STATE_CONSTRUCTION){
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);
				this.updateInfo();
				if(this.stateTime == this.timeConstruction){
					this.stateTime = 0;
					this.progr = 0;
					this.setEntryAndExit();
					this.createCollectorResources();
					this.endCurrentState();
				}
			}
			if(this.state==STATE_REPAIRING){
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth-round(this.timeLeft/(this.timeRep));
				this.updateInfo();
				if(this.timeLeft<0){
					this.endCurrentState();
				}
			}
			if(this.state==STATE_PROCESSING){
				if(this.currentCollector){
					if(this.currentCollector.loaded){
						this.stateTime += globals.pc.stepDuration;
						if(this.stateTime > this.itemType.timeProcessing){
							this.stateTime = 0;
							this.dischargeOfCollector();
						}
					} else {
						this.collectorUnload();
					}
				} else {
					if(this.turn.length > 0){
						this.collectorLoad();
					} else {
						this.endCurrentState();
					}
				}

			}
		} else {
			if(this.turn.length > 0){
				this.processing();
			}
		}
	} else {
		this.stepsToDeath--;
		if(this.stepsToDeath == 0){
			this.die();
		}
	}
}
extendClass(BasicBuilding, FactoryProcessingResources);

export { FactoryProcessingResources };
