# LAST CHECKS: the scroll at the top, the bookmark, the right column, and small faults

Branch: lane/last-checks-2026-12-25. Start commit: e604dbd528. No pull request, by the order.

## Stands
Nothing yet: the order is read, the dependencies are installed.

## Next, in this order
1. Low window (360 px): the saved page's bookmark 13 px too tall for its box; then case 3 of e2e/bookmarks-one-spot.spec.js.
2. e2e/top-picture.spec.js: nine turns; the Gallery case on port 5174.
3. e2e/dossier-bookmarks-box.spec.js run and set to the new place.
4. A case: resize and animationend in the middle of a pull.
5. The Gallery's page of a shared settlement: pull, bookmark, right column.
6. scripts/.observed-shape-readers-baseline.json by its own door, if moved.
7. "Export dossier  At launch" on the left edge of the other lines.
8. The Library at 601 px: "Visit" and "Delete" one size.
9. The home page's fourth sheet, its foot.
10. The two sentences for docs/BRAND_AND_STYLE.md, here.

## Red, and why
Nothing run yet.

## How to run the proof again
npx playwright test e2e/<file> --project=chromium --trace off, one file at a time.
