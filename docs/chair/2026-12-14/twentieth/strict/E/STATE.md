# STRICT E: STATE (the Compendium's frame; lane `lane/strict-e-2026-12-16`)

Seat: STRICT E 1, seated 2026-12-16 by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Base:
`eafdbfab9d96666a04d208396e4716a8e28afa3b` (THE THIRD MERGE, the tip of `lane/fifth-join-2026-12-13`). Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-E-COMPENDIUM.txt` with `START-STRICT-PASS.txt` beside it (record at
`ad15975d3bc18c940e1a0872cb3d8ed0f070b5d4`); sha256 of the start file matched.

## Done
1. TABLE.md (this folder): measured on the running page at 1,440 and 390; 151 lines; second pen read and answered
   (part 5).

## Reds on the base, before any change of mine (TO FIX AFTERWARDS, not mine)
Of the 63 test files that pin the Compendium (and the app-voice walker), six were red on the base:
`tests/components/doorSites.walker.test.js`, `tests/components/washWrapper.test.jsx` (4),
`tests/copy/voiceMechanics.test.js` (2), `tests/lint/negativeAssertionAnchor.walker.test.js`,
`tests/lint/observedShapeReaders.walker.test.js` (6), `tests/security/houseDescReadCensus.test.js` (the census's
pinned total). `tests/lint/appVoice.walker.test.js` green on the base.

## For the chair
- Part 4 of the table: the custom content forms behind the shut door, not built (COMMON 16 (b)).
- Row 72: `VIEW_DESCRIPTIONS.compendium` in `src/lib/seo.js` is the shared head file's, drafted only.
- Part 3: the catalogue's lines that speak the machinery, unchanged.
- The address `/compendium/neighbours` keeps its British spelling (an address, not a line).

## SIGNED BY THE SEAT (N-96)
- The forms behind the shut door listed and not built (the cheaper honest reading).

## FOR THE OWNER'S SIGNING
(none yet)

## Optional follow-ups (named, not built)
- A section page's search that finds nothing shows nothing (row 44): a line there would be new behaviour.

## RESUME PLAN (for a successor on another account)
1. `git fetch origin lane/strict-e-2026-12-16` and stand at its tip; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the
   start file, START-STRICT-PASS, and the chair's file X-10 and newer.
2. If the build is not yet pushed: build every REWRITTEN and GONE row of TABLE.md in the files it names
   (`src/components/CompendiumPanel.jsx`, `src/components/compendium/{CatalogTabs,CatalogHubs,RegistryHubs,
   CompendiumDashboard,CompendiumGlobalSearch}.jsx`, `src/lib/seoCompendium.js`, `src/domain/compendium/searchIndex.js`,
   `src/styles/compendiumPage.css` for the fields' visible labels), moving each pin with its string; run the 63 test
   files named by `grep -rlE "CompendiumPanel|compendium/(CatalogTabs|RegistryHubs|CatalogHubs|CompendiumDashboard|
   CompendiumGlobalSearch|CompendiumRoll)|seoCompendium|searchIndex\.js|institutionSearchEntries" tests` and the
   app-voice walker; only the six base reds may stay red; then `npm run check:tail` once, push, one close line.
