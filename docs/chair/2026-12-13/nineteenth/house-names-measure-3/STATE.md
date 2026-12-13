7c979411d8ce4ba8792bd075447bbe48ecc19106

# HOUSE NAMES MEASURE 3: STATE (the close)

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
- **The record read again:** 07:57 UTC (`612f25bc5ebe`); 08:12 UTC at `0d2bfc9ad1e6`, N-19 (it records this seat's
  seating and first message, point 1, and orders each house reader's table ruled as its culture closes, shown to the
  owner, then given to NAMES BUILD 1 as data, point 16; nothing in it changes this pass); 08:21 UTC, still
  `0d2bfc9ad1e6`, nothing newer.
- **Pushes:** 1 `9cc760a4bba0` at 08:04 UTC (the Arabic-inspired; the hook exited 0; the branch made on the remote).
  2 `a8e8bb8779d5` at 08:16 UTC (the Mesoamerican-inspired; the hook exited 0). 3: the Steppe-inspired and this close.
- **Messages:** 07:36 UTC, the first (seated, asking nothing); 08:05 UTC, the Arabic-inspired pushed; 08:16 UTC, the
  Mesoamerican-inspired pushed; the close after push 3.
- **A correction of my own, said aloud:** the table tool first wrote a ruled cell "as today" with the cell RULED, where
  the first reader's convention writes TODAY; the collision tool stopped on it at the third culture (the Steppe-inspired
  house of worship's rungs against their siblings' shared label). Fixed in the tool: in the two cultures pushed before,
  45 rows' cell column moved from RULED to TODAY; no verdict, name or reason moved, and the collisions exit 0.

## METHOD

For each culture, every one of the 282 houses and the 185 faces, shelf by shelf: what the house is in the game (its
catalogue row and lines, read by `detail` and `hn3-lines` dumps in scratch), what that world had for it, and the word to
print by the start file's bar; one of seven verdicts per cell, held as data in `tools/hn3-proposals.mjs` and written by
`tools/hn3-table.mjs` into `TABLE-2.tsv` (it refuses a cell without a verdict). Sources graded MAP (a search's summary),
RECALLED (author, title, year) or SEARCHED AND NOT FOUND; no page opened, no link written. The first reader's
`cn-collisions.mjs` runs over the whole table and must exit 0; `tools/hn3-lines.mjs` names every line of a renamed house
that carries a word the new name leaves, with its twin, and every line of every renamed house is read by hand;
`tools/hn3-scan.mjs` counts where each new name stands over the banked 720.

## PROGRESS

| culture | state |
|---|---|
| Arabic-inspired | DONE, pushed `9cc760a4bba0`: 18 NEW, 29 RULED (2 judged wrong: the market squares, "Bazaar"), 5 NEW faces; lines 53 of 207; a new name in 33 of 60 banked towns |
| Mesoamerican-inspired | DONE, pushed `a8e8bb8779d5`: 25 NEW (the canoe yard NOT PRINTABLE YET), 29 RULED (all right; the rookery without a counterpart), 8 NEW faces, the doge's face judged wrong; lines 93 of 326; 33 of 55 |
| Steppe-inspired | DONE, push 3: 18 NEW, 29 RULED (all right), 5 NEW faces; lines 67 of 213; 62 of 82 |
| all three | 1,401 rows; 61 NEW houses, 18 NEW faces; the first reader's collision tool exits 0 over the whole table |

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto.

## FOR THE CULTURES' LANE

Honorifics the proposals need (N-12 point 5 (e) and (f) are that lane's). Arabic-inspired: the monarch "Sultan" (with
"Sultana", as the office table pairs them); the first councillor "Head of the Notables"; the magistrate "Judge"; the
chief magistrate "Chief Judge". Mesoamerican-inspired: the reeve "Tribute Collector"; the magistrate "Judge"; the chief
magistrate "Chief Judge"; the abbot and the senior abbot "Head Priest"; the cobbler "Sandal-Maker"; the barge master
"Canoe Master". Steppe-inspired: the first councillor "First of the Clans"; the magistrate "Judge"; the chief
magistrate "Chief Judge". The face titles themselves are the names' seam's (`houseRoleWordsByCulture.js`).

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The towns where the judged-wrong "Bazaar" would stand (the scan counts NEW cells only).
- The four catalogue names of a later age in all eleven cultures (REPORT, findings for the chair): their readers'.
- The Underground city's service row named "Black market bazaar" (Mesoamerican-inspired): a twin of that row, if the
  chair rules the Great black market.

## RESUME PLAN

All three cultures are read and pushed; nothing of the start file is left undone. A successor, if the chair seats one
for a further unit, starts alone from this file: from the repository root on this branch, `npm ci`; read
COMMON-NINETEENTH, the start file `prompts/START-HOUSE-NAMES-MEASURE-3.txt`, N-18 and N-19 on the record (`git fetch
origin lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-19 that name
this seat or its cultures, and build what they rule. To reproduce the table:
`node docs/chair/2026-12-13/nineteenth/house-names-measure-3/tools/hn3-table.mjs docs/chair/2026-12-13/nineteenth/house-names-measure-3/TABLE-2.tsv arabic mesoamerican steppe`
(1,401 rows, exit 0), then the first reader's `cn-collisions.mjs` over it (exit 0), `tools/hn3-lines.mjs <TABLE-2.tsv>
--all <scratch>` and `tools/hn3-scan.mjs <TABLE-2.tsv> <scratch>.json r2` (about 90 seconds).
