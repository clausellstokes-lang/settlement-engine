# WIDE SITE: home, Pricing, Gallery, Library, Realm, the small pages, and the test that holds the law

Lane: lane/wide-site-2026-12-25, cut from lane/wide-pages-2026-12-25 at 95145dedf6.

## What stands
- HOME: the four papers under the opening picture are as wide as every page's paper (`--frame-max`) and their words grow with it
  (`--sg-text`). The page loads neither siteWash.css nor siteGrammar.css, so src/styles/siteLate.css holds the two lengths again;
  tests/design/siteGrammarSheet.test.js holds them equal. At 1440 the papers were 1152 px and are 1040, as every page's; at 768 they were
  578 and are 720; at 2560 they are 1480. Labels are 14 px (they were 12). Samples and real listings stand three across at the most.
  The opening picture, "Scroll down to see ..." and the ribbon are untouched. On a phone: the opening picture alone, as before.
- PRICING: no cap on a table or a sentence. The wide gold button stops at 480 px. No sentence and no money line touched.
- GALLERY: a listing's picture grows with the paper (120 px high at 1440, 200 at 2560), two across as before. A shared settlement that does
  not open: its paper is the law's at every width (it was 48 px narrower in a small window).
- LIBRARY: no cap on its lines; the samples' pictures and sentences grow with the paper. At the address of a settlement it does not hold
  its words stood on the painting: they stand on paper now (`.lib-sheet__paper`, styles/librarySheet.css).
- THE SMALL PAGES: the page after a payment, the page that failed (both forms), the page not found, the founders' hall, the First Hundred,
  the DM screen's address.
- SHARED PARTS: PageHeader (its line runs to the controls beside it), LockedDestination, AnonTierTeaser, HomeHero, CampaignImportPanel,
  SettlementWorkbench: no cap on text.
- THE TEST: e2e/every-page-uses-its-paper.spec.js, in place of e2e/page-widths-rule.spec.js, whose every address and whose measure of a
  worked page it carries.

## Kept at its size, with the reason in its line
- The receipt on the page after a payment (340 px): a name and its figure are read together.
- WelcomeBackCard (520 px): two buttons side by side. Form fields 460 px: controls.

## What is next
1. The rest of the browser run (the Compendium's entries), and the list "still being fitted" from what it finds.
2. The browser tests of these pages that stood before this lane.

## What is red and why
- 110 unit tests in the files that read these pages are red at 95145dedf6 as well: they name older words ("Forge your own", the count of
  the bar's places and the like). None of them is about a width; the list was made by running the same files over 95145dedf6.

## How to run the proof again
- npx playwright test e2e/every-page-uses-its-paper.spec.js --project=chromium --trace off
- npx vitest run --maxWorkers=2 tests/design/siteGrammarSheet.test.js tests/design/routeSheetFloors.test.js tests/config
  tests/components/publicChromeFloor.census.test.js tests/components/phoneChromeFloor.census.test.js tests/ui/homeLanding.test.jsx

## New sentences for a reader
None. No sentence is rewritten.

## Shared files changed
- src/config/pageBackgrounds.js: one comment (the name of the new test; "in columns" goes, as no page sets its text in columns).
- e2e/support/paperSpace.js: a table's cell counts as standing beside its neighbour whatever it holds (a drawn tick is no text).
- tests/helpers/sheetReader.js: reads a size written as a multiple of `--sg-text`.
- src/styles/siteGrammar.css, src/styles/siteWash.css: not touched.
