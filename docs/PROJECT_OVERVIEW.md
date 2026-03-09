# RTStr_old — описание проекта

## TL;DR

Проект состоит из:

- **Web-клиента** в `web/` — браузерная RTS-«песочница» на ванильном JS с глобальными синглтонами и циклом симуляции по тикам.
- **Простого HTTP static-сервера** на Node в корне (`index.mjs`), который должен отдавать `index.html` и ассеты.
- **Java-сервлетов** в `src/java/dst/rts/` — исторический backend, который синхронизирует команды/тики (протокол почти зеркалит JS).

## Быстрый запуск (как есть сейчас)

- **Web**: открыть `web/index.html` в браузере.
- **Node server**: `npm run start` запускает `index.mjs`, но он пытается отдавать `./index.html` из корня проекта — в дереве есть `web/index.html`, а корневого `index.html` нет. Если хочешь запуск через Node — нужно либо копировать/линковать `web/index.html` в корень, либо менять пути в `index.mjs`.

## Структура репозитория (верхний уровень)

- `package.json` — Node-метаданные, `npm run start` запускает `node index.mjs`.
- `package-lock.json` — lockfile.
- `index.mjs` — минимальный HTTP server для статики (html/js/css/json/png/jpg/wav).
- `spack.config.js` — сборка через `@swc/core/spack`: `web/src/index.js` → `web/dist/index.js`.
- `@types/index.d.ts` — минимальные TS-типы для части глобальных сущностей (AO/PlaybackController/UserInputController).
- `src/java/dst/rts/*.java` — сервлеты/модель для командной синхронизации.
- `web/` — фронтенд (страница, исходники, ассеты, dist).
- `node_modules/` — зависимости (не часть проекта).

## Web-клиент (`web/`)

### Входная точка и HTML

- `web/index.html`
  - Статическая страница.
  - **Критично**: грузит десятки файлов **через `<script src="src/...">`** напрямую (не модульная сборка).
  - Содержит DOM-слои: `#mainView`, `#levelView`, `#mapBlocksLayer`, `#aosLayer`, UI: `#MenuView`, `#RadarView`, `#MenuMapEditView`, лог-панели.

- `web/src/main.js`
  - Скрипт инициализации сцены.
  - Последовательность: `config.parseData(configData)` → `initScene()` → `fillMap()` → цепочка `createMainFactory()` → `createPowerPlant()` → `createFactory()` → `createTanks()` → `startScene()` (подключение сервера).
  - Создаёт активные объекты и добавляет в `pc` (PlaybackController).

- `web/src/index.js`
  - Сейчас содержит только `console.log('adfs');`.
  - Это **entry для сборки** (`spack.config.js`), но **не используется** страницей `web/index.html` (там прямые `<script>`).

### Игровой цикл / симуляция

- `web/src/model/core/PlaybackController.js`
  - Центральный «движок» тиков/кадров: хранит `activeObjects`, `stepDuration`, тайминг и дельты.
  - Главный цикл: `onInterval()`:
    - считает FPS/лог,
    - пока можно — делает шаги симуляции: `checkOnceFunctions()` → `stepActiveObjects()` → удаления,
    - затем анимация `animateActiveObject()`,
    - вызывает `server.onInterval()` по таймеру,
    - планирует следующий `setTimeout(...)`.
  - Паттерн: **ActiveObject** должен иметь `step(step)` и опционально `animate()`.

- `web/src/model/core/OnceAction.js`
  - Отложенные действия по тикам (используется через `pc.once(...)` / `pc.doAtStep(...)`).

### Конфигурация типов/карт/ресурсов

- `web/src/model/config/Config.js`
  - Держит `configData` (встроенный JSON-like объект) и глобальный `config = new Config()`.
  - `config.parseData(configData)` создаёт `ImageType`, `FactoryType`, `UnitType`, `ShellType`, `PlayerType`, `AnimationType`, `BlockType`, заполняет `typesById`, `mapBlockTypesById`, и т.д.
  - Генерация карты: если `map.blocks` отсутствует — создаёт `mapBlocks` и заполняет дефолтным типом.

- `web/src/model/config/*.js`
  - `*Type.js` — классы-обёртки над элементами `configData` (юниты/здания/снаряды/клетки/анимации/картинки/игроки).
  - `properties.js` — флаги поведения UI/дебага (`isDebugView`, `showBuildingState`).

### Игровые сущности

- `web/src/model/gameobjects/GameObject.js` — базовая сущность (позиция/размер/общие поля).
- `web/src/model/gameobjects/ActiveObject.js` — активный объект (имеет `step`, участвует в `PlaybackController`).
- `web/src/model/gameobjects/Player.js` — игрок (тип берётся из `config.players`).
- `web/src/model/gameobjects/DetectorManager.js`, `IDetectable.js` — обнаружение/видимость (по названию и usage).

Поддиректории:

- `web/src/model/gameobjects/buildings/` — здания (`MainFactory`, `Factory`, `PowerPlant`, `Radar`, `Wall`, турели…).
- `web/src/model/gameobjects/units/` — юниты (`Tank`, `TankFast`, `CollectorResources`, интерфейс `IUnit`).
- `web/src/model/gameobjects/weapon/` — управление оружием/снарядами (`WeaponController`, `ControllerShells*`).
- `web/src/model/gameobjects/types/` — enum/категории (`GameObjectType`, `TypeUnit`, `TypeBuilding`).

### Уровень / карта

- `web/src/model/level/LevelMap.js` — структура карты (сетка блоков).
- `web/src/model/level/LevelMapBlock.js` — клетка/блок карты (есть `initNeighbors()`; используется при `fillMap()`).
- `web/src/model/level/Surface.js` — тип поверхности.
- `web/src/model/level/Resource.js` — ресурсы (и/или спрайты/контроллеры ресурсов в сцене).

### Ввод пользователя

- `web/src/activeObjects/userInputController/UserInputListener.js` — слушает события ввода (создаётся в `web/src/main.js`).
- `web/src/activeObjects/userInputController/UserInputController.js` / `UserInputController_.js` — обработка/трансформация ввода.
- `web/src/activeObjects/userInputController/checkMapMovement.js` — логика перемещения карты/камеры (вызывается из `pc.run()`).

### UI / View

- `web/src/view/UIController.js` — координатор UI-слоёв (создаётся/используется через глобальные ссылки в DOM).
- `web/src/view/AnimationController.js` — управление анимациями.
- `web/src/view/menu/*` — меню фабрик/юнитов/инфо/радар.
- `web/src/view/mapEditMenu/*` — UI редактора карты (кнопки, тулзы, попап).

### Utils

- `web/src/utils/AdditionalFunctions.js` — общие хелперы (в т.ч. `getEl(...)`, `getClosureInstanceFunc(...)` по факту usage).
- `web/src/utils/MathUtils.js`, `Rectangle.js` — математика и геометрия.
- `web/src/utils/PathFinder.js` — pathfinding.
- `web/src/utils/DebugInfo.js` — отладочный лог/оверлей.
- `web/src/utils/MapEdit.js` — операции редактирования карты.

### Сеть / синхронизация

- `web/src/model/net/ServerProxy.js`
  - Сбор/отправка команд клиента (`commandsToSend`) и применение подтверждённых команд.
  - По умолчанию использует `OfflineConnection` (в коде строка с `AJAXConnection` закомментирована).
  - Протокол пакета:
    - Отправка: команды конкатенируются через `DELIM_CMD = "_"`.
    - Команда содержит аргументы после `DELIM_CMD_ARGS = "*"`.
    - При приёме сервер отдаёт:
      - `ct` (current tick),
      - `et` (execute tick),
      - `f` (updateFrom / позиция),
      - `d` (список команд строкой через `_`).
  - Применение: `applyCommands(this.approvedCommands)` (функция должна быть в глобале).

- `web/src/model/net/connections/`
  - `OfflineConnection.js` — локальная «псевдо-сеть» (для сингл/демо режима).
  - `AJAXConnection.js` — HTTP поллинг к сервлету (для мульти/клиент-сервер режима).

- `web/src/model/net/commands/NetworkCommands.js`
  - Слой кодирования/декодирования команд (строки с разделителями).

## Java backend (`src/java/dst/rts/`)

Это компактная серверная часть на сервлетах, синхронизирующая команды по времени.

- `src/java/dst/rts/Game.java`
  - Держит разделители (`DELIM_CMD`, `DELIM_CMD_ARGS`, …) в том же стиле, что JS.
  - `addCommandsAtTick(tick, cmds)` — нормализует команды: каждая команда имеет относительный тик, который превращается в абсолютный (`tick + offset`) и кладётся в `commands`.

- `src/java/dst/rts/GameManager.java`
  - Глобальный реестр игр: `gamesById`.

- `src/java/dst/rts/GameCommands.java`
  - Главный endpoint (servlet):
    - `a=i` — init game: создаёт/ресетит `Game`, отдаёт параметры синхронизации (`sd` stepDuration, `cd` callDelay, `rps`, `w` ticksToWait, `g` gameId).
    - `a=u` — update: принимает `d` (команды), `f` (индекс обновления), считает `curTick`, `executeTick`, добавляет команды, возвращает новые команды из буфера.
  - Ответы — JS-объект-лайк строка (не строгий JSON: ключи без кавычек).

- `src/java/dst/rts/TestCharsServlet.java`
  - Тестовый сервлет (эхо параметра + html).

## Архитектурные примеры (коротко, но конкретно)

### 1) Старт сцены и прогрев карты

Поток в браузере:

1. `web/index.html` грузит `src/model/config/Config.js` и `src/main.js`.
2. `web/src/main.js`:
   - `config.parseData(configData)` → поднимает типы/ресурсы/карту.
   - `initScene()` → `fillMap()`:
     - `map.addBlock(x,y, ...)` для каждого блока,
     - `initNeighbors()` для каждого блока.
   - Затем создаются `MainFactory` → `PowerPlant` → `Factory` → `Tank*` и регистрируются в `pc`.

### 2) Цикл симуляции (тики) и анимация

`pc.run()` → `PlaybackController.prototype.onInterval()`:

- while `!paused && !isMomeventUpToTime() && server.maxClientStep > pc.step`:
  - `pc.step++`
  - `checkOnceFunctions(...)`
  - `stepActiveObjects()` (каждый AO получает `ao.step(step)`)
  - отложенное удаление AO
- `animateActiveObject()` (если у AO есть `animate`)
- `server.onInterval()` по таймеру (пакеты команд)
- план следующего кадра `setTimeout(...)`

### 3) Сетевой режим (polling) vs offline

- **Offline**: `ServerProxy` использует `OfflineConnection`, команды применяются локально.
- **AJAX**: при включении `AJAXConnection` клиент будет поллить Java-сервлет `GameCommands`:
  - клиент отправляет пакет команд (строка через `_`)
  - сервер отвечает `ct/et/f/d`
  - клиент смещает относительные тики команд и вызывает `applyCommands(...)`
  - `pc.extraSteps` выравнивает рассинхрон по тикам (ускорение/замедление догоняющим режимом)

## Что стоит знать (состояние проекта)

- `spack.config.js` настраивает сборку `web/src/index.js` → `web/dist/index.js`, но `web/index.html` этот бандл не использует.
- `index.mjs` стартует static server из корня и ожидает `./index.html`, тогда как рабочий HTML лежит в `web/index.html`.

