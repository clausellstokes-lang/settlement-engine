# DOSSIER-LOOK — handoff to the samples seat (2026-12-05, 18:4x UTC)

Seat: DOSSIER-LOOK, builder of the fifteenth chair (chair session `session_01FE9mEv3RC6AWnTvt7pqn3C`).
Lane: `lane/dossier-look-2026-12-05`, cut at `e32398b0` (lane/pdf-cure-2026-12-04). Handed off near the context line
(rule 14). The next seat's task is §5 below, the chair's order of 18:30 UTC. The chair's record: `lane/chair-2026-11-08`
at `c961722c76` — read `docs/chair/2026-12-04/fifteenth/dossier-look-research/ROADMAP.md` (status DECIDED) whole and the
section "Our own pages" of `.../dossier-look-research/inspection/SCORERS-REPORTS.md`.
(`git fetch origin lane/chair-2026-11-08 && git show FETCH_HEAD:<path>`.)

## 1. The commits on the lane (all guards and records; no live code changed; every one complete)

| commit | holds | complete? |
|---|---|---|
| `8b2a8c8d` F0 | `tests/ui/dossierWordsHold.test.jsx` + `tests/ui/dossierWordsHold.base.json`: the words hold, first cut (owner and one players' state) | yes; superseded in content by F0b–F0d (same two files) |
| `f1e595b5` F0b | every control with `aria-expanded="false"` clicked until none is left, every `<details>` opened; reader attributes counted; controls opened recorded per cell | yes |
| `9fcd7516` F0c | the page states set to the security reader's: owner; players' page stamped at rest; unstamped at rest; gallery, unmarked | yes |
| `86e40732` F0d | the states named exactly so in the record and the test title | yes (record proven equal to F0c's but for its keys) |
| `6b37dd3a` | `OWNER-RULINGS-ON-THE-LOOK.md`: every owner removal, veto and keep on the look; OWNER words vs BUILD sentence | yes (items in the off-repo kit not read: listed at its foot) |
| `6129781f` D3 | `tests/design/organicSampleTowns.test.jsx` (tool + guard) + `src/components/organic/samples/towns/{city,thorp}.town.json` | yes for Economics, History, Notes and the frame; **the ROADMAP asks to EXTEND it with Overview, Institutions and People** |
| `91e8e695` F0e | `tests/ui/dossierHouseTwins.test.jsx` + `.base.json`: the players' page against the town less every house its page hides, and its arithmetic | yes |
| `fd7d67a3` | this handoff (first cut) and `LOOK-AUDIT.md` (the audit as reported; hiding lines struck) | superseded by this commit |
| (this commit) | this handoff, complete; `tools/look-live-town.cjs` (the capture harness) | yes |

## 2. Commands and their expected output

All vitest runs go through the shared mutex tier and are read through gate-tail (never through a pipe):
`GATE_MUTEX_TIER=shared sh scripts/gate-tail.sh sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <file>`.
The suite prints no console line on a pass: read `Tests N passed` and the gate-tail `exit: 0` line.

| what | command (after the prefix above) | expected |
|---|---|---|
| words hold | `tests/ui/dossierWordsHold.test.jsx` | `Tests  2 passed (2)`, ~140 s. Record: 18 towns, 1,386 cells (360 owner + 342 × 3 players'/gallery states), 10,406 controls opened. A red lists `<seed> <tab>.<state> words a -> b opened x -> y`. |
| words hold, re-take | prefix with `DOSSIER_WORDS_RECORD=1` | rewrites `dossierWordsHold.base.json`; only from a tree whose sole look commits are the guards (R1), and after the FIGURES lane is merged (its diff: that lane's three players'-page strings and nothing else) |
| twins | `tests/ui/dossierHouseTwins.test.jsx` | `Tests  2 passed (2)`, ~90 s. Record: 9 towns × 2 states × 19 tabs = 342 cells, 0 differences, two `abs: income shares sum` entries (village-23 85, metropolis-0 89) until the FIGURES lane lands |
| twins, re-take | prefix with `DOSSIER_TWINS_RECORD=1` | rewrites `dossierHouseTwins.base.json` |
| sample towns (guard) | `tests/design/organicSampleTowns.test.jsx` | `Tests  2 passed (2)`, ~12 s |
| sample towns (tool) | prefix with `LOOK_SAMPLE_TOWNS=1` | rewrites `src/components/organic/samples/towns/{city,thorp}.town.json` (70,239 / 11,999 bytes today); Sanctamagnum (city, 8,770), Kalidvor (thorp, 8) |
| the bench | `tests/design/organicSamples.test.js` | `Tests  4 passed (4)`; the five approved pages byte-identical. Re-mint ONLY new samples: `UPDATE_ORGANIC_SAMPLES=1` rewrites every page in `docs/samples/organic-craft/` + `index.html` — check `git diff --stat docs/samples/organic-craft` shows the five approved files unchanged |

## 3. The two fixture towns as the LIVE dossier (works from a clean checkout)

1. `npm ci`, then the dev server: `npm run dev -- --mode e2e --port 5173 --strictPort` (local data, mock auth).
2. `node docs/chair/2026-12-04/fifteenth/dossier-look/tools/look-live-town.cjs <city|thorp> <owner|players> <1440|390> <outdir> [dsf=2]`
   It signs in as a premium GM (localStorage `settlement_mock_auth`), opens `/create`, births the town exactly as the
   fixture tool does (`generateSettlementPipeline(birthConfig({...DEFAULT_CONFIG, settType}), null, { seed, customContent: {} })`
   with seed `look-city` or `look-thorp`, after `loadGenerationLawPayloads()`), and then:
   - **owner**: `window.__store.getState().setSettlement(s)` — the live dossier of the fixture's town;
   - **players**: mounts the real `src/components/PublicDossierView.jsx` over the players' page stamped at rest
     (`projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []))`) in place of
     the app's `<main>`.
   It writes a first-screen shot and a full-page shot of every tab: `<town>-<audience>-<tab>-<width>.png`.
   Verified 18:4x UTC: city/owner/390 23 shots, city/players/390 19, thorp/owner/1440 23, thorp/players/1440 19; the
   town names printed are the fixtures' (Sanctamagnum, Kalidvor).
3. These are NOT the towns of the audit's screenshots: the dev page's own "Generate" births the same seed differently
   (its random dials). Use the harness for any before/after pair and say so in a caption.

## 4. The capture harness and the gotchas

- The repository pins its own Playwright; its browser build is absent on the cloud image. The harness falls back to
  `LOOK_CHROMIUM` or `/opt/pw-browsers/chromium`. Do not run `playwright install`.
- React for a mount inside the dev page must be imported by the exact `?v=` URLs in
  `performance.getEntriesByType('resource')`; a plain `/node_modules/.vite/deps/react.js` makes a second React.
- Click tabs with `el.click()` inside the page: after a scroll, the sticky arrow header intercepts Playwright's clicks.
- Full-page shots paint the pinned footer mid-page: the harness adds `footer{position:static!important}` for the shot.
- The pipeline's first generation in a fresh page takes ~5–10 s; wait for `[role="tablist"][aria-label="Dossier sections"]`.
- The DEV "flags" button and the "Ask the Surveyor" slate square appear in every shot (the second is a finding: the
  Button's inline min-height/border/radius beat `.sf-door-tab` in `src/index.css`; its cure goes with CHROME).
- The sample bench: `SAMPLES` in `src/components/organic/samples/registry.jsx`; `organicSamples.test.js` pins the five
  ids with `toEqual` (adding ids edits that test) and holds every page byte-identical; add NEW selectors only in
  `samples.css`, never touch `organic.css` or an existing selector. `organicFixtureLeak.test.js` forbids any live import
  of `samples/` — that, plus a build's chunk list, is how you show the samples stay out of the app's bundle.
  `.oc-rubric`, `.oc-prose`, `.oc-dropcap` read role vars set only under `.oc-surface`: compose inside the surface.
- Fixtures are `.json` on purpose: a `.js` file under `src/components` is linted (max-lines 600) and walked by the
  raw-colour budget (`tests/lint/rawColorLiteral.test.js`, EXACT 1,198).
- Laws that bind a new primitive: the chip law and surface-register map (`src/design/boundBook.js`); eslint
  `visual-budget/no-raw-color`, `no-raw-fontsize`, `jsx-hygiene/no-raw-button`; the style walker's phrases ("the
  engine", "the ledger", "the record", "per cent", "faction" may not rise in printed strings); motion only through
  `oc-m-*` / `MOTION`; `tests/design/contrast.test.js` pins every ink-on-ground pair; organic code stays out of the eager
  `main.jsx` graph. The owner's rulings: `OWNER-RULINGS-ON-THE-LOOK.md`.
- `design/proseScale.js :: proseFontSize` stays as it is (the chair's R5): the register sets type by class.

## 5. The task: the chair's order of 18:30 UTC, quoted in full

> CHAIR -> DOSSIER-LOOK. ROADMAP DECIDED. 18:30 UTC on 2026-12-05. SAMPLES FIRST; F1 to F4 stay HELD; no live tab moves until the owner has seen the samples and answered.
>
> READ FIRST: `git fetch origin lane/chair-2026-11-08` (tip c961722c7; the push is in flight, retry in a few minutes if you see an older tip), then the whole of `docs/chair/2026-12-04/fifteenth/dossier-look-research/ROADMAP.md` and the section "Our own pages" of `.../dossier-look-research/inspection/SCORERS-REPORTS.md` (per-tab counts of boxes, stripes, pills, bars and sizes on today's tabs). Section 3 is the fourteen devices; section 4 the tabs; section 5 what is refused; section 6 what the owner decides.
>
> BEFORE YOU START: tell me your context use. If you are past about 60 per cent, write your handoff on the lane and say so; I start a fresh seat for the samples from your tip.
>
> THE ORDER: THE SAMPLE SET.
> 1. New files only. The five approved samples stay byte-identical (`tests/design/organicSamples.test.js`); new ids in `src/components/organic/samples/registry.jsx :: SAMPLES`; new selectors only, no existing selector touched. Nothing under `src/components/new/tabs` changes. The samples must not enter the app's bundle: say how you know.
> 2. Extend the two fixture towns (`city.town.json`, `thorp.town.json`) with what Overview, Institutions and People print, by the same test (`LOOK_SAMPLE_TOWNS=1`).
> 3. One author writes the primitives, then the compositions: the sheet head; the group label; the entry (bold lead-in name, run-in particulars, description one size smaller, run-in lines); the field list; the account; the schedule with its phone form (a list of name and figure stays a table, anything wider becomes entries); the roll and the comma line; marks with their key; the clerk's word; the margin key that folds in above its entry on a phone; the rules; the index tabs; the rating word with its two measures.
> 4. THE PAGES, each for BOTH towns, at 1440 and at 390:
>  S1 the frame with Overview: the sheet head in two orders of its particulars (today's, and kind and size, government, population); "The place" held to a reading measure; the situation register with the rating in THREE forms side by side (the word alone; the word with a short track of boxes; the word with a graduated rule); conflicts as entries; the origin line as an indented italic quotation with no rule at its left.
>  S2 Institutions: entries under group labels; the one status word as a clerk's word; the accents in THREE forms side by side: A today's left stripes; B the category as a word in the margin and one coloured rule for the active crisis only; C a stripe kept only where the tab prints its key, three colours at most.
>  S3 Economics: the head as a field list; Income Sources as an account in the OWNER's state (total under a double rule, the closing sentence) and in the PLAYERS' stamped state (the unit line under the head, no total; its shares computed in the sample from the rows it prints, summing to 100; the live helper comes from the figures lane, say so in the sample's note); exports and imports as rolls with the dagger and its key; local produce a roll; Food Security an account; Economic Flows a schedule.
>  S4 History: tensions as entries; the founding as a field list; events as annals with the date in the margin.
>  S5 People: entries under group labels across the full measure; the fold.
>  S6 Notes: DM Notes on feint rules; AI Notes in slate; the Chronicle as annals.
> 5. TYPE: at most five sizes of writing on a page, none under the phone floors; Lora for anything read as a sentence, Nunito for labels and controls; prose held to about 75 characters a line.
> 6. WHAT BINDS (your rulings table at 6b37dd3a7): the frame law (show one empty section on the thorp, head printed); the flush rule; no icons; the "?" pills stay; one status word per house; the order of blocks; every name a link; no new sentence. A sample's words are the fixture's words. For the vetoable word changes show both forms side by side: "Total"; the dagger line for "Blue = re-exported transit goods"; sentence-case heads.
> 7. LOOK AT THEM IN A BROWSER, every page at both widths, beside the live tab of the same town, before you report. The owner asked for eyes, not code alone. Fix what you see.
> 8. GATES with gate-tail: `tests/design` whole, `tests/lint` whole; the five approved pages' hashes unchanged (show them); the raw byte change of first paint (expected none).
> 9. DELIVERY: commit on your lane; when the set is complete push the lane ONCE and send "LOOK SAMPLES <sha>", at most 350 words and one table: sample id; towns; devices shown; sizes of writing used; boxes, stripes, pills and bars; whether its words equal the fixture's runs. I make the before-and-after sheets for the owner here from your tip, so commit no image.
>
> ALSO, when you reach F1 (not now): a guard in `tests/design` that counts, per live tab, boxes (a rectangle framed on three or more sides or filled, over 30 px tall), left stripes (a left border of 2 px or more, thicker than the right), pills (a framed or filled label 8 to 30 px tall holding 1 to 50 characters), bars (a fill inside a track at most 26 px tall) and distinct sizes of writing, with ceilings pinned at today's values that only fall.
>
> Defects to cure with the tab that owns them (roadmap 2.6): Daily Life asks for Georgia (`src/components/new/tabs/DailyLifeTab.jsx`, two places); Economics prose lines flush outside the padding; Foundations status words about 7 px high; Overview's paragraph about 165 characters a line; People rows a quarter of the width; icons in the sub-tab strip at desk width; plot hooks' edge colours without a key; Relationships form controls in a system face (confirm).
>
> Unchanged: merge the figures lane before any live Economics or Power tab; the third join's tip comes to you when it lands. Box for the sample set: three hours. Acknowledge with "LOOK SAMPLES TAKEN" and your context use.

Standing alongside it: the FIGURES lane (`lane/figures-2026-12-05`) merges into this lane before any live Economics or
Power tab moves, and F0's record is re-taken then; the third join's tip comes from the chair and is merged (a merge
commit, no rewrite). Pushes are batched: each costs the owner a deployment slot. Never `--no-verify`, never a force
push, never `master`, no pull request.
