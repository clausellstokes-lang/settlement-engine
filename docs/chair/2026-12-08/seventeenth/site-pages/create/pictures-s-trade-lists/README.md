# Create, "Designer mode": Trade's two lists under a search, before and after (SITE-PAGE CREATE S, cure (b))

Taken 2026-12-12 at about 01:34 UTC with `../tools/shootTradeLists.mjs`, at 1440 by 900, on a production build of each
tree. A stand-in member (no real account), the form in Designer mode, nothing opened by hand, "guild" typed into the
section's one search field (the search opens the fold "Trade Dynamics", whose line says "3 matches"), and the page
scrolled so that the fold's head stands just under the held search field.

`before-above-after-1440-trade-lists-guild.png` holds two pictures, one above the other, divided by a dark bar:
- ABOVE, BEFORE: this lane at 61ebac7b4. The fold says it holds three matching goods, but "Export Goods" and "Import
  Goods" stay shut (their marks point down): to see the three goods a person must open a list by hand.
- BELOW, AFTER: this lane at 581b1f68d (cure (b)). Both lists stand open on their own, each showing the three goods that
  match ("Guild-manufactured goods", "Quality boots and shoes", "Specialized guild crafts"), as the Institutions
  categories and the Available Services houses already did.

Not in the pictures: what happens when the search is cleared (each list goes back to how it was left before the search;
the lane's own test holds it), and a list closed by hand while the search stands (it stays closed until the search is
cleared). The lists open a moment after the typed letter is drawn, never before it; a still picture cannot show that, the
browser case `e2e/create-search-echo.spec.js` holds it.
