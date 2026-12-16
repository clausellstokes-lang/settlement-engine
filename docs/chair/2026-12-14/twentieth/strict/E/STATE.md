# STRICT E: STATE (the Compendium's frame; lane `lane/strict-e-2026-12-16`)

Seat: STRICT E 1, seated 2026-12-16 by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Base:
`eafdbfab9d96666a04d208396e4716a8e28afa3b` (THE THIRD MERGE, the tip of `lane/fifth-join-2026-12-13`). Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-E-COMPENDIUM.txt` with `START-STRICT-PASS.txt` beside it (record at
`ad15975d3bc18c940e1a0872cb3d8ed0f070b5d4`); sha256 of the start file matched.

## Done
1. TABLE.md (this folder): measured on the running page at 1,440 and 390; second pen read and answered (part 5).
   Pushed at 39992294ea6f585d166e5451dec6baf9186b7668 and sent to the chair.
2. THE BUILD: every REWRITTEN and GONE row of TABLE.md built (153 rows: 49 kept, 99 rewritten, 3 gone, 2 another's),
   in `src/components/CompendiumPanel.jsx`, `src/components/compendium/{CatalogTabs,CatalogHubs,RegistryHubs,
   CompendiumDashboard,CompendiumGlobalSearch,CompendiumRoll}.jsx`, `src/lib/seoCompendium.js`,
   `src/domain/compendium/searchIndex.js` (the result categories only) and `src/styles/compendiumPage.css` (one rule:
   the fields' visible labels, `.cx-field-label`, display and margin only; no size, no ink). Two rows drafted and not
   built, each in the table: 74 ("pop." is the site's word) and 77 (a guard pins its keys).
   The 63 test files that pin the Compendium and the app-voice walker: every red is one of the six base reds, their
   messages identical to the base's.

## Reds on the base, before any change of mine (TO FIX AFTERWARDS, not mine)
Of the 63 test files that pin the Compendium (and the app-voice walker), six were red on the base:
`tests/components/doorSites.walker.test.js`, `tests/components/washWrapper.test.jsx` (4),
`tests/copy/voiceMechanics.test.js` (2), `tests/lint/negativeAssertionAnchor.walker.test.js`,
`tests/lint/observedShapeReaders.walker.test.js` (6), `tests/security/houseDescReadCensus.test.js` (the census's
pinned total). `tests/lint/appVoice.walker.test.js` green on the base.
`npm run check:tail` (once, before the build's push, at b00f9aa0d9ced9934e26abd62041b5600216e052): exit 1 at its third
step, `validate:packets`, on files this lane never touched (`DA-A4` symbols missing from
`src/components/settlement/VersionsTab.jsx`; `EM-D0c` from `src/components/primitives/BottomSheet.jsx`): TO FIX
AFTERWARDS, not mine; the gate stops there, so its later steps were not reached by this run.

## For the chair
- Part 4 of the table: the custom content forms behind the shut door, not built (COMMON 16 (b)).
- Part 3: the catalogue's lines that speak the machinery, unchanged.
- The address `/compendium/neighbours` keeps its British spelling (an address, not a line).

## SIGNED BY THE SEAT (N-96)
- The forms behind the shut door listed and not built (the cheaper honest reading).
- Pins moved with their strings, each in the same commit (old beside new in the diff): `compendiumGlobalSearch`
  (the field's label, the empty line), `compendiumSearchWords` (the box is read by its visible label; placeholder now
  empty), `compendiumTierEntryAnchor`, `compendiumTierWord`, `compendiumSearchDrift` (category "Tier" to "Size"),
  `doorsGuideRegistryHubs` (the living world's lead), `compendiumMapCalamity` ("k-factor" to "rebuild cap"),
  `seoCompendium` (entry title "<term>: ...", the category in brackets), `catalogTabsRestore` (the empty line),
  `compendiumHubs`, `compendiumHubNavigation`, `compendiumPanel.smoke`, `compendiumInstitutionSearch`,
  `compendiumLivingCompletions` and `compendiumGrammar` (headings, notes, labels, "Back to the Compendium").
- Search pins whose results moved because the words moved (`compendiumGrammar`): Economy "surplus" (the note no
  longer says it: 3 classes to 2); Operations "undo" (every row now says whether it can be undone: 3 rows to 78) and
  "reversible: 17" re-aimed to "can be undone: 17"; Living world "axes" to "strains" (the nine pressures), "lit in: 19"
  to "runs in: 21" (the 19 lit lines and the 2 dormant ones), "dormant: 2" to "no preset: 2"; Calamity "k-factor" to
  "rebuild cap" (the same three bands); the link followed from "Momentum" is the preset's name, not its key.

## FOR THE OWNER'S SIGNING
- `tests/ui/compendiumGrammar.test.jsx`, the Size and region page's words pinned by length and sha256: old 2,149
  characters, `d750cfe16df5491f3837a409defd3310238e1afc50c5ffedf7f8ed7baf27badf`; new 2,160,
  `6ced15a7e51f947d23632f734331a7d1f3d6d69d9296fd58f3a609c4909d1ca4` (rows 73, 75, 76, 79, 80).

## Optional follow-ups (named, not built)
- A section page's search that finds nothing shows nothing (row 44): a line there would be new behaviour.

## The chair's rulings on the table (message of 04:46 UTC on 2026-12-16)
(1) Row 72 mine, the one key `VIEW_DESCRIPTIONS.compendium` in `src/lib/seo.js`: BUILT, 113 characters. Row 2 (the
landing's own description, the same page) given the same line (N-96 (b), the cheaper honest reading: one page, one
description). (2) Part 2 goes to a look seat. (3) Part 3 not changed in this pass. (4) Part 4 not built. (5) The R1
rows and the six base reds as listed.

## The chair's reading of the build (message of 05:13 UTC): ACCEPTED, two mends
(1) MENDED: `tests/ui/compendiumGrammar.test.jsx`, the Living world search pin: six checks had been written on one
line behind a comment, so five did not run. Each now stands on its own line, its note above it; all run and pass, no
count moved ("intensity" 7, "the" 51, "goal" 0, "surplus" 0, as on the base). No other test line of this lane holds code
behind a comment (checked over the lane's whole test diff). (2) Rows 2 and 72: already one line in both places at
f44b0f45, "Every list a settlement is forged from: its sizes, institutions, trade, powers, faiths, stresses, and
calamities." (113 characters); no test pins either line. (3) SIGNED by the chair: the page-words pin, 2,149 to 2,160.

## For the chair, added at the build
- Row 77 drafted, not built (the guard `compendiumMonsterThreat` pins the three keys in the note).
- Row 152: the global search's "Exports & Imports" result keeps its word (its id is an address).
- Row 153: the Guide's link "My Custom Content" (unit of the Guide; door shut).

## RESUME PLAN (for a successor on another account)
1. `git fetch origin lane/strict-e-2026-12-16` and stand at its tip; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the
   start file, START-STRICT-PASS, and the chair's file X-10 and newer.
2. The build is pushed (see Done). If it were not: build every REWRITTEN and GONE row of TABLE.md in the files it names
   (`src/components/CompendiumPanel.jsx`, `src/components/compendium/{CatalogTabs,CatalogHubs,RegistryHubs,
   CompendiumDashboard,CompendiumGlobalSearch}.jsx`, `src/lib/seoCompendium.js`, `src/domain/compendium/searchIndex.js`,
   `src/styles/compendiumPage.css` for the fields' visible labels), moving each pin with its string; run the 63 test
   files named by `grep -rlE "CompendiumPanel|compendium/(CatalogTabs|RegistryHubs|CatalogHubs|CompendiumDashboard|
   CompendiumGlobalSearch|CompendiumRoll)|seoCompendium|searchIndex\.js|institutionSearchEntries" tests` and the
   app-voice walker; only the six base reds may stay red; then `npm run check:tail` once, push, one close line.
