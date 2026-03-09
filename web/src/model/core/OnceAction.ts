/*
 * class for once function storing
 */
 export class OnceAction {
	 constructor() {
		 this.id = OnceAction.NEXT_ID++;
	 }
}
OnceAction.prototype.id = 0;
OnceAction.prototype.func = null;
OnceAction.prototype.step = 0;
OnceAction.prototype.beforeReplay = false;

OnceAction.prototype.apply = function(step, func, beforeReplay) {
	this.func = func;
	this.step = step;
	this.beforeReplay = beforeReplay;

	return this;
}
OnceAction.NEXT_ID = 0;
