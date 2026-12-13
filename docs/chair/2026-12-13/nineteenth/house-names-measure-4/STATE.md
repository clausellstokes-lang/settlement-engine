7c979411d8ce4ba8792bd075447bbe48ecc19106

# HOUSE NAMES MEASURE 4: STATE

- **Seat:** HOUSE NAMES MEASURE 4, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  It changes no source and no test. It writes only under `docs/chair/2026-12-13/nineteenth/house-names-measure-4/`.
- **Branch:** `lane/house-names-measure-4-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106` (the tip of
  `lane/culture-names-measure-2026-12-13`, read by name at seating and equal to the checkout letter for letter; the
  branch absent on the remote until the first push). Pushed only by `git push origin
  HEAD:refs/heads/lane/house-names-measure-4-2026-12-13`, from the repository's own checkout. No pull request, ever.
- **Read by name at seating (08:05 UTC):** the record `lane/chair-2026-11-08` at `0d2bfc9ad1e6`; CULTURES MEASURE 3 at
  `e3495247151d`, CULTURES MEASURE 4 at `d7e966e3c561`, the cultures' lane at `eff5c5af3e02` (for `git show` alone).
- **Read first, whole:** COMMON-NINETEENTH; the start file (sha256 `686f4381...14eeaa`, matched); N-18; N-19; and the
  rulings they cite (N-8 points 4 and 7, N-11 point 5, N-12 point 4 with its table); the first reader's REPORT, STATE and
  tools. The record read again at 08:24 UTC: no entry after N-19. Read again at 08:41 UTC at `887a769c2`: N-20 (written
  08:36 UTC) names this seat in its points 1, 11 (f) and 15. Point 11 (f) binds it: the four names of a later age are
  tabled for its cultures (the report's section on N-20), the Germanic-inspired cells amended with the Norse-inspired
  push. Its point 5 (a Steppe-inspired lord is no khan) is read as that culture's alone; by its (j), "Jarl's steward" and
  "Jarl's appointee" are the ruler's men and stand.
- **The first reader's tools, run once (08:07 UTC):** 282 names, 180 families; 6,071 rows, sha256 equal to its
  `TABLE.tsv`; collisions exit 0 in 13 columns; its line tool 39 houses, 535 lines, 99 with the old word, 11 twinned.
- **Messages:** the first (08:07 UTC, asks nothing); the Germanic-inspired push's line (08:33 UTC). The Norse-inspired
  push's line follows its push.
- **Pushes:** 1 `19981a3aeb32` at 08:33 UTC (the Germanic-inspired; the hook exited 0; the branch made on the remote).
  2: the Norse-inspired, with N-20 point 11 (f) for both cultures (this file).

## METHOD

For every one of the 282 names (and the 185 faces that follow them), culture by culture: what the house is in the game;
what that world had for it and what it was called; the word by the start file's bar; one verdict (NEW, RULED, SAME,
NOWORD, NOCOUNTER, GAME, STAPLE) with its reason. The words are data in `tools/hn4-proposals.mjs`; `tools/hn4-table.mjs`
writes `TABLE-2.tsv` and stops if any house lacks a reasoned cell; `tools/hn4-collisions.mjs` is the guard (exit 1 on a
clash); `tools/hn4-lines.mjs` names every line of a NEW house that carries the old word, with its twin (`LINES-2.tsv`);
`tools/hn4-scan.mjs` counts over the banked 720 where each NEW house and face stands. `REPORT.md` holds the figures, the
sources and their grades; `FOR-THE-OWNER.md` the owner's sheet.

## PROGRESS

| culture | state |
|---|---|
| Germanic-inspired | DONE 08:27 UTC, PUSHED `19981a3aeb32`; AMENDED 08:45 UTC by N-20 point 11 (f): 282 of 282 and 185 faces; 29 NEW (13 the owner's proposals), 11 RULED, 187 SAME, 9 NOWORD, 4 NOCOUNTER, 38 GAME, 4 STAPLE; 14 faces NEW; collisions exit 0; 54 of 386 lines carry the old word; a NEW house in 66 of 69 banked towns. |
| Norse-inspired | DONE 08:46 UTC: 282 of 282 and 185 faces; 34 NEW, 18 RULED, 105 SAME, 12 NOWORD, 73 NOCOUNTER, 36 GAME, 4 STAPLE; 12 faces NEW; collisions exit 0; 85 of 414 lines carry the old word (two rows wait on whole-line twins: the Wine merchant and the Rune carver, NOT PRINTABLE YET); a NEW house in 58 of 58 banked towns. Read first: CULTURES MEASURE 3's report at `e3495247151d`. Its report section and owner's sheet written. PUSHED with this file. |
| Celtic-inspired | NOT BEGUN. First: the gate measures of CULTURES MEASURE 3 and 4 for the Celtic-inspired. |

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto.

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The Caravanserai's description lines speak of the desert and camels at every tier, in every culture that is not a
  desert's; a cultures' reader may read them for the other cultures (named in the report, not cured).
- A web search to raise the RECALLED sources of the Germanic-inspired rows to MAP.

## RESUME PLAN

A successor starts alone from this file. From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH,
`prompts/START-HOUSE-NAMES-MEASURE-4.txt`, N-18 and N-19 on the record (`git fetch origin lane/chair-2026-11-08`, then
`git show FETCH_HEAD:<path>`), then the record's entries newer than N-19 that name this seat. Scratch stands outside the
repository. Then:
1. `node docs/chair/2026-12-13/nineteenth/house-names-measure-4/tools/hn4-table.mjs <scratch>/T.tsv germanic,norse` and
   `hn4-collisions.mjs <scratch>/T.tsv`: the table rewrites with the sha256 of `TABLE-2.tsv`, exit 0.
2. THE CELTIC-INSPIRED: read what CULTURES MEASURE 3 (`e3495247151d`: its gate measure's (d) on the druid's words and
   its builder note 2 on the Celtic temple's twins) and CULTURES MEASURE 4 (`d7e966e3c561`: its gate table) hold of the
   Celtic-inspired; its profile; then every one of the 282 names, shelf by shelf, the Government shelf hardest, the four
   names of N-20 point 11 (f) and the monastery's family (the start file's (f)) among them. The cells go in a new
   `tools/hn4-celtic.mjs` shaped as `hn4-norse.mjs` (cells, own words, faces, old-word rows marked `celtic`), imported
   by `hn4-proposals.mjs` beside `NORSE` (`CULTURE_DATA`, `OLD_WORDS`). Then `hn4-table.mjs TABLE-2.tsv
   germanic,norse,celtic`; the guard; `hn4-lines.mjs <table> LINES-2.tsv`; `hn4-scan.mjs` (about 90 seconds); its report
   section, its row in the report's one table and in the N-20 section; its owner's sheet; STATE; push; one line to the
   chair with its NEW cells by shelf.
3. The close: the record read for entries newer than N-20 that name this seat; STATE whole; `HOUSE NAMES MEASURE 4 READ
   <sha>`.
