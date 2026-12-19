# Asset Registry

Each reusable asset must have one canonical source. This registry distinguishes current source files from template leftovers and records replacement boundaries.

## Reviewed Background Concepts (Community Connection Beta)

The supplied `asset-manifest-backgrounds.json` was reviewed on 2026-12-17. Files remain concept art; integration does not mark them as final approved production artwork. Active beta backgrounds are loaded by `BackgroundAssets.ts` and rendered on the existing background layer. Text, characters, markers, HUD, and UI remain independent.

| Stable ID | Canonical beta path | Status | Notes |
|---|---|---|---|
| `background.main_menu` | `public/assets/backgrounds/background.main_menu.png` | Reviewed concept; active | 960x640; real menu buttons/title remain separate. |
| `background.riverside` | `public/assets/backgrounds/background.riverside.png` | Reviewed concept; active | 1600x1120; duplicate Riverside objects suppressed; fresh normal-control west entry/east exit passed. |
| `background.main_street` | `public/assets/backgrounds/background.main_street.png` | Reviewed concept; active | 1600x1120; storefront and truck procedural art suppressed; entrances aligned to visible doors. |
| `background.civic_gardens` | `public/assets/backgrounds/background.civic_gardens.png` | Reviewed concept; active | 1600x1120; procedural buildings suppressed; College/Giving entrances aligned to baked buildings. |
| `background.festival_grounds` | `public/assets/backgrounds/background.festival_grounds.png` | Reviewed concept; active | 1600x1120; stage/stalls baked; procedural festival props suppressed. |
| `background.harbor_community_bank` | `public/assets/backgrounds/background.harbor_community_bank.png` | Reviewed concept; active | 960x640; furniture baked; collision footprints re-aligned. |
| `background.willow_cupcakery` | `public/assets/backgrounds/background.willow_cupcakery.png` | Reviewed concept; active | 960x640; counters/furniture baked. |
| `background.petal_pine` | `public/assets/backgrounds/background.petal_pine.png` | Reviewed concept; active | 960x640; florist displays baked; Amara and comparison marker aligned to open floor. |
| `background.chamber_house` | `public/assets/backgrounds/background.chamber_house.png` | Reviewed concept; active | 960x640; room furniture baked. |
| `background.community_college` | `public/assets/backgrounds/background.community_college.png` | Reviewed concept; active | 960x640; desks/teaching wall baked. |
| `background.giving_house` | `public/assets/backgrounds/background.giving_house.png` | Reviewed concept; active | 960x640; room furniture baked; Grace placed on open floor. |
| `background.town_square` | `public/assets/backgrounds/background.town_square.png` | Reviewed concept; active | 1600x1120; Town Hall entrance and collision now follow the visible north-west door and fountain footprint. Normal Town Square -> Riverside -> Town Square route passed. |
| `background.town_hall` | Supplied archive only | Deferred | Supplied progress board, cabinet, trophies, and exit do not align with current stable interaction coordinates. |

## Approved MOBI Character Art (Character Pack Beta)

| Stable ID | Canonical beta path | Status | Notes |
|---|---|---|---|
| `character.mobi.walk` | `public/assets/characters/character.mobi.png` | Approved; active | Complete 128x192 transparent atlas: four 32x48 frames for down, left, right, and up at 6 FPS. `character.mobi.frames.json` records row/frame coordinates. Loaded as a sprite sheet, not as one reference image. |
| `MOBI_approved_sheet.png` | Character Pack source only | Reference only | 1536x1024 presentation sheet; intentionally not loaded as a runtime sprite. |
| `mobi_belt_open`, `mobi_townica_draw`, `mobi_quest_complete` | Character Pack source only | Not wired | Approved action poses are 48x64 but no runtime animation state currently requests them. |
| `character.mayor`, `character.biscuit`, `character.eleanor`, `character.oliver`, `character.rosa`, `character.nina`, `character.milo`, `character.amara`, `character.ella`, `character.frank`, `character.devon`, `character.sarah`, `character.theo`, `character.kai`, `character.grace` | `public/assets/characters/character.<id>.png` | Complete-pack concepts; `provisional`; active | All 15 individual transparent NPC concepts from `Community Connection_ Complete Character Pack (ZIP).zip` are loaded once and rendered as stationary world sprites, dialogue portraits, and Festival Grounds guests. Human NPCs use 64x96; Biscuit uses 56x56. Missing or failed textures retain the procedural fallback. The pack README explicitly marks these images as provisional and not approved. |
| `asset-manifest-characters.json` | `public/assets/characters/asset-manifest-characters.json` | Source manifest; retained | Original complete-pack manifest lists the 15 NPC concepts and `PROVISIONAL_NOT_APPROVED` status. |
| Rejected MOBI | Complete pack source only | Excluded | `rejected_do_not_use/MOBI_REJECTED_CONCEPT.png` is not copied or loaded. The approved MOBI walk atlas remains active. |

The complete pack supplies every current NPC except the player character. Only the approved MOBI atlas is used for MOBI; NPCs are not animated.

## Original Registry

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

No approved ACC logos, product-tool art, or environmental artwork were supplied. MOBI is the approved character asset currently in use; the 15 NPC files are explicitly provisional. Do not infer ACC product capabilities from the presence of assets or from generic dialogue.