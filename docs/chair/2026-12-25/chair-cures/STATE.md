# CHAIR CURES: STATE (lane/chair-cures-2026-12-25, from lane/join-6-2026-12-24)

Six finished changes of the chair stand on this lane, each a commit of its own, without their tests. This lane brings the tests and looks at what was not yet looked at.

## WHAT STANDS

1. EVERY PAPER ENDS WITH ITS TEXT. New: e2e/paper-ends-with-its-text.spec.js, every public address of lib/routes.js, every page of a saved settlement, a made draft, a shared one,
   one that is gone, Designer mode, the change page, a raised notice, at 1440 by 900 and 390 by 844.
2. THE BOOKMARK SHOWS NO "Export dossier": its tests, the staff's bookmark with them, and back with VITE_PURCHASES_OPEN=true.
3. MAGIC: its tests, and magicNeverOfTheWorld.test.jsx (every page, the print and both journals of the three samples, each also with magic switched off).
4. ONE RULE FOR LABELS: its tests, and e2e/one-rule-for-labels.spec.js.
5. THE SCROLL RESTS AT THE TOP: its tests, in the unit file and in the browser on a settlement's page, Terms and Pricing.
6. THE CALAMITY PAGE IS HIDDEN: its tests, and compendiumCalamityHidden.test.jsx.

## WHAT THIS LANE CURED IN THE SIX CHANGES, AND WHY

- 5: the first turn of the wheel after an arrival can be heard before the browser tells of the scroll; it began the slide without the pause. The place is now read at each turn.
- 3: the forging's own record still said "Magic functions in this world". It says "Magic works here", or "There is no magic here".
- 1: a settlement's tabs ended 136 to 209 px under their last line, each by the room its last block kept for what would follow it. The last block keeps none now: 126 to 141 px.
- 1: on a phone a settlement's page left 100 px more than every other page between its last line and the footer (main's old reserve for the bottom bar; the footer clears the bar with
  its own). It is gone where the page stands on the painting: 97 to 100 px, as the other pages (88 to 103).
- 1: the paper of a shared settlement that is gone ended 156 px under its text; it ends as a reading page's does. Its footer had lost its torn head, because the sheet that draws it came
  only with an open settlement; that page brings it now.
- 1: a page shorter than its bookmark (a shared settlement's Outlook) let the box hang past the paper with its side bare and straight on the picture; the page now reaches down to the
  bookmark's foot. The change pages keep no room under their last part either.
- 1: a shared settlement's short page could be scrolled some 280 px past its foot over the picture alone (older than the change): the page's own floor beside main's is gone.
- 4: three laws of tests/helpers/pageLaws sought the old labels without the colon and had gone silent; they read again.
- 1, its old tests: e2e/dossier-ground.spec.js read the paper as whole down to the card's foot; it is whole down to 26 px above it now, where its torn foot begins, and is read there.
  e2e/top-picture.spec.js asked one paper down to the footer; it asks the paper, then the painting.
- 2: the browser journeys behind the line (the PDF, the choices that unfold in the box) stay proved: a spec may strike the rule in its own browser (e2e/support/exportLine.js).
- 6: no link on the site led to the hidden page, so none had to be made plain words. The Living world's own row on calamities stays: it is that page's, not the hidden one's.

## FOR THE CHAIR TO DECIDE

- Foundations is not under the rule for labels: its measures stand in three columns, each word at its column's right edge (the order of 2026-09-19). Left as it is; the new case reads that edge.
- The labels of Resources and Economics are written small ("Terrain:"), those of Magic, Power, History and Daily life in capitals. Older than these changes; left.
- supabase/functions/_shared/engineBundle.js is older than the function that reads it on this lane (four names missing), so the browser cases' engine server does not start from a
  fresh checkout until `npm run build:edge-shared` is run. It was run in a tree apart for the cases here; the bundle is not committed. The words of the forging's record change with it.

## FOR THE JOIN (the chair's four points, read after the lane had ended)

- src/lib/topPicture.js and tests/lib/topPicture.test.js were changed here (ed38b600) before the chair's word not to; they are left as they stand. In the source it is two calls of
  onScroll() and a comment: one in onWheel after the turn is read, one in onMove after `if (!finger) return;`. Merged with lane/wide-pages-2026-12-25 (95145ded) this is the only
  conflict, one spot. Take that lane's file and put the two calls in: `const { goesOn, halfGone } = read(now, far);` and then `onScroll();`. Tried with the merged test file: that
  lane's source alone fails one case of 37 (the turn that comes before the browser has told of the scroll); with the two calls all 37 pass. The browser file was not run on the merge.
- The 22 cases of lane/last-checks were set in 0c084721: dossierRailLive, bookmarkLinesSwitch and draftActionsInTheBox pass here, 53 of 53.
- No test on the "Jump to" field or its row was set here, and none on the number of columns on Economics. organicEconomicsLedger.css has one new line here, on the last line's margin.

## THE PROOF

- Tests by name: 489 files that name anything the chair or this lane changed, and 204 more walkers of tests/lint. Every red was run again on lane/join-6-2026-12-24: the red names that
  are not red there were ten in three files: publicProseEquality (seven, the Magic page's one sentence is five words now), editTabsAlwaysOn (one) and editKitBookmarkLine (two;
  stand-ins without the export's rule). All are cured: 437 pass in the three. ledgerCitationIntegrity is red on both trees, with the tree's own path in its name. No old red says anything else than it said there, but for the words the chair changed.
- In the browser, one file at a time: the four new or rewritten files, and pinned-footer, footer-strip-fade, dossier-ground, paper-edge-straightness,
  dossier-bookmarks-box, draft-actions-box, flow-d-export, gallery-ground-phone, dossier-no-sideways, link-sign-census, create-first-screen, arrow-header,
  page-widths-rule, phone-horizontal-overflow, compendium-hash-fold, edit-mode-verbs-in-the-box, town-adding-actions, visual-polish, search-results-as-page, quills-beside-words,
  saved-head-strip, notes-tab-column, section-list-top, town-backs-projection, change-settlement, dossier-bar-box-joint, dossier-box-outline: green. Four more cases were red once while
  the machine was full and green when run alone: in dossier-bar-box-joint, dossier-box-outline, change-settlement and top-picture.
- Unsteady: e2e/dossier-sheet-head.spec.js was red in two whole runs of four here, one case each time and never the same (made at 1920, the dark's columns; shared at 390, a
  step back of 3.9 levels against 3); the shared case then passed five times of five alone. On the start commit two whole runs of two were green, so it is not proved old.
- npm run lint, the type ratchet and the strict domain gate: green by the push hook.
- The site was built: the budgets of the first page and of its sheet hold. verify:dist is red in rows of the engine alone (the stale bundle, the worker, the data chunk, the
  landing's town); this lane touches none of them, but they were not run on the start commit.
- Not run, because they read every file under tests/, the nine closed ones too: the walkers named in the other lanes' records (chainPrintSites, seedLoopTotality, testRatchet
  and their kin). The negatives of the new tests carry their anchors by hand.

## RED, AND NOT THIS LANE'S (red in the same names on lane/join-6-2026-12-24)

- 213 names of the 8,477 cases of the wide run, all of them old. Among those the chair's list names: magicMeasuresApart (the 300: 27 towns, 28 written), defenseTabFlow ("the magicDependency
  false reading DRAWS"), dossierPhoneFloorAllViews (both counts: the Chronicle's page and the pools).
- e2e/bookmarks-one-spot.spec.js, a window of 360 px: the actions' foot 12 px past the box (red there too).
- e2e/box-action-lines.spec.js, three cases (1440, 1920 and R3): "Change settlement" stands beside "Hide marks" on a saved page; the cases know one line (the orders 98 and 99 of
  2026-12-24).
- e2e/dossier-bookmarks.spec.js, the maker's saved page: scrolled down, the bookmark rides up to the header (its top at 89 px, not the 190 px where it rests); the same four numbers
  there. Whether the case or the bookmark is right is the lane's that has the last checks of the bookmark.
