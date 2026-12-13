# Gameplay Systems

## Runtime Ownership

`GameSession` is the shared source of player progress. It owns `GameState`, a typed `GameEventBus`, `QuestEngine`, `DialogueEngine`, `ToolSelection`, `MinigameFramework`, and `AchievementSystem`. Phaser scenes render the state and emit events; quest rules do not live in object renderers.

The saved state includes schema version, scene and player position, quest status, objective progress, quest items, selected tool and mode, unlocked modes, discovered locations, world flags, and achievements. `WorldSave` migrates the former scene/position save and tolerates malformed values. Saves stay in browser local storage.

## Events

Emit a typed `GameEvent` for character interaction, location visit, object interaction, dialogue choice, tool selection, minigame result, quest start/completion, discovery, or world-flag change. `QuestEngine` maps those event IDs to matching objectives. Only successful minigame results advance objectives. Listener registrations return an unsubscribe function; scenes unsubscribe on shutdown.

## Dialogue and Quests

Dialogue data uses stable conversation, node, character, and choice IDs. Conditions include quest available/active/completed, world flags, and selected tools. Choice effects can start quests, set flags, or unlock discoveries. `DialogueBox` handles pointer selection and keyboard selection; world movement is suspended while a modal is open. I can open the utility belt during dialogue without closing it.

Quests support main, supporting, and optional types, prerequisites, typed objectives, rewards, unlock flags, and locked/available/active/completed states. `QuestJournal` displays active objectives, available and completed quests, discoveries, and the festival requirement. The four approved borough main-quest IDs are registered as gates, but no story definitions are authored yet.

## Tools and Minigames

`GameContent.ts` is the canonical source for five device IDs and their placeholder modes; `ToolCatalog.ts` implements selection/unlock behavior. The utility belt supports keyboard/mouse selection and records the selected tool/mode. Minigame definitions may list compatible tool IDs; a mismatch gives recoverable feedback and leaves the player free to choose again. Labels explicitly state that modes are placeholders; they do not imply product functionality.

`MinigameFramework` owns generic launch metadata and structured success/retry/cancelled results. `CategoryMatchPanel` is only the test UI/rule implementation. A future minigame supplies a separate panel/rule and returns the same result contract. Cancelling or retrying never completes a quest objective.

## World State and Celebration

World objects declare an asset reference/status, location, coordinates, optional interaction, collision, and flag/quest visibility condition. Object visibility changes independently of background and character layers. The test quest adds a small placeholder decoration. The festival finale requires completion of all four borough main quests; it sets a persistent flag and achievement and leaves the player in the explorable world. Without the approved story package, the finale remains correctly locked.

## Test Fixture

Town Square contains a stationary `[TEST] Festival helper` and `[TEST] Category table`. Speak to the helper, choose “Sure, let us try it,” select one of the five placeholder devices with I and 1-5, then approach the table and press E. Choose a matching card with pointer or 1-3. Wrong answers can be retried; success updates the journal, world flag, achievement, and Town Square decoration. Reopening the helper after success uses a different test line. All fixture IDs/data are grouped in `GameContent.ts` and can be removed as one package.

## Controls

- WASD or arrows: move
- E: interact, confirm a dialogue with no choices, or close generic feedback
- 1-4 / arrows / Enter / mouse: choose dialogue
- I: open/close utility belt; 1-5 or mouse selects a device
- J: open/close journal
- Escape: close current menu/dialogue or cancel a minigame