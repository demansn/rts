


var RadarView = function(obj){

	this.div = document.createElement("div");
	this.rDiv = document.createElement("div");
	this.div.appendChild(this.rDiv);

	this.applyObject(obj);
}

RadarView.prototype.ao = null;
RadarView.prototype.div = null;
RadarView.prototype.rDiv = null;

/**
 * set new active object and apply his properties, include size, position and player color
 */
RadarView.prototype.applyObject = function(obj){
	this.ao = obj;

	// applying styles
	var st;
	st = this.div.style;
	st.position = "relative";

	st = this.rDiv.style;
	st.position = "absolute";
	st.width = obj.w+"px";
	st.height = obj.h+"px";
	st.bottom = "0px";
	st.top = obj.y+"px";
	st.right = "0px";
	st.left = obj.x+"px";
	st.margin = "0px";
	st.backgroundColor = obj.player.itemType.color;
	st.cssFloat = "left";

	this.update();
}

/**
 * updates position of current active object
 */
RadarView.prototype.update = function(){
	if(this.ao && this.ao.cb){
		this.rDiv.style.left = this.ao.cb.x + "px";
		this.rDiv.style.top = this.ao.cb.y + "px";
	}
}

export { RadarView };
