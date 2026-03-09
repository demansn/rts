import { extendClass } from './AdditionalFunctions';
import { sqrt, pow, round } from './MathUtils';



export var Point = function(x, y){
	this.x = x;
	this.y = y;
}
Point.distanseTo = function(x, y, x2, y2){
	var d = sqrt(pow(x2 - x, 2) + pow(y2 - y, 2));
	return d;
}
Point.distanse = function(p1, p2){
	return Point.distanseTo(p1.x, p1.y, p2.x, p2.y);
}
Point.prototype.equals = function(p){
	return this.x == p.x && this.y == p.y;
}
Point.prototype.equalsxy = function(x, y){
	return this.x == x && this.y == y;
}
Point.prototype.x = 0;
Point.prototype.y = 0;
Point.prototype.distanseTo = function(x, y){
	return Point.distanseTo(this.x, this.y, x, y);
}
Point.prototype.distanse = function(p){
	return Point.distanseTo(this.x, this.y, p.x, p.y);
}


export var Rectangle = function(x, y, w, h){
	this.x = x;
	this.y = y;
	this.w = w > 0 ? w : 0;
	this.h = h > 0 ? h : 0;
	this.tl = new Point(this.x, this.y);
	this.br = new Point(this.x+this.w-1, this.y+this.h-1);
	this.center = new Point(round(this.x+(this.w-1)/2), round(this.y+(this.h-1)/2));
}
Rectangle.prototype.tl = null;
Rectangle.prototype.br = null;
Rectangle.prototype.center = null;
Rectangle.prototype.w = 0;
Rectangle.prototype.h = 0;
Rectangle.prototype.setPosition = function(x, y){
	var dx = parseInt(x - this.x);
	var dy = parseInt(y - this.y);
	this.tl.x += dx;
	this.tl.y += dy;
	this.br.x += dx;
	this.br.y += dy;
	this.center.x += dx;
	this.center.y += dy;
}
Rectangle.prototype.distanseTo = function(x, y){
	return Point.distanseTo(this.center.x, this.center.y, x, y);
}
Rectangle.prototype.distanse = function(rOrP){
	var d;
	if(rOrP instanceof Point){
		d = Point.distanseTo(this.center.x, this.center.y, rOrP.x, rOrP.y);
	} else if(rOrP instanceof Rectangle){
		d = Point.distanseTo(this.center.x, this.center.y, rOrP.center.x, rOrP.center.y);
	}
	return d;
}

extendClass(Point, Rectangle);
