# FEED-CURE 8 — STATE

## Seat taken

- Seat: FEED-CURE 8, builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3); brief
  `docs/chair/2026-12-08/seventeenth/prompts/START-FEED-CURE-8.txt` on the record at a55d814327.
- Branch: `lane/feed-cure-2026-12-06` (the only branch this seat pushes; no pull request).
- HEAD on taking the seat: `9da72605bf11eabde5855c7d9117d4394014e84b` (FEED-CURE 7's pause).
- Hour: 2026-12-08 15:55 UTC. Set up: `npm ci` (green on the second try, a network reset on the first), the history
  unshallowed, `review-fixes-2026-07-08` fetched.
- Plants number on from #194.
- Order: part 1 the registers, part 2 H4's measure, part 3 S, part 4 W, part 5 the pre-check.

CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Particulars that go by message only are in the seat's messages.
Tools this seat or a successor needs are committed under `tools/` beside this file, each with the command that runs it.

## PART 1, THE THREE REGISTERS: STOPPED ON ONE RISE, THE CHAIR ASKED (CONFIRMED; 2026-12-08 16:05 UTC)
Each walker red at the tip, by name (`npx vitest run tests/lint/<file>`, full logs read):

| walker | red at 9da72605bf | measured |
|---|---|---|
| `defenceFactReaders.walker.test.js` | 3 of 22 (each register's exact-count arm: priorityHelpers 5, 3, 1 -> 0) | the new file reads 5 / 3 / 1, exactly the old rows; but the walker skips all of `src/domain/facts/` as the home, so the new path is never walked and no row there can hold. No door |
| `factLayers.walker.test.js` | 1 of 17 (READERS) | 19 lines, the same families: the door's read (`node scripts/fact-layers-door.mjs`) gives 19 rises at the new path equal to its 19 falls at the old one, line for line. The door refuses every rise, so it cannot move a row |
| `presumedThings.walker.test.js` | 2 of 43 (9 fresh hits, 8 stale rows) | A RISE BY ROW: 9 literal occurrences moved; rows go 11 -> 12 (3 main, 8 widened). "academy of magic" stood twice in priorityHelpers under ONE widened row; one occurrence moved, one stays (the priority table). No literal is new to the tree |

Sent to the chair at 16:06 UTC as a stopper, with this seat's plan for (a) and (b) (vetoable) and (c) held for its
ruling. Nothing in part 1 is changed until the chair answers.

## PART 2, H4's ONE MEASURE: CLOSED AS "ALL NAMED LIMIT" (CONFIRMED; 2026-12-08 16:10 UTC)
| item | proof |
|---|---|
| the question (T-5) | over the births, does the guard line's maker (`safetyProfile.js :: generateSafetyProfile`, its branches on `flags.militaryEffective`) reproduce the value the record stores (`economicState.safetyProfile.guardEffectivenessDesc`)? |
| the tool | `tools/h4GuardMeasure.mjs` (`node docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/h4GuardMeasure.mjs 100 <out.json>` from the tree root): 600 births, the six tiers 100 each, the military, criminal and economy sliders and the route varied by the index |
| how the maker is called | on the record's own config, tier and roster, under the stream the economy was derived in (`pipeline.js` forks one per step: `<seed>::generateEconomy`, or `<seed>::economyReconcilePass` when the roster changed after the economy; the maker reads the stream's seed for its voice and takes no roll), then through the one later pass that rewrites the guard line at birth (`assembleSettlement.js :: withGuardPaidFromDefence`, `keptGuardLine`), called as that pass calls it |
| the count | **600 of 600 reproduced byte for byte** (495 in the economy step's stream, 105 in the reconcile pass's); the maker's line before the late pass equals the stored line on 423; on the other 177 the late pass is the whole difference |
| the branches reached | `militaryEffective` below 30: 379; 30 to 55: 111; 55 to 65: 32; 65 and over: 78 (every tier reaches at least two bands) |
| verdict | H4 CLOSES AS "ALL NAMED LIMIT": the five values join the influence figures' named limit (FEED-CURE 7's reading of the makers, W-164's form); no arm is built and no value is changed |
| NAMED for the chair | the stored guard line is the maker's line passed through `keptGuardLine`, which reads the roster and the defence profile (the purse words). That pass is part of the birth and was reproduced too; this seat did not classify it beyond that |

## PART 3, S, THE PLANTS AS SWEEP ENTRIES: BUILT (da49697b11; CONFIRMED; 2026-12-08 16:32 UTC)
| item | proof |
|---|---|
| read | `scripts/mutation-sweep.sh` whole (source); `tests/lint/mutationCoverageManifest.test.js` whole; the manifest by `tools/manifestRead.mjs` (`shape`, `rows <regex>`, `diff <rev>`), never printed whole (T-8) |
| the entries | #183-#188 (W2's six forms) as `check_caught_planted` on arm (g), bodies as FEED-CURE 4 kept them; #189-#193 as `check_caught` on `tests/security/presenceFlagsShownHouses.test.js`, each with an expected title. FEED-CURE 6 kept no bodies for #189-#193: this seat rebuilt each from its description and measured it in a plant worktree, restored by sha256: #189 4 red of 7 ((ii) births, (ii) fixture, (iv), (vi), as FEED-CURE 6 recorded); #190 1 red ((ii) fixture, as recorded); #191 1 red ((i), as recorded; its body acts over no house when nothing is hidden, because a cure over every shown house changes nothing); #192 1 red ((ii) fixture; FEED-CURE 6 recorded (iii) too); #193 5 red ((ii) births, (ii) fixture, (iv), (v), (vi)). Their three target files joined `MUTATED_FILES` |
| the manifest | diff against da49697b11^ is ADDED ROWS ONLY (14 lines, no line changed): the invariant row of `presenceFlagsShownHouses` claims #189; ten meta rows (#183-#188, #190-#193); and three invariant rows the totality arm named for this lane's own files: `playersMakersAtRest` and `playerViewSearchAtRest` (rationales: proven by plants #178-#179 and #181-#182, claimed by meta rows), `playersRumorIdShowsNoPower` (rationale: red first, re-executed here on the tip with the cure put back to 47d1265153^: 1 red of 3; restored, 3 of 3). `uncoveredBaseline` not moved (186) |
| each entry run once | `tools/sweepOne.mjs` (the sweep's own prologue, functions and epilogue around the named entries): the 11 new entries and #178, #179, #181, #182: **15 CAUGHT**. The six W2 entries were run a second time alone (16:32 UTC, 6 CAUGHT, `exit 0`) because this seat's own `pkill` of a measuring run killed one of their vitest runs in the first pass (it read BROKEN). Tree clean after each pass |
| the totality arm | red at 9da72605bf on six files; red at da49697b11 on two only, `tests/security/figurelessRosterReadsEmpty.test.js` and `incomeMixFollowsPrintedShares.test.js`: the figures lane's, in the base this lane was cut from, their rows already on the join (c0a157a5ce). Every other arm of the manifest test green |

## NOT DONE YET
- Part 1: waits on the chair's word (see above).
- Part 4 W, part 5 the pre-check: in hand, in that order.

## WHAT CHANGED, FILE BY FILE
- `docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/h4GuardMeasure.mjs` (new): part 2's measure.
- `docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/manifestRead.mjs` (new): part 3's reader of the manifest (T-8).
- This file. No source, test, golden, register or stored figure changed.
