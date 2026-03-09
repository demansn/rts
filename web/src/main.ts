import * as globals from './globals';
import { initDomRefs, setConfig, setPc, setMap, setServer, setPlayer, setShellC, setFirstTank, setDetectorManager, setShopMenu, setInfo } from './globals';

// Foundation
import './utils/MathUtils';
import { floor, random, round } from './utils/MathUtils';
import { getEl } from './view/UIController';

// Config & Types
import { Config, configData } from './model/config/Config';
import { PlaybackController } from './model/core/PlaybackController';
import { LevelMap } from './model/level/LevelMap';
import { ServerProxy } from './model/net/ServerProxy';
import { DetectorManager } from './model/gameobjects/DetectorManager';
import { Player } from './model/gameobjects/Player';
import { ControllerShells } from './model/gameobjects/weapon/ControllerShells2';
import { Factory } from './model/gameobjects/buildings/Factory';
import { MainFactory } from './model/gameobjects/buildings/MainFactory';
import { PowerPlant } from './model/gameobjects/buildings/PowerPlant';
import { FactoryMenu } from './view/menu/FactoryMenu';
import { PlayerInfoView } from './view/menu/PlayerInfoView';
import { UserInputListener } from './activeObjects/userInputController/UserInputListener';
import { initListeners } from './activeObjects/userInputController/UserInputController_';
import { DEBUG, setInfo as setInfoLog, Logger } from './utils/DebugInfo';
import { extendClass } from './utils/AdditionalFunctions';
import { ActiveObject } from './model/gameobjects/ActiveObject';
import { AnimationController } from './view/AnimationController';

// Fix circular dependency: AnimationController extends ActiveObject
extendClass(ActiveObject, AnimationController);

// Initialize DOM references
initDomRefs();

// Create Logger now that DOM refs are ready
if(globals.isLoggerEnabled){
	globals.setLogger(new Logger());
}

// Create and register singletons
setDetectorManager(new DetectorManager());
setConfig(new Config());
setPc(new PlaybackController());
setMap(new LevelMap());
setServer(new ServerProxy());
setShopMenu(new FactoryMenu());
setInfo(new PlayerInfoView());

var objAmount = 2;

DEBUG("v.47", "#00FF00");

// parsing config on background
if(globals.isLoggerEnabled){
	setInfoLog("parsing config data...");
}
getEl('welcomeDiv').style.display='none';
globals.config.parseData(configData);
if(globals.isLoggerEnabled){
	setInfoLog("ready");
}

function initScene(){
	getEl('welcomeDiv').style.display='none';
	globals.mainViewDiv.style.visibility='visible';

	if(globals.isLoggerEnabled){
		setInfoLog("Map initialization...");
	}
	setTimeout(fillMap, 10);
}
function fillMap(){
	var map = globals.map;
	var config = globals.config;
	// заполняем карту
	// указуем размер
	map.width = config.mapW;
	map.height = config.mapH;
	if(map.oldW != map.width){
		map.oldW = map.width;
		globals.levelViewDiv.style.width = (map.width*map.blockSize)+"px";
	}
	if(map.oldH != map.height){
		map.oldH = map.height;
		globals.levelViewDiv.style.height = (map.height*map.blockSize)+"px";
	}
	// создаем блоки
	var x, y;
	for (x = 0; x < map.width; x++) {
		for (y = 0; y < map.height; y++) {
			map.addBlock(x, y, config.mapBlockTypesById[config.mapBlocks[x][y]]);
		}
	}
	// generating neighbors for each block in map
	for (x = 0; x < map.width; x++) {
		for (y = 0; y < map.height; y++) {
			map.getBlock(x, y).initNeighbors();
		}
	}

	//идем к главному заводу
	if(globals.isLoggerEnabled){
		setInfoLog("creating Main Factory...");
	}
	setTimeout(createMainFactory, 10);
}

setPlayer(new Player(globals.config.players[1]));
globals.pc.addActiveObject(globals.player);
setShellC(new ControllerShells());
globals.pc.addActiveObject(globals.shellC);

function setRandomTarget(tank){
	var bc = globals.map.getBlock(floor(random()*globals.map.width), floor(random()*globals.map.height)).rect.center;
	tank.setTargetCoords(bc.x, bc.y);
	setTimeout(setRandomTarget, round(random()*5000+3500), tank);
}
function createControlls(){
	var sc = new ControllerShells();
	globals.pc.addActiveObject(sc);
}
function createTanks(){
	// создаем танки
	var aon;
	for (var i = 0; i < objAmount; i++) {
		aon = globals.config.units[0].createInstanse();
		if(i == 0){
			setFirstTank(aon);
		}
		var sbc = globals.map.getBlock(i, 0).rect.center;
		aon.setPosition(sbc.x, sbc.y);
		createControlls();
		globals.pc.addActiveObject(aon);

		if(i > 0) {
			aon.setTargetObject(globals.firstTank);
		}
	}
	setRandomTarget(globals.firstTank);
	//идем к сцене
	if(globals.isLoggerEnabled){
		setInfoLog("tanks created.");
	}
	setTimeout(startScene, 10);
}
function createFactory(){
	var fact = new Factory(globals.config.typesById[2]);
	var pos = globals.map.getBlock(5,5).rect.center;
	fact.setPosition(pos.x,pos.y);
	globals.pc.addActiveObject(fact);

	//идем к танкам
	if(globals.isLoggerEnabled){
		setInfoLog("creating tanks...");
	}
	setTimeout(createTanks, 10);
}

function createMainFactory(){
	var mainFact = new MainFactory(globals.config.typesById[1]);
	var pos = globals.map.getBlock(10,5).rect.center;
	mainFact.setPosition(pos.x,pos.y);
	globals.pc.addActiveObject(mainFact);

	//идем к электростанции
	if(globals.isLoggerEnabled){
		setInfoLog("create Valuable Factory...");
	}
	setTimeout(createPowerPlant, 10);
}
function createPowerPlant(){
	var valFact = new PowerPlant(globals.config.typesById[3]);
	var pos = globals.map.getBlock(25,25).rect.center;
	valFact.setPosition(pos.x,pos.y);
	globals.pc.addActiveObject(valFact);

	//идем к заводу
	if(globals.isLoggerEnabled){
		setInfoLog("creating Factory...");
	}
	setTimeout(createFactory, 10);
}

function startScene(){
	globals.server.connect();
	if(globals.isLoggerEnabled){
		setInfoLog("Objects amount: "+globals.pc.activeObjects.length.toString()+"<BR><HR>");
	}
// запускаем сцену после коннекта
}
initListeners();

new UserInputListener({targetHTMLElement: globals.mapLayerDiv, elementListeningUserInput: document});

// Expose initScene to HTML onclick handler
(window as any).initScene = initScene;
