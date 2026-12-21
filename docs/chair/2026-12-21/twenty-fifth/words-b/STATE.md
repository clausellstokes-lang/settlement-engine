# WORDS 2 (lane/words-b-2026-12-21): STATE

Base: d11b07462b409c46026431d2bb60310ca32ff3ce (tip of lane/fifth-join-2026-12-13). Chair: session_01FbPLbfh7dQQL1Kuspv9seL.
Updated: 2026-12-21 (UTC), group A.

## BUILT
- Group A, plain rows: 6597eeb0.
- Group A, held rows (66, 86, 119): bb901a25; read by the chair and a second reader before it joins.
- Row 86 at both places: DossierRail.jsx and NextActionRail.jsx. Row 119 at PowerTab.jsx and DailyLifeTab.jsx; the same line in WhoRunsThisTownPanel.jsx is mounted by nothing and left.

## ALREADY GONE (group A rule 2)
- Rows 47-51 (Forge again, its hover and wait; Start over, its hover): `ForgeAgain`, `NewDraft` in src/components/generate/WizardOutputToolbar.jsx are imported by nothing; left as they are.
- Rows 52-55 (Change settings and its note; Sign in to forge again and its note): CHANGE_SETTINGS, CHANGE_SETTINGS_HINT, SIGN_IN_TO_FORGE, SIGN_IN_TO_FORGE_HINT in src/components/organic/DraftActions.jsx are drawn by nothing; left as they are.
- Row 124 (a made draft's "Edit", signed out): not drawn (DraftActions.jsx point 4).

## STOPPED (waits for the chair)
- Row 91 ("Dossier tabs" -> "Dossier pages", src/components/organic/Devices.jsx:466): seven files under tests/security select the sub tab row by that name. Not built; case sent to the chair.

## WAITS FOR THE POWERS LANE
- None: both Power rows (116, 120) were found on the base and built.

## NOT FOUND
- None.

## NOT BUILT
- None.

## TWO PLACES (order (f), group A rule 8)
- Row 1: src/components/organic/DossierBar.jsx and its live twin src/components/dossier/DossierHeaderRow.jsx (tests/ui/dossierBarLive.test.jsx holds them equal).
- Row 115: src/components/new/tabs/DefenseTab.jsx and src/pdf/sections/DefenseSecurity.jsx (tests/components/doorsCuresThreatCaption.test.jsx holds the tab and the chapter to one sentence).
- Row 116: src/components/new/tabs/PowerTab.jsx and src/components/new/tabs/power/PowerStrata.jsx.
- Row 128: src/components/new/tabs/NotesTab.jsx and its frozen copy src/components/organic/samples/look/LookNotes.jsx.
- Rows 85, 88: src/components/organic/DossierRail.jsx and src/components/settlement/NextActionRail.jsx.

## SHARED KEYS AND FORMATTERS
- Row 20 and 17 (rule 7): the shared formatter galleryUtils.js :: formatDate now prints day, short month, year; it also prints on the Gallery cards, comments, moderation and the sample registry.
- Row 36: en.js errors.saveFailed also prints in the Library's campaign import (CampaignImportPanel.jsx).
- Row 3: en.js state.badges.raw is read only by DossierBar.jsx.
- Row 56: en.js save.primary is read only by NextActionRail.jsx.

## FOR STRIKING
- Rows 17, 20: "short month" built as a fixed three-letter month (Sep, not the browser's Sept), old "Dec 12, 2026" -> new "12 Dec 2026".
- Row 129: the counter component is shared, so the DM notes counter takes the same form, old "90000/100000" -> new "90,000 / 100,000".
- Row 104: where the tab's label is not found the wait reads "Loading (ellipsis)".
- Row 115: the Realm's clause (drawn only while the Realm is open) is kept inside the new caption, before its full stop.
- Row 41: the call still hands the error's text to the key, which no longer prints it.
- Row 1: unmounted DossierHeaderRow.jsx changed with DossierBar.jsx (its twin).

## CHOICES NOT BUILT
- None.

## TESTS RE-AIMED (each with its sentence's commit)
- tests/ui/dossierBarLive.test.jsx: "Edit settlement name" -> "Rename settlement"; the choice's group name CHOICE_WORDS -> "Text shown"; rows 1, 2.
- tests/ui/dossierFrameSwitch.test.jsx, tests/components/renameConsolidation.test.jsx, e2e/phone-reads.spec.js: "Edit settlement name" -> "Rename settlement"; row 1.
- tests/ui/dossierBarOneRow.test.jsx: "Dec 6, 2026" -> "6 Dec 2026"; "Edited (middle dot) 2" -> "2 hand edits"; title "Narrative added" -> none; "Raw" -> "Simulated" (negative); rows 3, 9, 14, 20.
- tests/ui/savedHeadStripInTheBar.test.jsx: edited hint and count; "Narrative added" -> none; "Raw" -> "Simulated" (negative); rows 3, 9, 14, 15.
- tests/components/lookPanelsPageHead.test.jsx: edited hint and count; the draft chip found by its word with no title; canon title and "Canon(middle dot) 3" -> "Canon(middle dot) 3 events"; "Raw" -> "Simulated" (negative); rows 3, 11-15.
- tests/ui/galleryVisitorGuarantee.test.jsx: "Shared Mar 4, 2026" -> "Shared 4 Mar 2026"; row 17.
- tests/components/doorsWorksRows.test.jsx, e2e/box-action-lines.spec.js: "Apply your first event" -> "Apply an event"; row 58.
- tests/components/draftActionsInTheBox.test.jsx, tests/components/notesTabLook.test.jsx: "Saving..." -> "Saving(ellipsis)"; rows 34, 131.
- tests/components/notesTabLook.test.jsx: heads "DM Notes", "Campaign Context" -> "DM notes", "Campaign context"; the example; counters "12/4000", "4000/4000", "90000/100000" -> "12 / 4,000", "4,000 / 4,000", "90,000 / 100,000"; rows 99, 101, 128, 129.
- tests/components/publicChronicleTab.test.jsx: absent heads "DM Notes", "AI Notes", "Campaign Context" -> "DM notes", "AI notes", "Campaign context"; rows 99-101.
- tests/edgeFunctions/contracts.test.js: /Campaign Context/ -> />Campaign context</; row 101.
- tests/lint/presumptionClasses.register.json: the NotesTab row's text and hash moved to the new example; row 128.
- tests/components/exportDraftButton.test.jsx, tests/components/exportLaunchTeaser.test.jsx (the draft's entry), e2e/draft-actions-box.spec.js: "Export PDF" -> "Export dossier"; row 39.
- tests/components/saveToLibraryFullLibrary.test.jsx: the save's failure; row 36.
- tests/components/powerTabSupport.test.jsx: /Grand Market profile/ -> "Go to Grand Market"; row 125.
- tests/components/statBandsOverDigits.test.jsx, tests/ui/generalDeskTabFlow.test.js: "Monster Defence" -> "Monster defence"; row 109.
- tests/components/doorsCuresThreatCaption.test.jsx, tests/ui/defenseTabFlow.test.js: the threat caption; row 115.
- tests/domain/plotHooks.test.js: "Defense" -> "Defence"; row 28.
- tests/ui/bookmarkLinesSwitch.test.jsx, e2e/editor-out.spec.js, e2e/town-adding-actions.spec.js: "Stop Editing" -> "Stop editing"; row 71.
- tests/ui/editModeVerbsInTheBox.test.jsx, e2e/edit-mode-verbs-in-the-box.spec.js: "Stop editing", "Remove narrative", the three cut hints -> undefined, "Reset" -> "Reset to draft", the reset question's body; rows 70-74, 80, 83, 84.
- tests/ui/questionsInPlace.test.jsx, e2e/questions-in-place.spec.js (held commit): the question's body; row 86.
- tests/ui/dossierRailLive.test.jsx, tests/ui/questionsInPlace.test.jsx, e2e/questions-in-place.spec.js: "Regenerate the narrative?" -> "Narrate again?", "Regenerate" -> "Narrate again" (the answer now sought inside the question, as it shares the line's words); rows 85, 88.
- tests/ui/versionsLookMount.test.jsx, tests/build/versionDiffLazy.test.js: the empty Versions line; row 137.
- e2e/saved-head-strip.spec.js, e2e/dossier-bar-one-row.spec.js: the draft chip found by its word with no title; row 11.
- tests/helpers/pageLaws/*.mjs, tests/components/dossierPhoneFloorAllViews.test.jsx (its baselines' keys), tests/domain/bar6PowersCards.test.js, tests/domain/bar5PowersStanding.test.js (their views' keys): "Summary/Plot Hooks" -> "Summary/Plot hooks", "World/Daily Life" -> "World/Daily life"; rows 93, 98.
- The e2e files above are re-aimed and not run here.

## RED AND WHY
- Red on the base before any change (same failures after): tests/components/dossierPhoneFloorAllViews.test.jsx (2, the walk visits 19 views of 20); tests/components/exportDraftButton.test.jsx (1, the export-capable tier); tests/ui/dossierBarLive.test.jsx (2: the owner's face's blot styles, the one importer); tests/ui/dossierFrameSwitch.test.jsx (2, shared page and player view); tests/ui/editModeVerbsInTheBox.test.jsx (1, the host); tests/lint/presumptionClasses.walker.test.js (2, unbanked lines of other files).

## RESUME PLAN
1. git fetch origin lane/words-b-2026-12-21 lane/fifth-join-2026-12-13; work on lane/words-b-2026-12-21.
2. Read COMMON-TWENTY-FIFTH.md (record branch lane/chair-2026-11-08) and this file.
3. Row 91 waits for the chair's ruling on the seven security selectors.
4. Next: the chair's group B (the rest of the read page), then C (Edit mode), then D.
5. Each group: plain rows in one commit, held rows in a second; run the tests that name the changed words; push by HEAD:refs/heads/lane/words-b-2026-12-21; one line to the chair.
