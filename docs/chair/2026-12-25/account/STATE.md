# ACCOUNT: STATE (lane/account-2026-12-25, from e604dbd5)

Three wishes of the owner for the account page: A the three switches on by default, B "Import data" and "Export data" taken out completely, C the two companies' marks.

## WHAT STANDS

- C. Before "Discord" and "Google" under Security, "Sign-in methods", stands that company's own mark (components/auth/providerMarks.jsx, unchanged), with the gap of the sign-in form. One a row, none in the button.
- A. The three switches are on for an account that has not chosen; research and market never run without an account, in the browser and on the server; migration 267 (written, applied nowhere); the words of the two rows, the Privacy policy (version 3), the sign-up form.
- B. "Import data" and "Export data" are gone from the Account page; the same file is gone from the Library's Select bar ("Export settlements (JSON)") and from the campaign folder ("Add settlements from an export file"). Every PDF, the campaign PDF, the Foundry module, the map picture and the frozen settlement's "Export PDF" stand. "Import notes" in the campaign folder stands: it is another feature, and only its last press led to the file. 25 files of src that nothing else used are gone. Database functions stand untouched.

- D (the second order). No press of the Account page has a look of its own. Gold is the one main act of a part, brown every other act, red what deletes, from its first press; plain words stay for the left column, a line of a list, the way back and Support's questions. Every setting that was a switch or a small square box is the site's two words "On" and "Off" (components/account/OnOff.jsx, with the Choice that stood in mail/MailParts.jsx). tests/lint/accountButtons.walker.test.js holds the rule, tests/ui/accountOnOff.test.jsx the two words.
- D also: the two sentences of an account being made stand on the "Sign in" side too, under Discord, Google and the email link (point a), and the Privacy policy says that on an account older than version 3 both kinds of research are off (point b).

- E (the second order). "AI model" with its list and its "Save" is not drawn while purchases are closed (lib/launchGate.js, purchasesOpen), and nothing stands in its place; the Guide's sentence on it goes and comes back with it. The saving, the server's field and every choice saved before are untouched. tests/ui/accountAiModelAtLaunch.test.jsx holds both states and that no other file prints the name.

## NEXT

- Nothing in this lane. Migration 267, the two edge functions (ingest-events, send-email) and the site go out by the owner's hand; no order among them is needed. No pull request was opened, by the order.

## RED, AND WHY

- The gates: lint 0 errors, typecheck:ratchet 167 of 167, typecheck:domain:strict 1113 of 1113, validate:packets and validate:migration-head pass.
- Old, by the same names over the start commit e604dbd5 (second worktree): copy/wordsBuildC RULED-7 V7; copy/landingClaimsParity 1; copy/landingProseGrounding 1; edgeFunctions/analyticsEventsBundle.freshness 2 (the committed bundle lags two events); lint/appVoice 1; lint/contractTestAntiVacuity 1; lint/entropyRootCensus 1 (the createPRNG figure); lint/mutationCoverageManifest 2; lint/observedShapeReaders 8; lint/oneList 1; lint/presumedThings 4; lint/sourceCitationIntegrity 2; lint/sovereigntyLightingContract 2; ui/dossierBookmarksSide 1; ui/homeLanding 7; ui/libraryLivingSurface 2; ui/newCampaignSwitch 1; ui/safetyReaderBytes 1; domain/display/offerStepsServed 5; build/sitemap 1; components/adminMobileGate 1 ("a refused resync ...").
- scripts/.observed-shape-readers-baseline.json still holds rows of files that are gone. Its own door (`node scripts/check-observed-shape-readers.mjs --write`) refuses in a shallow checkout ("genesis is not a committed ancestor"); the test was red before.
- A wide run by name, of about 600 files that touch what was changed, showed many more old reds (Create's screens, the dossier's words and prose walkers, viability, the ruling power's word, stale bundles of the edge functions). Each file red there was run over the start commit too, and only the names listed under THE BREAKER, 5, were mine. Those are cured.
- Browser: e2e/signin-one-container has four red cases (SIGNIN 15 P7 G3 three, SIGNIN 16 E-32 one), the same four over the start commit. e2e/account-questions-on-paper, library-lines, signin-boxes, human-check and private-messages are green; after the second order the four red cases are the same four. playwright.config.js starts an engine server that does not start on this ground (the committed engine bundle lacks four exports), so the cases were run by a copy of the config without it. The cases of dossier-bookmarks, dossier-bookmarks-box and dossier-bar-box-joint, whose step "Right side" is a button now, forge first and so cannot run here; that press was made in the browser by hand.
- lint/sovereigntyLightingContract: its count of test files was far off before; my deletions move it further. Its figures are not touched here.
- FOR THE ROUND'S CLOSE: tests/lint/presumptionClasses.register.json, which no seat but the close may write, was red before (28 fresh, 10 stale) and has rows of this lane now: PrivacySettings.jsx cbb6390a1936348d and PrivacyPage.jsx 516b686eb8195fc7 stand under new words (f3c26b1f3d357068, e97c6cdab1adf885), and AccountDataPrivacySection.jsx 8f869880fdd27745 and c69e897fc501d7a7 left with the import. One fresh line of that section is cured by its going.
- Also old, found by the second wide run over the start commit: architecture/printedTradeListsRoute 2, lint/editDeclarations 1, lint/institutionLabelSeam 1.
- FOR THE CHAIR: tests/lint/negativeAssertionAnchor.walker.test.js (closed to this lane) holds inventory rows of test files that went with the feature (tests/lib/accountImport, tests/lib/importReconciliation, tests/lib/importReconciliationRecovery, tests/store/importReconciliationRpcProjection). It was not run; it may ask for those rows to go.

## RULES BROKEN, SAID PLAINLY

- Early on, several plain greps over tests/ took in the nine closed files, and one printed four inventory lines of negativeAssertionAnchor.walker.test.js. Nothing in the nine was changed. Every later search goes through a wrapper that excludes them.
- Once a wrongly placed flag made vitest take a file name as the flag's value and start the whole suite. It was killed after about seven minutes. The closed files may have been among those it ran. It left no change in the tree.

## PROOF

- `npx vitest run tests/lib/consent.test.js tests/lib/consentSync.test.js tests/lib/researchCapture.test.js tests/lib/analyticsQueue.test.js tests/store/consentAtReturn.test.js tests/ui/privacySettings.test.jsx tests/ui/privacyDefaultWordsContract.test.jsx tests/components/privacyPolicyParity.test.js tests/security/consentAllOnDefault.pglite.test.js tests/security/consentPersonAdjacentDefault.pglite.test.js tests/ops/migrationRehearsal.test.js tests/ui/accountSecuritySection.test.jsx tests/ui/accountDataPrivacySection.test.jsx tests/copy tests/design/legalLinkInk.test.jsx tests/domain/customContentPromotionContract.test.js tests/lint/usageCodes.walker.test.js tests/store/customContentReaders.walker.test.js tests/ui/compendiumEntryCensus.test.jsx tests/ui/compendiumGrammar.test.jsx tests/lint/accountButtons.walker.test.js tests/ui/accountOnOff.test.jsx tests/ui/accountAiModelAtLaunch.test.jsx tests/ui/authPanelSignInErrorWords.test.jsx`
- `deno test --allow-env --allow-net --no-check --frozen supabase/functions/ingest-events/ supabase/functions/send-email/` (55 pass) and `deno check --frozen supabase/functions/ingest-events/index.ts`

## HOW THE SWITCHES WORK NOW (A)

- Four states of an account in a browser. A recorded choice (updatedAt > 0) stands word for word. Nothing recorded: on. A row with the `v` stamp: its "off" is written into this browser, as before. A row without the stamp: its "off" is held beside the record (key sf_consent_held_v1, for that one account), never written as a choice, so the next new account in the same browser starts on.
- An account of before 267 reads its row at every sign-in AND at every return with a session kept (new: initAuth read nothing before, and those people stay signed in for weeks).
- One switch turned does not write this browser's default over what the account has off: the push reads the row first and sends word for word only the switches the person moved. Where the row cannot be read nothing is sent, and the page says "Saved on this device only".
- An "off" that the browser cannot store (storage full or blocked) holds for the visit.
- Until the account's row has been read in a visit, nothing of research or market is built or sent; where the row cannot be read, nothing for that visit. The page shows the switches as they stand all the same.
- Every queued record says whose it is and whether that account's market switch was on (never sent). Research goes out only for the account that made it, while it is signed in; what a visitor did before signing in goes out as product use alone.
- The client may go out before or after 267: until 267 is applied a new account's row says off, and page and server follow it.

## WHAT WAS SEEN (Chromium, `npx vite --mode e2e`, the stand-in account, 1440x900 and 390x844)

- Account, "Data and privacy": the three switches stand on, each row ends "It is on until you turn it off."; no part of import or export; after "Market research" comes "Delete content". Nothing is wider than the window at either size.
- Account, "Security": Discord's and Google's marks before their names, both names on one left edge; "Email and password" has none.
- Sign-up form (the client with the check of a person, which is the taller one; old measured beside new): at 1440x900 the form needs no scroll, 139 to 761 (it was 149 to 751), and 70 to 830 when the check asks the person to act. At 390x844 "Create account" stands at 591 to 636, in view; without the check's box the form needs no scroll. Only at 390, and only while the check asks the person to act, the form scrolls by 34 px; the press is in view then too (678 to 723).
- Privacy policy: the heading, the sentence with its mail link, the two list items, "Version 3", 25 December 2026. The address /privacy#privacy-export still lands on its heading.
- Terms, "Your content", and the Guide's "Delete a settlement" and "If your plan ends": as in the list below; "Keep a copy" is gone.
- Library, "Select" at 1440: "Add to campaign", "Delete", "Done"; no gap where the export stood. At 390 the Library has no "Select", as before.
- Pricing: the table has "Dossier PDF" alone under "Exports". The changed answer (14) was opened and read under "Questions". The two plan lists (15) are not drawn on this page today; they were read in the source, not seen.

## WHAT WAS SEEN, THE SECOND ORDER (1440x900 and 390x844, each part, its forms and questions open)

- Profile, Data and privacy (a sharing being ended, the account's deletion asked), Messages (list, conversation, its deletion asked), Preferences, Security (the password's form), Subscription, Support (list, new ticket, a ticket). The backend was answered from memory. Nothing is wider than the window.
- Seen and cured: in the open form of a name "Cancel" ran out of the page on a phone (the two presses now go to the next line together); two red presses of one shared map touched; "Change" stood on the name; "On" stood on the words above it on a phone.
- Not seen in a browser, only in tests: "AI provider and keys", a founder's two settings, auto-reload.
- The sign-in side with its new sentences, with and without the check of a person asking: 1440x900 no scroll (87 to 813); 390x844 no scroll (43 to 801), 71 px of it only while the check asks; 320x568 scrolls inside the form as before. Every press is reached at all three.

- "Data and privacy" with purchases closed: the name of the part, then "Privacy and analytics" at the same distance as in every part, no line and no empty room; with purchases open the preference stands above it as before.

- Then, by the chair's word: the picture's cropper (gallery/ImageCropper.jsx, shared with the Gallery) has its main act gold and "Cancel" in plain words; the side of the bookmarks is two blots beside each other, the chosen one black, with no round marks. Seen: the cropper on the Profile at 1440 and 390 and on a settlement's Sharing page at 1440 (32 px at a desk, 44 on a phone); the side at 1440, chosen, changed and kept after a reload (40 px). On a phone the Sharing page has no field for a picture and the side is not drawn, both as before.

LEFT IN PLAIN WORDS: "Forward" and "Report" under a message; the ticks that choose rows of the message list stay, as the Library's do.
ALSO CHANGED, BY THE RULE AND NOT BY NAME: "Change", "Save" and "Cancel" of the display name; auto-reload's and the founder's box; "Save auto-reload" and "Show earlier purchases" are md. "Save" under the AI model is gold.

## THE BREAKER, AND WHAT CAME OF IT

A fresh agent that had seen none of the reasoning. Cured:

1. The server kept ten research columns of a settlement's record (food, legitimacy, five of defence, conditions, two versions) when research was not allowed. Older than this lane. They are empty now without research (supabase/functions/ingest-events, its test).
2. What a visitor did before signing in went out under the new account's research and market. Cured by whose-it-is on every record.
3. What one account did could go out as the next one's research in the same browser. The same cure, and no research before the row has been read.
4. An open Account page could turn on again what another device had turned off. A switch counts as moved only until a push has taken it.
5. Five registers and tests of mine were red and not named here (governmentNeverAPower, customContentPromotionContract, architectureFreshness, advertisedUndoArming, customContentReaders); then found by the wide run: usageCodes, compendiumShutDoorOperations, compendiumEntryCensus, compendiumGrammar, slugifyIdiomBaseline, moduleScopeCwdRatchet, mutationCoverageManifest (its count of the uncovered). All set to the new truth. The door "an import with its past" left governmentNeverAPower with the import.
6. "It is on until you turn it off." stood beside a switch that an old account's row has off. It is left out there.
7. A row that arrived after another account had signed in changed that one's switches. It is thrown away now.
8. Dead words in four documents, and one dead entry in src/lib/customContent.js.

The three points left to the owner were answered by the chair on the same day: a. the sentences stand on the sign-in side too; b. the policy says it for older accounts; c. the record of choices stays one per browser, so a second person's new account there starts with what the first turned off.

## TESTS THAT WENT WITH THE FEATURE (B)

- tests/build/accountImportLazy: the import's code stays out of first paint.
- tests/components/covenantClaimsParity: the export is a working file and the import takes it back.
- tests/components/doorsCuresImportIntro: the import part's first sentence.
- tests/components/importFileUnreadable: the words for a file that cannot be read.
- tests/hooks/libraryBulkExportImports: the Library's file is one the Account takes back.
- tests/lib/accountChronicles: the Chronicles in the file.
- tests/lib/accountContentPortability: custom content in the file.
- tests/lib/accountSettlementContentPortability: a settlement's custom content in the file.
- tests/lib/accountExportCarriesNoSeed, exportCarriesNoSeed, exportSeedRedactionBoundary: no seed in the file.
- tests/lib/accountImport: the import's reader. Its one case on the Gallery moved to tests/lib/importScrub.
- tests/lib/importReconciliation, importReconciliationRecovery: the file beside a campaign.
- tests/lib/operatorMessageExport: our messages in the file.
- tests/store/accountImportSlice, accountImportWords, doorsCuresAccountImport: the import's action and its words.
- tests/store/importPlantedSeedWalk, importedSnapshotSeeds: no planted seed comes in by the file.
- tests/store/importReconciliationCommandTransaction, importReconciliationRpcProjection, importUndoStackHygiene: the file's write to a campaign.
- tests/store/customContentArchiveActions: the archive's import from the file.
- tests/ui/libraryBulkAlertOnPaper: the words when the Library's file failed.
- Single cases that tested only the file also went from: commandAdapters, commandRegistry.walker, importWordsSheet8, editTravel, accountData, importScrub, campaignImportPanel, listsLibraryOrder, accountW4d, accountDataPrivacySection, exportLaunchTeaser, campaignSlice.deletionSync, customContentArchiveService, worldStateHydrationIngress, customContentCharsetWiring, wordsBuildC, generationLawsSavedPlace.

## THE SENTENCES, OLD AND NEW (for the owner's striking)

The marks are plain here; the pages have curly quotes.

1. Account, "Forge research": old "... It is off until you turn it on." New "... It is on until you turn it off." (left out when the browser sends Do Not Track, and where an old account's row has the switch off).
2. Account, "Market research": old "... It is off until you turn it on." New "... It is on until you turn it off." (the same).
3. Sign-up form, new, after the Terms sentence: "Usage and research data are recorded until you turn them off in your account."
4. Privacy policy, "What you can turn on and off": old "Without an account, your browser's Do Not Track signal turns the events off." New "Without an account, your browser's Do Not Track signal turns the events off, and neither research runs."
5. Same: old "'Forge research' is off until you turn it on. ..." New "'Forge research' is on until you turn it off. ..." (the rest as it was).
6. Same: old "'Market research' is off until you turn it on. Combined, anonymous statistics ..., may then be shared ..." New "'Market research' is on until you turn it off. Combined, anonymous statistics ..., may be shared ..."
7. Privacy policy, heading: old "Exporting and deleting your data". New "A copy of your data, and deleting it".
8. Same: old "You can export your saved work on your Account page, under 'Data and privacy'. The export also holds the Chronicle of each settlement, our messages to you with their receipts, your private messages, the people you have blocked and your consent history. It leaves out versions." New "If you want a copy of the data we keep about you, email Support from your account's address. You get it within a month, at no charge."
9. Privacy policy, when a plan ends: old "... export them in that time, or subscribe again to keep them." New "... export each as a PDF in that time, or subscribe again to keep them."
10. Terms, "Your content": old "On your Account page, under 'Data and privacy', you can export your saved work as one file, and import such a file within your plan's limits. There you can also delete your saved work." New "You can delete your saved work, in your Library or on your Account page under 'Data and privacy'."
11. Guide, "Keep a copy": gone whole.
12. Guide, "Delete a settlement": old "Without a copy nothing brings it back, and what you shared of it goes too." New "Nothing brings it back, and what you shared of it goes too."
13. Guide, "If your plan ends": old "The rest can be exported for 3 months ..." New "The rest can be exported as a PDF for 3 months ..." (the figure is the code's).
14. Pricing, the answer on what happens when a plan ends: the same change as 13.
15. Pricing, two plans' lists: old "Unlimited PDF and JSON export of every settlement". New "Unlimited PDF export of every settlement".
16. The mail when a plan has ended: old "export them:". New "export each as a PDF:".
17. Gone with their parts, with nothing in their place: every line and press of "Import data" and "Export data", "Export settlements (JSON)" in the Library, "Add settlements from an export file" in the campaign folder, and eight error lines of the import.

The second order:

18. "Sign in" side of the form, new under Discord, Google and the email link: "By creating an account you agree to the Terms and the Privacy policy. Usage and research data are recorded until you turn them off in your account." (the sign-up form's own words).
19. Privacy policy, new, right under the three switches: "On an account older than version 3 of this policy, both kinds of research are off until you turn them on."
20. Each setting of the Account page: its switch or box is now "On" and "Off".
21. The founder's line in the Hall: old "... while 'Show your public name as a founder' is ticked." New "... is on."
22. Account, "AI model", its list, its "Save" and "Narration opens at launch.": not drawn until purchases open. The last of them is gone for good, for it was only for the time before.
23. Guide, "Data and privacy": "'AI model' sets which AI narrates your settlements; press 'Save' to keep your choice." is not drawn until purchases open; the sentence on the switches stands.
24. Privacy policy, "Cookies and your browser": old "Without an account, also a note that you have forged here before, and a code that makes what you forge from a sample settlement differ from what others get." New "Without an account, also a note that you have forged here before." Read in the code: the note is sf_anon_generated_v1 in the browser's own storage, written when a visitor forges on the front page (HomeHero.jsx) and read when that browser signs up or pays (src/lib/analytics.js). Of the code: no file of src but its own reads src/lib/anonForkSalt.js, so none is made; the file and forkSeedFor stand, to go after the opening. The drafts in docs/legal never named it.

The drafts in docs/legal (PRIVACY_POLICY_DRAFT, TERMS_OF_USE_DRAFT, LEGAL_CONSULT_PACKET) say the same; the questions to counsel stand.

## FOR THE OWNER AND THE CHAIR TO KNOW

- The Terms keep "Your first narration is free, unless you have chosen a fast model under 'AI model' in your account.", by the chair's decision; it is the one place that names the preference while it is hidden. guideControls.js keeps its key too: that list is drawn nowhere, it tells a test which file prints each word the Guide's source quotes.
- Forge research and market research stay shut in the browser until the build flag VITE_RESEARCH_LANES_OPEN is true. That was so before and is not changed: until then neither sends anything, whatever the switch says.
- A copy of the data within a month is now a promise that Support keeps by hand. No staff tool makes that copy.
- The row "Email and password" has no mark: it is no company's.
