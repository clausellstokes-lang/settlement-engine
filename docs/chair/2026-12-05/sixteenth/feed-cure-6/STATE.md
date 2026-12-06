# FEED-CURE 6 — STATE

## Seat taken

- Seat: FEED-CURE 6, builder of the sixteenth chair.
- Branch: `lane/feed-cure-2026-12-06` (the only branch this seat pushes; no pull request).
- HEAD on taking the seat: `f6cf97155b` (holds FEED-CURE 5's close, f6cf97155b).
- Hour: 2026-12-06 22:24 UTC.
- Plants numbered on from #189.
- Order: H1, H2, H3, S, the gates, then W.

CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Particulars that go by message only are in the seat's final
message (rule 13). Scratch lives in the git-ignored `artifacts/fc6/` and the session scratchpad, never committed.

## H1, THE MOVE: BUILT (c3a911fe3; CONFIRMED; written 2026-12-06 23:25 UTC)
| item | proof |
|---|---|
| the move | `getInstitutionNames` with `hasAny`, `PORT_INFRA_RE` and the phrase constant, byte for byte, to `src/domain/facts/institutionFlags.js` (imports domain modules only), exported once; `src/generators/priorityHelpers.js` imports it; three imports only the maker read leave it. One JSDoc line on `hasAny` gains its parameter types (the domain strict typecheck: a new file lands at zero); no keyword, order or expression changed |
| generation byte-identical | 120 same-seed births, the six tiers, varied sliders and routes: sha256 of the whole record, parent f6cf97155b beside tip, 120 of 120 identical |
| files run, green | `tests/build/domainGeneratorsBoundary.test.js`; `tests/build/engineAbsentWhenRemote.test.js` (its source arms; four dist arms skip without a flagged build); 56 files, 691 passed: the generators' determinism, worker-identity, seed-slot, resolution-key, defence, gang, dead-magic, upkeep, band, waypoint and coherence files, `tests/domain/facts/{defence,market}.test.js`, `tests/joins`, `tests/architecture/layerBoundaries.test.js`, `tests/data/stressTypeRegistration.test.js`, `tests/build/{vendorPdfLazy,engineChunkLazy}.test.js` |
| a golden red on both | `tests/property/generatorGoldenMaster.test.js`: red at the parent and the tip alike, the same 525 rows; no witness either way, not this seat's to re-record |
| registers that MOVE (named, not re-recorded) | `tests/lint` red only at the tip in three files, each because a row keyed by file follows the code to its new path: `defenceFactReaders.walker.test.js` (its three registers: priorityHelpers 5, 3 and 1 -> 0; the new file unbanked), `factLayers.walker.test.js` (the priorityHelpers lines -> the new file), `presumedThings.walker.test.js` (the priorityHelpers literals -> the new file; the old rows stale). The registers have their own doors; the chair signs |

## H2, THE CURE: BUILT (df4be04cb; CONFIRMED)
| item | proof |
|---|---|
| the cure | `src/domain/display/veilWithheld.js :: clearFlagsNoShownHouseSets`, called at the end of `withholdHiddenHousesInEconomy` (it already returns when nothing is hidden); `shown` is the projection's roster after the houses hidden whole leave it (`galleryVeil.js :: applyVeil`). Clears only; no key added; `names`, counts and figures as LL-7 leaves them; no reader changed |
| the guarantee | in the players' record, no presence flag reads true unless a house the record shows sets it |
| proofs | `tests/security/presenceFlagsShownHouses.test.js` (new), 7 of 7: (i) 25 births, every house opened, both homes byte-identical; (ii) the births that hide a house, anchored by the owner's record, and a fixture (a criminal house hidden, one of its kind shown: the shared flag stays true, the hidden-only flag clears, a false flag stays false, an unowned key and the count untouched); (iii) the maker over the shown houses equal from either record, every birth and a custom-content town; (iv) births hiding every criminal house: the players' defence desk prints no fixture line, anchored by the owner's desk printing one; (v) the owner's record deep-frozen and unmoved; (vi) the players' brief |
| unchanged and green | `tests/security/ledgerLeak.test.js`, `ledgerLeakPartyAndCampaign.test.jsx`, `veilProcessorJoin`, `playerFilesAtRest`, `houseChosenClausesOnPlayersPage`: 68 of 68 |
| strict and lint | the domain strict typecheck and the full typecheck: no error in the three files; eslint clean |

## THE PLANTS (each red on its arm, restored by sha256, final bytes; CONFIRMED)
| # | file (sha256 prefix) | the fault | red |
|---|---|---|---|
| 189 | veilWithheld.js (e107698777c23ff6) | the cure's call removed | (ii) births, (ii) fixture, (iv), (vi) |
| 190 | veilWithheld.js | the cure sets a flag a shown house sets | (ii) fixture |
| 191 | veilWithheld.js | the cure acts with nothing hidden | (i) |
| 192 | galleryVeil.js (096136f6125dcc53) | the projection drops the shown houses' names | (ii) fixture, (iii) |
| 193 | playersRecordAtRest.js (1cc66ee0f8adee80) | the projection writes back onto the owner's record | (ii) fixture, (iv), (v) |

## H3: MEASURED; the list is in the final message only.

## NOT DONE (the seat's line reached; exactly what is left)
- S: plants #183 to #193 as entries of `scripts/mutation-sweep.sh` with their manifest rows. Not begun: the script and
  the manifest must be read whole before a change, which this seat's line could not hold. The totality arm
  (`tests/lint/mutationCoverageManifest.test.js`) is red at the parent and the tip; at the tip it also wants an entry
  for `tests/security/presenceFlagsShownHouses.test.js` (plant #189's `check_caught` is its natural entry).
- The gates: `tests/lint` run whole, parent beside tip (above: 12 files red at the parent, 15 at the tip; the three
  more are the registers H1 moves). `tests/security`, `tests/domain` in four shards, `tests/generators` whole,
  `tests/components` and the build with its size gate: not run.
- W: not begun.

## WHAT CHANGED, FILE BY FILE
- `src/domain/facts/institutionFlags.js` (new), `src/generators/priorityHelpers.js`: H1.
- `src/domain/display/veilWithheld.js`, `tests/security/presenceFlagsShownHouses.test.js` (new): H2.
- This file. No golden, register or stored figure re-recorded.

# FEED-CURE 7 — STATE

## Seat taken

- Seat: FEED-CURE 7, builder of the sixteenth chair.
- Branch: `lane/feed-cure-2026-12-06` (the only branch this seat pushes; no pull request).
- HEAD on taking the seat: `267f969bba` (FEED-CURE 6's close).
- Hour: 2026-12-06 23:30 UTC.
- Plants numbered on from #194.
- Order: H4, the registers (moved rows), the gates parent `f6cf97155b` beside tip.

## PAUSED (2026-12-06 23:32 UTC, on the owner's order relayed by the chair: weekly usage at 95%)

### Done
- Seat taken at `267f969bba` (fast-forward of the local branch to the lane's tip; no other change), STATE heading pushed (d94597fb).
- Set-up: `npm ci` green here (no dependency changed).
- H4, THE MAKERS READ (by reading the source; the classification is CONFIRMED by the cited lines, nothing executed):
  the five values the chair named by message are all made by `src/generators/safetyProfile.js :: generateSafetyProfile`
  (four) and its `flags: stress` from `src/generators/priorityHelpers.js :: getStressFlags` (the fifth's pair). Each
  maker reads the influence figures of `getInstFlags` (which weigh every house), so by the ruling's form NO value is
  changed and each joins the figures' named limit (a town's condition reflects every house in it). The lines that read
  them: `const safetyRatio = flags.militaryEffective / Math.max(8, flags.criminalEffective);`;
  `const baseShadowPercent = Math.round(Math.max(0, (flags.criminalEffective - 25) / 3));`;
  `const arcaneCond = flags.magicInfluence >= 52 && flags.criminalEffective >= 58;`; the guard line's branches on
  `flags.militaryEffective`. Which value is which, and one nuance for the chair to rule, are in the final message only.
- No source, test or register changed by this seat. Nothing staged.

### Left (exactly)
1. H4: measure whether the guard line's maker reproduces its stored value over the births (the measurement the chair
   asked for; the class is already the named limit by the line above). Since no value is cured, proofs (i)-(v) and plants
   from #194 have nothing to bite: the chair rules whether H4 closes as "all named limit" or wants an arm.
2. THE REGISTERS: move the rows of `tests/lint/{defenceFactReaders,factLayers,presumedThings}.walker.test.js` from
   `src/generators/priorityHelpers.js` to `src/domain/facts/institutionFlags.js`, same counts; STOP on any rise.
   Resume: `sh scripts/gate-tail.sh npx vitest run tests/lint/defenceFactReaders.walker.test.js` (and the other two), red
   at the tip; move; green.
3. THE GATES, parent `f6cf97155b` beside tip, each to its own file: `tests/security`, `tests/domain` (four shards,
   background), `tests/generators`, `tests/lint`, `tests/components`, the build with its size gate. None run.
