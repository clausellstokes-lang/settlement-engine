# SAMPLE WORDS: the three samples can carry finished prose

Branch lane/sample-words-2026-12-25, cut from lane/join-7-2026-12-25 at dab53c80d9. No pull request, by the order.

## What stands

- The three files, empty: src/data/samples/{cnocby,mossgate,black-crag}.words.json, and src/data/samples/written.js, the list of the samples something is written for (none).
- src/lib/sampleWords.js lays a file on a record; scripts/sample-words.mjs works out `needs`; tests/helpers/sampleWordsGuard.js is the guard. tests/data/sampleWords.test.js is green (55).
- The dossier's pages print a written text where they print the field, beside the forge's own, which every rule goes on reading (src/domain/display/writtenWords.js). tests/ui/sampleWordsPages.test.jsx is green (3).
- The pair in the black bar, the words' own chunks, the wait: built (src/components/dossier/useSampleWords.js, SampleTextPair.jsx), not yet looked at in a browser.

## What is next

The proofs of C 1 to 7, the home page's fixture (E), the browser case, the named tests of every file touched, the build.

## What is red and why

Nothing known; the named tests of the files touched have not been run yet.
