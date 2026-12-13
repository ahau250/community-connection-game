# Known Issues

Issues below are grounded in current code or observed smoke behavior. No critical crash reproduced in the checked paths.

| Severity | Issue | Affected system | Reproduction / evidence | Recommended fix | Release impact |
|---|---|---|---|---|---|
| HIGH | Complete Phase 2 route/focused journeys are not fully manually verified or timed | Story/progression | Checkpoint tests verify state gates, but no representative 5–9 minute full playthrough or all 2–3 minute journeys was recorded | Run fresh-slot full and focused playtests; record steps/time and fix blockers | Blocks claiming acceptance/playtest readiness; not a known code failure |
| MEDIUM | Objective hint is not scene-aware | Progress HUD | Focused-mode HUD can continue to show “Walk west/east/south/north to [borough]” while MOBI is in Town Hall or already at destination | Pass current scene + active quest/character state into `ProgressHud` and render the current action | Confusing guidance; not a route blocker |
| MEDIUM | Minigame rules remain coupled to minigame IDs in a single component | Minigame framework/content | `CommunityConnectionMinigamePanel` branches on four IDs and hardcodes steps/options | Move step definitions, answer rules, hints and completion into typed data; retain one generic renderer | Story changes require code edits; moderate maintenance risk |
| MEDIUM | World object package definitions are not generically rendered | World-state architecture | Definitions/visibility predicate exist, but Town Square props still use custom scene draw/listener logic | Add a renderer/interaction binder that reads package object definitions and preserves separate layers | New package props require manual scene integration |
| MEDIUM | Focused-mode Town Hall objective can be stale | Progress HUD | Focused HUD route string derives from mode, not scene; visible in the checkpoint browser smoke while in Town Hall | Resolve objective hint from current scene and active quest stage | Misleading hint, no save/progression loss |
| MEDIUM | Scene obstacle entries accumulate on scene `create()` | Collision/performance | `WorldScene.obstacles` is a persistent instance array and `create()` appends scene obstacles; repeated re-entry is not stress-tested | Clear obstacles before area setup or recreate the array safely on scene create | Low-risk repeated-visit performance degradation; test before public release |
| LOW | Approved artwork is absent | Asset integration | Registry points to procedural placeholders/missing art; public assets are Phaser template images and unused | Import approved assets, update registry/status, verify loader paths | Visual approval/public-release blocker |
| LOW | Product family mapping not verified | Product accuracy | Commercial Prospecting is deliberately a neutral report panel; no family assigned | Obtain ACC-approved product mapping/copy before labeling or linking | Product accuracy blocker for final experience |
| LOW | Static README retains template text and package repository metadata points to Phaser template | Project metadata/docs | `README.md` includes legacy template section; package repository URL unchanged | Clean up as a separate documentation/metadata task | Does not block game runtime |
| HIGH | Git/GitHub checkpoint unavailable in this environment | Backup/version control | `git` command unavailable, no `.git` found, no remotes can be inspected | Provide Git in approved developer environment; initialize local history, review secrets, then get approval before private GitHub creation/push | No recoverable remote checkpoint until resolved |

## Not Verified as Bugs

- Exact 5–9 / 2–3 minute pacing.
- Full/focused victory screens after complete manual routes.
- Performance under long sessions or repeated scene visits.
- Mobile keyboard alternatives, screen-reader/accessibility behavior.
- Cross-browser storage behavior beyond unit-level corrupted-save tests.