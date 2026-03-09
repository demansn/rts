import { extendClass } from '../../../utils/AdditionalFunctions';
import { IDetectable } from '../IDetectable';

/*
 * Unit interface, <br>
 * should be "implemented" by all units
 */
class IUnit {}

extendClass(IDetectable, IUnit);

export { IUnit };
