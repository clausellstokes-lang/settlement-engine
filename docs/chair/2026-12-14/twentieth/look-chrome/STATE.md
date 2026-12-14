# LOOK CHROME 1, STATE (the twentieth chair; lane `lane/look-chrome-2026-12-14`)

Seated 2026-12-14 (seating read about 22:00 UTC). Start file `docs/chair/2026-12-14/twentieth/prompts/START-LOOK-CHROME-1.txt`
on the record at `2219cf0874a7`, sha256 `6e85e70c7ea09d56f0e114df47db45a2231e547d734f2967f8bc0b38f457f6eb` (matched).
Method: `prompts/LOOK-ALL-COMMON.txt`. The lane was made at the join's tip `374158f6fdf0435e7119eb3b8fb4c33cf9fa9328`
(read by name at seating: equal). CONFIRMED = run here by this seat.

## THE BASE (CONFIRMED, 22:02 to 22:26 UTC)
- `npm ci`; the hook's three gates at `374158f6`: type ratchet, strict domain, lint: each exit 0.
- THE SECURITY CASES THAT MOUNT THESE SURFACES (point E), by name, 14 files: `cardFocusReadsThePage`,
  `sessionNoticesReadThePage`, `servedVeilAddresses.pglite`, `capturedHiddenPowerIds.pglite`,
  `servedStaleAddresses.pglite`, `openingTabReadsThePage`, `liveCardReadsItsPage`, `openingPanelsReadThePage`,
  `houseDescEyeClosed`, `campaignPartsReadThePage`, `dailyLifeReadsThePage`, `houseChosenClausesOnPlayersPage`,
  `gallery_privacy.contract`, `veilMarksOnPlayersPage`: 129 of 129 green.
- THE TESTS THAT MOUNT OR NAME THE INDEX AND THE SEARCH, by name, 38 files (the list is the RESUME PLAN's step 2): 707
  of 712 green, 5 RED AT THE BASE, none this lane's: `design/dossierDeviceCeilings` (1), `components/dossierPhoneFloorAllViews`
  (2: "expected 17 to be greater than 100"), `components/governmentNameTwinPage127` (1, dp-city-134),
  `ui/safetyReaderBytes` (1). Each body read again after surface 1: EQUAL (the phone floor's dump under the same
  assertion shows the new index; nothing else differs).
- `npm run check:observed-shape-readers` is red at the base (9 sample-town files changed since its last freeze) and
  stops before it reads a file of this lane; the same red after.

## SURFACE 1, THE INDEX OF TABS (CONFIRMED, 22:14 to 22:40 UTC)
THE MEASURE. Blocks: the group row and the tab row, each one row of the kit's device `IndexTabs` (device 13, handed a
selection: unit K2). Faces: the maker's page (desk and phone), a shared reader's page (the Gallery), the players' page,
the maker's player view; every face mounts the same index. Tests that name it: 38 files run by name (above), 4 of them
moved (below), 1 new.
THE BUILD. `DossierTabStrip.jsx` is the index: a page of the kit (`Surface`, `lk-page lk-chrome-index`) holding
`IndexTabs` with both rows, handed the visible groups, the selected group and tab and the two handlers. One mount in
`OutputContainer.jsx` replaces the group strip, the desk strip and the phone strip (`MobileTabStrip` stays a primitive
for the Account page). `DossierGroupTabStrip.jsx` LEAVES: the kit's device draws the two rows as one, so its whole
function (the groups, their order, the press that lands a group's first tab, the keys, the ids `sf-group-*`) is the
index's. The `Icon` of each row of the tabs' table and the sixteen icons' import leave `OutputContainer.jsx`, with the
desk strip's scroll function and its ref, the phone fork and its hook. `OutputContainer.jsx`: 1,042 -> 1,009 lines. The
sheet `src/styles/organicChrome.css` (new, this lane's own) holds the index's one rule.
RED FIRST. `tests/ui/lookChromeIndexTabs.test.jsx` (new), five arms on four faces (the maker at a desk and on a phone, a
shared reader, the players on a phone), 20 cases. AT THE BASE: 14 red (arms 1, 2 and 4 of form; arm 2 green on the two
phone faces, whose old strip drew no icon), 6 green (arms 3 and 5, the labels, order and what a press and a key do: the
function held at the base, as it must). AFTER: 20 of 20. THE PLANT: the index taken off the kit's page (`className`
without `lk-page`): arm 1 RED on all four faces; taken out, `DossierTabStrip.jsx` sha256 `1633a8c21fbf64cf` before and
after, equal.
AFTER THE BUILD, by name: the 14 security files 129 of 129 (EQUAL to the base); the 38 files: the base's 5 reds, bodies
equal, and 3 reds of form, each re-aimed (SIGNED BY THE SEAT, below): `crisisTab` 2 (the crisis tab's mark read as
`data-tone`), `noClampOnDossierText.walker` ARM 2 (the strip's one registered `nowrap` gone). Then
`tests/lint/rawButtonBaseline.test.js` (the old strip's three raw buttons gone). The four moved files and the kit's own
`organicIndexTabs`: 25 of 25; `rawButtonBaseline` 2 of 2.
SIZES (CONFIRMED, `npm run build` at both trees, the size test's own closure method): FIRST PAINT 1,307,929 -> 1,307,889
B raw (gzip 411,469 -> 411,431; Brotli 344,588 -> 344,532): IT FALLS; the first paint's icon chunk is the same file
(3,579 B). Nothing of the index is in the first paint (the build's own eager graph, `EAGER_FIRST_PAINT_MODULES`, holds
neither strip nor the kit). Lazy: `OutputContainer` js 86,514 -> 84,678; its css 28,962 -> 29,042 (+80, the new sheet);
`vendor-icons-lazy` 16,064 -> 14,512; `vendor-icons-map` 11,367 -> 11,619 (+252: an icon now used by the map alone moves
there by the build's own split). No pin names these chunks.
PICTURES: `pictures/index-1..6`, read in `OLD-NEW.md`; each looked at.

## FOR THE OWNER
See `OLD-NEW.md`. WORDS: no visible word changed, added or cut. The tabs' words are their labels, as before. Gone, as
named there: the tabs' sixteen pictures; the desk's two "Scroll tabs" arrows (ruled, E-57 point 6 (e)); the phone's
fading edge arrows; the launch shimmer (ruled, E-57 point 6 (e)); the Guidance tab's purple wash at a desk.

## FOR THE JOINER (every file outside docs, a row a file)
| File | What |
|---|---|
| `src/components/dossier/DossierTabStrip.jsx` | rewritten: the index of tabs, the kit's `IndexTabs` on a kit page |
| `src/components/dossier/DossierGroupTabStrip.jsx` | DELETED: its function is the index's |
| `src/components/OutputContainer.jsx` | the icons' import and each tab's `Icon` out; one mount of the index; the scroll, ref, phone fork and `useIsMobile` out |
| `src/styles/organicChrome.css` | NEW: this lane's sheet (`.lk-chrome-` prefix) |
| `tests/ui/lookChromeIndexTabs.test.jsx` | NEW: the guard of the index |
| `tests/components/dossierTabStripTone.test.jsx` | the desk case re-aimed to the index's launch mark; the phone case unchanged |
| `tests/components/crisisTab.test.jsx` | one line: the crisis mark read by the kit's class |
| `tests/lint/noClampOnDossierText.walker.test.js` | the strip's `nowrap` row out |
| `tests/lint/rawButtonBaseline.test.js`, `scripts/.raw-button-baseline.json` | the strip's row out; the budget 35 -> 32 |
OTHER LANES' FILES MET: none changed. `MobileTabStrip.jsx` (a primitive, still mounted by `AccountNav.jsx`), the kit
(`Devices.jsx`, `organicDevices.css`, `Manuscript.jsx`) and `scripts/.observed-shape-readers-baseline.json` (it lists
both strip files by hash; its check is red at the base and not re-frozen here) are read, not changed.

## FOR THE READER
THE INDEX on a reader's page (shared, the players' link, the maker's player view) reads only what the old strips read:
the `allTabs` list `OutputContainer.jsx` builds for that page (its gates unchanged: no Notes, Crisis or Versions tab to
a reader), the visible groups derived from it, and the selection. It reads no field of the record; it prints each
tab's label and nothing else; it prints no id (the ids `sf-group-*`, `sf-tab-*` are attributes, as before).

## SIGNED BY THE SEAT (N-96)
(a) Mechanical: `tests/lint/noClampOnDossierText.walker.test.js`, the row `DossierTabStrip.jsx nowrap 1` out (the strip
drew it; the kit's index draws none). `scripts/.raw-button-baseline.json`, the row `DossierTabStrip.jsx` out; and
`tests/lint/rawButtonBaseline.test.js` `BUTTON_BUDGET` 35 -> 32, exactly the strip's three raw buttons (measured: 34 ->
31 by the test's own detector), locked as the file's own practice is. `tests/components/crisisTab.test.jsx` line 60,
`data-tone="crisis"` -> the class `is-crisis` (the same fact in the kit's form). `tests/components/dossierTabStripTone.test.jsx`,
the desk case: the launch tone on a launch tab, idle and lit, and not on a live tab, read by the kit's classes `is-launch`
and `is-on` (the shimmer leaves by E-57 point 6 (e)).
(b) Readings: "the launch tones and their note" read as the launch tone's mark on the tab (the old `data-tone`, the
kit's `is-launch`); the strip prints no other note. The two strips are one device, so one file mounts it and the group
strip's file leaves, rather than two files each drawing half of one device.

## FOR THE ONE SIGNING
Nothing rises. Moved, each a fall: the raw-button budget 35 -> 32; the first paint 1,307,929 -> 1,307,889 B.

## NOT BUILT, BY NAME
Surface 2 (the search) and surface 3 (the foot): next, in that order.

## RESUME PLAN (a successor on another account starts here alone)
1. Fetch, read COMMON-TWENTIETH, LOOK-ALL-COMMON and the start file on the record, and the chair's entries after T-21
   that name LOOK CHROME. Fast-forward to this lane's tip; `npm ci`.
2. The base runs, by name: the 14 security files and the 38 files listed in this STATE's own history (the security
   list above; the 38: `components/` aboutCurrent, creditsRecoveryOpensNoFreeNarrative, crisisTab, cultureTrueGrid.owner,
   dossierPhoneFloorAllViews, governmentNameTwinPage127, groveCircleSixSurfaces, houseLabelEverySurface,
   npcAuthoringScope, officeOneWord127, pageCensus.walker, publicChronicleTab, sectionRerollBoundary, tierViewerRender,
   voicesFollowRiteEdit, voicesShareSilent, mobilePrimitives, dossierTabStripTone, playersCardCategoryWithheld,
   historyTab, searchCardAudience, publicProseEquality; `copy/firstDossierNoTeachingCard`; `design/` dossierDeviceCeilings,
   organicSampleTowns, compendiumSearchWords; `ui/` dossier.smoke, dossierFrameSwitch, dossierNarrativeNavGate,
   versionsMount, organicIndexTabs, howToUseLivingWorld, supplyLineWordSurfaces, safetyReaderBytes; `lint/`
   noClampOnDossierText.walker, ruinFilterRoster.walker, goalPrintSites.walker, finalLinesPrintGate.walker), plus
   `ui/lookChromeIndexTabs` and `lint/rawButtonBaseline`. Expect the 5 base reds named above and nothing else.
3. SURFACE 2, THE SEARCH (`DossierSearchBar.jsx`, `DossierSearchResults.jsx`): the field in the kit's ruled slip
   (`<input className="lk-search">`, as `organic/proving/ServicesBill.jsx` keeps its own, the clear word a house Button
   drawn by the sheet); each found group a section head the list reads; each found card an entry WITHOUT changing the
   cards' own files under `src/components/new/` (shared with the six tabs: name them FOR THE JOINER). The search's
   security cases (`liveCardReadsItsPage`, `houseDescEyeClosed`) and the 14 above run before and after, never re-aimed.
4. SURFACE 3, THE FOOT, as `samples/look/LookOverview.jsx :: LookFrame` draws it (the house's save verb and "Export
   PDF"); the frame's measure (eighteenth chair, look-frame STATE row (7)) found that the live page prints NO foot and
   that the dossier's colophon was removed by the owner's order of 2026-07-21: measure first, and if the foot would add
   words or verbs the live page does not print, STOP to the chair with one proposal.
5. Pictures with the scratch scripts' method: the base in a worktree outside the repository, `npx vite --mode e2e` on
   one port and the configured build (`VITE_SUPABASE_URL=https://mock.supabase.co`, `VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e`,
   `VITE_E2E_LOCAL_DATA=false`) on another; the maker as `pageProof.js :: AUTH.paid` with the save at
   `/settlements/proof-save-1`, the reader at `/gallery/dunham` with `stubGalleryBackend`; the town `makeSettlement`.
