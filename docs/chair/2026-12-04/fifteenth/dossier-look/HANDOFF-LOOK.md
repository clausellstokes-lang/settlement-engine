# DOSSIER-LOOK — handoff to the samples seat (2026-12-05 18:3x UTC)

Seat: DOSSIER-LOOK, builder of the fifteenth chair (chair session `session_01FE9mEv3RC6AWnTvt7pqn3C`).
Lane: `lane/dossier-look-2026-12-05`, cut at `e32398b0` (lane/pdf-cure-2026-12-04). Handed off near the context
line (rule 14); the next order is the chair's **SAMPLES FIRST** (its message of 18:30 UTC and
`docs/chair/2026-12-04/fifteenth/dossier-look-research/ROADMAP.md` on `lane/chair-2026-11-08`, pushed after
`a439e615a`). F1–F4 (live tabs) stay HELD; no file under `src/components/new/tabs` changes in the samples order.

## What is on the lane (all build guards and records; no live code changed)

| commit | what |
|---|---|
| `8b2a8c8d` F0 | `tests/ui/dossierWordsHold.test.jsx` + `.base.json`: the words hold |
| `f1e595b5` F0b | every fold opened, reader attributes, the record lists controls opened per cell |
| `9fcd7516` F0c | page states = the security reader's (stamped / unstamped at rest) |
| `86e40732` F0d | state names: `owner`, `players stamped at rest`, `players unstamped at rest`, `gallery, unmarked` |
| `6b37dd3a` | `OWNER-RULINGS-ON-THE-LOOK.md` (removed / kept / superseded; OWNER words vs BUILD sentence) |
| `6129781f` D3 | `tests/design/organicSampleTowns.test.jsx` + `src/components/organic/samples/towns/{city,thorp}.town.json` |
| `91e8e695` F0e | `tests/ui/dossierHouseTwins.test.jsx` + `.base.json`: the players' page against its twin |
| (this commit) | this handoff and `LOOK-AUDIT.md` |

### The two guards (run with the shared mutex tier; read through gate-tail)
- Words hold: 18 towns × 20 tabs × 4 states = 1,386 cells, every control with `aria-expanded="false"` clicked until
  none is left, multiset of non-space characters of text + `title`/`aria-label`/`aria-description`/`alt`/`placeholder`.
  ~140 s. Door: `DOSSIER_WORDS_RECORD=1`. Its record is ALWAYS re-taken from a tree whose only look commits are the
  guards (the chair's R1). It must be re-taken after the FIGURES lane (`lane/figures-2026-12-05`) is merged: the diff
  should show only that lane's three players'-page strings.
- Twins (the players' page against the town less every house its page hides): 9 towns × {stamped, unstamped} × 19 tabs
  = 342 cells, 0 differences; two income share sets short of the whole (a known players'-page item the FIGURES lane
  cures). ~90 s. Door: `DOSSIER_TWINS_RECORD=1`.
- Command: `GATE_MUTEX_TIER=shared sh scripts/gate-tail.sh sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <file>`.
  The suite prints no console lines on a pass; read "Tests N passed" and the record's cell count.
- Retiring either guard is deleting its two files.

### The sample bench (D3)
- Tool: `LOOK_SAMPLE_TOWNS=1 npx vitest run tests/design/organicSampleTowns.test.jsx` (jsdom). Writes frozen JSON;
  every ordinary run checks existence, seed and size (< 400 KB).
- Towns: `look-city` → Sanctamagnum, city, 8,770 (70 KB); `look-thorp` → Kalidvor, thorp, 8 (12 KB, the thin case).
  They hold the record fields Economics, History and the frame read, the PRINTED text runs of the live Economics,
  History and Notes tabs (owner; players stamped at rest; every fold opened; each run flagged h/b/i), and the frame's
  tab groups + labels. The ROADMAP asks to extend them with Overview, Institutions and People by the same tool.
- These pipeline-born towns are NOT the towns of the audit screenshots: the dev page's store births the same seed
  differently (its random dials). For the before/after pair, load the pipeline-born settlement into the dev page's
  store and capture the live tab of the same town; say so in the samples' caption.
- Fixtures are `.json` on purpose: a `.js` file under `src/components` is linted (max-lines 600) and walked by the
  raw-colour budget.

## The sample set mechanism (how to add samples without touching anything)
`src/components/organic/samples/registry.jsx :: SAMPLES` enumerates; `tests/design/organicSamples.test.js` SSR-renders
each (`renderToStaticMarkup`, node env) to `docs/samples/organic-craft/<id>.html` with fonts, organic token vars,
`organic.css` and `samples.css` inlined, and holds each byte-identical; `UPDATE_ORGANIC_SAMPLES=1` re-mints. Its first
test pins the five ids with `toEqual` (adding ids edits that test). Any change to `organic.css` or to existing
selectors in `samples.css` re-mints the approved five: add NEW selectors only and show the five hashes unchanged.
`tests/design/organicFixtureLeak.test.js` forbids any live import of `samples/` (that is how the samples stay out of
the app's bundle; confirm with a build's chunk list). `.oc-rubric`, `.oc-prose`, `.oc-dropcap` read role vars set only
under `.oc-surface`: mount the sample inside the surface (the existing samples do).

## Laws that bind a new primitive (from the gap inventory)
Chip law and surface-register map (`src/design/boundBook.js`); raw-colour budget EXACT (`tests/lint/rawColorLiteral.test.js`,
1,198; bank a shrink in the same commit); eslint `visual-budget/no-raw-color`, `no-raw-fontsize`, `jsx-hygiene/no-raw-button`;
the style walker's phrases ("the engine", "the ledger", "the record", "per cent", "faction" may not rise in printed
strings); motion only through `oc-m-*` / `MOTION` with reduced-motion statics; `tests/design/contrast.test.js` pins every
ink-on-ground pair; `boundBookSubstrate` (a new register, step or motion kind is a law change); organic code stays out of
the eager `main.jsx` graph. The owner's rulings: `OWNER-RULINGS-ON-THE-LOOK.md` (frame law: never cut an empty section;
flush rule whole; "?" pills stay; one status word per house beside its name; no icons; block and tab order fixed).

## Capture harness (what worked; scripts are not on the lane)
- Dev server: `npm run dev -- --mode e2e --port 5173 --strictPort` (local data; mock auth via localStorage
  `settlement_mock_auth` = `{user:{id,email,user_metadata:{}}, session:{access_token}, tier:'premium', role:'user'}`).
- Generate: on `/create`, wait for `window.__store`, then `updateConfig({ settType, magicExists })` and
  `await generateSettlement(seed)`; press Escape; wait for `[role="tablist"][aria-label="Dossier sections"]`.
  Group tabs `#sf-group-<id>`, sub-tabs `#sf-tab-<id>`; click with `el.click()` in the page (the sticky header
  intercepts Playwright clicks after scrolling).
- Players' page in the dev page: import React and react-dom/client by the exact `?v=` URLs found in
  `performance.getEntriesByType('resource')` (a plain path makes a second React), then mount
  `/src/components/PublicDossierView.jsx` over a projected dossier.
- Full-page shots paint the pinned footer mid-page: add `footer{position:static!important}` for the shot.
- Screenshots: deviceScaleFactor 2 for shots a person sees, 1 otherwise.

## Findings not yet routed elsewhere
- "Ask the Surveyor" door: Button's inline min-height/border/radius beat `.sf-door-tab` (index.css); a blank 44 px
  square over the 390 column. Cure goes with CHROME (the chair's ruling 4).
- Desktop prose sizes: `design/proseScale.js :: proseFontSize` is left alone (ruling R5); the register sets type by
  class on the oc-type scale.
