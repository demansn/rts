import { TypeName } from './TypeName';
import { getEl } from '../../view/UIController';
import { getClosureInstanceFunc } from '../gameobjects/ActiveObject';
import { ImageType } from './ImageType';
import { FactoryType } from './FactoryType';
import { UnitType } from './UnitType';
import { ShellType } from './ShellType';
import { PlayerType } from './PlayerType';
import { AnimationType } from './AnimationType';
import { BlockType } from './BlockType';
import { MainFactory } from '../gameobjects/buildings/MainFactory';
import { Factory } from '../gameobjects/buildings/Factory';
import { PowerPlant } from '../gameobjects/buildings/PowerPlant';
import { Radar } from '../gameobjects/buildings/Radar';
import { Wall } from '../gameobjects/buildings/Wall';
import { MachineGunTurret } from '../gameobjects/buildings/MachineGunTurret';
import { MissileDefenseTower } from '../gameobjects/buildings/MissileDefenseTower';
import { FactoryProcessingResources } from '../gameobjects/buildings/FactoryProcessingResources';
import { TankFast } from '../gameobjects/units/TankFast';
import { CollectorResources } from '../gameobjects/units/CollectorResources';
import { Shell } from '../gameobjects/weapon/ControllerShells2';
import { INSTALL_ONCE, INSTALL_LINE } from '../gameobjects/constants';
import { SPAIS, SAND, GROUND, MOUNTAIN } from '../level/Surface';

const configData = {
	/**
	 *All images of the index
	 */
	images:[{
		id:0,
		url:"./assets/icons/mainFactory.png"
	},{
		id:1,
		url:"./assets/icons/factory.png"
	},{
		id:2,
		url:"./assets/icons/middleTank.png"
	},{
		id:3,
		url:"./assets/icons/heavyTank.png"
	},{
		id:4,
		url:"./assets/back.png"
	},{
		id:5,
		url:"./assets/tanks/simple/0.png"
	},{
		id:6,
		url:"./assets/tanks/simple/112.5.png"
	},{
		id:7,
		url:"./assets/tanks/simple/135.png"
	},{
		id:8,
		url:"./assets/tanks/simple/157.5.png"
	},{
		id:9,
		url:"./assets/tanks/simple/180.png"
	},{
		id:10,
		url:"./assets/tanks/simple/202.5.png"
	},{
		id:11,
		url:"./assets/tanks/simple/22.5.png"
	},{
		id:12,
		url:"./assets/tanks/simple/225.png"
	},{
		id:13,
		url:"./assets/tanks/simple/247.5.png"
	},{
		id:14,
		url:"./assets/tanks/simple/270.png"
	},{
		id:15,
		url:"./assets/tanks/simple/292.5.png"
	},{
		id:16,
		url:"./assets/tanks/simple/315.png"
	},{
		id:17,
		url:"./assets/tanks/simple/337.5.png"
	},{
		id:18,
		url:"./assets/tanks/simple/45.png"
	},{
		id:19,
		url:"./assets/tanks/simple/67.5.png"
	},{
		id:20,
		url:"./assets/tanks/simple/90.png"
	},{
		id:21,
		url:"./assets/icons/electro.png"
	},{
		id:22,
		url:"./assets/factories/electro.png"
	},{
		id:23,
		url:"./assets/factories/radar.png"
	},{
		id:24,
		url:"./assets/factories/wall.png"
	},{
		id:25,
		url:"./assets/factories/machineGunTurret.png"
	},{
		id:26,
		url:"./assets/factories/missileDefenseTower.png"
	},{
		id:27,
		url:"./assets/factories/testMain1.png"
	},{
		id:28,
		url:"./assets/testShell2.png"
	}
	,{
		id:29,
		url:"./assets/resources/testResources/100.png"
	}
	,{
		id:30,
		url:"./assets/resources/testResources/75.png"
	}
	,{
		id:31,
		url:"./assets/resources/testResources/50.png"
	},{
		id:32,
		url:"./assets/resources/testResources/25.png"
	},{
		id:33,
		url:"./assets/resources/testResources/0.png"
	}
	,{
		id:34,
		url:"./assets/resources/testResources/test.png"
	},{
		id:35,
		url:"./assets/resources/testResources/test_map_spraites.png"
	},{
		id:36,
		url:"./assets/surface/test_map_tiles.png"
	}
	,{
		id:37,
		url:"./assets/surface/test_map_tiles2.png"
	},{
		id:38,
		url:"./assets/surface/test_map_tiles3.png"
	},{
		id:39,
		url:"./assets/surface/spaice_icon.png"
	},{
		id:40,
		url:"./assets/surface/sand_icon.png"
	},{
		id:41,
		url:"./assets/surface/ground_icon.png"
	},{
		id:42,
		url:"./assets/surface/mountain_icon.png"
	},{
		id:43,
		url:"./assets/surface/test_map_tiles4.png"
	}
	],
	/**
	 *All types of buildings
	 */
	buildings:[{
		id: 1,
		title:"Main Factory",
		energyRequired:50,
		price:0,
		icon:0,
		img:27,
		classObject:MainFactory,
		typeName: TypeName.BUILDING,
		itemsIDs:[2,3,4,5,6,7,8],
		installationType:INSTALL_ONCE,
		health: 600,
		maxHealth: 600,
		width:2,
		height:2
	},
	{
		id: 2,
		title:"Tank Factory",
		energyRequired:50,
		price:40,
		icon:1,
		img:1,
		classObject:Factory,
		typeName: TypeName.BUILDING,
		itemsIDs:[25, 26, 27],
		installationType:INSTALL_ONCE,
		health: 400,
		maxHealth: 400,
		width:3,
		height:2
	},
	{
		id: 3,
		title:"Power Plant",
		energyRequired:0,
		price:10,
		icon:21,
		img:22,
		classObject:PowerPlant,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_ONCE,
		health: 300,
		maxHealth: 300,
		width:2,
		height:2
	},
	{
		id: 4,
		title:"Radar",
		energyRequired:0,
		price:10,
		icon:21,
		img:23,
		classObject:Radar,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_ONCE,
		health: 300,
		maxHealth: 300,
		width:2,
		height:2
	},
	{
		id: 5,
		title:"Wall",
		energyRequired:0,
		price:10,
		icon:21,
		img:24,
		classObject:Wall,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_LINE,
		health: 200,
		maxHealth: 200,
		width:1,
		height:1
	},
	{
		id: 6,
		title:"Machine-gun defensive tower",
		energyRequired:10,
		price:10,
		icon:21,
		img:25,
		classObject:MachineGunTurret,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_ONCE,
		health: 150,
		maxHealth: 150,
		width:1,
		height:1,
		damage:15,
		radiusOfAction:3,
		frequencyDamage:25,
		frequencyForEnemy:20,
		attackBuilding:false
	},
	{
		id: 7,
		title:"Missile defense tower",
		energyRequired:15,
		price:10,
		icon:21,
		img:26,
		classObject:MissileDefenseTower,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_ONCE,
		health: 150,
		maxHealth: 150,
		width:1,
		height:1,
		damage:50,
		radiusOfAction:8,
		frequencyDamage:50,
		frequencyForEnemy:40,
		attackBuilding:true
	},
	{
		id: 8,
		title:"Factory processing resources",
		energyRequired:15,
		price:10,
		icon:21,
		img:26,
		classObject:FactoryProcessingResources,
		typeName: TypeName.BUILDING,
		itemsIDs:[],
		installationType:INSTALL_ONCE,
		health: 150,
		maxHealth: 150,
		width:2,
		height:3,
		timeProcessing:300
	}],
	/**
	 *All types of vehicles / infantry / aviation
	 */
	units:[{
		id: 25,
		title:"Middle Tank",
		price:30,
		icon:2,
		classObject:TankFast,
		typeName: TypeName.UNIT,
		health: 100,
		maxHealth: 100,
		speed: 15,
		damage: 15,
		idNumberShells:[{
			29:10,
			28:100
		}],
		radiusOfAction:4,
		frequencyDamage:50,
		frequencyForEnemy:40,
		attackBuilding:false,
		width:1,
		height:1
	},
	{
		id: 26,
		title:"Heavy Tank",
		price:50,
		icon:3,
		classObject:TankFast,
		typeName: TypeName.UNIT,
		health: 200,
		maxHealth: 200,
		speed: 9,
		damage: 50,
		idNumberShells:[{
			29:10,
			28:10
		}],
		radiusOfAction:4,
		frequencyDamage:50,
		frequencyForEnemy:40,
		attackBuilding:false,
		width:1,
		height:1
	},
	{
		id: 27,
		title:"Collector Resources",
		price:10,
		icon:3,
		classObject:CollectorResources,
		typeName: TypeName.UNIT,
		health: 200,
		maxHealth: 200,
		speed: 9,
		width:1,
		height:1,
		maxVolume:200,
		timeAssembly:1000
	}],
	shells:[{
		id:29,
		img:28,
		title:"rockets",
		damage:50,
		speed:1,
		classObject:Shell
	},
	{
		id:28,
		img:28,
		title:"bullet",
		damage:50,
		speed:5,
		classObject:Shell
	}],
	/**
	 * All types of blocks map
	 */
	map:{
		w:101,
		h:50,
		blockTypes:[{
			id:30,
			n:"Spais",
			p:1,
			s:1,
			img:29,
			icon:39,
			lowType:true,
			surface:SPAIS
		},{
			id:31,
			n:"Sand",
			p:1,
			s:1,
			img:37,
			icon:40,
			lowType:true,
			surface:SAND
		},{
			id:32,
			n:"Sand",
			p:1,
			s:1,
			img:37,
			icon:40,
			lowType:false,
			surface:SAND

		},{
			id:33,
			n:"Ground",
			p:1,
			s:1,
			img:38,
			icon:41,
			lowType:true,
			surface:GROUND

		},{
			id:35,
			n:"Ground",
			p:1,
			s:1,
			icon:41,
			img:38,
			lowType:false,
			surface:GROUND

		},{
			id:36,
			n:"MOUNTAIN",
			p:1,
			s:1,
			icon:42,
			img:43,
			lowType:true,
			surface:MOUNTAIN

		},{
			id:37,
			n:"MOUNTAIN",
			p:1,
			s:1,
			icon:42,
			img:43,
			lowType:false,
			surface:MOUNTAIN

		}],
		blocks:null
	},

	/**
	 * All types of players.
	 */
	players:[{
		id:1,
		color:"#ff0000",
		name:"Red"

	},
	{
		id:2,
		color:"#0000cc",
		name:"Blue"
	}],
	/**
	 * All types of animations.
	 */
	animationImages:[{
		id:1,
		name:"test",
		animFPS:40,
		duration:0,
		reateAParentDiv:false,
		repetition:false,
		imagesUrl:{
			1:"./assets/animation/test/1.png",
			2:"./assets/animation/test/2.png",
			3:"./assets/animation/test/3.png",
			4:"./assets/animation/test/4.png",
			5:"./assets/animation/test/5.png",
			6:"./assets/animation/test/6.png",
			7:"./assets/animation/test/7.png",
			8:"./assets/animation/test/8.png",
			9:"./assets/animation/test/9.png",
			10:"./assets/animation/test/10.png",
			11:"./assets/animation/test/11.png",
			12:"./assets/animation/test/12.png",
			13:"./assets/animation/test/13.png",
			14:"./assets/animation/test/14.png",
			15:"./assets/animation/test/15.png",
			16:"./assets/animation/test/16.png",
			17:"./assets/animation/test/17.png",
			18:"./assets/animation/test/18.png",
			19:"./assets/animation/test/19.png",
			20:"./assets/animation/test/20.png",
			21:"./assets/animation/test/21.png",
			22:"./assets/animation/test/22.png",
			23:"./assets/animation/test/23.png",
			24:"./assets/animation/test/24.png",
			25:"./assets/animation/test/25.png",
			26:"./assets/animation/test/26.png",
			27:"./assets/animation/test/27.png",
			28:"./assets/animation/test/28.png",
			29:"./assets/animation/test/29.png",
			30:"./assets/animation/test/30.png",
			31:"./assets/animation/test/31.png",
			32:"./assets/animation/test/32.png",
			33:"./assets/animation/test/33.png",
			34:"./assets/animation/test/34.png",
			35:"./assets/animation/test/35.png",
			36:"./assets/animation/test/36.png",
			37:"./assets/animation/test/37.png"
		}
	},{
		id:2,
		name:"explosion",
		animFPS:100,
		duration:6,
		reateAParentDiv:false,
		repetition:false,
		imagesUrl:{
			1:"./assets/animation/explosion/1.png",
			2:"./assets/animation/explosion/2.png",
			3:"./assets/animation/explosion/3.png",
			4:"./assets/animation/explosion/4.png",
			5:"./assets/animation/explosion/5.png",
			6:"./assets/animation/explosion/6.png"
		}
	},{
		id:3,
		name:"explosion2",
		animFPS:10,
		duration:0,
		reateAParentDiv:true,
		repetition:true,
		imagesUrl:{
			1:"./assets/animation/explosion/1.png",
			2:"./assets/animation/explosion/2.png",
			3:"./assets/animation/explosion/3.png",
			4:"./assets/animation/explosion/4.png",
			5:"./assets/animation/explosion/5.png",
			6:"./assets/animation/explosion/6.png"
		}
	}]
};

class Config {
	constructor() {
		this.typesById = {};
		this.playersById = {};
		this.imgById = {};
		this.mapBlockTypesById = {};
		this.units = [];
		this.buildings = [];
		this.shells = [];
		this.players = [];
		this.mapBlockTypes = [];
		this.mapBlocks = [];
		this.animationImages = [];
		this.animById = [];
		this.resources = [];
	}
}
/**
 *Id all images.
 */
Config.prototype.imgById = {};
/**
 *URL of all images.
 */
Config.prototype.images = [];
/**
 *The counter of loaded images.
 */
Config.prototype.imgsLoaded = 0;


/**
 *Id of all types of objects.
 */
Config.prototype.typesById = {};
/**
 *Id all players.
 */
Config.prototype.playersById = {};
/**
 *All types of vehicles / infantry / aviation
 */
Config.prototype.units = [];
Config.prototype.shells = [];
/**
 *All types of buildings.
 */
Config.prototype.buildings = [];
/**
 *All types of players.
 */
Config.prototype.players = [];
/**
 *Map width in blocks.
 */
Config.prototype.mapW = 0;
/**
 *Map height in blocks.
 */
Config.prototype.mapH = 0;
/**
 *All blocks of map.
 */
Config.prototype.mapBlocks = [];
/**
 *All types of blocks map.
 */
Config.prototype.mapBlockTypes = [];
/**
 *Id map of all the blocks.
 */
Config.prototype.mapBlockTypesById = {};
Config.prototype.animationImages = [];
Config.prototype.animById = {};
Config.prototype.resourcesById = {};
Config.prototype.resources = [];
/**
 *This method includes all images.
 */
Config.prototype.onImgComplete = function(){
	this.imgsLoaded++;
	if(this.imgsLoaded >= this.images.length){
		getEl('welcomeDiv').style.display='block';
	}
}
/**
 *This method fills the arrays of the desired data.
 *@param data - configData
 */
Config.prototype.parseData = function(data){
	var i;
	var bt;
	if(data.images && !isNaN(data.images.length)){
		var onImgCompleteFunc = getClosureInstanceFunc(this, this.onImgComplete);
		this.images = [];
		this.imgsLoaded = 0;
		for (i = 0; i < data.images.length; i++) {
			this.images.push(0);
			bt = new ImageType(data.images[i], onImgCompleteFunc);
			this.imgById[bt.id] = bt;
			this.images[i] = bt;
		}
	}

	if(data.buildings && !isNaN(data.buildings.length)){
		for (i = 0; i < data.buildings.length; i++) {
			bt = new FactoryType(data.buildings[i]);
			this.typesById[bt.id] = bt;
			this.buildings.push(bt);
		}
	}


	if(data.units && !isNaN(data.units.length)){
		for (i = 0; i < data.units.length; i++) {
			bt = new UnitType(data.units[i]);
			this.typesById[bt.id] = bt;
			this.units.push(bt);
		}
	}
	if(data.shells && !isNaN(data.shells.length)){
		for (i = 0; i < data.shells.length; i++) {
			bt = new ShellType(data.shells[i]);
			this.typesById[bt.id] = bt;
			this.shells.push(bt);
		}
	}

	if(data.players && !isNaN(data.players.length)){
		for (i = 0; i < data.players.length; i++) {
			bt = new PlayerType(data.players[i]);
			this.playersById[bt.id] = bt;
			this.players.push(bt);
		}
	}
	if(data.animationImages && !isNaN(data.animationImages.length)){
		for (i = 0; i < data.animationImages.length; i++) {

			this.animationImages.push(0);
			bt = new AnimationType(data.animationImages[i]);
			//bt = new ImageType(data.images[i], onImgCompleteFunc);
			this.animById[bt.id] = bt;
			this.animationImages[i] = bt;
		}
	}
	if(data.map){
		var m = data.map;
		this.mapW = m.w;
		this.mapH = m.h;

		if(m.blockTypes && !isNaN(m.blockTypes.length)){
			for (i = 0; i < m.blockTypes.length; i++) {
				bt = new BlockType(m.blockTypes[i]);
				this.mapBlockTypesById[bt.id] = bt;
				this.mapBlockTypes.push(bt);
			}
		}
		if(!m.blocks){
			var xs;
			for (var x = 0; x < this.mapW; x++) {
				xs = [];
				this.mapBlocks.push(xs);
				for (var y = 0; y < this.mapH; y++) {
					// id of blocktype
					xs[y] = 33;
				}
			}
		}
	}

}

export { configData, Config };
