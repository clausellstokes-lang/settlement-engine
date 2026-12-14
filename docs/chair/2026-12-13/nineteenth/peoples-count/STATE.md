# PEOPLES COUNT 1

A measure seat of the nineteenth chair (start file `docs/chair/2026-12-13/nineteenth/prompts/START-PEOPLES-COUNT-1.txt`
on the record `lane/chair-2026-11-08` at `c40f7b6116a8`, sha256 `29add11f...e07`, checked). Lane
`lane/peoples-count-2026-12-14`, made at `51b1991ab269faefeda0b3429f4af6849da5e4e3`. It changes no file of the product,
no test and no table of the product, and proposes no new name. Everything it writes is under this folder.

## THE UNITS

| unit | what | state | sha |
|---|---|---|---|
| 1 | the tables of a culture | DONE: `UNIT-1.md`, `UNIT-1-TABLES.tsv` | `a14357831` |
| 2 | the peoples, `UNIT-2.md`, `PEOPLES.tsv`, `PEOPLES-BY-CULTURE.tsv` | DONE: all eleven sorted whole (germanic `a14357831`; latin, celtic, arabic `9c87c2365`; norse, slavic, east_asian, mesoamerican `b4f17f1a4`; south_asian, steppe, greek and the report this push) | this push |
| 3 | the bar, measured | DONE: `UNIT-3.md`, `UNIT-3-ROSTERS.tsv`, `UNIT-3-COLLISIONS.tsv`; proposed 70 given names a sex, 60 family names or bynames where drawn from a list | `715757a6b` |
| 4 | each people against the bar | DONE: `UNIT-4.md`, `UNIT-4-COUNTS.tsv`: 3 stand, 10 short | `451f25e8a` |
| 5 | the pairings that jar | DONE: `UNIT-5.md`, `UNIT-5-PAIRINGS.tsv`: 1,001 of 1,320 towns | `ff97e5c08` |
| 6 | the size of one culture | DONE: `UNIT-6.md` | `95ae8d803` |
| 7 | the census of print sites | DONE: `UNIT-7.md` | `aeccabe16` |
| close | `FOR-THE-OWNER.md` | DONE | `ead966df5` |

## THE SCRIPTS (run from the repository root, after `npm ci`)

- `node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/unit1-tables.mjs > .../UNIT-1-TABLES.tsv`: unit 1's counts.
- `ROSTER_OUT=<file> node .../scripts/unit3-rosters.mjs 20`: unit 3's 1,320 towns (about 4 minutes); writes
  `UNIT-3-ROSTERS.tsv` and the rosters, with each town's own words, to `<file>` (outside the repository; units 4
  and 5 read it). `node .../scripts/unit3-collisions.mjs <file>` writes `UNIT-3-COLLISIONS.tsv`.
- `node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/build-peoples.mjs [culture ...]`: unit 2. Reads the
  product's tables and the sort files `sort/<culture>.mjs`, writes `PEOPLES.tsv` (one row an entry) and
  `PEOPLES-BY-CULTURE.tsv` (by culture, people and list). It throws on an override that matches no entry. The key to
  the sort files' short codes is at the head of the script.

## HOW UNIT 2 SORTS

A people is named at the scale a person at a game table would hear. Each list has a default people and grade, and the
entries the seat read as otherwise are named one by one. Grades are the seat's own knowledge unless a note names a
source; no web search was made for the Germanic-inspired. Columns: culture, file, key, index, entry, people, grade,
mark, and a short note (a ninth column added by the seat, empty where nothing is to say). The titles of
`namingData.js`, the offices of `cultureOfficeTitles.js` and the honorifics of `faceHonorifics.js` are sorted in the
same table; an office's index is the sex where the cell has two words.

## SIGNED BY THE SEAT (N-96)

- (b) The ninth column, `note`, beside the eight the start file names: cheaper than a second file, and nothing is
  taken out.
- (b) FAITH marks, in every culture by one rule, a deity's own name among the entries and an office of a faith, old
  or living; the old faiths (Norse, Celtic, Mesoamerican, the polis's) live only in revival or remnant, and the chair
  may narrow the mark to the living faiths.
- (b) The builder matches an override by the table's key (`@titles.smuggler`) as well as by the entry, so that the
  one entry judged a slur is written in no file of this seat.
- (b) Units 1 and 2 are reported to the chair in one message, since unit 1 is a table only.

- (b) Unit 5 reads the honorific as printed (`faceNameOf`), since no record holds a culture title; its first run read
  the record and found only names equal to a title, and was set aside. A thorp of two names takes the people of those
  two, named in `UNIT-5.md`.
- (b) Unit 7 counts the house's name by importer file of the seam on this tree, and cites the names' lane's own census
  for what the door does there; the honorific sites are this seat's own.

## THE CHAIR'S WORD OF 05:42 UTC (by message, written before the close reached it), BUILT

- THE BAR RULED AS PROPOSED; every short people listed with its shortfall (`UNIT-4.md`, its last part).
- THE NAME FORMS: one short part in `UNIT-3.md` (only the Germanic-inspired row is built, on its unjoined lane; no
  shortfall changes).
- UNIT 7: the office's print calls with whether each reads the culture; the house names' pairing table pointed to.
- THE OWNER'S FILE reshaped to its five parts, no table wider than four columns.

## FOUND, FOR THE CHAIR (lines of report; nothing built)

- The 27 titles of `namingData.js` and the whole of `cultureOfficeTitles.js` print nowhere today (unit 7).
- The plain office table `src/data/officeTitles.js` holds "Burgomaster", "Lord Burgomaster" and "Doge" by government,
  the same in every culture, against N-41 point 8 (b); not counted.
- A woman takes the men's patronymic family name in the Norse-inspired culture, and "-ov" in the Slavic-inspired
  (unit 3).
- One run overlapped a push's hook (unit 5's first run beside push 5): one heavy run at a time was not kept once.
- TWO SLIPS OF THE SEAT AT THE CLOSE, said plainly: `aeccabe16` and `ead966df5` were committed while push 6 stood in
  its hook (COMMON point 6), and push 6 carried them to the remote (its gates ran on that tree; both commits touch this
  folder alone). A push sent after it found the remote equal to the head; with no ref to push, the hook ran the whole
  check, which stopped on an implementation packet's missing symbol in `src/copy/en.js` (not this lane's); nothing
  moved.

## FOR THE OWNER'S SIGNING

Nothing. THE BAR (unit 3) is the chair's to rule.

## RESUME PLAN (a successor on another account starts here alone)

1. `git fetch origin lane/peoples-count-2026-12-14` and check out its tip; `npm ci`. Read COMMON, the start file and
   this file whole.
2. Units 1 to 6 are done (unit 4 by `node .../scripts/unit4-against-bar.mjs > UNIT-4-COUNTS.tsv`; unit 5 by
   `node .../scripts/unit5-pairings.mjs 20 > UNIT-5-PAIRINGS.tsv`, about 5 minutes). `node .../scripts/build-peoples.mjs` rebuilds both tsv files from the sort files;
   `node .../scripts/pivot-peoples.mjs` prints unit 2's last table.
3. All seven units and the close are done. A successor has only the chair's rulings on them to build, if any: read the
   chair's file on the record for entries newer than 05:40 UTC on 2026-12-14 that name PEOPLES COUNT 1.
