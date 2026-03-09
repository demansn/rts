import { extendClass } from '../../../utils/AdditionalFunctions';
import { IDetectable } from '../IDetectable';

/*
 * Building interface, <br>
 * should be "implemented" by all buildings like factory etc.
 */
class IBuilding {}

extendClass(IDetectable, IBuilding);

export { IBuilding };
