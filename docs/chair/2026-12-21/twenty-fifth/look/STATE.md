# LOOK: STATE (lane `lane/look-2026-12-21`, seat LOOK 1 of the twenty-fifth chair)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Base: `lane/fifth-join-2026-12-13` at `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27). Order: the seating
message `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-LOOK-1.txt` on the record branch. Last written: see git log.

## THE LIST (in this order)

- (a) the five look rows of `census-3/OWNER-SHEET.md`, a commit each, OLD and NEW pictures at 390 by 844:
  - L1 the gold of a linked institution's name (old id i-22, i-23; new id i-14, i-15)
  - L2 the ledger's filter keeping its own sheet (old v-1, new v-1)
  - L3 the cover picture's drop zone (old v-7, new v-8)
  - L4 the picture plates' ring (old vi-2, new vi-2)
  - L5 the ink of "Saved" on the dark bar (old i-15, i-17; new i-13)
- (b) ONE-PASS.md: the census again over the base, the sheet of rows
- (c) the sheet's rows built, a commit per kind, a HELD row a commit of its own

## BUILT

- L1 `e9f7b5d2`: EntityLink's default door ink #A0762A -> #6B5340, underline the same ink at half (red first:
  `tests/ui/lookRowDoorInk.test.jsx`).
- L2 `87e87e42`: the ledger's chosen filter wears the chosen blot (class sf-blot, Button's chosen ink), its underline off;
  `.lk-ledger-filter` kept (red first: `tests/ui/lookRowLedgerFilter.test.jsx`).
- L3 `b81e43bb`: the cover picture's drop zone is a blot (sepia ink, line and fill off; dragged over, the ink deepens a
  step) (red first: `tests/components/gallery/lookRowCoverDropZone.test.jsx`). L3 STRUCK BY THE OWNER (about 15:25 UTC):
  undone by LOOK 2 in `ff658fbe4` (below).
- L4 `b68b369d`: `.sg .sg-plate-ring` border 0, background none, padding kept (red first:
  `tests/design/lookRowPlateRing.test.js`); its re-aim `10321ca5` (below).
- L5 `b5866cc0`: `.lk-db` names `--oc-entry` as `--lk-db-gold`, so "Saved" on the dark bar reads #D9B566 (red first:
  `tests/components/lookRowSavedInk.test.jsx`).
- L2 (2) `2435d012`: the chosen filter's patch reaches past its word (side padding, the same negative margin).
- THE PICTURES: `pictures/L1-old.png` .. `pictures/L5-new.png`; OLD on the base's dev server, NEW on the base plus the
  row's commit alone (L2 NEW with both its commits). 390 by 844, scale 2, but L3 at 1440 by 900 (the drop zone is not
  drawn at a phone: the Sharing form is read there). A dev server draws a "flags" button bottom left: not the product's.
  Tool: `pictures.mjs` (this folder).

- (c) P1 `ff6c7d717` (the band's word at 14 px; red first `tests/components/onePassBandWord.test.jsx`); P3 HELD, alone,
  `389fe18c6` (the share box's undefined read out; red first `tests/components/onePassShareWordsRead.test.js`).
- (b) THE ONE PASS: `ONE-PASS.md` (6 rows: P1 built, P2 for the chair, P3 HELD built, P4 HELD nothing to build, P5 not
  built, P6 for the chair); the
  census tools copied to `census/` (dev servers by `--url-e2e`, `--url-configured`; `fixes.mjs` reads census 3's table
  and the AB-8 lanes); its `FIXES.md` and `OWNER-SHEET.md`. The take's data (17 MB) is not pushed.

## RED ON THE BASE (before anything touched; by name)

- `tests/design/deepCraftKillList.test.js` (2: borderRadius, rgbaLiterals ceilings); `tests/ui/dossierBarLive.test.jsx`
  (2: (5) the owner's face; MOUNTED BY THE PAGE ALONE). Same as census-3's list.
- THE BUILT SITE DOES NOT BOOT on the base (sent to the chair 13:08 UTC): `npm run smoke:boot` red, a cycle of 12
  chunks, "Cannot access 'Kc' before initialization" (coherence-lazy); every page blank in a browser. Not mine.
  So the pictures are taken on each tree's DEV SERVER (`vite --mode e2e`), not a build.

## FOR STRIKING

- L1: the cure is EntityLink's default, so every door with no ink of its caller's moves from the gold to #6B5340, not
  "Military/Guard" alone (old: the gold, 3.62 to 1).
- L5: inside the dark bar every reader of `--oc-entry` takes the bar's gold, not the chip alone (old: #6A511F).

## CHOICES NOT BUILT

- "Canon" on the dark bar is `--oc-ink-deepest` on #1B1408 (dark on dark); not a row of the sheet.

## TESTS RE-AIMED

- `10321ca5` `e2e/gallery-listing-form.spec.js` lines 77 and 106: the ring's top border '1px' -> '0px'; cause L4.

## CLOSE (on the chair's order of 13:54 UTC)

- P2 and P6 ruled as the smallest answers (left; kept), written into ONE-PASS.md. HELD: P3 `389fe18c6`, for the second
  reader. OWED: P7 and P8 (ONE-PASS.md), the chair's rows of 12:59 UTC, not measured. The tip: this push.

## LOOK 2 (seat `seats/SEAT-LOOK-2.txt`): P7 AND P8, THE MEASURE (base `8bb3a98a`, 14:07 UTC)

Forms given: failure "Your reaction was not saved. Try again." (what was not saved, then "Try again."); date "12 Dec
2026"; counter "90,000 / 100,000". Scope: what a settlement's page draws in Read and Edit (the dossier, its tabs and
edit kit, the town pages, the Gallery's settlement page). H = HELD (a commit of its own).

| # | file:line | printed today | in form | NEW |
|---|---|---|---|---|
| P7 | src/hooks/useGalleryPageState.js:502 | Your reaction was not saved. Try again. | yes | - |
| F1 | src/copy/townPages.js:227 | Could not save this. Try again. | no | This was not saved. Try again. |
| F2 | src/copy/townPages.js:228 | Could not change this. Try again. | no | This was not changed. Try again. |
| F3 | src/components/editKit/EditingPage.jsx:43 | Could not save this. Try again. | no | This was not saved. Try again. |
| F4 | src/components/dossier/DossierAiConfirms.jsx:22 | The narrative layer could not be generated. Try again. | no | The narrative layer was not generated. Try again. |
| F5 | src/copy/en.js:1194 (Notes) | Those notes could not be saved. Your text is still here. Try again. | no | Those notes were not saved. Your text is still here. Try again. |
| F6 | src/copy/en.js:1196 (Versions) | Snapshot could not be restored. | no | The snapshot was not restored. Try again. |
| F7 | src/copy/en.js:1198 (Versions) | That snapshot could not be recorded. Nothing changed. | no | That snapshot was not recorded. Nothing changed. Try again. |
| F8 | src/copy/en.js:474 (a section's reroll) | The forge could not regenerate that section, so the settlement is unchanged. Try once more. | no | That section was not regenerated, so the settlement is unchanged. Try again. |
| F9 | src/copy/en.js:1084 (Save) | Not saved. Your work is still on screen. Try again. | yes (WORDS 2) | - |
| F10 | src/hooks/useGalleryPageState.js:477, 523 | Your like was not saved. Try again. / The report was not sent. Try again. | yes | - |
| F11 | src/components/gallery/GalleryComments.jsx:55, 309; en.js:1119-1122 | (the comments' failures) | yes | - |
| H1 | src/components/editKit/PartMarks.jsx:39 | Could not hide this. Try again. / Could not show this. Try again. | no | This was not hidden. Try again. / This was not shown. Try again. |
| H2 | src/copy/en.js:1594 (BuyThisDossier) | Could not save this settlement. Please try again. | no | This settlement was not saved. Try again. |
| H3 | src/copy/shareSettings.js:54, 55, 57 (MakerSharing, LockedShareStop) | Could not share it. / Could not save. / Could not stop sharing. (each then Try again.) | no | It was not shared. / It was not saved. / Sharing was not stopped. (each then Try again.) |
| H4 | src/copy/sharing.js:65, 67 (MakerSharing) | Could not update the shared page. Try again. / Could not open the preview. Try again. | no | The shared page was not updated. Try again. / The preview did not open. Try again. |
| D1 | src/components/SettlementDetail.jsx:526 (bar, Last updated) | 12 Dec 2026 (galleryUtils formatDate) | yes | - |
| D2 | src/components/gallery/GalleryDetail.jsx:185; GalleryComments.jsx:409 | Shared 12 Dec 2026; 12 Dec 2026 | yes | - |
| D3 | src/components/settlement/versionsView.js:19 (a moment's margin) | Dec 12, 2026, 03:45 PM | no | (c) below |
| D4 | src/components/settlement/VersionDiffView.jsx:112 (the compare's stamps) | Dec 12, 2026, 03:45 PM | no | (c) below |
| C1 | src/components/new/tabs/NotesTab.jsx:39 | 90,000 / 100,000 | yes | - |
| C2 | src/components/gallery/DescriptionOnPaper.jsx:158; GalleryComments.jsx:470 | 1,234 / 4,000; 12 / 2,000 | yes | - |
| C3 | src/components/gallery/MakerSharing.jsx:493; settlement/DeityAssignmentPanel.jsx:311 | 12 / 160; 2 / 3 | yes | - |

NOT PRINTED (no page mounts them; no row): ChroniclePanel.jsx:70, settlement/NarrativeArchivePanel.jsx:69,
settlement/ProvenanceBlock.jsx:69, settlement/Timeline.jsx:131 (dates); eventComposer/applyOutcome.js:31, 54 (the
composer is mounted by no page); SettlementWorkbench.jsx:600 (flag settlementWorkbench off); townPages.js:200
hides_not_carried (the powers page closed); shareSettings.js:56, 58 (ShareToGallery alone, mounted by no page).

(c) NO FORM GIVEN, LEFT (proposed smallest answer):
- D3, D4: a date WITH its time. Proposed: "12 Dec 2026, 15:45" (the day form, then the 24-hour time).
- DossierAiConfirms.jsx:20 "Could not connect. Check your connection and try again." (no thing was "not saved").
  Proposed: "Not connected. Check your connection, then try again."
- en.js:1127 "This section of the dossier could not be displayed." (its boundary draws its own "Try again" button).
  Proposed: "This section of the dossier was not displayed."
- The refusals a retry cannot cure (townPages.js "This ... is no longer in", en.js:1806 "could not be found, so
  {field} is unchanged"): not failure lines of the form; left.

## LOOK 2: BUILT

- the measure `10b654da0`; F1 to F8 `51dc91816` (red first: `tests/components/onePassFailureLines.test.jsx`).
- HELD, each alone, for the chair and a second reader: H1 `ebb34208c` (the eye; red first
  `tests/components/onePassHeldEye.test.js`); H2 `72a46ab2c` (the buy box; red first
  `tests/components/onePassHeldBuySave.test.js`); H3 and H4 `3223ee93d` (the sharing form, previewFailed left; red first
  `tests/components/onePassHeldShareLines.test.js`).

## LOOK 2: RED ON THE BASE (by name, before anything touched)

- `tests/components/versionsTab.test.jsx`: "shows the flag-off notice when the feature flag is off"; "compares nothing on
  one pick, then renders the comparison" (red run alone; green when run beside versionDiffView.test.jsx).
- `tests/components/versionDiffView.test.jsx`: "refuses rather than half-renders when an entry carries no payload".

## LOOK 2: TESTS RE-AIMED (each in its sentence's commit)

- `tests/components/editKitPage.test.jsx`:91 and `tests/ui/townPowersFreshRow.test.jsx`:134: "Could not save this. Try
  again." -> "This was not saved. Try again."; cause F3, F1.
- `tests/ui/outputContainerFriendlyError.test.js`:29-31: /narrative layer could not be generated/ -> /narrative layer
  was not generated/; cause F4.
- `tests/components/versionsTab.test.jsx`:204: /could not be recorded/ -> /was not recorded/; cause F7.
- `tests/components/editKitParts.test.jsx`:103: "Could not hide this. Try again." -> "This was not hidden. Try again.";
  cause H1 (in `ebb34208c`).
- `tests/components/shareSettingsWords.test.js`:54, 55, 57, 89, 90 and `tests/ui/makerSharingLive.test.jsx`:242, 319:
  the three share lines, old -> new as in rows H3; cause H3 (in `3223ee93d`).
- `tests/lint/oneList.register.json`: the try-again-forms row of refusals.rerollFailed leaves (the register only
  shrinks); cause F8.

## LOOK 2: L3 STRUCK BY THE OWNER (about 15:25 UTC)

- `ff658fbe4`: `src/components/gallery/CoverImageField.jsx` back to join 27 (`9dfdb81e17`) byte for byte: the box (dashed
  1.5px BORDER, GOLD dragged over; fill CARD, CARD_ALT dragged over; INK bold and MUTED words; its transition).
- RE-AIMED (the chair's named re-aim, same commit, red on the tip first): `tests/components/gallery/
  lookRowCoverDropZone.test.jsx`: each expectation on the same subject at the box's value (no sf-blot, no blot
  variables, the dashed line, the fill, the words' colours, both drag-over values); a second case: the picker opens.
- Run by name, green: coverImageFieldStorageLifecycle, shareSettingsWords, organicVars, blotGrey; deepCraftKillList's
  two ceilings red as on the base.
- THE PICTURES, 1440 by 900, scale 2, the Sharing page's empty cover zone: `pictures/L3-struck-old.png` (OLD, the tip
  `5db6229e`: the blot) and `pictures/L3-struck-new.png` (NEW, `ff658fbe4`: the box); each on its own tree's dev server
  (`vite --mode e2e`), by `pictures.mjs --row L3`. STALE: the lane alone, not the combined site; a dev server, not a
  build; its "flags" button is not the product's.

## LOOK 2: STOP

- H4 previewFailed: pinned by `tests/security/editPagePreview.test.jsx`:233; sent to the chair, who named the re-aim
  (14:24 UTC). BUILT, HELD, alone: `a933d33d7` (sharing.js previewFailed and that line alone: "Could not open the
  preview. Try again." -> "The preview did not open. Try again.").

## LOOK 2: THE CHAIR'S RULINGS ON THE (c) ROWS (14:24 UTC), BUILT, FOR THE OWNER

- D3, D4 `50e89e533`: "Dec 12, 2026, 03:45 PM" -> "12 Dec 2026, 15:45" (versionsView.js formatTs, which
  VersionDiffView.jsx's stamp now reads); case `tests/components/onePassVersionsStamp.test.js`.
- DossierAiConfirms.jsx:20 `34a7578a7`: "Could not connect. Check your connection and try again." -> "Not connected.
  Check your connection, then try again."; case `tests/components/onePassConnectLine.test.jsx`.
- en.js errors.dossierSection `b5c86ab87`: "This section of the dossier could not be displayed." -> "This section of
  the dossier did not load."; case `tests/components/onePassSectionLine.test.js`; pin re-aimed
  `tests/copy/firstDossierNoTeachingCard.test.jsx`:93 (the same sentence).

## RESUME PLAN

1. Read SEAT-LOOK-2.txt and COMMON-TWENTY-FIFTH.md on the record branch, then this file.
2. `git fetch origin lane/look-2026-12-21`, check it out, `npm ci`.
3. LOOK 2's list is DONE: the measure, F1 to F8, H1 to H4 (previewFailed by the chair's re-aim) and the chair's
   three (c) rulings, built and pushed; L3 struck (`ff658fbe4`). HELD commits wait for a second reader.
4. The L3 picture pair is taken (above). Nothing owed.
