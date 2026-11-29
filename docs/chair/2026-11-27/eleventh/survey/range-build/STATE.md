# RANGE-BUILD STATE (point 125, "RANGE") — written so a fresh seat can resume from this branch alone

Updated 2026-11-29 05:51 UTC (from `date -u`). Branch `lane/range-build-2026-11-29`, cut from the line `lane/join-2026-11-14`
at 45e4e1f93 (point 124 landed). The chair: the twelfth (session_01ACmDYYKmPYRrgSezWjBisz). The plan: `PLAN.md` beside
this file (58bd0aeb3).

## THE PLAN AS RULED (the chair, 2026-11-29 ~05:19 UTC; it OVERRULES the plan where they differ)
1. THE WORDS READER FIRST: the chair runs an independent reader over the 288 drafted lines (given facts, never
   verdicts; PLAN (e) goes to it as facts). NO LINE IS IMPORTED BEFORE ITS VERDICT ON THAT LINE AND THE CHAIR's RULING.
2. NO VIEW-TIME RE-PICK OF A HOUSE (the plan's R5a is REFUSED): a house's description stays drawn at birth and stored.
   For the birth-drawn pools the new lines are for NEW BIRTHS: "THE ORIGINAL AT THE HEAD" at birth: the old pick
   exactly as today (hash % len over the frozen originals), an added line only where it outranks by the rendezvous
   rank over line ids; a born house moves only TO a new line (expected k in n + k); saved towns do not move. "No birth
   may move" yields for these batches alone; the goldens' re-record is the owner's signing. MEASURE BEFORE BUILDING R5
   (a scratch import of Brickmaker's four): records moved only its holders where a new line outranks (the share
   against 4 in (n + 4)); no other field of any record moves, 1,800 of 1,800 with that field set aside; a saved record
   of the old shape loaded and printed: 0 lines moved.
3. THE SAME FOR EVERY VIEW-TIME POOL THAT DRAWS BY A MODULO OR BY NO DRAW: the seat sentence keeps its pick unless a new
   line outranks (no once-for-all re-deal); MARK, CAPTURE, PATRONAGE keep their one rule-picked line unless a new one
   outranks. A page moves only TO a new line.
4. Daily Life (3 keys) and the dossier (9 keys): as planned (pages move to new lines, ~k in n + k; owner = share).
5. PARKED, NOT BUILT: the seat-holder (`seatHolderLines.js` standing) and supply-hook (`foodBalance.js`) lines, 8.
6. ORDER: R1 Daily Life (12) once the words are ruled; R3a and R4a with their lines; R5 houses in batches of 40 after its
   measure; R2 the dossier's 36 and R6 the safety lines AFTER THE SURVEY's JOIN LANDS (pins re-taken by their doors at
   that tip). Each batch: own commit, red first, records 0 of 1,800 (R5: exactly the holders), every moved page
   explained; sizes re-stated (the owner's to sign).
7. MEANWHILE (now): the two mechanisms with NO new line, each proved to move nothing.

## BUILT (each its own commit)
| commit | what | proof |
|---|---|---|
| 58bd0aeb3 | docs: the plan | — |
| 4e3e36111 | R5 mechanism: `kernel/proseHash.js :: addedAtHead`; `data/institutionDescRange.js` (EMPTY); `steps/institutionDescDraw.js` ranks it against the key's frozen count; the frozen-count register `tests/generators/institutionDescRange.frozenCounts.json` (519 keys) | tip births byte-equal to the base: C 900/900, V 900/900 (CONFIRMED); red first on the base: addedAtHead 5/5, institutionDescRange 3/5 ("moved 0 of 1200") |
| a6290ae67 | R3a/R4a mechanism: `data/viewRangeLines.js` (SEAT_SENTENCE_RANGE, CRISIS_MARK_RANGE, EMPTY); `dmPowerLines.js :: CAPTURE_RANGE_LINES, PATRONAGE_RANGE_LINES` (EMPTY); the sites `governanceAccount.js` (seat), `crisisStoppedRow.js :: crisisMarkText`, `people/patronage.js :: hallOf / patronLine` | red first on the base: rangeAtView 4/4 ("moved 0"); green here |

Both: typecheck:ratchet 167/167, typecheck:domain:strict 1113/1113, eslint clean on the touched files (CONFIRMED).

## IN FLIGHT AT THIS WRITING
- THE PAGES OF C AND V ON THE TIP (a6290ae67's tree) against the base renders, every owner tab and a fresh shared page:
  expected 0 lines moved. Started 05:29 UTC, about an hour.
- The governing suites of the changed modules on the tip (97 files): 3 red, `tests/build/generationWorkerLazy` (the
  worker ceiling, a known over-budget figure), `tests/property/generatorGoldenMaster` and
  `tests/generators/generationForkCensus` A1: TO BE CONFIRMED RED ON THE BASE TOO (the tip's births are byte-equal to
  the base's, so they should be); then `tests/lint` whole at the tip, each red attributed against the base.
- OWED BY ITS DOOR (not yet run): the lighting census (`tests/lint/.lighting-census-baseline.json`) gains the three new
  test files' titles: `LIGHTING_CENSUS_REFREEZE=<who> LIGHTING_CENSUS_NOTE=<why> npx vitest run
  tests/lint/sovereigntyLightingContract.walker.test.js`; and `node scripts/check-observed-shape-readers.mjs` at the tip.

## NOT BUILT YET (by the ruling's order)
- The stable-pick-ids family for the new range tables (their ids are checked by the range tests; the id guard
  `scripts/stable-pick-ids-door.mjs`'s IMPORTED_POOLS gains them with the first lines).
- The R5 MEASURE on Brickmaker's four (point 2 above), now runnable on this tree: put the four lines in
  `INSTITUTION_DESC_RANGE['village|Crafts|Brickmaker']` (and its other sizes as the words rule) as `{ id: 'R1'.. }`.
- `assembleInstitutions.js` draws only a key with variants; a key with range lines and no variants would need the
  condition widened (none of the 50 drafted keys is such a key).

## HOW TO RUN THE TRIAL HARNESS (from this branch alone)
1. The chair's corpus tools: `git fetch origin lane/chair-2026-11-08`, then
   `git archive FETCH_HEAD docs/chair/2026-11-27/eleventh/rmeasure/tools | tar -x -C <scratch>`. Use `plan-C.json`,
   `plan-V.json` (900 births each), `births.mjs` + `births.census.jsx` (records only, ~1 min per 900 on 2 workers),
   `build.mjs` + `boot.mjs` + `harness.jsx` (pages). Replace `boot.mjs` by `tools/boot.mjs.txt` here (it passes
   `keepRecord: false`, else every line carries the whole record).
2. Pages: `node build.mjs <tree> <bundle.mjs>`; then `tools/run4.sh.txt` as `sh run4.sh <tree> <abs bundle> <abs plan>
   <abs out.jsonl>` (six chunks of 150, a fresh process each; ~45-90 min a corpus on this container, 4 cores).
3. Compare: `node tools/compare.mjs.txt <base.jsonl> <tip.jsonl> '<old templates JSON>' '<new templates JSON>'` (records by
   hash; every owner and shared line; a moved line explained only as one old sentence replaced by one new one). For
   "nothing moves", pass `'[]' '[]'`: every moved page is then unexplained.
4. Records only: `node births.mjs --tree=<abs tree> --plan=<plan> --out=<out.jsonl> [--measure=<abs .mjs>] --workers=2`;
   `tools/brick.measure.mjs.txt` (as .mjs) records each born Brickmaker's description.
5. The scratch imports of the plan's (b): `tools/scratch-outsider-P15-P18.patch.txt` and
   `tools/scratch-brickmaker-plus4.patch.txt` (`git apply` on a detached worktree of 45e4e1f93; symlink node_modules).
   The 260-line size build: `node tools/inject.mjs.txt <tree> <C-range-lines.tsv>` (the drafts on
   `lane/range-lines-2026-11-28` at 93a1bc3fd).
6. Gates: `sh scripts/gate-tail.sh <cmd>`, never through a pipe; never `npx vitest run` with no file named.

## CORRECTIONS TO PLAN.md
- (e) 2 Citadel: WRONG (executed: `speakTierNoun` gives "the whole city", "the city below"; Midwife keeps "village"). The birth speaks every house description in the size's own noun (`assembleInstitutions.js`:
  `speakTierNoun(..., tierNounFor(tier))`), so "the whole town" prints "the whole city" in a city. Midwife's "village"
  stands (that word is not the corpus noun). The range table is keyed by ONE size (`<tier>|<category>|<name>`), so a
  size-bound line is written for its size alone.
