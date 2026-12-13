# Content Schema
Current package ownership: `GameContent.ts` contains the core and Phase 2 packages; `Phase3Content.ts` contains the added cast, interiors, interactions, and activities; `ProductExperienceContent.ts` contains fictional report/business/story data. `CONTENT_PACKAGES` merges them for runtime validation. Stable IDs and save keys are preserved.

Content uses typed TypeScript data modules. Stable IDs are the references; display names may change. Core and Phase 2 registries are in `src/game/content/GameContent.ts`; Phase 3 cast, interiors, scene interactions, discoveries, and additional activities are in `src/game/content/Phase3Content.ts`. Fictional product records and interface cards are in `src/game/content/ProductExperienceContent.ts`. Register packages through `CONTENT_PACKAGES` and validate them with the existing validation helpers. Keep scene IDs, quest IDs, and save keys stable.

## Add a Character and Conversation

1. Add a character record in the content module with an ID such as `character.eleanor`, stationary sprite asset status/reference, display name, and location ID.
2. Add a `ConversationDefinition` with a stable conversation ID, start node ID, node map, and character IDs.
3. Use stable node/choice IDs. Use condition records for quest/world/tool state and choice effects for quest starts, world flags, or discoveries.
4. Register the package and run `validateContent` in tests. Put the stationary sprite in the character layer; never add an NPC update loop.

## Add a Quest

Create a `QuestDefinition`: stable ID, type, starting location, associated character IDs, prerequisite quest IDs, objective list, reward IDs, and unlock IDs. Each objective has an ID, supported objective type, target ID, and player-facing description. Supported types are talk, visit, interact, dialogue choice, tool selection, minigame success, discovery, item/object interaction, and quest completion. Add the definition to a content package; `QuestEngine` derives its state from prerequisite and event data.

Do not make optional/supporting quest completion part of the festival gate unless a reviewed story explicitly sets it as a prerequisite. Main borough quest IDs are centralized in `BOROUGH_MAIN_QUESTS`.

## Add a Tool Function

Add a stable tool/mode ID, approved display copy, canonical asset reference/status, and optional unlock flag to `ToolCatalog.ts`. Product descriptions and behavior must be supplied and approved by ACC. A mode is not a new physical device. Set optional `compatibleToolIds` on a minigame definition when the authored activity requires it; a wrong selection remains retryable. Connect a tool to a minigame through the minigame launch configuration; do not invent product benefits.

## Add a Minigame

Define the ID and launch metadata; implement a dedicated Phaser panel/rule with its own inputs and layout. Start it through `MinigameFramework.launch`, pause world input while open, and return `success`, `retry`, or `cancelled`. Only success should emit an objective-completing `minigame_completed` event. Reuse the result contract, not the category-match rules or UI.

## Add an Interactive Object

Create a `WorldObjectDefinition` with stable ID, scene ID, asset status/reference, coordinates, optional interaction ID, visibility condition, and collision. Register the asset once in `ASSET_REGISTRY.md`. Keep rendering in the object layer and have the interaction emit `object_interacted`; condition visibility on a saved flag or quest completion instead of replacing the map background.

## Add an Achievement

Add an `AchievementDefinition` with stable ID, name, description, event type, and target ID. `AchievementSystem` unlocks each ID once and persists it in game state. Test/story-specific names must be clearly marked until approved.

## Register and Validate a Package

Add the authored arrays to a `ContentPackage` and append it to `CONTENT_PACKAGES`; `GameSession` builds engine registries from the merged `ALL_*` catalogs. Run `validateContentPackages` to find duplicate IDs and invalid scene, character, node, quest, tool, minigame, and prerequisite references. Keep placeholder fixtures under a clearly marked `content.test.*` package so they are easy to remove.