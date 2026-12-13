7c979411d8ce4ba8792bd075447bbe48ecc19106

# HOUSE NAMES MEASURE 3: STATE

- **Seat:** HOUSE NAMES MEASURE 3, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  It changes no source and no test and builds nothing. It writes only under
  `docs/chair/2026-12-13/nineteenth/house-names-measure-3/`.
- **Branch:** `lane/house-names-measure-3-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106` (the tip of
  `lane/culture-names-measure-2026-12-13`, read by name at seating, equal letter for letter; the branch absent on the
  remote at seating). Pushed only by `git push origin HEAD:refs/heads/lane/house-names-measure-3-2026-12-13`, from the
  repository's own checkout. No pull request, ever.
- **Read by name at seating (07:33 UTC):** the record `lane/chair-2026-11-08` at `612f25bc5ebe`; the cultures' lane
  `lane/south-asian-build-2026-12-13` at `eff5c5af3e02` (the names' seam, `src/data/houseNamesByCulture.js`, read by
  `git show`); CULTURES MEASURE 2's lane at `557ffc64f225` for its office findings (read by `git show`, never merged).
- **Read first:** COMMON-NINETEENTH whole; the start file whole (its sha256 matched); N-18 whole; N-8, N-11 point 5,
  N-12 points 4 and 5; U3 of the eighteenth chair's `START-SOUTH-ASIAN-BUILD-1.txt`; the first reader's STATE, REPORT
  and tools; the three profiles; the honorific overlay and the office table for the three cultures.
- **The record read again:** 07:57 UTC (still `612f25bc5ebe`); 08:12 UTC at `0d2bfc9ad1e6`, N-19: it records this seat's
  seating and first message (point 1) and orders that each house reader's table is ruled as its culture closes, shown
  to the owner, then given to NAMES BUILD 1 as data (point 16). Nothing in it changes this pass.
- **Pushes:** 1 `9cc760a4bba0` at 08:04 UTC (the Arabic-inspired; the hook exited 0; the branch made on the remote).
  2: the Mesoamerican-inspired (this commit).
- **Messages:** 07:36 UTC, the first (seated, asking nothing); 08:05 UTC, the Arabic-inspired closed and pushed.

## METHOD

For each culture, every one of the 282 houses and the 185 faces, shelf by shelf: what the house is in the game (its
catalogue row and lines, read by `detail` and `hn3-lines` dumps in scratch), what that world had for it, and the word to
print by the start file's bar; one of seven verdicts per cell, held as data in `tools/hn3-proposals.mjs` and written by
`tools/hn3-table.mjs` into `TABLE-2.tsv` (it refuses a cell without a verdict). Sources graded MAP (a search's summary),
RECALLED (author, title, year) or SEARCHED AND NOT FOUND; no page opened, no link written. The first reader's
`cn-collisions.mjs` runs over the whole table and must exit 0; `tools/hn3-lines.mjs` names every line of a renamed house
that carries a word the new name leaves, with its twin, and every such line is read by hand; `tools/hn3-scan.mjs`
counts where each new name stands over the banked 720. A culture closed is checked byte-equal in the table after the next
culture is added (the sha256 of its rows).

## PROGRESS

| culture | state |
|---|---|
| Arabic-inspired | DONE, pushed `9cc760a4bba0`: 467 rows; 18 NEW, 29 RULED (2 judged wrong), 5 NEW faces; collisions exit 0; lines 53 of 207 twinned; a new name in 33 of 60 banked towns |
| Mesoamerican-inspired | DONE: 467 rows (934 in all; the Arabic rows' sha256 equal to push 1's); 25 NEW (one NOT PRINTABLE YET, the canoe yard), 29 RULED (all right; the rookery without a counterpart), 8 NEW faces, one ruled face judged wrong (the doge); collisions exit 0; lines 93 of 326 twinned; a new name in 33 of 55 |
| Steppe-inspired | NOT BEGUN |

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto.

## FOR THE CULTURES' LANE

Honorifics the proposals need (N-12 point 5 (e) and (f) are that lane's). Arabic-inspired: the monarch "Sultan" (with
"Sultana", as the office table pairs them); the first councillor "Head of the Notables"; the magistrate "Judge"; the
chief magistrate "Chief Judge". Mesoamerican-inspired: the reeve "Tribute Collector"; the magistrate "Judge"; the chief
magistrate "Chief Judge"; the abbot and the senior abbot "Head Priest"; the cobbler "Sandal-Maker"; the barge master
"Canoe Master".

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The towns where the judged-wrong "Bazaar" would stand (the scan counts NEW cells only).
- The four catalogue names of a later age in all eleven cultures (REPORT, findings for the chair): their readers'.
- The Underground city's service row named "Black market bazaar" (Mesoamerican-inspired): a twin of that row, if the
  chair rules the Great black market.

## RESUME PLAN

A successor starts alone from this file. From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH, the
start file `prompts/START-HOUSE-NAMES-MEASURE-3.txt`, N-18 and N-19 on the record (`git fetch origin
lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-19 that name this
seat or its cultures. Scratch stands outside the repository. Then:
1. `node docs/chair/2026-12-13/nineteenth/house-names-measure-3/tools/hn3-table.mjs docs/chair/2026-12-13/nineteenth/house-names-measure-3/TABLE-2.tsv arabic mesoamerican`
   (934 rows, exit 0) and the first reader's `cn-collisions.mjs` over it (exit 0).
2. The Steppe-inspired culture: add its block (`const STEPPE = {...}`) to `tools/hn3-proposals.mjs` and register it in
   `HOUSES`, with its `FACES` and `LINE_TWINS` entries; every one of the 282 houses with a verdict (the table tool lists
   what is missing); run the table for all three, the collisions, `hn3-lines.mjs --all` (read every line of each renamed
   house), `hn3-scan.mjs ... r2`; check the two closed cultures' rows byte-equal; write its REPORT section and owner's
   sheet, this STATE; push; one line to the chair. Its ruled cells: N-11 point 5's table (Steppe column) and N-12 point
   4 (d) (the Opera house "Hall of music", the Bardic college "College of music", the Vintner without a counterpart,
   the Workhouse "Labour house", the Rookery "Message loft"); its office cells, parked, are due.
3. The close: fetch the record, read entries newer than the last read, write this file whole, push, and send
   `HOUSE NAMES MEASURE 3 READ <sha>`.
