# Community Connection Gameplay QA

**Date:** 2026-12-13  
**Branch/build:** `main`, commit `1a623bf` at QA start; Phaser 4.0.0, app version 1.4.0  
**Result:** PARTIAL / BLOCKED. Browser testing used the running game at 1280×800. No game state was directly manipulated and no gameplay code was changed during this QA pass.

## A. Executive Summary

The full Community Connection run started through the title screen and completed the Local Supporters and Local Businesses connections using actual movement, dialogue choices, Townica, and Data Diamonds. The meter reached 2/4. Testing then reached Harbor Community Bank, but Devon’s visible E prompt did not open his dialogue after two tries (one with a canvas-focus recovery). The run did not reach Community Partners, the festival, or full victory.

A Local Supporters focused journey was started in a separate tab and reached Eleanor. It did not complete because the utility belt failed to open after two I attempts, including one after clicking the canvas. The other three focused modes were launched and their Mayor introduction screens appeared, but their routes were not played.

The full-mode wall-clock timer read **00:54:39** when testing stopped. This includes browser automation waits and inspection time; it is not an in-game completion time. The full route was incomplete, so no 5–9 minute pacing claim is supported.

## B. Browser and Test Environment

- Local Vite server: `http://127.0.0.1:8080/` using `npm.cmd run dev-nolog`.
- Integrated browser viewport: 1280×800; Phaser canvas count: 1.
- Browser actions were actual pointer clicks and keyboard events. Screens were visually inspected from the running Phaser canvas.
- No direct state mutation, developer shortcut, or dependency installation was used.
- Repository branch was `main`; existing untracked `COMMUNITY_CONNECTION_VISUAL_REVIEW/` and `docs/handoff/CURRENT_PROJECT_REVIEW.md` were preserved.

## C. Full Adventure Result

**Status: BLOCKED, partial.**

| Step | Result | Observation |
|---|---|---|
| New Community Connection game | PASS | Selected Community Connection and chose New Game through the confirmation UI. Mayor intro appeared. |
| Mayor mission acceptance | PASS | Selected the in-dialogue acceptance choice. |
| Travel to Riverside | PASS | Held A to cross the west scene boundary. Riverside loaded; meter began at 0/4. |
| Eleanor / Townica | PASS | Interacted with Eleanor, selected Townica Discovery, opened Food → Bakeries, saw two bakery listings, opened Willow Cupcakery, selected Show Eleanor. |
| Local Supporters completion | PASS | Eleanor’s success callback appeared; after closing it, meter showed 1/4 and objective changed to Main Street. |
| Travel to Main Street | PASS | Returned through Town Square and used the east boundary. |
| Willow Cupcakery / Nina | PASS | Entered the interior with E, observed Nina, opened her dialogue, and chose fictional Market Make-Up review. |
| Data Diamonds | PASS | Selected Main Street, opened all three cards, and selected “The market looks promising, but further investigation and planning are needed.” |
| Local Businesses completion | PASS | Nina’s post-report dialogue appeared; after closing it, meter showed 2/4. |
| Harbor Community Bank entry | PASS | Returned through Town Square, walked south, and entered the one-screen bank. Ella, Frank, and Devon were visible. |
| Devon interaction / Commercial Prospecting | BLOCKED | Devon’s E prompt appeared. E did not open dialogue; one retry after clicking the canvas also left the prompt unchanged. Stopped after two identical failures. Bank exit worked. |
| Civic Gardens / Giving Stories | NOT TESTED | Full route was blocked before reaching the next borough. |
| Festival / Mayor finale / Community Champion | NOT TESTED | The full route remained at 2/4; no victory claim is made. |

## D. Focused Journeys

| Journey | Result | Evidence |
|---|---|---|
| Local Supporters | BLOCKED | Selected from title screen, accepted Mayor intro, reached Riverside and Eleanor. Utility belt did not open on I after two attempts, including one canvas-focus recovery; the subsequent challenge attempt showed “Choose MOBI’s tool.” No victory reached. |
| Local Businesses | NOT COMPLETED | Title choice started the mode and showed Mayor introduction. No route/product completion was attempted. |
| Community Banks | NOT COMPLETED | Title choice started the mode and showed Mayor introduction. No route/product completion was attempted. |
| Community Partners | NOT COMPLETED | Title choice started the mode and showed Mayor introduction. No route/product completion was attempted. |

The title menu showed Continue for all five modes after those journeys were started. Unit tests cover save-slot isolation and focused-mode progression rules, but do not prove four focused victory screens in the browser.

## E. Building Navigation

| Building | Result | Observation |
|---|---|---|
| Town Hall | BLOCKED | Entered from Town Square and saw the one-screen room, progress board, journal, tool cabinet, trophy shelf, Biscuit bed, and exit prompt. Keyboard movement did not visibly change MOBI’s position after D/ArrowRight and one canvas-focus recovery; the Return to Town Square E prompt also did not exit after two attempts. |
| Willow Cupcakery | PASS, partial | Entered by E, MOBI spawned on the interior floor, Nina was visible and interactable, and E at the exit returned to the same Main Street position. Furniture collision was not comprehensively tested. |
| Harbor Community Bank | PASS, partial | Entered from the southward route, staff and return prompt were visible, and the return interaction restored Town Square. Devon’s conversation remained blocked as described above. |
| Petal & Pine Florals | NOT TESTED | No entry attempted. |
| Chamber House | NOT TESTED | No entry attempted in this pass. |
| Community College | NOT TESTED | No entry attempted. |
| The Giving House | NOT TESTED | No entry attempted. |

## F. Character Interactions

**PASS / observed:** Mayor Marlowe intro and choice; Eleanor intro/success callback; Nina intro/post-report callback; Devon appeared and showed an E prompt but would not open dialogue. Oliver and Rosa were visible in Riverside. Ella, Frank, and Devon were visible in the bank. Biscuit was visible in the Town Square garden.

**NOT TESTED:** Milo, Amara, Sarah, Professor Theo, Kai, and Grace interactions; Town Hall Biscuit relocation; conditional festival character callbacks. Stationary presentation is consistent in captured screens; movement beyond MOBI was not observed.

## G. Product Experience Results

| Experience | Result | Observed behavior |
|---|---|---|
| Townica directory | PASS | Category hierarchy, Food → Bakeries filtering, two listings, Willow details, and Show Eleanor completed. |
| Data Diamonds | PASS | Main Street selection, three interactive fictional report cards, and cautious conclusion completed. |
| Commercial Prospecting | BLOCKED | Not opened because Devon’s conversation did not start. Map/filter/profile flow was not browser-tested. |
| Giving Stories | NOT TESTED | Not reached. |
| Townica Free/MAX | NOT TESTED | Utility belt lists Townica modes, but Milo’s location/event panel was not opened. |
| Competition Clarity | NOT TESTED | No browser interaction. |
| Retail Banking Market | NOT TESTED | No browser interaction. |
| Sprocket gears | NOT TESTED | Belt lists Sprocket, but its view was not opened. |
| Viziwebs context | NOT TESTED | Belt lists Viziwebs, but its view was not opened. |
| Proposed chamber directory | NOT TESTED | Not reached; source labels the capability as proposed. |

## H. Easter Eggs

**Observed:** Biscuit and Mayor’s scrapbook appeared in Town Square. **NOT TESTED:** Biscuit garden discovery/persistence, Riverside duck plaque, Sarah’s clipboard, Theo’s robot, Grace’s thank-you callback, progressive scrapbook contents, and Kai/Milo callback. Nina’s dialogue acknowledged Eleanor’s visit during the completed Main Street flow.

## I. Save/Load Results

- **PASS:** New Game was selected through the full-mode confirmation.
- **PASS:** After the full mode reached 2/4 and was later resumed from the title menu, the game returned to Town Hall with the saved 2/4 state.
- **PARTIAL:** The title menu displayed Continue for all five mode slots after the focused modes were started. Independent slot behavior is also covered by unit tests.
- **NOT TESTED:** Browser refresh at a completed connection, restoration of all discovery flags, reset confirmation for each mode, duplicate rewards after reload, and resume of every focused mode.

## J. Five-Layer UI Results

- **Overworld:** PASS for Town Square, Riverside, Main Street, bank, and Willow interior rendering.
- **Secondary character interaction scene:** NOT IMPLEMENTED/NOT OBSERVED; interaction goes directly to the dialogue modal.
- **Dialogue:** PASS for Mayor, Eleanor, and Nina response flows; Devon was blocked. Portrait treatment has a serious visual issue: the placeholder MOBI/speaker silhouettes and tiny captions overlap the dialogue choice area.
- **Utility belt/journal:** PARTIAL. The belt opened after canvas focus in the full run and displayed five tools; the Town Hall journal opened after an explicit J keydown and displayed correct 2/4 progress. Focused-mode tool activation failed as documented.
- **Product experience:** PASS for Townica and Data Diamonds; other interfaces were not reached.

Modal ordering generally paused movement while visible. Keyboard focus/timing was inconsistent: movement or I/E sometimes did nothing until a canvas click or explicit keydown. The belt’s mode labels overlap its PLACEHOLDER labels, and world character labels/markers often overlap each other.

## K. Pacing Measurements

No in-game timer exists. The external wall-clock stopwatch measured **00:54:39** from full-mode mission acceptance to the end of QA, including lengthy browser automation waits and inspection. The route was incomplete, so this is not a completion duration and should not be compared to the 5–9 minute target. No focused journey completion duration was measured.

## L. Bugs and Blockers

| Severity | Reproduction | Expected | Actual | Source area |
|---|---|---|---|---|
| HIGH / BLOCKER | In Harbor Community Bank, stand within the visible “E Devon Brooks” prompt and press E; repeat once after clicking the canvas. | Devon’s intro conversation opens and offers the prospect objective. | Prompt remains visible; dialogue and Commercial Prospecting do not open. | `WorldScene.interact`, `PHASE3_CHARACTERS`, Devon conversation/ready flag in `Phase3Content.ts` and `GameContent.ts`. |
| HIGH / BLOCKER | In focused Local Supporters mode, accept Eleanor’s challenge, press I, then click canvas and press I; re-interact with Eleanor. | Belt opens, Townica can be selected, and directory starts. | Belt did not visibly open; challenge reports “Choose MOBI’s tool.” | `WorldScene.update` keyboard path, `UtilityBelt`, `WorldScene.startMinigame`. |
| MEDIUM | In Town Hall, press movement keys to reach the progress board/exit; click canvas and retry, then press E at the visible return prompt. | MOBI moves through the room, interacts with board, and exits. | MOBI appeared stationary; E did not return after two attempts. | `TownHall`, `WorldScene.update`, `WorldScene.interact`. |
| MEDIUM | Open dialogue for Mayor/Eleanor/Nina. | Portrait placeholders and response text remain distinct. | MOBI/speaker art and tiny captions overlap the response choices. | `DialogueBox.show`. |
| MEDIUM | Open utility belt. | Tool and mode labels are readable and unambiguous. | Mode labels overlap PLACEHOLDER badges. | `UtilityBelt.show`. |
| LOW | Inspect scenes with several characters and objects. | Interaction prompts and character names remain distinct. | Name/interaction labels overlap, especially around the Riverside bench and fountain. | `WorldScene.registerContentCharacters`, `InteractionRegistry`. |

## M. Missing Gameplay / Unverified Requirements

- Full adventure completion, Devon’s bank connection, Civic Gardens, Giving Stories success, 3/4 and 4/4 states, festival exploration, Mayor finale, and Community Champion victory.
- Completion/victory for all four focused journeys; no focused victory was reached.
- Entering/testing Petal & Pine, Chamber House, College, Giving House; collisions/walls and return position in every room.
- Commercial Prospecting, Giving Stories, Competition Clarity, Retail Banking Market, Townica Free/MAX, Viziwebs, and Sprocket panel interactions.
- All side character dialogue, all easter egg persistence/callbacks, reset confirmation, repeated rewards, mobile/accessibility, and cross-browser behavior.
- No secondary interaction scene layer; current implementation uses overworld → dialogue/product modal, plus utility belt/journal.

## N. Prioritized Recommendations

1. Fix and add a focused browser regression for character interaction dispatch/readiness, beginning with Devon’s visible prompt and dialogue start.
2. Fix keyboard focus/JustDown handling so E, I, movement, and modal close reliably work after entering scenes and switching pages; reproduce with actual browser automation before changing controls.
3. Re-run Town Hall navigation after the input fix, then complete fresh-save full and all focused routes through their actual victory screens; record active gameplay timing separately from QA wall time.
4. Correct overlapping dialogue portraits/labels and Utility Belt tool-mode badges; retain actual editable UI text and keyboard operation.
5. Finish room-by-room collision/interaction review, then verify every product panel and discovery callback before claiming gameplay completeness.

## Validation

After browser testing: `npm.cmd test` PASS (26 passed, 0 failed); `npm.cmd exec tsc -- --noEmit` PASS; `npm.cmd run build-nolog` PASS. These automated checks do not replace the blocked/incomplete browser routes above.

## Follow-up Verification (2026-12-14)

The targeted fixes were verified in the live browser at `1280x800`:

- **PASS:** Phaser keydown input now handled E, held movement, modal actions, journal, and utility-belt activation consistently after canvas focus.
- **PASS:** Town Hall entry, movement, and return to Town Square worked after aligning the return interaction with the bottom spawn position.
- **PASS:** Devon’s visible prompt opened his dialogue. The Commercial Prospecting report opened, ACC Town was selected, Willow Cupcakery’s profile was inspected, the prospect was marked, and Devon’s post-result dialogue appeared.
- **PASS:** Focused Local Supporters mode opened the utility belt with `I` after accepting the journey introduction.

Automated follow-up validation: `npm.cmd test` PASS (27 passed, 0 failed); `npm.cmd exec tsc -- --noEmit` PASS; `npm.cmd run build-nolog` PASS. No commit or push was performed for this follow-up.
