# Technical Architecture

## Runtime and Scenes

`src/main.ts` mounts the Phaser game into `game-container`. `src/game/main.ts` uses Phaser AUTO renderer, 960x640 logical resolution, pixel-art rendering and FIT scaling. Active scene order is Boot → MainMenu → TownSquare, TownHall and four borough scenes. `Game.ts`, `Preloader.ts`, `GameOver.ts` are retained legacy files; they are not in the active scene list.

`WorldScene` owns common world behavior and three independent containers: background, objects, characters. `TownSquare`/`TownHall` supply area props and interactions. `RegionScene` is the lightweight borough subclass. Town Square is the navigation hub; its west/east/south/north edges map to Riverside/MainStreet/FinancialDistrict/CivicGardens, with borough edges mapped back to Town Square. Town Hall entry is an explicit interaction.

## Player, Input, Collision

`Mobi` is a Phaser container with procedural Graphics. `WorldScene.update` normalizes four-direction movement, applies speed and per-axis rectangle collision, runs edge transitions, prompts and autosaves. The camera follows MOBI with lerp. Obstacles are handwritten scene rectangles, not physics bodies. Stationary characters are registered from `ALL_CHARACTERS` and placed in the character layer. A scene-scoped keyboard listener is disposed at shutdown; it handles E/Escape/numeric modal choices. Movement remains in the frame update and is suspended while a modal is open.

## State and Saves

`GameSession` is a singleton that holds a stable `GameState` object and references to event, quest, dialogue, tool, minigame and achievement services. `setMode` mutates the state object in place so those services retain their references. `WorldSave` uses `cc:v2:<modeId>` for five distinct mode slots; old `acc-town-save-v2`/`acc-town-save-v1` data migrates into full mode. Browser storage errors return a fresh state or save-failed event; no remote/account sync exists.

Game state stores `modeId`, scene and MOBI coordinates, connections, victory flag, quest/objective state, quest items, selected tool/mode, unlocked modes, discoveries, flags and achievement IDs. `GameSession.persist` writes JSON and emits save success/failure.

## Content and Dialogue

`GameContent.ts` contains interfaces, core catalogs, Phase 2 definitions and validation. `CONTENT_PACKAGES` currently registers core and Phase 2 packages; the older `[TEST]` constants remain in the file but the test package is not registered at runtime. Dialogue nodes reference character IDs. `DialogueEngine` evaluates conditions (`quest_completed`, active/available, world flag, selected tool), emits choice events, and applies quest/flag/discovery effects. Phaser presentation lives in `DialogueBox`.

Several Phase 2 lines are directly authored in data as requested, but the challenge panel switches on minigame IDs and hardcodes its step behavior. Adding a new minigame still requires panel code, so the data-driven minigame acceptance criterion is not fully met.

## Quests, Events, Connections

`GameEventBus` publishes typed interactions, visits, dialogue choices, tools, minigame results, quest lifecycle, discoveries, flags, and save status. `QuestEngine` maps objective types to event types, checks target IDs/prerequisites, marks objectives once, grants typed rewards, and completes quests. `connection_completed` updates one `ConnectionState` boolean. Only full mode checks all four booleans to emit `festival_ready`; focused mode emits `journey_complete` for its selected quest. Focused mode also prevents starting/listing other borough quests.

`ProgressHud` reads the four booleans and mode, renders colored glyphs/counts, and gives route text. It hides count/objective text during modal overlays. Current route hints are based on mode/progress rather than current scene, producing a stale hint inside Town Hall or after arrival; no dynamic objective arrow is implemented.

## Tools and Minigames

Tool family data is in `GameContent.ts`; `ToolCatalog` validates tool/mode and compatibility selection. `UtilityBelt` is the Phaser UI. All assets are missing and functions are clearly placeholders; tools are not verified product capabilities.

`MinigameFramework` tracks launch metadata and generic result status. `CommunityConnectionMinigamePanel` implements four ID-specific panels. `WorldScene` maps minigame IDs to required tool families, launches, and emits result events. Retry/cancel do not complete quest objectives. The framework/result event does not yet fully carry the spec's proposed `{modeId, questId, awardedFlags}` envelope throughout every stage; objective/connection behavior is provided by quest event handling instead.

## World Objects, Art, Victory

`WorldObjectDefinition` and `WorldObjectState.isWorldObjectVisible` define conditional object metadata. There is no generic package object renderer. Phase 2 celebration props use a custom Town Square object-layer event listener. Backgrounds are separate and unchanged. Approved image loading exists for `assetStatus: approved`, but current assets are placeholders/missing.

The Mayor finale is a conditional dialogue node; the full victory card follows on closing it. The focused card follows `journey_complete`. Town Hall board/journal/tool cabinet/achievement display are separate interactions.

## Coupling / Maintenance Risks

- `WorldScene` contains keyboard routing, mode-to-minigame tool mapping and victory callbacks; story progress is partly scene-coupled.
- `CommunityConnectionMinigamePanel` branches by minigame ID and owns puzzle rules; this is the clearest next modularization target after checkpoint.
- `TownSquare` owns festival decoration drawing/listener, not a general stateful object layer.
- GameSession is a module singleton, so multiple simultaneous Phaser games/sessions are unsupported.
- `WorldScene.obstacles` is not cleared on repeated `create`; revisit can duplicate collision checks.