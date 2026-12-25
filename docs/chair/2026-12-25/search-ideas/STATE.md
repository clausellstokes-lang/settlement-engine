# SEARCH IDEAS: every search finds a thing by its name, by another word for it, and by an idea that belongs to it

Lane: lane/search-ideas-2026-12-25, cut from lane/site-search-2026-12-25 at 73d33cb0, with lane/search-words-2026-12-25 merged at b364d04b.

## What stands (work in progress)
- One list search for every search but the dossier's own: `src/domain/search/searchList.js`. It asks the dossier's matcher and table
  (`searchTable.js` holds the table's readers, moved out of `dossierSearch.js` whole), the words for what only the lists hold
  (`searchListWords.js`), the slips of the finger (`searchSlips.js`) and the themes (`searchIdeas.js`, `searchThemes.js`, `themes/`).
- /search, the Compendium's list, Create's three lists, the adding pages and the Library ask it. The Gallery's words are made
  (`searchGalleryWords.js`), not yet sent.
- The questions of the proof (775, 449 of them by an idea) and their answers are written, a third kept back unread.

## What is next
1. The Compendium's front field and "Search this section" drawn from the new list; "Related" on /search; the Gallery's request; migration 269.
2. The themes in breadth; the measure again; then the kept questions, once.
3. The tests, the browser cases, the looking, the breaking agent.

## What is red and why
Tests that hold the old letter-by-letter rule are not yet set to the new truth (Create's section search, the site's match and proof lists).
