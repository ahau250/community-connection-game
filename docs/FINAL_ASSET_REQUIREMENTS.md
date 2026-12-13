# Final Asset Requirements

**Status:** Planning contract for future approved artwork. No artwork is generated or imported by this document.

## Integration Rules

- Keep environment backgrounds, MOBI, stationary characters, objects, and UI/effects on independent scene layers.
- Use the stable IDs below as Phaser texture keys and content references. Prefer `public/assets/<category>/<id>.<format>` paths.
- Use transparent PNG or WebP for sprites, props, product devices, and UI elements. Backgrounds may be opaque PNG/WebP.
- Text, dialogue, labels, product copy, and signs remain editable content data; do not bake text into artwork.
- Preserve the procedural placeholder if an approved asset is missing. Update `docs/ASSET_REGISTRY.md` when an approved file is supplied.
- Current Boot preload supports approved character/tool single images only. Background, object, dialogue portrait, animation, and audio loaders need implementation before those assets can be integrated. This is an integration limitation, not an instruction to rewrite gameplay.

## Characters

Canvas sizes below are targets for supplied source files, not current renderer constraints. Keep alpha transparency, clean nearest-neighbor pixel edges, and centered feet/origin for world sprites. MOBI is the only character with movement animation.

| Stable ID | Expected path | Target source size | Animation / use |
|---|---|---:|---|
| `character.mobi` | `public/assets/characters/character.mobi.png` | 128×192 sheet, 4 directions × 3 frames | Walk cycle; transparent; replace `Mobi.ts` renderer without changing input/collision. |
| `character.mayor` | `public/assets/characters/character.mayor.png` | 64×96 | Static portrait/world pose. |
| `character.biscuit` | `public/assets/characters/character.biscuit.png` | 64×64 | Static; Town Square, later Town Hall. |
| `character.eleanor` | `public/assets/characters/character.eleanor.png` | 64×96 | Static portrait/world pose. |
| `character.oliver` | `public/assets/characters/character.oliver.png` | 64×96 | Static portrait/world pose. |
| `character.rosa` | `public/assets/characters/character.rosa.png` | 64×96 | Static portrait/world pose. |
| `character.nina` | `public/assets/characters/character.nina.png` | 64×96 | Static; Willow Cupcakery. |
| `character.milo` | `public/assets/characters/character.milo.png` | 64×96 | Static; Main Street food truck and festival. |
| `character.amara` | `public/assets/characters/character.amara.png` | 64×96 | Static; Petal & Pine. |
| `character.devon` | `public/assets/characters/character.devon.png` | 64×96 | Static; Harbor Community Bank. |
| `character.ella` | `public/assets/characters/character.ella.png` | 64×96 | Static; bank welcome desk. |
| `character.frank` | `public/assets/characters/character.frank.png` | 64×96 | Static; retail banking office. |
| `character.sarah` | `public/assets/characters/character.sarah.png` | 64×96 | Static; Chamber House and festival. |
| `character.theo` | `public/assets/characters/character.theo.png` | 64×96 | Static; Community College and festival. |
| `character.kai` | `public/assets/characters/character.kai.png` | 64×96 | Static; Community College and festival. |
| `character.grace` | `public/assets/characters/character.grace.png` | 64×96 | Static; The Giving House and festival. |

Portrait crops may reuse the same approved character source, but need canonical portrait keys such as `portrait.character.eleanor` if they have a distinct composition. Target 192×192, alpha transparent. Dialogue portrait rendering currently uses a procedural fallback; image portrait loading is not yet wired.

## Backgrounds and Buildings

Use world-sized, opaque backgrounds at the existing world dimensions for outdoor scenes; one-screen interiors use 960×640. Keep doors, storefronts, paths, signs, furniture, and NPCs out of the baked background so interactions/collisions remain independently controllable.

| Stable ID | Expected path | Target size | Scene/use |
|---|---|---:|---|
| `background.town_square` | `public/assets/backgrounds/background.town_square.png` | 1600×1120 | Hub ground and paths. |
| `background.riverside` | `public/assets/backgrounds/background.riverside.png` | 1600×1120 | Riverside outdoor scene. |
| `background.main_street` | `public/assets/backgrounds/background.main_street.png` | 1600×1120 | Main Street outdoor scene. |
| `background.civic_gardens` | `public/assets/backgrounds/background.civic_gardens.png` | 1600×1120 | Civic Gardens outdoor scene. |
| `background.town_hall` | `public/assets/backgrounds/background.town_hall.png` | 960×640 | Town Hall interior. |
| `background.harbor_community_bank` | `public/assets/backgrounds/background.harbor_community_bank.png` | 960×640 | One-screen bank interior; retains scene/save ID `FinancialDistrict`. |
| `background.willow_cupcakery` | `public/assets/backgrounds/background.willow_cupcakery.png` | 960×640 | `interior.willow_cupcakery`. |
| `background.petal_pine` | `public/assets/backgrounds/background.petal_pine.png` | 960×640 | `interior.petal_pine`. |
| `background.chamber_house` | `public/assets/backgrounds/background.chamber_house.png` | 960×640 | `interior.chamber_house`. |
| `background.community_college` | `public/assets/backgrounds/background.community_college.png` | 960×640 | `interior.community_college`. |
| `background.giving_house` | `public/assets/backgrounds/background.giving_house.png` | 960×640 | `interior.giving_house`. |

## Objects and Product Devices

Use transparent images at 1× logical pixel dimensions, with a consistent bottom-center world origin for props. Collision footprints remain code/data values and must not be inferred from image alpha bounds.

| Stable ID | Expected path | Target size | Scene/use |
|---|---|---:|---|
| `object.town_square.fountain` | `public/assets/objects/object.town_square.fountain.png` | 192×192 | Independent central landmark. |
| `object.town_square.festival_banner` | `public/assets/objects/object.town_square.festival_banner.png` | 320×96 | Appears only after festival readiness. |
| `object.town_square.vendor_stall` | `public/assets/objects/object.town_square.vendor_stall.png` | 192×160 | Repeatable festival vendor prop. |
| `object.town_hall.progress_board` | `public/assets/objects/object.town_hall.progress_board.png` | 256×192 | Town Hall progress board. |
| `object.town_hall.tool_cabinet` | `public/assets/objects/object.town_hall.tool_cabinet.png` | 128×192 | Utility-belt station. |
| `object.town_hall.trophy_shelf` | `public/assets/objects/object.town_hall.trophy_shelf.png` | 224×96 | Achievement display. |
| `object.town_hall.biscuit_bed` | `public/assets/objects/object.town_hall.biscuit_bed.png` | 128×72 | Biscuit’s saved-location callback. |
| `object.riverside.duck_plaque` | `public/assets/objects/object.riverside.duck_plaque.png` | 64×48 | Inspectable Riverside discovery. |
| `object.main_street.food_truck` | `public/assets/objects/object.main_street.food_truck.png` | 256×144 | Static truck; no NPC movement. |
| `object.community_college.tiny_robot` | `public/assets/objects/object.community_college.tiny_robot.png` | 64×64 | Inspectable Theo easter egg. |
| `tool.townica` | `public/assets/tools/tool.townica.png` | 96×96 | Utility belt icon/device. |
| `tool.sprocket` | `public/assets/tools/tool.sprocket.png` | 96×96 | Five-component Sprocket device. |
| `tool.data_diamonds` | `public/assets/tools/tool.data_diamonds.png` | 96×96 | Utility belt icon/device. |
| `tool.viziwebs` | `public/assets/tools/tool.viziwebs.png` | 96×96 | Utility belt icon/device. |
| `tool.giving_stories` | `public/assets/tools/tool.giving_stories.png` | 96×96 | Utility belt icon/device. |
| `sprocket.purpose` | `public/assets/tools/sprocket.purpose.png` | 96×96 | Largest gear; text stays external. |
| `sprocket.strategy` | `public/assets/tools/sprocket.strategy.png` | 80×80 | Second-largest gear. |
| `sprocket.structure` | `public/assets/tools/sprocket.structure.png` | 64×64 | Smallest gear. |
| `sprocket.processes` | `public/assets/tools/sprocket.processes.png` | 64×64 | Smallest gear. |
| `sprocket.culture` | `public/assets/tools/sprocket.culture.png` | 80×80 | Second-largest gear. |

Interaction marker IDs are defined in `src/game/content/Phase3Content.ts`; marker labels and hit areas stay data/text, not baked into sprites. Add asset references to `WorldObjectDefinition`/character/tool records as appropriate.

## Product Interface, Dialogue, and UI

Current product experiences are Phaser-rendered controls with actual text, not screenshots. Preserve interactivity and editable labels when visual panels are polished.

- `ui.dialogue.panel`: 836×438, 9-slice or flat UI art; portrait box remains separate.
- `portrait.character.<characterId>`: 192×192 transparent portrait, if not reusing the world sprite.
- `ui.utility_belt.panel`: 670×470; tool icons remain independent assets.
- `ui.journal.panel`: 700×470; text remains data-driven.
- `ui.progress_meter.icon.<role>`: 36×36 transparent symbols, four role colors retained.
- `ui.victory.panel`: 700×450; buttons remain real interactive Phaser objects.
- `ui.product.card`, `ui.product.map_pin`, and `ui.product.filter`: reusable transparent interface elements; current cards/maps/charts are placeholder graphics.
- Festival/quest notifications need a separate small reusable component and canonical `ui.notification.*` IDs if approved visuals are supplied.

## Animation and Audio

No character animation controller, music player, or sound-effect loader is currently active. MOBI’s placeholder is static despite movement. If animation/audio is approved later, add stable IDs before importing files:

| ID | Expected path | Format/notes |
|---|---|---|
| `animation.character.mobi.walk` | `public/assets/animations/character.mobi.walk.png` | Four directions × three frames; transparent; frame metadata required. |
| `audio.music.acc_town_theme` | `public/assets/audio/audio.music.acc_town_theme.ogg` | Seamless loop; playback/volume controls must be implemented. |
| `audio.ui.interact` | `public/assets/audio/audio.ui.interact.ogg` | Short UI cue; optional and user-controllable. |
| `audio.ui.connection_complete` | `public/assets/audio/audio.ui.connection_complete.ogg` | Short success cue; no gameplay information conveyed only by sound. |

All filenames, dimensions, licensing, crop/anchor conventions, and approved copy must be confirmed before asset delivery. Final art should replace renderer references without changing quest IDs or save data.
