# WORDS FORGE: the forge's and the data's tests follow the words

Lane `lane/words-forge-2026-12-25`, cut from `lane/words-6-2026-12-25` at a923510b5d. Folders: tests/generators,
tests/data, tests/joins, tests/build (texts only), tests/simulation. The list: reds-after-the-wording/FORGE.txt of the chair's lane.

## What stands
- Step 1: 165 places in 61 files that quoted a WHOLE old text with one new text quote the new one.
- Step 2: about 450 quoted PARTS in about 110 files, by hand; then a third part of about 40 files (this commit).
- docs/census/declarations: 21 tables of the forge (people, houses, services, ties) hold the texts of today; the check of the
  ledgers (scripts/census/census4-validate-ledger.mjs) finds the same 2661 old differences as before the pass, and no new one.
- tests/helpers as WORDS PAGES has them (taken over word for word, so that the two lanes join without a quarrel).
- The war's roster (the chair's one piece more): src/generators/power/economyReconciliation.js, assertStableGeneratedRoster: the
  Peace Movement may come or go with the economy. Its own case: tests/generators/power/rosterFollowsTheWarsPay.test.js (red
  without it). tests/domain/contentSamplePreview.test.js is green; tests/domain/bar6PowersCards.test.js is born again and has one red
  left: the town it names has moved (see next).

## What is next
- The names of the list that are still red, file by file; then the towns that no longer show their line, by each file's own rule.

## What is red and why
- Red at e604dbd5d4 too (run there, the same message), though the list calls them new: they are of the towns, not of the words.
  The names stand at the end of this file when the comparison is whole.

## Sentences of the pass held to be wrong (no sentence was changed)
1. src/generators/npcStructure.js, economy__stable__dominant: "Turn their hold on the trade into a charter, a monopoly or a say in how
   the place is run." It has 20 words, and a goal that is said aloud (tonightSheet.js, WANT_MAX_WORDS 18) may not: the evening
   sheet and the quick guide pass over it and print the person's secret instead. Proposed: "Turn their hold on the trade into a
   charter, a monopoly or a say in the rule." Keeps red on purpose: tests/generators/npcStructureWantsVoiceable.test.js.
2. src/data/people/titleSecretsPresentations.js, the trafficker, first row: "Will not be seen talking to a stranger." "a stranger" is on
   the struck list of that table's own test. Proposed: "Will not be seen talking to anyone new." Keeps red on purpose:
   tests/data/titleSecretsPresentations.test.js.

## Conditions that the pass lost
- src/generators/power/ownLines.js, RESTS_ON: a power's line is known there by the words it opens with, and three lines were
  said anew: "The clergy stand at the margins of civic life; ...", "There are clergy here, but the church has little say ..."
  and "The faith has a settled place in public life; ...". The old condition is back on the new words. Proof:
  tests/generators/power/ownLines.test.js.
- src/domain/display/stateProse/rulerPronouns.js, RULER_SEAMS: one seam's line no longer says "it" of the seat ("for fear that people
  will turn on the hall"), so the seam is taken out; the other 32 stand in their lines.
- scripts/audit/soak-review/defenceReach.mjs (a reader of the audits): it knows the traders' line on soldiers in its new words.
- Looked at and sound: every needs, excludes, crisis and marks of the data; FOUNDING_REASON_ADMITS; the hooks of houses; LITTLE_SAY.

## For the chair and the other builders
- scripts/gen-voices-lines.mjs writes the voices from the old survey files: run again, it would bring the old words back.
- The other tables of docs/census/declarations (arrival, foodways, the DS- tables, incomes) still hold old texts; no test of mine is
  red from them.
- Old reds of the data: docs/content/prose-shift-register.json pins 3192 lines and there are 3205 (owner-gated by its own words);
  tests/data/sampleSettlements.test.js looks for src/hooks/useSampleFork.js, which calls the fork no more since e604dbd5d4.

## How to run the proof again
- `npx vitest run --maxWorkers=2 --shard=1/2 tests/generators tests/data tests/joins tests/build tests/simulation`, and 2/2.
- Compare the failing names with those over e604dbd5d4 (before the pass) and a923510b5d (after it, tests untouched).
