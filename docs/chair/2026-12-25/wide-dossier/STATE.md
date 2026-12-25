# WIDE DOSSIER, 2026-12-25: STATE

Lane `lane/wide-dossier-2026-12-25`, cut from `lane/wide-pages-2026-12-25` at 95145dedf6. All six points of the order
stand, and the nine cures of the second reading (below).

## What stands

1. One number carries the dossier on a wide screen: `--dossier-size` in the new `src/styles/dossierFrame.css`, the size of the root
   letter while a dossier stands on the page. Up to 1440 px it is the reader's own size, then it grows with the window to seven sixths
   at 2560 px and stays. Paper, bookmark, right column, letters, fields and buttons grow together: letters 18 px at 1440, 19.3 at
   1920, 21 from 2560; paper 992, 1358, 1478 and at most 1480 px. 1280 and 1440 are as they were. The paper's most is `--dossier-max`, read
   through `src/components/dossier/dossierMax.js` by a draft in Create, a saved settlement, a Gallery page and a party's link. A
   Gallery page and a party's link lost their own room at the sides, so their paper is as wide as the maker's. Print is not touched.
2. No line of the dossier ends short with nothing beside it. Gone: the cap of `.lk-page`, of the Sharing form, of the session's column,
   of the panels of pending changes; the empty column at the right of the pages that edit words, an NPC and a rumour (the names found
   while one writes take it only while they stand there; an NPC's page got this after the first end of the lane, its column is never
   wholly empty and the first rule missed it); in Edit mode the room for marks on a part that holds none.
3. Under 1280 px "Actions" takes no row: its row is lifted to the line of the search, at the right end, or to the line of the heading
   on a page that edits, adds or changes (`liftRow` in `src/components/organic/DossierRail.jsx`; `sectionList.css`, `organicChrome.css`,
   `editKitPage.css`). While the page scrolls it docks under the site's header on its own paper, as before; its lines unfold in the
   page's flow under the list of pages, as before.
4. The paper's foot, the wait before the picture, "Back to top" and the opening at the top of the Overview: not touched.
5. Read with the measure, all 24 pages of a maker's own settlement: village at 320, 390, 768, 1024, 1440, 1920, 2560 and 3440; thorp,
   town and metropolis at 390, 768, 1024, 1440, 1920 and 2560; town also at 320, 360, 600 and 820. No short line, no sideways scroll,
   nothing cut, no letter under the floors. The editing pages of the village at 1024, 1440 and 2560: the same.
6. No list has more columns than at e604dbd5d4: every grid of every page of a town compared at 1024, 1440 and 2560, and, since the second
   reading, of the pages that edit, add and change at 768, 1024, 1440 and 2560. The first end of the lane said this without having read
   those pages, and it was not true there: the kinds of a tie and of a conflict had grown to five and seven columns. They are three at a
   desk and two on a tablet, as they were. The "Change" pages keep theirs: three at 1024, four at 1440, five at 2560. Two rows gained a
   label column in the base, not here: the roll beside its label on Resources and the facets on Magic.

## The cures of the second reading

1. The foot: `.ek-page` no longer holds the paper to the window's height, the last thing on such a page brings no margin of its own, and
   `.gv-page` lost its height too (on a phone it drew some 210 px of bare paper, at a desk it made the page longer than the window).
2. The columns: point 6 above.
3. "Actions" on an editing page unfolds right under the word (`RowLines` in `townPages/SaveLine.jsx`, a place each such page keeps under its
   heading); the word and the heading stay where they are, at the head and after a scroll.
4. The link to the comments brings the index of pages under the row. The same fault stood in two more places, both cured: between 961 and
   1279 px a heading gone to landed behind the row, and a pressed name brought its card to the window's very top, behind the header, at
   every width (`src/components/dossier/bringTo.js`).
5. The Guide's step says "beside the search".
6. The search's hint is printed without its example under 432 px, on every page, so that it does not change from page to page.
7. The size is keyed to a page that is a dossier's own (`data-sheet`), and its sheet comes with `dossierMax.js`, before the dossier's code.
8. The control for a short line asks for more than none at every size.
9. The first forge at 1920 in a fresh tab, read frame by frame: the larger size stands before the forging screen draws its first word; no
   letter steps in sight, there or when the dossier comes.

## Shared files changed

- `src/styles/siteWash.css`: three selectors, so that the row's own paper is drawn only while it is docked.
- `src/styles/organicDevices.css`: the cap of `.lk-page` is gone.
- `src/components/new/tabs/PowerTab.jsx`, `power/PowerStrata.jsx`, `src/components/dossier/useEntityFocus.js`: they lead to a place through
  `bringTo`.
- `e2e/support/paperSpace.js`: rows are counted from the letters' own boxes; Edit mode's column of marks counts as something beside;
  the gap it lets pass grows with the root letter (60 px on every other page, as before).

## What is next

Nothing of this order. For the chair to know:

- The column of names beside the words is 16rem, by the chair's ruling, on the pages that edit words, an NPC and a rumour. It comes in when
  a name is looked for, so the words beside it break anew at that moment and once more when it goes. That it stays for the rest of a
  visit is the join's to add.
- At 768 px, while names stand there, 16rem leaves an NPC's fields 229 px (517 without them): narrow, nothing cut.
- The lines of "Actions" unfold under the list of pages, while the word stands above it, on the search's line.

## What is red and why

No test is red that is green on the base (the same files run over 95145dedf6 in a second worktree, names compared). Red there and here:

- Unit: `tests/ui/{bookmarkLinesSwitch,editModeVerbsInTheBox}` (the export's line, hidden from every bookmark on 2026-12-25),
  `tests/ui/dossierFrameSwitch` (one case), `tests/design/{siteGrammarSheet,routeSheetFloors,deepCraftKillList,organicSamples}`, the tests of Create, the Guide,
  the wash and the header that name the old widths and forms, and walkers under `tests/lint`.
- Browser: `box-action-lines`, `corner-buttons-box`, `dossier-bookmarks` (one case), `dossier-ground` (the made page at 1440),
  `draft-actions-box` (the export's choices), `frame-floating-panel` (one case), `bookmarks-one-spot` (the short window),
  `phone-horizontal-overflow` (its second control), `town-changes-kept`, `top-picture` (two cases; a third, on the forge page, comes
  and goes by a pixel on both trees).
- `paper-edge-straightness` on Terms, Privacy, two pages of the Compendium and the landing's first sheet: red on both trees.

## The proof again

- `npx vite --port 5191 --mode e2e`, then `E2E_BASE_URL=http://localhost:5191 npx playwright test --project=chromium --trace off
  e2e/dossier-uses-the-screen.spec.js` (every page at seven sizes, 200 percent zoom among them; the growth; the editing pages).
- `e2e/dossier-editing-pages.spec.js` in the same way: the foot, the columns, "Actions", the comments' link, a pressed name. Its cases on a
  shared page want the second server of `playwright.config.js` (:5174).
- `e2e/{dossier-no-sideways,section-list-top,sharing-jump-field-phone,bookmarks-one-spot,quills-beside-words}.spec.js` in the same way.
- Unit: the files the order names, with `npx vitest run <file>`; all green but the base's reds above.

## New sentences for a reader

1. "On a smaller screen only Actions is shown, beside the search." The Guide, in the paragraph on the bookmark
   (`src/components/HowToUse.jsx`), in place of "On a smaller screen only Actions is shown, under the list of pages."

2. "When the settlement opens, press Save to Library under Actions: beside the page or, on a smaller screen, beside the search." The Guide,
   the first settlement's second step, in place of "... under the list of pages."

Not a new sentence: under 432 px the search's hint reads "Search this dossier" without its example, so that it stands whole.
