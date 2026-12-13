# U3 UNDER THE RULE: THE WITHDRAWN MILL TAKES ITS DRAWS AS BEFORE (the chair's ruling of 08:43 UTC on 2026-12-13, its points 1 to 4 and 6)

STAPLE BUILD 6. Base `d68da6bf4` (the product at `1758198fd`). The rule: A HOUSE THE STAPLE WITHHOLDS TAKES ITS DRAWS AS
BEFORE AND IS WITHDRAWN AFTER EVERY DRAW; the food writer and the prosperity standing read it as the draw gave it.

THE CURE (every changed line changed in place; no cited line moves):
- `steps/assembleInstitutions.js`: U3's withdrawn mill rows are kept, in roster order, in `_stapleWithheld`, a transient
  pipeline key declared `scratch` (as `_rosterChangedAfterEconomy` is). It is not stored, adds no census row, and is
  no config key.
- `steps/cascadePass.js`: the cascade reads the roster with those rows, as drawn: it rolls no second chance on a row the
  staple withheld, and no later draw moves.
- `steps/generateEconomy.js`, `economy/economicState.js`: the rows reach `generateEconomicState` as its last argument.
  Its two food writer calls, the base prosperity and the standing (`prosperity.js :: standingBaseProsperity`) read the
  roster as drawn. Every other reader in the economy reads the roster as it stands.

RED FIRST: `tests/generators/stapleWithheldKeepsDraws.test.js`, 4 births (`r2r-thorp-0`, the stand-in, its standing;
`r2r-village-10`, a Mill, its stores; `r2r-village-13`, a cascade row that shifted; `r2r-village-14`, the cascade had put
a Mill back). Each holds the roster, the stores, the band, the standing and the printed label of the tree that withdraws
nothing. Red 4 of 4 at `d68da6bf4`; green 4 of 4. PLANTS, each red, each file restored with sha256 equal: the cascade
reads the roster without the rows (2 red, `cascadePass.js` fc486035...); the economy's roster as drawn dropped (4 red,
`economicState.js` f024328e...); the economy step hands no rows (4 red, `generateEconomy.js` c22a4cbe...); the
standing reads the roster as it stands (2 red, `economicState.js` f024328e...).

## THE PROOF OVER THE 1,245 (the chair's point 2), `rule <withdraws-nothing> <withdraws>`

The tree that withdraws nothing is the tip with U3's withdrawal switched off (a scratch tree, never committed).

births 1245; a row withdrawn in 209; ANOTHER ROW MOVED in 0; THE FOOD RECORD MOVED in 0 (every leaf); THE STANDING MOVED
in 0; the printed label moved in 0.

## WHAT RETURNS, the base (U3 as it stood) beside U3 under the rule

- THE STORES return in 83 births (`storageMonths` 83, `resilienceScore` 45, `storageNote` 28): the 83 of the measure's
  (d) 3.
- THE STANDING returns in 63, each one step up: Comfortable to Prosperous 21, Moderate to Comfortable 24, Poor to
  Moderate 17, Prosperous to Wealthy 1. The printed label returns in 55.
- THE RIPPLE returns (E-151's acceptance amended by the chair's point 4): the rosters that moved beyond the withdrawn row
  stand again as the tree that withdraws nothing holds them (base beside new; `rows` leaves mill rows out):

| birth | keys | left | came |
|---|---|---|---|
| r2r-village-2 | slavic | left Carpenter (cascade) | came Midwife (cascade) |
| r2r-village-13 | steppe | left Blacksmith (cascade) | came none |
| r2s-insurgency-village-1 | latin | left none | came Sawmill (cascade) |
| r2s-mass_migration-village-0 | south_asian | left none | came Midwife (cascade) |

Births whose roster moved by another row: 4. Beside them, two villages lose the Mill the cascade had put back after U3
withdrew it (`r2r-village-14`, `r2s-recently_betrayed-village-0`): a place that lives on a substitute keeps no mill.

## POINT 6: WHAT THE CASCADE DREW ON A WITHDRAWN ROW, `leaned <withdraws-nothing> <withdraws> <tree>`

towns that withdrew a row: 209; cascade rows whose boost came from a withdrawn row alone: 1

| birth | keys | the cascade row | boosted by the withdrawn |
|---|---|---|---|
| r2s-insurgency-village-1 | latin | Sawmill | Mill |

No catalogue row names a mill or the Bakers as a prerequisite (`requiresAny`), so the cascade's chain boost is the only
lean. Nothing is built for it: the chair rules the table.

## THE HOLDERS (the named tests and the 3 beside: 125 files, 31 failed, 1708 passed, 33 skipped), old beside new

| holder | old (`d68da6bf4`) | new (U3 under the rule) |
|---|---|---|
| `fortuneLawFortune` (d) "the printed and the standing labels are what the functions compute from each town's own record" | green, 12 of 12 | RED, 3 of 12: `u2-fortune-thorp-0`, `u2-fortune-thorp-1`, `u2-fortune-hamlet-1` store Comfortable; the test's recompute from the STORED roster (the withdrawn stand-in absent) reads Moderate |
| `viabilityTruePage` | red, 6 (inherited) | green, 6 of 6 (the thorps' standings and stores return) |
| `stapleWithheldKeepsDraws` (new) | red 4 of 4 | green 4 of 4 |
| the other reds | the base's 30 by name | equal by name (`writerReach.walker` 9, `proseWiringCensus.walker` 9, `tuningRegister.walker` 3, `proseNumerics` 3, `voiceMechanics` 2, `generatorGoldenMaster` 1, `vendorPdfLazy` 1, `worldFactRederive` A7 1, `bar3Defecon2Lines` 1) |

`fortuneLawFortune` is not edited, not skipped and not pinned: it is the chair's. No production path re-derives the
prosperity or the food record from a stored town outside the pipeline (an edit re-runs the whole pipeline with the
same seed), so the test's recompute is the one reader that sees the stored roster alone.
