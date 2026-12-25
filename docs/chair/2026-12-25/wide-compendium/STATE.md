# The wide paper: the Compendium

Lane lane/wide-compendium-2026-12-25, cut from lane/wide-pages-2026-12-25 at 95145dedf6.

## What stands
1. The search field, the notes, the rolls and the text of every entry run the paper's full length, on the front page, every section page
   and every entry page; the words of an entry grow with the paper. No line is broken early to keep a word from standing alone.
   Looked at and measured at the twelve widths and at a zoom of 200 percent: no short line, nothing cut off, no sideways scroll.
2. An entry: its name above its text at every width (it stood beside it from 601 px up). The short facts keep their form.
   No page is set in more columns than before 2026-12-25 (the A to Z keeps its two, the cultures their three, a phone fewer).
3. Institutions, from 901 px: the size stands in a column of its own beside the names, not at the paper's far end, 700 px and more away.
   The seven sizes stand on one line from 768 px. A row opens under itself; the rows over it do not move.
4. "Jump to": Size and region has the row (four parts). Under a search every row offers the parts that stand, and no part of which the
   search leaves only the bare heading. On Size and region a search for a part's own word shows that part whole.
5. "Back to the Compendium" goes back to the front page that is behind it, at its place, and adds no second one
   (src/components/compendium/frontPageBehind.js). Opened by its address, a page has none behind it: the button leads there, as before.
6. The front page: the A to Z tile has no empty head room when no group stands beside it.
7. The tests of these pages are set to the new law, each with its reason; e2e/compendium-wide.spec.js is new.

## After the second reading: three cures
A press on a link whose address the page already has no longer touches the history (src/hooks/sameAddress.js, read by
src/hooks/useScreenSteps.js and frontPageBehind.js): by the standard the browser replaces the entry without its state, both counters then
counted one too many, and "Back to the Compendium" could leave the Compendium. Such a press goes to the part again and no more. Held by
tests/hooks/sameAddress.test.jsx and a browser case, both of which play the standard's behaviour, since Chromium keeps the state; both are
red without the cure. No Firefox was on the machine, so none was run there. Not covered: the same address entered again in the address bar,
which is no press. The module is in no first-paint chunk (45 bytes more in all, 1,142,236 of 1,175,492). An entry's label and value stand
on one baseline (compendiumPage.css, .cx-facts), and the notice of Terms, Refunds, Privacy, First Hundred and every other page grows with
the text (siteGrammar.css, .sg-notice). verify:dist is red in tests/build on engine bundles, the worker's and the prose chunk's ceilings,
the landing's fixture, the site map and the prerender; those of them that are not the engine's were compared and fail alike without this
step. The engine's were not compared.

## Decisions one may want to turn
- Neighbours has no row "Jump to": it has one heading alone. Its first list stands under its line with no heading; to give it one would be a
  new sentence.
- The front page's search leads straight to an entry on its section's page; Back leads to the front page, since the section was never a
  screen of its own on that way. No step is put in that the reader did not take.
- Size (Institutions): moved beside the names on a wide paper only; under 901 px it stands at the end of the row, as it did.

## What is red and why
Red on the base as well, by name and figure, and not of these pages:
- e2e/paper-edge-straightness.spec.js, /compendium/economy and /compendium/powers at 1440: the sides of the paper fade over 54 to 83 px, the
  case asks 150. The same figures at 95145dedf6. It came with the one wide paper (siteWash.css and the outlines): for whoever holds the wash.
- tests/design/siteGrammarSheet.test.js (two cases of the old widths), tests/config/viewGrounds.test.js, tests/components/washWrapper.test.jsx
  (the legal pages): the pages' own lanes. lane/wide-text-2026-12-25 has the first two set.
- The walkers of tests/lint, tests/copy, tests/docs and tests/design: many fail on the base. Compared here: the first half by name (the same
  cases); of the second half the 25 files that could read these pages, message by message (the same). Not compared: the rest of the second
  half, engine and prose registers; none of their messages names a file of this lane.
- e2e/compendium-hash-fold.spec.js, "a fresh load": can run out of its 5 seconds as the first test on a cold dev server. The row opens as
  soon as it is drawn, on the base and here, also on a processor slowed 15 times; 16 of 16 on a warm server.
Cured on the way: tests/design/routeSheetFloors.test.js, red on the base, reads a size that grows with the paper (tests/helpers/sheetReader.js).

## For the merge
- lane/wide-text-2026-12-25 carries two things these pages want: the word "Jump to" at 14 px on a phone (siteGrammar.css; here it is still
  12), and the Compendium's three addresses in e2e/page-widths-rule.spec.js (one case of the old narrow width stays red here until then).
- The size reader in tests/design/siteGrammarSheet.test.js is that lane's, letter for letter. lane/wide-forms-2026-12-25 has another for the
  same line: take either.

## How to run the proof again
npx vite --port 5191 --mode e2e, then
E2E_BASE_URL=http://localhost:5191 npx playwright test compendium-wide compendium-hash-fold back-one-screen --project=chromium --trace off
npx vitest run --maxWorkers=2 tests/ui/compendium*.test.jsx tests/design/compendium*.test.* tests/design/routeSheetFloors.test.js

## New sentences for a reader
None. The row on Size and region prints the page's own headings, each with its count: "Sizes (6)", "Trade routes (6)",
"Regional threat (3)", "Terrain (7)" (/compendium/tiers and every entry of it).

## Shared files changed
tests/helpers/sheetReader.js (one line and its reason); tests/design/siteGrammarSheet.test.js (the size reader). Source: src/hooks/useScreenSteps.js (one call and its line), src/styles/siteGrammar.css (the notice's size).
