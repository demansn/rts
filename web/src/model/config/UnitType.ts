import { extendClass } from '../../utils/AdditionalFunctions';
import { BaseType } from './BaseType';

var UnitType = function(data){
	this.init(data);
}
UnitType.prototype.timeAssembly = 0;
UnitType.prototype.maxVolume = 0;
/**
 *Speed of movement unit.
 */
UnitType.prototype.speed = 0;
/**
*The size of damage done the unit.
*/
UnitType.prototype.damage = 0;
UnitType.prototype.idNumberShells = null;

/**
 *Radius of action gun unit.
 */
UnitType.prototype.radiusOfAction = 0;
/**
 *Time between attacks
 */
UnitType.prototype.frequencyDamage = 0;
/**
 *The time between searching for targets.
 */
UnitType.prototype.frequencyForEnemy = 0;
/**
 *Property determining the possibility of attack on the building
 */
UnitType.prototype.attackBuilding = false;
extendClass(BaseType, UnitType);

export { UnitType };
