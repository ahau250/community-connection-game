# Community Connection: Project Handoff

Snapshot date: 2026-12-12

This document describes the current workspace implementation, not a proposed design. Content marked `[TEST]` is an internal systems fixture and is not approved ACC storyline or product content.

## Project At A Glance

- Runtime: Phaser `4.0.0` (`package.json` pins this exact version).
- Language: TypeScript `~5.7.2`, strict mode, ES2020 target, ESNext modules, bundler resolution, no emit for application checking.
- Build/dev server: Vite `^6.3.1`; the workspace lockfile is committed. Vite's configured local port is `8080`; dev server was observed on Vite `6.4.6`.
- Production bundling: Phaser is split into its own manual chunk; production config minifies with Terser.
- Game viewport: logical `960 x 640`, pixel-art mode, FIT scale, centered; HTML/CSS fit the canvas to desktop and mobile viewports. Input is keyboard/mouse; no touch controls are implemented.
- Persistence: browser `localStorage`; each Phase 2 mode uses `cc:v2:<modeId>`. Earlier `acc-town-save-v2` and `acc-town-save-v1` position/progress saves migrate into full mode.
- No new dependencies are required for tests. `npm test` compiles the logic subset and runs Node's built-in test runner.

## Folder Inventory

```text
.github/copilot-instructions.md    Future-agent project rules
docs/                              Design, art, asset, systems, schema, status, handoff docs
public/assets/                     Phaser starter bg.png and logo.png (unused)
public/favicon.png                 Starter favicon
public/style.css                   Responsive page and canvas presentation
src/main.ts                        DOM bootstrap
src/game/main.ts                   Phaser configuration and active scene registration
src/game/backgrounds/              README placeholder; no background files
src/game/characters/Mobi.ts        Procedural MOBI placeholder renderer
src/game/content/GameContent.ts    Typed catalogs, packages, test story and validation
src/game/dialogue/DialogueBox.ts   Choice-capable Phaser dialogue UI
src/game/minigames/                Test category-match panel and README
src/game/objects/InteractionRegistry.ts  Proximity interaction data/markers
src/game/quests/                   README placeholder; quest engine is in systems/
src/game/scenes/                   Active and legacy Phaser scene classes
src/game/state/                    Game state, session, routing, local save
src/game/systems/                  Event, dialogue, quest, tool, minigame, progress,
                                   achievement, and world-visibility logic
src/game/tools/product-tools/      README placeholder; no approved tools/assets
src/game/ui/                       Utility belt and quest journal
tests/game-systems.test.cjs        Nine Node behavior tests
vite/config.dev.mjs                Vite development configuration
vite/config.prod.mjs               Vite production configuration
tsconfig.json                      Application TypeScript config
tsconfig.tests.json                Emitted CommonJS subset for Node tests
package.json / package-lock.json   Scripts and locked dependency graph
```

`README.md` has an ACC Town introduction but retains the original Phaser-template guide below it. The package repository/homepage metadata also still points to the Phaser template repository; neither is used by the game runtime.

## Registered Scenes

Active scenes, in startup/navigation order:

- `Boot`: loads only character/tool assets marked approved with a non-null canonical asset reference, then opens the title menu.
- `MainMenu`: New Festival, Continue, and a confirmation before erasing an existing local save.
- `TownSquare`: primary playable hub, test character/table, Town Hall entry, and festival-stage interaction.
- `TownHall`: interior/progress hub with borough board, journal, tool cabinet, and achievement display.
- `Riverside`, `MainStreet`, `FinancialDistrict`, `CivicGardens`: shared `RegionScene`/`WorldScene` foundations, each with a return exit to Town Square.

`Game.ts` remains as an alias export for Town Square. `Preloader.ts` and `GameOver.ts` are retained starter classes but are not registered or used by the active flow.

## Current Player Experience

Start a new festival (confirm if a save exists) or continue a saved scene/position. MOBI can walk in four directions around Town Square; the camera follows with smoothing. Walking through the four Town Square edges enters each district, and each district's corresponding edge returns to the hub. Press E near Town Hall to enter; press E near the return marker inside to leave.

Town Square now starts the Mayor Marlowe introduction for the selected mode. Eleanor, Nina, Devon, Sarah, and Grace are stationary character records at accessible locations. Eleanor, Nina, Devon, and the partnership pair launch the respective Phase 2 minigame after their dialogue and tool requirements. Completed connections update the HUD, save state, and separate world overlays. The full four-connection route can unlock the Town Square finale; focused journeys end in a role-specific victory card.

### Controls

- WASD or arrow keys: move.
- E: interact; choose/close in context.
- I: toggle the utility belt; keys 1-5 or mouse select a tool. I can open the belt during dialogue while the world remains paused.
- J: toggle the journal.
- Dialogue: arrow keys, Enter, number keys 1-4, or mouse.
- Minigame: keys 1-3 or mouse; Escape cancels.
- Escape: closes dialogue/menu or cancels an active test minigame.

## Implementation Status

### Working

- Phaser/Vite boot and branded title screen; responsive fitted canvas.
- Town Square movement, smooth camera follow, edge transitions, interaction prompts, and Town Hall entry/return.
- Six location scene classes are registered. District scenes have distinct ground/accent colors and Town Square return routes.
- MOBI is the only moving character. Other character data is stationary and rendered from a canonical character record.
- Custom rectangular obstacle checks for Town Square landmarks and Town Hall boundaries; world extents and exits are handled by scene logic.
- Typed event bus and quest objective matching for character, location, object, dialogue choice, tool, minigame, discovery, item, and quest events. Failed/cancelled minigames do not complete objectives.
- Conditional dialogue choices/nodes, effects for quest start/world flags/discovery, response UI, and movement pause while a modal is open.
- Five canonical tool IDs: Townica, Sprocket, Data Diamonds, Viziwebs, Giving Stories. Tool/mode selection is saved. The devices and one mode each are placeholders with no product behavior.
- Four playable Community Connection challenge panels with structured success/retry/cancelled results: Townica categories, Data Diamonds market evidence, neutral Commercial Prospecting report, and Giving Stories festival matching.
- Quest journal for active objectives, available/completed quests, discovery count, and the known festival-story gap.
- Versioned local save of scene/position, quest/objective state, quest items, selected tool/mode, unlocked modes, discoveries, world flags, and achievements. Old position-only saves and malformed data are handled.
- Community readiness check requires the four configured borough main quest IDs; achievements and test-world flags update on completion.
- Twelve automated tests cover save migration/corruption, full state persistence, branching dialogue, prerequisites/objectives/rewards, tool selection, minigame retry/cancel/success, mode isolation, borough/finale gates, package references, and world visibility.

### Partially Implemented

- Collision is custom rectangle overlap, not Phaser Arcade physics. Only selected landmarks/interior walls have obstacles; generic props and every district obstacle are not comprehensively collision-tested.
- `ContentPackage` and `validateContentPackages` define broad typed catalogs, but registration is a TypeScript import/edit operation, not a JSON loader or runtime content-package importer. Validation is invoked by tests, not automatically at game boot.
- `MinigameFramework` is generic at launch/result level, but `WorldScene` and `CategoryMatchPanel` route only the single test category game. Other registered definitions display “activity unavailable” until a panel/rule is authored.
- `WorldObjectDefinition` and the visibility predicate are present and tested. Arbitrary package world objects are not automatically rendered/registered by a generic object renderer; the test decoration is drawn by Town Square's event hook.
- Borough progress UI and four hard-coded readiness IDs are implemented, but no borough main quests are authored. The main festival cannot unlock through current normal play.
- Achievement engine and Town Hall display exist, but current achievements are generic/test content, not final story achievements.
- Boot supports approved character/tool image loading, but all local character/tool references are missing or placeholders. The active environment, MOBI, title, markers, UI, and symbols are procedural shapes/text.
- Local storage writes report success/failure, but there is no cloud/account sync, migration chain beyond the legacy position record, save-slot selector, or confirmation for clearing other browser data. New Festival does confirm before clearing this game's save.

### Not Implemented

- Final ACC storyline, finalized character/dialogue/quest packages, the four borough main stories, supporting/optional discoveries, and approved product-specific gameplay.
- Production MOBI, environmental, tool, character, UI, or festival artwork.
- A completed playable festival finale, returning story characters, authored celebratory callbacks, and complete progression/achievement content.
- Generic minigame panels/rules beyond the test category matcher; automated browser test suite and touch controls.
- Data-driven rendering of all package world objects and generic collision registration.

## Architecture / Content Entry Points

- Phaser config and scene registration: `src/game/main.ts`.
- Shared movement/camera/collision/input/interaction/save lifecycle: `src/game/scenes/WorldScene.ts`.
- Routes and edge spawn points: `src/game/state/WorldMap.ts`; individual area layout: each area scene.
- Shared persistent state/session: `src/game/state/GameState.ts`, `GameSession.ts`, `WorldSave.ts`.
- Typed definitions, core catalogs, test fixtures, and reference validation: `src/game/content/GameContent.ts`.
- Quest event mapping, prerequisites, objective completion and reward IDs: `src/game/systems/QuestEngine.ts`.
- Dialogue conditions, branching, choice events/effects: `src/game/systems/DialogueEngine.ts`; UI in `src/game/dialogue/DialogueBox.ts`.
- Tool definitions currently originate in `GameContent.ts`; selection and compatibility checks are in `src/game/systems/ToolCatalog.ts`; UI in `src/game/ui/UtilityBelt.ts`.
- Minigame result/launch contract: `src/game/systems/MinigameFramework.ts`; current test rules and panel: `GameContent.ts` and `src/game/minigames/CategoryMatchPanel.ts`.
- Borough readiness/colors/symbols: `src/game/content/GameContent.ts` and `src/game/systems/CommunityProgress.ts`; board presentation in `TownHall.ts`.
- Achievement definitions are package data; event tracking in `AchievementSystem.ts`.
- Save/world flags/visibility: `GameState.ts`, `WorldSave.ts`, and `WorldObjectState.ts`.

Add finalized story data as a new typed module/package and register locations, stationary characters, conversations, quests, tools/modes, minigames, world objects, achievements, discoveries, and festival contributions in `CONTENT_PACKAGES`. Check IDs/references with `validateContentPackages`. Keep product copy/functions blocked until ACC approves them. Read `CONTENT_SCHEMA.md` and `GAMEPLAY_SYSTEMS.md` before integration. Current test fixture IDs use `content.test.*` conventions and are grouped for removal/replacement.

## Assets

Local public files: `favicon.png`, `assets/bg.png`, `assets/logo.png`, and CSS. `bg.png` is a blue/cyan gradient; `logo.png` is the Phaser logo; root `screenshot.png` shows the old Phaser template. These are unused by the active ACC Town scene flow and are not ACC-approved assets. No approved ACC/MOBI assets were found locally. The active game creates art procedurally. Canonical statuses/references are in `ASSET_REGISTRY.md` and `GameContent.ts`.

## Known Issues / Risks

- No reproducible blocker was observed in the previously browser-smoke-tested new-game, movement, district, Town Hall, test-quest/minigame, and save/resume paths. This is not a full playtest.
- `WorldScene.obstacles` is an instance field that receives entries on every `create()` and is not cleared on scene re-entry. Repeated visits can accumulate duplicate rectangle checks; identical duplicates do not change the expected collision result, but memory/check work can grow. This has not been stress-tested.
- Generic world-object content entries do not yet drive runtime rendering; only the test-specific Town Square decoration has a state-change renderer.
- `README.md` still contains copied template documentation after the ACC Town guide, and `package.json` repository metadata points to Phaser's template URL.
- Browser behavior can vary when local storage is disabled/full; the game remains playable but save status reports unavailable.

## Run / Validate

From the project root on Windows:

```powershell
npm.cmd install
npm.cmd run dev-nolog
npm.cmd test
npm.cmd exec tsc -- --noEmit
npm.cmd run build-nolog
```

Open the Vite URL (default `http://localhost:8080/`). The `-nolog` scripts avoid the starter's `log.js` HTTPS request to `gryzor.co`. `npm.cmd test` uses the installed Node.js built-in test runner and emits temporary `.test-build/`, which is generated output and is not part of the handoff archive.

## Handoff Validation

Validation run on 2026-12-12:

- `npm.cmd test`: passed, 12 tests, 0 failures.
- `npm.cmd exec tsc -- --noEmit`: passed with no diagnostics.
- `npm.cmd run build-nolog`: passed; production output generated in `dist/`.

The handoff ZIP contains source, public assets, project configs, documentation, instructions, and tests. It excludes `node_modules/`, `dist/`, `.test-build/`, `.git/`, local `.vscode/settings.json` (contains a terminal auto-approval preference), logs, and secret-like filenames such as `.env*`, credentials, tokens, private keys, and certificates. No root-level secret-like files were found during the packaging check. The ZIP does not contain itself.