import * as globals from '../../../globals';
import { generateActiveObjectID, ActiveObject } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { TypeName } from '../../config/TypeName';
import { STATE_READY, STATE_ATTACK } from '../constants';
import { sqrtFast, max, min } from '../../../utils/MathUtils';

class WeaponController {
	constructor(owner) {
		this.ID = generateActiveObjectID();
		this.owner = owner;
		this.steps_d = 0;
		this.init();
	}
}
/**
 *State gun.
 */
WeaponController.prototype.state = 0;
/**
 *Array of blocks maps on which the search targets.
 */
WeaponController.prototype.defendedBlocks = [];
/**
 *Current target.
 */
WeaponController.prototype.target = null;
WeaponController.prototype.damage = 0;
WeaponController.prototype.priorityTarget = null;
/**
 *Count of the number of steps taken since the beginning of the search targets.
 */
WeaponController.prototype.steps_f = 0;
/**
 *Count of the number of steps taken after the attack.
 */
WeaponController.prototype.steps_d = 0;

/**
 *The function checks the state and calls the appropriate function depending on the state.
 */
WeaponController.prototype.checkState = function(){
	switch(this.state){
		case STATE_READY:
			this.makeReady();
		case STATE_ATTACK:
			this.attack();
	}
}
/**
 *Check and call method returns the previous state of the building.
 */
WeaponController.prototype.endCurrentState = function(){
	switch(this.state){
		case STATE_ATTACK:
			this.finishAttack();
	}
}
/**
 *The function takes the gun into a state of make ready(STATE_READY).
 */
WeaponController.prototype.makeReady = function(){
	this.state = STATE_READY;
}
/**
 *This method initializes the gun
 */
WeaponController.prototype.init = function(){
	//this.initDefendedBlocks();
	this.state = STATE_READY;
}
/**
 *Function initializes the array "defendedBlocks".
 */
WeaponController.prototype.initDefendedBlocks = function(){
	this.updateDefendedBlocksList();
}
/**
 *Function makes an array fill "defendedBlocks" blocks within a certain radius of the gun.
 */
WeaponController.prototype.updateDefendedBlocksList = function(){
	var db = [];
	var owner = this.owner;
	this.defendedBlocks = [];

	// some optimization
	/**
	 *The range of guns by which the array is filled with "defendedBlocks".
	 */
	var r = owner.itemType.radiusOfAction;
	/**
	 *Coordinates placement of guns on the x axis
	 */
	var bx = owner.cb.x;
	/**
	 *Coordina	var db = [];
tes placement of guns on the y axis
	 */
	var by = owner.cb.y;
	var x, y, d, nb, cb = owner.cb;

	var minX = max(0, bx - r);
	var maxX = min(globals.map.width - 1, bx + r);
	var minY = max(0, by - r);
	var maxY = min(globals.map.height - 1, by + r);

	// collecting all blocks in radius
	for(x = minX; x <= maxX; x++){
		for(y = minY; y <= maxY; y++){
			if((d = sqrtFast[(bx - x)+","+(by - y)]) <= r){
				nb = globals.map.getBlock(x, y);
				if(nb !== cb){
					db.push([nb, d]);
				}
			}
		}
	}
	// sorting blocks by distance and ID
	// there should be no blocks with equals id
	db.sort(function(a, b){
		return (a[1] == b[1]) ? (a[0].id > b[0].id ? 1 : -1) : a[1] - b[1];
	});
	for (var i = 0; i < db.length; i++) {
		this.defendedBlocks.push(db[i][0]);
	}
}
/**
 *This method sets the priority objective.
 */
WeaponController.prototype.setPriorityTarget = function (ao){
	this.priorityTarget = ao;
	this.target = this.priorityTarget;
}
/**
 *This method removes the priority target.
 */
WeaponController.prototype.removePriorityTarget  = function (){
	if(this.priorityTarget){
		this.priorityTarget = null;
	}
}
/**
 *This function runs through the array of blocks, and if there is to them object it can be selected as a target.
 */
WeaponController.prototype.lookForEnemies = function (){
	/**
	 *Block maps which analyze.
	 */
	var f;
	this.target = null;
	for(var i = 0; i < this.defendedBlocks.length; i++){
		f = this.defendedBlocks[i];
		if(f.numChildren ){
			for(var n in f.list){
				if(f.list[n].player && f.list[n].player.id != this.owner.player.id){
					if(f.list[n].health <= 0 && f.list[n].isAlive)
						continue;
					if(f.list[n].typeClass === TypeName.BUILDING){
						if(this.owner.itemType.attackBuilding){
							this.target = f.list[n];
							break;
						}
					} else {
						if(f.list[n].ID != this.owner.ID){
							this.target = f.list[n];
							break;
						}
					}
				}
			}
			if(this.target != null){
				break;
			}
		}
	}
}
/**
 *The function takes the gun attack in the state
 */
WeaponController.prototype.attack = function (){
	this.state = STATE_ATTACK;
}
/**
 *Function causing damage to the target.
 */
WeaponController.prototype.damageEnemy = function(shell){
	if(shell != null){
		var t = shell.affectedTarget;
		if(t != null){
			if(t.health > 0){
				t.health -= shell.damage;
			}
			if(t.health <= 0){
				this.enemyKill(t);
			}
		}
	}
}
/**
 *Function of target destruction
 */
WeaponController.prototype.enemyKill = function(target){
	var tr = target;
	if(target != null){
		target.death();
		if(this.target != null && this.target == target){
			this.target = null;
		}
		target = null;
		this.removePriorityTarget();
	}
}
/**
 *Function complete attack.
 */
WeaponController.prototype.finishAttack = function(){
	this.makeReady();
}
/*
 * method for active object activity per step
 */
WeaponController.prototype.step = function(step){
	if(this.state == STATE_READY){
		this.steps_f++;
		if(this.owner.itemType.frequencyForEnemy <= this.steps_f){
			if(this.priorityTarget){
			//this.setPriorityTarget();
			} else {
				this.initDefendedBlocks();
				this.lookForEnemies();
			}
			if(this.target != null){
				this.attack();
			}
			this.steps_f = 0;
		}
	}
	if(this.state == STATE_ATTACK){
		if(this.priorityTarget){
		//this.setPriorityTarget();
		}
		if(this.steps_d == 0){
			if(this.target != null && this.target.health > 0){
				if(!this.target.typeClass === TypeName.BUILDING && !this.priorityTarget){
					if(sqrtFast[(this.target.cb.x - this.owner.cb.x) + "," + (this.target.cb.y - this.owner.cb.y)] > this.owner.itemType.radiusOfAction){
						this.target = null;
					}
				}
				if(this.target != null &&
					sqrtFast[(this.target.cb.x - this.owner.cb.x) + "," + (this.target.cb.y - this.owner.cb.y)] <= this.owner.itemType.radiusOfAction &&
					this.owner.looksAtTarget){
					globals.shellC.createShell(28,this.owner);
				}
			}
		}
		this.steps_d++;
		if(this.owner.itemType.frequencyDamage <= this.steps_d){
			this.steps_d = 0;
		}
		if(this.target == null || this.target.health <= 0){
			this.endCurrentState();
		}
	}
}
WeaponController.prototype.animate = function(){}

extendClass(ActiveObject, WeaponController);

export { WeaponController };
