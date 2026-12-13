# EXPORTS CHECK 1: REPORT

A reader's report: it rules nothing and cures nothing. It reads every sentence a person can reach in an export, the
file a person keeps, prints and hands round a table, for a closed thing named or promised while its door is closed.

## HOW IT IS READ

THE RULE, the doors' lane's, kept as it stands (E-51 point 5): a closed thing is left out of a plain sentence while its
door is closed, and today's sentence returns when the door opens; or the mark ends a sentence that names only closed
things; a true report of a person's own file or data is left.

THE DOORS (`src/lib/underDevelopment.js:38-47`, asked by `doorClosed`): the Realm, custom content, shared maps, shared
campaigns, all four closed in this release. THE MARK is the two words "Under development"
(`src/components/UnderDevelopmentMark.jsx`, `src/copy/en.js:2035`): a page component. NO EXPORT DRAWS IT TODAY: no file
under `src/pdf`, `src/utils`, `src/foundry` or `src/lib` that makes an export imports it or prints the two words. So
wherever a row below says "the mark", an export would have to print the two words itself.

REACHED. Every export control asks `exportsOpenFor` (`src/components/primitives/exportLaunchGate.js:28-30`): before
launch only a staff account exports; AT LAUNCH (`VITE_PURCHASES_OPEN=true`) the gate opens for every account while the
four doors stay closed. So a row's REACHED TODAY means: a person reaches it at launch with data they can make with the
doors closed (nothing has shipped, so no one holds older data). ONLY WITH OLDER DATA means it needs data only an open
door writes.

TWO READINGS for every row where both are possible: BY THE SOURCE (file and line) and BY EXECUTION (the export made
in this container by its own entry point, its text taken out with `pdftotext`, and searched: `tools/`, the towns and
campaigns in `tools/TOWNS.md`).

## ROW 15 OF DOORS 25'S TABLE, read first

DOORS 25's row 15, as the table words it: "A campaign folder's World Book, a PDF | chapter "THE REALM MAP"; "No
settlements are bound into a realm yet." | Realm; NO for a customer before launch (the export is launch-gated); YES for
staff | the Realm's map | EXPORT".

BY THE SOURCE. `generateWorldBook.js:398-402`: `buildMapChapter` opens a chapter headed "The Realm Map" (set in capitals
by `secBar`, :80), and prints "No settlements are bound into a realm yet." only when the book's map has no node. It is
painted in both faces (`dm`, `player`, :526); the chapter draws one point and the name of each town in the campaign and
a line for each neighbour link between two of them (`buildMapModel`, :145-166).

BY EXECUTION (campaigns `today`, `today-imported`, `today-linked`, `older`; both faces; both faith states: 16 World
Books). "THE REALM MAP" printed in all 16, with the three towns' names under it. "No settlements are bound into a realm
yet." printed in none.

WHY THE EMPTY LINE IS NOT REACHED: the menu's World Book and Player Book rows are disabled while the folder holds no
town (`CampaignFolder.jsx:266, 274`), and the towns the book binds are the folder's own (`SettlementsPanel.jsx:864-868`
hands the folder its towns; `generateWorldBook.js:213-214` keeps those in the campaign): a book that can be made always
has a node. Read, and held by the 16 runs.

A JUDGEMENT ON ROW 15'S "REACHED" (COMMON point 13): "NO for a customer before launch" is true only until launch. At
launch the gate opens for every account that has a campaign folder, and the Realm's door stays closed: the chapter is
then reached by every Cartographer who binds a book.

## THE TABLE

The form of AMENDS CHECK 3's rows (U1 to U11), with the start file's columns. REACHED is by execution where the export
was made, else by reading, and says which.

| # | the sentence as printed | export | file and line | the closed thing | reached | kind under the rule | for the builder, ruling nothing |
|---|---|---|---|---|---|---|---|
| X1 | "THE REALM MAP" (a chapter's heading; under it the campaign's towns by name, and a line for each link between two of them) | E5 the World Book, both faces | `src/utils/generateWorldBook.js:399` (capitals by `secBar`, :80) | the Realm's map (the Realm page's `map` view, `src/AppViews.jsx:177`) | REACHED TODAY, by execution: every World Book of a campaign made today | UNSURE. The heading names the closed page's own name, yet what it heads is a true picture of the person's own campaign (its towns, and the links the person made), which the closed door does not withhold. The doors' lane LEFT row 6 ("On the map": the town's neighbour network, not the Realm's map) and U11 (a "realm" that is the shelf's own word); it counted row 10's "realm" closed because the news it promises only the Realm fills. This heading promises nothing beyond the drawing under it | If the chair reads the heading as naming the closed thing: it names only that thing, so the mark ends it while the Realm is closed (painted as the two words, since no export draws the mark), and today's heading returns when the door opens. If read as the person's own data: LEFT |
| X2 | "No settlements are bound into a realm yet." | E5 the World Book, both faces | `src/utils/generateWorldBook.js:402` | as X1 | NOT REACHED: by execution (in none of 16 books) and by reading (above) | UNSURE, as X1; no person reaches it | Nothing while no person reaches it; if a road to it is ever opened, as X1 |

## WHAT EACH EXPORT COULD BE EXECUTED FOR, AND WHAT WAS ONLY READ

| export | executed | only read |
|---|---|---|
| E5 the World Book (row 15) | the real `generateWorldBook`, jsPDF's Node build, the shipped face from disk; 4 campaigns x 2 faces x 2 faith states | the menu's disabled state (`CampaignFolder.jsx:266, 274`) |
