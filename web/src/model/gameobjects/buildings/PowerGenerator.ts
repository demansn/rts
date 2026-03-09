
var PowerGenerator = function() {

}
/**
 * The maximum possible amount of power a power plant.
 */
PowerGenerator.prototype.maxPower = 100;
/**
 *
 */
PowerGenerator.prototype.getCurentPower = function(){
	return this.maxPower;
}

export { PowerGenerator };
