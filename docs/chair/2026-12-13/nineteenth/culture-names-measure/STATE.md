# CULTURE NAMES MEASURE 1: STATE

- **Seat:** CULTURE NAMES MEASURE 1, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  It changes no source and no test. It writes only under `docs/chair/2026-12-13/nineteenth/culture-names-measure/`.
- **Branch:** `lane/culture-names-measure-2026-12-13`, made at `5dc6b60bee462a0592afb2dd6589decaee9dc8a9` (the tip of
  `lane/asian-measure-2026-12-13`, read by name at 04:13 UTC on 2026-12-13, equal letter for letter to the seating
  message); absent on the remote at seating. Pushed only by `git push origin
  HEAD:refs/heads/lane/culture-names-measure-2026-12-13`, from the repository's own checkout. No pull request.
- **Read by name at seating (04:13 UTC):** the record `lane/chair-2026-11-08` at
  `0720e92ad0440f9889b382dfcdbdc05f58d8dbc1`; SOUTH ASIAN BUILD 2's lane at `3226c343ad57e4d98453b980cfdbf15c360ecf55`;
  the staple's lane at `aafac7e6ac67aa9fa16f80c1ffb759509a377646` (each read by `git show`, never merged).
- **Read first:** COMMON-NINETEENTH whole; `prompts/START-CULTURE-NAMES-MEASURE-1.txt` whole; N-1 point 3, N-6, N-8, and
  E-150; ASIAN MEASURE 1's report (its head, its rulings judged, its appendix) and STATE; SOUTH ASIAN MEASURE 1's U3; the
  label seam `src/domain/display/institutionDisplayName.js` whole; the leaf `churchLinesElsewhere.js` whole and its gate
  `churchWordCultures.js`; `resolveCulture.js` whole; the eleven profiles' lines; SOUTH ASIAN BUILD 2's STATE (its stop
  on the seam); the staple lane's STATE (its U5 and U6).
- **Written:** 04:30 UTC on 2026-12-13 (begun, with the table for the five).
- **Messages:** the first at 04:15 UTC (seated; one note that the thin twin stands at N-6 point 3 on the record, which the
  start file and N-8 cite as point 4).

## THE MEASURE'S SHAPE

| question | source | tool (in `tools/` beside this file) |
|---|---|---|
| (1) the inventory | the catalogue, the seam, the services table, the honorifics, the pool map | `cn-inventory.mjs <out.json>` |
| (2) the table | the proposals as data (`cn-proposals.mjs`) | `cn-table.mjs <out.tsv> <five or six or all>` writes `TABLE.tsv` |
| (3) collisions and order | the table | `cn-collisions.mjs <table.tsv>` (exit 1 on a collision) |
| (4) the reach, (5) the weight | the banked 720 births and fresh births | to come |

## PROGRESS

| step | state |
|---|---|
| (1) inventory | TAKEN 04:20 UTC: 282 names on 11 shelves over 180 families (Religious 24), the chair's count held; the seam's 18 rows, all catalogue keys; 41 names whose shown label differs from the key; 299 services keys (43 not catalogue names, none printed as a house's name); 185 face titles and the seat |
| (2) the table for the five | WRITTEN 04:29 UTC: `TABLE.tsv` holds the five, 282 houses and 185 faces each (2,335 rows); changed house cells: South Asian 24, East Asian 16, Arabic 18, Steppe 12, Mesoamerican 15 (each counting "Druid Circle", RULED at N-6 point 3) |
| (3) over the five | RUN 04:29 UTC: 0 same-town clashes, 0 equal to another key, label, services key or service name, 0 face clashes, exit 0 |
| (2) the six, a record with no culture, a blend | next |
| (4), (5), (6), the report | after |

## THE FIVE AT A GLANCE (the rows of `TABLE.tsv` whose cell is not TODAY; the report gives the reasons)

| house (stored) | South Asian | East Asian | Arabic | Steppe | Mesoamerican |
|---|---|---|---|---|---|
| Parish church; (2-5), (10-30), (50-100+); Access to | Temple(s); Access to a temple | Temple(s); Access to a temple | Prayer hall(s); Access to a prayer hall | today's | Temple(s); Access to a temple |
| Cathedral (10,000+ only); Great cathedral | today's (Great temple, Grand temple) | today's | Great prayer hall; Grand prayer hall | Great sanctuary; Grand sanctuary | today's |
| the burial rungs | Cremation ground (T to V), grounds (W), Great cremation grounds (C), Cremation and burial grounds (M) | the charnel house rung: Great burial grounds | the same | Burial mounds (V, W); Great burial grounds (C) | Great burial grounds (C) |
| Druid Circle | Grove Circle (ruled) | the same | the same | the same | the same |
| Alehouse; Ale house | Toddy shop | Wine shop | Date-wine house | Koumiss house | Pulque house |
| Coaching inn | Relay inn | Relay inn | Relay inn | Relay inn | today's (no counterpart) |
| Market square; Multiple market squares; Daily markets; District markets (5-10) | Bazaar(s); Daily bazaars; District bazaars (5-10) | Market ward(s) | today's | today's | Market plaza(s) |
| Aqueduct or water system | Tanks and water channels | today's | Water channels and cisterns | today's | today's |
| Free company hall | Mercenary hall | the same | the same | the same | the same |
| Opera house | Hall of music and dance | today's | Hall of music | today's | today's |
| Bardic college | College of music | College of music | College of music | today's | House of song |
| Gladiatorial school | Wrestling school | Martial school | School of arms | Wrestling school | Warriors' school |
| Colosseum/arena | Great arena | Great arena | Great arena | Great arena | Great ballcourt |

Faces in the five, with their houses: the lanista, the alewife, the coaching-inn keeper, the impresario, the college
master (Mesoamerican), the arena master (Mesoamerican); and by their own word: the doge ("the first citizen"), the
castellan (U3's mechanism; East Asian "the commandant", EA-4's register), the horse-coper; honorifics only: the
hospitaller, the musician, the healer, the hedge wizard, the lord's appointee, the steward, the mayor.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a NEW WORDING under the owner's veto.

## FINDINGS SENT BY MESSAGE ONLY

None.

## RESUME PLAN

From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH and the start file on the record (`git fetch
origin lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-8 that name this
seat. Scratch stands outside the repository. Then:
1. `node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-inventory.mjs <scratch>/inventory.json`;
2. the six, the record with no culture and the blend: rows in `cn-proposals.mjs` (`SIX_HOUSES`, `SIX_FACES`), then
   `cn-table.mjs docs/chair/2026-12-13/nineteenth/culture-names-measure/TABLE.tsv all` and `cn-collisions.mjs` over it;
3. (4) the reach: the seam's callers by file, each as HOLDS THE RECORD, CAN BE HANDED IT or CANNOT; the stored sentences
   that name a house over the banked births per culture; the lines that carry a house's old word; the look's twins; the
   PDF. (5) the weight: per culture and tier, in how many towns each renamed house stands (the banked 720 by
   `censusPlan('r2')`, fresh births where a culture's are few). (6) the builder's units. Then `REPORT.md` with its one
   table at its head, this file whole, the push, and the close message.
