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

## Red, and why
Not run yet.

## How to prove it again
npx vitest run --maxWorkers=2 <the files of the commit>
