# BROWSER CASES: twenty red cases of the joined copy

Lane `lane/browser-cases-2026-12-25`, cut from lane/join-7-2026-12-25 at 96e5bc3c21, with that lane at 14e1cbe8 merged in. No pull request, by the order.
The full run the order speaks of stood on bc09b96a62; a few of its reds were cured in the join after that.

## One line for each of the twenty

| No | Case | Which was wrong | What was changed, and why |
|---|---|---|---|
| 1 | blot-grey, the fade | test | since 2026-12-24 the hover's wave settles beside the ink (0.6 s); both are read by name, and neither under less motion |
| 2 | blot-reach, Create | test, a race | it waited for any press, and the header's stand first; it waits for the page's own |
| 3, 4, 5 | box-action-lines, 1440, 1920 and R3 | test | the Overview's bookmark holds "Change settlement" and "Hide marks"; both are asked for by name |
| 6 | chronicle | test | the page prints a conflict's two sides the other way round after a crisis ("Merchants against Military", "Military against Merchants"); that is one name by the site's own rule, and the Chronicle says nothing of it, rightly. The case's reader did not know it where a link parts the name; it does now (tests/helpers/textsBeyond.js), and sees a conflict that ends or changes a side. It hangs on the town drawn at random |
| 7 | compendium-wide, a phone | PAGE | an entry's page went to the entry with a slow scroll, which ran on after Back and took the list with it, 1,100 px off; it goes there at once, as every other arrival of the site (compendium/CompendiumRoll.jsx). The case presses Back in that moment too, and is red over the old code |
| 8 | frame-floating-panel, the saved page | cured by the join | green here with no change |
| 9, 10 | library-lines at 360 in "Select" | PAGE | the two presses asked 76 px each, so the line needed 321 px of a sheet of 320; 72 px, as on a desk (styles/librarySheet.css) |
| 11 | paper-ends-with-its-text, /home | test, a race | the home page's lower scenes come late on sheets of their own; the page's own ground is asked, not any sheet |
| 12 | pulled-page, 1280 by 330 | test | further down the list alone scrolls and the last action stands in view; the wheel was turned beside the list, so the page went on and the box left with it. It is turned over the list now |
| 13, 15 | ribbon-one, 768 and 1440 | test | the equal room over and under a settlement's sheet: the ribbon follows at the room over the sheet and 30 px, no longer 40 px under the paper's layer |
| 14 | ribbon-one, 1024 | test, a race | the home page grew by its lower scenes between the scroll and the reading; it waits for the last scene. Its settlement as 13 and 15 |
| 16, 17, 18 | signin-one-container, New password | test | the page stands on the wide paper; its two fields are 28.75rem, in the middle |
| 19 | visual-polish (c) | test | the landing's veil is the site's one paper, 251, 245, 230 |
| 20 | wide-forms, the pages that add or change | test | a page shorter than the window is held to it (the equal room); held pages are asked for that room, longer ones for 96 px as before |

## Reds outside the list

Part 2 of 8 of that run was cut off at its limit of 45 minutes, with three reds before it. Run here whole, 130 cases:
- delete-question-on-paper at 390 and 1440: test, the one red of 2026-12-25 (139, 46, 46).
- dossier-bookmarks, the saved page: cured by the join before this lane began.
- dossier-bar-box-joint, made at 1440 with the bookmark at the right, one run in five: test, a race. The page's late sheets move the search line by
  1.4 px and the bookmark follows; in twelve towns of twelve both end on one line. The case waits until both stand still.
- dossier-sheet-head, shared at 390: red once on a full machine, green eight times of eight alone. Known as unsteady before (chair-cures); not changed.

In the whole run of the files touched here, three more:
- compendium-wide, the row "Jump to" under a search: PAGE, red over 96e5bc3c21 too. Crises and safety prints "bread" among what a famine makes dearer, and
  "Search this section" did not find it. The join cured it at the same hour, for resources and powers as well (dbfc17851b); that cure stands, not this lane's.
- signin-one-container, "Sign in" pressed on the Library (three cases): test, a race, red over 96e5bc3c21 too. The first case to open the Library waits for its code.
- top-picture, two pulls at a desk: test, two races. The picture is 0.99 clear some 7 px before the sheet has gone its whole way (cured in the join as well);
  and on a full machine the test's own turns of the wheel lay further apart than the 160 ms the page takes for a hand that has stopped. The case measures
  that gap and pulls again only where there was one.

In the other 61 files of e2e/ changed since e604dbd5d4 (570 cases), twelve were red, none by a page:
- phone-reads-pages, Sharing at 390 and 601 (four): test. The row unfolds "Jump to" or "Actions", one at a time; the case opened both by script.
- phone-reads-pages, the adding page: test. A page that adds, opened wider, stays open at a phone's width now (hooks/useStaysOpen.js).
- pinned-footer (two): test. It aimed at a button of the home page's first scene; "Visit" there is a link now.
- engine-remote-flagged (c): test. "Visit" leads to the sample's page in the Gallery and forges nothing; the case asks for that.
- engine-remote-flagged (a): red only while the committed server bundle is older than the function; green with the bundle built.
- search-ideas, the Gallery's words: test, a race. The page asks once without the plain words and again with them; the second is waited for.
- saved-head-strip at 1440: the case takes 24 s of the common 30 on a free machine; it has 90 now, as its neighbours.
- site-search, a key press within a tenth of a second: not changed. Red on a busy machine (medians of 103 and 171 ms), green six times of six alone, and six
  of six over 96e5bc3c21.

e2e/support/paperEnd.js counted the room of the bar at the window's foot (640 to 1023 px) as page, so it never knew a short page there as held to the
window; it leaves that room out now.

## What the lane changes beside tests

src/components/compendium/CompendiumRoll.jsx (an entry is gone to at once) and src/styles/librarySheet.css (72 px for two presses on a phone). Nothing else of src.

## How to run it again

`npm ci`; `npm run build:edge-shared` (its output is not committed: put the files back afterwards with git); then one file at a time:
`npx playwright test --project=chromium --trace off e2e/<file>`.

## For the chair

On a tall window a short page of a settlement has much empty paper: "Change crises" at 2560 by 1440 runs 700 px on under its last name. That is the equal
room over and under the sheet, which came after "the paper ends with its text"; the case follows the newer order.

## The proof of the first turn (the join at d969a7d97a under this lane)

- npm run build and scripts/boot-smoke.mjs --dist dist: green on 2d725385; after it only tests and this record changed. Types, strict types and lint: the push hook, each time.
- The 17 files of the twenty and of what was touched, 226 cases, on 2d725385: 226 green, then 225. The one red, the Gallery pull of top-picture, was cured, and
  that file was then green whole twice in a row. The twenty were green in both, and in every whole run before.
- The other 61 files: 558 of 570 green. After the cures the six files with a red, with top-picture, 73 cases, whole twice: 72 (the key press above), then 73.
- Unit tests that read what was changed, 47 files, whole on 2554d834 (one merge of the join earlier): all green but three walkers (doorSites,
  houseDescReader, observedShapeReaders). Those were run again on 2d725385 and over the join's own head d969a7d97a: eight cases red, the same eight names.
- Part 2 of 8 of the browser run was cut off on GitHub at its limit of 45 minutes, second tries of three reds among them; how long it takes with
  none red was not measured there.

## The second turn, after the second reading

The join lane is in once more, at 14e1cbe8. Three checks ask more, each seen red over a fault planted on purpose and green without it:
- phone-reads-pages, the adding page: the settlement's own people (npc cards), seen at 601 before the press, are gone at 390. Its last check before could not
  fail. Red with the settlement's page drawn beside the adding page at a phone's width (9 cards).
- paper-ends-with-its-text: no paper in the whole document under the Realm's door again; of the home page its own ground alone is asked. Red with the door on
  paper; red for the home page with its own ground on paper.
- top-picture, wholePull: one more pull at the most, and only after a gap. Red after one pull where a pull needs twice its way; with every gap 200 ms it was
  made twice and then red.

The proof of this turn, on that tree:
- The three files whole, 41 cases, twice: 39, with the push hook running beside them, then 41. The two reds are checks this turn did not touch, and each is
  green six times of six alone: the room under a short page at 1920 by 1080 (60 and 74 px read, 6 px apart allowed), and the return to rest under a second.
- The other twelve files that hold the twenty: 174 of 174.
- 41 unit test files on the Compendium, the Library's lines and the Chronicle: 265 of 265. npm run build and scripts/boot-smoke.mjs --dist dist: green.

## What is next

Nothing in this lane.
