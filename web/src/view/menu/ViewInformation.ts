


var ViewInformation = function(title){
	this.title = title;
	this.div = document.createElement("div");
	this.titleDiv = document.createElement("div");
	this.numberDiv = document.createElement("div");

	var st;

	st = this.titleDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = "0px";
	st.color = "#DDDDDD";

	st = this.numberDiv.style;
	st.position = "absolute";
	st.top = "0px";
	st.left = "50px";
	st.color = "#DDDDDD";

	st = this.div.style;
	st.position = "relative";
	st.width = 185+"px";
	st.height = 15+"px";
	st.fontSize = "9px";
	st.backgroundColor = "#336633";
	st.cssFloat = "left";
	st.margin = "1px";
	st.bottom = "-5px";
	st.right = "0px";


	this.div.appendChild(this.titleDiv);
	this.div.appendChild(this.numberDiv);
	this.init();
}
ViewInformation.prototype.title = null;
ViewInformation.prototype.div = null;
ViewInformation.prototype.titleDiv = null;
ViewInformation.prototype.numberDiv = null;

ViewInformation.prototype.updateNumber = function (number){
	this.numberDiv.innerHTML = number +"";
}
ViewInformation.prototype.init = function (){
	this.titleDiv.innerHTML =  this.title+":";
	this.numberDiv.innerHTML = 0+"";
}

export { ViewInformation };
