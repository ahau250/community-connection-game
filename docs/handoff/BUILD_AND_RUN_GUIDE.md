# Build and Run Guide

## Requirements

- Node.js 18+ (Vite 6 requirement); checkpoint environment: Node `v26.15.0` and npm `11.21.5`.
- Phaser `4.0.0`, TypeScript `5.7.3`, Vite `6.4.6` are installed from the lockfile. Declared package ranges/pins: Phaser `4.0.0`, TypeScript `~5.7.2`, Vite `^6.3.1`.
- Windows PowerShell examples use `npm.cmd` to avoid PowerShell's `npm.ps1` execution policy.

## Install / Development

```powershell
npm.cmd install
npm.cmd run dev-nolog
```

Open the printed Vite URL, normally `http://localhost:8080/`. `dev-nolog` avoids `log.js`'s optional HTTPS request. The `dev` script calls that request to `gryzor.co`.

Controls: WASD/arrows move, E interact, I opens the utility belt, J opens the journal, Escape closes/cancels, and number/mouse input chooses dialogue/minigame answers. Five title modes: full Community Connection and the four focused journeys. Each mode offers a separate Resume/New Game flow after it has a save.

## Validation

```powershell
npm.cmd test
npm.cmd exec tsc -- --noEmit
npm.cmd run build-nolog
npm.cmd audit --json
```

Checkpoint results on 2026-12-12: tests pass (13 tests), strict TypeScript passes, production build passes, `npm.cmd audit --json` reports 0 vulnerabilities (78 dependency records including optional). The test script compiles a subset to `.test-build/` and runs `node --test tests`; `.test-build/` is ignored by `.gitignore`.

## Outputs / Complete Story Test

- Vite production output: `dist/` (generated, not source-controlled or in the checkpoint ZIP).
- Browser game: serve the Vite app locally; direct file opening is not the supported route.
- Full-route playtest: select Community Connection, accept Mayor’s mission, physically traverse Riverside → Main Street → Financial District → Civic Gardens, finish each challenge, return to Town Square, interact with Mayor and verify festival props/victory. This complete route has **not** been verified in this checkpoint.
- Focused playtest: select one role journey, complete its borough challenge, verify its victory and ensure no other connection/full festival flags are set. All four focused journeys have **not** been manually verified.

Checkpoint browser smoke observed the mode title screen start a focused Town Square session with Mayor's introduction and four-icon HUD, and a Town Hall/progress board render. The focused-mode objective hint remained pointed at Riverside while in Town Hall. This was not a full storyline playtest.

## Telemetry Note

`npm run dev` and `npm run build` invoke `log.js`, which issues a request to `gryzor.co`. Use `dev-nolog` and `build-nolog` for local checks without that request.