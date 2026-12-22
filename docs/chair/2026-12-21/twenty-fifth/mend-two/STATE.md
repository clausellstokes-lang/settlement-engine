# MEND 2, lane/mend-two-2026-12-21 (from lane/makers-2026-12-21 at 18fa5491fe)

BUILT
- (A) ac9c42ae, re-aims f740a592 and c9c492a5: a sample's config is an argument of its one forge; the stored form is neither read nor changed. Also the Library's own samples (src/components/SettlementsPanel.jsx), the same fault.
- (B) afe675cd and 8efdeed9 (the content reading in its one home), re-aim 344d07b6: "Forge this exact ..." on the home page and on About, the same road. No page changes in (A) and (B), so no picture.
- (C) 004609c4, HELD: a frozen card's Export PDF reads its one record at the press and keeps nothing; the server's own row rule allows the owner's read. The card is not drawn otherwise, so no picture.
- (D) 94234adb, HELD: the page's refusal reads the account's own mark of the free narration; the line reads "Your first narration is free." in the price's place, on "Narrate with AI" and on "Narrate again" alike (the server gives the free one to either).
- (E) ff70d50d, HELD: the two lines' price is the account's own model's.
- (F) 1266f03a: neither narration line at a phone's width.
- (G) fad1f6f1: a section's dice on an unsaved draft alone.
- (H) 42de47fb, re-aim fe594d0b: "Canonize" in the Select bar behind its sisters' switch.
- (I) b0a8054b, HELD, in the chair's later words ("Let others import a copy"); re-aim in the commit after it. The proof: tests/security/makerImportCopy.pglite.test.js.
- (J) 1ed98741, HELD, re-aim bbb2d4a2: eight in all three forms, one constant (src/lib/passwordRule.js), one line; signing in reads no length.
- (K) 5e09396b: PROVED on a file the site's own exporter writes: refused whole. The import's own head held no ruling for refusing the whole file. Now the settlements and campaigns come in, a campaign's own custom content is left out with the rest, and the result says so in its own sentence, under no fold.
- (L) 08ea91f0, re-aim 77c21ce2: six names opened an empty section, not five ("Plague" too: the section prints "Disease Outbreak"). Two take the section's own words, "Exports and imports" and "Disease Outbreak"; four are not offered; every address stands.
- (M) c97b8774 and ca9a6c2e, HELD: "Public name" in Account, Profile, over the sentence about it; read from the person's own row, changed by update_external_name alone. Links to a person take the name the server serves, so they follow at their next reading. The second commit keeps the open field inside a phone's page.
- (N) cd1aa36d: the foot's words keep their widths; the campaign's line to write on takes what is left between them.
- (O) LOOK ONLY, nothing changed. YES. supabase/functions/generate-narrative/index.ts, "Phase 3", lines 1884 to 1921, has the model write five paragraphs (dawn, morning, midday, evening, night; prompts.ts :: DAILY_LIFE_FIELDS, four to five sentences each, at most 600 tokens each), about 400 words a narration by estimate, and sends them in the closing message (line 1939). The page takes `result` alone (src/store/aiSlice.js :: requestNarrative) and keeps none; src/components/new/tabs/DailyLifeTab.jsx prints its own derived lines, and a saved account only where an older one exists. THE SMALLEST CUT: that block and that line.
- (I) F1, F2: 50b6e8cc, HELD: "Off" is written at once, never waiting on the press; if the write fails the choice goes back to On and the form says so.
- (J) 0932e2ab, HELD: supabase/config.toml asks for eight, as the pages do. (M) f7cfcb83, HELD: the sentence on old links; a name belongs to the account it was read for; a refusal after Cancel is not shown. (K) d3a3f7b4: the result's line in the page's ink.
- (P) bfd96b33, HELD, re-aim 8dd3ad11: the narration no longer writes the five daily-life paragraphs. One commit, so one revert takes it back whole. Nothing on the page waited for the step: its list of steps never named it, and its count now ends five steps sooner. An older saved account still prints; the price in credits is not touched. THE RUN'S OWN ESTIMATE, in words: it reserved room for about 54,000 read and 21,000 written, of which the daily life was about 24,000 and 9,000; the work is now about 30,000 and 12,000. The reservation's line stands outside the named block and still reads the old sum: it errs to the safe side.
- (Q) 106e176b, HELD, MONEY, re-aims 8488c811 and 286c5285: one function, refundPolicy.ts :: shouldRefundOnFailure, decides at every ending of all three kinds of run. The line says the credits are back only when the refund landed. The text goes with the failure line; the browser keeps and saves it on the partial result's road, and where that line never comes it lays the parts it received over a copy of the settlement. NO DEADLINE FOR A WHOLE RUN STOOD: the server's own is 130 seconds from the request (the browser gives up at 180, the platform's lower limit is 150, and one retry may wait 15); a small line goes out every 10 seconds. THE PLANT, the old rule put back: nine cases red. The browser's plant, credits always said to be back: four red.
- (Q) 6645a5f0: the error's type alone. (Q) 39f37c8a, HELD, MONEY: a second narration that ends with most of its parts missing leaves the earlier one, on the page and in the row; the closing line says itself that most are missing, so an account that is never charged is told so too, with no word of credits.
- (I) bf3b4aa6, HELD: neither choice can be pressed while the page's own press runs.
- (Q1) 79fbc223, HELD, MONEY: the closing line that comes when the maker has opened another settlement: the text is kept with its own save, no view is touched, the balance is read again. A first one fills an empty save; a second takes the earlier one's place where half or more was written; a narration that reached the save meanwhile is never written over. No chronicle entry (the chair's word). (Q2) dc889c5c: a free claim not released, and the run's own deadline, each red with its plant. (Q3) aeb28597.
- (S) f013d92a, HELD, MONEY: migration 239 with its way back, and create-checkout. An applied code answers "already used" and nothing else does. A reverted row is taken again, the same row and one seat. A row still reserved takes nothing: create-checkout ends that session at the payment service, hands its seat back by the claim-once revert that stands, and asks once more; if it was paid, the code is used. Either order of applying the two is safe. RED BEFORE: four cases of create-checkout, and the fault itself run on 107 and 112. ON A REAL POSTGRES here, beside the committed cases: 240 races of two and three tabs, never two takers or two seats, no deadlock; the way back applies.
- (Q), WHERE THE PLATFORM ITSELF KILLS THE RUN: not covered. No code of the run is left to refund, so the credits stay spent; the reader keeps the parts received, and the page says nothing of credits. THE SMALLEST CURE: a mark written at each run's own end, and a sweep that gives back every spend older than the platform's limit that has none. It needs a migration, so it is not built.

PICTURES, old above new, 1440 beside 390: D, E, F, G, H, I, J, K, L, M (.jpg here); N, old beside new. Taken on the site run here with purchases switched on; in D the free narration's mark, and in M the name and its refusal, are stand-ins, no server being at hand. In E at 390 the new picture shows (F) too.

RED ON THE BASE, before anything was touched
- tests/components/createFirstScreen.guards.test.jsx: 4 (idle; with a refusal raised; the one gold action, anon and free)
- tests/lint/observedShapeReaders.walker.test.js: 6
- npcAuthoringScope: 16, dossierPhoneFloorAllViews: 2, libraryDetailNoApplyRegenerate: 1 (tests/components); proseNumerics: 3 (tests/lint; mine move two of its line numbers: AccountIdentitySection's row and copy/en.js's)
- brandDerivatives, engineBundleReplay (tests/build); createFirstOneControl, pdfCureLeadingExportRoutes (tests/components); defencePrinted, voiceMechanics (tests/copy); deepCraftKillList, organicHousesTowns, organicPeopleTowns (tests/design); docCounts (tests/docs); densityCreateBoundary, economyReadModelCoverage, finalLinesPrintGate, loadingNarrationRatchet, sourceCitationIntegrity, styleLaw (tests/lint); restoredSubsections, tailExportsPdf2Batch2 (tests/pdf); playerFilesAtRest (tests/security); lifecycleRoundTrip (tests/store); dossierBarLive, dossierWordsHold, evictedSaveRenewalOrder, peopleRollProves (tests/ui): each case red here by the same name on the base, compared one by one
- vendorPdfLazy: 2 (tests/build); sovereigntyLightingContract.walker: 2 (tests/lint); campaignRuntimeCallerCoverage: 1, savedSettlementPatchKeysWalker: 1 (tests/store); editModeVerbsInTheBox: 1, compendiumGrammar: 2 (tests/ui)
- tests/ui/libraryLivingSurface.test.jsx: 1 ("canManageCampaigns=false", no Export drawn)

RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)
- (A) createFirstScreen.guards, foundingWorlds, foundingWorldsForkRefusal, silentRefusalSurfaces (tests/components), sampleForkPriorities, generateStrayConfigSeed (tests/store): OLD the sample's config is a patch of the stored form; NEW it is the forge's argument and the form is not written.
- (B) tests/ui/aboutManifesto.test.jsx: the call carries the fixture's config.
- (H) tests/ui/phoneLibraryBulk.test.jsx: OLD 2 presses above a phone's width, NEW 1; tests/ui/libraryLivingSurface.test.jsx: OLD Canonize present, NEW absent (both branches: tests/ui/bookmarkLinesSwitch.test.jsx).
- (I) tests/ui/makerSharingBookmark.test.jsx: one label more in the list; tests/ui/makerSharingLive.test.jsx: no word of a plan but the import's own line.
- (J) tests/ui/setNewPasswordPage.test.jsx, tests/ui/authPanel.confirmPassword.test.jsx: passwords of eight characters, "six" to "eight".
- (K) tests/store/doorsCuresAccountImport.test.js, in the unit's commit: the sentence, and an archive's file is taken.
- (L) tests/ui/compendiumEntryCensus.test.jsx: two names by their address; tests/ui/compendiumInstitutionSearch.test.jsx: four fewer offered.
- (P) tests/edgeFunctions/contracts.test.js: OLD the narration writes, sends, returns and counts daily-life paragraphs; NEW none of the four.
- (Q) refundPolicy.test.ts: its cases ask the one function by what a run delivered, made and missed, no more by the name of a stage. emptyOutput.test.ts, two cases by the chair's word: OLD spent; NEW back (one of five made; broken off with the reader there). tests/ui/dossierRailLive.test.jsx: OLD nothing under a running line; NEW the line on what leaving costs.
- (I) F1, F2: tests/ui/makerSharingImport.test.jsx, its Off cases: OLD Off waits for the press; NEW it is written at once.
- (Q3) tests/edgeFunctions/contracts.test.js: OLD six hundred signs of the closing message; NEW the whole of it.

FOR STRIKING
- (S) a reserved row with no session (a checkout between its two steps, or cut off there) is not taken: whether it was paid cannot be read. The notice is "could not be applied", never "used". So is a payment still on its way.
- (S) an older checkout is ended only where the code would be taken: a code since closed or run out, or the wrong kind of purchase, is refused first.
- (S) a last seat held by one's own open checkout reads as a good code to that person; to everyone else it is gone, as before.
- (Q) with nothing arrived and a refund that did not land, the failure's own words stand and the line with the code follows them; OLD the page said nothing of it.
- (Q) a break where the page cannot know of the credits: "The narration broke off. What had arrived is kept." alone.
- (Q) "View plans" is drawn beside a shortage of credits alone; OLD beside any failure that spoke of credits.
- (Q) a reader who leaves for another page of the site after the first part: the text is kept with its save; OLD thrown away.
- (Q) the thesis counts as one of the parts, and it was made.
- (A)(B) a curated forge no longer carries the on-screen draft's world conditions into itself (one word in the lane's guard): OLD carried; NEW not, else "exact" differs by what stood on the screen.
- (B) the button no longer sets the Forge form to Basic, nor its priorities to random, nor clears the reader's imported neighbour.
- (I) the permission is held on the form and written by the press, not kept on the row as it is chosen: the server reads that column as it stands, so a kept choice would act before the press. Left unpressed, it is gone with the page. Each press's spoken name is "Let others import a copy: On" and "...: Off".
- (J) the Account page's line OLD "Your new password must be at least 8 characters.", NEW the one line of all three.
- (K) the sentence OLD "Custom content in this export was not imported: that feature is under development.", NEW the order's.
- (N) the campaign's line to write on: OLD 130 points wide, NEW what is left, 80 to 100 by the date's length; the page had no room for both.

CHOICES NOT BUILT
- (S) tests/security/referralRedeem.pglite.test.js holds "once per user, EVER" on 107 and 112 alone. It stays green, as 239 is not laid on there, but it holds a rule that is no more.
- (S) the notice "That code has already been redeemed on this account" keeps its words: another seat's.
- (Q) requestProgression keeps the earlier narration on a break but prints the server's own words: no page calls it.
- (P) the reservation's sum (index.ts :: RESERVATION_TOKEN_BUDGET) could come down by the daily life's share.
- (P) the page counts twelve steps and a full narration sends fifteen, so its count can pass its own total; so it was before.
- (D) "Narrate again?" still says "this spends credits" where the free narration is unused on a settlement narrated before: rare; held words, not in the order.
- (F) the first save's card "One free narrative" (dossier/WelcomeCreditCard.jsx) still draws its press at a phone's width; the order names the bookmark's two lines.
- (E) StaleNarrativeModal.jsx prints the standard price too; no page draws it since the old editor left.
- (A) a browser whose stored form an earlier sample already filled keeps that name and road until the reader changes them: nothing tells such a value from the reader's own.

RESUME PLAN
1. (A) to (Q3) and (S) are built. READ AND STANDING: (I) 50b6e8cc, (J) 0932e2ab, (M) f7cfcb83, (Q) 106e176b, 8488c811, 286c5285, 6645a5f0, 39f37c8a. HELD and not yet read: (P) bfd96b33, (I) bf3b4aa6, (Q1) 79fbc223, (S) f013d92a.
2. (R), the words of a narration, rows 1182 to 1199 of second-pass/sheet-10.json, when the chair says it stands.
3. The picture of (Q) with (R): both change the same lines.
