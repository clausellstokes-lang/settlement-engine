# PEOPLES COUNT 1

A measure seat of the nineteenth chair (start file `docs/chair/2026-12-13/nineteenth/prompts/START-PEOPLES-COUNT-1.txt`
on the record `lane/chair-2026-11-08` at `c40f7b6116a8`, sha256 `29add11f...e07`, checked). Lane
`lane/peoples-count-2026-12-14`, made at `51b1991ab269faefeda0b3429f4af6849da5e4e3`. It changes no file of the product,
no test and no table of the product, and proposes no new name. Everything it writes is under this folder.

## THE UNITS

| unit | what | state | sha |
|---|---|---|---|
| 1 | the tables of a culture | DONE: `UNIT-1.md`, `UNIT-1-TABLES.tsv` | `a14357831` |
| 2 | the peoples, `PEOPLES.tsv` and `PEOPLES-BY-CULTURE.tsv` | IN HAND: sorted whole: germanic (`a14357831`), latin, celtic, arabic (`9c87c2365`), norse, slavic, east_asian, mesoamerican. Not begun: south_asian, steppe, greek | this push |
| 3 | the bar, measured | NOT BEGUN | |
| 4 | each people against the bar | NOT BEGUN | |
| 5 | the pairings that jar | NOT BEGUN | |
| 6 | the size of one culture | NOT BEGUN (one finding already noted in `UNIT-1.md`: a town left to the seed draws its culture by `rng.pick(CULTURES)`, `src/generators/steps/resolveConfig.js:166`) | |
| 7 | the census of print sites | NOT BEGUN | |

## THE SCRIPTS (run from the repository root, after `npm ci`)

- `node docs/chair/2026-12-13/nineteenth/peoples-count/scripts/unit1-tables.mjs > .../UNIT-1-TABLES.tsv`: unit 1's counts.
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
- (b) A deity's own name among the personal names is marked FAITH in every culture, by one rule; the faiths of the
  Norse- and the Mesoamerican-inspired are living only in revival or remnant, and the chair may narrow the mark.

## FOR THE OWNER'S SIGNING

Nothing.

## RESUME PLAN (a successor on another account starts here alone)

1. `git fetch origin lane/peoples-count-2026-12-14` and check out its tip; `npm ci`. Read COMMON, the start file and
   this file whole.
2. Unit 2: write `sort/<culture>.mjs` for each culture not yet sorted (the table above), in the order of the start
   file, by the form of `sort/germanic.mjs`; run the builder for that culture; commit and push after each culture.
3. Then units 3 to 7 in order, each with its message to the chair.
