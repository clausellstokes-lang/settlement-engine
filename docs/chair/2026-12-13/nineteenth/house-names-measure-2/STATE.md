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
- **The record read again** at 07:36 and 07:59 UTC: unmoved at `612f25bc5ebe`; no entry newer than the seating.
- **Messages:** 07:36 UTC, the first (base held; asks nothing).

## METHOD

For each culture, every one of the 282 names in shelf order and every face: what the house is in the game (its row,
description, services, face, goods); what that world had for it and what it called it, graded (RECALLED, MAP, SNF);
the word to print by the start file's bar (point 3); the verdict, one of NEW, RULED, SAME, NOWORD, NOCOUNTER, GAME,
STAPLE (a face may be ELSEWHERE). The proposals are data in `tools/hn2-proposals.mjs`; `hn2-table.mjs` writes
`TABLE-2.tsv` (it throws on a name without a verdict) and reads the RULED cells from the first reader's
`cn-proposals.mjs` and the chair's N-11 table; `hn2-collisions.mjs` checks the ladder; `hn2-lines.mjs` gives every NEW
cell's lines that carry an old word and the phrase that stands in its place (NOT PRINTABLE YET where none does);
`hn2-scan.mjs` counts the towns of the banked 720. Web searches give summaries only (MAP); no page opens.

## PROGRESS

| unit | state |
|---|---|
| base read, tools run once, first message | DONE 07:36 UTC |
| East-Asian-inspired: table, collisions (exit 0), lines (0 NOT PRINTABLE YET), scan (exit 0), report section, owner's sheet | DONE 08:05 UTC; pushed with this STATE |
| South-Asian-inspired | NOT BEGUN |
| the close | NOT BEGUN |

## THE ANSWERS SO FAR

- East Asian: 21 NEW houses (Government 7, Infrastructure 1, Defense 1, Economy 9, Entertainment 2, Criminal 1), 29
  RULED, 179 SAME, 7 NOWORD, 7 NOCOUNTER, 35 GAME, 4 STAPLE; 7 NEW faces. Collisions 0. Lines: 37 carry an old word,
  all covered. Towns: a renamed or ruled house in all 67 East Asian births.

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto.

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The lines of KEPT houses that read another world without carrying a renamed house's old word (named in the report's
  findings): not authored here.
- A source pass that opens pages (the summaries here are MAPs; most sources are RECALLED).

## RESUME PLAN

From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH, the start file and N-18 on the record (`git
fetch origin lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), and the record's entries newer than N-18 that
name this seat. Scratch stands outside the repository. Then:
1. `node docs/chair/2026-12-13/nineteenth/house-names-measure-2/tools/hn2-table.mjs docs/chair/2026-12-13/nineteenth/house-names-measure-2/TABLE-2.tsv`
   and `hn2-collisions.mjs` over it (exit 0 expected) and `hn2-lines.mjs` (0 NOT PRINTABLE YET expected).
2. THE SOUTH-ASIAN-INSPIRED: add `SOUTH_ASIAN` to `hn2-proposals.mjs` (every one of the 282 names, as `EAST_ASIAN`
   is), its RULED_AS_TODAY cells (the Cathedral and the Great cathedral, N-11 point 5), its FACES and FACE_NOTES, its
   phrases in LINES; add `south_asian` to `CULTURES` and to `BY_CULTURE`; run the four tools; write its report
   section and its owner's sheet; push; one line to the chair with its NEW count by shelf. WHERE TO LOOK HARDEST: the
   Government shelf against U3 of the eighteenth chair's `START-SOUTH-ASIAN-BUILD-1.txt` and the office register
   (`cultureOfficeTitles.js`, whose Mughal-age words are later than the profile's age).
3. The close: fetch the record, read the chair's entries newer than the seating that name this seat, write this file
   whole, push, and send `HOUSE NAMES MEASURE 2 READ <sha>`.
