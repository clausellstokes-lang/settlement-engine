# INCOME SHARES 1: STATE

Seat: INCOME SHARES 1, a builder of the twenty-fourth chair (session_01ACmDYWor3EuP2bx3xG75fL). Lane
`lane/income-shares-2026-12-20`, made at `0b8f7b1d46105d06aeef1d012c28db5373818a4e` (POWER LAW 1's unit 1: the town
editor's tip plus the place leaf and the state leaf). Start file
`docs/chair/2026-12-19/twenty-fourth/prompts/START-INCOME-SHARES-1.txt` on the record at
`513fd8e5b41fb8f76cd50849924638035985af2c` (sha256 `b94d9227...3dcd`, matched at seating, 15:00 UTC on 2026-12-20).

## WHERE IT STANDS

UNIT 1, THE MEASURE M-INC: MEASURED; the message went to the chair (16:00 UTC on 2026-12-20, about). WAITING FOR THE
CHAIR'S RULING. NOTHING UNDER `src/` IS CHANGED, and nothing is until the chair rules.

The tables: `tables/M-INC-TABLES.md` ((b) to (h)), `tables/M-INC-READERS.md` ((a)), `tables/M-INC-THREE-TOWNS.md`
((g), the three towns for the owner). The golden master's count ((i)): `scripts/golden-count.mjs`.

- `scripts/corpus.mjs`: the corpus (seeds `c24-<size>-<n>`, the size alone, 300 a size; then the first 50 seeds of
  each size with a siege, a plague, an occupation and an isolated route forced). POWER LAW 1's corpus tool was not
  pushed; this is the seat's own smallest script, as point 5 (2) of the seating message allows. Rows go outside the tree.
- `scripts/reckoner.mjs`: THE PROTOTYPE RECKONER (R1 to R9), one pure function and one frozen settings table
  (`INCOME_SHARE_SETTINGS`), not under `src/`, not wired. It reads the place leaf's and the state leaf's answers where it
  can; two private readings it needs are not exported by their files and are spelt in the prototype ALONE (see FOR THE
  CHAIR).
- `scripts/measure.mjs`: the measure's tables (b) to (h) from the corpus, written as text to `tables/`.
- `scripts/three-towns.mjs`: the three towns for the owner; `scripts/golden-count.mjs`: the golden rows that would move.

M-INC (f) and (j): measured, by message.

## RESUME PLAN (for a successor on another account, from nothing)

1. `git fetch origin lane/income-shares-2026-12-20 && git checkout lane/income-shares-2026-12-20`; `npm ci`.
2. Make the corpus, outside the tree (about 8 minutes):
   `node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/corpus.mjs /tmp/inc/corpus.jsonl 300 50`
   (3,000 towns; the file is written when the loop ends).
3. The tables: `node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/measure.mjs /tmp/inc/corpus.jsonl
   docs/chair/2026-12-19/twenty-fourth/income-shares/tables/M-INC-TABLES.md [settings.json]` (a settings file
   overrides `INCOME_SHARE_SETTINGS`, for tuning).
4. The readers' census of (a) stands in `tables/M-INC-READERS.md`.
5. If the measure's message has gone to the chair, wait for its ruling (read the chair's file, AA entries newer than
   15:00 UTC on 2026-12-20 that name this seat). Then unit 2 (the leaf under `src/generators/economy/`), unit 3 (the
   wiring), unit 4 (Edit mode), unit 5 (the three towns' pictures), unit 6 only after the owner signs. See the start file.

## FOR THE CHAIR (asked in the measure's message)

- Two readings the build must import, not re-spell: `leadOf` (`src/domain/townEdit/townWeight.js`, private) and the
  place leaf's test of who stands openly (`countsOpenly` in `src/domain/factions/rulerPlace.js`, private, POWER LAW
  1's file). Each would need an export by its own file's owner.

## CHOICES MADE, FOR STRIKING

- (none built; the prototype's settings are proposals in the measure, `INCOME_SHARE_SETTINGS` in `scripts/reckoner.mjs`)
- The ceiling holds back only what the rule adds (a line never passes the larger of the ceiling and its own
  full-strength share): the plain reading made a cliff at "nearly the only one" (a village's harvest at 80 against 79).
- The lean is bounded in points of share before the sharer; the sharer's own remainder rule (unchanged) can add a
  point or two to the printed share.

## CHOICES NOT BUILT (for the owner)

- (none yet)

## SIGNED BY THE SEAT (N-96)

- (none)

## FOR THE OWNER'S SIGNING

- The golden master: 357 of its 525 rows would move (none changes its largest line). Every other stored pin that holds
  an income figure is counted when unit 3 runs.

## NOT BUILT BY THIS SEAT

No page prints anything new and no word of a page changes; no stored town is reckoned again; the living world's
writers and the flags stamped at a town's making are not cured; a town's prosperity and output are not this seat's
subject: it moves how a hundred is shared.
