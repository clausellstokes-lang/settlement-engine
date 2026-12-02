# JOIN B — STATE (fourteenth chair; seat on `lane/join-b-2026-12-02`)

Start file: `docs/chair/2026-12-01/fourteenth/prompts/START-JOIN-B.txt` on `lane/chair-2026-11-08`.
The seat builds no behaviour and cures nothing: it merges points 128, 124e, 127 and 124d onto the line, settles what two points
changed in one file by keeping both, re-runs registers by their doors, runs the gates, and reports.
CONFIRMED = executed in this seat's container; UNVERIFIED otherwise. Hours from `date -u`.

## J1 — set up (CONFIRMED, 12:50 UTC 2026-12-02)

- Base: the line `lane/join-2026-11-14` = 3b04efafcff7eb5254df6de73ab9ef8ec780fac4 (the branch `lane/join-b-2026-12-02` already
  stood there, local and remote). `npm ci` exit 0; unshallowed; `review-fixes-2026-07-08` fetched.
- Points, each read at its remote tip and each a descendant of 08bbea4e7 that contains neither 130 nor 129:
  128 f6e81a0faa3a135c27520427e4939c9485322ffc, 124e a3fce78636e60ea00477efc440896f5ce98335dc (both named in the start file);
  127 at e123fd768 and 124d at 3ee4b445c on origin (NOT merged until the chair's message names them).
- Births tool: the eleventh chair's `docs/chair/2026-11-27/eleventh/rmeasure/tools/births.mjs` (plan-C, plan-V; sha256 of
  each born record), copied to scratch outside the repository; each tree in its own detached worktree. Base: 1,800 born.

## THE OVERLAP TABLE (`git diff --name-only 08bbea4e7 <sha>`; "base" = 130 + 129, i.e. 08bbea4e7..3b04efafc)

### Source and test files that two or more change (docs/chair excluded), and the textual result (`git merge-tree` dry runs)

| file | changed by | textual conflict | settlement |
|---|---|---|---|
| `src/domain/factionRename.js` | 124e, 124d | 124e x 124d (imports) | the shared three: KEEP BOTH (diff below at the 124d merge) |
| `src/store/aiSlice.js` | 124e, 124d | 124e x 124d (`applyCosmeticRename`) | the shared three: KEEP BOTH |
| `src/lib/narrativeMutations.js` | 124e, 124d | none | clean |
| `src/domain/crisis/crisisHooks.js` | 128, 127 | 128 x 127 | RULED JB-1 (1): both |
| `src/domain/voices/cardIds.js` | 124e, 127 | 124e x 127 | RULED JB-1 (2): combine by road, one test of the seat's |
| `src/components/settlements/helpers.js` | 124e, 124d | 124e x 124d (`aiDataOf` twice) | RULED JB-1 (3): 124d's exported one only |
| `tests/property/editCorpusRatchet.test.js` | 124e, 124d | 124e x 124d (the pinned pair) | RULED JB-1 (4): measured; [22, 2] or STOP |
| `vite.config.js` | 124e, 124d | 124e x 124d (the lazy row and its note) | RULED JB-1 (5): both modules, both notes |
| `src/components/SettlementDetail.jsx`, `settlement/EventComposer.jsx`, `store/settlementPendingEdits.js`, `store/settlementRenameHelpers.js` | 124e, 124d | none | clean |
| `src/components/settlementDetail/SettlementDetailEditNames.jsx` | 124e, 127, 124d | none | clean |
| `src/components/session/SessionMode.jsx`, `generators/generateSettlementPipeline.js`, `narrativeGenerator.js`, `npcGenerator.js`, `people/representatives.js` | 128, 127 | none | clean |
| `src/data/people/personMention.js`, `src/generators/people/goals.js` | 127, 124d | none | clean |
| `src/components/settlements/SettlementCard.jsx` | 128, base | none | clean (at the 128 merge) |
| `src/components/surveyor/InterpretApplyPanel.jsx`, `tests/components/surveyorInterpretApplyPanel.test.jsx` | 124d, base | none | clean |
| `src/utils/generateCampaignPDF.js`, `src/utils/generateWorldBook.js` | 127, base | none | clean |

### Registers, censuses, baselines and manifests that more than one moves, each with its DOOR

| register | moved by | door |
|---|---|---|
| lighting census `tests/lint/.lighting-census-baseline.json` | all four and base | `LIGHTING_CENSUS_REFREEZE='JOIN B' LIGHTING_CENSUS_NOTE=… npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js` on a clean tree; LAST |
| wiring census `docs/content/wiring-census.json` (producerIndexFiles) | all four and base | `node scripts/wiring-census.mjs`, then `--check` |
| mutation-coverage manifest `scripts/mutation-coverage-manifest.json` | 128, 127, base | entries by hand, the union; `tests/lint/mutationCoverageManifest.test.js` |
| phone census `tests/components/phoneChromeFloor.census.test.js` `/settlements` | 128 (866→867), base (129: 866→865) | the census test re-measures; never a sum |
| writer-reach `scripts/.writer-reach-baseline.json` | 124d (row open, K12-S36), base | `node scripts/check-writer-reach.mjs --write`, shrink-only, clean tree |
| presumedThings `tests/lint/presumedThings.widened.register.json` | 128, 127, base | `node scripts/presumed-things-door.mjs --check`; its walker |
| presumption classes `tests/lint/presumptionClasses.register.json` | 128, 127 | its walker in `tests/lint` |
| prose numerics `tests/lint/.prose-numerics-baseline.json` | 128, base | `tests/lint/proseNumerics.test.js` |
| edit-corpus ratchet `tests/property/editCorpusRatchet.test.js` (the pinned pair) | 124e, 124d | measured by import (JB-1 (4)) |
| first-paint register `tests/build/vendorPdfLazy.test.js :: CLOSURE_BUDGET_BYTES` | none moves it | NOT MOVED (127-38, 127-40) |

Moved by one point only (verified by their ordinary runs in `tests/lint` and the points' own tests): observed-shape readers
baseline and STRESS_TYPE_MAP (128); factLayers register and the dossier phone floor test (127); the affordance manifest (124d).

## J2 — THE MERGES

### 128 (f6e81a0fa) — CONFIRMED, 13:0x UTC

- `git merge --no-ff f6e81a0fa`: merge commit 6c99329d2. THREE conflicts, all registers; no source or test conflict.
  - the manifest: the union (129's U1 rationale and invariant row; 128's U1 and U4 rationale and invariant rows), JSON valid.
  - the phone census: both comments kept, 128's value in the merge commit; then its door (b2ff45d5f): the census on the merged
    tree reported `/settlements floored 867 -> 866`; set to 866; 9 of 9 after.
  - the lighting census: the line's side; its door runs LAST, once, after the last merge.
- A register git merged SILENTLY: the wiring census. 129 and 128 each moved producerIndexFiles 1492 -> 1493 in the same hunk,
  so the merge kept one move and `--check` went red. Its door (8259a5dae): 1493 -> 1494; `--check` exit 0.
- Mechanical check: HEAD differs from f6e81a0fa only in the line's (130 + 129) files, and from 3b04efafc only in 128's files
  plus the phone census row.
- Births (CONFIRMED): the merged tree (8259a5dae) against 128's own tip f6e81a0fa: 1,800 of 1,800 byte-equal; against the base
  3b04efafc: 636 differ (C 312, V 324), exactly 128's stated "the same 636 towns" against the line (the base born equal to
  08bbea4e7 by JOIN A).
- 128's own test files (16, from `git diff --name-only 08bbea4e7 f6e81a0fa -- tests`) on the merged tree: 177 passed, 1 red:
  `powerEconomyFreshness` A4, on the base's whole-suite red list (shards LANDJA `failures.tsv`) and named by 128 as the line's.

### 124e (a3fce7863) — next
