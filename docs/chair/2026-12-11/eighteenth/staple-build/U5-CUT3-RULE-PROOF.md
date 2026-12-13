# U5'S THIRD CUT UNDER THE RULE: THE MILL AND THE BAKERS BY THE BREAD SHARE (N-19 point 4, N-21 point 4)

STAPLE BUILD 6. Base `f355de2bf` (U3 under the rule). The cut STAPLE BUILD 5 built (`U5-CUT3-MILL-BAKERS.patch`), built
again under the rule: A HOUSE THE STAPLE WITHHOLDS TAKES ITS DRAWS AS BEFORE AND IS WITHDRAWN AFTER EVERY DRAW.

THE CUT (every changed line changed in place; no cited line moves):
- `stapleOf.js`: `BREAD_SHARE_ROWS` (the Bakers), `breadIsFirst` (bread grain at least every other grain: a tie keeps
  it), `keptByBreadShare`, `LIVES_ON_WORDS`.
- `steps/assembleInstitutions.js`: the roster step reads the blend's keys; after every draw it withdraws a required mill
  row where the staple holds no bread grain (as U3 does for a substitute place), and the Bakers, drawn at their
  authored chance, where bread grain is not the first grain unless kept at the bread share
  (`stapleWithholdsRow`: a draw on a stream of their own, `createPRNG(<town's seed>::staple.keep::<house>)`, never the
  main stream). Both join `_stapleWithheld`. The Bakers' withdrawal prints no line. The line printed where a mill is
  withheld says what the place lives on (N-19 point 4 (f)).
- `cascadeGenerator.js`, `steps/cascadePass.js`: the cascade asks the same question after its own draw; a row it
  withholds takes its place under the cap, as a house the land withholds, and joins `_stapleWithheld`.

RED FIRST: `tests/generators/stapleMillBakersByBread.test.js` (the patch's test, built again): 16 cases. Red 9 of 16 at
`f355de2bf` (its RULE arm is a guard there, since U3's commit moves none of those births); THE RULE ARM red 5 of 5 on the
cut as STAPLE BUILD 5 built it (the patch on `f30228c5e3`); green 16 of 16. PLANTS, each red, each file restored with
sha256 equal: the withdrawn Bakers not kept as drawn (4 red); the tie no longer keeps (1); the mill withdrawn on need
alone (4); the old trace line (3); the cascade not asked (1). The cascade's `onStapleWithheld` dropped reds no case.

## THE PROOF OVER THE 1,245, beside the tree that withdraws nothing (the tip with U3's withdrawal off, scratch)

births 1245; a row withdrawn in 324; ANOTHER ROW MOVED in 0; THE FOOD RECORD MOVED in 0 (every leaf); THE STANDING MOVED
in 0; the printed label moved in 0. (Dumped before one refactor that moved the Bakers' name test inside
`stapleWithholdsRow`, for `labelJoins`; the two read alike row for row.)

## WHAT THE CUT MOVES, beside `f355de2bf`

- THE MILL ROWS leave 75 births, every maize-whole birth that held one (of 97).
- THE BAKERS leave 78: maize whole 38; rice first at bread .2, `east_asian` 17 and `south_asian` 23. No bread-first
  birth loses them (the Slavic- and Greek-keyed two keep theirs). Withdrawn from a cascade draw: 4.
- No band, no need's kind, no food figure, no standing moves (the proof above).
- THE LINE (N-19 point 4 (f), the owner's to veto): old "This <tier> feeds itself from what its own land gives."; new
  "This <tier> lives on the fish of its own waters." / "... its own herds." / "... the game of its own land." / for a
  maize-whole place "This <tier> lives on maize, which it grinds at home."

## POINT 6: WHAT THE CASCADE DREW ON A WITHDRAWN ROW (nothing built)

towns that withdrew a row: 324; cascade rows whose boost came from a withdrawn row alone: 4

| birth | keys | the cascade row | boosted by the withdrawn |
|---|---|---|---|
| r2r-town-36 | mesoamerican | Butchers (3-8) | Bakers (5-15) |
| r2s-insurgency-village-1 | latin | Sawmill | Mill |
| r2s-insurgency-metropolis-1 | mesoamerican | Butchers (3-8) | Bakers (5-15) |
| golden:town\|mesoamerican\|mountain\|road\|civilized\|golden-master-v3 | mesoamerican | Butchers (3-8) | Bakers (5-15) |

## THE HOLDERS (126 files: 34 failed, then `labelJoins` cured in the cut: 33), old (`f355de2bf`) beside new

| holder | old | new |
|---|---|---|
| `stapleMillBakersByBread` (the cut's) | red 9 of 16 | green 16 of 16 |
| `labelJoins` "no file gains a label-join site" | green | red by the cut as first built (`assembleInstitutions.js` 1 site), CURED in the cut (the name test inside `stapleWithholdsRow`): green |
| `foodExports` "over 60 corpus settlements" (not vacuous: `heldSurplus` > 0) | green (1: `soak1k-247`) | RED, 0: `soak1k-247`, a Mesoamerican-inspired hamlet that grows a surplus, sold "Grain surplus", "Agricultural surplus", "Bulk food exports" through the grain chain, which reads its stand-in mill; the stand-in withdrawn, the chain's outputs go with it |
| `presumedThings.walker` ARM 2 "every line printed where its thing is absent has its row" | green | RED, 13 lines where the thing `mill` is absent: ONE A SUBSTANTIVE LINE, the viability's suggested fix "Add Mill (water-powered or windmill) or Mills (2-5)" printed for a town whose staple withholds its mill; 12 the word inside other houses' words (a sawmill's description 3, a fuller's fulling mill in a face's goal 6, "the mill and lumber district" in history 3) |
| `fortuneLawFortune` (d) | red 3 of 12 (U3's) | red 3 of 12, equal |
| `generatorGoldenMaster` | red (inherited) | red; THE GOLDEN ROWS THE CUT MOVES, below |
| the other 29 reds | by name | equal by name |

Not edited, not skipped, not pinned: the chair's. The suggested fix and the chain's outputs are findings named for the
chair; nothing is built for them.

## THE GOLDEN ROWS THE CUT MOVES, BY NAME (49 of the 525), FOR THE CHAIR'S SIGNING ON THE COUNT

| golden row (tier, key, terrain, route) | moved |
|---|---|
| thorp, mesoamerican, forest, isolated | mill |
| thorp, mesoamerican, mountain, road | mill |
| thorp, mesoamerican, desert, road | mill |
| hamlet, mesoamerican, forest, isolated | mill |
| hamlet, mesoamerican, mountain, road | mill |
| hamlet, mesoamerican, desert, road | mill |
| village, mesoamerican, plains, road | mill |
| village, mesoamerican, hills, road | mill |
| village, mesoamerican, forest, isolated | mill |
| village, mesoamerican, riverside, river | mill |
| village, mesoamerican, mountain, road | mill |
| village, mesoamerican, desert, road | mill |
| town, east_asian, plains, road | bakers |
| town, east_asian, riverside, river | bakers |
| town, mesoamerican, plains, road | mill bakers |
| town, mesoamerican, hills, road | mill bakers |
| town, mesoamerican, forest, isolated | mill |
| town, mesoamerican, riverside, river | mill bakers |
| town, mesoamerican, coastal, port | mill |
| town, mesoamerican, mountain, road | mill bakers |
| town, mesoamerican, desert, road | mill |
| town, south_asian, plains, road | bakers |
| town, south_asian, riverside, river | bakers |
| city, east_asian, plains, road | bakers |
| city, east_asian, riverside, river | bakers |
| city, east_asian, coastal, port | bakers |
| city, mesoamerican, plains, road | mill bakers |
| city, mesoamerican, hills, road | mill bakers |
| city, mesoamerican, forest, isolated | mill bakers |
| city, mesoamerican, riverside, river | mill bakers |
| city, mesoamerican, coastal, port | mill bakers |
| city, mesoamerican, mountain, road | mill bakers |
| city, mesoamerican, desert, road | mill |
| city, south_asian, plains, road | bakers |
| city, south_asian, riverside, river | bakers |
| city, south_asian, coastal, port | bakers |
| metropolis, east_asian, plains, road | bakers |
| metropolis, east_asian, riverside, river | bakers |
| metropolis, east_asian, coastal, port | bakers |
| metropolis, mesoamerican, plains, road | mill bakers |
| metropolis, mesoamerican, hills, road | mill bakers |
| metropolis, mesoamerican, forest, isolated | mill bakers |
| metropolis, mesoamerican, riverside, river | mill bakers |
| metropolis, mesoamerican, coastal, port | mill bakers |
| metropolis, mesoamerican, mountain, road | mill |
| metropolis, mesoamerican, desert, road | mill |
| metropolis, south_asian, plains, road | bakers |
| metropolis, south_asian, riverside, river | bakers |
| metropolis, south_asian, coastal, port | bakers |
