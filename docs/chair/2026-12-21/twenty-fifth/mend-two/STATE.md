# MEND 2, lane/mend-two-2026-12-21 (from lane/makers-2026-12-21 at 18fa5491fe)

WHERE THREE THINGS OF THE NARRATION STAND (for EDGE 1)
- THE REFUND'S RULE: supabase/functions/generate-narrative/refundPolicy.ts alone. index.ts asks it through `settle` at every ending, `refund` moves the credits once, and `refundLanded` is the only thing a line ever says of them.
- THE KEPT NARRATION: index.ts holds the text in `textSoFar` and sends it with the failure line; src/lib/ai.js lays the parts over a copy where that line never comes; src/store/aiSlice.js keeps it by `land` (the page open) or `keepInRow` (the page left).
- THE FAILURE SENTENCES: src/lib/narrationWords.js, and in index.ts `NOT_NARRATED`, `creditsShortWords` and the three sentences of row 1199. Only a whole sentence written for a reader passes `forReader`; a code or a program's words never do.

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
- (S) 4c26a822: the way back drops what it restores, in one transaction; one pattern of its case anchored.
- (T) ba383f6b, HELD, MONEY: a Founder whose subscription ends: its id goes, only where it is still the deleted one; premium stays; a write refused is thrown, so that the notice comes again.
- (R), sheet 10. 1186, 1187, 1194 to 1197: c2ee29f4, its server case 11464c6a; the server's total now counts the parts THIS settlement asks for, so the count ends at its own total. 1183, 1192, 1193: a8289dd6, and on the server fdbe2226. 1188, 1190, 1198: 4cdc3be6. 1189, HELD, sign-in: 8497101b. 1184 and 1191, HELD, MONEY: dbbb2864. 1185 was built with (Q). 1199, HELD, MONEY: 7245745e. 1182: c044c121 and cce255c7; an addition is told by the mark Edit mode leaves on the record, each kind proved by a real edit.
- (Q), WHERE THE PLATFORM ITSELF KILLS THE RUN: not covered. No code of the run is left to refund, so the credits stay spent; the reader keeps the parts received, and the page says nothing of credits. THE SMALLEST CURE: a mark written at each run's own end, and a sweep that gives back every spend older than the platform's limit that has none. It needs a migration, so it is not built.

PICTURES, old above new, 1440 beside 390: D, E, F, G, H, I, J, K, L, M, Q (a narration running; one that broke off), R (what was added since) (.jpg here); N, old beside new. Taken on the site run here with purchases switched on; in D the free narration's mark, and in M the name and its refusal, are stand-ins, no server being at hand. In E at 390 the new picture shows (F) too.

RED ON THE BASE, before anything was touched
- tests/components/createFirstScreen.guards.test.jsx: 4 (idle; with a refusal raised; the one gold action, anon and free)
- tests/lint/observedShapeReaders.walker.test.js: 6
- npcAuthoringScope: 16, dossierPhoneFloorAllViews: 2, libraryDetailNoApplyRegenerate: 1 (tests/components); proseNumerics: 3 (tests/lint; mine move two of its line numbers: AccountIdentitySection's row and copy/en.js's)
- brandDerivatives, engineBundleReplay (tests/build); createFirstOneControl, pdfCureLeadingExportRoutes (tests/components); defencePrinted, voiceMechanics (tests/copy); deepCraftKillList, organicHousesTowns, organicPeopleTowns (tests/design); docCounts (tests/docs); densityCreateBoundary, economyReadModelCoverage, finalLinesPrintGate, loadingNarrationRatchet, sourceCitationIntegrity, styleLaw (tests/lint); restoredSubsections, tailExportsPdf2Batch2 (tests/pdf); playerFilesAtRest (tests/security); lifecycleRoundTrip (tests/store); dossierBarLive, dossierWordsHold, evictedSaveRenewalOrder, peopleRollProves (tests/ui): each case red here by the same name on the base, compared one by one
- vendorPdfLazy: 2 (tests/build); sovereigntyLightingContract.walker: 2 (tests/lint); campaignRuntimeCallerCoverage: 1, savedSettlementPatchKeysWalker: 1 (tests/store); editModeVerbsInTheBox: 1, compendiumGrammar: 2 (tests/ui)
- tests/ui/libraryLivingSurface.test.jsx: 1 ("canManageCampaigns=false", no Export drawn)
- tests/components/settlementWorkbenchMount.test.jsx: 2 or 3 by the machine's load, here and on the base alike; tests/components: exportDraftButton 1, governmentNameTwinPage127 3; tests/generators/powersStrongestFirstReaders 1; tests/store: personRenameAiCopyBar 1, personRenameAiCopyServerBar 2; tests/ui: safetyReaderBytes 1, lookChromeIndexTabs, dossierFrameSwitch. The messages were compared with the base's, not the names alone.
- GROWN BY THIS LANE under a red of the base: tests/lint/observedShapeReaders.walker counts three readers more, MakerSharing.jsx `gallery_importable` and addedSinceNarration.js `stressorEdits` and `customTradeGoods`, each a field the site itself writes; the counts of migrations and of the head in the docs' cases move with 239. No ceiling was widened: to be measured again at the join.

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
- (S) tests/security/referralRedeem.pglite.test.js, bc895f86, HELD: the file runs on 239. "once per user, EVER": OLD a code turned back reads already_used, NEW it is taken again and only a paid one reads so (two cases); a second claim of one person: OLD already_used, NEW checkout_open, the seat one as before.
- (Q1) tests/store/aiActiveSaveGuard.test.js, 1843e143, HELD, by the chair's name; red since 79fbc223 and missed by this lane, READER 4 found it. The switched-away narration: OLD thrown away, save A gets nothing; NEW save A holds the text, once, and save B nothing. That B's page is untouched stands word for word. Its note, which left the question to the owner, says the ruling. Red when the text is thrown away again.
- (R) supabase/functions/generate-narrative/index.test.ts, by the chair's names. Line 285 (dbbb2864): OLD startsWith "Insufficient credits", NEW "You need 5 credits for this. You have 0." Line 632 (f3bc4eb5, HELD, MONEY): OLD /generation limit/i, NEW the day's limit in row 1199's words. Lines 255, 335, 368, 518 (242e5d52): OLD "The narrative could not be written", NEW "The settlement was not narrated. Try again." What each asserts beside its line stands. One case added (11464c6a). In refundPolicy.test.ts one more (c9704d5d): a run that breaks off never sends the program's own words; red when it does.
- (R) the transport's cases (78f95d20), the token's (4ce4cdbb), aiSliceHelpers (55f051bc), contracts and freeFirstNarration (5f71a8e6): each reads the sheet's sentence in place of the old one.

FOR STRIKING
- (R) 1183: a server's sentence written for a reader still passes through; everything else gives way to the row's.
- (R) 1182: the line stands also where "Narrate again" is not drawn (a phone).
- (R) 1186: the case for the total holds the two numbers (three and ten); the parts that then arrive are counted in refundPolicy.test.ts, as index.test.ts runs with no provider.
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
- (R) a progression's own lines ("fell back to prior", "Progression generated but save failed", "Progression thesis failed") keep their words: no page calls it, and no row names them.
- (R) 1182's better cure, drawing what was added under "Narrated" too, is a change of the page and not of its words.
- (S) the notice "That code has already been redeemed on this account" keeps its words: another seat's.
- (Q) requestProgression keeps the earlier narration on a break but prints the server's own words: no page calls it.
- (P) the reservation's sum (index.ts :: RESERVATION_TOKEN_BUDGET) could come down by the daily life's share.
- (D) "Narrate again?" still says "this spends credits" where the free narration is unused on a settlement narrated before: rare; held words, not in the order.
- (F) the first save's card "One free narrative" (dossier/WelcomeCreditCard.jsx) still draws its press at a phone's width; the order names the bookmark's two lines.
- (E) StaleNarrativeModal.jsx prints the standard price too; no page draws it since the old editor left.
- (A) a browser whose stored form an earlier sample already filled keeps that name and road until the reader changes them: nothing tells such a value from the reader's own.

JOINS, tried at the tip of (R): words-base, ink, look, lift, new-words 1, 2, 3 and 9 clean. new-words-4: DossierRail.jsx, one line (theirs `a.reason ?? null`, mine the narration's reason: take `a.reason ?? (a.busy && NARRATION_IDS.has(a.id) ? NARRATION_RUNS : null)`), and copy/sharing.js, both sides kept. new-words-10: BulkActionBar.jsx, both imports kept. form: settlementGenerateAction.js, the options' comment, both kept.

RESUME PLAN
1. Everything named, (A) to (T), is built and pushed. READ AND STANDING: all of (Q), (S) f013d92a and what was read before.
2. HELD and not yet read: (P) bfd96b33, (I) bf3b4aa6, (S) bc895f86, (T) ba383f6b, (Q1)'s re-aim 1843e143. (R) is read whole at 242e5d52 and stands.
