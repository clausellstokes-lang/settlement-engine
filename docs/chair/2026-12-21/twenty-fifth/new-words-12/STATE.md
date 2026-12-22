# NEW WORDS 12: STATE

Lane `lane/new-words-12-2026-12-21`, cut from bb1b712f96140d75bbb3bed7faab65c276cebd5f. Rows 312 to 354 and 357 to 368 of
`second-pass/sheet-4.json`, but 327 and 328 (PORTS 1) and "Themes allowed" in 354 (FORM 1).

## BUILT

| rows | commit |
| --- | --- |
| 321 | 8277c1d043 |
| 319, 331, 353 | d415d46633 |
| 335 (names and lines), 337 | 6da9139fb8 |
| 312 to 318, 320, 322 to 326, 329, 330, 332 to 335 (the form), 338 to 352, 354 | 47130622a8 |
| 334 (Compendium), 344 (Guide, Compendium) | 5a64cb2340 |
| 357, 358, 360 to 365 | 601ec2dac7 |
| 359, 367, 368 | e2c8e50c71 |

NEXT: 336, then the pictures of 354.

## HELD

- 366: ec4d783987 (the sentence stands in two files of the store; both moved).

## ROW 321, MEASURED

- Before: a forced good stood in the export list of 13 cities of 30, 13 metropolises, 24 towns, 27 villages, 29 hamlets, 30 thorpes.
  After: 30 of 30 at every size, a besieged or isolated settlement included.
- Nothing forced: sixty settlements (six sizes, seven routes), the whole record before and after equal to the byte.
- Sixty settlements with one good forced: 25 records move, all in the export list. Income lines move in 5, by one point
  each way; the forced good's own line ("<good> Trade") stood before and stands as before. Prosperity moves in none. The structural place of a
  person moves in 3. The coherence check no longer calls a forced good a fault of its chain.

## NOT BUILT

- (none yet)

## ELSEWHERE

- 335, the lines under the services on a settlement's page and in the print are American still:
  `src/components/new/tabs/servicesView.js:138`, `src/components/new/serviceComponents.jsx:59`,
  `src/pdf/sections/Institutions.jsx:294`. `lineBritish` of `src/domain/display/servicesLineBritish.js` is ready for them.
- 334 and 351, "Stress: Under Siege active", "Stress: Beast & Raider Threat active" in the archetypes' conditions:
  `src/domain/compendium/catalogData.js:39` and `:62`; `src/components/new/tabs/dailyLifeView.js:13` prints "Under Siege".
- 337, the kinds of custom services keep two capitals: `src/domain/customCategories.js:25`, `:31`, `:34`, `:35` (closed door).
- 348, the event form's "No patron deity (dormant)": `src/components/settlement/eventComposer/EventComposerDeityField.jsx:163`.
- 360, "Instant World" in two lines of `src/store/operationRegistry.js:268` and `:273`, and in
  `supabase/functions/construct-realm/index.ts:172` (guarded).

## STORED

- 353: a settlement whose maker forced a resource its route refuses keeps the old note in its record's violations; a new
  one carries the new note. 319 and 331: likewise the terrain's note.

## SIGNED BY THE SEAT (re-aims, each in its sentence's commit, by equality)

- `createFormFrame`, `layeredConfigurationPanel`, `sectionSearch`, `createHeadersOnPlates`, `foundationsChoices`,
  `createBasicCensus` with `helpers/createCensus.js`, `serviceCategoryIcons`, `crossroadsRequiredAccess`,
  `customContentDrawCloseout`, `customContentDrawConfigSwitch` (the tick is a pressed choice), `forcedHouseNotes`,
  `wizardCloseout` (both), `compendiumGrammar`, `instantWorldMagicQuestion`: old words to the rows' words.
- Two figures: the facts of "Your choices", six to eight (329). Fixtures of `wizardCloseout` and `createFormFrame` now name
  the size their choices were made at, since a choice of another size is not counted (323).

## RED ON THE BASE (seen before anything was touched, and red still)

- `createAdvancedCensus` (2) and `createBasicCensus` (2): the two African traditions are not in the stored list.
- `createFormFrame`, "Place in Region ... free"; `placeInRegionCard`, "free / non-premium"; `forcedHouseNotes`, "THE PICKER";
  `layeredConfigurationPanel`, "the fork address ceiling"; `launchLock.upsells`, "GalleryDetail"; `engineAbsentInstantWorld`,
  "non-staff"; `compendiumGrammar`, "has an index by class" and "2,134 characters".
- Also seen red there: `crisisStoppedRows` (2), `dossierLabelCase` (1), `phoneChromeFloor.census` (3), `voiceMechanics` (1),
  `deepCraftKillList` (2), `editPools` (1), `editWorldFactResources` (3), `worldFactRederive` (3),
  `institutionLabelSeam.census` (1), `lucideTotality` (1), `proseNumerics` (3), `rawColorLiteral` (1),
  `sovereigntyLightingContract` (2), `testRatchet` (1), `restoredSubsections` (1), `servicesBillProves` (1).

## FOR STRIKING, AND FOR THE CHAIR

- 312: the fold is named "Exports", and a second list, "Imports", still stands in it: the same goods and the same choices
  under another heading. Proposed: the list "Imports" goes. Not built: a thing that leaves a page is the chair's.
- 323's like in Exports: a good forced at one size is exported at any size, and the list of another size says "Allowed".
  Proposed: the list reads it as Institutions does. Not built: no row names it.
- 329: an age of "Custom years" is printed by that name, as the row gives no words for the number.
- 326: with a campaign and a deity both chosen the line stays "Placed in <campaign>, patron <deity>".

## RESUME PLAN

1. Row 336: a curled spelling at the print sites only; what is stored, compared or withheld stays on the straight one.
2. The pictures of 354 at 1440 and 390, old beside new, in this folder.
3. Run by name what the touched files name; then lint and build; push; one line to the chair with the counts.
