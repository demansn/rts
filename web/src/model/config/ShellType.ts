import { extendClass } from '../../utils/AdditionalFunctions';
import { BaseType } from './BaseType';

var ShellType = function(data){
	this.init(data);
}
ShellType.prototype.damage = 0;
ShellType.prototype.speed = 0;
ShellType.prototype.number = 0;

extendClass(BaseType, ShellType);

export { ShellType };
