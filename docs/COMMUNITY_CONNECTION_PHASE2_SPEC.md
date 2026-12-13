# COMMUNITY CONNECTION
## Phase 2: Implementation-ready story and gameplay specification
**Version:** 1.0, story prototype | **Status:** Implementation baseline; proposed dialogue and exact puzzle data are draft creative content, subject to approval | **Engine:** Existing Phaser + TypeScript + Vite project

## 0. Contract and non-negotiables
> **Historical baseline:** This Phase 2 draft predates the current story corrections. For active gameplay, Nina owns Willow Cupcakery and investigates customer interest in business websites; Amara owns Petal & Pine Florals; Kai is a Community College business student, not a bank employee; Devon is President of Harbor Community Bank. The current source/data modules and `docs/handoff/CURRENT_PROJECT_REVIEW.md` supersede conflicting story details below.

- Game title **Community Connection**; setting **ACC Town**; MOBI is the only moving character. Other characters and props are stationary.
- The player physically traverses a hub and four boroughs; backgrounds remain locked and all interactive entities are independent replaceable assets.
- Two play formats: **Full Community Connection** (all four boroughs; target 5–9 minutes, nominal 7) and **four role-specific journeys** (one borough each; target 2–3 minutes). No optional questlines in this prototype.
- Every mode has a complete beginning, active challenge, resolution and victory. Full mode has the playable festival finale; focused modes have a role-specific success screen and invitation to try the full game.
- The four colored borough indicators stay visible during normal exploration; they reflect completed connections, not score or arbitrary currency. The full-mode festival gate is four of four.
- ACC educational claims must match approved source material. All fictional businesses, characters, market values and puzzle scenarios must be identified in content metadata as **fictional demonstration**. Never invent report findings or imply tools automate services they do not perform.
- **Do not replace current working code or approved artwork.** Prototype uses existing procedural visuals. Final art production is deferred.

## 1. Runtime model and mode selection
Title screen buttons, in order:
1. **Community Connection** — `mode.full`
2. **Local Supporters** — `mode.supports`
3. **Local Businesses** — `mode.businesses`
4. **Community Banks** — `mode.banks`
5. **Community Partners** — `mode.partnerships`

Each mode has a separate save slot/state namespace (`cc:v2:<modeId>`). Changing mode never mixes completion flags. On first selection start at Town Square with Mayor introduction. Focused journeys should still require a short walk through the Town Square exit to the target borough. Avoid travel that consumes more than 20–30 seconds. Provide Resume / New Game when a save exists; confirm before reset.

**Progress HUD:** four equally prominent icons with names on focus/hover, colored cyan `#35AFC8` (Riverside heart), red `#D41E3D` (Main Street storefront), purple `#693EB0` (Financial District columns), yellow `#F3BE38` (Civic Gardens linked rings). Display `0/4` through `4/4` in full mode, `0/1` through `1/1` in focused mode; the other boroughs appear as inactive, not failed. Keep visible during overworld exploration, hide or compact during minigame overlays and dialogue. Animate a brief success pulse; no intrusive tutorial panels.

## 2. World route and pacing
Main path: Town Square → Riverside → Main Street → Financial District → Civic Gardens → Town Square festival. This is a **guided objective order**, but walkable maps are not locked; entering another borough early must not break state. Display a single active objective arrow and a route hint, never teleport automatically.

| Beat | Target elapsed | Scene | Gate |
|---|---:|---|---|
| Mayor invitation | 0:00–0:40 | Town Square | accept mission |
| Supporter connection | 0:40–1:55 | Riverside | `connection.supports` |
| Local Supporters connection | 0:40–1:55 | Riverside | `connection.supports` |
| Local Businesses connection | 1:55–3:20 | Main Street | `connection.businesses` |
| Community Banks connection | 3:20–4:45 | Financial District | `connection.banks` |
| Community Partners connection | 4:45–6:10 | Civic Gardens | `connection.partnerships` |
Mayor: “Let's bring Local Supporters, Local Businesses, Community Banks, and Community Partners together for our first Community Festival!”
| Festival return and win | 6:10–7:30 | Town Square | four flags; festival |

These are pacing targets, not measured results. Test with a new player. Cut dialogue or travel friction if median first-play completion exceeds 9 minutes. No timers or failure countdowns.

## 3. Required cast and scene roles
- `character.mayor`: Mayor Marlowe, Town Square, stationary; initiates and concludes mission.
- `character.eleanor`: Riverside resident, stationary at park bench; Townica discovery request.
- `character.nina`: Main Street cupcakery owner, stationary; Data Diamonds market investigation. Her growth is the link across the supporter/business/bank arcs.
- `character.devon`: community bank business development, Financial District, stationary; Commercial Prospecting identifies Nina; introduces Sprocket as an appropriate resource for hiring/onboarding structure.
- `character.sarah`: Chamber director (Sarah Vale), Civic Gardens, stationary; coordinates festival business participation.
- `character.grace`: nonprofit organizer (Grace Willow), Civic Gardens, stationary; highlights community-supporting businesses through Giving Stories.
- `character.mobi`: player; uses approved family tools when assets are later imported.

**Existing cast reserved for focused-mode variants or future revisions:** Oliver (Townica NOW), Rosa (Giving Stories), Milo (food truck, Townica Free/MAX), Amara (furniture entrepreneur, Competition Clarity/Market Make Up), Ella (branded Townica pamphlets and bank listings), Kai (Retail Banking Market report), Theo (Sprocket workshop). They are not required in the 5–9 minute full-mode route. Do not create separate optional quests in this phase. In the focused journey, reuse an existing principal character and optionally a short cameo from this reserved cast only if the additional interaction fits the 2–3 minute target.

## 4. Main narrative: exact prototype dialogue and actions
Dialogue below is **draft game copy**. Keep each line short, one or two sentences; support keyboard/space advance and clickable choices. Each beat has a canonical happy path and gentle retry, no irreversible failure.

### 4.1 Town Square: introduction
Mayor: “MOBI! Our town is growing, and we're holding our very first Community Festival!”
Mayor: “We have wonderful neighbors, businesses, a community bank, and people bringing everyone together. Can you help each of them make one connection?”
Choices: `Let's do it!` (start `quest.festival`) / `How does it work?` (Mayor: “Follow the colored paths. Help someone in each neighborhood, then come back to me!”; then start).
On start: set `quest.festival=active`, activate Riverside waypoint, show four empty HUD icons. Town Hall remains available as progress hub, but not mandatory for timed route.

### 4.2 Riverside: Local Supporters connection
Eleanor: “My granddaughter's birthday is coming up. I'd love a local place with special cupcakes, but I don't know all the new shops.”
MOBI choices: `Let's discover a local bakery.` (correct) / `Let's ask what she needs.` (Eleanor: “A local bakery with something fun for kids!”; returns to selection).
Prompt: **Choose MOBI's tool**. Correct `tool.townica`, mode `townica.discovery`; wrong tool yields “That could help with another problem. Let's try finding a local business.” and reopen belt.
Minigame `minigame.townica_categories`: category options Bakery & Sweets, Home Repair, Restaurants, Furniture. Choose Bakery & Sweets; show fictional results Willow Cupcakery, Harbor Hardware, Petal & Pine. Choose Willow Cupcakery. Two steps, retry without penalty.
Eleanor: “Willow Cupcakery! That's perfect. I'll stop by and support Nina's shop!”
Set `connection.supports=true`, `flag.eleanor_found_nina=true`, unlock Main Street objective. Success toast “A neighbor found a local business!”

### 4.3 Main Street: Local Businesses connection
Nina: “Eleanor just found us! Children's cupcakes have been popular, but before I grow I want to understand this neighborhood.”
MOBI choices: `Let's look at the market.` / `What's your question?` (Nina: “Is this a growing area, and is there evidence of demand?”).
Choose `tool.data_diamonds`, mode `market_review`. The minigame displays **fictional demo evidence**: (A) local households with children rising, (B) repeat requests for party cupcakes rising, (C) an unrelated weather fact. Player selects A and B as relevant clues, then selects “Promising, but investigate further” rather than “Guaranteed success”. Data Diamonds is portrayed as market intelligence, not a promise of demand or profit.
Nina: “Now I know what to investigate before deciding. I'd love to bring cupcakes to the festival!”
Set `connection.businesses=true`, `flag.nina_festival_vendor=true`; unlock Financial District waypoint. Success toast “A local business found a clearer path!”

### 4.4 Financial District: Community Banks connection
Devon: “Our Community Banks want to meet growing Local Businesses. Can you help me identify a potential prospect?”
MOBI chooses `tool.data_diamonds` for `commercial_prospecting` **only if the approved product registry groups Commercial Prospecting there**. Otherwise show a report mode in a generic ACC report interface without falsely assigning a product family; do not add a sixth device without approval.
Minigame `minigame.prospect_match`: fictional prospect cards: Willow Cupcakery (new, growing activity), Harbor Hardware (established), Unrelated Out-of-Town Shop. Select Willow Cupcakery; explain “A lead worth a conversation, not a guaranteed customer.”
Devon: “Nina's business looks worth getting to know. I'll introduce myself and share Sprocket as a resource for her hiring and onboarding planning.”
Set `connection.banks=true`, `flag.devon_nina_connection=true`, `flag.sprocket_shared_with_nina=true`; unlock Civic Gardens waypoint. **No loan approval, credit decision, or financing outcome is implied.**

### 4.5 Civic Gardens: Community Partners connection
Sarah: “We've got a festival to put together! Nina can bring treats, and the community wants ways to participate.”
Grace: “Let's also help people discover businesses that support local initiatives.”
MOBI selects `tool.giving_stories` to inspect a small set of **fictional** community-support stories, then completes `minigame.festival_match` by assigning: Nina → Treats, Sarah → Business showcase, Grace → Community initiatives. Provide clear matching feedback, no penalties.
Sarah: “Now everyone has a place to contribute!”
Grace: “And people can discover the stories behind those contributions.”
Set `connection.partnerships=true`, `flag.festival_ready=true`. Objective: “Return to the Mayor in Town Square.”

### 4.6 Town Square: festival finale
On return when all four flags are true, activate festival props on independent object layer (stalls, flowers, banners, stationary character cameos). Do not swap the locked background. Allow player to walk through a small celebration area and interact with Mayor.
Mayor: “MOBI, look what you've helped us build!”
Mayor: “Local Supporters, Local Businesses, Community Banks, and Community Partners came together. Four community roles. One stronger community.”
Show **COMMUNITY CHAMPION** victory, “Four community roles. One stronger community.” Provide `Explore the Festival`, `MOBI's Toolkit`, and `Play Again` buttons.
Mayor: “That's our Community Connection!”
Show **COMMUNITY CHAMPION** victory, “Four neighborhoods. One stronger community.” Provide `Explore the Festival`, `MOBI's Toolkit`, and `Play Again` buttons. Toolkit briefly explains each **actually used** family/mode; no sales claims or pricing. Any link to ACC product pages must be explicitly approved and configured later.

## 5. Four focused journeys
All focused modes start with Mayor's 10–15 second context, require physical walk to borough, reuse the borough's challenge, and end with a role-specific victory card. They must not set the four full-mode flags or unlock the full festival. Target 2–3 minutes each including movement.
- `mode.supports`: Eleanor / Townica discovery. Win: **Local Supporters Champion**.
- `mode.businesses`: Nina / Data Diamonds evidence. Win: **Local Businesses Champion**.
- `mode.banks`: Devon / Commercial Prospecting lead identification. Win: **Community Banks Champion**.
- `mode.partnerships`: Sarah and Grace / Giving Stories discovery. Win: **Community Partners Champion**.
End each with one concise “What ACC helped accomplish” card and buttons `Try Community Connection` / `Choose Another Journey`. No mandatory signup or sales pitch.

## 6. Minigame technical contracts
Each challenge must implement the existing minigame interface, returning `{ minigameId, outcome: 'success'|'retry'|'cancelled', modeId, questId, awardedFlags: string[] }`. Idempotently award completion only once. Wrong answers provide a hint and retry without resetting travel or quest progress. `Escape` cancels back to dialogue without marking objective complete. Pause movement while overlays are open. Ensure the minigame UI fits a desktop booth display and remains readable on narrow browsers.

| ID | Required tool/mode | Success rule | Approx. target |
|---|---|---|---:|
| `minigame.townica_categories` | Townica / Discovery | choose Bakery & Sweets, then Willow Cupcakery | 20–35s |
| `minigame.market_evidence` | Data Diamonds / market review | choose two relevant fictional clues, cautious conclusion | 25–40s |
| `minigame.prospect_match` | Commercial Prospecting report interface; family mapping pending confirmation | choose Willow Cupcakery, acknowledge lead not guarantee | 20–35s |
| `minigame.festival_match` | Giving Stories + festival assignment | match three contributions correctly | 25–40s |

## 7. Data schema and integration identifiers
Prefer existing stable IDs and content registries from handoff; create aliases only where necessary. Do not rename existing saved quest IDs without migration. Suggested definitions:

```ts
type ModeId = 'mode.full'|'mode.supports'|'mode.businesses'|'mode.banks'|'mode.partnerships';
type BoroughId = 'supports'|'businesses'|'banks'|'partnerships';
interface JourneyDefinition {
  id: ModeId;
  label: string;
  requiredConnections: BoroughId[];
  initialScene: 'town_square';
  victoryId: string;
  targetSeconds: [number, number];
}
interface ConnectionState {
  supports: boolean; businesses: boolean; banks: boolean; partnerships: boolean;
}
interface GameSession {
  schemaVersion: 2;
  modeId: ModeId;
  currentScene: string;
  playerPosition: {x:number;y:number};
  connections: ConnectionState;
  questState: Record<string,unknown>;
  flags: Record<string,boolean>;
  victoryShown: boolean;
}
```

**Event sequence:** `DIALOGUE_CHOICE_SELECTED` → `TOOL_SELECTED` → `MINIGAME_COMPLETED(success)` → `QUEST_OBJECTIVE_COMPLETED` → `CONNECTION_COMPLETED(boroughId)` → HUD update, autosave, world object changes. In full mode, all four true emits `FESTIVAL_READY`; focused mode emits `JOURNEY_COMPLETE` only for selected borough. Never grant a connection merely by entering a scene or selecting a tool.

## 8. Placement and navigation rules
Do not invent final coordinates from concept art. Use current scene maps and place all required stationary characters on accessible walkable ground near paths, with visible E interaction radius and one active objective marker. Town Square links: west Riverside, east Main Street, south Financial District, north Civic Gardens. Town Hall accessible from Town Square. In focused modes, show only selected borough waypoint; all scenery may remain traversable. Do not gate exits with invisible walls. If a player visits out of sequence in full mode, characters give short contextual dialogue and the current quest remains active.

## 9. Acceptance criteria / tests
1. Five title modes selectable; separate save state for each.
2. Full mode: Mayor intro, four borough challenges, return, playable festival, victory within 5–9 minutes in representative manual playtest.
3. Focused modes: one borough objective and role-specific victory; no full festival unlock.
4. Four-icon HUD remains visible during exploration and accurately reflects state after save/reload.
5. Only MOBI moves. No day/night, NPC AI, combat, optional questlines, or economy.
6. Wrong tool / wrong puzzle answer gives a retry path without losing progress.
7. Tool names are canonical; don't create a device per product variant.
8. Locked background and independent object rendering preserved; festival props are stateful overlays.
9. No duplicate rewards or flags after repeated interaction or reload.
10. Dialogue, quests, and minigames loaded from data rather than hardcoded into scene classes.
11. All content references resolve; no missing asset crashes; placeholders clearly marked.
12. TypeScript checks, tests, and production build pass. Manual visual tests explicitly reported, not assumed.
13. Current working Phaser prototype remains functional, with minimal necessary changes.

## 10. Agent implementation order (credit-efficient)
1. Inspect existing handoff architecture, identify reusable APIs and current stable quest IDs.
2. Implement mode selection, mode-isolated saves and HUD first.
3. Add content pack for Mayor and four borough beats, preserving existing event contracts.
4. Implement or adapt four small minigames using the existing framework.
5. Wire world flags, finale and focused victories.
6. Add automated tests for mode isolation, connection gates, minigame success/retry, idempotence and save/load.
7. Run one complete typecheck/test/build pass and a focused manual smoke test. Report actual results and outstanding limitations.

## 11. Decisions not to silently invent
- Whether Commercial Prospecting is represented as a Data Diamonds Tool mode or a separate report UI: **verify against approved ACC product material** before final labeling. For prototype, use neutral “Commercial Prospecting Report” overlay.
- Exact findings of market reports: **fictional scenario only**, not claims about real market demographics or demand.
- Townica NOW, MAX, Sprocket, Retail Banking Market, branded pamphlets and other approved user-journey content are reserved for later content revision unless explicitly added to a focused journey.
- Final images, character portraits, audio, product URLs, pricing, licensing and public deployment remain out of scope.

**Definition of success:** A newcomer can play and win the main route in one sitting, understand the four interconnected roles and the purpose of ACC tools, feel accomplished, and optionally replay a role-specific journey without reading a long explanation.
