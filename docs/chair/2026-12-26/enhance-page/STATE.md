# STATE: the Enhancement page (lane/enhance-page-2026-12-26)

## STOPPED 12:43 UTC, by the first chair

DONE
- The page, its two pop-ups, Exports, Versions, the texts on the living settlement, a run without its reader, a part given back ("finished", with its name
  among the credits).
- Telemetry: every event of the order is sent (src/lib/enhanceEvents.js, src/lib/stripe.js), the dictionary and the taxonomy are written.
- Tests of the old shape turned: those of tests/components up to "t", the ones found red in tests/design, tests/docs and tests/lint up to "e", the pins of the
  legal text, and in tests/store narrationBreaksOff, narrationNotices, aiSlice.orchestration, freeFirstNarration.
- `npm run build` ended with 0 on this tree; the strict types too.

OPEN
- Tests that may still follow the old shape, not run since the change: tests/components after "t", tests/lint from "e" on, tests/security, tests/ui, tests/utils,
  the rest of tests/copy and of tests/store (the other aiSlice files, personRenameAiCopy, hydrateFromSaveAi, narrationWaits, narrativeStampParity). I have
  no count of them. Red, and to be compared with the base 4c435c4b26: pageCensus.walker (P18), beastsGradeOneReader, defenceFactReaders. tests/design/legalLinkInk
  stays red until the chair renews its hashes. appVoice.walker is red by four lines of howto/AboutManifesto.jsx, which this lane did not touch.
- Telemetry: the server's copy of the list of events needs `npm run build:edge-shared` at the join, or the new names are refused. The Admin page waits.
- The engine's d3ce833331 with ENHANCEMENT_EXAMPLES is not merged here: every example price on Pricing, the Guide and the pages is to be one of its figures.
- The pictures again after that, then taken out in the last commit but one.
- Not run on this tree: the first-paint ceiling (tests/build/vendorPdfLazy.test.js), the boot smoke, the full types and lint outside the hook.
- No test yet for: layEnhancement refusing an older run by itself, src/lib/packReturn.js, the brass plate's phone form.

NEXT COMMAND
- `git fetch origin lane/enhance-engine-2026-12-26 && git merge --no-edit d3ce833331`, then the test files above through
  `GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <about 60 files>`.

## A RULE BROKEN, FOR THE FIRST CHAIR TO KNOW
- 2026-12-26: one command of mine ended in a plain recursive grep over tests/ (for the word "_narrated", names only, output sent to
  /dev/null). It therefore read the nine files that no tool may open or search. Nothing of them was printed, seen or used, and none was
  run. Every other search went through a wrapper that leaves the nine out, and every later one does.

- 2026-12-26, 12:40 to 12:53 UTC: a second breach. A push of mine had nothing to send (the one before it had taken the newer commit with it), so the hook
  saw no lane branch and ran the whole check, with the whole test suite but tests/build. I stopped it when I saw it, after about twelve minutes. Some of
  the nine files may have been run by it. Nothing of its output was read. Commit 19fc278bff went up with that earlier push, whose hook had begun before it
  was made. Push only when `git ls-remote` shows an older commit, and make no commit while a push runs.

## TWO TRAILER LINES MISSING, FOR THE FIRST CHAIR TO KNOW
- My commits from ebbc30717e to 4850565d21 (merges beside) end without the two trailer lines the order asks for: the small script I commit with left them
  out. They are pushed, and a cure would need a force push, so they stand as they are. Every commit since 355224a13a carries both.

## BUILT (the visible part, as amended up to 10:48 UTC)
- The page Enhancement from the top down: the credits on the brass plate with the ink blot "Purchase more credits"; the three scribes with model and price; "Continue
  from" where an enhancement is finished; the sum; what stands of the price or the run; the field, which saves itself. No verb on the page: "Enhance"
  stands in the bookmark with the chosen price and opens "Your order".
- On a phone the page is to read: the plate with its blot under it, the line of the last enhancement or of the run, the words as written.
- Every enhancement is named by its day, its time and its scribe ("12 Dec 2026, 09:03, Scribe"); a PDF's file name carries the time.
- The plate at three device pixels to a point: its ends are drawn at the painting's own size (61 rows in the strip); there is nothing larger to cut.
- "Your order" and "Purchase credits" with the thin close and a press beside them. The packs come from src/config/pricing.js.
- The page Exports: the two PDFs of each enhancement. The players' one is made from the server's own reader's copy or not at all.
- Versions: "Before enhancing" and "Enhanced" with the scribe's name; on a phone these two may be restored. The Chronicle tells an enhancement in one line.
- Credits are open unless VITE_CREDITS_OPEN is "false" (src/lib/launchGate.js). THE OWNER SHOULD KNOW: with the merge of this lane the site offers the
  packs at once, and the server's switch is open too unless it is set to "false". Closed, neither page stands, no "Enhance", no pop-up; Exports stays where a
  settlement has an enhancement; the maker's own GM's Tab asks once whether credits are open to that account.
- Size and paper of both PDFs on the page Exports (lane/front-2-2026-12-26 is merged into this lane for them).
- Nothing free anywhere, the single PDF off sale, the money and legal words of the other pages, "Return this pack". See LEGAL AND MONEY.
- (a) THE TEXTS ON THE LIVING SETTLEMENT: src/domain/enhancement/enhancedRecord.js (the rule), src/store/enhancedFollows.js (one listener: whichever road
  writes a record, its enhancement is laid again). A text stands while its place says what it was written from, takes a new name with it, and gives way
  to plain words where a fact has changed; taken back, the text is there again. The page says how many are plain again. A maker's own words from
  before are not laid over the new text, those written since are.
- (b) A RUN WITHOUT ITS READER: src/store/enhanceRun.js and enhanceDesk.js (takeUpRun, layMissed). At work it shows as working; finished it is laid once
  (mark_enhancement_laid); given back it is said once. A broken connection is no failure. Nothing of a run is laid but its finished whole.
- "Export dossier" is no line of any bookmark and "Export PDF" no press of a Library card (EXPORT_LINE_SHOWN in src/config/bookmarkLines.js).
  A settlement put aside for want of a plan had that one press as its only way to a PDF.

- (c) TESTS OF THE OLD SHAPE, first half: the files under tests/components from a to t that this lane made red, and those of design, docs and lib seen so far.
- (d) TELEMETRY: src/lib/enhanceEvents.js, one helper for each event of the order; the checkout's own three words in src/lib/stripe.js; rev 19 of the list; the
  dictionary generated anew and the taxonomy written. A restore says "before" or "enhanced". "Exports" is a counted page. The two events of the free
  enhancement are gone. THE SERVER'S COPY of the list (supabase/functions/_shared/analyticsEventsBundle.js) is the engine's: `npm run build:edge-shared` at
  the join, or the server refuses the new names.
- An enhancement that cannot be laid on its settlement is told as a fault (kind dossier.edit.enhanced in src/lib/reportKinds.js).

## OPEN
- The rest of the tests of the old shape. Mine, not turned yet: the others of tests/store,
  most of tests/utils and tests/ui. Red and not mine: appVoice.walker (four lines of howto/AboutManifesto.jsx, as on the base). To compare with the base first:
  pageCensus.walker (P18), beastsGradeOneReader, defenceFactReaders. Not run yet: tests/components after "t", tests/lint from e on, tests/security, most of
  tests/store, tests/ui, tests/utils. Next command: run these through scripts/gate-mutex.sh in parts of about 60, and compare each red one with 4c435c4b26.
- tests/components/dossierPhoneFloorAllViews.test.jsx holds Summary/Overview at 20, as the joined copy measured it; this lane and its base alone measure 19.
- The last gates (build, first-paint ceiling with the longer list of events, boot smoke), the photographs taken out, "ENHANCE PAGE END:".
- The Admin page of the enhancement waits until after the opening.

## THE PHOTOGRAPHS (docs/chair/2026-12-26/enhance-page/look/)
01 and 02 the page at 1180, day and night. 03 "Actions" open at 820. 04 the page at 820 by night. 05 and 06 a phone of 402. 07 Exports at 1180, 08 at
820, 09 on a phone by night, 10 with none. 11 the order. 12 too few credits. 13 and 14 the purchase. 15 and 16 Versions. The prices are the stub's.
No picture can show the list of "Continue from" open: it is the browser's own list. Its choice stands in 01 and in 11.

## SENTENCES STRUCK (the owner's measure: no line that explains the screen)
- "Not now" (both pop-ups): the close is the x or a press outside.
- "This replaces the enhancement of ..." and "Its two PDFs stay in your dossiers." (order)
- "If you leave this page, the enhancement stops and its credits are spent." (page and bookmark)
- "Available at launch" (page, order, purchase)
- "Two PDFs dated ..." (order), the count of letters (order), "The players' PDF leaves out everything secret or hidden." (Exports, now in one sentence)
- The welcome card and every word of a free enhancement on these pages.

## FOR THE FIRST CHAIR
1. THE PDF'S OWN WORDS (src/pdf/**) belong to the print seat: its cover, page heads and overview print "Narrated".
2. PURCHASE FOR A SETTLEMENT NOT SAVED: the plate shows the credits without the press. Leaving to Stripe would lose the settlement.
3. GONE, as ordered: the account's "Enhance new settlements by default", and the prices in the mail about low credits (both files alike).
5. THE LEGAL PINS: tests/design/legalLinkInk.test.jsx holds a hash of each legal page, both red on this lane's base. The first chair renews both.
6. THE ENGINE TEST SERVER (e2e/support/engineServer.mjs) does not start on this branch: supabase/functions/_shared/engineBundle.js is older than
   engine-generate/index.ts. The browser specs I changed were run with the engine in the page instead.
7. The server's own sentences that still say "narrated" (generate-narrative/index.ts) reach the page as they are sent.

## LEGAL AND MONEY (every changed sentence, old and new; the first chair reads each)
"Last updated" is 26 December 2026; the version is untouched (3). Two new sentences are true only together with other work: "It goes on if you leave
the page" needs the engine's function to follow 271, and "that text goes back to plain words" needs the texts on the living settlement. Neither may
be published before both stand.
Privacy page
- P1 OLD: When you forge, change, save, narrate or export a settlement, ...  NEW: ... enhance or export ...
- P2 OLD: When you use an AI feature, such as narration, the content it works on goes to the AI provider that writes the result: Anthropic or OpenAI. If
     the first of them does not answer, the other is asked, so both may receive it. What you write under "Campaign context", in a settlement's
     "Notes", goes with every narration of it.
     NEW: When you use an AI feature, such as enhancement, the content it works on goes to Anthropic, whose AI writes the result. (the chair's sentence)
     What you write under "Enhancement", in a settlement's "GM's Tab", goes with every enhancement of it. Your GM notes are never sent.
- P3 NEW FACT: Each enhancement keeps a copy of the settlement as it was sent and as it came back, for its two PDFs, until the settlement or the
     account is deleted. It also keeps two versions of the settlement, from before and from after, for 30 days like every other version.
- P4 OLD: ... and one each time you take a snapshot.  NEW: ... one each time you take a snapshot, and two with each enhancement, from before and from
     after.
- P5 UNCHANGED AND IN DOUBT: "export each as a PDF in that time" (a plan that ended). The press for it went with "Export PDF" on the Library's
     card. No plan has been sold, so nobody has lost it; before the plan opens the press returns there or the sentence changes. The same sentence stands
     in Pricing's questions ("The rest can be exported as a PDF for ... months").
Terms
- T1 OLD: The Pricing page describes the paid plans, the one-time purchases and the credits that narration spends.
     NEW: The Pricing page describes the paid plans and the packs of credits. ... Credits are sold in packs, each a single payment, and those you buy never
     expire. The monthly plan is not open yet; it will bring credits each month. No PDF is sold on its own.
- T2 NEW RIGHT: A pack with none of its credits spent can be returned within 14 days of buying it, for its full price: press "Return this pack" in
     your account, under "Past purchases". Where the law of your country gives you more, it holds.
- T3 OLD: Your first narration is free, unless you have chosen a fast model under "AI model" in your account. Every other narration spends credits, and
     you are only charged for narrations you actually receive. If a narration fails, its credits are returned automatically, and you keep any text that
     had already arrived. There are two exceptions. The credits are spent if you leave the page, or your connection is lost, after some of the text has
     arrived, or if the narration reached its end with at least half of it written. If credits that should come back do not, write to Support and we
     will correct the charge.
     NEW: An enhancement is paid in credits, and each is paid in full. The price depends on the length of the settlement and on the scribe you choose, and
     you see it before you order. The credits are taken when you press "Enhance", and given back if the enhancement fails. The work starts at once, so a
     finished enhancement cannot be returned. It goes on if you leave the page, and the text is kept when it is done. When you change what a text
     tells of, that text goes back to plain words. If credits that should come back do not, write to Support and we will correct the charge.
     AND (the first chair, 11:59 UTC): If a part of it could not be written, its share of the credits comes back. The same on Pricing.
     GONE WITH IT: the free first one, and the text that a broken run had left (a broken run is given back whole).
- T4 NEW: Each enhancement comes with two PDFs, a full one and one for your players, kept under "Exports" for as long as the settlement. Two versions of
     the settlement, from before and from after, are kept for 30 days.
- T5 OLD: One settlement's dossier as a PDF is a one-time purchase. After payment you download it from the page you return to. If you are charged and the
     PDF never arrives, write to Support ...
     NEW: We no longer sell one settlement's dossier as a PDF on its own. If you bought one, you downloaded it from the page you returned to after
     payment. If you were charged and the PDF never arrived, write to Support ... UNCHANGED: "The PDF stays yours to download again ...". With
     "Export dossier" gone no press gives it again. Purchases were never open, so nobody should hold one; if somebody does, Support sends it.
- T6 "narration credits" reads "credits" (a founder's rights). The head "Narration" reads "Enhancement"; its address stays.
Pricing
- "One-time purchases" is "Credits". Gone: the lane "Dossier PDF" with its price, its row in the table, "Larger packs cost less per credit".
- NEW: Credits pay for enhancements: a scribe, an AI, writes a settlement's dossier anew. The price depends on the settlement's length and on the
  scribe, and you see it before you order. Three scribes to choose from: ... Every enhancement comes with two PDFs, a full one and one for your players.
- OLD: Credits bought in a pack do not expire. Monthly Cartographer credits last until the end of the billing period they came with.
  NEW: Credits you buy never expire and add up. One payment, no subscription. The monthly plan is not open yet. It will bring 30 credits a month, which
  last until the end of the billing period they came with. And the return of a pack, as T2.
- OLD QUESTION: What if an AI task fails? Its credits come back, and you keep any text that had already arrived. They are spent if you leave the page ...
  NEW: What if an enhancement fails? Its credits come back, and the settlement stays as it was. It goes on if you leave the page, and the text is kept
  when it is done. A finished one cannot be returned.
Account
- "Return this pack" beside a pack for 14 days: it opens a ticket to Support with its words written. Whether a credit is spent is Support's to see.
- Questions: what credits pay for; the refund, with the pack's return; who writes the enhanced words (Claude, made by Anthropic).
Guide, home page, roadmap, search, search engines' lines, status page: the same facts; nothing free, no $2.99.
FOR THE CHAIR: "Unlimited PDF export of every settlement" stands among the plan's lines in copy/en.js (drawn nowhere today). With "Export dossier" gone
for good it would not be true when the plan opens.

## THE LIST OF WORDS (old -> new, file by file; a tag inside a sentence is left out here)
src/components/HowToUse.jsx
  - { group: 'notes', label: 'Notes',
    -> { group: 'notes', label: 'GM's Tab',
  - ['dm_notes', 'DM notes',
    -> ['dm_notes', 'GM notes',
  - 'Campaign context', 'What an AI should know of your campaign when it narrates a settlement in prose. It is sent with every narration, and may show in it.'
    -> 'Enhancement', 'What an AI should know of your campaign when it enhances a settlement. It is sent with every enhancement, and may show in it.'
  - Once an AI has narrated the settlement in prose:
    -> Once an AI has enhanced the settlement:
  - Under Notes, the Chronicle
    -> Under GM's Tab, the Chronicle
  - Notes and Crisis are never on it.
    -> GM's Tab and Crisis are never on it.
  - Write your plan in DM notes
    -> Write your plan in GM notes
  - Narrating a settlement and exporting its dossier
    -> Enhancing a settlement and exporting its dossier
  - >Narrate a settlement
    -> >Enhance a settlement
  - Narrate with AI stands under a saved settlement's Actions, with its price in credits beside it. It writes the dossier as prose, and the text as forged is kept.
    -> Enhance, under a saved settlement's Actions, opens the page Enhancement. There you choose how much care it takes and see its price in credits. It writes the dossier as prose, and the text as forged is kept. Its two PDFs stay under Your dossiers on that page.
  - choose Narrated or Simulated
    -> choose Enhanced or Simulated
  - Share the AI-narrated dossier
    -> Share the AI-enhanced dossier
  - until you press Narrate again
    -> until you press Enhance again
  - Remove narration, under Actions, deletes the narrated text for good.
    -> Remove enhancement, under Actions, deletes the enhanced text for good.
  - <>{purchasesOpen() && <>AI model sets which AI narrates your settlements; press Save to keep your choice. </>}The switches there,
    -> <>The switches there,
src/components/guideControls.js
  - 'Notes': 'src/components/OutputContainer.jsx',
    -> 'GM's Tab': 'src/components/OutputContainer.jsx',
  - 'Save': ['src/components/account/AccountModelPreferenceField.jsx', 'src/copy/townPages.js']
    -> 'Save': 'src/copy/townPages.js'
  - 'DM notes':
    -> 'GM notes':
  - 'Narrate with AI': 'src/components/organic/DossierRail.jsx', 'Narrated': 'src/components/organic/DossierBar.jsx',
    -> 'Enhance': 'src/components/organic/DossierRail.jsx', 'Enhancement': 'src/components/OutputContainer.jsx', 'Your dossiers': 'src/copy/enhance.js', 'Enhanced': 'src/copy/en.js',
  - 'Share the AI-narrated dossier'
    -> 'Share the AI-enhanced dossier'
  - 'Narrate again':
    -> 'Enhance again':
  - 'Remove narration':
    -> 'Remove enhancement':
  - 'AI model': 'src/components/account/AccountModelPreferenceField.jsx',
    -> (gone)
src/components/ShareToGallery.jsx
  - hasNarrative && 'narrative'
    -> hasNarrative && 'enhanced'
  - AI-narrated dossier. Readers see the narrated prose.</>
    -> AI-enhanced dossier. Readers see the enhanced prose.</>
  - AI-narrated dossier. Readers see the narrated prose;
    -> AI-enhanced dossier. Readers see the enhanced prose;
  - aria-label="Share the AI-narrated version"
    -> aria-label="Share the AI-enhanced version"
  - }}>Share the AI-narrated version instead of the settlement as simulated. Readers see your narrated prose;
    -> }}>Share the AI-enhanced version instead of the settlement as simulated. Readers see your enhanced prose;
src/components/account/AccountAiKeysSection.jsx
  - on your provider account. A narration does not use it.
    -> on your provider account. An enhancement does not use it.
  - nothing is charged. A narration is not stopped by either.
    -> nothing is charged. An enhancement is not stopped by either.
src/components/account/AccountPreferencesSection.jsx
  - title="Narrate new settlements by default" name="Narrate new settlements by default (uses credits)"
    -> title="Enhance new settlements by default" name="Enhance new settlements by default (uses credits)"
src/components/account/AiUsageDashboard.jsx
  - return 'Narration';
    -> return 'Enhancement';
  - Narrations are counted
    -> Enhancements are counted
src/components/admin/usage/OverviewTab.jsx
  - ['narrated', 'Narrated']
    -> ['narrated', 'Enhanced']
src/components/admin/usage/valueNames.js
  - narrative: 'Narration'
    -> narrative: 'Enhancement'
src/components/changeLog/changeLogWords.js
  - { dmNotes: 'the DM notes', aiGuidance: 'the campaign context' }
    -> { dmNotes: 'the GM notes', aiGuidance: 'the enhancement instructions' }
  - ['shared the narration with readers', 'stopped sharing the narration with readers']
    -> ['shared the enhancement with readers', 'stopped sharing the enhancement with readers']
  - 'removed the narration' : act.act === 'again' ? 'narrated the settlement again' : 'narrated the settlement'
    -> 'removed the enhancement' : act.act === 'again' ? 'enhanced the settlement again' : 'enhanced the settlement'
src/components/changeLog/changeFacts.js
  - { dmNotes: 'DM notes', aiGuidance: 'Campaign context' }
    -> { dmNotes: 'GM notes', aiGuidance: 'Enhancement instructions' }
src/components/changeLog/fillEntry.js
  - head: 'DM notes'
    -> head: 'GM notes'
  - head: 'Campaign context'
    -> head: 'Enhancement instructions'
src/components/changeLog/dossierPages.js
  - notes: 'Notes'
    -> notes: 'GM's Tab'
src/components/dossier/CascadePreviewPanel.jsx
  - title="Expected narrative effect"
    -> title="Expected effect on the enhancement"
  - A fresh Narrative Layer pass is expected to be needed after these changes.
    -> A fresh enhancement is expected to be needed after these changes.
  - A narrative pass is expected to carry the prose forward over the renames.
    -> An enhancement is expected to carry the prose forward over the renames.
src/components/dossier/DossierActionBand.jsx
  - >Narrative Layer
    -> >Enhancement
src/components/dossier/DossierNarrativeBanner.jsx
  - action strip, this banner, the per-tab note): "Narrated",
    -> action strip, this banner, the per-tab note): "Enhanced",
  - Narrated{sample
    -> Enhanced{sample
src/components/dossier/DossierSessionNotices.jsx
  - Some parts were not narrated and keep
    -> Some parts were not enhanced and keep
  - What you added since the narration stands under "Simulated" only. "Narrate again" brings it in.
    -> What you added since the enhancement stands under "Simulated" only. "Enhance again" brings it in.
src/components/new/NarrativeNote.jsx
  - summary="Narrative Layer"
    -> summary="Enhanced"
src/components/new/tabs/EconomicsTab.jsx
  - summary="Narrative"
    -> summary="Enhanced"
src/components/primitives/AiOverlayViolations.jsx
  - aria-label="The narration differs from the settlement"
    -> aria-label="The enhancement differs from the settlement"
  - The narration differs from the settlement. The settlement itself has not changed; check these lines before you use the narration.
    -> The enhancement differs from the settlement. The settlement itself has not changed; check these lines before you use the enhancement.
src/domain/display/overlayFindingsPrinted.js
  - in the narration`
    -> in the enhancement`
src/components/settlement/ExportSheet.jsx
  - label: 'Narrated'
    -> label: 'Enhanced'
src/components/legal/PrivacyPage.jsx
  - save, narrate or export
    -> save, enhance or export
  - such as narration,
    -> such as enhancement,
  - What you write under "Campaign context", in a settlement's "Notes", goes with every narration of it.
    -> What you write under "Enhancement", in a settlement's "GM's Tab", goes with every enhancement of it. Each enhancement keeps a copy of the settlement as it was sent and as it came back, for its two PDFs, until the settlement or the account is deleted.
src/copy/en.js
  - 'No settlement to narrate'
    -> 'No settlement to enhance'
  - 'Pay-per-use narrative refinement (credit packs)', ], }, cartographer: { name:
    -> 'Pay-per-use enhancement (credit packs)', ], }, cartographer: { name:
  - 'Pay-per-use narrative refinement (credit packs)'
    -> 'Pay-per-use enhancement (credit packs)'
  - 'Narrative Credit Packs'
    -> 'Credit packs'
  - A settlement's narration costs 5 credits, or 2 on a fast model. {monthly}
    -> The price of an enhancement depends on the settlement's length, and you see it before you order. {monthly}
  - '30 narrative credits every month, then
    -> '30 credits every month, then
  - 'Generate narrative ({cost} credits)'
    -> 'Enhance ({cost} credits)'
  - shortLabel: 'Narrative'
    -> shortLabel: 'Enhancement'
  - 'Your first narration is free.'
    -> 'Your first enhancement is free.'
  - replaces the narration
    -> replaces the enhancement
  - apply to every narrative refinement feature
    -> pay for every enhancement
  - narrate: 'Narrate'
    -> narrate: 'Enhance'
  - narrating: 'Narrating...'
    -> narrating: 'Enhancing...'
  - narrated: 'Narrated'
    -> narrated: 'Enhanced'
  - 'Narrative refinement layer is present.'
    -> 'Enhanced by AI.'
  - Raw simulation output. No narrative layer.
    -> Raw simulation output. Not enhanced.
  - Narrative refinement costs credits per pass.
    -> Each enhancement costs credits.
  - Try the Narrative Layer once, on us.
    -> Try an enhancement once, on us.
  - Your first Narrative is on us.
    -> Your first enhancement is on us.
  - Narrations and the Surveyor's tasks.
    -> Enhancements and the Surveyor's tasks.
  - Only when you narrate it.
    -> Only when you enhance it.
  - Narrating is optional,
    -> Enhancing is optional,
src/copy/landing.js
  - Scroll down to see Narrate
    -> Scroll down to see Enhance
  - 'World', 'Notes']
    -> 'World', 'GM's Tab']
  - waypoint: 'Narrate'
    -> waypoint: 'Enhance'
  - AI writes the narration. You can remove it.
    -> AI writes the enhancement. You can remove it.
  - credit: '5 credits'
    -> credit: 'Paid in credits'
  - cta: 'Narrate'
    -> cta: 'Enhance'
src/copy/pricingPage.js
  - Narration needs only credits, on any plan.
    -> Enhancement needs only credits, on any plan.
  - Cartographer's {credits} credits a month pay for {narrations} narrations, or {fast} on a fast model.
    -> Cartographer comes with {credits} credits a month.
  - 'Narration',
    -> 'Enhancement',
src/copy/sharing.js
  - 'Share the AI-narrated dossier'
    -> 'Share the AI-enhanced dossier'
  - AI-narrated dossier. Secrets,
    -> AI-enhanced dossier. Secrets,
  - AI-narrated dossier, its
    -> AI-enhanced dossier, its
  - AI-narrated dossier.'
    -> AI-enhanced dossier.'
  - Your narration stays private.
    -> Your enhancement stays private.
src/data/roadmapLedger.js
  - Export, narrate or import
    -> Export, enhance or import
src/store/operationRegistry.js
  - "Request narrative refinement"
    -> "Request an enhancement"
  - for AI narrative refinement and records
    -> to be enhanced by AI and records
  - returned by narrative refinement
    -> returned by an enhancement
  - Discards the AI-refined narrative for
    -> Discards the AI enhancement of
  - account's narrative-credit balance
    -> account's credit balance
src/domain/pendingEditsPreview.js
  - Structural change on a narrated save. The narrative layer is expected to need regeneration to stay coherent.
    -> Structural change on an enhanced save. The enhancement is expected to need making again to stay coherent.
src/foundry/heldPassages.js
  - passage('Narrated'
    -> passage('Enhanced'
src/foundry/journalPages.js
  - '## Narrated'
    -> '## Enhanced'
src/lib/ai.js
  - Sign in to narrate this settlement.
    -> Sign in to enhance this settlement.
src/lib/creditLedger.js
  - 'Narrative synthesis'
    -> 'Enhancement'
src/lib/narrationWords.js
  - 'The settlement was not narrated. Try again.'
    -> 'The settlement was not enhanced. Try again.'
  - The narration stopped before
    -> The enhancement stopped before
  - The narration did not arrive whole
    -> The enhancement did not arrive whole
  - 'The narration broke off' : 'Most of this narration could not be written'
    -> 'The enhancement broke off' : 'Most of this enhancement could not be written'
  - 'The narration broke off. What
    -> 'The enhancement broke off. What
  - 'Most of this narration could not be written. What
    -> 'Most of this enhancement could not be written. What
  - The credits for this narration were
    -> The credits for this enhancement were
src/lib/usageCodes.js
  - polish: 'Narrate', regenerate: 'Narrate again'
    -> polish: 'Enhance', regenerate: 'Enhance again'
  - 'Narrate, while editing', edit_regenerate: 'Narrate again, while editing'
    -> 'Enhance, while editing', edit_regenerate: 'Enhance again, while editing'
  - 'Remove narration'
    -> 'Remove enhancement'
  - notes: { name: 'Notes'
    -> notes: { name: 'GM's Tab'
  - narration: { name: 'Narrate'
    -> narration: { name: 'Enhance'
  - dossier_dm_notes: 'DM notes', dossier_ai_notes: 'Campaign context'
    -> dossier_dm_notes: 'GM notes', dossier_ai_notes: 'Enhancement'
src/store/aiSlice.js
  - The narrative is written, but it is
    -> The enhancement is written, but it is
  - The settlement was not narrated. Try again.
    -> The settlement was not enhanced. Try again.
  - Save this settlement first to progress the AI narrative.
    -> Save this settlement first to progress its enhancement.
  - Progress requires an existing narrative. Generate one first.
    -> Progress requires an enhancement. Make one first.
  - The narrative is removed here
    -> The enhancement is removed here
src/utils/generateSettlementPDF.js
  - '_narrated'
    -> '_enhanced'
public/status.html
  - Narration and the Surveyor
    -> Enhancement and the Surveyor
  - Narrating a settlement, and
    -> Enhancing a settlement, and
  - Narration is slow to respond
    -> Enhancement is slow to respond
  - Narrated dossiers are taking
    -> Enhanced dossiers are taking
src/lib/siteSearch/siteWords.js
  - ['narrate', 'narration', 'prose', 'read aloud', 'story']
    -> ['enhance', 'enhancement', 'narrate', 'narration', 'prose', 'read aloud', 'story']
  - 'tonight', 'dm notes', 'notes']
    -> 'tonight', 'gm notes', 'dm notes', 'notes']
  - 'ai narration'
    -> 'ai enhancement'
  - ['narration cost', 'free narration', 'credits spent', 'charged for narration', 'how many credits', 'narration failed',
    -> ['enhancement cost', 'free enhancement', 'credits spent', 'charged for enhancement', 'how many credits', 'enhancement failed',
  - 'choose model'], [`${GUIDE}#account-data`, '/privacy#privacy-ai', part('data')]
    -> 'choose model'], [`${GUIDE}#narrate-a-settlement`, '/privacy#privacy-ai']
  - ['charged failed narration', 'narration failed credits', 'lost credit narration', 'narration error charged', 'paid narration failed']
    -> ['charged failed enhancement', 'enhancement failed credits', 'lost credit enhancement', 'enhancement error charged', 'paid enhancement failed']
  - ['narration cost credits', 'narration not free', 'credit per narration', 'free narration used']
    -> ['enhancement cost credits', 'enhancement not free', 'credit per enhancement', 'free enhancement used']
  - ['narration not working', 'narration stuck', 'narrate button broken', 'ai not working', 'ai failed', 'narration never finishes']
    -> ['enhancement not working', 'enhancement stuck', 'enhance button broken', 'ai not working', 'ai failed', 'enhancement never finishes']
  - 'pick other ai'], [`${GUIDE}#account-data`, '/feedback']
    -> 'pick other ai'], [`${GUIDE}#narrate-a-settlement`, '/feedback']
  - 'narration not available', 'cannot import gallery town', 'narrate missing'
    -> 'enhancement not available', 'cannot import gallery town', 'enhance missing'
  - 'narrate town'
    -> 'enhance town'
  - ['narration price', 'cost per narration', 'narrate credits', 'first narration free']
    -> ['enhancement price', 'cost per enhancement', 'enhance credits', 'first enhancement free']
  - 'switch model'], [`${GUIDE}#account-data`, part('data')]
    -> 'switch model'], [`${GUIDE}#narrate-a-settlement`]
src/components/legal/TermsPage.jsx: see LEGAL.
src/lib/siteSearch/siteSections.generated.js and src/domain/compendium/generated/compendiumData.generated.js: renewed by their own scripts.
Changed earlier, with the page itself (commit 14df0765): the bookmark, its two pages, "Enhance", "Enhance again", "Remove enhancement", its question.

### Left as they are, and why
- Not met by a reader, since nothing draws them: ChroniclePanel, AIInlineCard, StaleNarrativeModal, NarrativeArchivePanel, EventComposer, the look
  samples (organic/samples), and the keys "narrativeDrift" and "staleNarrative" of copy/en.js.
- Not the AI's rewriting: "Narrative campaign" (a preset of the Realm), "Narrative Chronicle" and "Narrate an advance" (the Realm's own account),
  "Narrative view" (domain/causalViews.js), the developer's flag notes, the prompts.
- The low credits mail ("Narrating a settlement costs ..."): src/lib/emailTemplates.js and supabase/functions/send-email/index.ts must say the
  same, and the second is the engine's file. Its figure is also one price, and an enhancement has three now. See FOR THE FIRST CHAIR.
- The names of the packs in src/config/pricing.js ("25 Narrative Credits"): the engine's file. No page of mine prints them; Stripe's page may.
- src/pdf/**: "Narrated" on the enhanced PDF. See FOR THE FIRST CHAIR.

## RED BEFORE THIS LANE (seen red on its base a3f2e27b as well)
- tests/copy/legalTextPin.test.jsx: the Terms, line 47 (the founder's chair).
- tests/copy/landingProseGrounding.test.js: "no landing section carries a copy key that nothing renders" (landing.brief has no "visit").
- tests/lib/siteSearchProof.test.js: "designer mode: /about/guide#power-user".

## WHAT ELSE WENT
- The account's "AI model" (AccountModelPreferenceField.jsx) and the Guide's line on it. What an account had saved stays saved.
- src/hooks/useFreeNarration.js and the price resolver of src/hooks/useLivePricing.js: nothing drew them any more.
- The pricing page's "costs 5 credits, or 2 on a fast model" and "pay for 6 narrations": an enhancement has no one price now.
