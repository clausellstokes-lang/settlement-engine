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

## NOT DONE YET
- Part 1: waits on the chair's word (see above).
- Part 3 S, part 4 W, part 5 the pre-check: in hand, in that order.

## WHAT CHANGED, FILE BY FILE
- `docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/h4GuardMeasure.mjs` (new): part 2's measure.
- `docs/chair/2026-12-05/sixteenth/feed-cure-8/tools/manifestRead.mjs` (new): part 3's reader of the manifest (T-8).
- This file. No source, test, golden, register or stored figure changed.
