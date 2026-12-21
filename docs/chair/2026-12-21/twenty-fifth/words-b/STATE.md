# WORDS 2 (lane/words-b-2026-12-21): STATE

Base: d11b07462b409c46026431d2bb60310ca32ff3ce (tip of lane/fifth-join-2026-12-13). Chair: session_01FbPLbfh7dQQL1Kuspv9seL.
Updated: 2026-12-21 (UTC), after groups C and D.

## BUILT
- Group A, plain: 6597eeb0.
- Group A, held: bb901a25 (en.js regenerateHint "{cost} credits (middle dot) replaces the current prose"; DossierRail.jsx and NextActionRail.jsx "The current narrative and daily-life prose will be replaced by a fresh pass, and this spends credits. Chronicle history is preserved."; PowerTab.jsx and DailyLifeTab.jsx "For the DM only. Nothing here appears on a player view or a shared page."). For the chair and a second reader before it joins.
- Group A, Devices.jsx "Dossier tabs" with every selector that finds the row by it (seven under tests/security, by the chair's ruling): e2f1c93d.
- Group A, the readers' cures (held): c5c190d9.
- Group B, plain: 583ca2c8.
- Group B, held: 68ddcf1b (TraditionsTab.jsx "No traditions are shared for {name}."; useGalleryPageState.js NOT_OPEN_TITLE and SHARE_LINK_NOT_AVAILABLE; GalleryDetail.jsx "Clone the public-safe version into your library"; GalleryComments.jsx "This comment was removed by moderation." and "This permanently removes the comment from the public discussion."; GalleryReportDialog.jsx "Reports are reviewed by developer/admin accounts."; PartyLinkView.jsx "This link is private; the settlement is not listed in the gallery through it." with its twin in samples/look/registry.jsx). For the chair and a second reader.
- Merge of join 23 (lane/fifth-join-2026-12-13 at ff5f629e): ff65fe63. In GalleryDetail.jsx, GalleryComments.jsx, GalleryReportDialog.jsx, useGalleryPageState.js and tests doorsCuresShareLink, underDevelopmentDoors, galleryDetailRestore, galleryNotOpenPage the join's side stands whole: group B's lines there (583ca2c8, 68ddcf1b) are undone by the chair's hold.
- Group B2, plain: 8bac15d1 (GalleryComments.jsx counter "{n}/2000"; the failures, six through en.js errors.commentsLoadFail, commentPostFail, commentDeleteFail, commentLikeFail; useGalleryPageState.js "Your like could not be saved.", "Reaction could not be saved.", "Report could not be sent.").
- Group B2, held: d380bff9 (GalleryDetail.jsx "Clone the public-safe version into your library"; GalleryComments.jsx "This comment was removed by moderation." and "This permanently removes the comment from the public discussion."). For the chair and a second reader.
- The sameness census cured in the source (the chair's ruling): 59b9aef9. ViabilityTab.jsx FIRST_SURVEY_LABEL and pdf/sections/ViabilityAssessment.jsx read copy/sectionHelp.js FIRST_SURVEY_SENTENCE.
- Group C, plain: c1cc8e11. Group C, held: 18b09d57 (sharing.js "set Hide all secrets to No.", yes "Yes", no "No"; shareSettings.js newLink "New link").
- Group D, plain: 77370138. Group D, held: bd288079 (GalleryDetail.jsx "Sign in to like"; shareSettings.js "Shown in its Community tab.").
- Merge of the combined copy at b81a15f6: 4f70ea78 (one file met: SettlementDossierHero.jsx, the join's colour and group B's words both kept).
- The three security selectors re-aimed (the chair's rulings of 04:30 UTC): a11e2e19.
- Group C, the two rows held for them ("Edit The settlement", "Discard and go back"): e06b54e4.

## ALREADY GONE
- WizardOutputToolbar.jsx "Forge again", "Forging(ellipsis)", "The same settings, a new draft. The current draft is discarded.", "Start over", "Back to the start of Forge. The current draft is discarded.": `ForgeAgain`, `NewDraft` imported by nothing; left.
- DraftActions.jsx "Change settings", "Back to the form, your settings kept. The current draft is discarded.", "Sign in to forge again", "One forge a day without an account.": drawn by nothing; left.
- DraftActions.jsx "Edit" (signed out): not drawn.
- plotHooks.js "Defense": built in group A (6597eeb0).
- GalleryReportDialog.jsx "Reports are reviewed by developer/admin accounts.": not on the join's page.
- GalleryReportDialog.jsx "Sending...", GalleryComments.jsx "Posting...": the join prints them with the ellipsis already.
- SettlementDossierHero.jsx "Loading...": moved by group B to "Opening the dossier(ellipsis)"; group D's "Loading(ellipsis)" not built over it.
- NPCsTab.jsx institution doors (EntityLink.jsx): already spoken "Go to {printed}".
- Not built by the chair's ruling: "Opening settlement...", the two lines of a settlement that does not open, "Your gallery listing": the join's words stand.
- npcComponents.jsx "Pin this NPC so the AI leaves it unchanged.", "Pinned. The AI will not rewrite this NPC.", "Toggle relationship between": mounted by nothing in the app (tests/ui/dossierEntityLink.test.jsx renders it); left.

## WAITS FOR THE POWERS LANE
- None: PowerTab.jsx "Who holds and who contests the seat. Open a power to see the institutions behind it." and "No power structure data." were found on the base and built.

## NOT FOUND
- None.

## WAITS FOR THE TOWN LANE
- townPages.js "This name is already used in {Town}. Pick another." and "{Power} cannot be renamed yet because of how its details are shared.": not on the base.
- "Edit Constraint", "The Powers": not on the base.

## FOR THE ONE PASS
- A spoken name holding an apostrophe ("Go to Harbour master's office"): the site has no shared function that curls one; none written.

## NOT BUILT
- None.

## TWO PLACES
- "Edit settlement name": DossierBar.jsx and DossierHeaderRow.jsx (tests/ui/dossierBarLive.test.jsx holds them equal).
- "Each bar shows how ready the settlement is for that threat": DefenseTab.jsx and src/pdf/sections/DefenseSecurity.jsx (tests/components/doorsCuresThreatCaption.test.jsx holds them to one sentence).
- "Open a power to see the institutions behind it.": PowerTab.jsx and power/PowerStrata.jsx.
- "e.g. an orc warband hold": NotesTab.jsx and organic/samples/look/LookNotes.jsx.
- "Regenerate the narrative?", "Regenerate": DossierRail.jsx and NextActionRail.jsx.
- sectionHelp.js "As judged at the first survey": the pill and the PDF Overview caption (SYSTEMS_HEALTH_VINTAGE, one constant).
- "Open the Crisis tab": OverviewTab.jsx and crisisPage.js CRISIS_PAGE_COPY.pointer.
- OverviewTab.jsx "Magical Capability": also matched by src/domain/coherence/magicWordsFindings.js MAGIC_GRADE_LABEL, moved to "Magical capability".
- Cover.jsx "Unnamed Settlement": the cover prints viewModel.js identity.name first; both moved. viewModel.js line 290's name (not on the cover) left.
- PDF chapter heads: SettlementPDF.jsx contents and each section's title; Overview.jsx "History & Founding (17)".
- economyFreshness.js sentences: the frozen canonical rows of DS-ECO-7 in docs/content/RECEIPT_POOLS_DOSSIER_STATE.md re-recorded (the generated corpus reads the constant).

## SHARED KEYS AND FORMATTERS
- galleryUtils.js formatDate ("Dec 12, 2026"): day, short month, year; it also prints on Gallery cards, comments, moderation and the sample registry.
- en.js errors.saveFailed: also prints in CampaignImportPanel.jsx.
- en.js state.badges.raw: read only by DossierBar.jsx. en.js save.primary: read only by NextActionRail.jsx.

## THE OWNER'S WORD OF ABOUT 04:56 UTC ("Remove the ? And their associated text")
- No open row of this lane re-words a "?" note or its hover. Pushed rows of that kind (sectionHelp.js, Devices.jsx's "About {head}") stay; they leave at POP-UPS 4's join.

## FOR STRIKING
- galleryUtils.js formatDate: a fixed three-letter month (Sep, not Sept), old "Dec 12, 2026" -> new "12 Dec 2026".
- NotesTab.jsx counter (shared by both fields): old "90000/100000" -> new "90,000 / 100,000".
- OutputContainer.jsx "Loading section": where the tab's label is not found, old "Loading section" -> new "Loading (ellipsis)".
- DefenseTab.jsx caption: the Realm's clause (drawn only while the Realm is open) kept before the full stop.
- ExportDraftButton.jsx: the call still hands the error's text to errors.pdfExportFail, which no longer prints it.
- Devices.jsx "What this shows": "About {head}" where the head is words; a head drawn as markup keeps "What this shows" (none on the page carries a "?" today).
- GalleryComments.jsx spoken name "Removed comment": kept (no words given for it).
- GalleryComments.jsx counter: old "{n}/2000" -> new "{n} / 2,000", the count with a thousands comma.
- useGalleryPageState.js: old "Reaction could not be saved." -> new "Your reaction was not saved. Try again."
- GalleryComments.jsx: the report's and the pin's failures, which the ratchet does not read, stay literals in their new words; the throws' fallbacks (never printed) are left.
- EditingPage.jsx spoken name: a heading read mid-sentence by headingMidSentence (words small, an abbreviation such as "NPCs" kept); a name field's words untouched. Parts by heading: Founding, Major Historical Events, Current Tensions, NPC Relationships, The settlement, Settlement Origin, Key NPCs.
- PartMarks.jsx: a `spoken` label beside a heading's label, given to Settlement Origin alone ("Edit settlement origin"); "Hide {label}" unchanged.
- townPages.js addPerson "Add an NPC" also names the plus mark beside the NPCs head (the same key).
- InstitutionLink.jsx: spoken "Go to {printed}" (it had the hover alone); samples/look/LookPeople.jsx's house link the same.
- shareSettings.js descriptionNote cut: ShareToGallery.jsx's Description field read the same key and prints no note now.
- Not moved, not on a settlement's page: foundry/journalPages.js chapter names; PDF Relationships.jsx and Overview.jsx conflict titles joined by " vs " (the order named the "Parties:" lines); EconomicsTab.jsx head "Food Security".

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
- Group B: tests/components/doorsCuresSectionHelp.test.jsx (the Institutions help: now absent, both doors); tests/ui/tabs.smoke.test.js, tests/ui/relationshipsLookMount.test.jsx (the cut pills now absent); tests/ui/organicInfoPill.test.jsx ("What this shows" -> "About Economic flows"); sectionHelp's vintage in g5FirstSurveyCopy, g5FirstSurveyPdfTwins, doorsCuresSystemsHealthVintage, tailDisplayCivic4BatchA; magicOneAnswer, magicMeasuresApart, statBandsOverDigits, generalDeskTabFlow, foodWordEverySurface (the score labels); crisisPage.test.js; plotHooksLook, generalDeskTabFlow (the empty plot hooks line); guidanceLook, tabs.smoke (Guidance heads and empty line); economyFreshnessNote, economyReadModelCoverage (the freshness sentences); organicDevices, economicsLedgerProves (the blue key); npcRowLockToggle (the pin's hover); dossier.smoke, relationshipsLookMount (the tie's spoken name); relationshipsEmptyTensions, relationshipsTab.determinism; traditionsTab, traditionsLookMount (the cut opening line; the empty line); lookChromeSearch, dossierSearchExampleWords, dossier.smoke (the search's example and its quotes); galleryDetailRestore ("Your Gallery listing"); versionsLookMount ("Under development"); restoredSubsections ("History & founding (17)"); tailDisplayCivic3V2, pageLaws law2/law3/law8, bar5FoodFacts ("Failed this year" without its mark); samenessCensus.walker (the NPCs pill -> the Systems health pill in its fixtures); presumedThings.widened.register.json (ServicesTab.jsx's cured row out).
- Group B held: tests/components/doorsCuresShareLink, underDevelopmentDoors, tests/ui/galleryNotOpenPage (undone by the merge with their lines).
- Group B2: tests/ui/galleryCommentsTombstone, galleryFixedRefusalLines, galleryCommentThreads (the failures); held: presumedThings.widened.register.json (GalleryDetail.jsx's row, text and hash).
- The e2e files are re-aimed and not run here.

## RED AND WHY (all red on the base before any change; same after)
- tests/components/dossierPhoneFloorAllViews.test.jsx (2: 19 views of 20).
- tests/components/exportDraftButton.test.jsx (1: the export-capable tier).
- tests/ui/dossierBarLive.test.jsx (2: blot styles on the owner's face; the one importer).
- tests/ui/dossierFrameSwitch.test.jsx (2: shared page, player view).
- tests/ui/editModeVerbsInTheBox.test.jsx (1: the host).
- tests/lint/presumptionClasses.walker.test.js (2: other files' lines).
- tests/ui/lookChromeIndexTabs.test.jsx (4: inline drawing); tests/copy/defencePrinted.test.jsx (1: NEW1).
- Group C: tests/ui/townPagesAddingSearch, townPagesPersonQuill, townPagesAddingActions, e2e/town-adding-actions.spec.js, tests/components/institutionsInverted; held: shareSettingsWords, shareSettingsPanel, makerSharingFromBefore, makerSharingLive.
- Group D: tests/ui/institutionLink, institutionLinkTabs.integration, tests/components/powerTabSupport (the button by "Go to {name}"); held: shareSettingsPanel, shareSettingsWords, makerSharingLive (the cut note), tests/design/galleryCountWords (the like's label).
- The census cure: g5FirstSurveyCopy, g5FirstSurveyPdfTwins (the source pins to the import).
- On b81a15f6 too: tests/lint/loadingNarrationRatchet.test.js (the silent boundaries, 37 of 36), tests/ui/powerTabSwitch.test.jsx (3: the "top" address).
- On join 23 too: tests/components/phoneChromeFloor.census.test.js (2), tests/generators/upkeepVocation.test.jsx, tests/lint/institutionLabelSeam.census.test.js, tests/lint/proseNumerics.test.js (3), tests/security/houseDescReadCensus.test.js (the census's pinned total); tests/components/launchLock.upsells.test.jsx (Import (premium)); tests/ui/partyLinkView.test.jsx (the listed page's vote); presumedThings.walker's stale row for ChangeModeBar.jsx.
- Group B list: magicMeasuresApart (1), tailDisplayCivicBatch2 (1), supplyLineWord (1), economyReadModelCoverage (1), presumedThings.walker (3), restoredSubsections (1: Coaching inn), lookPatternGuard (2), peopleRollProves (1), galleryCommentsTombstone (1: the kebab).
- tests/lint/samenessCensus.walker.test.js: cured by 59b9aef9, green.

## RESUME PLAN
1. git fetch origin lane/words-b-2026-12-21 lane/fifth-join-2026-12-13; work on lane/words-b-2026-12-21.
2. Read COMMON-TWENTY-FIFTH.md (record branch lane/chair-2026-11-08), the seating message's rules, and this file.
3. Before a group: take the tip the chair names by a plain merge.
4. Groups A to D are built, the chair's rulings are in, the lane is closed at this tip. A successor starts from the chair's next message.
5. Each group: plain rows in one commit, held rows in a second; name rows here by file and old words only.
6. Run the tests that name the changed words; push by HEAD:refs/heads/lane/words-b-2026-12-21; one line to the chair.
