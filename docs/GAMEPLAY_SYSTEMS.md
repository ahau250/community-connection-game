# Gameplay Systems

## Runtime Ownership

`GameSession` is the shared source of player progress. It owns `GameState`, a typed `GameEventBus`, `QuestEngine`, `DialogueEngine`, `ToolSelection`, `MinigameFramework`, and `AchievementSystem`. Phaser scenes render the state and emit events; quest rules do not live in object renderers.

The saved state includes schema version, scene and player position, quest status, objective progress, quest items, selected tool and mode, unlocked modes, discovered locations, world flags, and achievements. `WorldSave` migrates the former scene/position save and tolerates malformed values. Saves stay in browser local storage.

## Events

Emit a typed `GameEvent` for character interaction, location visit, object interaction, dialogue choice, tool selection, minigame result, quest start/completion, discovery, or world-flag change. `QuestEngine` maps those event IDs to matching objectives. Only successful minigame results advance objectives. Listener registrations return an unsubscribe function; scenes unsubscribe on shutdown.

## Dialogue and Quests

Dialogue data uses stable conversation, node, character, and choice IDs. Conditions include quest available/active/completed, world flags, and selected tools. Choice effects can start quests, set flags, or unlock discoveries. `DialogueBox` handles pointer selection and keyboard selection; world movement is suspended while a modal is open. I can open the utility belt during dialogue without closing it.

Quests support main, supporting, and optional types, prerequisites, typed objectives, rewards, unlock flags, and locked/available/active/completed states. `QuestJournal` displays active objectives, available and completed quests, discoveries, and the four-role festival requirement. The four stable borough quest IDs are implemented and complete only on successful matching minigame events. Focused modes restrict quest availability to the selected role.

## Tools and Minigames

`GameContent.ts` registers five device IDs and their placeholder modes; `ToolCatalog.ts` implements selection/unlock behavior. Townica has Discovery, Free, and MAX modes on the same tool. The utility belt supports keyboard/mouse selection and records the selected tool/mode. Minigame definitions may list compatible tool IDs; a mismatch gives recoverable feedback. No capability or pricing claim is implied.

`MinigameFramework` owns generic launch metadata and structured success/retry/cancelled results. `CommunityConnectionMinigamePanel` presents the four borough product experiences plus content-defined Sprocket, Competition Clarity, Retail Banking Market, and Viziwebs context panels. `ProductExperienceContent.ts` and `Phase3Content.ts` hold fictional records and labels. Cancelling or retrying never completes a quest objective. Phaser-rendered end-to-end flows are not covered by automated UI tests.

## World State and Celebration

World objects declare an asset reference/status, location, coordinates, optional interaction, collision, and flag/quest visibility condition. Phase 3 world interactions are data-defined and rendered independently of backgrounds. The reusable `BuildingInterior` scene hosts the one-screen bakery, florist, Chamber House, College, and Giving House rooms; `FinancialDistrict` is a one-screen Harbor Community Bank. The festival finale requires all four main quests, shows vendor/partner placeholders and character callbacks, and permits continued exploration after the victory panel.

## Test Fixture

Legacy `[TEST]` fixture constants remain in `GameContent.ts` for unit tests but are not registered in the active runtime packages. Core, Phase 2, and Phase 3 content are registered via `CONTENT_PACKAGES`.

## Controls

- WASD or arrows: move
- E: interact, confirm a dialogue with no choices, or close generic feedback
- 1-4 / arrows / Enter / mouse: choose dialogue
- I: open/close utility belt; 1-5 or mouse selects a device
- I: open/close utility belt; 1-5 or mouse selects a device; Shift+1-5 cycles that device’s modes
- J: open/close journal
- Escape: close current menu/dialogue or cancel a minigame