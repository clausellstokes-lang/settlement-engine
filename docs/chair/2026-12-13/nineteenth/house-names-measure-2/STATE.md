7c979411d8ce4ba8792bd075447bbe48ecc19106

# HOUSE NAMES MEASURE 2: STATE

- **Seat:** HOUSE NAMES MEASURE 2, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB),
  seated by N-18 point 4. It changes nothing under `src`, `tests`, `supabase` or `scripts`, and nothing in the first
  reader's folder. It writes only under `docs/chair/2026-12-13/nineteenth/house-names-measure-2/`.
- **Branch:** `lane/house-names-measure-2-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106` (the tip of
  `lane/culture-names-measure-2026-12-13`, read by name at seating, its tree equal letter for letter to this checkout);
  absent on the remote at seating. Pushed only by `git push origin HEAD:refs/heads/lane/house-names-measure-2-2026-12-13`,
  from the repository's own checkout. No pull request.
- **Read by name at seating (07:30 UTC):** the record `lane/chair-2026-11-08` at `612f25bc5ebe97d2295a420544482cb69b56f95f`;
  the cultures' lane `lane/south-asian-build-2026-12-13` at `eff5c5af3e024522475a0e520ac5d57cc2eb8263` (by `git show`
  alone: the door's table in `src/data/houseNamesByCulture.js` holds the Druid Circle row; the lines' and the role
  words' files are empty).
- **Read first:** COMMON-NINETEENTH whole; `prompts/START-HOUSE-NAMES-MEASURE-2.txt` whole (sha256 `928227828dad...c135`,
  equal to the seating message); N-18 whole; N-8 (points 2, 4, 7), N-11 point 5, N-12 points 4 and 5; U3 of the
  eighteenth chair's `START-SOUTH-ASIAN-BUILD-1.txt`; the first reader's REPORT, STATE and tools; the two profiles in
  `src/data/cultureProfiles.js`; `src/data/cultureOfficeTitles.js`; the whole catalogue, shelf by shelf (descriptions,
  services, faces).
- **The record read again** at 07:36 and 07:59 UTC (unmoved at `612f25bc5ebe`), and at 08:11 UTC at `0d2bfc9ad1e6`:
  N-19 names this seat only as seated (point 1 (a)), its first message (point 1 (c)) and the chair's owing a ruling on
  each house reader's table as its culture closes (point 16); no ruling binds this seat beyond its start file.
- **Pushes:** 1 `968b3b3be39b` at 08:06 UTC (the East-Asian-inspired; the hook exited 0; the branch made on the remote).
  2: the South-Asian-inspired and this close (this file).
- **Messages:** 07:36 UTC, the first (base held; asks nothing); after 08:06 UTC, the East-Asian-inspired's push line; at push
  2, its line and the close.

## METHOD

For each culture, every one of the 282 names in shelf order and every face: what the house is in the game (its row,
description, services, face, goods); what that world had for it and what it called it, graded (RECALLED, MAP, SNF);
the word to print by the start file's bar (point 3); the verdict, one of NEW, RULED, SAME, NOWORD, NOCOUNTER, GAME,
STAPLE (a face may be ELSEWHERE). The proposals are data in `tools/hn2-proposals.mjs`; `hn2-table.mjs` writes
`TABLE-2.tsv` (it throws on a name without a verdict) and reads the RULED cells from the first reader's
`cn-proposals.mjs` and the chair's N-11 table; `hn2-collisions.mjs` checks the ladder; `hn2-lines.mjs` gives every NEW
cell's lines that carry an old word and the phrase that stands in its place (NOT PRINTABLE YET where none does);
`hn2-scan.mjs` counts the towns of the banked 720. Five web searches were run; their summaries are graded MAP and what
they did not find SNF; no page opens here.

## PROGRESS

| unit | state |
|---|---|
| base read, tools run once, first message | DONE 07:36 UTC |
| East-Asian-inspired: table, collisions (exit 0), lines (0 NOT PRINTABLE YET), scan (exit 0), report section, owner's sheet | DONE, pushed `968b3b3be39b` at 08:06 UTC |
| South-Asian-inspired: the same | DONE 08:13 UTC; pushed with this STATE |
| the close | DONE with push 2 |

## THE ANSWERS

- East Asian: 21 NEW houses (Government 7, Infrastructure 1, Defense 1, Economy 9, Entertainment 2, Criminal 1), 29
  RULED, 179 SAME, 7 NOWORD, 7 NOCOUNTER, 35 GAME, 4 STAPLE; 7 NEW faces. Lines: 37 carry an old word, all covered.
  A renamed or ruled house in all 67 East Asian births of the 720.
- South Asian: 13 NEW houses (Government 2, Infrastructure 2, Defense 1, Economy 5, Religious 1, Entertainment 2), 29
  RULED, 184 SAME, 8 NOWORD, 9 NOCOUNTER, 35 GAME, 4 STAPLE; 1 NEW face. Lines: 19 carry an old word, all covered. A
  renamed or ruled house in all 74 South Asian births.
- Collisions: exit 0 in both. The honorifics the new faces need are tabled FOR THE CULTURES' LANE in the report.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto;
`FOR-THE-OWNER.md` is his sheet for both cultures.

## FINDINGS SENT BY MESSAGE ONLY

None.

## WHAT WAS NOT READ OR NOT DONE

- No page of any source was opened (the web's pages do not open here): every source is RECALLED or a search's MAP.
  Five claims rest on this reader's memory alone and are marked "not searched" in their cells: the East Asian and
  South Asian sawmills, the South Asian cooper, chandler and foundling home.
- The lines of KEPT houses that read another world without carrying a renamed house's old word are named in the
  report's findings and not authored.
- The RULED rows' lines (the first reader's further unit (e)) are the names' builder's, as N-11 point 5 (e) has them.

## OPTIONAL FOLLOW-UPS, NOT DONE

- A source pass that opens pages, above all for the RECALLED absences (the NOCOUNTER cells) and the MAP claims.
- The East Asian "Water canals" for the aqueduct rung, which the chair ruled kept (named in the report).

## RESUME PLAN

The seat's two cultures are closed and pushed. A successor, or the chair, starts from the repository root on this
branch: `npm ci`; then `node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-table.mjs
docs/chair/2026-12-13/nineteenth/house-names-measure-2/TABLE-2.tsv` (934 rows, equal to the pushed file),
`hn2-collisions.mjs <TABLE-2.tsv>` (exit 0), `hn2-lines.mjs <TABLE-2.tsv>` (0 NOT PRINTABLE YET) and `hn2-scan.mjs
<TABLE-2.tsv> <scratch>/scan.json r2` (about 90 seconds). A ruling of the chair that strikes or changes a word is
made in `hn2-proposals.mjs` (the culture's map, its FACES and its LINES), and the four tools run again. A further
culture joins by a map of its own beside `EAST_ASIAN` and `SOUTH_ASIAN`, added to `CULTURES` and `BY_CULTURE`.
