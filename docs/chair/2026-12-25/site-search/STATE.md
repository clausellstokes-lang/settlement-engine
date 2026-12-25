# STATE: one search for the whole website

Lane: lane/site-search-2026-12-25, cut from lane/join-6-2026-12-24 at e604dbd5.

The order (the owner, 2026-12-25): "at the bottom of the page in the bottom ribbon should be a search page. the search
page opens up to a page where there is at the top a search bar. You type things in there it filters options in the whole
website to help you find if you are looking for some things (minus what's specifically in a dossier)."

## What stands

- The footer's link "Search" (A to Z in the row), the route /search (not indexed), the page on the wide paper.
- `scripts/generate-site-search.mjs` writes `src/lib/siteSearch/siteSections.generated.js` from the drawn pages (Guide,
  About, Terms, Privacy, Roadmap), each part and line with the switches it waits for. `npm run gen:site-search` after a
  change to one of those pages; `node scripts/generate-site-search.mjs --check` says whether the file is current.
- The index, the matching and the everyday words: `src/lib/siteSearch/` (siteIndex, siteMatch, siteWords, siteSwitches).
- The page: `src/components/search/SearchPage.jsx`, `src/styles/searchPage.css`, its words `src/copy/searchPage.js`.
- New lasting ids: the Guide's sub-headings and account rows, three parts of Terms, the Roadmap's entries (the ledger's ids).
- The words go to the Gallery after a # (`src/lib/searchHash.js`); the Gallery's own search field reads them once.

## What is next

The tests (index, matching, the proof list, freshness), the tests that list routes, and `e2e/site-search.spec.js`.

## What is red and why

The tests that list the routes, the grounds and the footer's links are not yet set to the new page.

## How to look at it

`npm run dev -- --mode e2e`, then /search (or /search#q=refund).
