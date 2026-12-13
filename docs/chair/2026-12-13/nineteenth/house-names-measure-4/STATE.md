7c979411d8ce4ba8792bd075447bbe48ecc19106

# HOUSE NAMES MEASURE 4: STATE

- **Seat:** HOUSE NAMES MEASURE 4, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
  It changes no source and no test. It writes only under `docs/chair/2026-12-13/nineteenth/house-names-measure-4/`.
- **Branch:** `lane/house-names-measure-4-2026-12-13`, made at `7c979411d8ce4ba8792bd075447bbe48ecc19106` (the tip of
  `lane/culture-names-measure-2026-12-13`, read by name at seating and equal to the checkout letter for letter; absent on
  the remote until the first push). Pushed only by `git push origin HEAD:refs/heads/lane/house-names-measure-4-2026-12-13`,
  from the repository's own checkout. No pull request, ever.
- **Read by name at seating (08:05 UTC):** the record `lane/chair-2026-11-08` at `0d2bfc9ad1e6`; CULTURES MEASURE 3 at
  `e3495247151d`, CULTURES MEASURE 4 at `d7e966e3c561`, the cultures' lane at `eff5c5af3e02` (each by `git show` alone).
- **Read first, whole:** COMMON-NINETEENTH; the start file (sha256 `686f4381...14eeaa`, matched); N-18; N-19; and the
  rulings they cite (N-8 points 4 and 7, N-11 point 5, N-12 point 4 with its table); the first reader's REPORT, STATE and
  tools. Before each culture: CULTURES MEASURE 3's report (the Norse-inspired whole, the gate's measure), CULTURES
  MEASURE 4's report (for the Celtic-inspired), and at the Celtic close CULTURES MEASURE 5's report at `7481d8f2f` (its
  Celtic coherence, offices and age).
- **The record read again:** 08:24 UTC (nothing after N-19); 08:41 UTC at `887a769c2`: N-20 binds this seat in its
  point 11 (f) (the four names of a later age, tabled for its cultures; see the report), and by its (j) "Jarl's steward"
  and "Jarl's appointee" stand as the ruler's men; its point 5 is the Steppe-inspired culture's alone. 08:53 UTC at
  `25d454bdc`: N-21 point 6 lists the Germanic-inspired push as read by message and not yet ruled; nothing binds.
- **The first reader's tools, run once (08:07 UTC):** 282 names, 180 families; 6,071 rows, sha256 equal to its
  `TABLE.tsv`; collisions exit 0 in 13 columns; its line tool 39 houses, 535 lines, 99 with the old word, 11 twinned.
- **Messages:** the first (08:07 UTC, asks nothing); the Germanic-inspired push (08:33 UTC); the Norse-inspired push
  (08:50 UTC); the close, `HOUSE NAMES MEASURE 4 READ 2e5754d88233` (08:57 UTC); one line after the further unit's push.
  RECEIVED: the chair's message of 08:22 UTC, read at 08:58 UTC (after the close); it asks nothing back, N-20 carries it,
  and its ask to look for other later-age names is the further unit.
- **Pushes:** 1 `19981a3aeb32` at 08:33 UTC (the Germanic-inspired). 2 `c3add49d2` at 08:50 UTC (the Norse-inspired, and
  N-20 point 11 (f) for both). 3 `2e5754d88233` at 08:57 UTC (the Celtic-inspired and the close). 4: the further unit
  (this file). Every hook exited 0.

## METHOD

For every one of the 282 names (and the 185 faces that follow them), culture by culture: what the house is in the game;
what that world had for it and what it was called; the word by the start file's bar; one verdict (NEW, RULED, SAME,
NOWORD, NOCOUNTER, GAME, STAPLE) with its reason. The words are data: `tools/hn4-proposals.mjs` (the Germanic-inspired,
and the frame), `tools/hn4-norse.mjs`, `tools/hn4-celtic.mjs`. `tools/hn4-table.mjs` writes `TABLE-2.tsv` (1,401 rows:
282 houses and 185 faces beside each of the three cultures) and stops if any house lacks a reasoned cell;
`tools/hn4-collisions.mjs` is the guard (exit 1 on a clash); `tools/hn4-lines.mjs` names every line of a NEW house that
carries the old word, with its twin (`LINES-2.tsv`, 203 lines); `tools/hn4-scan.mjs` counts over the banked 720 where each
NEW house and face stands. `REPORT.md` holds the figures, the sources and their grades; `FOR-THE-OWNER.md` the owner's
sheet, one section a culture.

## PROGRESS

| culture | state |
|---|---|
| Germanic-inspired | DONE, PUSHED `19981a3aeb32`, AMENDED in push 2 by N-20 point 11 (f): 29 NEW (13 the owner's proposals), 11 RULED, 187 SAME, 9 NOWORD, 4 NOCOUNTER, 38 GAME, 4 STAPLE; 14 faces NEW; 54 of 386 lines with the old word; a NEW house in 66 of 69 banked towns. |
| Norse-inspired | DONE, PUSHED `c3add49d2`: 34 NEW, 18 RULED, 105 SAME, 12 NOWORD, 73 NOCOUNTER, 36 GAME, 4 STAPLE; 12 faces NEW; 85 of 414 lines with the old word; two rows wait on whole-line twins (the Wine merchant, the Rune carver); a NEW house in 58 of 58. |
| Celtic-inspired | DONE 08:54 UTC, PUSHED with this file: 31 NEW, 18 RULED, 95 SAME, 10 NOWORD, 86 NOCOUNTER, 38 GAME, 4 STAPLE; 9 faces NEW; 64 of 370 lines with the old word; one row waits on whole-line twins (the Wine merchant); a NEW house in 61 of 61. |
| The guard over all three | exit 0. |
| THE FURTHER UNIT (the chair's message of 08:22 UTC) | DONE 09:01 UTC: seven cells NEW (Germanic: Burghers' assembly, Docks and wharves; Norse and Celtic: Council of guilds, Free city council; Celtic: Docks and wharves). Totals now: Germanic 31 NEW, 186 SAME, 8 NOWORD; Norse 36 NEW, 71 NOCOUNTER, 13 faces; Celtic 34 NEW, 83 NOCOUNTER, 10 faces. Guard exit 0; 217 of 1,296 lines carry the old word. PUSHED with this file. |

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure. Every proposed word is a new wording under the owner's veto; the
Germanic-inspired church's and manor's words are tabled as PROPOSALS FOR THE OWNER (N-18 point 4 (d)).

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The Caravanserai's description lines speak of the desert and camels at every tier, in every culture that is not a
  desert's (named in the report's Germanic-inspired section; not cured).
- A web search to raise the RECALLED sources to MAP; none was run.
- The whole-line twins of the Wine merchant (Norse- and Celtic-inspired) and the Rune carver (Norse-inspired), for the
  names' builder to write or strike.

## RESUME PLAN

The seat's order is done: three cultures read whole, each pushed, the close sent. Nothing is left that a successor must
start. If the chair returns a culture's rows, a successor starts from this file: `npm ci`; COMMON-NINETEENTH, the start
file, N-18 to the newest entry naming this seat; `node docs/chair/2026-12-13/nineteenth/house-names-measure-4/tools/hn4-table.mjs
<scratch>/T.tsv germanic,norse,celtic` (its sha256 equal to `TABLE-2.tsv`), `hn4-collisions.mjs <scratch>/T.tsv` (exit 0);
then the returned cells changed in that culture's data file, and the table, guard, lines and scan run again before the
report, the owner's sheet and this file are written and pushed.
