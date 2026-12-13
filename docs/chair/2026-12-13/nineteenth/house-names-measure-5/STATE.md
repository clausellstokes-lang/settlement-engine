`7c979411d8ce4ba8792bd075447bbe48ecc19106` (`git rev-parse HEAD` at this seat's start)

# HOUSE NAMES MEASURE 5: STATE

- **Seat:** HOUSE NAMES MEASURE 5, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  The second pass of the houses' names for the Latin-, the Greek- and the Slavic-inspired cultures, in that order
  (N-18 point 4, N-19 point 11). It changes nothing under `src`, `tests`, `supabase` or `scripts`, and nothing in the
  first reader's folder. It writes only under `docs/chair/2026-12-13/nineteenth/house-names-measure-5/`.
- **Branch:** `lane/house-names-measure-5-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106`, the tip of
  `lane/culture-names-measure-2026-12-13` read by name at seating on 2026-12-13 (before this seat's first clock read,
  08:08 UTC), equal letter for letter (the same
  commit and tree, no change and no untracked file); absent on the remote at seating. Pushed only by `git push origin
  HEAD:refs/heads/lane/house-names-measure-5-2026-12-13`, from the repository's own checkout. No pull request.
- **Read by name at seating, for `git show` alone:** the record `lane/chair-2026-11-08` at
  `0d2bfc9ad1e6a30a9f52987d115fd9820c967ba4`; CULTURES MEASURE 3 at `e3495247151df86284dbe8c5741c7f4466deeb67`;
  CULTURES MEASURE 4 at `d7e966e3c561980d417ddf05090b84d5fdb88f25`; the cultures' lane at
  `eff5c5af3e024522475a0e520ac5d57cc2eb8263`. Each equal to the seating message.
- **Read first, whole:** COMMON-NINETEENTH; the start file (`prompts/START-HOUSE-NAMES-MEASURE-5.txt`, its sha256
  `1f2f6cc6...c623d356` equal to the seating message's); N-18; N-19; and for the rulings they cite, N-8, N-11 point 5 and
  N-12 point 4. The first reader's STATE, its tools whole, and its report's first two parts.

## METHOD

1. THE HOUSE AS THE GAME HAS IT: the first reader's inventory, and a compact dump of every family's rungs, faces,
   descriptions and services (a scratch tool of this seat's own, outside the repository).
2. THE COUNTERPART, culture by culture and shelf by shelf, from nothing, every source graded as the first reader graded
   its own: a search's summary is a MAP; a work known is RECALLED, by author, title and year; SEARCHED AND NOT FOUND is
   a finding. No link in a pushed file. The counter-claim asked each time (its age; one people's word in a blend; a
   living faith's own term; mockery).
3. THE VERDICT, one rule a cell: NEW, RULED, SAME, NOWORD, NOCOUNTER, GAME, STAPLE (N-18 point 4 (f)).
4. THE TABLE BY TOOL: the first reader's tools copied into `tools/` beside this file under names of this seat's own
   (`hn5-*.mjs`) and changed there; the proposals held as data; `TABLE-2.tsv` in the first reader's twelve columns; the
   collision tool over it exits 0; the line tool widened to the new rows; the scan over the banked 720.
5. ONE CULTURE AT A TIME, closed whole (table, report section, owner's sheet) and pushed before the next is begun.

## FIRST RUN OF THE FIRST READER'S TOOLS (08:08 to 08:11 UTC, at this base)

| tool | figure |
|---|---|
| `cn-inventory.mjs` | exit 0: 282 names, 180 families, 11 shelves (Economy 80, Crafts 55, Religious 24, Infrastructure 22, Criminal 22, Government 20, Defense 19, Entertainment 16, Magic 11, Adventuring 6, Exotic 7); 185 face titles and the seat |
| `cn-table.mjs ... all` | exit 0: 6,071 rows; sha256 `a55fab25...` equal to the pushed `TABLE.tsv` |
| `cn-collisions.mjs TABLE.tsv` | exit 0: no clash in any of the 13 columns |
| `cn-lines.mjs TABLE.tsv` | exit 0: 39 renamed houses, 535 lines, 99 with the old word, 11 already twinned |
| `cn-scan.mjs TABLE.tsv ... r2` | exit 0 (133 seconds): 720 births; a renamed house in Latin 58 of 63 towns, Greek 67 of 67, Slavic 7 of 64 |

## PROGRESS

| culture | state |
|---|---|
| Latin-inspired | CLOSED 08:30 UTC, pushed `ec6dfadd1aea`; at push 3 (N-20 point 11 (f)) two more NEW cells, the brothel rows: NEW 21, RULED 18 (three judged wrong or partly wrong beside the ruling: the Colosseum, the Workhouse, the Rookery), SAME 168, NOWORD 26, NOCOUNTER 10, GAME 35, STAPLE 4; faces NEW 9; collisions exit 0; a NEW name in 27 of 63 banked towns |
| Greek-inspired | CLOSED 08:46 UTC: NEW 13, RULED 18 (three judged wrong or partly wrong: the Great arena, the Workhouse, the Rookery), SAME 187, NOWORD 14, NOCOUNTER 11, GAME 35, STAPLE 4; faces NEW 9; collisions exit 0; a NEW name in 34 of 67 banked towns. TABLE-2 now holds both (935 lines, sha256 `b3181ab2...`) |
| Slavic-inspired | not begun |

## THE TOOLS (in `tools/` beside this file; each from the repository root)

| tool | what | runs |
|---|---|---|
| `hn5-proposals.mjs` | the cells as data, by culture; the faces; the old words and their twins | (data) |
| `hn5-table.mjs <out.tsv> <cultures>` | TABLE-2, the first reader's twelve columns; throws on a gap | none |
| `hn5-collisions.mjs <table.tsv>` | the first reader's collision tool, unchanged but its header; exit 1 on a clash | none |
| `hn5-lines.mjs <table.tsv> <culture> <detail.md>` | the old word in each renamed house's lines, with its twin | none |
| `hn5-scan.mjs <table.tsv> <out.json> r2` | the towns of the banked 720 where each new name stands | about 130 seconds |

## THE RECORD READ BEFORE EACH PUSH

- Before push 2 (08:30 UTC): the record at `0d2bfc9ad1e6`, unmoved since seating; no entry newer than N-19.
- Before push 3 (08:46 UTC): the record at `887a769c25ab` with N-20 (written 08:36 UTC). Its point 11 (f) binds this seat: the four names of a later age are tabled for the six; met for both cultures (the report's last section). Its point 1 records this seat's seating; its point 15 this seat's base.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a wording under the owner's veto.

## RESUME PLAN

From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH, the start file, N-18 and N-19 on the record
(`git fetch origin lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-19
that name this seat. Then take the cultures not closed in PROGRESS, in order, each as METHOD says:
1. Add the culture's cells to `tools/hn5-proposals.mjs` (an export `GREEK` or `SLAVIC`, every one of the 282 names; its
   faces under `FACES`; its old words under `LINE_WORDS`), read against its profile in `src/data/cultureProfiles.js`
   and the cultures' readers' sections of it (CULTURES MEASURE 4's lane, `d7e966e3c561`, for `git show` alone).
2. `node tools/hn5-table.mjs TABLE-2.tsv latin,<the closed cultures>,<this one>`; `hn5-collisions.mjs` over it (exit 0);
   `hn5-lines.mjs TABLE-2.tsv <culture> LINES-<culture>.md`; `hn5-scan.mjs` over it to a scratch json (about 130 s).
3. The report's section and the owner's sheet for the culture, as the Latin-inspired's; this file; commit by explicit
   paths; push by the refspec; one line to the chair with the NEW cells by shelf.
