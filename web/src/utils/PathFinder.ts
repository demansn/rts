import * as globals from '../globals';
import { Point } from './Rectangle';
import { sqrtFast, floor, max, min, round, abs } from './MathUtils';

export var PathFinder = function(ao){
	this.ao = ao;
	this.path = [];
	this.pathDict = {};
}

PathFinder.waitDelays = [500, 250, 125, 750, 350, 1000, 400, 150, 850, 350, 110, 200, 550, 150, 100, 200, 700, 300, 150, 800, 120, 600, 100, 350];
PathFinder.currentWaitDelayPos = 0;
PathFinder.getNextWaitDelay = function(){
	var delay = PathFinder.waitDelays[PathFinder.currentWaitDelayPos];
	PathFinder.currentWaitDelayPos++;
	if(PathFinder.currentWaitDelayPos >= PathFinder.waitDelays.length){
		PathFinder.currentWaitDelayPos = 0;
	}
	return delay;
}

PathFinder.prototype.init = function(){}
PathFinder.prototype.pos = 0;
PathFinder.prototype.ao = null;
PathFinder.prototype.maxPathLength = 1;
PathFinder.prototype.path = null;
PathFinder.prototype.pathDict = null;
PathFinder.prototype.wait = false;
PathFinder.prototype.waitFromPos = -1;
PathFinder.prototype.advRequired = false;
PathFinder.prototype.tryCount = 0;
PathFinder.prototype.isTO = false;

/**
 * check is block passable and empty or own
 */
PathFinder.prototype.isPNO = function(b){
	return b.isPassable && (b.isEmpty() || b.containsOnly(this.ao.ID));
}

/**
 * check is block passable and not structure
 */
PathFinder.prototype.isPNS = function(b){
	var isStructurePresent = false;
	for (var id in b.list) {
		if(b.list[id].isStructure){
			isStructurePresent = true;
		}
	}
	return b.isPassable && !isStructurePresent;
}
PathFinder.prototype.isPathFree = function(){
	if(this.path.length == 0 || this.pos == this.path.length){
		return true;
	}
	var stepsChecked = 0;
	var i = this.pos;
	var b = this.path[i];
	var nb = null;
	var x = b.x;
	var y = b.y;
	var isFree = true;
	while(isFree && (++i < this.path.length && stepsChecked < this.maxPathLength)){
		nb = this.path[i];
		isFree = this.isPNO(nb);
		if(isFree){
			if(b.x != nb.x && b.y != nb.y){
				//log("b.x != nb.x && b.y != nb.y : "+b.x +", "+ nb.x +", "+ b.y +", "+ nb.y);
				isFree = isFree && (this.isPNS(globals.map.getBlock(b.x, nb.y)) || this.isPNS(globals.map.getBlock(b.y, nb.x)));
			}
		}
		b = nb;
		stepsChecked++;
	}
	return isFree;
}
PathFinder.prototype.getPath = function(p){
	this.isTO = this.ao.to != null;

	this.wait = false;
	this.waitFromPos = -1;
	this.pos = 0;
	var b = globals.map.getBlockByPosition(this.ao.x, this.ao.y);
	var nb = null;
	var x = b.x;
	var y = b.y;
	var x2 = p.x;
	var y2 = p.y;

	while(this.path.length > 0){
		if(globals.isDebugView){
			this.path.shift().div.style.backgroundColor = "";
		}else{
			this.path.shift();
		}
	}

	var i;
	var p1 = new Point(x, y);
	var p2 = new Point(x2, y2);
	this.advRequired = false;
	// old simple func (fast)
	var simpleResult = this.checkPath(p1, p2);

	if(simpleResult[0] == -1){
		//		if(simpleResult[1].length > 1){
		//			for (i = 0; i < simpleResult[1].length; i++) {
		//				this.path.push(simpleResult[1][i]);
		//			}
		//			var lastBlock = this.path.pop();
		//			p1 = new Point(lastBlock.x, lastBlock.y);
		//		}
		if(simpleResult[1].length == 1){
			// new smart func (slow?)
			simpleResult = this.fillPath(p1, p2);
			simpleResult[2] = true;
		} else {
			this.advRequired = true;
		}
	}

	if(simpleResult[0] == 0){
		simpleResult = simpleResult[1];
		if(simpleResult.length == 1 && !this.isTO){
			this.tryCount++;
			if(this.tryCount > 5){
				this.tryCount = 0;
				this.ao.to = null;
				this.ao.tx = this.ao.x;
				this.ao.ty = this.ao.y;
				this.ao.tb = globals.map.getBlockByPosition(this.ao.x, this.ao.y);
				this.path.push(b);
				this.ao.hasTarget = false;
				return this.path;
			}
		}
		for (i = 0; i < simpleResult.length; i++) {
			this.path.push(simpleResult[i]);
		}
	} else {
		if(simpleResult[0] == -1){
			if(simpleResult[2] == true && !this.isTO){
				this.tryCount++;
				if(this.tryCount > 5){
					this.tryCount = 0;
					this.ao.to = null;
					this.ao.tx = this.ao.x;
					this.ao.ty = this.ao.y;
					this.ao.tb = globals.map.getBlockByPosition(this.ao.x, this.ao.y);
					this.path.push(b);
					this.ao.hasTarget = false;
					return this.path;
				}
			}
			simpleResult = simpleResult[1];
			if(simpleResult.length == 1){
				this.wait = true;
			} else {
				this.waitFromPos = simpleResult.length - 1;
			}
			for (i = 0; i < simpleResult.length; i++) {
				this.path.push(simpleResult[i]);
			}
		//log("there is a problem on the path");
		}
	}
	return this.path;
}
PathFinder.prototype.checkPath = function(p, p2){
	//this.fillPath(p, p2);
	var canGo = true;
	//var pathDict = {};
	var b = globals.map.getBlock(p.x, p.y);
	var nb = null;
	var x = b.x;
	var y = b.y;
	var x2 = p2.x;
	var y2 = p2.y;
	var dx = x2 - x;
	var dy = y2 - y;

	var newPath = [b];
	//pathDict[b.id] = b;

	if(abs(dx) > 0 || abs(dy) > 0){
		var md = max(abs(dx), abs(dy));

		if (md > 1) {
			var dxd = dx / md;
			var dyd = dy / md;
			while (canGo && (round(x2 - x) != 0 || round(y2 - y) != 0)) {
				x += dxd;
				y += dyd;
				nb = globals.map.getBlock(round(x), round(y));
				canGo = this.isPNO(nb);
				if(canGo && b){
					if(b.x != nb.x && b.y != nb.y){
						//log("b.x != nb.x && b.y != nb.y : "+b.x +", "+ nb.x +", "+ b.y +", "+ nb.y);
						canGo = canGo && (this.isPNS(globals.map.getBlock(b.x, nb.y)) || this.isPNS(globals.map.getBlock(b.y, nb.x)));
					}
				}
				if(canGo){
					b = nb;
					//pathDict[nb.id] = nb;
					newPath.push(nb);
					if(globals.isDebugView){
						nb.div.style.backgroundColor = this.ao.ID > 0 ? "#0000ff" : "#ff0000";
					}
				}
			}
		} else {
			nb = globals.map.getBlock(x2, y2);
			canGo = this.isPNO(nb);
			if(canGo){
				x = x2;
				y = y2;
				b = nb;
				//pathDict[nb.id] = nb;
				newPath.push(nb);
			}
		}
		if(!canGo){
			var aoTo = this.ao.to;
			if(aoTo && nb.id == aoTo.cb.id){
			// nothing
			} else {
				return [-1, newPath];
			}
		}
	} else {
	//newPath.pop();
	}
	return [0, newPath];
}

// sort functions (compare functions)
// simple numeric 1 to 10
PathFinder.prototype.sfn = function(a, b){
	return a - b;
}
// simple numeric 10 to 1
PathFinder.prototype.sfnr = function(a, b){
	return b - a;
}
// by distance
PathFinder.prototype.sfd = function(a, b){
	var v = a.d - b.d;
	return v == 0 ? (b.t.id > a.t.id ? -1 : 1) : v;
}
// by distance reverted(from big to low)
PathFinder.prototype.sfdr = function(a, b){
	var v = b.d - a.d;
	return v == 0 ? (b.t.id > a.t.id ? 1 : -1) : v;
}
// by path length
PathFinder.prototype.sfl = function(a, b){
	var v = a.l - b.l;
	return v == 0 ? (b.t.id > a.t.id ? 1 : -1) : v;
}

PathFinder.prototype.isBlockClosed = function(b, isChecked, nextWave, targetBlock){
	var n = b.neighbors;
	var isClosed = true;
	var canGo;
	var i;
	// предварительный перевод в состояние проверен,
	// для исключения повторений пробега после выхода из функции
	if(isChecked && nextWave){
		for(i = 0; i < n.length; i++){
			isChecked[n[i].id] = true;
		}
	}
	for(i = 0; i < n.length && isClosed; i++){
		b = n[i];
		canGo = b === targetBlock || (b.isPassable && b.isEmpty());
		if(canGo){
			isClosed = false;
		} else if(isChecked && nextWave){
			//isChecked[b.id] = true;
			var nArr = b.neighbors;
			for(var j = 0; j < nArr.length; j++){
				b = nArr[j];
				if(!isChecked[b.id]){
					isChecked[b.id] = true;
					nextWave.push(b);
				}
			}
		}
	}
	return isClosed;
}
PathFinder.prototype.getRemoteBlockNeighbors = function(b, dist){
	var result = [];
	if(b.remoteNeighbors[dist]){
		result = b.remoteNeighbors[dist].concat();
	} else {
		var startX = b.x - dist;
		var startY = b.y - dist;
		var endX = b.x + dist;
		var endY = b.y + dist;

		var hasLeft = startX >= 0;
		var hasTop = startY >= 0;
		var hasRight = endX < globals.map.width;
		var hasBottom = endY < globals.map.height;
		var x, y;
		var from, to;
		// get top line
		if(hasTop && (hasLeft || hasRight)){
			from = max(0, startX);
			to = min(globals.map.width - 1, endX);
			for(x = from; x <= to; x++){
				result.push(globals.map.getBlock(x, startY));
			}
		}
		// get right line
		if(hasRight && (hasTop || hasBottom)){
			from = max(0, startY);
			to = min(globals.map.height - 1, endY);
			for(y = from; y <= to; y++){
				result.push(globals.map.getBlock(endX, y));
			}
		}
		// get bottom line
		if(hasBottom && (hasLeft || hasRight)){
			from = max(0, startX);
			to = min(globals.map.width - 1, endX);
			for(x = from; x <= to; x++){
				result.push(globals.map.getBlock(x, endY));
			}
		}
		// get left line
		if(hasLeft && (hasTop || hasBottom)){
			from = max(0, startY);
			to = min(globals.map.height - 1, endY);
			for(y = from; y <= to; y++){
				result.push(globals.map.getBlock(startX, y));
			}
		}
		b.remoteNeighbors[dist] = result.concat();
	}

	return result;
}
PathFinder.prototype.fillPath = function(p, p2){
	// do not remove, store for verification
	//var debugStr = "";
	var canGo = true;
	//var pathDict = {};
	var bs = globals.map.getBlock(p.x, p.y);
	var bt = globals.map.getBlock(p2.x, p2.y);

	var nb = null;
	var x = bs.x;
	var y = bs.y;
	var x2 = p2.x;
	var y2 = p2.y;
	var dx = x2 - x;
	var dy = y2 - y;
	var found = false;
	var impossible = false;
	var buffer = null;
	var newPath = [];
	var nearestBlocks = {};
	var nextWave = [];
	var nearestPossibleWave = [];
	var checkWave = [];
	var isChecked = [];
	var i;
	var n;
	var b;
	// check how is accessable block
	// and find closest blocks if not accessible directly
	isChecked[bt.id] = true;

	nearestBlocks[bt.id] = true;
	var isNearestBlocksFound = !this.isBlockClosed(bt, null, null, this.isTO ? bs : null);
	if(!isNearestBlocksFound){
		var dist = this.isTO ? 2 : 1;
		if(this.isTO){
			nearestPossibleWave.push(bt.neighbors.concat());
		} else {
			nearestPossibleWave.push([bt]);
		}
		while(!isNearestBlocksFound && (dist < floor(globals.map.width/3) || dist < floor(globals.map.height/3))){
			nextWave = this.getRemoteBlockNeighbors(bt, dist++);
			nearestPossibleWave.push(nextWave.concat());
			while(nextWave.length > 0 && !isNearestBlocksFound){
				b = nextWave.pop();
				if(b === bs || (b.isPassable && b.isEmpty() && !this.isBlockClosed(b, null, null, this.isTO ? bs : null))){
					isNearestBlocksFound = true;
				}
			}
		}
		nearestPossibleWave = nearestPossibleWave[nearestPossibleWave.length - (this.isTO ? 2 : 1)];
		while(nearestPossibleWave.length > 0){
			nearestBlocks[nearestPossibleWave.pop().id] = true;
		}
	} else if(!this.isTO && !(bt.isPassable && bt.isEmpty())){
		nearestPossibleWave = bt.neighbors.concat();
		while(nearestPossibleWave.length > 0){
			nearestBlocks[nearestPossibleWave.pop().id] = true;
		}
	}
	while(nextWave.length > 0){
		nextWave.pop();
	}
	for(var pIsChecked in isChecked){
		isChecked[pIsChecked] = false;
	}
	// end of check

	var ds = {
		ds:[]
	};
	function addToDs(d, tt, ds){
		if(!ds[d]){
			ds[d] = [];
			ds.ds.push(d);
		}
		ds[d].push(tt);
	}
	var tt;
	var bpath = [{
		t:bs,
		s:null,
		l:0,
		d:sqrtFast[dx+","+dy]
	}];

	var nwi = 0;
	var stopNearTO = false;
	var cu = bpath[0];
	addToDs(cu.d, cu, ds);
	var newWave = [cu];
	isChecked[cu.t.id] = true;
	// check start block before, it may save a lot of time
	b = cu.t;
	if(nearestBlocks[b.id]){
		found = b.id == bt.id;
		stopNearTO = !found;
		newWave.splice(0, newWave.length);
	}
	// now usual search
	while(!found && !impossible && !stopNearTO){
		newWave.sort(this.sfdr);
		nwi = 0;
		// do not remove, store for verification
		//debugStr += "sorting new wave<BR>";
		while(newWave.length > 0){
			cu = newWave.pop();
			// do not remove, store for verification
			//debugStr += cu.t.id + "<BR>";
			if(nwi == 7){
				while(newWave.length > 0){
					isChecked[newWave.pop().t.id] = false;
				}
			}
			nwi++;
			b = cu.t;
			if(globals.isDebugView){
				b.div.style.backgroundColor = "#464646";
			}
			n = b.neighbors;
			for(i = 0; i < n.length; i++){
				b = n[i];
				if(this.isTO && nearestBlocks[b.id]) {
					stopNearTO = true;
					nextWave = [];
					break;
				} else if(!isChecked[b.id] && b.isPassable && b.isEmpty()){
					isChecked[b.id] = true;
					tt = {
						s:cu,
						t:b,
						l:cu.l+1,
						d:sqrtFast[(b.x-bt.x)+","+(b.y-bt.y)]
					};
					addToDs(tt.d, tt, ds);
					bpath.push(tt);
					if(nearestBlocks[b.id]){
						found = b.id == bt.id;
						stopNearTO = !found;
						newWave.splice(0, newWave.length);
						break;
					}
					nextWave.push(tt);
				}
			}
		}
		if(!found){
			impossible = stopNearTO ? (this.isTO ? false : true) : nextWave.length == 0;

			buffer = newWave;
			newWave = nextWave;
			nextWave = buffer;
		}
	}

	var nt;
	if(found || (!this.isTO && stopNearTO)){
		found = true;
		//alert("found, "+ bpath.length+" blocks checked");
		nt = bpath[bpath.length - 1];
	} else if(ds.ds.length > 0){
		// сортируем массив расстояний по возрастанию
		ds.ds.sort(this.sfn);
		//alert("sorry, "+bpath.length+" blocks checked, but not found");
		nt = ds[ds.ds[0]];
		nt.sort(this.sfl);
		nt = nt[0];
		if(this.isTO && stopNearTO) {
			found = true;
		}
	}
	if(nt){
		while(nt != null){
			b = nt.t;
			if(globals.isDebugView){
				b.div.style.backgroundColor = this.ao.ID > 0 ? "#0000ff" : "#ff0000";
			}
			newPath.push(b);
			nt = nt.s;
		}
		newPath.reverse();
	} else {
		newPath.push(bs);
	//alert("cant move, the walls around!");
	}
	// do not remove, store for verification
	//DEBUG(debugStr);
	return [found ? 0 : -1, newPath];
}
