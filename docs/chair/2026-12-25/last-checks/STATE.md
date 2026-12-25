# LAST CHECKS: the scroll at the top, the bookmark, the right column, and small faults

Branch: lane/last-checks-2026-12-25. Start commit: e604dbd528. No pull request, by the order. By the chair's later word lane
chair-cures-2026-12-25 is merged in at e6ebd8503b, without a conflict; the low window's cure stands whole.

## Stands
1. LOW WINDOW. The saved page's bookmark at 1440 by 360 is whole in its box. Where the box with three lines of its list does not fit
   at its spot, it gives up its spare room (`data-tight`); where a line of the list still does not fit (about 340 px high and less), list
   and actions scroll in one scroll and nothing runs out. src/components/organic/DossierRail.jsx, dossierRail.css.
   e2e/bookmarks-one-spot.spec.js: case 3 (the Power tab's long list) had its first turn and is green.
2. TAKEN OUT: e2e/top-picture.spec.js is the chair's; it stands here in the chair's form.
3. e2e/dossier-bookmarks-box.spec.js: nine of nine green as it stood. It reads the box's place nowhere, so no rule moved; its head
   comment says where that place is held. Two pins of the sheet's text (tests/ui/dossierBookmarks.test.jsx, dossierBookmarksSide.test.jsx)
   were red since d39f2321bb and are set to the new place.
4. and 5. NEW e2e/pulled-page-keeps-its-places.spec.js: a pull at the top with a resize and an animationend in its middle, on a made
   draft, on "Change settlement" (the right column) and on the Gallery's page of a shared settlement, in four desk windows and at 768 and
   390 px wide (there the row "Jump to ... Actions"); afterwards all stands where it stood, at the top and further down, on the desk 48 px
   under the header. Each pull waits out the pause at the top first. With the pull left out of the reading (the old fault) all three
   pages are red in every desk window.
   The right column is held to its own place too, 56 px under the header (the bookmark's 48 and half a rem, so that the first lines are
   level): with `top: 0` and with `position: static` its case is red in every desk window. And a case for the lowest window, 1280 by
   330, on a saved page: one scroll inside the bookmark's box, nothing out of it, the last action reached; red without `data-scrolls`.
7. TAKEN OUT: "Export dossier" is hidden from every bookmark by the chair's lane.
8. "Visit" and "Delete" of one size by their columns, no longer by their letters: "Delete" was 62.03 px against a least width of 62, so
   a machine with wider letters read them unlike. src/styles/librarySheet.css, SettlementCard.jsx; a case with wider letters.
9. THE FOURTH SHEET'S FOOT. The outline's noise lies from the sheet's head, so the sheet's height picked the stretch its foot fell on (160 to
   276 px by the height alone; the height itself was 544 and 555 px in two runs here). The foot is drawn by itself now, measured from
   the paper's own foot, the 6th deal: 116, 93 and 104 px at every height and width read. Its head and sides are as they were; the three other
   outlines are the same to the byte. src/design/paperEdge.js, scripts/generate-wash-outlines.mjs, src/styles/wash/wash-home.css.

6. scripts/.observed-shape-readers-baseline.json: NOT MOVED BY THIS WORK, so not written. Scanned at the start commit and at this lane's
   second commit, in a clone with the whole history: the same reads in all 601 files. The gate itself is red before and after, for the chair:
   seven generated inputs moved since its last writing, and 66 files read otherwise than it froze (createdLines.js, changeFacts.js and
   changeLogView.js among those it does not hold yet). New rows need the reasoned door, not the shrinking one.
LOOKED AT, at 1440 by 900, 1920 by 1080, 390 by 844 and 1440 by 360: a made draft, "Change settlement", the Gallery's shared settlement, at
   rest and further down, and pulled at 1440 by 900; the home page's fourth sheet at the three desk windows (a phone's home page draws no such sheet).
   In the low window the last action keeps its room above the footer strip's torn head.

## Next
Nothing of this order is left.

## 10. FOR docs/BRAND_AND_STYLE.md (another builder's; the pull's sentence is the chair's)
- THE BOOKMARK'S PLACE: The dossier's bookmark opens on the search line's line, rises with the first scroll and stops 48 px under the
  header, never flush with the arrow, and stays there to the page's end; the right column of a page that changes a settlement stops at the
  same height.

## Red, and why
- CAME WITH THE MERGE, the same 22 over e6ebd8503b alone: tests/ui/dossierRailLive.test.jsx (17), tests/ui/bookmarkLinesSwitch.test.jsx (3),
  tests/components/draftActionsInTheBox.test.jsx (2). 18 of them mock src/config/bookmarkLines.js without its new
  `exportLineShown`, three still expect the export's line or the file's old list of names, and one was not looked into. The merged lane's to set; not touched here.
- Old, the same over the start commit: 16 tests of 147 neighbouring files, among them tests/lint/writerReach.walker (its register),
  tests/copy/wordsBuildC.pins, tests/lint/oneList.walker, tests/ui/libraryLivingSurface.
- Old, the same names and the same words over the start commit: 8 cases in 6 of the 31 guards of the tree run here (clampPrimitiveBaseline,
  economyReadModelCoverage, mutationCoverageManifest, noGreenWords, sovereigntyLightingContract, styleLaw).
- e2e/change-settlement.spec.js, its first case: red once with three browser files running at once (one request to the server more than it
  counts, as the number is typed), green twice alone here and twice over the start commit. Not looked into further.
- supabase/functions/_shared/engineBundle.js is older than the function that imports it, so the browser tests' engine server does not start
  from a fresh checkout. Here it was built locally (npm run build:edge-shared) to start the server, and the built files put back; none
  of them is in this branch.

## How to run the proof again
npm run build:edge-shared (put the files back afterwards), then one file at a time:
npx playwright test e2e/<file> --project=chromium --trace off, for bookmarks-one-spot, pulled-page-keeps-its-places, top-picture,
dossier-bookmarks-box, library-lines and paper-edge-straightness.
npx vitest run tests/ui/dossierBookmarks.test.jsx tests/ui/dossierBookmarksSide.test.jsx tests/ui/dossierRailLive.test.jsx
tests/build/paperEdge.test.js tests/lib/topPicture.test.js tests/components/exportDraftButton.test.jsx
tests/components/draftActionsInTheBox.test.jsx tests/components/exportLaunchTeaser.test.jsx
