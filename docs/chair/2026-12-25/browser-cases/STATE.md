# BROWSER CASES: twenty red cases of the joined copy

Lane `lane/browser-cases-2026-12-25`, cut from lane/join-7-2026-12-25 at 96e5bc3c21, with e27ef4f70e of it merged in. No pull request, by the order.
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
  "Search this section" did not find it: a crisis's prices are printed by its row and stand in no entry. They are handed to the search now, as an operation's
  lines are (compendium/CatalogTabs.jsx).
- signin-one-container, "Sign in" pressed on the Library (three cases): test, a race, red over 96e5bc3c21 too. The first case to open the Library waits for its code.
- top-picture, two pulls at a desk: test, a race. The picture is 0.99 clear some 7 px before the sheet has gone its whole way; the case waits for that end too.

e2e/support/paperEnd.js counted the room of the bar at the window's foot (640 to 1023 px) as page, so it never knew a short page there as held to the
window; it leaves that room out now.

## How to run it again

`npm ci`; `npm run build:edge-shared` (its output is not committed: put the files back afterwards with git); then one file at a time:
`npx playwright test --project=chromium --trace off e2e/<file>`.

## For the chair

On a tall window a short page of a settlement has much empty paper: "Change crises" at 2560 by 1440 runs 700 px on under its last name. That is the equal
room over and under the sheet, which came after "the paper ends with its text"; the case follows the newer order.

## What is next

The proof: the twenty and every file touched, twice in a row; the other files of e2e/ changed since e604dbd5d4; the named unit tests; the build.
