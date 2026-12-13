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
| X1 | "THE REALM MAP" (a chapter's heading; under it the campaign's towns by name, and a line for each link between two of them) | E5 the World Book, both faces | `src/utils/generateWorldBook.js:399` (capitals by `secBar`, :80) | the Realm's map (the Realm page's `map` view, `src/AppViews.jsx:177`) | REACHED TODAY, by execution: every World Book of a campaign made today | RULED LEFT by the chair (N-48 point 5): a true report of the person's own data, the campaign's own map. THE READER AGREES: in every book read the picture is the person's own towns and links. Graded UNSURE before the ruling: the heading names the closed page's own name, yet what it heads is a true picture of the person's own campaign (its towns, and the links the person made), which the closed door does not withhold. The doors' lane LEFT row 6 ("On the map": the town's neighbour network, not the Realm's map) and U11 (a "realm" that is the shelf's own word); it counted row 10's "realm" closed because the news it promises only the Realm fills. This heading promises nothing beyond the drawing under it | If the chair reads the heading as naming the closed thing: it names only that thing, so the mark ends it while the Realm is closed (painted as the two words, since no export draws the mark), and today's heading returns when the door opens. If read as the person's own data: LEFT |
| X2 | "No settlements are bound into a realm yet." | E5 the World Book, both faces | `src/utils/generateWorldBook.js:402` | as X1 | NOT REACHED: by execution (in none of 16 books) and by reading (above) | UNSURE, as X1; no person reaches it | Nothing while no person reaches it; if a road to it is ever opened, as X1 |
| X3 | "Each bar shows how ready the settlement is for that threat, as judged at the first survey; Disasters & Famine is re-judged as your campaign goes on. A longer bar is safer." | E1 the settlement's PDF: every variant with the Defense chapter (Canon Dossier, Draft Brief, Campaign State), and the Library card's | `src/pdf/sections/DefenseSecurity.jsx:116` | the re-judging of the row as the campaign advances: the score's own note says "the stored disaster score (re-judged by the world pulse as the campaign advances)" (`src/domain/display/threatAssessment.js:116-117`), and after generation only the pulse's files write it (`worldPulse/foodStockpile.js`, `calamityKernel.js`, `worldPulseFates.js`) | REACHED TODAY, by execution: 18 of 21 dossiers (all but the Timeline Packets), the Library card's draft included | UNSURE. The clause promises a re-judging that, by reading, only the Realm's pulse performs; but the row is also held down under an active famine (`threatAssessment.js:111-113, 128`), and I did not measure whether an event applied at the table (open) moves it | If the clause is read as the closed thing: it is left out of the sentence while the Realm is closed, and today's sentence returns when the door opens. The same words stand on the live Defense tab (`DefenseTab.jsx:430`), a page the doors' table does not list: named, not read here |
| X4 | "As judged at the first survey · Food Security is re-judged as your campaign goes on." (under "SYSTEMS HEALTH") | E1: every variant with the Overview (all but the Timeline Packet) | `src/pdf/sections/Overview.jsx:159`, the words `SYSTEMS_HEALTH_VINTAGE` (`src/copy/sectionHelp.js:23`) | the re-judging as the campaign goes on, which the Realm's pulse performs (`worldPulse/foodStockpile.js`, `applyWorldPulse.js` write the food security record) | REACHED TODAY, by execution: 18 of 21 dossiers | UNSURE, leaning LEFT: an event applied at the table, which is open, also writes the food security record (`src/domain/events/mutateWorld.js:1151-1154`), so a campaign can go on with the Realm closed; not measured | If read as the closed thing: as X3. If the table's events are the re-judging meant: LEFT. The page says the same words in the Overview's help (`sectionHelp.js:27`): named, not read here |
| X5 | "state + substrate" (the contents' note beside "03 Current State") | E1: the Campaign State / War Room variant | `src/pdf/SettlementPDF.jsx:165` | the causal substrate, which the Compendium's Living World page lists among "the systems that wake once a campaign advances" (row 11; U1) | REACHED TODAY, by execution: the 3 Campaign State dossiers of towns made today (and the 3 older) | UNSURE. The chapter it labels prints the town's own four dimensions and "FOUNDATIONS" for a town made today, a true report; the word is the living world's | If read as the closed thing: the closed word is left out of the note while the Realm is closed, and today's note returns when it opens. Else LEFT |
| X6 | "Campaign State / War Room" and its line "The living-world snapshot: state, the war front & pantheon, and the timeline." | NOT IN THE FILE: the export's own picker (`ExportSheet.jsx`), which prints the variants' words; the PDF prints neither | `src/pdf/variants.js:140-141` (read by `src/components/settlement/ExportSheet.jsx:97, 201`) | the living world, the war front, the pantheon | REACHED TODAY, by reading: the picker offers the variant on every canon town (`ExportSheet.jsx:41, 91`) | UNSURE (a line ABOUT an export, on a page, not one the export prints; the doors' table does not list it). By execution the variant prints no war front and no pantheon for a town made today (no Faith & War chapter in any of its 3 dossiers) | If the chair takes it as this reading's: the description names closed things beside open ones, so the closed things are left out of it while the Realm is closed; the label names the war room. Else the site's next reader's |
| X7 | "Neighbour network" (a heading), "{n} neighbour(s)" (the Relationships chapter's note), "Ties to one neighbouring place." (the Overview's lead) | E1: every variant with the Relationships chapter or the Overview, for a town linked to another | `src/pdf/sections/Relationships.jsx:103, 63`; `src/pdf/lib/headlines.js:543` | the neighbour network (E-51 point 5 (b), row 14, left it out of a selling sentence as closed) | REACHED TODAY, by reading (the Library's "Link a Neighbouring Settlement" card asks no door, `SettlementDetail.jsx:691-701`) and by execution (every saved-page dossier of the linked towns; none of the Library card's unlinked drafts) | LEFT: a true report of the links the person made. It stays LEFT if DOORS 26's measure (c) finds no open road, for then only older data holds a link and a report of the town's own data is left (as row 20h) | Nothing |
| X8 | The Faith & War chapter: "18 Faith & War" with "live campaign state" (contents and chapter band), "This settlement is at war. Below: where the fighting stands and how hard it means to press it.", "WAR-WEARY", "At war. Its army besieges {town}.", "Under siege.", "Army in the field. Marching on {town}...", "REALM PANTHEON", "REALM ARCS", "The War of {town}, where {town} lays siege.", "The Ascendancy of {deity} ({n} settlements hold the faith)."; by the source also "LIVING PANTHEON", "Trade war.", and, for a town with an assigned god and no war, the band "pantheon" and "The god this settlement keeps, and where it stands with its neighbours." | E1: Canon Dossier and Campaign State, canon, the faith seam open | `src/pdf/SettlementPDF.jsx:180`; `src/pdf/sections/FaithWar.jsx:145-148, 156, 181, 201, 206, 264, 361, 398, 416` | the Realm's live war, sieges, armies and pantheon | ONLY WITH OLDER DATA, by execution (printed only in the `older` campaign's dossiers of the two towns at war; in none of the 15 made today) and by reading (the chapter opens only on a live world or an assigned god, `src/pdf/lib/liveWorld.js:36-41, 122-160`; the war ledgers are the Realm's; whether a town made today can hold an assigned god is DOORS 26's measure (b)) | LEFT: true reports of the town's own data, reached only with data from before the doors closed (E-51 point 5 (f) named rows of this reach and built none) | Nothing while no one holds older data. If measure (b) finds an open road to an assigned god, the deity-only band and headline are reached today: read them then |
| X9 | Custom content's words: "CUSTOM SUPPLY CHAINS · {n}"; "{good} (incl. {names} *)" and "{good} (also an exact custom endpoint *)"; the "*" after a custom house's name; the gold "✦" custom service; the fallback "Custom chain" | E1: every variant with Economics, Institutions or Services | `src/pdf/sections/EconomicsTrade.jsx:46-57, 290-292`; `src/pdf/sections/Institutions.jsx:234-236`; `src/pdf/sections/Services.jsx:204-215`; `src/pdf/lib/customSupplyChains.js:16` | custom content | ONLY WITH OLDER DATA, BY READING ALONE: while the door is closed nothing makes a custom definition, and nothing of the library joins a town (DOORS 20's guarantee); the tool makes no custom content | LEFT: true reports of the town's own data (as rows 20i and 20j) | Nothing |
| X10 | Stored in the Library's JSON, for linked towns only: "Manually linked as {role}." and "{town} is linked as {role}." (each link's description); "{person} ({office}) maintains trade connections with {person} ({office}) in {town}." and the cross-settlement conflicts (each link's people); and, for a town generated near another, "Generated as {relationship} of this settlement." | E2 the Library's JSON (and E3, which carries the same saves) | written at `src/components/SettlementsPanel.jsx:529, 538` (the link card) and `src/domain/relationships/neighbourBackLink.js` (the people), and `src/lib/saves.js:472` (the generated neighbour); the export writes the record whole, `src/hooks/useLibraryBulkSelect.js:109` | the neighbour network | REACHED TODAY: by execution for the link card's two lines and the people (`today-linked`); by reading for the generated neighbour (the generation road with a neighbour, not made here) | LEFT: true reports of the person's own links (as X7) | Nothing |
| X11 | Stored in the account's JSON: a campaign's chronicle as the folder's Import writes it: "{kind} at the table ({band})", "{kind} recorded from the table.", and the person's own words | E3 the account's JSON | written by `src/domain/tableEvents.js:341-358` (`tableEventToNewsEntry`); the export carries the campaign whole, `src/lib/accountData.js:350-357` | the chronicle, which the Realm's advances also fill | REACHED TODAY, by execution (the campaign `today-imported`) | LEFT: a true report of the person's own record | Nothing |
| X12 | "No cross-settlement NPC contacts recorded." then "Link settlements in the Settlements panel to automatically generate paired NPC contacts between them." | E4 the campaign's PDF | `src/utils/generateCampaignPDF.js:472-476` | the neighbour links (the Library's link card) | REACHED TODAY, by execution: every campaign PDF whose towns are not linked (`today`, `today-imported`: 4 of 8) | LEFT while the Library's card stands open (by reading it asks no door, `SettlementDetail.jsx:691-701`): a true instruction. If DOORS 26's measure (c) finds no open road to a link, the second sentence names only the closed thing | Nothing, unless measure (c) finds the card closed: then the second sentence is left out while the Realm is closed (it names only the closed thing), and returns when it opens |
| X13 | "NETWORK EFFECTS APPENDIX", each town with "{n} sources" and its forces by kind ("Economy +162.2%", "Safety", "Supply", "Political", "Defensibility"); and on the map the links' kinds ("Trade Partner", "Rival", "Cold War", "Vassal State" and the rest, in the legend of every book) | E4 the campaign's PDF | `src/utils/generateCampaignPDF.js:671-732` (appendix), `:316-438` (map and legend) | the neighbour network's forces | REACHED TODAY, by execution: the appendix in every campaign PDF of linked towns (`today-linked`, `older`); the legend in all 8 | LEFT: true reports of the links the person made and what they do | Nothing |
| X14 | The chapter "STATE OF THE REALM": "CHRONICLE", "WAR & SIEGES", "{town} besieges {town}.", "{town} - exhausted.", "Aggressor of record: {town} ({w}W / {l}L).", "PANTHEON", "{god} - {tier}, {n} seats.", "REALM ARCS", "The Ascendancy of {god} ({n} settlements hold the faith).", "The War of {town}, where {town} lays siege." | E4 the campaign's PDF | `src/utils/generateCampaignPDF.js:801-861`, opened by `collectRealmSummary` (:765-799) | the Realm's war, sieges, pantheon and arcs | ONLY WITH OLDER DATA: by execution (only the `older` campaign; the pantheon only with the faith seam open) and by reading (no chapter unless `worldState.canonizedAt`, :767, which only the Realm writes) | LEFT: true reports of the campaign's own data, reached only with data from before the doors closed (E-51 point 5 (f)) | Nothing |
| X15 | "The ledger holds no chronicle for this world yet." (under "THE CHRONICLE") | E5 the World Book, both faces | `src/utils/generateWorldBook.js:331` | the chronicle, which the Realm's advances fill | REACHED TODAY, by execution: every book of a campaign with no Import (`today`) | LEFT: a true report of the person's own campaign; the folder's Import, which is open, fills the chronicle (`today-imported`) | Nothing |
| X16 | The chronicle's rows: "the spring of year 1", "at the table", then the entry's headline and words ("Supply lost at the table (major)", the person's "Raiders burned the grain barges.") | E5 the World Book, both faces | `src/utils/generateWorldBook.js:334-352` | the chronicle and its calendar, which the Realm's clock moves | REACHED TODAY, by execution (`today-imported`) | LEFT: the person's own record, at the dates the person chose on Import | Nothing |
| X17 | "RECEIPTS - THE FORCES BETWEEN PLACES" with each linked town's name | E5 the World Book, the DM face | `src/utils/generateWorldBook.js:437-453` | the neighbour network's forces | REACHED TODAY, by execution (`today-linked`, `older`) | LEFT: a true report of the person's own links | Nothing. SEEN, NOT OF THIS CLASS: each of its rows printed a bare "-" with nothing after it in every linked book (`generateWorldBook.js:446` reads `fromName`, `effect` and `detail`, and printed none of them); a matter of what the page prints, not of a closed thing |
| X18 | The chapter "STATE OF THE REALM": "MAJOR HEADLINES" (the Import's major entry among them), "UNDER SIEGE", "WAR-WEARY", "WARS THAT ENDED" | E5 the World Book, both faces | `src/utils/generateWorldBook.js:474-498` | the Realm's headlines, sieges and wars | ONLY WITH OLDER DATA: by execution (only the `older` campaign) and by reading (it opens on `collectRealmSummary`, which needs `worldState.canonizedAt`, or on a remembered war, whose ledger is dark: `generateWorldBook.js:261-267`) | LEFT: true reports of the campaign's own data, reached only with older data | Nothing |
| X19 | "settlementforge-{town}-war-{id}": the module's id, its folder and its zip's name, and the README's first step, "1. Extract this zip into your Foundry `Data/modules/` directory (it contains the `settlementforge-{town}-war-{id}/` folder)." | E6 the Foundry module, the Campaign State / War Room variant | `src/foundry/moduleBuilder.js:127-128` (the variant's slug "war"), `:89` (the README) | the war room (the variant X6 names) | REACHED TODAY, by execution: all 3 Campaign State modules of towns made today | UNSURE: a name in a file, not a sentence; it names the variant's war room as X6 does, and the module holds no war page for a town made today | As X6 is ruled |
| X20 | The page "Relationships & Neighbours", its "## Neighbours", and its lead "Ties to one neighbouring place and {n} ties among its own people." | E6 the Foundry module | `src/foundry/journalPages.js:611, 492`; the lead from `src/pdf/lib/headlines.js:543-544` | the neighbour network | REACHED TODAY, by execution (every module of the linked towns) and by reading (the link card asks no door) | LEFT: a true report of the person's own links (as X7) | Nothing |
| X21 | The page "Faith & War": "War-weary: Exhausted", "At war: its army besieges {town}", "Under siege: {town} at the walls", "## Realm pantheon", "## Realm arcs" and its lines; by the source also "## Living pantheon" | E6 the Foundry module, canon, the faith seam open | `src/foundry/journalPages.js:517-551, 617-620` | the Realm's live war and pantheon | ONLY WITH OLDER DATA: by execution (only the `older` campaign's modules; in none of the 6 made today) and by reading (the same gate as the PDF's, `faithChapterVisible`) | LEFT: true reports of the town's own data, reached only with older data (as X8) | Nothing |


THE COUNT (21 rows). BY KIND: LEFT 15 (X1 as ruled by N-48 point 5; X7 to X18; X20, X21);
UNSURE 6 (X2, X3, X4, X5, X6, X19); THE MARK, LEFT OUT WHILE CLOSED, WITHHELD and ALREADY MARKED: none graded so, though
the UNSURE rows X3, X4, X5, X6 and X19, and X12 on a condition, would be LEFT OUT WHILE CLOSED if the chair reads them
as naming the closed thing (`FOR-THE-BUILDER.md`). BY REACH: REACHED TODAY 15 (X1, X3, X4, X5, X6 on the export's page,
X7, X10, X11, X12, X13, X15, X16, X17, X19, X20); ONLY WITH OLDER DATA 5 (X8, X9, X14, X18, X21); NOT REACHED 1 (X2).
NO EXPORT PRINTS THE MARK, "Available at launch", a share or the Gallery.
## WHAT EACH EXPORT COULD BE EXECUTED FOR, AND WHAT WAS ONLY READ

| export | executed | only read |
|---|---|---|
| E5 the World Book (row 15) | the real `generateWorldBook`, jsPDF's Node build, the shipped face from disk; 4 campaigns x 2 faces x 2 faith states | the menu's disabled state (`CampaignFolder.jsx:266, 274`) |
| E2 the Library's JSON | the file as `useLibraryBulkSelect.js:98-127` writes it (`filesWithoutSeeds`), over save entries shaped as the store persists them, for the 3 towns made today and the same linked | nothing |
| E3 the account's JSON | `buildAccountExport` (pure), over a store snapshot holding the linked towns and the campaign made today with its Import | the download and its second file of service records (`accountData.js:573-622`), which carry the account's messages and consents, not a town's |
| E4 the campaign's PDF | the real `generateCampaignPDF`, jsPDF's Node build, the shipped face from disk; the 4 campaigns x 2 faith states | the empty map's "No settlements in this campaign." (`generateCampaignPDF.js:347`): the menu row is disabled on an empty folder (`CampaignFolder.jsx:282`) |
| E6 the Foundry module | the real `generateFoundryModule`, handed the owner's print record and the saved page's options; 9 modules, unpacked | nothing |
| E7 the share card | `buildShareCardSvg` over `settlementToShareSummary`, for the 3 towns | the PNG raster (a browser's canvas) |
| E8 the Summary tab's copied lines | nothing | all of it, by the source (`SummaryTab.jsx:149-167`) |
| E9 the import-recovery file | nothing | all of it, by the source (`importReconciliationRecovery.js:347-356`) |
| E1 the settlement's PDF | the real `generateSettlementPDF` (Node has no `Worker`, so it takes its own main-thread fallback; the file is caught where it is handed to the download link), react-pdf with the shipped faces from disk: the Library card's draft of each of the 3 towns; the saved page's export of each canon town in a campaign made today with its towns linked, in all 4 variants, the faith seam open, its state derived as the store derives it; the 3 towns in the `older` campaign, Canon Dossier and Campaign State. 21 dossiers | custom content's words (X9: the tool makes none); the AI narrative edition (it needs the AI service); an event log (the Timeline printed "No events recorded yet." under "What has happened here since your campaign began.", a true report); a town with an assigned god (DOORS 26's measure (b)) |

THE WHOLE TOOL, RUN ONCE FROM START TO END at 16:12 UTC on 2026-12-13 (`EXPORTS_ONLY` unset): 60 files (E1 21, E2 2,
E3 1, E4 8, E5 16, E6 9, E7 3) in 75 seconds, the same three towns as every partial run (Niederhausen, Lidofossae,
Ulfberg); the search found 1,630 lines in the 60 files, each distinct line read in its export's step above.

## E2 AND E3, THE JSON: THE CLOSED THINGS' DATA A FILE CARRIES TODAY (start file point 4: a count, no judgement)

A field's name is no sentence and is no finding. This table says only which closed things' DATA each file carries for
what a person makes today: the three towns made today (`today`), the same linked by the Library's card
(`today-linked`), and, for the account's file, a campaign made today holding them, with its imported chronicle. By
execution (`tools/`, the `json` arm): the files written by the exports' own code (E2 as `useLibraryBulkSelect.js:98-127`
writes it; E3 by `accountData.js :: buildAccountExport`). Fields found by their names and read; names that only
looked alike (a faction member's `share`, `hasWizardTower`, `worldLawVersion`, magic `traditions`, a generated
`hasSiege`) are not counted.

| file | closed thing | field | in the file for what is made today | holding a value |
|---|---|---|---|---|
| E2, E3 | the Realm's clock | `settlement.activeConditions[].triggeredAt.tick`, `.duration.elapsedTicks`, `.duration.expiresAtTicks` | 3 fields, in 1 of the 3 towns (a generated condition) | 3 of 3 |
| E2, E3 | neighbours | `settlement.neighborRelationship` | 3 (one per town) | 0 of 3 |
| E2, E3 | neighbours | `settlement.neighbourNetwork[]`, `settlement.interSettlementRelationships[]` | absent unless linked; linked: 4 and 12 entries over the 3 towns | all, when linked |
| E2, E3 | custom content | `config.nearbyResourcesCustom`, `config.nearbyResourceDefinitions`, `config.nearbyResourceDefinitionsDepleted`, each at the save's `config` and at `settlement.config` | 6 per town, 18 in all | 0 of 18 |
| E2, E3 | custom content | `settlement.generationCoherenceReceipt.authoredTensions` | 3 | 0 of 3 |
| E3 | the Realm | `campaigns[].worldState` | 19 fields | 5 of 19 (its version, the calendar at the spring of year 1, a volatility, 15 simulation rules, and one field of the finding sent by message before 16:02 UTC); `canonizedAt` null, `tick` 0, the pulse's ledgers empty |
| E3 | the Realm | `campaigns[].regionalGraph` | 7 fields | 2 of 7 (its version and a time); nodes, edges, channels, impacts and log empty |
| E3 | the Realm | `campaigns[].wizardNews` | 4 fields | 3 of 4 (with the Import's entries; else the version and a time) |
| E3 | the Realm | `campaigns[].mapState`, `campaigns[].lastReadTick` | 2 | 0 of 2 |
| E3 | custom content | `campaigns[].contentBinding` (the content environment `system:vanilla`), `contentBindingHistory`, `contentBindingStatus`; `customContentArchive` | 4 | 2 of 4 (the binding and its status "pinned"); the archive null, the history empty |
| E2, E3 | shared maps, shared campaigns | none | 0 | 0 |

E2 carries no campaign: the Library's file is the saves alone (`filesWithoutSeeds({ saves })`).

## E6 TO E9 AND THE EXPORTS NOT REACHED

E6, THE FOUNDRY MODULE: 9 modules made by `generateFoundryModule` itself (the linked towns in Canon Dossier and
Campaign State, and in the `older` campaign), unpacked and searched (337 lines, each distinct one read). Beside X19 to
X21, the words are the town's own, as in E1; the README's "world" is the reader's Foundry world. It prints neither of
X3's and X4's lines, nor "substrate".

E7, THE SHARE CARD: its words are the SVG that `buildShareCardSvg` draws (the PNG is that SVG rasterized), made here
for the 3 towns: "SETTLEMENTFORGE", "A SETTLEMENT DOSSIER", the name, "{tier} · {terrain}", up to three of the town's
figures ("POPULATION", "RULE", "MAGIC" and the like) and "Forged with SettlementForge · settlementforge.com". No closed
thing. Its fallback "Living settlement" (`src/lib/shareImage.js:112`) is NOT REACHED: it stands only where a town has
neither tier nor terrain, and every town has a tier; its "living" is the word row 5's ruled default keeps
("Living tabletop-RPG settlements ..."). The PNG itself was not made (it needs a browser's canvas).

E8, THE SUMMARY TAB'S COPIED LINES, BY THE SOURCE ALONE: built inside the tab's click handler
(`src/components/new/SummaryTab.jsx:149-167`), so not made here (it needs a browser and a click). Its own words are
"Active Crisis:", "Power:", "Economy:", "Exports:", "none", "Food deficit", "Defense:", "Unknown", "Key NPCs:", "No
visible traits listed", "Plot Hooks:" and "years old"; the rest is the town's own fields (crises, factions, people,
hooks), which E1 and E2 printed and searched. No closed thing.

E9, THE IMPORT-RECOVERY FILE, BY THE SOURCE ALONE: `serializeImportReconciliationRecovery`
(`src/lib/importReconciliationRecovery.js:347-356`) writes the import's own session record as JSON; it prints no
sentence of its own, and what it stores is the person's own imported file. Reached only when a structured campaign
import cannot reconcile; not made here.

NOT REACHED WHILE THEIR DOORS ARE CLOSED, AND SO NOT READ FOR WORDS: C1 the realm map's picture and C2 the timelapse
(their controls stand only on the Realm page, `src/AppViews.jsx:177`); C3 the Chronicler's Letter (mounted only while
the Realm is open, `src/components/screen/DmScreen.jsx:93, 133-135`); C4 a custom content pack (the custom content
page, `src/components/CompendiumPanel.jsx:365-369`). NO CONTROL REACHES: N1 the town scene's portrait and model (no
module imports `src/lib/townScene/townSceneExport.js`); N2 the world export format (no module under `src` imports
`src/lib/worldExport.js`). Each is right the day its door opens or its control is built, and is a reading of its own
then.

## E4 AND E5, THE CAMPAIGN'S PDF AND THE WORLD BOOK: WHAT WAS SEARCHED AND SET ASIDE

The 8 campaign PDFs and 16 books, made at row 15, were searched (`tools/searchClosed.mjs`: 49 lines) and read whole
for the campaigns made today. Set aside: the links' kinds in the legend ("Cold War", "Vassal State": kinds a person
sets on the Library's card, open), the cover's and the index's own words, the towns' own prose in the digest and the
dossiers. The Player Book is the World Book less the hooks, the covert offices and the covert houses; it prints no
closed thing the DM's face does not. Neither file prints "Under development", "Available at launch", a share or the
Gallery.

## E2 AND E3: WHAT WAS SEARCHED AND SET ASIDE

E2's two files hold 5,254 and 5,318 stored sentences (every string with a space). The search found 440 lines; each
distinct one was read. Beside X10 and X11, all are the generated town's own words with ordinary uses of the closed
things' words ("A neighbour has accused them of moving a fence", "Great library", "by custom", "paid in advance",
"rumours", "Regional criminal pressure", a generated condition: "A criminal corridor is transmitting opportunism or
instability."), and one engine line, "Confidence is categorical and evidence-based: replay seed, world-law version,
trace, repairs, and authored exceptions." (the generation receipt), which names no closed thing. The Account page's own
sentences about the file (rows 2, 3, 18, 19) are the doors' lane's and ruled. A FINDING OF ANOTHER CLASS was sent to
the chair by message before 16:02 UTC; it is not a closed door's and is not written here.

## E1, THE SETTLEMENT'S PDF: WHAT WAS SEARCHED AND SET ASIDE

The search (`tools/searchClosed.mjs`) found 582 lines in the 21 dossiers. Each distinct line was read. Set aside, as
words of the town's own making that name no closed thing: a generated town's own sieges, wars, fronts and regions
("Food endurance: ... under siege ...", "The Siege · Disaster", "fronts for Thieves' Guild", "Everything in the
region is bought, sold or decided here.", "Strategic grain reserves ... for siege survival"); the threat bar "Invasion
& War" and the four dimensions ("Pressure from outside.", "Resource Pressure", the town's own state); ordinary words
("shared table", "a share in the Guard", "by custom", "Great library", "a letter found this year"). The Timeline's
"What has happened here since your campaign began." and "No events recorded yet." are a true report: the events it
lists are applied at the table, which is open. No dossier prints "Under development", "Available at launch", a share
or the Gallery.
