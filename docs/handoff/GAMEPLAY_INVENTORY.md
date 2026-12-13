# Gameplay Inventory

Statuses distinguish implementation from verification. “Working” means the current code path and its associated test or limited browser check exist; it does not mean complete release acceptance.

| Feature | Purpose / current behavior | Status | Source | Verification / dependency / limitation |
|---|---|---|---|---|
| Title modes | Select full game or one of four role journeys; per-mode save offers resume/new game | WORKING | `src/game/scenes/MainMenu.ts`, `src/game/state/WorldSave.ts` | Browser title and focused-mode start observed; save-slot isolation test passes. |
| MOBI | Player avatar; sole moving character | WORKING, placeholder | `src/game/characters/Mobi.ts`, `src/game/scenes/WorldScene.ts` | Keyboard movement exists; no sprite animation; art is procedural. |
| Camera | Smooth follow of MOBI across 1600x1120 maps | WORKING | `src/game/scenes/WorldScene.ts` | Browser movement smoke; no camera bounds testing on every exit. |
| Collision | Radius/rectangle overlap for selected Town Square/Town Hall obstacles | PARTIAL | `WorldScene.ts`, `TownSquare.ts`, `TownHall.ts` | Not Phaser physics; every prop/borough is not collision-authored. Obstacle list can accumulate on re-entry. |
| Scene routing | Hub edges route to four boroughs; borough exit returns; Town Hall enters by interaction | WORKING | `src/game/state/WorldMap.ts`, `WorldScene.ts`, area scenes | Browser smoke saw Town Square/Riverside and Town Hall in earlier work; no full route timing this checkpoint. |
| Stationary cast | Mayor Marlowe, Eleanor, Nina, Devon, Sarah Vale, Grace Willow are data records | PARTIAL | `GameContent.ts`, `WorldScene.ts` | Stationary placeholder rendering/registration. Mayor intro observed; Eleanor appears in the current smoke. Not all character branches manually tested. |
| Dialogue | Conditional, branching choice nodes; mouse, number keys, arrow/Enter/Space, E close for simple feedback, Escape | PARTIAL | `DialogueEngine.ts`, `DialogueBox.ts`, `WorldScene.ts` | Engine branching tests pass. Browser observed Mayor intro. Selection/runtime across every branch has not been fully exercised. |
| Quests | Festival main quest and four borough quests; objective events and connection rewards | WORKING AT LOGIC LEVEL | `GameContent.ts`, `QuestEngine.ts`, `GameEvents.ts` | Tests cover four-of-four, focused isolation, retries and idempotent completion. Full journey UI not end-to-end tested. |
| Utility belt | Five canonical tool families; select current placeholder mode, persist selection | PARTIAL | `ToolCatalog.ts`, `UtilityBelt.ts`, `GameContent.ts` | Selection logic tested. No official device assets, functionality or product claims. Sprocket is currently a placeholder, not a challenge tool. |
| Product experiences | Townica Discovery, Data Diamonds Market Review, neutral Commercial Prospecting report, Giving Stories Festival Match | PARTIAL | `GameContent.ts`, `CommunityConnectionMinigamePanel.ts`, `WorldScene.ts` | Four challenge handlers exist. Automated tests cover framework results, not challenge-panel correctness. Commercial Prospecting is explicitly neutral pending ACC mapping; fictional scenarios are draft demo content. |
| Community Connection Meter | Four borough icons/colors and full/focused counts | PARTIAL | `ProgressHud.ts`, `GameState.ts` | UI updates from saved connection booleans; not all 0/4→4/4 visuals or persistence paths manually checked. Objective hint can be stale by scene. |
| Festival progression | Connections set on quest completion; full readiness requires all four; Town Square decorations are independent overlays | WORKING AT LOGIC LEVEL | `QuestEngine.ts`, `GameSession.ts`, `TownSquare.ts` | Four-connection logic is tested. Full festival physical walk/prop visibility/finale not manually completed. |
| Victory | Full Community Champion panel; four focused role cards | IMPLEMENTED, NOT FULLY VERIFIED | `VictoryPanel.ts`, `WorldScene.ts` | Full/focused condition logic is present. Focused panels and post-victory buttons not all manually exercised. Toolkit button currently opens the belt rather than a concise used-tools explanation. |
| Achievements | Event-driven Phase 2 achievement definitions, persisted IDs | PARTIAL | `AchievementSystem.ts`, `GameContent.ts`, `TownHall.ts` | Engine definitions present; not all reward paths/renderings manually tested. |
| Save/load | Separate `cc:v2:<modeId>` slots; full-mode migration from old keys; saved mode/scene/position/connections/quest/tool/flags | WORKING AT LOGIC LEVEL | `WorldSave.ts`, `GameState.ts`, `GameSession.ts` | Automated migration/corruption/full-state/mode isolation tests pass. Browser scenario resume not repeated here. |
| Dialogue/quest journal | Shows active/available/completed objectives and discoveries | PARTIAL | `QuestJournal.ts` | Component renders from engine state; Phase 2 wording may still contain earlier prototype wording. |
| Test suite | Node built-in tests; compiled logic subset | WORKING | `tests/game-systems.test.cjs`, `tsconfig.tests.json` | 13 tests pass. It does not instantiate Phaser UI. |

## Controls

- WASD/arrows: walk.
- E: interact.
- I: toggle belt; select device with 1-5 or mouse.
- J: journal.
- Dialogue: choices with 1-4/mouse, arrows + Enter/Space; Escape closes.
- Challenge overlay: numeric/mouse choices; Escape cancels.