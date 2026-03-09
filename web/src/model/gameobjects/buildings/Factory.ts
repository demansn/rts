import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { BasicBuilding } from './BasicBuilding';
import { STATE_PRODUCTION, STATE_READY, STATE_CONSTRUCTION, STATE_REPAIRING } from '../constants';
import { min } from '../../../utils/MathUtils';

class Factory {
	constructor(type) {
		this.ID = generateActiveObjectID();
		this.player = globals.player;
		this.itemType = type;
		this.name = type.name;
		this.w = type.width;
		this.h = type.height;
		this.health = type.health;
		this.itemsToProduce = [];
		this.enableDetection();
		this.init();
		this.produceAmountByType = {};
	}
}

/**
 *Yes or no space for the installation of the manufactured object.
 */
Factory.prototype.isWaitingForEmptyBlock = false;
/**
 *The number of tanks produced.
 */
Factory.prototype.nt = 0;
/**
 *Installations for the construction.
 */
Factory.prototype.itemsToProduce = null;
/**
 *The object produced at the moment.
 */
Factory.prototype.currentProducedItem = null;
/**
 *The number of manufactured objects of one type.
 */
Factory.prototype.produceAmountByType = null;
/**
 *Takes time to produce a single object.
 */
Factory.prototype.timeProduce = 1000;


/**
 *The function takes the factory in the state of production
 */
Factory.prototype.produce = function(){
	this.state = STATE_PRODUCTION;
//this.div.style.backgroundImage = "url('./assets/tanks/simple/22.5.png')";
}
/**
 *Function completes the production.
 */
Factory.prototype.finishProduction = function(){
	this.createTank();
}
/**
 * Adding the object to produce
 * @param itemView - The object selected for production in the factory menu.
 */
Factory.prototype.addItemToProduce = function(itemView){
	this.itemsToProduce.push(itemView.type);
	if(this instanceof Factory){
		var amount = (this.produceAmountByType[itemView.type.id] || 0) + 1;
		this.produceAmountByType[itemView.type.id] = amount;
		if(globals.shopMenu.factory == this){
			globals.shopMenu.getItemViewByTypeId(itemView.type.id).updateNdiv(amount);
		}
	}
	if(this.state == STATE_READY){
		this.startNextProduction();
	}
}
/**
 *Removing one object of the production
 *@param type - Type of facility necessary to remove the selected menu in the factory
 */
Factory.prototype.delItemToProduce = function(type){
	if(this instanceof Factory){
		if(type != null && this.produceAmountByType[type.id] > 0 ){
			if(this.itemsToProduce.length > 1){
				var i = this.itemsToProduce.length - 1;
				while(i > 0){
					if(this.itemsToProduce[i] == type){
						break;
					} else {
						--i;
					}
				}
				this.itemsToProduce.splice(i, 1);
			} else {
				//TODO: отменить производство и удалить элемент из списка
				if(this.currentProducedItem == type){
					this.stateTime = 0;
					this.progr = 0;
					if(globals.shopMenu.factory == this){
						globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateProgress(0);
					}
					this.currentProducedItem = null;
					this.itemsToProduce.shift();
					this.makeReady();
				}
			}
			//			if(this.produceAmountByType[type.id]>0){
			this.produceAmountByType[type.id]--;
			if(globals.shopMenu.factory == this){
				globals.shopMenu.getItemViewByTypeId(type.id).updateNdiv(this.produceAmountByType[type.id]);
			//}
			}
		}
	}

}
/**
 *The function takes the factory into a state of make ready(STATE_READY).
 */
Factory.prototype.makeReady = function(){
	this.state = STATE_READY;

	if(this.itemsToProduce.length > 0){
		this.startNextProduction();
	}
}
/**
 *Function selects the space next to the factory for installation in a manufactured object
 */
Factory.prototype.checkBlockToInstallProducedItem = function(){
	/**
	 *All the neighboring blocks the factory.
	 */
	var neighbors = [];
	/**
	 *The current number of neighboring blocks.
	 */
	var i;
	for(i = Math.max(this.cb.x - 1, 0); i < Math.min(this.cb.x + this.w + 1, globals.map.width); i++){
		if(this.cb.y - 1 >= 0){
			neighbors.push({
				x:i,
				y:this.cb.y - 1
			});
		}
		if(this.cb.y + this.h < globals.map.height){
			neighbors.push({
				x:i,
				y:this.cb.y + this.h
			});
		}
	}
	for(i = this.cb.y; i < this.cb.y + this.h; i++){
		if(this.cb.x - 1 >= 0){
			neighbors.push({
				x:this.cb.x - 1,
				y:i
			});
		}
		if(this.cb.x + this.w < globals.map.width){
			neighbors.push({
				x:this.cb.x + this.w,
				y:i
			});
		}
	}
	/**
	 *Block map of the current block neighboring the factory.
	 */
	var f;
	/**
	 *Ability to set an object at a specified location.
	 */
	var canPlace = false;
	for(i = 0; i < neighbors.length; i++){
		f = globals.map.getBlock(neighbors[i].x, neighbors[i].y);
		if(f.isPassable && f.isEmpty()){
			canPlace = true;
			break;
		}
	}
	if(canPlace){
		this.finishProduction();
		this.isWaitingForEmptyBlock = false;
	}
}
/**
 *The method of waiting for a mouse click
 *@param e - event listeners
 */
Factory.prototype.onMouseUp = function(e){
	if(globals.shopMenu.factory == this){
		globals.shopMenu.updateItemsLockState();
	} else {
		globals.shopMenu.setActiveFactory(this);
	}
}
/**
 *The function starts production next object from an array of objects produced by.
 */
Factory.prototype.startNextProduction = function(){
	this.currentProducedItem = this.itemsToProduce[0];
	if(globals.player.money >= this.currentProducedItem.price){
		globals.player.takeMoney(this.currentProducedItem.price);
		this.produce();
	}
}
/**
 *Production of the tank and choice to install it
 */
Factory.prototype.createTank = function (){
	/**
	 *All the neighboring blocks the factory.
	 */
	var neighbors = [];
	/**
	 *The current number of neighboring blocks.
	 */
	var i;
	for(i = Math.max(this.cb.x - 1, 0); i < Math.min(this.cb.x + this.w + 1, globals.map.width); i++){
		if(this.cb.y - 1 >= 0){
			neighbors.push({
				x:i,
				y:this.cb.y - 1
			});
		}
		if(this.cb.y + this.h < globals.map.height){
			neighbors.push({
				x:i,
				y:this.cb.y + this.h
			});
		}
	}
	for(i = this.cb.y; i < this.cb.y + this.h; i++){
		if(this.cb.x - 1 >= 0){
			neighbors.push({
				x:this.cb.x - 1,
				y:i
			});
		}
		if(this.cb.x + this.w < globals.map.width){
			neighbors.push({
				x:this.cb.x + this.w,
				y:i
			});
		}
	}
	/**
	 *Block map of the current block neighboring the factory.
	 */
	var f;
	/**
	 *Ability to set an object at a specified location.
	 */
	var canPlace = false;
	for(i = 0; i < neighbors.length; i++){
		f = globals.map.getBlock(neighbors[i].x, neighbors[i].y);
		if(f.isPassable && f.isEmpty()){
			canPlace = true;
			break;
		}
	}

	if(canPlace){
		// создаем танк
		var tank = this.currentProducedItem.createInstanse();
		tank.setPosition(f.rect.center.x, f.rect.center.y);
		globals.pc.addActiveObject(tank);

		// uncomment for test only
		//tank.setTargetObject(firstTank);

		if(this instanceof Factory){
			this.produceAmountByType[this.currentProducedItem.id]--;
			if(globals.shopMenu.factory == this){
				globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateNdiv(this.produceAmountByType[this.currentProducedItem.id]);
			}
			this.itemsToProduce.shift();
		}
		this.makeReady();
	} else {
		this.isWaitingForEmptyBlock = true;
	}
};

/*
 * method for active object activity per step
 */
Factory.prototype.step = function(step){
	if(this.isAlive){
		if(this.state != STATE_READY){
			if(this.state == STATE_PRODUCTION){
				if(!this.isWaitingForEmptyBlock){
					this.stateTime += globals.pc.stepDuration;
				}
				this.updateInfo();
				if(this.stateTime >= this.timeProduce){
					this.stateTime = 0;
					this.progr = 0;
					if(globals.shopMenu.factory == this){
						globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateProgress(0);
					}
					this.endCurrentState();
				} else {
					this.progr = min((this.stateTime / this.timeProduce)*100 + 1, 100).toFixed(0);
					if(globals.shopMenu.factory == this){
						globals.shopMenu.getItemViewByTypeId(this.currentProducedItem.id).updateProgress(this.progr);
					}
				}
			}
			if(this.state == STATE_CONSTRUCTION){
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);
				if(this.stateTime >= this.timeConstruction){
					this.stateTime = 0;
					this.progr = 0;
					this.endCurrentState();
				}
			}
			if(this.state == STATE_REPAIRING){
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth - round(this.timeLeft/(this.timeRep));
				if(this.timeLeft < 0){
					this.endCurrentState();
				}
			}
			if(this.isWaitingForEmptyBlock == true){
				this.checkBlockToInstallProducedItem();
			}
			if(globals.shopMenu.factory == this){
				globals.shopMenu.updateItemsLockState();
			}
		}

		this.graphicComponent.step(this);
	} else {
		this.stepsToDeath--;

		if (this.stepsToDeath === 0 ){
			this.die();
		}
	}
};

/**
 * method for active object initialization
 */
// Factory.prototype.init = function(){
// 	this.div = document.createElement("div");
// 	this.div.id = this.ID;
// 	this.div.innerHTML = "<b>" + this.ID + "<b>";
// 	var st = this.div.style;
// 	st.left = this.x + "px";
// 	st.top = this.y + "px";
// 	st.position = "absolute";
// 	st.width = (LevelMap.blockSize*this.w)+"px";
// 	st.height = (LevelMap.blockSize*this.h)+"px";
//
// 	this.img = new Image();
// 	this.img.src = config.imgById[this.itemType.img].url;
// 	var imgSt = this.img.style;
// 	imgSt.width = st.width;
// 	imgSt.height = st.height;
// 	imgSt.position = "absolute";
// 	imgSt.left = "0px";
// 	imgSt.top = "0px";
// 	this.div.appendChild(this.img);
// 	//st.backgroundImage = "url('" + config.imgById[this.itemType.img].url + "')";
//
// 	var bs = round(-LevelMap.blockSize/2);
// 	var borderOffset = 0;
// 	if(this.showBorder){
// 		borderOffset = 2;
// 		st.border = borderOffset + "px solid rgb(0, 255, 0)";
// 	}
// 	var margin = bs - borderOffset;
// 	st.marginLeft = margin + "px";
// 	st.marginTop = margin + "px";
// 	aosLayerDiv.appendChild(this.div);
//
// 	// create divInfo
// 	this.divInfo = document.createElement("div");
// 	this.divInfo.id = this.ID + "_divInfo";
// 	this.divInfo.innerHTML = "<b>" + this.ID + "<b>";
// 	if(showBuildingState){
// 		this.div.appendChild(this.divInfo);
// 	}
// 	this.checkState();
// }

extendClass(BasicBuilding, Factory);

export { Factory };
