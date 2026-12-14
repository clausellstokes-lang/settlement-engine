# THE PRINTED DOSSIER AND THE EXPORTS, READ AS A PERSON READS THEM (PLAIN MEASURE 3, unit 2)

Tree read: `b595eb48f196` (the fifth join's tip, N-106 point 2 (d)), in a scratch worktree outside the repository.
Written 02:14 UTC on 2026-12-14. A MEASURE: nothing of the product or its tests changed; no sentence is proposed. The
census used is the joined tree's own (`census.mjs` run from that tree into scratch: 49,408 rows; this lane's
`census.tsv` is not moved).

## WHAT WAS MADE, AND HOW

- THE TWELVE: of the golden master's 525, two of each size (thorp to metropolis): per size the first riverside row of
  the grid's first culture (germanic; every one is named Schwarzwalde) and the first desert row of its fourth
  (Khanqala). Each BORN as the app births a town (`birthConfig`), as PLAIN MEASURE 2's measure births them.
- THIRTEEN FILES EACH, 156 in all, NONE FAILED, each made by the function the product's own button calls, the
  download caught:
  - THE PRINTED DOSSIER, `generateSettlementPDF` (the main-thread path, the on-disk fonts): in a draft the Draft Brief
    and the Canon Dossier; once canonized alone (phase `canon`, an empty log, no campaign) the Canon Dossier, the
    Timeline Packet and the Campaign State; and the dossier with no variant named, faith locked, a founder's cover.
  - THE FILE FOR A VIRTUAL TABLETOP, `generateFoundryModule`, in the same five variants and phases; its zip read whole
    (`module.json`, `scripts/init.js`'s shown strings, the journal pages, `README.md`).
  - THE PLAIN FILE, the library's bulk export (`filesWithoutSeeds` over one saved entry).
  - THE SHARE CARD, the image export's drawn words (`buildShareCardSvg`).
- READ: the PDFs by pdf.js (installed outside the repository; not a dependency of the product), one line per
  baseline, a wide gap a new cell, a paragraph wrapped by the page joined into one line. THE TOOL, one command:
  `EX_ROOT=<checkout> EX_PDFJS=<dir> EX_CENSUS=<census.json of that tree> EX_TREE=<sha> node
  docs/chair/2026-12-13/nineteenth/plain-surface/exports-read.mjs` (about four minutes). It writes
  `exports-read-counts.md` (every count, the twenty sorts by export, three examples each, the candidates) and
  `exports-read.tsv` (each sort's forty texts met most, by export).
- CLASSED by PLAIN MEASURE 2's rules (`town-words-sorts.mjs`, imported): a line equal to a census row of the app's
  own surfaces is the app's; every other line is the town's content, by sort. A line the same in ten or more of the
  twelve, or most of whose letters stand in an export's own source, was a CANDIDATE: 425 shapes, each searched in
  `src/` and READ BY HAND below.

## THE COUNTS

| export | pages (12 towns) | lines | the app's own | the town's content |
|---|---|---|---|---|
| PDF, Draft Brief (draft) | 403 | 13,691 | 1,952 | 11,735 |
| PDF, Canon Dossier (draft) | 403 | 13,691 | 1,952 | 11,735 |
| PDF, Canon Dossier (canon) | 415 | 13,763 | 1,976 | 11,783 |
| PDF, Timeline Packet (canon) | 36 | 333 | 150 | 183 |
| PDF, Campaign State (canon) | 185 | 5,410 | 930 | 4,480 |
| PDF, faith locked, founder's cover | 403 | 13,691 | 1,952 | 11,735 |
| Foundry, Draft Brief / Canon Dossier (draft or canon), each | | 4,248 | 747 | 3,501 |
| Foundry, Timeline Packet (canon) | | 300 | 156 | 144 |
| Foundry, Campaign State (canon) | | 1,600 | 394 | 1,206 |
| the plain file | | 23,716 string values | 1,462 | 22,254 |
| the share card | | 132 | 60 | 72 |

- IN A DRAFT THE DRAFT BRIEF AND THE CANON DOSSIER PRINT THE SAME TEXT, line for line, in all twelve (their
  differing chapters are canon-only). The faith-locked founder's PDF differs from them by one line in each town:
  "SETTLEMENT DOSSIER FOUNDER EDITION" for "SETTLEMENT DOSSIER". A canonized town adds the Timeline chapter (six
  lines each). The Foundry module's three dossier variants print the same journal.

## THE TWENTY SORTS, BY EXPORT (lines; towns of twelve)

| # | sort | PDF dossier (each of the four full variants) | PDF Timeline | PDF Campaign State | Foundry dossier | Foundry Timeline | Foundry Campaign | plain file | card |
|---|---|---|---|---|---|---|---|---|---|
| 1 | a label and a colon | 804 (12) | 26 | 124 | 1,138 (12) | 12 | 279 | 44 | 0 |
| 2 | an app label run on | 978 (12) | 48 | 287 | 73 | 0 | 36 | 433 | 13 |
| 3 | lower case at the head | 1,421 (12) | 0 | 783 | 387 | 24 | 37 | 9,743 | 0 |
| 4 | a middle dot | 1,342 (12) | 24 | 487 | 98 | 0 | 31 | 0 | 24 |
| 5 | a count in brackets | 0 | 0 | 0 | 0 | 0 | 0 | 12 | 0 |
| 6 | a unit cut short | 118 (12) | 0 | 12 | 0 | 0 | 0 | 0 | 0 |
| 7 | a bracketed cause | 176 (12) | 0 | 53 | 288 (12) | 12 | 108 | 376 | 0 |
| 8 | the app speaks to the reader | 77 (12) | 0 | 27 | 39 | 24 | 36 | 191 | 0 |
| 9 | a slash between words | 141 (12) | 6 | 27 | 59 | 12 | 26 | 206 | 0 |
| 10 | two labelled fields | 37 (9) | 0 | 0 | 18 | 0 | 18 | 0 | 0 |
| 11 | a line only a figure | 211 (12) | 12 | 48 | 53 | 0 | 0 | 0 | 12 |
| 12 | an arrow for a word | 0 | 0 | 0 | 12 | 12 | 12 | 0 | 0 |
| 13 | the DM or the players named | 14 (12) | 0 | 0 | 36 | 12 | 24 | 2 | 0 |
| 14 | a word doubled | 19 (8) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 15 | a control's glyph | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 16 | "+N more" | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 17 | a sentence about the screen | 12 (12) | 0 | 12 | 0 | 0 | 0 | 3 | 0 |
| 18 | a dash for a missing value | 0 | 0 | 0 | 20 (12) | 0 | 0 | 0 | 0 |
| 19 | an office as a membership | 12 (5) | 0 | 0 | 7 (5) | 0 | 0 | 1 | 0 |
| 20 | a large figure without its comma | 11 (4) | 0 | 4 | 2 | 0 | 2 | 37 | 0 |

Beyond the twenty, by rule: the PDF's capitals (720 lines a dossier) are its small-caps labels set as capitals, not
keys; its "scores out of a total" (439) are the threat bars ("Monster 100/100") and the page footer ("SettlementForge
3 / 40"). THREE EXAMPLES OF EACH, as printed, per export family, are in `exports-read-counts.md`. In short, the PDF
carries sorts 1 to 4, 6 to 11, 13, 14, 17, 19 and 20; the Foundry pages 1 to 4, 7 to 13, 18 to 20; the card 2, 4
and 11.

## THE HAND READING: WHAT EACH EXPORT SAYS OF ITSELF, AND WHAT THE CENSUS DOES NOT HOLD

Each row: the text as printed; where; the writer by file and line; HELD (a census row) or NOT HELD; and its class by
COMMON point 15. A ruled sort met again in an export is marked with its N-105 point 5 ruling; the plain-surface
builders' OLD-NEW files hold none of these export lines (PLAIN DOSSIER 1's part D, the exports, is not begun at
`b9e2d2e62`).

### THE PRINTED DOSSIER

| # | text, as printed | where | writer | census | class |
|---|---|---|---|---|---|
| E1 | "Each bar shows how ready the settlement is for that threat, as judged at the first survey. A longer bar is safer." | Defense & Security, 12 of 12 | `src/pdf/sections/DefenseSecurity.jsx:116` | NOT HELD (a template) | a sentence about the page and the machinery's judgment: sort 17, ruled BUILT for the tab (N-105 5 (a)); this is its PDF twin |
| E2 | "As judged at the first survey." | Overview, under SYSTEMS HEALTH, 12 of 12 | `src/copy/sectionHelp.js:31` (`SYSTEMS_HEALTH_VINTAGE`), printed `src/pdf/sections/Overview.jsx:159` | NOT HELD (built from a constant) | the machinery's judgment ("the first survey") |
| E3 | "Judged at the first survey; not re-run since." | Viability Assessment, 12 of 12 | `src/pdf/sections/ViabilityAssessment.jsx:82` | held | the machinery's judgment, twice ("survey", "re-run") |
| E4 | "The faith's god and the name of its house of worship are yours to set." | Identity and Daily Life, 12 of 12 | `src/domain/dossier/faithReading.js:368`, printed through `src/domain/display/stateProse/printProse.js:436` | NOT HELD as the app's (a mixed surface) | the app speaks to the reader: sort 8, ruled BUILT for the tab (N-105 5 (a)); this is its PDF twin |
| E5 | "This settlement is not yet linked to any neighbours, conflicts, or shared NPCs. Use the Settlements panel to build a network." | Relationships, 2 of 12 | `src/pdf/sections/Relationships.jsx:74` | held | an instruction, and a part of the screen named, inside a printed page |
| E6 | "Everyone named in the dossier, on one page; the number beside each name is how much power they hold, and the warmer its colour, the more. Full sheets in chapter 13." | NPC Quick Reference, 12 of 12 | `src/pdf/sections/NPCQuickRef.jsx:101` | held | a sentence about the page (a legend) |
| E7 | "What has happened here since your campaign began." | Timeline, canon only, 12 of 12 | `src/pdf/sections/Timeline.jsx:27` | held | the app speaks to the reader ("your") |
| E8 | "13y AGO", "Founding (-299y) Now", "0y after founding", "History & Founding 299y old" | History & Founding, 12 of 12 (118 lines a dossier) | `src/pdf/sections/HistoryFounding.jsx:202`, `:352`, `:392`, `:68` | NOT HELD (templates) | a unit cut short: sort 6, ruled BUILT ("13 years ago") for the tab; these are its PDF twins |
| E9 | "Needed 15128", "Produced 7834", "NEEDED 15128" | Overview's food bar and Economics & Trade, 4 of 12 (the city and the metropolis) | `src/pdf/sections/Overview.jsx:532`, `:539` and `src/pdf/sections/EconomicsTrade.jsx:477`, `:484` (`smart`, `src/pdf/lib/format.js:31`, prints a whole number bare) | the labels held | a large figure without its comma: sort 20, ruled BUILT in part (the export's population); these are its PDF twins |
| E10 | "NAME MEMBER OF · NOTES PWR"; "PWR 10" | NPC Quick Reference's head; Notable NPCs' pills | `src/pdf/sections/NPCQuickRef.jsx:125`, `:128`; `src/pdf/sections/NotableNPCs.jsx:188`, `:391` | NOT HELD | a LABEL cut to a code ("PWR") |
| E11 | "05 Services what players can buy"; "06 Institutions who runs what"; "02 Tonight quick prep"; "12 NPC Quick Reference index"; "13 Notable NPCs detailed sheets"; "01 Overview systems" | the contents page, 12 of 12 | `src/pdf/SettlementPDF.jsx:163` to `:175` (each chapter's `note`) | NOT HELD (title and note run into one line) | LABELs; "systems" names nothing a reader knows, and "players" is a one-word row (N-105 6 (f)) |
| E12 | "Commodities available · processed/refined in this settlement" | Resources & Production, 12 of 12 | `src/pdf/sections/ResourcesProduction.jsx:199` | NOT HELD | a LABEL with a slash: sort 9's shape in the app's own words |
| E13 | "NEED Religion & Civic"; "Essential Housing", "Essential Religious", "Essential Water" | Services, a chain's row, 12 of 12 | `src/pdf/sections/Services.jsx:276` (`NEED`); the need names from the record's `needLabel` | NOT HELD | LABELs; "Essential Religious" reads as a key turned to words |
| E14 | "SettlementForge 3 / 40" | every page's foot | `src/pdf/primitives/PageChrome.jsx:86` | held in part | a LABEL (the page's number) |
| E15 | "SETTLEMENTFORGE CAMPAIGN DATE 2026-12-14" | the cover, canon only | `src/pdf/sections/Cover.jsx:362`, `:365` | NOT HELD | a LABEL; the date printed as a code's date |
| E16 | "Those who keep order roughly match the criminals." | Overview, under ENFORCEMENT RATIO, 6 of 12 | `src/pdf/sections/Overview.jsx:585` | held (MACHINERY by the census's rule) | BY HAND: a STATE of the town, not the machinery: the census's mark is withdrawn |

### THE FILE FOR A VIRTUAL TABLETOP (the Foundry module)

| # | text, as printed | where | writer | census | class |
|---|---|---|---|---|---|
| F1 | "Secrets (GM only)" | a person's page, 12 of 12 | `src/foundry/journalPages.js:233` | NOT HELD | sorts 7 and 13; "GM" against the ruled "DM" (N-105 6 (f)) |
| F2 | "{long-dash}" alone in a cell (20 lines a module) | Resources & Production's table, 12 of 12 | `src/foundry/journalPages.js:421` | NOT HELD | sort 18 |
| F3 | "Population: 21400" | Overview, 2 of 12 (the metropolis) | `src/foundry/journalPages.js:116` (`kv`) | label held | sort 20, ruled BUILT (the export's population); not yet built at this tree |
| F4 | "SettlementForge: journal import failed - see console."; "SettlementForge \| journal import failed:" | Foundry's notice when the import fails | `src/foundry/moduleBuilder.js:76`, `:75` | NOT HELD | an ERROR whose remedy is the machinery's console; the second goes to the console only, not to a reader |
| F5 | "Import N journal entr(y/ies) from <title> into this world?"; "<title>: journal import complete." | Foundry's dialog and notice | `src/foundry/moduleBuilder.js:60` to `:61`, `:73` | NOT HELD | an ACTION's question and a STATE: they stand |
| F6 | README: "Install"; "Extract this zip into your Foundry `Data/modules/` directory (it contains the `<id>/` folder)."; "Enable the module in your world (Game Settings → Manage Modules)."; "As GM, confirm the one-time journal import prompt."; "Manual fallback (no module install)"; "Create a Journal Entry in your world, right-click it in the sidebar → Import Data, and select `data/<file>` from this archive."; "Re-exporting after the world changes"; "The loader skips the import while journals from this module exist in the world. To re-import a fresh export of the same settlement and variant, delete the previously imported journal entry (or its folder) first, then ..."; "Compatible with Foundry VTT v11 to v13. Content is plain journal pages ..." | the module's README, 12 of 12 | `src/foundry/moduleBuilder.js:81` to `:100` (`buildReadme`) | held in part | INSTRUCTION in a file of the export's own: neither of point 15's two homes. FOR THE CHAIR: a module's README is where a module's install steps live for the person installing it; "GM" against "DM" there too |
| F7 | "The <name> settlement dossier as Foundry journal entries, exported from SettlementForge." | `module.json`'s description, 12 of 12 | `src/foundry/moduleBuilder.js:149` | held | a LABEL (what the file is) |

### THE PLAIN FILE (the library's bulk export)

- Its keys (the file's form, a code's names) are not lines a person is told to read; its string values are. 43,739
  string values with a letter over the twelve files: 9,723 of them under `simulationTrace` and 1,522 under
  `generationCoherenceReceipt`, about a quarter of the file. THOSE TWO FIELDS ARE THE MACHINERY SPEAKING: a stage's
  name ("generatePopulation", "economyReconcilePass", "coherenceBattery"), its reasons ("Stressors feed into faction
  wants/fears and threat modeling."), its judgments ("Deterministic replay seed is recorded.", "Generated claims obey
  world law", "Generation confidence is supported by provenance"). The seed was taken out of this file by an earlier
  ruling (SEED-3, `src/lib/exportSeedStrip.js:307`); these fields stand in it.
- FOR THE CHAIR, not a word's matter: whether the plain file carries the record's trace and its receipt. Taking them
  out is a change to what a file holds, not a sentence.

### THE SHARE CARD

| # | text | writer | census | class |
|---|---|---|---|---|
| C1 | "A SETTLEMENT DOSSIER" | `src/lib/shareImage.js:149` | NOT HELD | a LABEL |
| C2 | "Forged with SettlementForge · settlementforge.com" | `src/lib/shareImage.js:152` | NOT HELD | the product's mark and address on a card a person shares. FOR THE CHAIR: a mark (it stands) or selling outside its home |

## WHAT THE CENSUS DOES NOT HOLD, IN ONE LIST

E1, E2, E4 (as the app's), E8, E10 to E13, E15; F1, F2, F4, F5 and the README's lines not held; C1, C2. Each found
in the source above with its file and line. All are the exports' own words; none is the town's.

## NOT REACHED, BY NAME

- THE AI-ENHANCED EXPORT (the narrative layer's dossier): it needs a narrative made by the server, which this seat
  does not call.
- A CANON SETTLEMENT IN A LIVE CAMPAIGN (the Faith and War chapter, a campaign's world in the Campaign State, a
  timeline with events): the Realm is a closed door; a settlement canonized alone was read instead.
- AN ANONYMOUS EXPORTER'S WATERMARK (`isAnonymous`): no path of the product passes it true at this tree (the one-off
  purchase's page passes false).
- THE PRINTED PICTURES: a chart's or a seal's drawn words that are not text in the PDF are not read by pdf.js.
- THE ACCOUNT'S OWN DATA FILE (`src/lib/accountData.js`): an account's whole export, not a settlement's; carried to
  unit 4's account pages.
