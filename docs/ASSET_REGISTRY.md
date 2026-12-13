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
| Phase 3 character cast | `src/game/content/Phase3Content.ts` and `src/game/content/GameContent.ts` | Temporary placeholders | Stable IDs include `character.mobi`, `character.biscuit`, Mayor Marlowe, Eleanor, Oliver, Rosa, Nina, Milo, Amara, Devon, Ella, Frank, Sarah, Theo, Kai, and Grace. MOBI’s placeholder renderer is `src/game/characters/Mobi.ts`. |
| Harbor Community Bank interior | `src/game/scenes/FinancialDistrict.ts` | Temporary placeholder | One screen at 960×640 under the stable `FinancialDistrict` scene/location ID; no separate outdoor Financial District map. |
| Reusable business/community interiors | `src/game/content/Phase3Content.ts` (`BUILDING_INTERIORS`) and `src/game/scenes/BuildingInterior.ts` | Temporary placeholders | Stable IDs: `interior.willow_cupcakery`, `interior.petal_pine`, `interior.chamber_house`, `interior.community_college`, `interior.giving_house`. Shared renderer preserves unique room content/locations. |
| Town Square / Town Hall discoveries and entrances | `src/game/content/Phase3Content.ts` (`PHASE3_WORLD_INTERACTIONS`) and scene object layers | Temporary placeholders | Interactive IDs are data-defined; fountain, Town Hall entrance, board, scrapbook, props, and props’ labels remain separately editable. |
| Festival participant stalls | `src/game/scenes/TownSquare.ts` | Temporary placeholders | Separate object-layer vendors appear when `world.festival_ready` is set; cast appearances use stable character IDs and conditional location data. |
| Sprocket components | `src/game/content/Phase3Content.ts` (`SPROCKET_COMPONENTS`) | Temporary interactive placeholders | Five selectable gears with actual text labels, stable component IDs and approved relative sizes; descriptions intentionally pending approval. |
| Additional product panels | `src/game/content/ProductExperienceContent.ts` and `src/game/minigames/CommunityConnectionMinigamePanel.ts` | Fictional demonstration | Townica Free/MAX previews, Competition Clarity, retail banking report, proposed directory, Viziwebs context and Sprocket remain editable UI/data, not flattened images. |
| Phase 3 stationary cast | `src/game/content/Phase3Content.ts` (`PHASE3_CHARACTERS`) | Temporary placeholders | Stable IDs include Biscuit, Oliver, Rosa, Milo, Amara, Ella, Frank, Professor Theo, and Kai. Principal Phase 2 character IDs remain stable. |
| Building entrances and easter eggs | `src/game/content/Phase3Content.ts` (`PHASE3_WORLD_INTERACTIONS`) | Procedural placeholders | Interaction IDs and locations are data-driven; shared markers render in `InteractionRegistry`. |
| Reusable one-screen interiors | `src/game/content/Phase3Content.ts` (`BUILDING_INTERIORS`) and `src/game/scenes/BuildingInterior.ts` | Temporary placeholders | Bakery, florist, Chamber House, College, and Giving House share one scene renderer; Harbor Community Bank uses the existing `FinancialDistrict` scene ID. |
| Festival participant stalls | `src/game/scenes/TownSquare.ts` | Temporary placeholders | Rendered in the object layer when `world.festival_ready` is true; character callbacks use existing character IDs. |
| Sprocket gears | `src/game/content/Phase3Content.ts` (`SPROCKET_COMPONENTS`) | Temporary placeholders | Five text-labeled, independently interactive placeholder gears; component descriptions remain pending approval. |
| Product activity records | `src/game/content/ProductExperienceContent.ts` | Fictional demonstration | Business records, report cards, and story summaries are editable data, not approved ACC report values. |
| Starter `bg.png` and `logo.png` | `public/assets/` | Unused template assets | Not loaded by the ACC Town game; not ACC-approved artwork. Leave untouched unless separately authorized. |

No approved ACC logos, character art, product-tool art, or environmental artwork were found in the local asset directory during implementation. Do not infer ACC product capabilities from the presence of assets or from generic dialogue.