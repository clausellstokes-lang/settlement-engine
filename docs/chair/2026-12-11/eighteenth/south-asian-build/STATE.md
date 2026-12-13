# SOUTH ASIAN BUILD 1: STATE

- **`git rev-parse HEAD` at seating:** `b76ae5b5f494dc3a63efa23dfe89b5daff378fc9` (SOUTH ASIAN MEASURE 1's close on
  `lane/south-asian-measure-2026-12-12`, read by name; checked letter for letter at 00:35 UTC on 2026-12-13).
- **Seat:** SOUTH ASIAN BUILD 1, a builder seat of the eighteenth chair (the chair is session_01FE9mEvDwhxtZM1uJx4E9Mh).
- **Branch:** `lane/south-asian-build-2026-12-13`, made at that commit; absent on the remote at seating. Pushed only by
  `git push origin HEAD:refs/heads/lane/south-asian-build-2026-12-13`, from the repository's own checkout.
- **Record read:** `lane/chair-2026-11-08` at `ef6dda1517a014c7a18e9ee719f83fa331d44727`: COMMON-EIGHTEENTH, the start
  file, E-146 point 5, E-150; the measure's REPORT and STATE on this branch.
- **Written:** 00:46 UTC on 2026-12-13 (STEP 1).

## STEP 1, THE BASE (00:36 to 00:46 UTC)

| gate, by name through `sh scripts/gate-tail.sh` | figure at the base |
|---|---|
| `npm run typecheck:ratchet` | exit 0; 167 errors, ceiling 167 |
| `npm run typecheck:domain:strict` | exit 0; 1113 errors, ceiling 1113 |
| `npm run lint` | exit 0; 0 errors, 40 warnings |
| `tests/lint/presumedThings.walker.test.js`, `tests/lint/presumptionClasses.walker.test.js` (the start file names the second `presumptionClasses.test.js`; the file is `.walker.test.js`) | 2 files, 61 tests, all green |
| the held tests, 31 files (below) | 30 files green; 300 passed, 2 skipped, 1 failed |

THE HELD TESTS, found by search for the files the units touch: `tests/domain/display/institutionDescShown.test.js`,
`institutionDescChurchTwins.test.js`, `chainNeedCultureWord.test.js`, `townOffers.test.js`, `townOffersOwn.test.js`,
`townOffersPlayers.test.jsx`; `tests/domain/institutionDisplayName.test.js`; `tests/data/faceHonorifics.test.js`,
`faceHonorificsGender.test.js`, `faceHonorificsHolder.test.js`, `stressTypesMeta.test.js`, `namingDataCharset.test.js`,
`cultureTrueFallbacks.test.js`; `tests/domain/crisisCast.test.js` and its five siblings (`DefenceHome`, `Edit`,
`Findings`, `ReaderRows`, `SeatAndAccess`); `tests/generators/structuralValidatorDeterminism.test.js`,
`servicesGeneratorTierSentinel.test.js`, `governanceNarrative.test.js`, `foodwaysCultureLineHolds.test.js`;
`tests/domain/cultureProfiles.test.js`; `tests/build/cultureProfilesLazy.test.js`;
`tests/pdf/pdfCureInstitutionsStrip.test.jsx`, `townOffersPdf.test.jsx`; `tests/components/cultureTrueGrid.owner.test.jsx`,
`.players.test.jsx`, `.sex.test.js`; `tests/lint/institutionLabelSeam.census.test.js`.

THE ONE RED AT THE BASE: `tests/data/faceHonorificsHolder.test.js` > "MOVE (every row) ... the line does not open on
the old word", 1 of 7 cases: `r2r-city-3`, the foundling-mother's face, "expected undefined to be 'male'". A banked
birth's row; no unit of this seat touches it. Named nowhere on the record at 00:46 UTC. The base's.

## UNITS

| unit | state |
|---|---|
| U1 the church words' remaining writers | next |
| U2 the meat line | |
| U3 the estate and government words | |
| U4 the naming list | |
| U5 the profile's promises | |
| U6 the food words | waits on STAPLE BUILD 1's word unit |
| U7 the owner's pictures | |

## VISIBLE WORDS CHANGED (old beside new)

None yet.

## FOR THE JOIN

None yet.

## FOR THE OWNER'S SIGNING

Nothing yet.

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

None yet.

## RESUME PLAN

From the repository root on this branch: `npm ci`; read COMMON-EIGHTEENTH and the start file on the record, then this
file; start at the first unit not marked pushed above. The render for each proof: a base worktree outside the
repository at the seating commit with `node_modules` linked, and
`node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-render.mjs <plan.json> <out> 4` run from it and from
the tip; the plan is the measure's fresh 66 plus 12 births of each other culture of the five and 6 Germanic.
