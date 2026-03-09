
export function extendClass(base, dest){
	var bp = base.prototype;
	var dp = dest.prototype;
	for (var p in bp) {
		if(!dp[p]){
			dp[p] = bp[p];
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
