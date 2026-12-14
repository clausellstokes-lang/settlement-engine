# STAPLE BUILD 7, UNIT 3: THE TRACE LINE OF EVERY WITHHELD ROW (N-25 point 3 (d), N-26 point 2 (f))

Written 10:45 UTC on 2026-12-13. Base `42d8bb4c28` (unit 2).

## THE CURE

- `src/generators/stapleOf.js`: `firstGrainOf(mix)` (the grain whose share stands above every other's, or none where two
  share the top) and `stapleWithheldCause(tier, staple)`, THE ONE SENTENCE: a substitute place takes the substitute's
  sentence (as built); a place whose first grain is maize, "This <tier> lives on maize, which it grinds at home."; whose
  first grain is rice, "This <tier> lives on rice, and bakes little bread." (`LIVES_ON_WORDS.rice`, new). A place whose
  first grains tie takes no sentence here.
- `src/generators/steps/assembleInstitutions.js`: the roster step's `if (!mill) continue;` before the line goes; every row
  it withholds, the mill's and the Bakers', records the line by `stapleWithheldCause`. Where the first grains tie, a mill
  keeps the maize line it had as built and the Bakers take none (TABLED, below). Changed in place: no cited line moves.
- `src/generators/steps/cascadePass.js`: the cascade's `onStapleWithheld` records the same line, from the step
  `cascadePass`, for the row the cascade withholds after its own draw. On its own line.

## RED FIRST

`tests/generators/stapleWithheldTraceLine.test.js`, 6 cases: the sentence by first grain (maize, rice, a substitute, a
tie takes none); the Bakers withheld by the roster step in `r2r-town-36` (maize whole) and `r2r-city-9` (rice first), and
by the cascade in `r2s-occupied-city-3` (maize whole) and `r2s-politically_fractured-city-3` (rice first), each must
leave exactly its line; the mill's line in `r2r-town-36` stands beside the Bakers' (a guard).

- Red 5 of 6 at `42d8bb4c28` (the guard green); green 6 of 6. Beside it, green: `stapleMillBakersByBread` 16 of 16,
  `stapleWithheldKeepsDraws`, `stapleForcedRowStands` 5 of 5, `fortuneLawFortune` 16 of 16 (its recompute now rebuilds
  the withheld Bakers too, by their new lines, and stays whole), `labelJoins`: 50 of 50 over the six files.
- PLANTS, each red, each file restored with sha256 equal: the cascade's line not recorded (red 2; `cascadePass.js`
  62c1dff3...); the rice place given the maize sentence (red 3; `stapleOf.js` 7ac37ec7...); the roster step's Bakers
  left without a line (red 2; `assembleInstitutions.js` 5cc3b6fd...).

## THE PROOF OVER THE 1,245 (the 720 and the 525 golden births), the base beside this tree

`tools/u7-whole-record.mjs dump`, then `trace <old> <new>`:

| Over the 1,245 | moved |
|---|---|
| the roster (names and sources) | 0 |
| the food record | 0 |
| the trace less the staple's withheld lines (`ts` stripped) | 0 |
| the record less its trace and the coherence receipt's count of trace entries | 0 |
| the record less its trace | 78 (the coherence receipt's "N trace entries", one more where a line is gained) |
| births that gain a line / that lose one | 78 / 0 |

## THE LINES, OLD BESIDE NEW (THE OWNER'S TO VETO)

| step | row | sentence | old | new |
|---|---|---|---|---|
| roster step | Bakers | "This <tier> lives on maize, which it grinds at home." | 0 | 35 |
| roster step | Bakers | "This <tier> lives on rice, and bakes little bread." (NEW WORDS) | 0 | 39 |
| cascade | Bakers | "This <tier> lives on maize, which it grinds at home." | 0 | 3 |
| cascade | Bakers | "This <tier> lives on rice, and bakes little bread." (NEW WORDS) | 0 | 1 |
| roster step | mill row | the maize sentence | 75 | 75 |
| roster step | mill row | "... the fish of its own waters." / "... its own herds." / "... the game of its own land." | 109 / 97 / 3 | 109 / 97 / 3 |

78 births gain a line (47 of the 720, 31 golden); each gains one. THE 31 GOLDEN BIRTHS ARE ALL AMONG THE THIRD CUT'S 49
golden rows (`U5-CUT3-RULE-PROOF.md`): unit 3 adds no golden row; each of the 31 moves by one more trace line and the
receipt's count.

## TABLED (for the chair)

A PLACE WHOSE FIRST GRAINS TIE (two grains share the top share, bread grain below): none over the 1,245. As built, a
mill withheld there keeps the maize line it had before this unit, and a withheld Bakers row takes no line. The sentence
is the chair's to rule.

## THE TIE, RULED (N-32 point 3, the chair's message of 11:20 UTC; built 11:24 UTC)

- RULED: at a tie of the first grains, bread grain below, both rows take one sentence, "This <tier> lives on rice and
  maize, and bakes little bread." (NEW WORDS, the owner's to veto). The mill's fall-back to the maize line at a tie goes,
  and the roster step's skip of a withheld row with no cause goes with it.
- THE CHAIR'S READING CHECKED, and it holds: the step withdraws only where the place lives on a substitute or bread grain
  is not first; the Bakers only where bread grain is not first; a mill only where its share is nothing or the place lives
  on a substitute. So a withheld row outside a substitute place has a grain above bread, and the one tie it can meet is
  rice with maize. The cascade's `if (cause)` is left as built; by the same reading it never skips.
- RED FIRST on made mixes (rice .5 with maize .5; bread .1 with rice and maize .45): `stapleWithheldTraceLine` red 1 at
  `484f9284a3`, green 6 of 6 (54 of 54 over six files, `fortuneLawFortune` among them); the plant (the tie given no
  sentence) red 1, `stapleOf.js` restored with sha256 equal (`7ea65880...0134`).
- THE PROOF over the 1,245, the whole stored record beside `484f9284a3`: 0 moved (the corpus holds no tie).
