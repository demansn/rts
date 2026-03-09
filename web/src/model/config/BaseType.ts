

var BaseType = function(data){
	this.init(data);
}
/**
 *Initialization of the type object.
 *@param data  - config
 */
BaseType.prototype.init = function(data){
	for (var p in data) {
		if(data[p] instanceof Array){
			this[p] = data[p].concat();
		} else {
			this[p] = data[p];
		}
	}
}
/**
 *ID type of object.
 */
BaseType.prototype.id = -1;
/**
 *The class type of the object.
 */
BaseType.prototype.classObject = null;
/**
 *The name of the object type
 */
BaseType.prototype.name = "";
/**
 *The title of the object type
 */
BaseType.prototype.title = "";
/**
 *The icon of the object type
 */
BaseType.prototype.icon = "";
/**
 *Power consumption of the object.
 */
BaseType.prototype.energyRequired = "";
/**
 *Price of the object.
 */
BaseType.prototype.price = "";
/**
 *Maximum number of health the object
 */
BaseType.prototype.maxHealth = "";
/**
 *Number of health the object
 */
BaseType.prototype.health = "";
/**
 *Width of the object
 */
BaseType.prototype.width = 0;
/**
 *Height of the object
 */
BaseType.prototype.height = 0;
/**
 *This method creates an instance the object.
 */
BaseType.prototype.createInstanse = function(){
	var newInstance = new this.classObject(this);
	return newInstance;
}

export { BaseType };
