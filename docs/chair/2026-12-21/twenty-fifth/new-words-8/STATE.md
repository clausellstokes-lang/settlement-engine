# NEW WORDS 8: STATE (lane `lane/new-words-8-2026-12-21`)

BASE: cb1d721e76, THE GROUND on `lane/links-2026-12-21`. Rows 643 to 711 of `second-pass/sheet-6.json`.

## ROWS

| row | commit |
|---|---|
| 643 | 0d490a33ce |
| 644 | abd522b5dd |
| 645 | abd522b5dd |
| 646 | abd522b5dd |
| 647 | abd522b5dd |
| 648 | abd522b5dd |
| 649 | abd522b5dd |
| 650 | abd522b5dd |
| 651 | abd522b5dd |
| 652 | 199fca21d8 |
| 653 | 199fca21d8 |
| 654 | 199fca21d8 |
| 655 | 199fca21d8 |
| 656 | 199fca21d8 |
| 657 | 199fca21d8 |
| 658 | 199fca21d8 |
| 659 | 199fca21d8 |
| 660 | 199fca21d8 |
| 661 | 199fca21d8 |
| 662 | 199fca21d8 |
| 663 | 199fca21d8 |
| 664 | 199fca21d8 |
| 665 | 063c02443a |
| 666 | see NOT BUILT / ELSEWHERE |
| 667 | 063c02443a |
| 668 | 063c02443a |
| 669 | 063c02443a |
| 670 | 063c02443a |
| 671 | 063c02443a |
| 672 | 063c02443a |
| 673 | 063c02443a |
| 674 | 063c02443a |
| 675 | 063c02443a |
| 676 | 063c02443a |
| 677 | 063c02443a |
| 678 | 063c02443a |
| 679 | 063c02443a |
| 680 | 063c02443a |
| 681 | 063c02443a |
| 682 | 063c02443a |
| 683 | 063c02443a |
| 684 | 063c02443a |
| 685 | 063c02443a |
| 686 | 063c02443a |
| 687 | 063c02443a |
| 688 | 063c02443a |
| 689 | 063c02443a |
| 690 | 9bbdc2b7d8 |
| 691 | 9bbdc2b7d8 |
| 692 | 9bbdc2b7d8 |
| 693 | 9bbdc2b7d8 |
| 694 | 9bbdc2b7d8 |
| 695 | 9bbdc2b7d8 |
| 696 | 9bbdc2b7d8 |
| 697 | 9bbdc2b7d8 |
| 698 | f9a2df56d8 |
| 699 | 063c02443a |
| 700 | 063c02443a |
| 701 | left out by the order |
| 702 | left out by the order |
| 703 | 063c02443a |
| 704 | 063c02443a |
| 705 | 063c02443a |
| 706 | 063c02443a |
| 707 | 063c02443a |
| 708 | 063c02443a |
| 709 | 063c02443a |
| 710 | 199fca21d8 |
| 711 | 199fca21d8 |

## HELD (for the second reader)

- f9a2df56d8 HELD row 698: what is said of the campaign's context
- 0c31a66c97 HELD row 645: the editing page's heading, NPCs
- 1cebe770df HELD row 653: the spoken name of a conflict's eye, against

- Row 698 checked against `src/store/aiSlice.js`: the context goes with every narration where one is written (both calls), no question is
  asked before it, and the DM notes are read by neither call.

## NOT BUILT

- 666: no line of its own. The three names go to sentence case in `src/domain/display/institutionDisplayName.js` by row 535 (NEW WORDS 7's), and this line is cured
  by it. Smallest answer: nothing here; look at Daily life once 535 is joined.
- 701, 702: left out by the order.

## ELSEWHERE (not my page, or not my file; left)

- `src/components/HowToUse.jsx` line 377: the page's name is "Rumours" now; what is said after it ("What this settlement has heard of the wider realm.") is the Guide's writer's.
- `src/data/stressTypesMeta.js`: the crisis names stay stored with capitals; Daily life prints them in sentence case.
- `src/components/new/tabs/ViabilityTab.jsx`: "Active stress effects" (row 669 leaves it to its own reader).
- `src/domain/causalState.js`, the descriptions beside the labels of row 704 ("how much labor is already committed", "neighbors and institutions"): not in the row.
- `src/domain/display/tracePresentation.js` line 63: "Trade access", the reason's own word for the trade route.
- `src/components/new/SummaryTab.jsx` and `src/components/new/npcComponents.jsx` (NPCInlineCard, ConflictCard, NPCRelCard2): old cards no page mounts; their "vs", their badge before the whereabouts and "Access" stay.
- The page a passage is edited on prints the stored words of a history line ("market center", "The Plague Years"), since an edit is written against them; the page itself prints them put right.
- The edge bundles hold `RANK_WORD` and the names' old forms in `supabase/functions/_shared`: guarded, not rebuilt.

## STORED (written into a settlement when it is forged; put right where they are printed, the record untouched)

- Rows 665, 674, 675, 676, 685: `src/domain/display/historyShown.js`, read by the settlement's page (`OutputContainer.jsx`) and by every whole document (`printRecord.js`). No stored town was recorded again, no generator byte moves.
- Rows 647, 649, 654, 660, 711: changed at the print; keys, addresses and stored words as they were (`tests/ui/tieFaceServed.test.jsx`).

## FOR STRIKING

- Row 676 gives one sentence and orders the same for its whole class; the others are the same sentences with the tense alone changed, listed old beside new in `EVENT_TOLD_AS_PAST` (`historyShown.js`): fourteen lines.
  Two needed a word more: "current occupation" and "the present occupation" became "the occupation of the time".
- Row 685: "1 seasons", where a stored town holds it, prints "one season".
- Row 674: a scarcity told as past also takes its kind's words for the present, and then names the good as before.
- Row 686: where a third year still meets its neighbours it stands one row further out (a phone's city needs it).
- Row 651: the section's heading is the page's own group label.

## CHOICES NOT BUILT

- None.

## TESTS RE-AIMED (each in its row's commit, by equality; the owner's signing of 19:28:49 UTC on 2026-12-20)

- Row 643: `oneSpelling.register.json` gives up 109 cured rows (shrink-only).
- Rows 644 to 651: roadsWhereaboutsDisplay, dualHatReaders, seatKeeper, cardStandingRead, npcCardStanding, npcCardStandingServed, seatHolderOnThePage ("first of the ..."); npcCardStanding, peopleRowsApart, sectionRerollBoundary, npcRowLockToggle ("NPCs (n)").
- Rows 652 to 664, 710: relationshipsTab.determinism, relationshipsLookMount (the order of the sections), relationshipsEmptyTensions, neighbourMirrorLine, restoredSubsections. New: tieFaceServed.
- Rows 665 to 689: historyTab, historyEventCategoryLabel, plotHooksEventLabelsHistory, editKitHistory, editKitPage, generalDeskTabFlow (the head no longer prints the name), arrivalScene and generalStateProseDesk (the ladder of eras has one home, the desk). New: historyShown, timelineRows.
- Rows 667 to 672: economicsTabFlow, traditionsTab, traditionsSection.
- Rows 690 to 697: rumourEyeInEntry, makerSharingRumorLift, liftKeepsRowHides, rumorsTabLiftEye (an eye is found in the entry its rumour stands in), curateModeRumorLift, sectionLabelsBritish.
- Row 698, HELD: notesTabLook, contracts. Rows 645 and 653, HELD, named by the chair: tests/security/editTabsNpcs and tests/security/editTabsRelationships.
- Rows 699, 700, 706: versionDiffView; compendiumFoodSecurity, compendiumPower, compendiumSafetyDefense, compendiumGrammar. New for 703: journalAppendixReads.
- Row 665: cardVoicePdfSample (the page's voices read the history as it is shown). Row 670: traditionsLookMount. Rows 706, 707: foodFiguresEverySurface, foodWordEverySurface, tailExportsPdfBatch1. Row 686: organicDevices. Row 711: pdfParityFixes.
- Registers: `presumptionClasses.register.json`, twelve rows of row 643's lines under the respelled line's own hash, none added, the ceiling as it was; `nameListColumns`, one stale ruling out (a list that is a line now, row 684).

## THE CHAIR'S WORD RECORDS

- The lines moved in `dossierWordsHold`, `safetyReaderBytes` and their kind are those of rows 645 to 648, 652 to 661, 667 to 672, 677 to 684, 693, 706: left for the one recording at the end.

## RED AND WHY

- Being read against the base file by file; the list stands here at the next push. Red on the base and left: versionDiffView 1, compendiumGrammar 2, neighbourMirrorLine C4,
  seatKeeper 1, restoredSubsections 1 (the Backs line), npcLifecycleControls 1, sectionLabelsBritish 1 (the PDF), voiceMechanics 1, organicPeopleTowns 3, oneSpelling 2 (3 on the base).

## RESUME PLAN

1. `npm ci`; read `seats/SEAT-NEW-WORDS-8.txt` on the record lane and this file.
2. The rows without a commit in the table above are what is left.
3. The pictures of the look rows (650, 651, 661 to 664, 683 to 689) are in `pictures/`, old beside new at 1440 and 390.
