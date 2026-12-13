# Content Integration Guide

Use the existing typed module approach. Do not introduce JSON loaders, a CMS, new dependencies or story services without approval. The Phase 2 spec is at `docs/COMMUNITY_CONNECTION_PHASE2_SPEC.md`; its dialogue and fictional scenarios are draft creative content subject to approval.

## Character

Add a `CharacterDefinition` to the appropriate package in `src/game/content/GameContent.ts`: stable `character.*` ID, display name, `locationId`, coordinates, `stationary: true`, interaction label, optional conversation/minigame IDs, optional visibility condition, and `assetStatus`/`assetRef`. Keep all characters stationary. `WorldScene.registerContentCharacters` reads the merged `ALL_CHARACTERS` list and renders on the character layer. `Boot.ts` loads image references only when status is approved and path is non-null.

## Dialogue Conversation

Add a `ConversationDefinition` with stable `conversation.*`, `node.*`, and `choice.*` IDs. Nodes reference `characterId`, text, optional condition and choices. Choices may contain next node, close, conditions, and effects: start quest, dynamic mode quest, set flag, unlock discovery. Register it in `PHASE2_CONTENT_PACKAGE.conversations`, add its ID to the character, and validate with `validateContentPackages`. UI and input are in `DialogueBox.ts` and `WorldScene.ts`.

## Quest

Add `QuestDefinition` to `PHASE2_QUESTS` (or its package array): stable quest/objective IDs, starting location, character IDs, prerequisites, objective type/target/description, reward IDs, unlock flags, optional borough and festival marker. Supported objectives are talk, visit, object, dialogue choice, tool, successful minigame, discovery, item and another quest. `QuestEngine` maps typed events to these objectives. Use four borough quest IDs `quest.supports`, `quest.businesses`, `quest.banks`, `quest.partnerships` because `BOROUGH_MAIN_QUESTS`, menu modes and tests currently refer to them. Add tests for prerequisite, objective, reward and save behavior.

## Borough

The four scene classes already exist. Route/ground/accent colors are in `src/game/state/WorldMap.ts`; stable `location.*` entries and labels are in `WORLD_LOCATIONS`. A new borough requires coordinated route exits, a scene class/registration, content location, progress mapping, and tests. Preserve hub directions: west Riverside, east Main Street, south Financial District, north Civic Gardens.

## Product-Family Tool

Canonical family entries and modes are in `TOOLS` in `GameContent.ts`: Townica, Sprocket, Data Diamonds, Viziwebs, Giving Stories. A mode is not another physical device. Add only ACC-verified copy/function/mapping; keep `assetStatus` missing/placeholder until approved art is imported and registered. Tool UI/selection is `UtilityBelt.ts` and `ToolCatalog.ts`. Commercial Prospecting remains a neutral report interface until ACC confirms family mapping.

## Product Experience / Minigame

Add the ID and compatible tool IDs to `PHASE2_MINIGAMES`, then add its rendering/rules to `CommunityConnectionMinigamePanel.ts` and its quest objective. **Current limitation:** the panel is ID-specific, so content-only minigame imports are not yet possible. Preserve retry/cancel without progress loss and only emit success for objective completion. Do not claim product automation or capability.

## Scene

Register active scenes in `src/game/main.ts`. Reuse `WorldScene` for camera, movement, layers, interactions, menus, save and exits. Put permanent environment art in the background layer, objects in object layer, stationary characters in character layer. Define route/scenes before content references. Current borough scaffold is `RegionScene`.

## Background

Current backgrounds are procedural `WorldScene.drawEnvironment`, with Town Square details in `TownSquare.ts`. Keep approved background stable and visual state changes on separate object layers. Add canonical asset reference/status to `docs/ASSET_REGISTRY.md`; avoid replacing approved artwork.

## Interactive Object

Current runtime registration is in area scene `registerInteractions` using `InteractionRegistry`. It supports dialogue, conversation ID, minigame ID and action. `WorldObjectDefinition`/`WorldObjectState` are data contracts but are not automatically rendered/registered; adding arbitrary content object currently requires an area-rendering code path. A future general renderer needs tests before it is treated as data-only.

## Festival Contribution / Victory

Add `FestivalContributionDefinition` with borough ID, quest and flag. Quest completion sets a connection flag; full mode requires all four booleans. Town Square renders the celebration on the independent object layer when `world.festival_ready` is true. Mayor’s conditional finale conversation and `VictoryPanel` are in `GameContent.ts`, `DialogueEngine.ts`, `TownSquare.ts` and `WorldScene.ts`. Focused modes must only emit their `journey_complete`; do not set full festival readiness.

## Validation

Run `npm.cmd test`, `npm.cmd exec tsc -- --noEmit`, and `npm.cmd run build-nolog`. Add automated references/logic coverage; report manual playtesting separately.