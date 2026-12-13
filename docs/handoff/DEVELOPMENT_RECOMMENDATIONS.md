# Development Recommendations

## Evaluation

The project has a sound lightweight baseline: Phaser 4, strict TypeScript, one shared world scene, typed IDs/data, event-driven quests, mode-isolated browser saves, and Node built-in tests. No framework/database/CMS is needed.

The main efficiency risk is that content is only partly data-driven. Dialogue/quest/cast definitions live in `GameContent.ts`, while challenge steps are duplicated by minigame ID in `CommunityConnectionMinigamePanel.ts`; world objects are validated as data but rendered by scene code. A full story package would currently need edits to both data and challenge/scene code. The current Phase 2 route and four challenges have not received complete manual playthrough/timing.

## Recommended Build Process

1. Freeze this checkpoint in version control before accepting additional storyline work. Git is not installed/on PATH in the current environment; install/use Git through the approved developer environment, then initialize the repository and create a private remote only after explicit approval.
2. Get ACC sign-off on draft dialogue, fictional-content labels and product-family mapping, especially Commercial Prospecting. Do not add product capability claims.
3. Keep stable IDs and `PHASE2_CONTENT_PACKAGE`; split large content definitions by journey without changing IDs. Add package validation for dialogue target/minigame IDs and mode prerequisites.
4. Refactor one Phase 2 minigame behind a generic data-driven step schema after the checkpoint, then migrate the other three. This removes ID branching from the panel without adding dependencies.
5. Add a reusable interactive object layer from `WorldObjectDefinition`; keep backgrounds fixed and visuals independent.
6. Correct objective routing using current scene/quest state; verify the four-icon count and mode isolation after save/reload.
7. Test complete full route and all four focused routes with fresh slots. Record timing, retries, out-of-order visits, cancellation, repeat interactions, and re-entry. Automated unit tests are not a substitute for these playtests.
8. Integrate approved art/audio after assets and licensing sources are supplied; preserve placeholder renderers as fallback.
9. Run typecheck/tests/build and browser desktop/mobile smoke, then accessibility/input review and production deployment checklist.

## Efficient Copilot Workflow

- Have Copilot inspect the exact spec/source and propose a file-to-requirement map before edits.
- Ask for one bounded subsystem at a time (mode/save, story package, challenge schema, object renderer), with focused tests first.
- Keep `npm.cmd test`, `npm.cmd exec tsc -- --noEmit`, and `npm.cmd run build-nolog` as gates; no tool installation is necessary for current tests.
- Require reports to distinguish source implementation, automated logic verification, and manual/browser checks.
- Avoid re-reading broad repository context between incremental tasks; use the manifest and these docs as the handoff index.

## Deployment / Dependency Guidance

Vite static output is `dist/`; the app has no backend or account service. Use `npm.cmd run build-nolog` for reproducible local packaging. Do not deploy until content/art/licensing/product review, cross-browser QA, accessibility, and ACC approval are complete. Preserve the current lockfile and avoid new packages unless a concrete tested gap requires one.