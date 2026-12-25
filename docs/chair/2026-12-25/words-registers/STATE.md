# WORDS REGISTERS: the registers and the walkers follow the words

Lane `lane/words-registers-2026-12-25`, cut at a923510b5d. The pass over the sentences is e604dbd5d4..a923510b5d.
Order: the tests of tests/lint, tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures and the registers
that scripts keep are set to the new sentences. No sentence a person reads is changed here.

## What stands
- Read: the head notes of both doors, both rule books, both walkers.
- Measured, before any change:

| door | at e604dbd5d4 (before the pass) | at a923510b5d (after it) |
|---|---|---|
| scripts/presumption-classes-door.mjs --check | 2183 hits, 2165 banked, 28 fresh, 10 stale | 2123 hits, 2165 banked, 471 fresh, 513 stale |
| scripts/presumed-things-door.mjs --check | 91 fresh, 58 stale, 1 first-register stale | 1033 fresh, 941 stale, 209 first-register stale |

So 28 and 91 fresh lines stood before the pass; they are old, not the pass's.

- PIECE 1, the two registers of what a line presumes. Both doors now say: nothing fresh, nothing stale.

| register | rows before | carried to new words | named one by one | gone | rows now |
|---|---|---|---|---|---|
| presumptionClasses | 2165 | 432 | 39 (17 of the pass, 22 older) | 81 | 2123 (the ceiling) |
| presumedThings, arm 1, both registers | 6013 | 939 | 94 (25 of the pass, 69 older) | 211 | 5896 |

  - Both doors have a new step, `--follow <folder>` (scripts/lib/registerFollow.mjs). It reads CARRIED.tsv and NAMED.tsv,
    proves every row over the sources (the old words stood before, the new words stand at a923510b5d, one old row to one
    new row) and writes nothing if one row fails or if the count would grow.
  - CARRIED.tsv: 1276 rows by the pairs (the same slot of the diff), 72 read in the diff by hand, 23 reworded by an
    earlier lane before the pass (the commit is named). 91 old and new sentences least like each other were read by eye.
  - NAMED.tsv: 133 lines without a banked old form, each with why it may stand. None needed a new condition: each is bound to
    its house, title, crisis or key, or the walker's word is a false alarm. 91 of them stood before the pass.
  - Of the lines to look at first: the siege tension prints only in its `besieged` form; the siege goals only under
    SIEGE_GOALS.under_siege; the three wartime lines only under ke('wartime'), the soldiers who pray only where soldiers
    stand; the market quarters only with the city's market squares; the song is a false alarm.
  - Arm 2 (what 360 births print): two war rows carried, four rows gone with their words, one row named (see sentence 1).
  - Three strip sites that stood before the pass are banked as `not-a-draw`: two lookups and a list printed whole.
- Rulings I took, open to a veto: the 91 older lines and the 23 rows reworded before the pass are written down too, under
  names of their own (`before`, `earlier`), so that both walkers guard again.

## Next
1. (done) The two registers of what a line presumes.
2. The other registers and walkers of tests/lint.
3. tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures; then the red names the chair sends.

## Sentences of the pass that look wrong
1. src/data/people/widenedTieLines.js:39, "{r} does not know whether to be pleased that {s} has started to do well without
   {r}'s help." The name stands twice in one sentence, so the engine prints the title the second time: "Bang Sang does not know
   whether to be pleased that Seok Yejun has started to do well without the watch captain's help." It reads as a third person.
   Seen in 4 of 360 settlements. Proposed: "{r} does not know whether to be pleased that {s} has started to do well alone."

## New sentences for a reader
None. This lane writes none.

## How to run the proof again
- `node scripts/presumption-classes-door.mjs --check` and `node scripts/presumed-things-door.mjs --check`
- `npx vitest run --maxWorkers=2 tests/lint/presumptionClasses.walker.test.js tests/lint/presumedThings.walker.test.js`
