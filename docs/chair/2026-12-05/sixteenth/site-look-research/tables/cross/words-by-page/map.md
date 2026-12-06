# Map: the words on a map page

Kind of page `map` in `tables/anatomy-pages.tsv`: ours (the Realm) and Kanka's map viewer. Azgaar's and Watabou's tools are maps too, and `same_job_as_our` names the map for both, so their pages (page_type `creator` and `output`) are read here as maps. Roll20 (Dungeon Scrawl), Inkarnate and LegendKeeper do the same job but have no captured map page.

## 1. Pages read

| site | class | weight | relevance | capture | how read |
|---|---|---|---|---|---|
| ours | | | | house/11 (premium, seeded; terrain engine refused at http) | record and picture; the 390 width shows the phone notice |
| Roll20 | 1a | 4 | 1 | none | no such page |
| Inkarnate | 1b | 3 | 1 | none (editor behind an account) | no such page |
| Kanka | 2 | 2 | 0.5 | worlds/59 | record and picture |
| LegendKeeper | 2 | 2 | 1 | none | no such page |
| Azgaar | 2 | 2 | 1 | makers/21, 23, 24 | record and picture (23) |
| Watabou | 2 | 2 | 1 | makers/13, 14, 15 | picture (14); no text in the record |

No class 1 map page was read.

## 2. Table A, what the page says

| site | opening line | what it does | main button | words | topics in order |
|---|---|---|---|---|---|
| ours | "Choose a campaign to begin" (after a refusal line from the terrain engine) | tells the visitor what to do | "Create a campaign" | 237 | tools; campaign choice; layers, fit, help; the settlement list with search; how to start; what a campaign is; Instant World; legend; the error with two ways on |
| Kanka | "Thaelia" | the world's name | none | 23 | name; "27 markers"; place names |
| Azgaar | "Azgaar's Fantasy Map Generator v1.161" | names the tool | "New Map" | 868 with the menu, 160 without | state names; scale in miles; menu |
| Watabou | "Moontide" | the town's name | "New city" (menu) | 0 measured | name; ward names; scale in metres; compass |

## 3. Table B, topic by topic

| topic | default | class 1 | weighted | all alike | same job | ours |
|---|---|---|---|---|---|---|
| map titled with the world's or town's name | yes | 0 of 0 | 60% | 2 of 3 | 1 of 2 | absent ("ALL SETTLEMENTS" heads the list) |
| scale with units | yes | 0 of 0 | 80% | 2 of 3 | 2 of 2 | not seen (no terrain drawn) |
| compass | no | 0 of 0 | 40% | 1 of 3 | 1 of 2 | not seen |
| legend in words | yes | 0 of 0 | 0% | 0 of 3 | 0 of 2 | present: "Legend" |
| place names on the map | yes | 0 of 0 | 100% | 3 of 3 | 2 of 2 | not seen |
| tools named in words | yes | 0 of 0 | 80% | 2 of 3 | 2 of 2 | present: "View", "Terrain", "Annotate", "Routes" |
| help reachable on the map page | yes | 0 of 0 | 40% | 1 of 3 | 1 of 2 | present: "Help" and "?" |
| empty state that says how to start | yes | 0 of 0 | 0% | 0 of 3 | 0 of 2 | present: "Start a campaign to place settlements" |
| count of things placed | no | 0 of 0 | 20% | 1 of 3 | 0 of 2 | absent |
| search for places | yes | 0 of 0 | 40% | 1 of 3 | 1 of 2 | present: "Search…" |
| save or export | yes | 0 of 0 | 80% | 2 of 3 | 2 of 2 | absent on the page (a "More" menu not opened) |

Two cells checked by hand: "count of things placed", Kanka present ("27 markers", picture worlds/59; record words 23); "scale with units", Azgaar present ("600 mi", picture makers/23).

## 4. Table C, the small words

| small word | ours | class 1 habit | same-job habit |
|---|---|---|---|
| tool names | words beside icons: "View", "Terrain", "Annotate", "Routes", "Layers", "Fit", "Help", "More" | none read | words: "Layers", "Style", "Options", "Tools" (Azgaar); "Add landmark", "Warp", "Export as" (Watabou); icons only (Kanka) |
| select | "Choose a campaign to begin" | none read | "Layers preset:" with "Political map" (Azgaar) |
| empty state | "Start a campaign to place settlements"; "A realm begins with a single holding." | none read | none |
| error line | "The terrain engine is not securely configured. The production application must use HTTPS." then "The terrain engine couldn't start. Reload it, or keep working with annotations on a blank canvas." | none read | none |
| help | "Help" and "?" side by side | none read | a tooltip bar, "Click to change generation and UI options" (Azgaar) |
| units | none drawn | none read | "600 mi" (Azgaar), "200 m" (Watabou) |

The error line is a fault of the capture (the engine refuses plain http), but its words are ours: the first sentence speaks to a developer.

## 5. Table D, one thing under several words

| thing | their words | ours |
|---|---|---|
| the map's whole | world (Kanka), map (Azgaar), city (Watabou) | Realm (nav), realm, map, campaign, world on one page |
| a place on it | marker (Kanka), burg (Azgaar), landmark (Watabou) | settlement, holding |

## 6. Four lists for our page

With no class 1 page read, these rest on 3 same-job or nearby sites and stay weak.

Ours says it; the others leave it unsaid (weigh for cutting):
- Words of an empty state. Weighted 0%, all 0 of 3.
- A legend named in words. Weighted 0%, all 0 of 3.

The others say it; ours leaves it unsaid (weigh for adding):
- The world's name as the map's title. Weighted 60%, all 2 of 3; same job 1 of 2.
- Save or export on the page. Weighted 80%, all 2 of 3; same job 2 of 2.

A usual redesign would add it; the others leave it unsaid (considered and left out):
- Help on the map page. Weighted 40%, all 1 of 3.
- Search for places. Weighted 40%, all 1 of 3.

Ours and the others agree (keep): tools named in words (80%, 2 of 3; same job 2 of 2).
- The "?" help mark: the owner's ruling; not weighed. The word "Help" beside it is not proposed for cutting either.

## 7. Table E, economy and craft

| page | words (first screen chars) | opening line, words | points | words a point | devices, named and placed | working words plain / dressed |
|---|---|---|---|---|---|---|
| ours 11 | 237 (1,322) | 5 | 14 | 17 | 3: figure, empty state ("A realm begins with a single holding."); personification, empty state ("the map starts reading the distances between them"); dressed name, heading ("Instant World") | 12 / 1 ("Cartographer") |
| Kanka 59 | 23 (61) | 1 | 3 | 8 | 0 | 0 / 0 |
| Azgaar 23 | 868 (2,559) | none | 30 | 29 | 0 | 30 / 0 |
| Watabou 14 | 0 measured | 1 | 4 | not measured | 1: in-world names, labels (ward names) | 7 / 2 |

Medians (class 1; weighted; all alike) with ours beside: opening line none; 1; 1 word, ours 5. Words a point none; 29; 18, ours 17. Devices a page none; 0; 0, ours 3. A device in the opening line none; 0%; 0 of 3, ours no. In a heading none; 0%; 0 of 3, ours yes. In a button or label none; 40%; 1 of 3, ours no.

## 8. Our page, line by line

House/11, 237 words.
- Repeats a point: the error sentence as printed the second time, on the canvas (13); "The terrain engine couldn't start." (5), made by it; "Choose a campaign to begin" (5), made by "Start a campaign to place settlements".
- Not weighed: "?" (1), the owner's ruling, and "Help" beside it.
- Carries none: "A realm begins with a single holding." (7).
- Carries a point alone: the tool names; "ALL SETTLEMENTS" and its search; "Start a campaign to place settlements" with "Create a campaign"; "Place your first settlement, and the map starts reading the distances between them."; "A campaign holds your map and its living world. Only canon settlements drop onto the map."; the Instant World offer (38); "Drag a card onto the map to place it."; "Reload it, or keep working with annotations on a blank canvas." with its two buttons; "Legend".
- Can go without losing a point: 30 of 237, 13%.

## 9. The best lines seen

| line | site | why it works | suits a town generator |
|---|---|---|---|
| "27 markers" | Kanka | the size of the map in two words | yes |
| "Click to change generation and UI options" | Azgaar | says what the corner button does, at the moment of need | yes |
| "Moontide" with "0 100 200 m" | Watabou | a name and a scale carry the whole page | yes |

## 10. What could not be read

No class 1 map page: Roll20's Dungeon Scrawl, Inkarnate's editor and LegendKeeper's maps were not captured. Our terrain did not draw, so our scale, compass and place names are not seen. Watabou's words sit on a canvas the record does not count.

## Corrected by the checker


### On the lead's rulings (2026-12-06)

- The "?" help mark is a ruled house decision: "Two help doors" is off the cut list, and the keep list says "The "?" help mark: the owner's ruling; not weighed." "Help" beside it is not proposed for cutting. Line by line: "?" (1) moves from repeats to not weighed; can go old 31 of 237, new 30 of 237 (13% both).
