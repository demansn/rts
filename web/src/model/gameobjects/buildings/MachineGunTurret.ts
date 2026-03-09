import * as globals from '../../../globals';
import { generateActiveObjectID } from '../ActiveObject';
import { extendClass } from '../../../utils/AdditionalFunctions';
import { BasicBuilding } from './BasicBuilding';
import { TypeName } from '../../config/TypeName';
import { STATE_CONSTRUCTION, STATE_REPAIRING, STATE_READY, STATE_ATTACK } from '../constants';
import { sqrtFast, max, min } from '../../../utils/MathUtils';

var MachineGunTurret = function(type) {
	this.ID = generateActiveObjectID();
	this.player = globals.player;
	this.itemType = type;
	this.name = type.name;
	this.w = type.width;
	this.h = type.height;
	this.health = type.health;
	this.steps_d = 0;
	this.enableDetection();
	this.init();
}
/**
 *Array of blocks maps on which the search targets.
 */
MachineGunTurret.prototype.defendedBlocks = [];
/**
 *Current target.
 */
MachineGunTurret.prototype.target = null;
/**
 *Count of the number of steps taken since the beginning of the search targets.
 */
MachineGunTurret.prototype.steps_f = 0;
/**
 *Count of the number of steps taken after the attack.
 */
MachineGunTurret.prototype.steps_d = 0;

/**
 *The function checks the state and calls the appropriate function depending on the state.
 */
MachineGunTurret.prototype.checkState = function(){
	switch(this.state){
		case STATE_CONSTRUCTION:
			this.construction();
			break;
		case STATE_REPAIRING:
			this.repairing();
			break;
		case STATE_READY:
			this.makeReady();
		case STATE_ATTACK:
			this.attack();
	}
}
/**
 *Check and call method returns the previous state of the building.
 */
MachineGunTurret.prototype.endCurrentState = function(){
	switch(this.state){
		case STATE_CONSTRUCTION:
			this.finishConstruction();
			break;
		case STATE_REPAIRING:
			this.finishRepairing();
			break;
		case STATE_ATTACK:
			this.finishAttack();
	}
}
/**
 *Function the completion of construction.
 */
MachineGunTurret.prototype.finishConstruction = function(){
	this.initDefendedBlocks();
	this.makeReady();
}
/**
 *Function initializes the array "defendedBlocks".
 */
MachineGunTurret.prototype.initDefendedBlocks = function(){
	this.updateDefendedBlocksList();
}
/**
 *Function makes an array fill "defendedBlocks" blocks within a certain radius of the gun.
 */
MachineGunTurret.prototype.updateDefendedBlocksList = function(){
	this.defendedBlocks = [];
	var db = [];

	// some optimization
	/**
	 *The range of guns by which the array is filled with "defendedBlocks".
	 */
	var r = this.itemType.radiusOfAction;
	/**
	 *Coordinates placement of guns on the x axis
	 */
	var bx = this.cb.x;
	/**
	 *Coordinates placement of guns on the y axis
	 */
	var by = this.cb.y;
	var x, y, d, nb, cb = this.cb;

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
	// and there should not be the two blocks with the same id
	db.sort(function(a, b){
		return (a[1] == b[1]) ? (a[0].id > b[0].id ? 1 : -1) : a[1] - b[1];
	});
	for (var i = 0; i < db.length; i++) {
		this.defendedBlocks.push(db[i][0]);
	}
}
/**
 *This function runs through the array of blocks, and if there is to them object it can be selected as a target.
 */
MachineGunTurret.prototype.lookForEnemies = function (){
	/**
	 *Block maps which analyze.
	 */
	var f;
	this.target = null;
	for(var i = 0; i < this.defendedBlocks.length; i++){
		f = this.defendedBlocks[i];
		if(f.numChildren){
			for(var n in f.list){
				if(f.list[n].health <= 0)
					continue;
				if(f.list[n].typeClass === TypeName.BUILDING){
					if(this.itemType.attackBuilding){
						this.target = f.list[n];
						break;
					}
				} else {
					this.target = f.list[n];
					break;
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
MachineGunTurret.prototype.attack = function (){
	this.state = STATE_ATTACK;
}
/**
 *Function causing damage to the target.
 */
MachineGunTurret.prototype.damageEnemy = function(){
	/**
	 *target of which will be damaged by
	 */
	var t = this.target;
	if(t != null){
		if(t.health > 0){
			t.health -= this.itemType.damage;
		}
		if(t.health <= 0){
			this.enemyKill();
		}
	}
}
/**
 *Function of target destruction
 */
MachineGunTurret.prototype.enemyKill = function(){
	if(this.target != null){
		this.target.die();
		this.target = null;
	}
}
/**
 *Function complete attack.
 */
MachineGunTurret.prototype.finishAttack = function(){
	this.makeReady();
}
/*
 * method for active object activity per step
 */
MachineGunTurret.prototype.step = function(step){
	if(this.isAlive){
		if(this.state != STATE_READY){
			if(this.state == STATE_CONSTRUCTION){
				this.stateTime += globals.pc.stepDuration;
				this.progr = ((this.stateTime / this.timeConstruction)*100).toFixed(0);
				this.updateInfo();
				if(this.stateTime > this.timeConstruction){
					this.stateTime = 0;
					this.progr = 0;
					this.endCurrentState();
				}
			}
			if(this.state == STATE_REPAIRING){
				this.timeLeft -= globals.pc.stepDuration;
				this.health = this.maxHealth - round(this.timeLeft/(this.timeRep));
				this.updateInfo();
				if(this.timeLeft<0){
					this.endCurrentState();
				}
			}
			if(this.state == STATE_ATTACK){
				this.updateInfo();
				if(this.steps_d == 0){
					if(this.target != null && this.target.health > 0){
						if(!this.target.typeClass === TypeName.BUILDING){
							if(sqrtFast[(this.target.cb.x - this.cb.x) + "," + (this.target.cb.y - this.cb.y)] > this.itemType.radiusOfAction){
								this.target = null;
							}
						}
						if(this.target != null){
							this.damageEnemy();
						}
					}
				}
				this.steps_d++;
				if(this.itemType.frequencyDamage <= this.steps_d){
					this.steps_d = 0;
				}
				if(this.target == null || this.target.health <= 0){
					this.endCurrentState();
				}
			}
		}
		if(this.state == STATE_READY){
			this.steps_f++;
			if(this.itemType.frequencyForEnemy <= this.steps_f){
				this.lookForEnemies();
				if(this.target != null){
					this.attack();
					this.updateInfo();
				}
				this.steps_f = 0;
			}
		}
	} else {
		this.stepsToDeath--;
		if(this.stepsToDeath == 0){
			this.die();
		}
	}
}

extendClass(BasicBuilding, MachineGunTurret);

export { MachineGunTurret };
