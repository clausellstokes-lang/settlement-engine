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

## After the second reading (five cures)
1. The Library at a settlement's address: the painted paper is placed from its sheet (it was placed from the window-wide box round it, and
   covered nearly the whole window), and it ends with its content. The browser file reads the PAINTED layer's four sides there and on two
   ordinary pages.
2. A shared map's or campaign's picture in the Gallery grows with the paper as a settlement's does.
3. From 601 to 639 px the sheet of a settlement that does not open, and of the Library at a settlement's address, stands 24 px in, as every
   page's. The browser file reads 620 px too.
4. PageHeader: a title alone asks for its own width, so a switch stands on its line wherever it fits; a line of words under the title keeps
   340 px (tests/components/pageHeaderControlsBeside.test.jsx).
5. "Opening the settlement...", which stood on the bare painting, stands on the paper, in all three places of GalleryDetail.jsx.

## Kept at its size, with the reason in its line
- The receipt on the page after a payment (340 px): a name and its figure are read together.
- WelcomeBackCard (520 px): two buttons side by side. Form fields 460 px: controls.

## What is next (for the chair, at the join)
1. Empty the list STILL_BEING_FITTED in e2e/every-page-uses-its-paper.spec.js. Two lines stand in it: the Compendium's sections and entries
   (their lists end short of the paper), and /verify-email and /confirm-email (the sheet of sign-in, 572 px). Every other public address,
   the Library in four states, the wait for a shared settlement and the Account are green at 320, 620, 768, 1440 and 2560.
2. THE LONG FADE OF A PAGE THAT IS READ is gone since the base: e2e/paper-edge-straightness.spec.js asks 150 px on each side of Terms,
   Privacy and two pages of the Compendium at 1440, and they fade over 54 to 83. Red at 95145dedf6 too. For the chair: give the one paper
   the long fade, or set the test to the short one.
3. The first screen of Create after the day's free town: its two plans stand in a box of 720 px (generate/WizardEmptyState.jsx, LANDING_MAX),
   which is the Create builder's file.
4. The Realm's address shows its dark plate "Under development", which has no paper; nothing was changed there.

## What is red and why
- 88 unit tests in the files that read these pages are red at 95145dedf6 as well, by the same names; 22 that were red there are green
  here. They name older words and counts ("Forge your own", the places in the bar and the like), and none is about a width.
  tests/components/dossierPhoneFloorAllViews.test.jsx (two cases) and tests/components/doorSites.walker.test.js (one) are red there too,
  with the same output.
- Browser tests red here and at 95145dedf6 alike: arrow-header (a made draft), corner-buttons-box (five), library-date-one-line,
  link-sign-census (a made draft), paper-edge-straightness (the four pages above), phone-horizontal-overflow (negative control 2,
  SIM-FOCUS), top-picture (half way down). The first of the home page's papers, red there for a straight foot, is green here.

## Looked at, and not
- Looked at as pictures, among the twelve widths and the zoom of 200 percent: home, Pricing, the Gallery and a collection, a settlement that
  does not open, the Library with a list, empty, signed out and at an address it does not hold, the founders' hall, the page not found, the
  page that failed, the page after a payment that could not be confirmed.
- Not looked at: the receipt of a payment that went through (held by e2e/flow-f-single-dossier.spec.js, green), the import of notes, the
  dock of pending edits, and LockedDestination, which no page draws today. Their caps are gone all the same.

## How to run the proof again
- npx playwright test e2e/every-page-uses-its-paper.spec.js --project=chromium --trace off
- npx vitest run --maxWorkers=2 tests/design/siteGrammarSheet.test.js tests/design/routeSheetFloors.test.js tests/config
  tests/components/publicChromeFloor.census.test.js tests/components/phoneChromeFloor.census.test.js tests/ui/homeLanding.test.jsx

## New sentences for a reader
None. No sentence is rewritten.

## Shared files changed
- scripts/generate-wash-outlines.mjs and src/styles/wash/wash-home.css (generated): the first and the fourth of the home page's papers take
  another deal of their torn edge, since at the new width the old one ran straight at the foot.
- src/config/pageBackgrounds.js: one comment (the name of the new test; "in columns" goes, as no page sets its text in columns).
- e2e/support/paperSpace.js: a table's cell counts as standing beside its neighbour whatever it holds (a drawn tick is no text).
- tests/helpers/sheetReader.js: reads a size written as a multiple of `--sg-text`.
- src/styles/siteGrammar.css, src/styles/siteWash.css: not touched.
