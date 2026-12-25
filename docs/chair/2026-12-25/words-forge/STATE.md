# WORDS FORGE: the forge's and the data's tests follow the words

Lane `lane/words-forge-2026-12-25`, cut from `lane/words-6-2026-12-25` at a923510b5d. Folders: tests/generators,
tests/data, tests/joins, tests/build (texts only), tests/simulation.

## What stands
- Step 1: 165 places in 61 files that quoted a WHOLE old text with exactly one new text now quote the new one
  (put in by a script, read line by line).

## What is next
- The 346 places left that quote a PART of an old text, one by one.
- Then every red of these folders that is not in OLD_REDS.txt and not of the kinds that belong to the joining.

## What is red and why
- Not measured to the end yet.

## Sentences of the pass held to be wrong (no sentence was changed)
- None so far that is untrue.

## Conditions that the pass lost
- src/generators/power/ownLines.js, RESTS_ON: a power's line is known there by the words it opens with, and three lines were
  said anew: "The clergy stand at the margins of civic life; ...", "There are clergy here, but the church has little say ..."
  and "The faith has a settled place in public life; ...". So the first two were said where no clergy stand, and the third where
  no church stands. The old condition is put back on the new words, in a commit of its own; the old words stay beside them,
  because a saved town still holds them. Proof: tests/generators/power/ownLines.test.js.

## How to run the proof again
- `npx vitest run --maxWorkers=2 --shard=1/2 tests/generators tests/data tests/joins tests/build tests/simulation`, and 2/2.
- Compare the failing names with those over e604dbd5d4 (before the pass) and a923510b5d (after it, tests untouched).
