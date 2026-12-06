# Sample 3: the words, old beside new

Counts. "Page" is the study's machine count (`tools/tells.cjs` version 2, `w.words`, the whole page with header and footer, 1440 wide; raw `work/raw/*-oldm-1440-tells.json`, `*-m-1440-tells.json`). "Content" counts letter-led tokens in `main` alone, as sample 1's `run2.cjs` does (`work/words.cjs`, `work/raw/words.json`); placeholders included.

| Page | Page count, today | Page count, sample | Content, today | Content, sample | Plan's figure |
|---|---|---|---|---|---|
| Entry `/compendium/tier-village` | 325 | 320 (second pass 320) | 304 | 299 (second pass 301) | 325, about 317 |
| Section `/compendium/institutions` | 1,429 (a) | 1,033 (b) (second pass 1,033) | 11,381 every card | 10,851 every fold (second pass 10,853) | 1,429, no figure set |
| Hub `/compendium` (tiles, the pick) | 85 | 64 | 67 | 46 | 85, about 64 |
| Hub as drawer labels (`alt/`) | 85 | 64 | 67 | 46 | the same |

(a) Today's cards carry `content-visibility: auto`, so the counter reads only the cards the browser has laid out; all 282 cards hold 11,381 content words. (b) The counter reads text that shows; on the sample every fold but two is shut. With every fold open the page reads 10,839 (`work/raw/allopen-1440-tells.json`).

Kinds (rule 4): (a) printed by this page today; (b) printed for the same thing by another page today; NEW.

## The entry (Tiers & Routes, reached at `/compendium/tier-village`)

| Today | Sample | Mark |
|---|---|---|
| Back | Back | kept (the owner's word of 2026-11-10: "There is always a back button"; `src/components/CompendiumPanel.jsx`:43-48) |
| COMPENDIUM | Compendium / Tiers & Routes / Village (path line) | changed: "Compendium" (a); "Tiers & Routes" (a), the page's title; "Village" (a), the tier row the address names (`src/domain/compendium/searchIndex.js`:76-77, id `tier-village`) |
| Tiers & Routes | Tiers & Routes | kept |
| Search... (placeholder) | Search this section | second pass, ruling 4: the defects lane's words for a section's box, to the letter (also its spoken name, in place of "Search catalog"). +2 content words |
| Tier determines the maximum institution count, population band, and available institution categories. | the same | kept |
| Thorp / 5–30 pop. / Single institution. Subsistence only. | Thorpe / 5–30 pop. / the same | changed, kind (b): "Thorpe" is printed by Create, the Gallery and the Guide (`src/copy/en.js`:166; `src/config/tierFacts.js`:35-40; house ruling 2026-09-19) |
| Hamlet, Town, City, Metropolis rows | the same | kept |
| Village / 75–400 pop. / 4-6 institutions. Surplus production begins. Weekly market. | the same; "Weekly market" is now a link to `/compendium/institutions#inst-weekly-market` | kept; the one link (roadmap 4.E2 Add 4). "Weekly market" is an institution, Size Village, in the section the link opens |
| Trade Route Access | Trade route access | case only (grammar: case changes no word; roadmap 6.4 cure 4) |
| six route rows | the same | kept |
| Monster Threat | Monster threat | case only |
| The regional threat set at generation. ~~The engine has three arms (heartland, frontier, plagued).~~ | The regional threat set at generation. | cut, 8 words: the line names the three rows under it by other names (words/reference, "Ours, line by line") |
| three threat rows | the same | kept |
| Terrain, its note, seven rows | the same | kept |

NEW words on the entry: none.

## The section (Institutions)

| Today | Sample | Mark |
|---|---|---|
| Back | Back | kept |
| COMPENDIUM | Compendium / Institutions (path line) | changed: both (a) |
| Institutions | Institutions | kept |
| Every institution the simulator can generate, and what selects it. | the same, set as the page's italic deck | kept |
| Search... | Search this section | second pass, ruling 4, as on the entry. +2 content words |
| 282 institutions | 282 institutions | kept |
| Each entry rolls a base chance shifted by the matching priority slider band; a Core entry always generates. | the same | kept |
| (none) | index: Economy 80, Crafts 55, Religious 24, Government 20, Infrastructure 22, Defense 19, Criminal 22, Magic 11, Adventuring 6, Entertainment 16, Exotic 7 | the eleven class words (a), printed today on every card; the eleven counts NEW, each counted from the page's own cards (they sum to 282) |
| (none) | a heading for each class: the same eleven words | (a) |
| the class tag on each card, 282 times ("ECONOMY", "CRAFTS" ...) | ~~282 tags~~ | cut, 282 words: the class is named once, in its heading (roadmap 4.E2 Take out 2) |
| "Size:" on each card, 282 times | "Size" once over each class's column, 11 times | 271 words cut; the label is (a) |
| Thorp (19 cards) | Thorpe | kind (b), as on the entry |
| CORE (50 cards) | Core, in words after the name | kept |
| each card's name, description, Priority slider, Backing, Services, Flows into | the same, the description and four facts inside the row's fold | kept; no entry's text changed |

NEW words on the section: none; NEW figures: the eleven class counts.

## The hub

| Today | Sample | Mark |
|---|---|---|
| RULES AND DATA REFERENCE | ~~Rules and data reference~~ | cut, 4 words: says again the line under the heading (item 8) |
| Compendium | Compendium | kept |
| How the simulator builds and runs a settlement: the rules behind every dossier. | the same | kept |
| Search the whole Compendium… | Search the whole Compendium | second pass, ruling 4: no trailing dots (the defects lane's words, to the letter). Same word count |
| THE WORLD on eight tiles | The world, once, over its eight | 14 words cut |
| HOW IT WORKS on two tiles | How it works, once, over its two | 3 words cut |
| twelve names and seven counts | the same | kept |
| Available at launch | the same, in words under the name (no pill) | kept |

NEW words on the hub: none. The drawer-label form (`alt/`) carries the same words.

## Second pass (rulings of the chair)

Counts from `work/raw2/` (page count, the study's counter at 1440 on the wash) and `work/raw2/words.json` (content, `work/words2.cjs`). The page counter does not read placeholders, so ruling 4 moves only the content count. NEW words in the second pass: none. The two search lines are the defects lane's, as the chair's ruling 4 gives them; the product checkout here (`/home/user/wt/third-join/src/components/compendium/CompendiumGlobalSearch.jsx`:154) still prints "Search the whole Compendium…", so their source line is the ruling, not that file.
