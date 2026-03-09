import { extendClass } from '../../utils/AdditionalFunctions';
import { BaseType } from './BaseType';

var FactoryType = function(data){
	this.init(data);
}
/**
 *ID type of building.
 */
FactoryType.prototype.itemsIDs = null;
/**
 *Image of factory.
 */
FactoryType.prototype.img = -1;
/**
 *Type of construction
 */
FactoryType.prototype.installationType = null;
FactoryType.prototype.maxVolume = 0;
FactoryType.prototype.timeProcessing = 0;
extendClass(BaseType, FactoryType);

export { FactoryType };
