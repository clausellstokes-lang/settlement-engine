# The chair's tests: STATE

Lane `lane/chair-tests-2026-12-25`, cut from `lane/wide-pages-2026-12-25` (95145dedf6). Its order: the tests of the
chair's commits that came without them (ec91ec7c50, 8411cc85d7, 00175a4ada, 151bbf6777, 95145dedf6). All six parts stand.

## Still wrong on the site, and older than these commits
- THE PLACE ON A TOWN'S PAGE IS LOST. A reload of a town's page keeps the page that was open but ends at its head. Back from
  another page of the site keeps the page but ends at its FOOT. Read alike at e604dbd5d4 and here, on a saved town and a made
  draft, and Back in a production build of this lane too. Cause of the Back: the browser puts the scroll back while the page is
  still short (1,027 px), and the page then grows above what is in view. The rule of 00175a4ada has no part in it.
  The order asked for "the page and place it had"; the tests hold the page, and that the app itself moves nothing.
  Whoever cures it adds one line to those tests in e2e/town-opens-at-top.spec.js: the scroll is the 620 it was.
  hooks/useLibraryPlace.js does this for the Library and is a pattern for it.
- A made draft does not outlive a reload of the forge page: the first screen comes back. The same at e604dbd5d4.

## What stands
1. The corner: e2e/corner-buttons-box.spec.js (written anew), tests/components/backToTop.test.jsx (new: isNear at its edges);
   set to the new truth: pinned-footer, phone-horizontal-overflow, create-search-held (e2e), navFlowArrows, arrowHeader,
   tests/lint/bottomAnchoredChrome.walker.test.js (the button's file). visual-polish, phoneChromeFloor.census and
   pinnedFooter.test.jsx needed no change and are green.
2. The ribbon: e2e/ribbon-one-on-every-page.spec.js (new); washOutlines holds footerStripMask.css. The home page's last part has
   no paper, so there the ribbon is held to begin where the page ends, as on every other page.
3. The home page: e2e/home-scroll-cue.spec.js (new); homeLanding, sellingDoors and pinned-footer set to it; two ceilings of
   tests/design/deepCraftKillList.test.js lowered by what the lines and points took with them.
4. A town opens at its top: e2e/town-opens-at-top.spec.js (new).
5. "Builder mode": tests/lint/builderModeName.walker.test.js (new); titles and helpers of six test files renamed. Three source
   files keep the old name in a comment, listed there. Names inside the code (designerButton, DESIGNER_SEARCH_EXAMPLE) stay.
6. The columns: e2e/economics-columns.spec.js (new), its figures read at e604dbd5d4.

The new tests bite: the home page's lines, the ribbon and the two forged towns red at e604dbd5d4; Back to a draft reds when the
rule of 00175a4ada is made to act on a page that comes back.

## Cured
After a second reading of the lane, on the chair's order. "Back to top" is hidden again when the mouse leaves the window or the
window loses the focus, begins hidden each time it is drawn, and moves the page at once where less motion is asked for, as the
phone bar's last seat does (nav/BackToTop.jsx, App.jsx; the one place that asks is the new lib/calmScroll.js, which ScrollCue.jsx
reads too). In a low window the words of the opening picture keep 16 px clear of "Scroll down to see Forge" (siteLate.css; it was
4 px inside them at 844 by 390 and 1440 by 520); at 1440 by 900, 768 by 1024 and four more sizes no box moved. The tests of all
this red on the old code. Also new: "Visit Cnocby" from the foot of the Forge page, the forging screen seen from its top, and the
ribbon on the Library, a settlement's page and the Realm's closed page, at 768 and 1024 too. Not changed: at 1440 by 520 the
arrow of that line lies in the ribbon's torn head until the page is scrolled, because the picture is taller than the window.
`npm run build` passes; `verify:dist` is red as at 2f3bb94ed6, with the same first-paint figure (1071325 against 909928).

## What is red, and why
Red at e604dbd5d4 too, by the same names:
- tests/ui/homeLanding.test.jsx (seven), createFirstScreen.guards, createFirstOneControl, refusalSaysItOnce: the samples' buttons
  said "Forge your own ..." and say "Visit ..." since that commit, which lists its files as not yet set.
- landingFixtureFreshness, createAdvancedCensus, createFormFrame, createHeadersOnPlates, sectionSearch, doorSites.walker,
  landingClaimsParity, landingProseGrounding, wordsBuildC.pins, presumptionClasses.walker, proseCorpusBytes,
  sovereigntyLightingContract.walker.
Red since e604dbd5d4, by changes that other lanes hold:
- The wide paper (801c4d93d9): washWrapper, viewGrounds, notFoundPage, pageFailed, appShellResilience, routeSheetFloors, and in
  e2e/create-search-held.spec.js the arm (4), whose recorded boxes stand 6 px lower (green one commit earlier). Record
  e2e/fixtures/createSearchHeldRest.json again (CREATE_SEARCH_HELD_RECORD) once the Forge page has its final form.
- The row "Jump to" (3f0e886aa1): sectionListLive.
- "Export dossier" before launch (05880cec): draftActionsInTheBox.
Only the unit tests that name a file these commits touched were run (142 files), not the whole suite.

## How to run it again
    npx vitest run --maxWorkers=2 tests/components/backToTop.test.jsx tests/components/navFlowArrows.test.jsx \
      tests/components/arrowHeader.test.jsx tests/components/sellingDoors.test.jsx tests/build/washOutlines.test.js \
      tests/lint/builderModeName.walker.test.js tests/lint/bottomAnchoredChrome.walker.test.js \
      tests/design/deepCraftKillList.test.js tests/ui/homeLanding.test.jsx
    npm run build:edge-shared   (its output is not committed)
    npx playwright test --project=chromium corner-buttons-box pinned-footer ribbon-one-on-every-page home-scroll-cue \
      town-opens-at-top economics-columns create-search-held phone-horizontal-overflow
On a busy machine three arms can red and pass alone: create-search-echo (1) and (2), landing-fog (d).
