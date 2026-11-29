# RANGE-BUILD STATE (point 125, "RANGE") — written so a fresh seat can resume from this branch alone

Updated 2026-11-29 07:44 UTC (each hour in this file from `date -u`). Branch `lane/range-build-2026-11-29`, cut from the line `lane/join-2026-11-14`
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

## THE LATER RULINGS (the chair's messages after the plan)
- R1's WORDS (on the reader's verdicts at bd86be8ac): of the twelve, EIGHT imported (P15, P16, B9, B10, L16-L19), four
  dropped, none replaced. DONE (below).
- 40 MORE LINES JUDGED (`lane/reader-range-words-2026-11-29` at 02984b400: VERDICTS.tsv, NOTES.md sections 3, 4): the seat
  sentence, the marks, the two DM pools (16: KEEP 5, FIX 7, DROP 4) and the six other birth pools (24: KEEP 5, FIX 10,
  DROP 9). RULED BY REFERENCE TO THAT TABLE AT THAT COMMIT: a KEEP as drafted; a FIX in the reader's PROPOSED words,
  exactly; a DROP not imported, nothing written in its place. Conditions: (1) a FIX that needs a fact is imported only if
  a declared atom says it (the PATROL lines: "the force walks by day", and not "know them by sight" of a metropolis's
  garrison; the WALL NOTE's "Those on the walls look outward": a guard and no palisade); else THE LINE WAITS, listed,
  and the chair rules whether an atom is worth adding. (2) THE PARKED EIGHT (seat-holder, supply hook): to be shown BY
  EXECUTION whether they import at birth as the other birth pools do ("the original at the head"); if so, unparked
  (the reader: seat-holder KEEP 1 / FIX 1 / DROP 2, all four lacking their full stop; the iron hook KEEP 2 / FIX 2).
  (3) Four facts for the list, NONE BUILT: a one-person office reads oddly TODAY in every pool ("They are the ones who
  sit in the Town Mayor": count it by render, measure only); no second wording exists for "Curtailed by the siege."
  (371 rows); the free capture rung holds one fact said three ways; the seat and DM pools' fixes were read, not run:
  run them through R3a/R4a.

## BUILT (each its own commit; all pushed unless marked)
| commit | what | proof (CONFIRMED: executed) |
|---|---|---|
| 58bd0aeb3 | docs: the plan | — |
| 4e3e36111 | R5 mechanism (birth): `kernel/proseHash.js :: addedAtHead`; `data/institutionDescRange.js` (EMPTY); `steps/institutionDescDraw.js`; the frozen-count register (519 keys) | tip births byte-equal to the base C 900/900, V 900/900; red first on the base 5/5 and 3/5 |
| a6290ae67 | R3a/R4a mechanism (view): `data/viewRangeLines.js` (EMPTY); `dmPowerLines.js :: CAPTURE_RANGE_LINES, PATRONAGE_RANGE_LINES` (EMPTY); governanceAccount (seat), crisisStoppedRow (mark), patronage (hall, patrons) | THE PAGES of C and V (every owner tab + a fresh share), tip vs base: records 0, owner pages moved 0, share pages moved 0, 900/900 each; red first 4/4 |
| 0dff4f082 | fix: no `any` in the range tables' types; the birth test's mutation-manifest row | domainAnyCastBaseline 19/19, mutationCoverageManifest 10/10 |
| d417e105f | the lighting census by its door (files 3,834 -> 3,837) | walker 34/34 |
| 851706694 | R1: the eight Daily Life lines; ids by the stable-pick-ids door (+8); `dailyLifeNewLines` (a) re-worded with its cause (LATER_POINTS), title unchanged | records byte-equal 900/900 C and V; slots: every move TO one of the eight, none where the branch did not print: power C 108/699 V 106/722 (nominal 2/13 = 15.4%), beat C 123/676 V 124/683 (2/11 = 18.2%), legitimacy C 88/291 V 105/397 (4/19 = 21.1% nominal; higher because its office-gated lines are admitted in few towns); red first 16/16 |
| f13396bc3 | the census by its door: RAISED parked 509 -> 510 (the R1 test's `it.each`): A SHRINK-ONLY FIGURE RAISED BY MY MISTAKE, cured by the next two | — |
| aa46e09b6 | fix: the R1 test as two plain loops | red first 2/2, green 2/2 |
| fe7ce789a | the census by its door (parked 509 again; files 3,838) | walker 34/34 |

At the tip (fe7ce789a's code): typecheck:ratchet 167/167; typecheck:domain:strict 1,113/1,113; eslint clean on every
touched file; `check-observed-shape-readers` exact (exit 0). `tests/lint` whole at 0dff4f082's parent: every red
attributed: the line's own (proseComposed, proseCorpusBytes, siteCoherenceRatchet; ledgerCitationIntegrity is this
container's missing ledger ref, red on the base too) and the units' three, each cured above. The governing suites of
the changed modules (97 files): 3 red, each RED ON THE BASE TOO with the same failure (generatorGoldenMaster 525
mismatches, generationForkCensus A1 control hash, generationWorkerLazy the worker ceiling).
SIZES, a real build of the tip against the base's (the mechanisms and R1 together): FIRST PAINT `data` +60 raw / +19 gz
(`index`, `vendor-react` 0); `data-lazy` +885 / +223; `coherence-lazy` +681; `engine` +330; `kernel` +411; `patronage`
+379; `generation.worker` +748 / +282; `customContentPreview.worker` +748; `pdfRender.worker` +2,281 / +695. The owner's to sign.

## R1's PAGES (done; CONFIRMED)
C and V on the tip (R1's tree) against the base renders, every owner tab and a fresh shared page: records moved 0 and 0;
pages moved C 285 of 900 (lines 319), V 299 of 900 (lines 335); the shared page moves exactly as the owner's; UNEXPLAINED
0 and 0 (each moved line is a line of its branch replaced by one of the eight). The page counts equal the slots' moves
(C 108 + 123 + 88 = 319; V 106 + 124 + 105 = 335). NOTHING IS IN FLIGHT.

## NEXT (in the ruled order)
1. R3a/R4a WITH THEIR LINES (the 16 judged; 12 to import: seat 1 FIX + 3 FIX = rows 1, 3 with their occupied twins as
   the reader proposed; marks rows 9 KEEP, 10 FIX, 11 FIX, 12 KEEP, kinds under_siege, plague_onset, famine, wartime,
   ids M1..; hall rows 17 FIX, 20 FIX (rung `none`, alternateOf per the draft's branch column); patrons rows 141, 142,
   144 KEEP, 143 FIX (alternateOf: 141 [1] the lends row at rank 1, 3 or steward; 142 [2] rank 2; 143 [0] the boosts
   block; 144 [1, 2] every lends row). The templates become closures over the file's own helpers (`the`, `agree`,
   `patronPlace`, `shareWords`, `powerVerb`). BEWARE: 79 test lines pin today's five marks
   (`A-marks-tests.txt` on `lane/range-lines-2026-11-28`): a new mark wording moves those towns' pages; each such pin is
   re-pointed with its cause or keyed off the mark kind.
2. The R5 measure (Brickmaker's four), then the houses in batches of 40; the parked eight by execution; R2 and R6 after
   the survey's join.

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
