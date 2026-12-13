# ACC Town Agent Instructions

- Read `docs/GAME_DESIGN.md`, `docs/ART_STYLE.md`, and `docs/ASSET_REGISTRY.md` before adding game content.
- Read `docs/FINAL_ASSET_REQUIREMENTS.md` with `docs/ASSET_REGISTRY.md` before importing or replacing final artwork.
- Read `docs/COMMUNITY_CONNECTION_TERMINOLOGY_GUIDE.md` before adding or editing any player-facing labels, dialogue, objectives, or summaries. Use the exact four role names and canonical display-label map; never rename internal IDs, save keys, or boroughs to match display copy.
- Read `docs/GAMEPLAY_SYSTEMS.md` and `docs/CONTENT_SCHEMA.md` before extending gameplay engines or adding a content package.
- Preserve Phaser 4, TypeScript, and Vite unless the project owner approves a migration.
- Keep environment backgrounds, MOBI, stationary characters, and interactive objects on independent layers. Register each reusable asset once in `docs/ASSET_REGISTRY.md`.
- MOBI is the only moving character. Keep all other characters stationary; do not add schedules or simulated daily routines.
- Keep Town Square as the central hub. Preserve walkable transitions among Riverside (cyan), Main Street (red), Financial District (purple), Civic Gardens (yellow), and Town Hall.
- Use only verified ACC products and approved product language. Never invent product features, pricing, or benefits.
- Preserve approved artwork. Clearly label temporary placeholders and do not modify approved assets while implementing placeholder renderers.
- Avoid day/night cycles, combat, multiplayer, complex economies, and other unapproved systems.
- Do not publish/deploy the game or modify external repositories without explicit approval.
- Validate changes with `npm.cmd test`, `npm.cmd exec tsc -- --noEmit`, and `npm.cmd run build-nolog` where available. Do not claim visual/gameplay testing unless it was performed.