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
- None named yet.

## How to run the proof again
- `npx vitest run --maxWorkers=2 --shard=1/2 tests/generators tests/data tests/joins tests/build tests/simulation`, and 2/2.
- Compare the failing names with those over e604dbd5d4 (before the pass) and a923510b5d (after it, tests untouched).
