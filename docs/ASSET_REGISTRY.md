# Asset Registry

Each reusable asset must have one canonical source. This registry distinguishes current source files from template leftovers and records replacement boundaries.

| Asset | Canonical source | Status | Notes |
|---|---|---|---|
| MOBI | `src/game/characters/Mobi.ts` | Temporary placeholder | Procedural block sprite; no local approved MOBI sprite was present when this was built. Replace the renderer only after approved art is supplied. |
| Test volunteer character | `src/game/content/GameContent.ts` (`TEST_CHARACTER`) | Test placeholder | Stationary test content with no sprite file; its one canonical position/name/status record drives the Town Square fixture. |
| Town Square environment | `src/game/scenes/WorldScene.ts` and `src/game/scenes/TownSquare.ts` | Temporary placeholder | Procedural ground/path/fountain graphics; environment lives in its own layer. |
| District environments | `src/game/scenes/WorldScene.ts` and `src/game/state/WorldMap.ts` | Temporary placeholders | Shared procedural environment and per-district colors. |
| Town Hall environment | `src/game/scenes/TownHall.ts` | Temporary placeholder | Procedural interior. |
| Interaction markers | `src/game/objects/InteractionRegistry.ts` | Temporary placeholder | Shared marker and label renderer. |
| Product-family tool definitions | `src/game/content/GameContent.ts` | Missing production assets | Five canonical tool IDs; art references are `null` until approved assets are imported. Modes are labeled placeholders and have no claimed product capabilities. Selection logic lives in `src/game/systems/ToolCatalog.ts`. |
| Borough symbols | `src/game/scenes/TownHall.ts` | Temporary placeholders | Simple heart, storefront, columns, and connected-rings marks; replaceable independently from the room background. |
| HUD/dialogue/journal | `src/game/ui/`, `src/game/dialogue/` | Temporary placeholders | Phaser text/shape components; no approved UI artwork was present locally. |
| Title screen | `src/game/scenes/MainMenu.ts` | Temporary placeholder | Procedural scene art and UI. |
| Starter `bg.png` and `logo.png` | `public/assets/` | Unused template assets | Not loaded by the ACC Town game; not ACC-approved artwork. Leave untouched unless separately authorized. |

No approved ACC logos, character art, product-tool art, or environmental artwork were found in the local asset directory during implementation. Do not infer ACC product capabilities from the presence of assets or from generic dialogue.