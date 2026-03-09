
export function extendClass(base, dest){
	var bp = base.prototype;
	var dp = dest.prototype;
	var props = Object.getOwnPropertyNames(bp);
	for (var i = 0; i < props.length; i++) {
		var p = props[i];
		if(p === 'constructor') continue;
		if(!Object.getOwnPropertyDescriptor(dp, p)){
			var desc = Object.getOwnPropertyDescriptor(bp, p);
			Object.defineProperty(dp, p, desc);
		}
	}
}
export function copyObject(obj){
	if(obj == null || typeof(obj) != 'object')
		return obj;
	var temp = {};
	for(var key in obj)
		temp[key] = copyObject(obj[key]);
	return temp;
}
