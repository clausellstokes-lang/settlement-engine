# WIDE DOSSIER, 2026-12-25: STATE

Lane `lane/wide-dossier-2026-12-25`, cut from `lane/wide-pages-2026-12-25` at 95145dedf6.

## What stands

1. One number carries the dossier on a wide screen: `--dossier-size` in the new `src/styles/dossierFrame.css`, the size of the root
   letter while a dossier stands on the page. Up to 1440 px the reader's own size, then growing with the window to seven sixths at
   2560 px. Every length of the dossier is written in rem, so paper, bookmark, right column and letters grow together. The paper's most
   is `--dossier-max`, 79.25rem (1480 px at 2560), read through `src/components/dossier/dossierMax.js` by Create's draft, the saved
   settlement, the Gallery's page and the party's link. Print is not touched.
2. "Actions" takes no row of its own under 1280 px: its row is lifted to the line of the search, at the right end
   (`liftRow` in `src/components/organic/DossierRail.jsx`, `sectionList.css`, `organicChrome.css`). While the page scrolls it docks under
   the site's header on its own paper, as before; its lines unfold in the page's flow under the list of pages, as before.
3. In Edit mode an entry or a part that holds no mark keeps no room for one (`src/styles/editKit.css`).

## Shared files changed

- `src/styles/siteWash.css`: three selectors, so that the row's own paper is drawn only while it is docked.
- `e2e/support/paperSpace.js`: rows are counted from the letters' own boxes, and Edit mode's column of marks counts as something beside.

## What is next

- The editing pages, a draft, a shared page and a party's link at every width; the four sizes of a settlement.
- The browser test, the unit tests that name the old field, row and numbers, the Guide's sentence.

## What is red and why

- Not yet read: the unit tests named in the order still expect the field "Jump to".

## The proof again

- `npx vite --port 5191 --mode e2e`, then the browser test (to come).

## New sentences for a reader

None so far.
