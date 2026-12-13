# ACC Town: The Community Festival

## Product and Scope

ACC Town is a cozy 2D pixel-art browser adventure made with Phaser and TypeScript. Town Square is the central navigation hub. Town Hall is MOBI's home and progress hub. This prototype is for local development and demonstration; it must not be publicly deployed without explicit approval.

## Canonical Requirements

- MOBI is the only moving character. Any future residents, partners, or visitors remain stationary.
- Environments, characters, and interactive objects use independent layers. Replacing a character or object must not require regenerating a background.
- Every reusable asset has one canonical source, recorded in `ASSET_REGISTRY.md`.
- The world is interconnected by walkable scene boundaries.
- Riverside is cyan (`#35AFC8`) and represents Local Supporters; Main Street is red (`#D41E3D`) and represents Local Businesses; Financial District is purple (`#693EB0`) and represents Community Banks; Civic Gardens is yellow (`#F3BE38`) and represents Community Partners.
- Town Square connects to all four neighborhoods. Town Hall is accessible from Town Square and functions as the home/progress hub.
- Use only ACC products that have been verified and approved. Do not invent capabilities, pricing, or benefits. Product interfaces in this placeholder build use fictional demonstration content and do not claim verified ACC report values or product capabilities.
- Do not add day/night cycles, NPC schedules, combat, multiplayer, or complex economies.
- Preserve approved artwork and design decisions. Use clearly marked temporary graphics only where production artwork is unavailable.

## Sprocket Model

Sprocket is one product-family tool. Its approved model is five interconnected gears, sized by relative order only:

1. Purpose - largest gear
2. Strategy - second largest
3. Structure - smallest
4. Processes - tied for smallest
5. Culture - tied for second largest

No component descriptions or functionality are defined here.

## Current Play Loop

Start or continue from the title screen, walk around Town Square, interact with its landmark and festival board using E, enter Town Hall, or walk through an edge to a neighborhood. Each neighborhood currently links back to Town Square. Position and scene are stored in browser local storage.

## Scene Ownership

`WorldScene` owns common world layers, camera, movement, collision checks, interaction dispatch, dialogue, exits, and save checkpoints. `TownSquare` owns the playable hub layout. `TownHall` and the four district scenes use the shared scene foundation as navigation-ready prototypes. Scene route data lives in `state/WorldMap.ts`.