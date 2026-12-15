# FRAME WORDS 1: STATE (lane `lane/frame-words-2026-12-15`)

Seated by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK) on 2026-12-15. Base: `32786caff531275e3f1be232b7ff36372d19d417`
(the tip of `lane/draft-actions-2026-12-15`, read by name; the checkout stood there, clean). The unit: THE WORDS OF THE BOX'S
ACTIONS, strings alone (seating point 5, W1 to W10, with (c) and (d)). Written 16:57 UTC on 2026-12-15.

## BASE

`npm ci` passed. `tests/lint/proseNumerics.test.js` is red at the base (3 cases: the baseline's line numbers in files this
unit does not touch); the same three cases red on this lane, and the diff they print is identical line for line to the base's.
It is the join's own red, not this unit's.

## WHAT IS BUILT (old beside new; each line proved from the code first)

| ruled | where | old | new |
|---|---|---|---|
| W1 | `src/copy/en.js` `dossierExport.buySaved.cta` | Unlock all exports for this settlement | Unlock exports |
| W1 | `src/components/BuyThisDossier.jsx` (the saved buy control) | hover title "Unlock all exports for this settlement" | no hover title (it only repeated the label) |
| W1 | `dialogTitle`, `subline` | unchanged, letter for letter | unchanged |
| W2 | `generate/WizardOutputToolbar.jsx` `NewDraft` | New Draft | Start over |
| W2 | its hint | The current draft is cleared. | KEPT (see NOT BUILT) |
| W3 | `ForgeAgain` hint | The current draft is discarded. | The same choices, a new draft. The current draft is discarded. |
| W4 | `settlement/NextActionRail.jsx`, `organic/editModeVerbs.jsx` | Session Mode | Session mode |
| W4 | its hint (read mode) | A distraction-free run-of-play view for the table. | Shows this dossier for play at the table. |
| W4 | its hint (edit mode) | A distraction-free run-of-play view for the table: tonight's beats, key NPCs, hooks, and the live world state. | Shows this dossier for play at the table. |
| W5 | the edit rung (read mode) | Edit Dossier / Edit (correction) / Edit (Cartographer) | Edit dossier |
| W5 | edit mode's locked toggle (`editModeVerbs.jsx`) | Edit (Cartographer) | Edit dossier |
| W5 | hint, a draft the reader can edit | Edit dossier prose. Edited NPCs are kept when NPCs are regenerated. | Edited NPCs are kept when NPCs are regenerated. |
| W5 | hint, a canon settlement | Authorial correction outside the timeline. | A correction outside the timeline. |
| W5 | hint, the plan does not hold the edit | Cartographer | Cartographer (unchanged) |
| W6 | `ai.polishCta` | Polish with AI | Narrate with AI |
| W6 | `ai.regenerateCta` | Regenerate narrative | Narrate again |
| W6 | `ai.regenerateHint` | {cost} credits · replaces the current prose with a fresh pass | {cost} credits · replaces the current prose |
| W6 | edit mode's two verbs in the box (`organic/DossierRail.jsx`) | Generate Narrative{cost} / Regenerate{cost} | Narrate with AI{cost} / Narrate again{cost} |
| W6 | their two waits where no progress words stand | Weaving… / Regenerating… | Narrating… / Narrating… |
| W8 | the Gallery's verb, published (read and edit mode) | Edit Gallery Listing | Edit Gallery listing |
| W8 | its hint | Publish this dossier to the public gallery, or manage its listing. | Publish this dossier to the public Gallery, or manage its listing. |
| W9 | `errors.libraryFull` | Your library is full. Free a slot or upgrade. | The Library is full. Delete a saved settlement or change your plan. |
| (c) | `HowToUse.jsx` (the Guide) | Polish with AI; Session Mode (twice in one entry) | Narrate with AI; Session mode |
| (c) | `howto/HandbookVoiced.jsx` | Polish with AI | Narrate with AI |
| (c) | `organic/samples/look/LookRail.jsx` (the look's sample rail) | Session Mode, Edit Dossier, New Draft, their hints, "public gallery" | as the live rail now prints them |

THE PROOFS. W5: an edit stamps `_authored` (`store/settlementSlice.js` `applyUserEditAction`, `domain/npc/characterEdit.js`),
`domain/canonStatus.js` tags it user canon and locked, `domain/regenerationPolicy.js` keeps it in every mode, and
`tests/generators/regenPreservesUserCanon.test.js` holds it through the real pipeline (green here). W9: `store/authSlice.js`
`TIER_GATE`: the free plan holds 3 saves, Cartographer holds no limit, so a plan with more room exists. W1: the dialog's title
and subline read from their own keys, untouched. W3: `ForgeAgain` calls the same roll on the same choices.

## NOT BUILT (each a line the code does not prove)

- W2's hint "Back to the form. The current draft is discarded.": "New Draft" (now "Start over") goes to the Create landing
  (`GenerateWizard.jsx` `doExit('new')`: the mode is cleared, so the hero and the plans' picker stand, not the form); it is
  "Back" that returns to the form. The hint stays "The current draft is cleared."
- W7 whole: the saved page's export sheet hands a PDF (three kinds) OR a Foundry VTT module, a zip
  (`settlement/ExportSheet.jsx` format choice; `foundry/generateFoundryModule.js` downloads `<id>.zip`; the flag
  `foundryExport` is on by default in `lib/flagRegistry.js`). So "Export Dossier" stays, and the made draft's hover title
  "PDF without saving" stays.

## SIGNED BY THE SEAT (N-96)

(a) Pins moved with their strings (N-96 point (d) of the seating message), old beside new, each in the same commit:
- `tests/components/actionsPanelRelocation.test.jsx`: "Session Mode" to "Session mode"; "Edit (Cartographer)" (2) to "Edit dossier"; /Unlock all exports for this settlement/ to /^Unlock exports$/.
- `tests/components/draftActionsInTheBox.test.jsx`: Forge again's title to the W3 line; "New Draft" (2) to "Start over".
- `tests/ui/wizardOutputToolbar.test.jsx`: /new draft/ to /start over/.
- `tests/components/launchLock.dossier.test.jsx`: the unlock control's name (4 places) to "Unlock exports"; its title pinned EQUAL TO THE LABEL becomes pinned ABSENT (W1); "Edit (Cartographer)" (3) and "Edit Dossier" (1) to "Edit dossier"; "Polish with AI" to "Narrate with AI".
- `tests/components/liveFaultsMarkAndPrice.test.jsx`: /Polish with AI/ to /Narrate with AI/.
- `tests/components/saveToLibraryFullLibrary.test.jsx`: the full-library sentence to W9's.
- `tests/ui/dossierRailLive.test.jsx`: the guard that the rail's file hardcodes no rung word, moved to the new words ("Session mode", "Edit dossier", "Narrate with AI"); the live confirm's button "Regenerate narrative" (2) to "Narrate again"; the progress arm's /Polish/ and /Regenerate/ to /^Narrate with AI/ and /^Narrate again/; the edit-mode arm still takes its verbs and costs from `DossierNarrativeButtons.jsx` as drawn, and maps their two words to the box's two.
- `tests/ui/editModeVerbsInTheBox.test.jsx`: "Regenerate (3 credits)" to "Narrate again (3 credits)"; "Session Mode" (3) to "Session mode"; "Edit Gallery Listing" (3) to "Edit Gallery listing"; "Edit (Cartographer)" to "Edit dossier"; the two ruled hints (W4, W8).
- Browser specs (not run here; they run under the repository's own config): `e2e/draft-actions-box.spec.js` ("New Draft" to "Start over"; the unlock control to "Unlock exports"), `e2e/draft-verbs-box.spec.js` ("New Draft" (2) to "Start over"), `e2e/edit-mode-verbs-in-the-box.spec.js` ("Edit Dossier" (2) to "Edit dossier"; "Generate Narrative" (2) to "Narrate with AI"; "Session Mode" (3) to "Session mode"), `e2e/flow-a-generate-save-export.spec.js` ("New Draft" (2) to "Start over").

(b) Two choices between honest readings, the cheaper taken:
- `organic/DossierRail.jsx`: edit mode's two verbs now read the read mode's own keys (`ai.polishCta`, `ai.regenerateCta`) with edit mode's cost, in place of two literals with the same words: the AI's act has one name by construction, and the guard above moves to the new words without a row let off. One import of the strings' module is added; no markup, style or condition.
- `settlement/NextActionRail.jsx`: the edit rung's label was a choice of three words by plan and phase; with all three now "Edit dossier" the choice is one literal. The icon, the hint's choice and the lock are unchanged.

## FOR THE CHAIR: OTHER PLACES THAT PRINT AN OLD WORD (listed, not changed)

- `src/components/dossier/DossierNarrativeButtons.jsx:61,81,116`: "Generate Narrative", "Weaving…", "Regenerate", "Regenerating…" (the made draft's and the dossier's own narrative buttons; `e2e/flow-b-auth-credits-ai.spec.js` clicks "Generate Narrative" there and `tests/security/moneyPathCoverageContract.test.js` pins that word in that spec, so it is not touched).
- `src/components/settlement/NextActionRail.jsx:112-114` and `src/components/organic/DossierRail.jsx:313-315`: the confirm "Regenerate the narrative?" and its button "Regenerate" (a dialog).
- `src/copy/en.js` `staleNarrative.regenerateTitle` "Regenerate narrative" (`StaleNarrativeModal.jsx`, a dialog).
- `src/components/SettlementDetail.jsx:508`: the share panel's heading "Edit Gallery Listing".
- `src/components/settlementDetail/SettlementDetailActions.jsx:50,53,63,77,92,94`: "Edit (Cartographer)", "Edit Dossier", "Session Mode", "Export Dossier", "public gallery", "Edit Gallery Listing"; the old head strip, imported by no file under `src/` (a test still mounts it).
- `src/components/generate/nextSteps.js:29`: "Your library is full. Free a slot or upgrade." (NEXT STEPS 1's card).
- `src/store/galleryImportSettlement.js:43`: "Your library is full. Free up a slot or upgrade to import more settlements." (the Gallery's import).
- `src/components/organic/samples/look/LookOverview.jsx:153,156,159`: the look's sample bar prints "New Draft" (and "Regenerate draft"), a picture of the old bar.
- FOLLOWS BY ITS KEY, said so the chair sees it: `src/components/settlement/AIInlineCard.jsx:82` prints `ai.polishCta`, so it now reads "Narrate with AI".

## FOR THE OWNER'S SIGNING (COMMON point 8: a figure that rises; nothing here is signed by the seat)

- THE FIRST PAINT, by one fresh `npm run build` of the base and one of this tree, read by `tests/build/vendorPdfLazy.test.js`
  with VERIFY_DIST=1: the entry's static closure 1,308,367 B raw on both (equal); gzip 411,567 to 411,587 B (+20); Brotli
  344,537 to 344,599 B (+62). Both trees stand over the file's budgets already (the lane carries what is signed at the
  join); no budget is touched. `tests/build/firstPaintNonJs.test.js`: the render-blocking CSS 19,991 B on both (equal).

## THE GATES

- Every test that pins a moved string, and every test file that imports a changed file (77 files by name): green but for
  `tests/components/phoneChromeFloor.census.test.js` (3) and `tests/copy/voiceMechanics.test.js` (2), red at the base in the
  same cases with the same printed rows, line for line.
- `tests/lint` and `tests/design` whole, on the base and on this tree: 65 failed, 3,821 passed, 18 skipped on each; the same
  cases red on each, none only this tree's. One row moves inside a case red on both: the un-anchored negative at
  `tests/ui/dossierRailLive.test.jsx` line 382 reads 384 (two lines this unit added above it); its count is unchanged.
- `tests/lint/appVoice.walker.test.js`: green; its register is not touched.
- `npx eslint` on every changed file: clean.

## RESUME PLAN

A successor on another account starts here alone: fetch `lane/frame-words-2026-12-15`; if its tip is the sha the chair's
file names for this seat, every line above is built and pushed. What is left is the close (seating point 5 (e)) if no close
line stands in the chair's file: `tests/lint` and `tests/design` whole on the tip beside the base's, then the close line.
