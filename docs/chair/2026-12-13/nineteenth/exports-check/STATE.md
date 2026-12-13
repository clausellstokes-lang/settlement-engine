# EXPORTS CHECK 1: STATE

A READER seat of the nineteenth chair (COMMON point 13). It changes no source and no test and rules nothing. It reads
every sentence a person can reach in an export for a closed thing named or promised while its door is closed.

STATE LINE: branch `lane/exports-check-2026-12-13`, made at `32e27953b207cbc64fe6267f34476818f3d6e185` (the tip of
`lane/doors-cures-2026-12-08`, read by name at 15:28 UTC on 2026-12-13, equal letter for letter). The chair's record
`lane/chair-2026-11-08` stood at `bd6e1bb872d3`; the start file's sha256 there is `39fc5d3471...49a7a9c0`, equal to the
seating message's. `npm ci`: exit 0. Seated 15:28 UTC on 2026-12-13. No pull request, ever.

## STEP 1: THE BASE (written 15:33 UTC)

### THE DOORS, as the doors' lane gives them

The one place in the code: `src/lib/underDevelopment.js`, `CLOSED_DOORS` (lines 38 to 47), asked by `doorClosed(name)`
(line 54). All four are closed in this release (COMMON point 10):

| door | name in code | what is behind it |
|---|---|---|
| the Realm | `DOOR.REALM` = `realm` | the Realm page, views `realm` and `map` (`src/AppViews.jsx:177`); with it the living world: the map, advances and world pulses, the world clock, sieges and wars between towns, rumors that travel, the Chronicler's Letter, the Auspice, the realm pantheon |
| custom content | `DOOR.CUSTOM_CONTENT` = `custom-content` | the Compendium's custom content page (`CompendiumPanel.jsx:365-369`); a library's definitions, packs and their effects on a town |
| shared maps | `DOOR.SHARE_MAPS` = `share-maps` | the Gallery's Maps tab (`GalleryPage.jsx:199-200`) |
| shared campaigns | `DOOR.SHARE_CAMPAIGN` = `share-campaign` | the Gallery's Campaigns tab and a campaign's party link (`GalleryPage.jsx:119-120, 204`) |

THE MARK: the two words "Under development" (`src/components/UnderDevelopmentMark.jsx`, copy key
`doors.underDevelopment`, `src/copy/en.js:2035`). It is a page component: no export imports it.

A SECOND GATE, NOT A DOOR: every export control asks `exportsOpenFor` (`src/components/primitives/exportLaunchGate.js:28-30`,
through `LaunchGatedExport.jsx`). Before launch an export works only for a staff account; at launch
(`VITE_PURCHASES_OPEN=true`, `src/lib/launchGate.js`) it opens for everyone while the four doors stay closed. So every
row below is read as a person meets it at launch, with the doors closed. Nothing has shipped: no one holds older data.

### THE EXPORTS, as the code has them

| # | export | entry point (file) | reached from | prints sentences? |
|---|---|---|---|---|
| E1 | the settlement's PDF (and its variants) | `src/utils/generateSettlementPDF.js`, rendering `src/pdf/SettlementPDF.jsx` in `src/utils/pdfRender.worker.js` | a saved town's Export Dossier (`SettlementDetail.jsx:435`), the Library card (`SettlementCard.jsx:168`), a draft (`ExportDraftButton.jsx:65`), the one-dossier purchase page (`SingleDossierSuccessPage.jsx:187`) | YES |
| E2 | the JSON of saved towns | `src/hooks/useLibraryBulkSelect.js:98-127` through `filesWithoutSeeds` (`src/lib/exportSeedStrip.js`) | the Library's bulk "Export JSON" (`BulkActionBar.jsx:151-155`) | stored sentences only |
| E3 | the account's JSON ("Export my data") and its service-records file | `src/lib/accountData.js` (`downloadAccountExport`, 573-622), `src/lib/operatorMessageExport.js` | Account, Data and privacy | stored sentences only |
| E4 | the campaign's PDF | `src/utils/generateCampaignPDF.js` | a campaign folder, "Books and export", Campaign PDF (`CampaignFolder.jsx:277-284`) | YES |
| E5 | the World Book and the Player Book | `src/utils/generateWorldBook.js`, modes `dm` and `player` | the same menu (`CampaignFolder.jsx:261-276`) | YES |
| E6 | the Foundry VTT module (a zip of journal JSON) | `src/foundry/generateFoundryModule.js` | the Export sheet beside the PDF (`SettlementDetail.jsx:426-427`; flag `foundryExport`, default on, `flagRegistry.js:120`) | YES |
| E7 | the share card (a PNG) | `src/lib/shareImage.js` (`downloadShareCard`) | a saved town's share image (`SettlementDetail.jsx:467-481`) | YES (text drawn on the picture) |
| E8 | the Summary tab's copied lines | `src/components/new/SummaryTab.jsx:165` | the Summary tab's copy control | YES |
| E9 | the import-recovery file | `src/components/settlements/StructuredCampaignReconciliation.jsx:324-328` | a structured campaign import that cannot reconcile | to be read |
| C1 | the realm map's picture | `src/lib/realmMapExport.js` via `src/hooks/useRealmMapExport.js` | `WorldMap.jsx:719`: the Realm page, CLOSED | behind the Realm door |
| C2 | the timelapse JSON | `src/components/map/TimelapsePanel.jsx:71-72` | `RealmInspector.jsx:703`: the Realm page, CLOSED | behind the Realm door |
| C3 | the Chronicler's Letter (.txt) | `src/components/map/ChroniclersLetterPanel.jsx:40` | `DmScreen.jsx:133-135`, mounted only while `realmOpen` | behind the Realm door |
| C4 | a custom content pack (.json) | `src/components/compendium/ContentPackBar.jsx:61-65` | the custom content page, CLOSED | behind the custom content door |
| N1 | the town scene's portrait (PNG) and model (GLB) | `src/lib/townScene/townSceneExport.js` | NO control imports it | not reachable |
| N2 | the world export format | `src/lib/worldExport.js` | no module under `src` imports it | not reachable |
| S1 | the admin panel's user JSON; the Surveyor's copied corpus | `AdminUsersPanel.jsx:62-68,174-175`; `CorpusFactoryPanel.jsx:116` | staff only | staff only |

Copies of a URL (`ShareToGallery.jsx`, `MapShareEditor.jsx`, `galleryUtils.js`, `RealmMobileGate.jsx`) and of an
account number (`ReferralRedeemBlocks.jsx`) carry no sentence.

## THE ORDER (the start file's): row 15; then E1, E2 (with E3), E4, E5, then E6 to E9.

## STEP 2: ROW 15 (written 15:47 UTC): READ BY BOTH WAYS

The tool (`tools/exportText.tool.jsx`, run by `tools/vitest.tools.config.mjs`; `tools/searchClosed.mjs`; the towns in
`tools/TOWNS.md`) made 16 World Books (4 campaigns x 2 faces x 2 faith states) and 8 campaign PDFs, by the exports'
own entry points. Rows X1 and X2 in `REPORT.md`: "THE REALM MAP" REACHED TODAY in every book, UNSURE (it names the
closed page's name over a true picture of the person's own campaign); "No settlements are bound into a realm yet." NOT
REACHED. Row 15's "NO for a customer before launch" holds only until launch (said in `REPORT.md`). The 8 campaign PDFs
and 16 books are already made for E4 and E5; they are written up in their turn.

FOUND BY READING, FOR LATER STEPS: neighbour links are made by the Library's "Link a Neighbouring Settlement" card,
which asks no door (`SettlementDetail.jsx:691-701`); whether anything open makes a neighbour is DOORS 26's measure (c),
seated 15:31 UTC (N-46). `worldState.canonizedAt`, which opens every "State of the Realm" chapter, is written only by
the Realm (`campaignSpatialCanonize.js:183`, `campaignWorldPulseDeferred.js:326`).

## THE STEPS

A successor starts here alone: read COMMON, the start file, E-51 point 5 and this file; `npm ci`; then take the first
step not marked DONE below. Every row is read twice where both are possible: by the source (file and line) and by
execution (the tool under `tools/`, on the towns `tools/TOWNS.md` names).

| step | status |
|---|---|
| 1 the base | DONE (`a7f5a9706`) |
| 2 row 15 | DONE (`4bea5bd27`): X1 (RULED LEFT, N-48 point 5), X2 |
| 3 E1 the settlement's PDF | DONE (`86376a354`): X3 to X9; 21 dossiers made by `generateSettlementPDF` itself |
| 4 E2 and E3 the JSON | DONE (`881b07c79`): X10, X11 (LEFT); THE DATA TABLE in `REPORT.md`; the `json` arm writes E2 as the Library writes it and E3 by `buildAccountExport`. A FINDING OF ANOTHER CLASS went to the chair by message before 16:02 UTC (COMMON point 7): nothing of it is in any file |
| 5 E4 the campaign's PDF | DONE (this commit): X12 (LEFT while the link card stands open), X13 (LEFT), X14 (LEFT, older data only); the 8 PDFs of the `campaign` arm |
| 6 E5 the World Book | DONE (this commit): X15 to X18 (LEFT; X18 older data only); X17's rows print a bare "-" (seen, not of this class); the 16 books of the `worldbook` arm. E4 and E5 close together: both were made at row 15 |
| 7 E6 to E9 | DONE (this commit): X19 (UNSURE), X20, X21 (LEFT); E7 by its SVG; E8 and E9 by the source alone; C1 to C4 and N1, N2 named, not reached |

## CLOSE (written 16:12 UTC on 2026-12-13)

EVERY EXPORT THE CODE HAS IS READ: E1 to E7 by the source and by execution (E7 by the SVG it rasterizes), E8 and E9 by
the source alone (each needs a browser, a click or an import session), C1 to C4 behind closed doors and N1, N2 with no
control, named and not read for words. THE TABLE: 21 rows, X1 to X21 (`REPORT.md`): LEFT 15, UNSURE 6; reached today
15, only with older data 5, not reached 1. FOR THE BUILDER, all on the chair's ruling: X3, X4, X5, X6, X12, X19.
RULED ON THE WAY: X1 LEFT (N-48 point 5), recorded; the reader agrees. A FINDING OF ANOTHER CLASS went to the chair by
message before 16:02 UTC; it is in no file.

## RESUME PLAN (for a successor, alone)

Nothing of the brief is owed. If the chair rules the UNSURE rows, the next unit is the chair's, not this reader's: a
builder takes `FOR-THE-BUILDER.md`. If the chair asks for more reading, these are the places this read stopped, in the
order of their worth:
1. X3 and X4: measure whether an event applied at the table (the DM Screen's ledger, open) moves the Disasters & Famine
   row or the Food Security row (`threatAssessment.js:122-129`; `mutateWorld.js:1151-1154`); that decides whether "as
   your campaign goes on" promises only the Realm's pulse.
2. DOORS 26's measures (b) and (c), when they land: (b) decides whether a town made today can hold an assigned god, and
   so whether the Faith & War chapter's deity-only band and headline (X8, X21) are reached today; (c) decides X12.
3. Custom content's words (X9) were read by the source alone: a town made from custom definitions (data only an open
   door could have made) would let them be executed.
4. E8 and E9 could be executed in a browser case (a scratch config, COMMON point 5).
The tool: `tools/exportText.tool.jsx` (run by `tools/vitest.tools.config.mjs`), `tools/searchClosed.mjs`, the towns in
`tools/TOWNS.md`. Run from the repository's root after `npm ci`, with poppler's `pdftotext`.
