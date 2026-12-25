# The style guide made true: where it stands

Branch `lane/guide-2026-12-25`, cut from the join (dab53c80d9) with part two of the guide on top (460438f7).

## What stands

- Nothing of this lane yet. The guide's test was run at the start state: 9 green, 2 red (below).

## What is next

A: the guide's part one made true, line by line. B: what part one does not name yet. C: the test, for a size that grows
with the window. D: the other documents. E: four small cures on the site. F: the proof.

## What is red and why

`tests/docs/brandAndStyle.test.js`, at the start state:
- "quotes rules that stand in the files it names": 14 rows of part one quote rules that have moved. They are this lane's work.
- "gives as an example only what the site says": five examples of part two quote wording that is joined later
  (general.generated.js, tensions.js, income.js, narrativeText.js, defense.generated.js). They stay red here.

## How to run it again

`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/docs/brandAndStyle.test.js`
