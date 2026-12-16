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

## STRICT E 2 (seated 2026-12-16 by the twenty-first chair; successor of STRICT E 1 at its close `f05ea562`)

Seating message held; the start file's sha256 matched (`b5944252...d779`). Tip read by name at seating:
`f05ea5622f35603cdb28b71e22584395acf596c2`, equal.

### Done (E 2)
1. THE FIFTH MERGE (`e2410d99dbb0910b61603e7bc9a3ba617e631f51`) merged into the lane, no conflict, and pushed alone at
   `d26a4c334aa3a89e68420c4d2edf8040944943fe` (the hook's three gates passed). This is E 2's base.
2. TABLE.md part 6 (rows 154 to 178): part 3's lines, now this seat's, each found at its source, proved against the code
   or left with its reason; row 77 built as row 178 with its guard moved. Built in `src/domain/compendium/bandLadders.js`,
   `src/domain/compendium/catalogData.js`, `scripts/generate-compendium-data.mjs`, `src/store/operationRegistry.js` (two
   descriptions), `src/components/compendium/CatalogTabs.jsx` (two lines), `src/components/compendium/CatalogHubs.jsx`
   (the kinds' bodies, the terrains' links); the catalogue regenerated by `npm run gen:compendium-data`, never edited by
   hand. Part 4 not built, as ruled.
3. ORDER SLIPPED, NAMED: the second pen was set after the build was made, not before it (START-STRICT-PASS G 15). Its
   marks are answered in the table and any taken mark built before the push.

### Reds on E 2's base `d26a4c33` (TO FIX AFTERWARDS, not mine)
Run by name on a worktree of the base: `tests/components/doorSites.walker.test.js` (1), `tests/copy/voiceMechanics.test.js`
(2), `tests/joins/crisisTripleSync.test.js` (1), `tests/lint/launchPillHostWrap.walker.test.js` (1),
`tests/lint/negativeAssertionAnchor.walker.test.js` (1), `tests/security/houseDescReadCensus.test.js` (1, the census's
pinned total), `tests/ui/aboutManifesto.test.jsx` (1, the counts read from the catalogue),
`tests/docs/compendiumDataFreshness.test.js` (2: THE CATALOGUE WAS STALE ON THE BASE: the operation `setBookmarksSide`,
added to `src/store/operationRegistry.js` by another lane at `fa60f349`, was never regenerated into it).
`tests/lint/observedShapeReaders.walker.test.js` (6) red on my tree as on E 1's base, not run on this base (150 s).

### The one regenerated entry: SIGNED BY THE CHAIR (07:17 UTC on 2026-12-16), moved after proof
Regenerating the catalogue (as the seating orders) cured the freshness test's two base reds and brought in the one
entry `op-setbookmarksside` ("Choose the side of the dossier bookmarks", class mechanical, no undo token), added to
the registry by another lane at `fa60f349`. PROVED to be that entry alone: the census's reached list differs from its
pin by that row only (the ruled rename `op-generatesettlement` aside, which the test already maps); the sitemap's diff
is that one address; the shown mechanical count is 59 without it. Each pin moved, old beside new:
- `tests/ui/compendiumEntryCensus.base.json`: count 556 to 557; `bySection.operations` 158 to 159; the entry inserted
  after `op-importaccountdata` (the index's own order); its anchor added to `anchors.operations` (sorted).
- `public/sitemap.xml`: regenerated by `node scripts/generate-sitemap.mjs`; one `<url>` added,
  `/compendium/op-setbookmarksside`.
- `tests/ui/compendiumGrammar.test.jsx`, signed by name: Operations filters "Mechanical (59)" to "(60)"; Operations
  search "undo" 78 to 79 (its row prints "Cannot be undone"); A to Z search "war" 23 to 24 (filed under C beside "Cold
  War").
- FOUND AFTER THE SIGNATURE, the same entry, moved under it and N-96 (a), FOR THE CHAIR'S READING: they stood behind
  the signed checks in the same loops, so they surfaced only once those passed: Operations search "the" 60 to 61 and A
  to Z search "the" 110 to 111 (its name "Choose the side ..."); Operations search "settlement" 37 to 38 (its line, "a
  settlement's page"); Operations search with keys shown, "receipt" 78 to 79 (every row prints its keys).
`tests/ui/aboutManifesto.test.jsx` stays red (red on the base; About's surface, not mine): TO FIX AFTERWARDS.

### The gate (E 2)
`npm run check:tail` once before the build's push, at `da504868` (the build): exit 1 at its third step,
`validate:packets`, on files this lane never touched (`DA-A4` symbols missing from
`src/components/settlement/VersionsTab.jsx`; `EM-D0c` from `src/components/primitives/BottomSheet.jsx`), as at E 1:
TO FIX AFTERWARDS, not mine; its later steps not reached. The tests that read the catalogue and the touched files (88
files by name) and `tests/lint/appVoice.walker.test.js`: only the reds listed above stand red; the app-voice walker
green, its register unchanged.

### SIGNED BY THE SEAT (N-96), E 2
- Pins moved with their strings, each in the build's commit, old beside new in TABLE.md part 6:
  `compendiumMonsterThreat` (both moved cases, neither weaker), `compendiumGrammar` (the calamity kinds' and terrains'
  rows, the link followed from "riverside", the Neighbors search "the" 4 to 6 and "settlement" 4 to 5, the page-words pin listed below for the owner).
- Chosen between honest readings (16 (b)): a Patron row keeps "client-dependent" (only "generating" replaced, since
  which side is the client is not settled by the two lines); the operations' custom-content descriptions left as they
  stand (not proved in this sitting) rather than reworded on a guess; the stale operation's pins first left red, then moved on the
  chair's signature (above).

### FOR THE OWNER'S SIGNING (E 2)
- SIGNED BY THE CHAIR at 07:17 UTC. `tests/ui/compendiumGrammar.test.jsx`, the Size and region page's words by length and sha256 (row 178): old 2,160,
  `6ced15a7e51f947d23632f734331a7d1f3d6d69d9296fd58f3a609c4909d1ca4`; new 2,135,
  `8ba4ccc8ae3f5e536a7469a9b62a8b0e306863ff2a15090c0502a0660e912bd1`.

### For the chair (E 2)
- Rows 169 and 170 (the living world's system "The peace engine" and preset "Full Simulation"): another surface prints
  them (the campaign's rules dialog). Row 174: the operations' labels print in the Surveyor's cards (unit K's surface).
- Row 157 and row 164 WERE UNTRUE and now say what is true (the chain's collapse; a neutral neighbor's rare power).

### PHASE A of the chair's unit of 10:09 UTC (the Compendium against the merged site): TABLE part 7, rows 179 to 194
Read on `828f1782`; no source changed. PHASE B waits for the chair's word: build rows 182, 186 to 189, 191 and 192 at
their sources, regenerate, run the catalogue's tests by name; then the close line.

### PHASE B of part 7, BUILT on the chair's word of 10:15 UTC
Rows 182, 186 to 189, 191, 192 as drafted, and the three labels the chair made this seat's: "Import a Gallery
settlement", "Clear a neighbor", "Named travelers on the roads" (sources `src/store/operationRegistry.js` :130, :458,
`scripts/generate-compendium-data.mjs` :121, and the files rows 186 to 192 name); the catalogue regenerated; the sitemap
unchanged (no address moved). "a gallery-imported entry" kept, as ruled. PINS MOVED: `tests/ui/compendiumEntryCensus.base.json`,
the three entries' names (old "Named travellers on the roads", "Import a gallery settlement", "Clear a neighbour"; new as
above); no other pin read these lines; no ceiling moved. THE FLAG, RULED at 10:28 UTC and BUILT: the power's rename
description, "any neighbouring settlement" to "any neighboring settlement" (`operationRegistry.js`); no pin read it.
TESTS by name, 122 files (the catalogue's readers, the Surveyor's tests, the app-voice walker): every red is a base
red; four files red on the lane's tip before this change and not mine, TO FIX AFTERWARDS:
`tests/components/createFirstScreen.guards.test.jsx` (12), `tests/components/surveyorInterpretApplyPanel.test.jsx` (1,
its reproducibility line), `tests/ui/createModeAsksBeforeDiscard.test.jsx` (1), `tests/ui/wizardBackOrigin.test.jsx` (1).

### The chair's rulings of 10:28 UTC
Part 7's build ACCEPTED at `e572cc43` for the ninth merge. Rows 169 and 170 STAY (each name one of a set). Row 174: part 8
of the table first (old beside new, where each line prints, the pins), pushed alone; BUILD ONLY AFTER THE CHAIR RULES IT.
PART 8 WRITTEN (rows 195 to 209) and pushed at `0376a7ca`; RULED at 10:37 UTC (197 "Keep an older campaign's custom
content"; 201 without the save's clause; the rest as drafted) and BUILT in `src/store/operationRegistry.js`, the
catalogue regenerated, the sitemap unchanged. PINS MOVED: the entry census's five names, old beside new as part 8 has
them (197 with the ruled word). FOUND AND MOVED WITH THE LABELS, each proved, FOR THE CHAIR'S READING (the chair named
only the census): `compendiumGrammar` Operations search "settlement" 38 to 39 (row 199's label holds "settlement"); A
to Z "trade" 41 to 42 (row 199's label leaves P for S, which holds "Set trade-good choices"); A to Z "the" 111 to 109
(P, now Plague of Beasts and Patron, holds no "the" and hides whole, minus 3; S gains one). No ceiling. TESTS by name
(36 files: the 22 that read the registry, the Surveyor's, the catalogue's readers, the app-voice walker): green but
`surveyorInterpretApplyPanel` (1) and `crisisTripleSync` (1), both red on the lane's tip before (listed).

### The read-only check on the tenth merge, and its finding BUILT (the chair's rulings of 17:43 and 17:46 UTC)
CHECKED on `bee38c692d10f8d1583fa44f755318dc8404be5c`: my three builds in it; the catalogue fresh; one red, a true
finding: Create now prints "Regional threat" and the arms "Safe heartland", "Active frontier", "Embattled region"
(`ConfigurationPanel.jsx` :461 to :466). RULED AND BUILT on a merge of the tenth into this lane (`73dec6fc`): Create's
words letter for letter in the Tiers page's three rows and its note (`CatalogTabs.jsx` :41, :65), the search index's
three entries (`searchIndex.js` :104 to :106) and the six Powers conditions (`catalogData.js`); the catalogue
regenerated (freshness green); the sitemap unchanged. PINS MOVED, old beside new: `compendiumMonsterThreat`
DISPLAY_NAMES (Title Case to Create's sentence case; the note's line; a new check that the note names the control as
Create prints it; the conditions' threat words now matched without regard to case, so no capital slips past);
the census's three threat names; `compendiumGrammar` the threat rows' names (:288) and the Size and region page-words
sha (`8ba4ccc8...` to `a7bb0dd2...`, the length 2,135 unchanged). TESTS by name, 25 files: 166 of 166 green.

## RESUME PLAN (for a successor on another account; E 2's, current at each push)
1. `git fetch origin lane/strict-e-2026-12-16` and stand at its tip; read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the
   start file, START-STRICT-PASS, E 2's seating message (`seats/` beside COMMON-TWENTY-FIRST), and the chair's file X-7
   and newer, the orders `orders/ORDER-*-STRICT-E-2.txt` above all.
2. Every unit ordered to this seat is BUILT and pushed: part 6, part 7, the spelling, part 8, and the threat names
   (above). The lane holds the tenth merge. No unit is open.
3. Read the chair's file for any newer order naming this seat; build only what an order names, on a merge of the
   merge it names, moving each pin with its string and listing it old beside new; run the Compendium's tests by name
   (`ls tests/ui/compendium*.test.jsx tests/components/compendium*.test.jsx`, the freshness, census, sitemap and
   app-voice tests); push by the explicit refspec; one line to the chair.
