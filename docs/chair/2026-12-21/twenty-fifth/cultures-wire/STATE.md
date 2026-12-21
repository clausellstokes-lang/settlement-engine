# CULTURES WIRE 1: STATE

Lane `lane/cultures-wire-2026-12-21`, cut from `lane/names-wire-2026-12-21` at `3989844f825441ea3c6f7678d875c1dae6d8e12a`
(names-wire stood there at the start). Sources: `lane/cultures-2026-12-21` at `0983f75319965abff7d4d1706d54520c8350e363`.
Keys: `west_african` ("West-African-inspired"), `east_african` ("East-African-inspired").

## RED ON THE BASE (before anything was touched, 19:47 UTC)

- `tests/data/namingDecontamination.test.js` "pool sizes are preserved": east_asian femaleNames is not 84 (the names-wire
  lane's own wiring; not this lane's).

## THE MEASURE (step 0, on the base)

| # | holds a culture | file :: table | a key it lacks | this lane |
|---|---|---|---|---|
| 1 | the random draw | `src/data/worldFactOptions.js :: CULTURES` (11, by `rng.pick`) | n/a | NOT CHANGED (ruling a) |
| 2 | the form's choice | `src/components/ConfigurationPanel.jsx` over `CULTURE_PROFILE_KEYS` (profile order) | not offered | grows by the two profiles |
| 3 | the gallery filter, labels | `src/components/gallery/galleryUtils.js :: CULTURE_OPTIONS, CULTURE_LABELS` (from CULTURES) | not offered; label prints the key | a chosen list: the 11 then the two |
| 4 | the editor's culture pool | `src/domain/edit/pools.js 'worldFact.culture'` (CULTURES) | not offered | the chosen list |
| 5 | the profile | `src/data/cultureProfiles.js :: CULTURE_PROFILES` | `resolveCultureProfileKey` -> 'mixed' | two profiles |
| 5b | the blend's two draws | same, `materializeCulturalIdentity` picks over `CULTURE_PROFILE_KEYS` | n/a | held to the 11 (a stored mixed town must not move) |
| 6 | given names, second names, town halves, role titles | `src/data/namingData.js :: NAMING_DATA` | -> germanic | two entries |
| 6b | the blend's name draw | `src/generators/npcGenerator.js :: CULTURE_KEYS` (keys of NAMING_DATA) | n/a | held to the 11 |
| 7 | the name forms | `src/data/people/nameFormRows.js`, `src/generators/people/nameMaker.js` | today's rule (given + second) | two rows; the West in two blocks (Hausa, Yoruba) keyed by the birth |
| 8 | office titles by size | `src/data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES` | base ladder / today's | see NOT BUILT (one culture, two peoples) |
| 9 | face honorifics | `src/data/faceHonorifics.js :: FACE_HONORIFICS_BY_CULTURE` | the registry | as 8 |
| 10 | house words | `src/data/houseNamesByCulture.js` | the stored label | the faith's three cells; the highland's two |
| 10b | renamed houses' lines, role words | `houseNameLinesByCulture.js`, `houseRoleWordsByCulture.js` | none / the stored | written only where 10 renames |
| 10c | the door's culture list | `src/domain/display/churchLinesElsewhere.js :: EVERY_CULTURE` (by hand) | a form not listed | the two keys (the security case's list) |
| 11 | church words | `src/domain/display/churchWordCultures.js` (six European) | neutral words | nothing |
| 12 | staple | `src/generators/stapleOf.js :: STAPLE_LEANINGS` | bread grain | nothing (ruling 5) |
| 13 | faction goods | `src/generators/demandProfile.js :: FACTION_DEMAND` | to be read at the build | where a table must hold |
| 14 | arrival lines | `src/data/arrivalProse.js` | to be read at the build | the profile's lines |
| 15 | traditions' words | `src/data/traditionCorpus.js :: TRADITION_CULTURE_FLAVOR` | to be read at the build | three words |
| 16 | quick guide's scope | `src/domain/summary/settlementQuickGuide.js` | to be read at the build | one line, its article |
| 17 | fact vocabulary | `src/domain/facts/factVocabulary.js :: CULTURE_WORDS` | n/a | the two keys |
| 18 | the compendium | `scripts/generate-compendium-data.mjs`, its generated file | n/a | NOT BUILT (not named) |

WALKER CASES THAT PIN THE COUNT OR THE LIST (re-aimed, a file a commit): `tests/components/gallery/facetAlignment.test.js`
(CULTURE_OPTIONS 11), `tests/data/cultureOfficeTitles.test.js` (11 keys), `tests/domain/cultureProfiles.test.js` (11),
`tests/domain/editPools.test.js` (culture pool 11), `tests/domain/settlementQuickGuide.test.js` (11, and its scope
digest), `tests/pdf/headlinesStanding.walker.test.js` (its own list of 11, read at the build). 109 test files read a
culture list; the rest walk it without a count and are run by name at each step.

## BUILT

- (none yet)

## NOT FOUND

## NOT BUILT

## FOR STRIKING

## SIGNED BY THE SEAT (re-aims)

## RESUME PLAN

1. Read the seating page (record branch, `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-CULTURES-WIRE-1.txt`) and this file.
2. Step 1, the West: keys and labels; ruling (a) case red first; Hausa, Yoruba rows; profile lines; walkers green.
3. Step 2, the East (highland). Step 3, the samples.
