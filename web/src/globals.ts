// globals.ts — mutable global state references
// Populated during initialization in main.ts

// Singletons
export let pc: any;
export let config: any;
export let map: any;
export let server: any;
export let player: any;
export let shellC: any;
export let firstTank: any;
export let detectorManager: any;
export let shopMenu: any;
export let info: any;
export let logger: any;
export let mapEdit: any;

export function setPc(val: any) { pc = val; }
export function setConfig(val: any) { config = val; }
export function setMap(val: any) { map = val; }
export function setServer(val: any) { server = val; }
export function setPlayer(val: any) { player = val; }
export function setShellC(val: any) { shellC = val; }
export function setFirstTank(val: any) { firstTank = val; }
export function setDetectorManager(val: any) { detectorManager = val; }
export function setShopMenu(val: any) { shopMenu = val; }
export function setInfo(val: any) { info = val; }
export function setLogger(val: any) { logger = val; }
export function setMapEdit(val: any) { mapEdit = val; }

// DOM refs
export let mainViewDiv: HTMLElement;
export let levelViewDiv: HTMLElement;
export let mapBlocksLayerDiv: HTMLElement;
export let mapLayerDiv: any;
export let aosLayerDiv: HTMLElement;
export let logViewDiv: HTMLElement;
export let logInfoPicksDiv: HTMLElement;

export function initDomRefs() {
  mainViewDiv = document.getElementById("mainView")!;
  levelViewDiv = document.getElementById("levelView")!;
  mapBlocksLayerDiv = document.getElementById("mapBlocksLayer")!;
  mapLayerDiv = document.getElementById("mapLayer")!;
  aosLayerDiv = document.getElementById("aosLayer")!;
  logViewDiv = document.getElementById("logView")!;
  logInfoPicksDiv = document.getElementById("logInfoPicks")!;
}

// Debug flags
export let isDebugView = true;
export let showBuildingState = true;
export let isLoggerEnabled = true;
export let isTraceEnabled = true;

export function setIsDebugView(val: boolean) { isDebugView = val; }
export function setIsLoggerEnabled(val: boolean) { isLoggerEnabled = val; }
export function setIsTraceEnabled(val: boolean) { isTraceEnabled = val; }
