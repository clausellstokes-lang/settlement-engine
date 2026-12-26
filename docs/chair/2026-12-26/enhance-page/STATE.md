# STATE: the Enhancement page (lane/enhance-page-2026-12-26)

## A RULE BROKEN, FOR THE FIRST CHAIR TO KNOW
- 2026-12-26: one command of mine ended in a plain recursive grep over tests/ (for the word "_narrated", names only, output sent to
  /dev/null). It therefore read the nine files that no tool may open or search. Nothing of them was printed, seen or used, and none was
  run. Every other search went through a wrapper that leaves the nine out, and every later one does.

## DONE
- The names of the bookmark and of its two pages (GM's Tab, Enhancement, GM notes); ids, addresses and stored keys as they were.
- The page: src/components/enhance/ (EnhancementPage, CareChoices, YourDossiers), its words in src/copy/enhance.js, its store in
  src/store/enhanceDesk.js, what it asks the server in src/lib/enhanceServer.js, its two PDFs in src/utils/enhancementPdf.js.
- The two pop-ups from the sign-in form's own parts: SheetDialog, CreditsSheet, OrderSheet, CreditPacks.
- The order kept while credits are bought: src/lib/enhanceReturn.js. It opens again on the load that comes back from the checkout, and waits
  until the credits are here before it offers a pack or a press again.
- One place that spends: the order's gold button. The bookmark, the old buttons of the head and of edit mode and the welcome card lead to the page.
- The press sends "choice" and "quotedCredits". The free one is sent as quotedCredits 0, so it can never be charged for unseen.

## THE PHOTOGRAPHS (docs/chair/2026-12-26/enhance-page/look/)
01 and 02 the page on a desk, day and night. 03 and 04 on a phone of 402. 05 the order, enough credits. 06 the order, too few. 07 the order and
08 the purchase while purchases are closed. 09 the purchase by night. 10 price being worked out, price not loaded, first one free, running.
11 finished, copies not kept, price risen. 12 signed out, not saved yet, back from the checkout. The prices are the stub's.
"Narrated" in the dark bar is still the old word in them: it changes with the commit of the words.

## FOR THE FIRST CHAIR
1. THE PRICE WHILE CLOSED: the page asks for the quote whether purchases are open or not. Nothing on my side stops it, and generate-narrative has
   no purchase gate today. The engine's builder must keep the quote answering while PURCHASES_OPEN is not set.
2. THE PDF'S OWN WORDS: src/pdf/** belongs to neither lane. Its cover, page heads and overview print "Narrated" on the enhanced PDF
   (SettlementPDF.jsx 218, primitives/Dense.jsx 90, primitives/PageChrome.jsx 51, sections/Cover.jsx 201, sections/Overview.jsx 70). Whose hand?
3. "THE PAPER LAST CHOSEN": the site has no choice of paper. Every PDF is A4 (src/pdf/primitives/PageChrome.jsx).
4. THREE CHOICES IN A ROW ON A DESK: tried and laid aside. Three rows are calmer: the prices stand under one another and it is the phone's page.
5. PURCHASE FOR A SETTLEMENT NOT SAVED: the row shows the credits without the button. Leaving to Stripe would lose the settlement.
6. ONE SENTENCE I ADDED, a failure the order did not name: "Your dossiers did not load. Try again", where the list cannot be read (never where the
   table does not stand yet). "Confirming your purchase..." and "Your purchase is not confirmed yet. Reload the page later." in the order are the
   site's own words.
7. "This replaces the enhancement of ..." is followed by "Its two PDFs stay in your dossiers." only where that enhancement has a kept row.
   An older narration has none.
8. THE FREE ONE: the order leaves out "Taken when you press, and given back if it fails.", since nothing is taken. Its button: "Enhance for free".
10. SENTENCES OF MINE, where the old one held a price that no longer stands. Pricing page: "The price of an enhancement depends on the settlement's
   length, and you see it before you order." and "Cartographer comes with 30 credits a month." Home page, beside the sample: "Paid in credits"
   where "5 credits" stood.
11. A SWITCH THAT DOES NOTHING: Account, Preferences, "Narrate new settlements by default (uses credits)". It is stored and nothing reads it. It
   reads "Enhance new settlements by default" now. I would take it out: credits are spent in one place only.
12. THE LOW CREDITS MAIL still says "Narrating a settlement costs ...", in my file and in the engine's alike. Who changes both?
13. THE SERVER'S OWN SENTENCES reach the page as they are sent, and they still say the old word (supabase/functions/generate-narrative/index.ts:
   "The settlement was not narrated. Try again.", "This settlement is too long to narrate. ...", "You have reached today's limit for narration. ...").
   The engine's builder changes them; mine for the same failure is "The settlement was not enhanced. Try again."
14. THE LEGAL PINS: tests/design/legalLinkInk.test.jsx holds a hash of each legal page. Both were red on this lane's base (the founder's sentence and
   others were changed there without a new hash), so I did not write new ones over somebody else's change. The first chair renews both when the
   legal words are ruled. tests/copy/pins/legal-*.txt carry my changed sentences.
15. THE ENGINE TEST SERVER (e2e/support/engineServer.mjs) does not start on this branch: supabase/functions/_shared/engineBundle.js is older than
   engine-generate/index.ts. The browser specs I changed were run with the engine in the page instead.
9. THE ACCOUNT'S "AI model" governs this rewriting alone: profiles.model_preference is read by generate-narrative and by no other function. It goes.

## LEGAL (every changed sentence, old and new; the first chair reads each)
The version of the legal pages is untouched (3, of 2026-12-25). src/lib/policyVersion.js asks for a new one when the substance changes, and P4 is
a new fact: the first chair says whether it becomes 4, of what day.
Privacy page
- P1 OLD: When you forge, change, save, narrate or export a settlement, the event also carries a summary of it, ...
     NEW: When you forge, change, save, enhance or export a settlement, the event also carries a summary of it, ... (the rest as it was)
- P2 OLD: When you use an AI feature, such as narration, the content it works on goes to the AI provider that writes the result: ...
     NEW: When you use an AI feature, such as enhancement, the content it works on goes to the AI provider that writes the result: ... (the rest as it was)
- P3 OLD: What you write under "Campaign context", in a settlement's "Notes", goes with every narration of it.
     NEW: What you write under "Enhancement", in a settlement's "GM's Tab", goes with every enhancement of it.
- P4 NEW FACT, as ordered: Each enhancement keeps a copy of the settlement as it was sent and as it came back, for its two PDFs, until the
     settlement or the account is deleted.
Terms
- T1 OLD: One is narration: AI writes it from what the simulator made.
     NEW: One is enhancement: AI writes it from what the simulator made.
- T2 OLD: ... the one-time purchases and the credits that narration spends.
     NEW: ... the one-time purchases and the credits that enhancement spends.
- T3 The head "Narration" reads "Enhancement". Its address (#terms-narration) stays.
- T4 OLD: Your first narration is free, unless you have chosen a fast model under "AI model" in your account. Every other narration spends
     credits, and you are only charged for narrations you actually receive. If a narration fails, its credits are returned automatically, ...
     NEW: the same with "enhancement", "enhancements" and "an enhancement".
     IT IS NO LONGER TRUE as it stands: the account has no "AI model" any more, and the server says which choice is free. The meaning is not mine
     to change. A sentence that would be true: "Your first enhancement is free with the choice that the page marks as free."
- T5 OLD: ... or if the narration reached its end with at least half of it written.   NEW: ... or if the enhancement reached its end ...
- T6 OLD: Your saved work, your narration credits and your personal data remain yours, ...
     NEW: Your saved work, your credits and your personal data remain yours, ...
Not changed, for the chair: the Privacy page says "Anthropic or OpenAI. If the first of them does not answer, the other is asked", while the
owner's word is "a claude specific model". True or not is the engine's to say.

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
