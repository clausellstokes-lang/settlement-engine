# STATE: GOVERNMENT 6 (the words of the governments)

Lane `lane/government-6-2026-12-22`, cut from cb1d721e76. The chair: session_01FbPLbfh7dQQL1Kuspv9seL.
The order: seats/SEAT-GOVERNMENT-6.txt of the record; plan GOVERNMENT-PLAN.md, units TWO 4, TWO 9, TWO 10, ONE 13, of
ONE 9 the print, the Foundry module and the exports, ONE 15.

## BUILT
- A. TWO 4, the past before the government, and R-11, the siege's sentence (the first commit of the lane).
  - `src/generators/history/pastBeforeTheGovernment.js :: pastBeforeTheGovernment({ seed, tier, config, institutions,
    economicState, powerStructure, generationContext })` gives `{ houses, events, reasons }`. FOR GOVERNMENT 2: call it in
    `powerEconomyReconcilePass` just before the roll, with `ctx._seed` and the houses BEFORE the swap; return it as
    `ctx.past` (declare `past` in the step's `provides`, and in `reads` of `generateNarratives`, which hands it on).
  - `src/domain/seat/pastReasons.js :: pastReasonsOf(events)` gives `{ key, years, type }` rows for tyranny, siege_held,
    magic_disaster (the nearest of each); `eventOfReason(events, reason)` is null where the town does not print it.
  - Reroll history keeps the events that `powerStructure.seat.why.way` names.
  - `src/generators/history/siegeEnding.js`: only for a law above 2.

## RED WITHOUT MY CHANGE (seen on cb1d721e76, left)
- tests/domain/governmentNameClassifiers127.test.js, "a file that reads a power's name holds no more ..." (townRumors.js)
- tests/joins/labelJoins.test.js, "no file gains a label-join site" (veilHeldHouseLines.js)
- tests/lint/tradeListWriters.walker.test.js, "no file writes a trade list outside the census" (goodFit.js, houseWorking.js)

## FOR STRIKING (new sentences, old beside new)
- The Siege, an event of history, for a place born under the law of the governments. Old: "News of approaching danger
  divided the community on how to respond". New: the same, then one of: "The siege came, and the walls held"; "The siege
  came, and the walls did not hold"; where no walls stand: "The siege came, and the town held"; "The siege came, and the
  town fell". "town" becomes the place's own word (a thorp, a hamlet).

## TESTS RE-AIMED
- none

## CHOICES NOT BUILT
- none

## RESUME PLAN
1. Take the lane at its tip; `npm ci`.
2. Next: B, TWO 9 (the line that says why); then D, ONE 13 (the blocs); C, TWO 10 (needs GOVERNMENT 2's grid); E; F.
