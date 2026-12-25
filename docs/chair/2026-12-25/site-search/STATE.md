# STATE: one search for the whole website

Lane: lane/site-search-2026-12-25, cut from lane/join-6-2026-12-24 at e604dbd5.

The order (the owner, 2026-12-25): "at the bottom of the page in the bottom ribbon should be a search page. the search
page opens up to a page where there is at the top a search bar. You type things in there it filters options in the whole
website to help you find if you are looking for some things (minus what's specifically in a dossier)."

## What stands

Nothing yet but this record: the ground is read, the plan below is settled.

## The plan

1. The route /search, the footer's link "Search", the lazy page `src/components/SearchPage.jsx`.
2. `scripts/generate-site-search.mjs` draws the sections of Guide, About, Terms, Privacy and Roadmap from the pages
   themselves into `src/domain/siteSearch/siteSections.generated.js`; each part that waits for a switch carries the
   switch's name, so it comes and goes by that switch.
3. The index and the matching in `src/lib/siteSearch/`; the everyday words in one table beside them.
4. The tests: index, matching, a proof list of eighty searches and more, freshness, and `e2e/site-search.spec.js`.

## What is next

Step 1, then 2.

## What is red and why

Nothing known.

## How to run the proof again

Not yet written.
