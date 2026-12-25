# WORDS PAGES: the tests of the pages follow the words

Lane lane/words-pages-2026-12-25, cut from a923510b5d (the end of the pass over every sentence).
Folders of this lane: tests/domain, components, ui, pdf, security, store, lib, helpers, foundry, design, and e2e.
No sentence a person reads is changed here.

## What stands
1. The exact quotes: a literal in a test that was a whole old text with one new text now holds the new text (114 places, 49 files).

2. The quotes of a part of an old text, by hand, and the quotes that the places tool cannot see because the old text still
   stands in a made bundle or in a sample settlement (about 170 more).
3. tests/helpers and tests/helpers/pageLaws: the readers that find a claim by its words know the new words beside the old ones.
   Without this they would have gone blind and stayed green.
4. docs/census/declarations: the texts of ten tables that tests/domain/facts reads are the new texts (the ledger is held word for
   word). FOR THE OTHER BUILDERS: the other tables of that folder still hold old texts.

## What is next
The reds of tests/domain in work; then the folders not yet run; then the red names from the whole run.

## Sentences of the pass held to be wrong
1. A LOST CONDITION, cured here (src/generators/power/ownLines.js, RESTS_ON): three lines of the religious power are found by
   their opening words, and the pass changed the openings, so they were said where no church or priest stands. They are "The clergy
   stand at the margins of civic life; ...", "There are clergy here, but the church has little say ..." and "The faith has a
   settled place in public life; ...". The old condition is back on the new openings. Red without it, green with it, by
   tests/generators/power/ownLines.test.js set to the new lines (that file is the other builder's: it needs the new lines).
2. src/domain/display/threatAssessment.js: "Clergy dress wounds here, but they cannot do what a hospital does." The law of
   src/domain/coherence/defenseWordsFindings.js reads it as a claim that a hospital stands (its denial words are no, not, than and
   the like before the word, within the clause; "the cure is plainer words, not a wider excuse"). The old line said "worse than a
   hospital" and passed. Proposed: "Clergy dress wounds here, but can do less than a hospital."
3. src/data/dossierStateProse/defense.generated.js (and its source in docs/content/RECEIPT_POOLS_DOSSIER_STATE.md): "There is
   somewhere at {settlement} to take the problems that soldiers cannot solve, and the town uses it more than it admits." By the
   same law it claims soldiers where none stand (two hamlets of the 64 read). Proposed: "There is somewhere at {settlement} to take
   the problems that are no work for soldiers, and the town uses it more than it admits."
   2 and 3 keep one test red on purpose: tests/domain/defenseWordsFindings.test.js, "over 64 small places".

Not a sentence, but of the pass:
4. src/domain/display/stateProse/postureLineDisqualifiers.js quoted the old opening of the strong posture's first line. No condition
   was lost (the line is struck by its number); the quote is the new opening now.
5. A settlement SAVED BEFORE the pass keeps the old sentences, and the tables that put an old record right are keyed by the new ones:
   src/domain/display/historyShown.js no longer tells such a past event as past ("The merchant class prospers while ..."), and
   src/domain/facts/founder.js no longer knows such a founder's kind (it reads "other"). A new settlement is right. For the chair: is
   that wanted, or do the tables learn the old sentences too?
6. Readers in src/domain/coherence that find a claim by its old words and find it no more (they print nothing and are used by the
   audits): crisisBlindFindings.js "condition asks to be remarked on"; crisisFactFindings.js "Numbers here are falling";
   pageCensusFindings.js "dense populations"; readerBattery.js "requires ... access" for the four reasons of
   src/data/spatialData.js that say "needs the sea" and the like.

Checked over the whole pass, and sound: every declared condition (needs, excludes, crisis, marks) of the 170 changed files of src/data,
src/domain and src/generators is what it was (two lines gained a mark); every sentence that keys a table is still a line of some pool; no
doubled word, no lost stop, no slot that the old line had not.

## Red, and why
In work. Reds of these folders that were red at e604dbd5d4 too (run there, the same names) and are not in OLD_REDS.txt are listed at the end.

## How to prove it again
npx vitest run --maxWorkers=2 <the files of the commit>
