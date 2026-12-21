# WORDS 2 (lane/words-b-2026-12-21): STATE

Base: d11b07462b409c46026431d2bb60310ca32ff3ce (tip of lane/fifth-join-2026-12-13). Chair: session_01FbPLbfh7dQQL1Kuspv9seL.
Updated: 2026-12-21 (UTC), after group A.

## BUILT
- Group A, plain: 6597eeb0.
- Group A, held: bb901a25 (en.js regenerateHint "{cost} credits (middle dot) replaces the current prose"; DossierRail.jsx and NextActionRail.jsx "The current narrative and daily-life prose will be replaced by a fresh pass, and this spends credits. Chronicle history is preserved."; PowerTab.jsx and DailyLifeTab.jsx "For the DM only. Nothing here appears on a player view or a shared page."). For the chair and a second reader before it joins.
- Group A, Devices.jsx "Dossier tabs" with every selector that finds the row by it (seven under tests/security, by the chair's ruling): e2f1c93d.

## ALREADY GONE
- WizardOutputToolbar.jsx "Forge again", "Forging(ellipsis)", "The same settings, a new draft. The current draft is discarded.", "Start over", "Back to the start of Forge. The current draft is discarded.": `ForgeAgain`, `NewDraft` imported by nothing; left.
- DraftActions.jsx "Change settings", "Back to the form, your settings kept. The current draft is discarded.", "Sign in to forge again", "One forge a day without an account.": drawn by nothing; left.
- DraftActions.jsx "Edit" (signed out): not drawn.
- WhoRunsThisTownPanel.jsx "For the DM only. Nothing here appears on a player view or a shared page.": mounted by nothing; left.

## WAITS FOR THE POWERS LANE
- None: PowerTab.jsx "Who holds and who contests the seat. Open a power to see the institutions behind it." and "No power structure data." were found on the base and built.

## NOT FOUND
- None.

## NOT BUILT
- None.

## TWO PLACES
- "Edit settlement name": DossierBar.jsx and DossierHeaderRow.jsx (tests/ui/dossierBarLive.test.jsx holds them equal).
- "Each bar shows how ready the settlement is for that threat": DefenseTab.jsx and src/pdf/sections/DefenseSecurity.jsx (tests/components/doorsCuresThreatCaption.test.jsx holds them to one sentence).
- "Open a power to see the institutions behind it.": PowerTab.jsx and power/PowerStrata.jsx.
- "e.g. an orc warband hold": NotesTab.jsx and organic/samples/look/LookNotes.jsx.
- "Regenerate the narrative?", "Regenerate": DossierRail.jsx and NextActionRail.jsx.

## SHARED KEYS AND FORMATTERS
- galleryUtils.js formatDate ("Dec 12, 2026"): day, short month, year; it also prints on Gallery cards, comments, moderation and the sample registry.
- en.js errors.saveFailed: also prints in CampaignImportPanel.jsx.
- en.js state.badges.raw: read only by DossierBar.jsx. en.js save.primary: read only by NextActionRail.jsx.

## FOR STRIKING
- galleryUtils.js formatDate: a fixed three-letter month (Sep, not Sept), old "Dec 12, 2026" -> new "12 Dec 2026".
- NotesTab.jsx counter (shared by both fields): old "90000/100000" -> new "90,000 / 100,000".
- OutputContainer.jsx "Loading section": where the tab's label is not found, old "Loading section" -> new "Loading (ellipsis)".
- DefenseTab.jsx caption: the Realm's clause (drawn only while the Realm is open) kept before the full stop.
- ExportDraftButton.jsx: the call still hands the error's text to errors.pdfExportFail, which no longer prints it.

## CHOICES NOT BUILT
- None.

## TESTS RE-AIMED (each in its sentence's commit)
- tests/ui/dossierBarLive.test.jsx: "Edit settlement name" -> "Rename settlement"; the group's name CHOICE_WORDS -> "Text shown".
- tests/ui/dossierFrameSwitch.test.jsx, tests/components/renameConsolidation.test.jsx, e2e/phone-reads.spec.js: "Edit settlement name" -> "Rename settlement".
- tests/ui/dossierBarOneRow.test.jsx: "Dec 6, 2026" -> "6 Dec 2026"; "Edited (middle dot) 2" -> "2 hand edits"; title "Narrative added" -> none; absent "Raw" -> absent "Simulated".
- tests/ui/savedHeadStripInTheBar.test.jsx: the edited hint and count; "Narrative added" -> none; absent "Raw" -> absent "Simulated".
- tests/components/lookPanelsPageHead.test.jsx: the edited hint and count; the draft chip found by "Saved" with no title; "In canon: changes are logged as in-world events." -> "Changes are logged as in-world events."; "Canon(middle dot) 3" -> "Canon(middle dot) 3 events"; absent "Raw" -> absent "Simulated".
- tests/ui/galleryVisitorGuarantee.test.jsx: "Shared Mar 4, 2026" -> "Shared 4 Mar 2026".
- tests/components/doorsWorksRows.test.jsx, e2e/box-action-lines.spec.js: "Apply your first event" -> "Apply an event".
- tests/components/draftActionsInTheBox.test.jsx, tests/components/notesTabLook.test.jsx: "Saving..." -> "Saving(ellipsis)".
- tests/components/notesTabLook.test.jsx: "DM Notes", "Campaign Context" -> "DM notes", "Campaign context"; the example; "12/4000", "4000/4000", "90000/100000" -> "12 / 4,000", "4,000 / 4,000", "90,000 / 100,000".
- tests/components/publicChronicleTab.test.jsx: absent "DM Notes", "AI Notes", "Campaign Context" -> absent "DM notes", "AI notes", "Campaign context".
- tests/edgeFunctions/contracts.test.js: /Campaign Context/ -> />Campaign context</.
- tests/lint/presumptionClasses.register.json: NotesTab.jsx's row, text and hash, to the new example.
- tests/components/exportDraftButton.test.jsx, tests/components/exportLaunchTeaser.test.jsx (ExportDraftButton's entry), e2e/draft-actions-box.spec.js: "Export PDF" -> "Export dossier".
- tests/components/saveToLibraryFullLibrary.test.jsx: errors.saveFailed.
- tests/components/powerTabSupport.test.jsx: /Grand Market profile/ -> "Go to Grand Market".
- tests/components/statBandsOverDigits.test.jsx, tests/ui/generalDeskTabFlow.test.js: "Monster Defence" -> "Monster defence".
- tests/components/doorsCuresThreatCaption.test.jsx, tests/ui/defenseTabFlow.test.js: the threat caption.
- tests/domain/plotHooks.test.js: "Defense" -> "Defence".
- tests/ui/bookmarkLinesSwitch.test.jsx, e2e/editor-out.spec.js, e2e/town-adding-actions.spec.js: "Stop Editing" -> "Stop editing".
- tests/ui/editModeVerbsInTheBox.test.jsx, e2e/edit-mode-verbs-in-the-box.spec.js: "Stop editing", "Remove narrative", three cut hints -> undefined, "Reset" -> "Reset to draft", the reset question's body.
- tests/ui/questionsInPlace.test.jsx, e2e/questions-in-place.spec.js (held commit): the question's body.
- tests/ui/dossierRailLive.test.jsx, tests/ui/questionsInPlace.test.jsx, e2e/questions-in-place.spec.js: "Regenerate the narrative?" -> "Narrate again?", "Regenerate" -> "Narrate again" (the answer sought inside the question, as it shares the line's words).
- tests/ui/versionsLookMount.test.jsx, tests/build/versionDiffLazy.test.js: "No history yet. Save or canonize to start the timeline."
- e2e/saved-head-strip.spec.js, e2e/dossier-bar-one-row.spec.js: the draft chip found by "Saved" with no title.
- tests/helpers/pageLaws/*.mjs, tests/components/dossierPhoneFloorAllViews.test.jsx (baseline keys), tests/domain/bar6PowersCards.test.js, tests/domain/bar5PowersStanding.test.js (view keys): "Summary/Plot Hooks", "World/Daily Life" -> "Summary/Plot hooks", "World/Daily life".
- e2f1c93d: "Dossier tabs" -> "Dossier pages" in seven tests/security files (the chair named them), eleven other tests and specs, and scripts/census/sameness-census.render.census.jsx.
- The e2e files are re-aimed and not run here.

## RED AND WHY (all red on the base before any change; same after)
- tests/components/dossierPhoneFloorAllViews.test.jsx (2: 19 views of 20).
- tests/components/exportDraftButton.test.jsx (1: the export-capable tier).
- tests/ui/dossierBarLive.test.jsx (2: blot styles on the owner's face; the one importer).
- tests/ui/dossierFrameSwitch.test.jsx (2: shared page, player view).
- tests/ui/editModeVerbsInTheBox.test.jsx (1: the host).
- tests/lint/presumptionClasses.walker.test.js (2: other files' lines).
- tests/ui/lookChromeIndexTabs.test.jsx (4: inline drawing); tests/copy/defencePrinted.test.jsx (1: NEW1).

## RESUME PLAN
1. git fetch origin lane/words-b-2026-12-21 lane/fifth-join-2026-12-13; work on lane/words-b-2026-12-21.
2. Read COMMON-TWENTY-FIFTH.md (record branch lane/chair-2026-11-08), the seating message's rules, and this file.
3. Before a group: take the tip the chair names by a plain merge.
4. Next: the chair's group B, then C (Edit mode), then D.
5. Each group: plain rows in one commit, held rows in a second; name rows here by file and old words only.
6. Run the tests that name the changed words; push by HEAD:refs/heads/lane/words-b-2026-12-21; one line to the chair.
