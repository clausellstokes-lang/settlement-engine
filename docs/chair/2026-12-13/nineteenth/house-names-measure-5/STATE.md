`7c979411d8ce4ba8792bd075447bbe48ecc19106` (`git rev-parse HEAD` at this seat's start)

# HOUSE NAMES MEASURE 5: STATE

- **Seat:** HOUSE NAMES MEASURE 5, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  The second pass of the houses' names for the Latin-, the Greek- and the Slavic-inspired cultures, in that order
  (N-18 point 4, N-19 point 11). It changes nothing under `src`, `tests`, `supabase` or `scripts`, and nothing in the
  first reader's folder. It writes only under `docs/chair/2026-12-13/nineteenth/house-names-measure-5/`.
- **Branch:** `lane/house-names-measure-5-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106`, the tip of
  `lane/culture-names-measure-2026-12-13` read by name at seating on 2026-12-13 (before this seat's first clock read,
  08:08 UTC), equal letter for letter (the same commit and tree, no change and no untracked file); absent on the remote
  at seating. Pushed only by `git push origin HEAD:refs/heads/lane/house-names-measure-5-2026-12-13`, from the
  repository's own checkout. No pull request.
- **Read by name at seating, for `git show` alone:** the record `lane/chair-2026-11-08` at
  `0d2bfc9ad1e6a30a9f52987d115fd9820c967ba4`; CULTURES MEASURE 3 at `e3495247151df86284dbe8c5741c7f4466deeb67`;
  CULTURES MEASURE 4 at `d7e966e3c561980d417ddf05090b84d5fdb88f25`; the cultures' lane at
  `eff5c5af3e024522475a0e520ac5d57cc2eb8263`. Each equal to the seating message.
- **Read first, whole:** COMMON-NINETEENTH; the start file (`prompts/START-HOUSE-NAMES-MEASURE-5.txt`, its sha256
  `1f2f6cc6...c623d356` equal to the seating message's); N-18; N-19; for the rulings they cite, N-8, N-11 point 5 and
  N-12 point 4; the first reader's STATE, its tools whole and its report's first two parts; CULTURES MEASURE 4's report
  through its Latin-inspired section; the three profiles; the honorific overlay and the office table for the three keys.

## METHOD

1. THE HOUSE AS THE GAME HAS IT: every family's rungs, faces, descriptions and services, read once from a compact dump
   of the catalogue (a scratch tool of this seat's own, outside the repository), with the first reader's inventory.
2. THE COUNTERPART, culture by culture and shelf by shelf, in the age the profile evokes, every source graded as the
   first reader graded its own (RECALLED, MAP, SEARCHED AND NOT FOUND); every source of this seat is RECALLED: no
   search was made and no page opened. No link in a pushed file. The counter-claim asked each time.
3. ONE CELL A HOUSE: NEW, RULED, SAME, NOWORD, NOCOUNTER, GAME, STAPLE (N-18 point 4 (f)); a face NEW, ELSEWHERE or
   FOLLOWS (it stands beside its house's cell).
4. THE TABLE BY TOOL, from the proposals as data; the collision tool over the whole table exits 0; the lines and the
   banked 720 by tool.

## THE TOOLS (in `tools/` beside this file; each from the repository root)

| tool | what | runs |
|---|---|---|
| `hn5-proposals.mjs` | the cells as data, by culture (`LATIN`, `GREEK`, `SLAVIC`); the faces; the old words and their twins | (data) |
| `hn5-table.mjs <out.tsv> <cultures>` | TABLE-2, the first reader's twelve columns; throws on a gap | none |
| `hn5-collisions.mjs <table.tsv>` | the first reader's collision tool, unchanged but its header; exit 1 on a clash | none |
| `hn5-lines.mjs <table.tsv> <culture> <detail.md>` | the old word in each renamed house's lines, with its twin | none |
| `hn5-scan.mjs <table.tsv> <out.json> r2` | the towns of the banked 720 where each new name stands | about 130 seconds |

## FIRST RUN OF THE FIRST READER'S TOOLS (08:08 to 08:11 UTC, at this base)

| tool | figure |
|---|---|
| `cn-inventory.mjs` | exit 0: 282 names, 180 families, 11 shelves; 185 face titles and the seat |
| `cn-table.mjs ... all` | exit 0: 6,071 rows; sha256 `a55fab25...` equal to the pushed `TABLE.tsv` |
| `cn-collisions.mjs TABLE.tsv` | exit 0: no clash in any of the 13 columns |
| `cn-lines.mjs TABLE.tsv` | exit 0: 39 renamed houses, 535 lines, 99 with the old word, 11 already twinned |
| `cn-scan.mjs TABLE.tsv ... r2` | exit 0 (133 seconds): 720 births; a renamed house in Latin 58 of 63 towns, Greek 67 of 67, Slavic 7 of 64 |

## PROGRESS: ALL THREE CULTURES CLOSED

| culture | state |
|---|---|
| Latin-inspired | CLOSED 08:30 UTC, push 2 `ec6dfadd1aea`; at push 3, N-20 point 11 (f)'s brothel rows: NEW 21, RULED 18 (15 renames: the three this seat judged wrong, Colosseum, Workhouse, Rookery, now "Amphitheatre", "Labour house", "Message loft" by N-22 point 3 (b), built at push 5), SAME 168, NOWORD 26, NOCOUNTER 10, GAME 35, STAPLE 4; faces NEW 11; a new name in 27 of 63 banked towns |
| Greek-inspired | CLOSED 08:46 UTC, push 3 `d4e7b2257916`: NEW 13, RULED 18 (16 renames: Workhouse and Rookery now "Labour house" and "Message loft" by N-23 point 3 (b), built at push 6; "Hippodrome" ruled to wait on its lines, so the table keeps "Great arena"), SAME 187, NOWORD 14, NOCOUNTER 11, GAME 35, STAPLE 4; faces NEW 11; 34 of 67 |
| Slavic-inspired | CLOSED 08:59 UTC, push 4: NEW 13, RULED 18 (3 renames; three judged wrong: Bardic college, Workhouse, Rookery; the church's five rungs carry a PROPOSAL FOR THE OWNER, "Church"), SAME 190, NOWORD 16, NOCOUNTER 6, GAME 35, STAPLE 4; faces NEW 5; 23 of 64 |

TABLE-2 holds all three: 1,401 rows (1,402 lines), sha256 `7c0599ba...` at push 6; `hn5-collisions.mjs` over it exit 0.

A CORRECTION OF THIS SEAT'S OWN, said aloud: TABLE-2 as pushed at pushes 2 and 3 put RULED in the cell column beside a
ruled cell that keeps today's name. The Slavic-inspired's five church rungs, so marked, made the collision tool exit 1
(their unchanged label "Houses of worship" read as a new name equal to its sibling rungs'). The first reader's table puts
TODAY in the cell column wherever today's name prints; `hn5-table.mjs` does so from push 4, and only that column of the
25 ruled-as-today rows moved (Latin 6, Greek 4, Slavic 15). The report's collision counts are those of push 4.

## THE RECORD READ BEFORE EACH PUSH

- Before push 2 (08:30 UTC): the record at `0d2bfc9ad1e6`, unmoved since seating; no entry newer than N-19.
- Before push 3 (08:46 UTC): the record at `887a769c25ab` with N-20 (written 08:36 UTC). Its point 11 (f) binds this
  seat: the four names of a later age are tabled for the six; met for every culture (the report's N-20 section).
- Before push 4 (08:59 UTC): the record at `25d454bdc737` with N-21 (written 08:46 UTC). Its point 6 names this seat's
  Latin push as read by message and NOT YET RULED; nothing in it binds this seat further.
- Before push 5, the close (09:05 UTC): the record at `bfb9a7f4d891` with N-22 (written 08:59 UTC). Its point 3 RULES the
  Latin-inspired table: accepted as tabled, and three earlier cells amended to this seat's judgement; built into TABLE-2
  (the three cells, their two faces). Its point 4 holds the Slavic church's words behind the Germanic decision. Its point
  9 (b) reads the Greek-inspired table by message, not yet ruled. The report's last section judges them.
- Before push 6 (09:12 UTC): the record at `3d6693f6de90` with N-23 (written 09:06 UTC). Its point 3 RULES the
  Greek-inspired table: accepted as tabled; "Labour house" and "Message loft" built into TABLE-2 with their faces;
  "Hippodrome" waits on its lines, and the report proposes their twins.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a wording under the owner's veto; the
Slavic-inspired "Church" rows are his alone to take (the report, the Slavic section).

## FINDINGS SENT BY MESSAGE ONLY

None.

## NOT READ, AND OPTIONAL FOLLOW-UPS (not built)

- CULTURES MEASURE 6's Greek-inspired units (M4-11 to M4-17, `9ce496b20`), pushed after this seat closed the Greek
  table: not read; a successor reads them against the Greek rows (above all what a holder of a renamed house still
  prints).
- The stored sentences that name a renamed house are counted by path (the scan); their lines are not read one by one.
- The honorific rows each culture's table names are the cultures' lane's (N-12 point 5 (e)); not written here.
- FOUND AT THE LINE AND NOT TABLED (09:17 UTC), on the chair's message of about 08:22 UTC ("look for other names of
  that kind"): four more stored names hold a later age's phrase in every culture, as N-20 point 11 (f)'s four do:
  "Human trafficking network", "Front businesses" and "Contract killer" (phrases of the twentieth century) and
  "Sewage system" (the nineteenth's; "Sewers" is of no later age). Each is SAME in TABLE-2 today. A successor tables a
  name for each in the three cultures if the chair rules them of that kind. "Small prison/stocks" and "Democratic
  assembly" were weighed: the stocks were all three worlds' own; the assembly is NEW where "democratic" is not that
  world's word.
- No web search was made: every source is RECALLED. A counter-claim pass by search (as N-18 point 5 (j) orders for the
  name forms) would raise the grades.

## RESUME PLAN

The brief is done: the three cultures are closed and pushed. A successor, from the repository root on this branch,
`npm ci`; reads COMMON-NINETEENTH, the start file, N-18 and N-19 on the record (`git fetch origin
lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`) and every entry newer than N-21 that names this seat; then
takes the chair's rulings of the three tables, cell by cell, into `tools/hn5-proposals.mjs`, runs `hn5-table.mjs
TABLE-2.tsv latin,greek,slavic`, `hn5-collisions.mjs` over it (exit 0), `hn5-lines.mjs` for each culture and
`hn5-scan.mjs` once, and writes the report's sections again where a ruling moves a cell.
