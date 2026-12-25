# The wide paper: the Compendium

Lane lane/wide-compendium-2026-12-25, cut from lane/wide-pages-2026-12-25 at 95145dedf6.

## What stands
1. The search field, the notes, the rolls and the text of every entry run the paper's full length, on the front page, every section page
   and every entry page; the words of an entry grow with the paper. No line is broken early to keep a word from standing alone.
2. An entry: its name above its text at every width (it stood beside it from 601 px up). The short facts keep their form.
3. Institutions, from 901 px: the size stands in a column of its own beside the names, not at the paper's far end. The seven sizes stand on
   one line from 768 px.
4. "Jump to": Size and region has the row (four parts); every row offers the parts that stand under a search, and no part of which the
   search leaves only the bare heading.
5. "Back to the Compendium" goes back to the front page that is behind it, at its place, and adds no second one
   (src/components/compendium/frontPageBehind.js).
6. The front page: the A to Z tile has no empty head room when no group stands beside it.
7. e2e/compendium-wide.spec.js holds all of it.

## What is next
The unit tests that name the old form, then the gates.

## What is red and why
tests/ui/compendium*.test.jsx and tests/design/siteGrammarSheet.test.js: most were red on the base already (the class names of the old index,
the narrow sheet, the hidden Calamity page); a few by this step (the old widths, names beside their text). Being set to the new truth.

## How to run the proof again
npx vite --port 5191 --mode e2e, then E2E_BASE_URL=http://localhost:5191 npx playwright test compendium-wide --project=chromium --trace off

## New sentences for a reader
None. The row on Size and region prints the page's own headings: "Sizes (6)", "Trade routes (6)", "Regional threat (3)", "Terrain (7)".

## Shared files changed
src/styles/siteGrammar.css: one selector, the folded "Jump to" of a phone is 14 px, as every word that is pressed.
