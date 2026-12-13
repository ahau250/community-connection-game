# Community Connection — Official Game Terminology Guide
**Status:** Approved terminology | **Version:** 1.1 | **Updated:** 2026-12-12

## Official identity
- **Game title:** Community Connection
- **Setting:** ACC Town
- **Player:** MOBI
- **Main objective:** Help the mayor connect the four community roles so the Community Festival succeeds.

## Four official community roles
| Exact player-facing role | Borough (location name) | Color | Color hex | Internal key (preserve) |
|---|---|---|---|---|
| **Local Supporters** | Riverside | Cyan | `#35AFC8` | `supports` |
| **Local Businesses** | Main Street | Red | `#D41E3D` | `businesses` |
| **Community Banks** | Financial District | Purple | `#693EB0` | `banks` |
| **Community Partners** | Civic Gardens | Yellow | `#F3BE38` | `partnerships` |

These four terms are **exact**. Preserve capitalization, spacing, and plural forms in all player-facing labels, narration, dialogue, objectives, HUD, tooltips, title-screen journey buttons, summaries, and victory screens.

## Deprecated player-facing labels → required replacements
- `Community Supports` → **Local Supporters**
- `Community Supporters` → **Local Supporters**
- `Community Businesses` → **Local Businesses**
- `Community Partnerships` → **Community Partners**
- `Local Banks` → **Community Banks**
- `Local Partners` → **Community Partners**
- `Community Banks and Credit Unions` → **Community Banks** (for this game version)

Do **not** rename boroughs to role names. Riverside is a place; Local Supporters are its represented audience. Similarly for the other three.

## Five title-screen choices
1. **Community Connection** — complete four-role festival adventure.
2. **Local Supporters** — Riverside journey.
3. **Local Businesses** — Main Street journey.
4. **Community Banks** — Financial District journey.
5. **Community Partners** — Civic Gardens journey.

## Technical compatibility rules
- **Keep stable internal identifiers unchanged**, including `mode.supports`, `mode.businesses`, `mode.banks`, `mode.partnerships`, `quest.supports`, `quest.businesses`, `quest.banks`, `quest.partnerships`, `connection.supports`, etc. Do not break existing saved games or references merely to update wording.
- Treat the approved role names as **display labels**, not replacements for internal IDs.
- Use a centralized label map or canonical terminology constants to avoid inconsistent strings. Change only player-facing copy and documentation; do not modify mechanics or visuals for a terminology-only update.
- If existing saved display text contains old wording, derive new labels from canonical IDs on render; do not destructively reset saves.
- The four colors and the borough names are unchanged.

## Suggested player-facing copy
- Mayor: “Let's bring **Local Supporters**, **Local Businesses**, **Community Banks**, and **Community Partners** together for our first Community Festival!”
- HUD heading: “Community Connections”
- Completion: “Four community roles. One stronger community.”

## Where to apply
- `docs/GAME_DESIGN.md` and other game documentation
- `.github/copilot-instructions.md` for future agents
- Title screen journey labels
- Community Connection Meter labels and tooltips
- Dialogue, quest journal, prompts, achievement and victory copy
- Product experience educational summaries

## Verification checklist
- [ ] All four exact role names appear on title screen.
- [ ] HUD labels and tooltips use exact names.
- [ ] Dialogue and quest summaries use exact names.
- [ ] Borough place names remain unchanged.
- [ ] No deprecated names remain in player-facing copy.
- [ ] Existing mode/quest/save IDs remain unchanged.
- [ ] TypeScript, tests and production build pass after integration.
