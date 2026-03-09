

export var sqrt = Math.sqrt;
export var sqrtFast = {};
export var abs = Math.abs;
export var round = Math.round;
export var pow = Math.pow;
export var cos = Math.cos;
export var sin = Math.sin;
export var floor = Math.floor;
export var ceil = Math.ceil;
export var min = Math.min;
export var max = Math.max;
export var random = Math.random;
export var PI = Math.PI;
export var acos = Math.acos;
export var asin = Math.asin;
export var atan = Math.atan;
export var atan2 = Math.atan2;

export var toDegrees = 1 / (PI / 180);
export var toRadians = PI / 180;
// возвращает угол (0..360) точки2 относительно точки1 (точка1 - как центра координат)
export function getAngleBetweenPoints(dX, dY, defAngle) {
	if(!defAngle){
		defAngle = 0;
	}
	if(dX == 0 && dY == 0){
		return defAngle;
	}
	var searchedAngle = atan2(dY, dX)*toDegrees + 90;
	searchedAngle = searchedAngle < 0 ? 360 + searchedAngle : searchedAngle;

	if (isNaN(searchedAngle)) {
		console.error("angle is NaN !!!");
		searchedAngle = defAngle;
	}
	//log("angle: "+parseInt(searchedAngle), true);
	return searchedAngle;
}

// fast sqrt/dist by all dx, dy up to 100
export var maxXY = 201;
var v;
for (var x = 0; x < maxXY; x++) {
	for (var y = 0; y < maxXY; y++) {
		v = parseFloat(sqrt(pow(x, 2) + pow(y, 2)).toFixed(1));
		sqrtFast[x+","+y] = v;
		sqrtFast[(-x)+","+y] = v;
		sqrtFast[x+","+(-y)] = v;
		sqrtFast[(-x)+","+(-y)] = v;
	}
}
