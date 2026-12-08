# One verb and one name: old beside new (the table of the roadmap's item 4)

SITE-WORDS 11, 2026-12-08. Read on the fourth join at `318729abca89fa8844f78a504cdeb3340e4cadb3` (wave 0 in it) by `git show`, `git grep` and two committed readers (`tools/strings11.mjs`, every printable string of a file with its line; `tools/enKeys11.mjs`, each key of `src/copy/en.js` with the files that print it). Nothing was built or run in the product. Every changed line is the owner's to veto: name its row.

THE DECISION TABLED (item 4 of `roadmap/OWNER-LIST.md`, decided by the chair on the owner's deferral, his to change): "Forge" for the act of making a settlement. "Settlement" as the general noun, and the size's own word once a size is chosen. "Dossier" for the written record. "Draft" for one not yet saved. Two things the decision does not name are proposed here and marked for the chair: the one name for SIZE (S rows: "Size") and the one spelling of RANDOM (X rows: "Random").

Paths are under `src/` unless they start `tests/` or `e2e/`; `components/` is shortened to `c/`. A key of `en.js` is printed where its row says ("en.js:83 by HomeHero.jsx:496"). CONFIRMED means the string was read at the line that prints it; PLAUSIBLE says why not. Marks: kept, changed (a) this page's own words reworked, (b) words another page prints today, named, (c) new words; listed (a name, a door's line, a line a ruling holds, or a line the decision does not reach). Word counts are the words a reader reads; `{x}` counts as one.

## 0. For the owner first: where the decided word reads worse, or would be wrong

| Row | Today | The decided word would give | Why it is here | What this table does |
|---|---|---|---|---|
| D9 to D12 | The Library's badge and filter, "Draft" and "Drafts", on a SAVED settlement that is not canon | "Saved" on the badge; the filter "All; Saved; Canon" | The product has two meanings of "draft": the life line under a new town reads Draft, Saved, Canon (`en.js:1434-1438` by `c/primitives/LifecycleSpine.jsx`), while the Library calls every saved, uncanonized settlement a "Draft". The decision takes the first meaning. On the filter "Saved" reads oddly, because every row in a Library is saved | changed on the badge; the filter is changed and set here, his to keep as "Drafts". RULED-7 kept both (C2, T6): the chair must rule between them |
| X3 | Terrain: "Auto (from route)" | "Random" | It is NOT random when a route is chosen: the terrain follows the route, and is drawn at random only when the route is random too (`generators/steps/resolveConfig.js:113-114`) | kept. "Random" would be false |
| A9 | The leave dialog: "It's randomly generated, so the exact result won't come back" | "It was forged at random" | "forged at random" is a new turn of phrase; the plain fact is the seed | changed to a sentence about the seed, not the verb alone |
| A3 | The signed-in hero's sentence uses "thorp" | "thorpe" | The size's label is "Thorpe" (`config/tierFacts.js:40`); the engine's token is `thorp` | changed: the label's spelling |
| N8 | The site's description: "SettlementForge generates living tabletop-RPG settlements" | "SettlementForge forges ..." | the name and the verb say "forge" twice in three words | changed to a line with no verb of making (N8) |
| A18 | "Yours generates in eight seconds." | "Yours forges in eight seconds." | "forges" with the town as its subject reads as if the town did the forging | changed to "Yours is forged in about eight seconds." with the source owed (W7) |

## 1. The act: "Forge"

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| A1 | `c/HomeHero.jsx:497` (the signed-in hero's button; the visitor's prints `en.js:83` "Forge a {tier} →") | Generate a {size} | 3 | Forge a {size} | 3 | changed (b): the visitor's button | one verb; the roadmap's 4.B1 names this line. CONFIRMED |
| A2 | `c/HomeHero.jsx:291` (the hero's name read aloud) | Anonymous settlement generator; Welcome back. Instant generator | 6 | Forge a settlement; Welcome back. Forge a settlement | 7 | changed (b): the button's words | a name read aloud names the act. Pins: `e2e/flow-a-generate-save-export.spec.js:27, :62, :91, :100, :110, :116, :124, :132`; `e2e/flow-b-auth-credits-ai.spec.js:348, :350`; `e2e/flow-c-save-journey.spec.js:43`. CONFIRMED |
| A3 | `c/HomeHero.jsx:347` (the signed-in hero's lead) | Pick a size. Roll a settlement: instant generation, every size from thorp to metropolis. | 14 | Pick a size and forge a settlement, from thorpe to metropolis. | 11 | changed (a) | one verb; W9 "instant"; W5 the colon; the size's spelling (section 0). CONFIRMED |
| A4 | `c/GenerateWizard.jsx:418-419` (`en.js:160-161`, the form's header) | FORGE A SETTLEMENT (eyebrow) over "Create a settlement" (h2) | 6 | Forge a settlement (h2, no eyebrow) | 3 | changed (a) | the roadmap's 4.B1 and item 8: the eyebrow says the title again with another verb. Pins: `tests/components/createHeadersOnPlates.test.jsx:145`. CONFIRMED |
| A5 | `c/generate/WizardEmptyState.jsx:85-87` (the merged landing's header) | Forge a settlement (eyebrow); Create a settlement (title); Choose a generation mode to get started. | 13 | Forge a settlement (title, no eyebrow); Pick a mode. | 6 | changed (a) | as A4; W4 "to get started". Pins: `tests/ui/wizardEmptyState.proofPair.test.jsx:82`. CONFIRMED |
| A6 | `c/generate/WizardEmptyState.jsx:60` (the section's name read aloud) | Create a settlement | 3 | Forge a settlement | 3 | changed (b): A5 | CONFIRMED |
| A7 | `c/generate/ModeSelector.jsx:24-25` (the two modes' names) | Basic Generate; Advanced Generate | 4 | Basic; Advanced | 2 | changed (a) | the roadmap's 4.B2. RULED-2 (Q2, Q5, P1s1) and RULED-3 (RF6) print "Basic Generate" and "Advanced Generate" in the Guide's new lines: see section 7. Pins: `tests/components/buttonHouseFace.test.js:6`; `tests/ui/wizardBackOrigin.test.jsx:141`; `tests/ui/wizard.smoke.test.jsx:115-116`; `tests/ui/generateWizard.smoke.test.jsx:110-111`; `e2e/flow-a-generate-save-export.spec.js:192`. CONFIRMED |
| A8 | `c/GenerateWizard.jsx:488` (the form's button) | Generate Draft; Generating draft… | 4 | Forge a draft; Forging… | 4 | changed (a) | the roadmap's 4.B2. Pins: `tests/components/generateWizardFocus.test.jsx:113, :139`; `tests/ui/wizardBackOrigin.test.jsx:150`. CONFIRMED |
| A9 | `c/GenerateWizard.jsx:620-622` (the leave dialog) | Leave this settlement? This settlement hasn't been saved yet. It's randomly generated, so the exact result won't come back, though your configuration is kept so you can regenerate. | 30 | Leave this draft? Its seed was random, so the same result won't come back. Your configuration is kept, so you can forge again. | 23 | changed (a) | one verb; D for the unsaved thing; section 0. PLAUSIBLE: that each forge draws a new seed was not traced in the code. The two store tests that quote "hasn't been saved yet" quote it in comments (`tests/store/wizardSaveBinding.test.js:6`, `setActiveSaveId.test.js:9`): no pin |
| A10 | `c/GenerateWizard.jsx:635` (the recall note's rubric) | Last generated | 2 | Last forged | 2 | changed (a) | CONFIRMED |
| A11 | `c/GenerateWizard.jsx:663` | Pick a mode to begin a fresh generation. Your last settlement remains saved above. | 14 | Pick a mode to forge another. Your last settlement remains saved above. | 12 | changed (a) | one verb. NAMED, not changed: "remains saved" is said of a settlement that may be an unsaved draft |
| A12 | `c/generate/WizardCloseout.jsx:232` | Generating from your chosen foundations below. | 6 | Forging from your chosen foundations below. | 6 | changed (a) | CONFIRMED |
| A13 | `c/generate/WizardOutputToolbar.jsx:99-103` (the button, its name read aloud and its hover) | Regenerate draft; Regenerating draft…; Roll a fresh draft from the same configuration. The current draft is discarded. | 16 | Forge again; Forging…; Forge a new draft from the same configuration. The current draft is discarded. | 15 | changed (a) | one verb. The dead key `en.js:198` says "Reforge Draft": the chair may prefer "Reforge". Pin: `tests/components/dossierRegenerateRefusal.test.jsx:11` (read it before moving: it may hold the dossier's own regenerate). CONFIRMED |
| A14 | `c/generate/nextSteps.js:98-99`, printed by `c/PostGenCoach.jsx` (mounted `App.jsx:810`) | Generate another; Same settings for a fresh roll, or switch modes to start over. | 14 | Forge another; Forge again with the same settings, or switch modes to start over. | 15 | changed (a) | Pins: `tests/components/wizardNextSteps.test.js:30-31`; `tests/components/postGenCoach.test.jsx:12, :158-159`. CONFIRMED |
| A15 | `c/SingleDossierSuccessPage.jsx:449` (after a dossier is bought) | Generate another | 2 | Forge another | 2 | changed (b): A14 | CONFIRMED |
| A16 | `c/generate/ChangeModeBar.jsx:42` (read aloud) | Create, change generation mode | 4 | Create, change mode | 3 | changed (a) | "Create" here is the page's name and stays (section 5) |
| A17 | `c/settlements/SampleDashboard.jsx:54` | Start from a sample. Or roll your own | 8 | | | listed | RULED-7 V6 makes it "Start from a sample". No change here |
| A18 | `en.js:1725` by `c/home/HomeSampleDossier.jsx:167` | A whole settlement from the simulator. Yours generates in eight seconds. | 11 | A whole settlement from the simulator. Yours is forged in about eight seconds. | 13 | changed (a) | section 0. "eight seconds" has no measure behind it in the record (the roadmap's 4.B4 owes it): UNPROVEN, W7 |
| A19 | `c/surveyor/ConstructionPanel.jsx:255` (the Surveyor's Build stage) | Generate & compare; Generating… | 4 | Forge and compare; Forging… | 4 | changed (a) | one verb; "&" in a button. CONFIRMED |
| A20 | `c/surveyor/ConstructionPanel.jsx:298` (the commit button, settlement scope) | Create the settlement | 3 | Save the settlement | 3 | changed (c) | the button saves what was forged (`:176`, `saves.save`); "Create" names neither act. CONFIRMED |
| A21 | `c/surveyor/ConstructionPanel.jsx:178` (after A20) | Created as a draft save in your library. | 8 | Saved to your library. | 4 | changed (a) | D: a saved settlement is not a draft (section 0). Pin: `tests/lint/presumedThings.widened.register.json:1330` (a register: its row moves with the line) |
| A22 | `c/howto/RoadmapPage.jsx:102` | The best way to see where this is going is to build one. | 13 | The best way to see where this is going is to forge one. | 13 | changed (a) | under the button "Forge a settlement" (`:99`). Pin: `tests/lint/allowlistRebuilderRegistry.walker.test.js:1084` (an allow-list entry: read before moving). CONFIRMED |
| A23 | `c/compendium/RegistryHubs.jsx:150` | The generator builds a town in seconds; the living world then runs the region for years. | 16 | A settlement is forged in seconds; the living world then runs the region for years. | 15 | changed (a) | one verb and the general noun. "in seconds" is W9, kept from the owner's line on Pricing; the chair may cut it here. Pin: `tests/components/doorsGuideRegistryHubs.test.jsx:26`. CONFIRMED |
| A24 | `lib/seo.js:75` (a page's description in search results) | Generate a living tabletop-RPG settlement in seconds: economy, factions, NPCs, institutions, and history, ready for the table. | 17 | Forge a living tabletop-RPG settlement: economy, factions, NPCs, institutions and history, ready for the table. | 15 | changed (a) | one verb; W9. PLAUSIBLE: the page that takes this description was not traced |
| A25 | `lib/seo.js:83-84` (Pricing's description, two forms) | SettlementForge pricing. Generate and save settlements for free, or unlock ... | 10 | SettlementForge pricing. Forge and save settlements free, or unlock ... | 10 | changed (a) | Pins: `tests/components/sellingDoors.test.jsx:284, :290`. CONFIRMED |
| A26 | `c/HowToUse.jsx:295-318` (the Guide's plain form, which prints while `handbook.voiced` is off) | Generate settlements that know about each other. (`:300`); ... before generation. (`:306`); Save after generating ... (`:318`) | | | | listed | RULED-2 holds these lines (P2p kept; P3 cut whole; P1t cuts "generate many variations"). Section 7 |
| A27 | `c/ConfigurationPanel.jsx:86`, `:172`, `:204` (Create's working lines) | A generation may have none; ... selected each Generate.; Eligible for this generation. Actual selection happens at generation time ... | 16 | A settlement may have none; ... selected each time you forge.; Eligible for this settlement. The pick is made when it is forged ... | 17 | changed (a) | Create's form (the study counted this file on the dossier side; it is Create's Basic form, mounted by `c/generate/LayeredConfigurationPanel.jsx`). CONFIRMED at the lines |
| A28 | `c/generate/PrioritySliders.jsx:48`; `c/generate/CharacterPresetCard.jsx:154`, `:177` | ... fresh each generation.; ... to roll them per generation ...; Roll all five priorities fresh each generation | 9 | ... fresh for every settlement you forge.; ... to roll them for every settlement ...; Roll all five priorities fresh for every settlement | 13 | changed (a) | the act named as a noun. Pin: `tests/generators/randomConfigReroll.test.js:94` quotes "per generation" (read before moving). CONFIRMED |

KEPT, counted not listed (lines that print "forge" for the act, by `strings11.mjs`; `en.js` and `landing.js` include keys no page reads): `copy/en.js` 33; `copy/landing.js` 9; `copy/pricingPage.js` 3; `c/howto/ForgeExactDemo.jsx` 2; `c/howto/AboutManifesto.jsx` 2; `c/HowToUse.jsx` 2; `lib/emailTemplates.js` 2; `c/HomeHero.jsx` 1; `c/howto/RoadmapPage.jsx` 1; `c/home/WelcomeBackCard.jsx` 1; `c/generate/WizardEmptyState.jsx` 1; `c/generate/PipelineReveal.jsx` 1; `c/gallery/GalleryDetail.jsx` 1; `c/founders/FirstHundredPage.jsx` 1; `lib/seo.js` 1; `lib/shareImage.js` 1. Behind the custom-content door, 8 more (section 6). The refusals that say "forge" (`en.js:431-520` by `c/primitives/RefusalNotice.jsx:55-77`) are among the 33.

OTHER ACTS, LISTED AND NOT CHANGED (each is a different act from making a settlement; the chair may rule otherwise):
- "Fork" (`c/generate/FoundingWorlds.jsx:132`; `c/settlements/SampleDashboard.jsx:61-62`; `copy/landing.js:251`): copying a curated seed into one's own draft. RULED-1 L10 and RULED-7 V7 keep it.
- "Reroll" (`en.js:103-109` by `c/HomeHero.jsx:211-213`, the visitor's allowance; `en.js:1334-1338`, keys no page reads): a second forge of the same draw, counted apart by `lib/anonGenCounter.js`, and ENGINE-CURE 3's new lines ("Too large to reroll") use it for a section. Kept as its own word.
- "roll" for a random draw ("That roll came out a {size}", `en.js:459`; "The rest is rolled.", `ModeSelector.jsx:24`): the draw, not the act. Kept.
- "Build" for a realm (`c/instant/InstantWorldEntry.jsx:169`, "Build a realm"; "Generate Instant World", `:241`): the object is a realm, behind the Realm's door's reach (section 6).

THE RULE FOR WHAT WAS LEFT OUT OF FAMILY 1. The search ran over 723 files of the site with the dossier's directories taken out first (the study's split, `house/MEASURES.md:93-98`, less the two Create files of A27), so no dossier line is counted. It found 499 printable lines with a verb of making (123 of them in `en.js`). Sorted by pattern (the sort is PLAUSIBLE; every row above was read at its line):
- 57 say "forge" and no other verb: kept, counted above.
- 101 carry a verb whose object is not a settlement: an account (`auth/AuthPanel.jsx:233`, `:292`; `auth/RegisterPage.jsx:37`; `auth/SignInPage.jsx:97`; `HomeHero.jsx:475`; `SingleDossierSuccessPage.jsx:441`; `nextSteps.js:37`), a campaign (`SettlementsPanel.jsx:814`; `SettlementCard.jsx:602-603`), a ticket, a revision, a link, a share image, a PDF, a narrative or chronicle, a map or terrain, a god, a review. Left.
- 63 carry only "simulate", "simulator" or "simulation": the method, not the act, and Rule B's ground (`NOT-AI.md`). Left. NAMED FOR THE CHAIR: the site names the maker four ways ("the forge" in the refusals and ENGINE-CURE 3's lines, "the simulator", "the engine", "the generator"). The decision names the act, not the maker; no row changes a maker's name.
- 42 sit behind a closed door (section 8). 41 are Admin, the design samples under `c/organic/samples/`, the flags' own notes or the operation registry's notes, which no visitor reads. Left.
- 23 are on the legal pages or in the mails: listed, not tabled (WORDS-RULES 2.5; RULED-5 holds the legal text). The legal lines that name the act by another verb: `c/legal/TermsPage.jsx:47` ("generates tabletop-RPG settlements"), `:57` ("You can generate and save settlements without an account"), `:90` ("the settlements ... you create"), `:101` ("generating without an account"); `c/legal/PrivacyPage.jsx:26` ("generated settlements"), `:119` ("settlements and maps created under it"). For the owner's legal review only.
- 172 were read one by one: the rows above, the other acts just listed, and "generate" or "generated" as the engine's run in a technical or status note (`lib/localEngine.absent.js:30`; `lib/engineRemote.js:353`, `:367`; `c/primitives/EditableText.jsx:204`, `:245`; `c/primitives/RegenerationDeltaCard.jsx:89`, `:132`; `c/primitives/AiOverlayViolations.jsx:133`; `c/ConfigurationPanel.jsx:395-439`, the themes the engine may write), left.

## 2. The thing made: "settlement", and the size's own word once a size is chosen

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| N1 | `copy/landing.js:111` (the landing's brief card) | Sign in free to keep your towns in your Library. | 10 | Sign in free to keep your settlements in your Library. | 10 | changed (a) | a free account saves every size. CONFIRMED in the file; the card that prints it is the landing's (PLAUSIBLE at the component) |
| N2 | `c/ShareToGallery.jsx:654`, `:704`; `c/HowToUse.jsx:440` | ... A town can be listed in the gallery and have an unlisted link at the same time. | 17 | ... A settlement can be listed in the gallery and have an unlisted link at the same time. | 17 | changed (a) | any size can be shared. Pin: `tests/components/doorsGuideShareCanon.test.jsx:64`. The Guide's copy (`:440`) is RULED-3's to hold if a row names it (none found) |
| N3 | `c/ShareToGallery.jsx:509` | ... It copies the town as it is today, not the frozen copy. | 12 | ... It copies the settlement as it is today, not the frozen copy. | 12 | changed (a) | the general noun. NAMED, not changed: "x, not y" (W1) |
| N4 | `c/gallery/UnlistedShareBar.jsx:64` | ... shows the town as it changes. Listing the town in the gallery ... | 13 | ... shows the settlement as it changes. Listing it in the gallery ... | 12 | changed (a) | the general noun |
| N5 | `c/account/AccountSubscriptionSection.jsx:118` | Turn this town's data into table-ready prose. | 7 | Turn a settlement's data into table-ready prose. | 7 | changed (a) | on the Account page no one settlement is open, so "this" points at nothing |
| N6 | `c/SettlementsPanel.jsx:820` (the Library's campaign hint) | Group towns into one world. | 5 | Group settlements into one world. | 5 | changed (a) | the general noun. CONFIRMED |
| N7 | `en.js:907`, `:911` by `domain/display/guidanceRegistry.js:268`, `:276` (Create's "?" notes on terrain and culture) | Coastal towns import grain ...; A "germanic" town and a "south-asian" town with identical configs read very differently. | | | | kept | a fact about places in the world, not a name for the thing made |
| N8 | `lib/seo.js:33` (the site's description) | SettlementForge generates living tabletop-RPG settlements with economies, factions, NPCs and history, then simulates them as a world that keeps running. | 21 | Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running. | 16 | changed (a) | section 0: "forges" beside the name says it twice. PLAUSIBLE at its page (the default description) |

KEPT, as the size's own word: every "town" said of the visitor's forge, whose one size is Town (`config/tierFacts.js`, `ANON_FORGE_SIZE`): `copy/landing.js:46`, `:74`; `en.js:122`, `:133`, `:520` (by RefusalNotice), `:1501`; `copy/pricingPage.js:79` (RULED-1 P5 cuts it); and every "town" said of Cnocby, which is a town (`copy/landing.js:125-137`, `c/howto/ForgeExactDemo.jsx:72, :76`). 24 lines.

LISTED: the generic "town" in About's and the Guide's prose (`AboutManifesto.jsx`, 21 lines; `HandbookVoiced.jsx`, 5) is narrative, held by RULED-2's rows, which keep most of it. The decision is read as reaching the chrome and the sentences that name the product's object; the prose of an essay about towns is left. The chair may rule otherwise. The REALM door's lines that say "a town a week" or "a town in seconds" (`c/pricing/closedLines.js:32-35`) are the door's (section 6).

## 3. The written record: "Dossier"

No line outside the dossier names the record by another word. The search for "report", "sheet", "profile", "write-up", "document", "booklet", "gazetteer" found none that names it ("Settlement reports" in Admin is a moderation queue). "PDF", "export" and "bundle" name the export or the purchase, a different thing, and are kept. KEPT, counted: printable lines that say "dossier", by file, as the extractor found them (before doors and Admin are taken out; `en.js` includes keys no page reads): `copy/en.js` 47; `c/SingleDossierSuccessPage.jsx` 11; `c/ShareToGallery.jsx` 6; `c/howto/AboutManifesto.jsx` 5; `c/HowToUse.jsx` 5; `lib/emailTemplates.js` 4; `c/gallery/GalleryDetail.jsx` 4; `c/gallery/CampaignWorldView.jsx` 4; `lib/stripe.js` 3; `c/screen/DmScreen.jsx` 3; `store/settlementPendingEdits.js` 2; `copy/landing.js` 2; `c/howto/aboutSchematics.jsx` 2; `c/compendium/customContentEditorCopy.js` 2; `c/PostGenCoach.jsx` 2; `App.jsx` 2; and 22 files with one each: 126 lines in 38 files. No row.

## 4. One not yet saved: "Draft"

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| D1 | `c/GenerateWizard.jsx:356-358` (the restore note) | Your unsaved {size} "{name}" is still here. / Your unsaved settlement is still here. | 7 | Your draft {size} "{name}" is still here. / Your draft settlement is still here. | 7 | changed (a) | "Draft" for one not yet saved. CONFIRMED |
| D2 | `c/GenerateWizard.jsx:621` | Leave this settlement? | 3 | Leave this draft? | 3 | changed (a) | A9 |
| D3 | `c/generate/WizardOutputToolbar.jsx:111-112`; `c/generate/ExportDraftButton.jsx:97`; `copy/landing.js:75` ("Instant draft") | New Draft; Start a fresh draft ...; Export this draft as a PDF without saving it | | | | kept | already the decided word for an unsaved settlement. 6 lines |
| D9 | `c/settlements/SettlementCard.jsx:325`, `:463` (a saved settlement's badge) | Draft | 1 | Saved | 1 | changed (b): the life line's "Saved" (`en.js:1436`) | section 0. RULED-7 C2 kept "Draft": the chair rules. Pins: none found by the words |
| D10 | `c/library/LibraryToolbar.jsx:215`, `:473` (the Library's phase filter) | All; Drafts; Canon | 3 | All; Saved; Canon | 3 | changed (b) | section 0, his to keep. RULED-7 T6 kept it |
| D11 | `en.js:1344` by `c/settlement/NextActionRail.jsx:176` ("Save Draft") | | | | | listed | inside the dossier; named so the dossier's own pass sees the same split |
| D12 | `c/HowToUse.jsx:564` (the Living World's first line) | A settlement you forge is a draft until you mark it canon from your Library ... | | | | listed | RULED-2 L0 keeps it, and a register holds it (`tests/lint/presumedThings.widened.register.json`). Under the decision it would read "A settlement you save is not canon until you mark it ..." The chair rules with D9 |

Also met, LISTED with D9: `copy/landing.js:177` ("Canonize the draft and Cnocby becomes part of your campaign"); `en.js:1442` ("Forged and editable.", the life line's Draft hint, which agrees with the decision); `lib/accountImport.js:355, :365, :411` and `lib/importReconciliationAdmission.js:354` ("restored as a draft", "starts as a draft", import notices that mean "not canon").

## 5. The size: one name

The form names one thing four ways (`house/CONTROLS-INVENTORY.md`:104-110). Proposed: "Size", the word the Library's column (`c/settlements/UnassignedLedger.jsx:56`), the campaign folder (`CampaignFolder.jsx:368`), the Compendium's catalog (`CatalogTabs.jsx:278`) and RULED-7 T5 already use. "Tier" is also the name of a paid plan (Wanderer, Cartographer), and "Population" is a count of people that the landing and the Gallery print as a number. "settlement size" in a sentence is the same word and is kept.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| S1 | `c/ConfigurationPanel.jsx:312`, `:324` (Create's label and the visitor's fixed size, read aloud) | Population | 1 | Size | 1 | changed (b): the Library's column | one name. CONFIRMED. Pins: none quote the label (searched `tests`, `e2e`) |
| S2 | `en.js:922` (the "?" note's title, `guidance.compendium.tier`, by the registry's `config_tier` at `domain/display/guidanceRegistry.js:296-301`) | Settlement Tier | 2 | Size | 1 | changed (b) | PLAUSIBLE: the title's lookup was not traced; the body's is |
| S3 | `en.js:923` by `guidanceRegistry.js:300` (the note's body) | Thorp through Metropolis. Each tier sets ... | | Thorpe through Metropolis. Each size sets ... | | changed (a) | one name; the label's spelling. CONFIRMED |
| S4 | `c/generate/WizardCloseout.jsx:116`, `:132` (the closing chip) | Tier | 1 | Size | 1 | changed (b) | Pins: `tests/components/wizardCloseout.test.jsx:57`; `tests/components/wizardCloseout.test.js:23`. CONFIRMED |
| S5 | `c/gallery/GallerySidebar.jsx:81` (the Gallery's filter) | Tier | 1 | Size | 1 | changed (b) | Pins: `tests/ui/gallerySidebarRestore.test.jsx:35, :39`. CONFIRMED |
| S6 | `c/ServicesTogglePanel.jsx:157-158` (Advanced, the services) | No services at this tier.; ... Raise the tier, or widen the filters above ... | | No services at this size.; ... Raise the size, or widen the filters above ... | | changed (a) | CONFIRMED |
| S7 | `c/ControlsStrip.jsx:84` (Advanced's filter; the same strip prints in the dossier's grids) | All tiers | 2 | All sizes | 2 | changed (a) | NAMED: one change shows in two places |
| S8 | `c/library/LibraryToolbar.jsx:42` (the sort) | Tier | | | | listed | RULED-7 T5 makes it "Size": agrees |
| S9 | `c/howto/LivingWorldTab.jsx:236` (the picture's alt text) | Settlement Progression across the six tiers ... | | | | listed | RULED-3 LW3 keeps it: disagrees on "tiers" (section 7) |
| S10 | `c/CompendiumPanel.jsx:55`, `c/HowToUse.jsx:350` ("Tiers & Routes", a Compendium section's name) | | | | | listed | a section's NAME; and the Compendium's reference text (`CatalogTabs.jsx:66`, `:360`; the search's kind "Tier", `CompendiumDashboard.jsx:127`, `CompendiumGlobalSearch.jsx:33`) is a later pass (WORDS-RULES 6) |

THE SPELLING OF THE SMALLEST SIZE: the label is "Thorpe" (`config/tierFacts.js:40`, `en.js:166`). Changed to it: A3, S3. Kept: every other printed "thorpe". The token `thorp` is an identifier and is not read.

## 6. "Random": one spelling

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| X1 | `c/ConfigurationPanel.jsx:91`, `:175` (the stress and resource toggles) | Random ON / Random | 2 | Random | 1 | changed (a) | one spelling; the pressed state is carried by `aria-pressed` and the button's look. CONFIRMED |
| X2 | `c/ConfigurationPanel.jsx:457` (Age) | Auto | 1 | Random | 1 | changed (a) | the age is drawn at random within the size's range (`generators/historyGenerator.js:41-43`, `:47-55`). CONFIRMED |
| X3 | `c/ConfigurationPanel.jsx:369` (Terrain) | Auto (from route) | 3 | | | kept | section 0: it is derived from the route, random only when the route is |
| X4 | `c/generate/CharacterPresetCard.jsx:180` | ✓ Random | 1 | | | listed | the tick marks the chosen chip on every chip of the row ("✓ Custom", "✓ {archetype}", `:208`, `:226`); it is not a spelling of Random. Whether the glyph stays is the kill list's (roadmap 3.1, Icons), not this table's |
| X5 | `c/ConfigurationPanel.jsx:294` (the name field's placeholder) | Leave blank to generate automatically | 5 | Leave blank for a random name | 6 | changed (a) | the act's verb, and what happens. PLAUSIBLE: the name is drawn from the culture's lists |

KEPT, counted: the selects' first choice "Random" (`ConfigurationPanel.jsx:329`, `:346`, `:384`, `:476`; and the size select, `:329`), 5.

## 7. Already ruled: not tabled again

| Ruling and row | The line | What it does | Where this decision and the ruling disagree |
|---|---|---|---|
| RULED-1 C1 | `en.js:80-82` by `HomeHero.jsx:320-321` ("Most generators roll on a table. This one simulates.") | replaced | none |
| RULED-1 C4 | `WizardCloseout.jsx:199` ("Ready to generate") | "Your settings" | none |
| RULED-1 L2, L4, L5, L10 | `copy/landing.js:43`, `:53`, `:63`; `FoundingWorlds.jsx:132` | reworded with "forge" | none |
| RULED-1 P5 | `copy/pricingPage.js:79` ("Forge a town, and the bundle ...") | "You buy it from the settlement's dossier." | none |
| RULED-1 K1 | `CompendiumPanel.jsx:431` ("How the simulator builds and runs a settlement ...") | shortened | none: "builds" there is the engine's method |
| The owner's line on Pricing (WORDS-RULES 1) | `en.js:577`, `:681` by `PricingPage.jsx:134-135` ("Generate a town in seconds. Then run the region for years.") | his line, "Forge a settlement in seconds. Run it for years." | none |
| RULED-2 Q2, Q5, P1s1 | `HowToUse.jsx:250`, `:255`, `:290` | the new lines print "Basic Generate" and "Advanced Generate" | DISAGREE: A7 renames the modes "Basic" and "Advanced". If A7 stands, the three new lines read "Basic" and "Advanced" |
| RULED-2 P1t, P2p, P3 | `HowToUse.jsx:293`, `:299-300`, `:311-320` | "generate many" cut; "Generate settlements that know about each other" kept; P3 cut | DISAGREE on P2p: "Forge settlements that know about each other" |
| RULED-2 L0 | `HowToUse.jsx:552-554` / `:564` | kept | DISAGREE: D12 |
| RULED-2 F4, V0 | `HowToUse.jsx:208`; `HandbookVoiced.jsx:36` | "A generator that keeps a world inside your bounds." | none on the verb; "generator" names the maker (section 1) |
| RULED-3 LW1 | `en.js:1762` by `LivingWorldTab.jsx:220` | "Forge a town, then run its region for years." | DISAGREE on the noun: "Forge a settlement, then run its region for years." |
| RULED-3 VL2, VL5, VL8 | `en.js:730-747` by `LivingWorldTab.jsx` | VL2 cut; VL5 "Forge a settlement with no account, up to a {town}."; VL8 reworded with "Forge" | none |
| RULED-3 RF6, RF19 | `HowToUse.jsx:375`, `:464` | RF6 prints "Basic Generate or Advanced Generate"; RF19 cut | DISAGREE on RF6, as Q2 |
| RULED-3 LW3 | `LivingWorldTab.jsx:236` | kept ("six tiers") | DISAGREE: "six sizes" |
| RULED-7 T5 | `LibraryToolbar.jsx:42` | "Size" | none |
| RULED-7 T6, C2 | `LibraryToolbar.jsx:215`, `:473`; `SettlementCard.jsx:325`, `:463` | kept ("Drafts", "Draft") | DISAGREE: D9, D10 |
| RULED-7 V6, V7 | `SampleDashboard.jsx:54-62` | "Start from a sample"; "Three samples you can fork into a draft." | none |
| RULED-9 T1 | `lib/routes.js:45` (the title "Create a settlement") | listed: prints nowhere (the default view takes the bare site name) | none while it prints nowhere; if it ever prints, "Forge a settlement" |
| RULED-9 NV1 | `lib/routes.js:45` nav "Create" | kept, the owner's header | none: a station's name |
| RULED-9 NF1 | `en.js:553` ("... so this is the Create page instead") | kept | none: the page's name |
| PAGE-account M9 (ruled with the Account's mails) | `lib/emailTemplates.js:151-154` ("Up to Town size (Capital with a Cartographer subscription)") | reworded | none on its words. NAMED: the same mail's subject, "Anonymous generation cap reached" (`:143`), and its first line, "the daily cap for anonymous settlement generation" (`:147`), name the act as "generation"; a mail is server text, listed for the joiner |
| RULED-4 | `lib/seo.js:108` (the retired covenant page's description) | the page is retired | none |

## 8. Names, doors and keys no page reads

- NAMES, LISTED NOT CHANGED: the Create station and page ("Create", `lib/routes.js:45`; the breadcrumb `ChangeModeBar.jsx:44`; NF1's "the Create page"); the Surveyor's stage "Build" (`c/surveyor/SurveyorWorkshop.jsx:231`); "Tiers & Routes" (S10).
- DOORS (`lib/underDevelopment.js`): the custom-content page's eight "forge" lines and its "unsaved sample" lines (`c/compendium/CustomContentEditor.jsx:600`, `CustomContentCommitControls.jsx:38`, `c/surveyor/CustomContentPanel.jsx:195, :425`, `lib/customContentPreviewClient.js:104`, `c/contentStudio/CampaignContentBindingLifecycle.jsx:237, :242`, `store/campaignContentBindingSession.js:116`; `c/contentStudio/ContentSampleReceipt.jsx:91-276`; the custom-content gate `CatalogTabs`/`CustomContent.jsx`); the Realm's selling lines in `c/pricing/closedLines.js:32-38` (D1, by `PricingTierCards.jsx:25` and `AnonTierTeaser.jsx:35`); the Gallery's Maps and Campaigns tabs ("Generated terrain", `GalleryMaps.jsx`, `GalleryCampaigns.jsx`, `CampaignWorldView.jsx`). The doors' own tables (`tests/helpers/doorSites/*.js`) were not changed. No wording here.
- KEYS OF `en.js` NO PAGE READS (a resolver over every key, with a hand check of the dynamic families `refusals.*`, `pricing.tiers.*`, `valueLadder.rungs.*`, `moments.*`, `guidance.notes.*`, `aboutLiving.systems.*`, `accountFaq.*`, `lifecycle.hints`, `state.tooltips`): `hero.eyebrow`, `hero.title`, `hero.subtitle`, `hero.cta` ("Begin a settlement": the landing prints `landing.js`'s own `hero.cta`, "Forge your first settlement"), `hero.capUnlock.*`, `generate.subtitle`, `generate.button` ("Generate"), `generate.quickMode.*` and `generate.advancedMode.*` ("Basic Generate", "Forge a Draft"), `generate.regenerate.*` ("Reforge Draft"), `onboarding.firstRun.*` and `onboarding.checklist.itemGenerate`, `verbs.*` ("Forge a {tier}", "Reroll {section}"), `save.cloud`, `save.saved`, `save.overwrite`, `detail.resetToDraft`, `pricing.singleDossier.description`, `authBlurb.freeBody`. They print nowhere: no row. RULED-1 B3 and B4 already cut two of them; the chair may cut the rest so that no later wiring brings an old verb back.

## 9. The pins

The tests that quote a line a row above changes, by file and line, found by searching `tests`, `e2e` and `scripts` for each "today" string. A builder moves each in the commit that changes its line; a pin that holds a line for another reason is a stop.

| Row | Pins |
|---|---|
| A2 | `e2e/flow-a-generate-save-export.spec.js:27, :62, :91, :100, :110, :116, :124, :132` (a locator by the name read aloud); `e2e/flow-b-auth-credits-ai.spec.js:348, :350`; `e2e/flow-c-save-journey.spec.js:43` |
| A4, A5, A6 | `tests/components/createHeadersOnPlates.test.jsx:145`; `tests/ui/wizardEmptyState.proofPair.test.jsx:82`; `tests/components/routeErrorTitleContract.test.jsx:173` and `tests/lib/routes.test.js:199` and `scripts/prerender-routes.mjs:105` quote the route's title (RULED-9 T1), not these lines: read before moving |
| A7 | `tests/components/buttonHouseFace.test.js:6`; `tests/ui/wizardBackOrigin.test.jsx:141`; `tests/ui/wizard.smoke.test.jsx:115-116`; `tests/ui/generateWizard.smoke.test.jsx:110-111`; `e2e/flow-a-generate-save-export.spec.js:192` |
| A8 | `tests/components/generateWizardFocus.test.jsx:113, :139`; `tests/ui/wizardBackOrigin.test.jsx:150` |
| A13 | `tests/components/dossierRegenerateRefusal.test.jsx:11` (read first) |
| A14, A15 | `tests/components/wizardNextSteps.test.js:30-31`; `tests/components/postGenCoach.test.jsx:12, :158-159` |
| A21 | `tests/lint/presumedThings.widened.register.json:1330` |
| A22 | `tests/lint/allowlistRebuilderRegistry.walker.test.js:1084` |
| A23 | `tests/components/doorsGuideRegistryHubs.test.jsx:26` |
| A25 | `tests/components/sellingDoors.test.jsx:284, :290` |
| A28 | `tests/generators/randomConfigReroll.test.js:94` (read first) |
| N2 | `tests/components/doorsGuideShareCanon.test.jsx:64` |
| S4 | `tests/components/wizardCloseout.test.jsx:57`; `tests/components/wizardCloseout.test.js:23` |
| S5 | `tests/ui/gallerySidebarRestore.test.jsx:35, :39` |

No pin was found for A3, A9 to A12, A16, A18 to A20, A24, A27, N1, N3 to N6, N8, D1, D2, D9, D10, S1 to S3, S6, S7, X1, X2, X5 by their words. The copy tests (`tests/copy/*`) and the locale parity read `en.js` by key: a builder runs them on every `en.js` row (A18, S2, S3).

## 10. The counts

Rows: 58 (A1 to A28, N1 to N8, D1 to D3 and D9 to D12, S1 to S10, X1 to X5); the six of section 0 are among them. Changed: 47 (A 26, N 7, D 4, S 7, X 3; a row that changes several lines of one file counts once). Kept as rows: 3 (N7, D3, X3). Listed: 8 (A17, A26, D11, D12, S8, S9, S10, X4); and 22 rows of earlier rulings in section 7, not counted again. Kept by count and not row by row: "forge" 62 lines in 16 files (8 more behind a door), the size's own "town" 24, "dossier" 126, "Random" 5.

## 11. Checked at the join's tip

`git fetch origin lane/fourth-join-2026-12-06` at the close gave `e5ce0621e7a1f9fb1fdc9df0f41f68d2bd96fc40`. Between the base and that tip seven files under `src` changed (`UnderDevelopment.jsx`, `account/AccountDataPrivacySection.jsx`, `account/AccountShareTakeDown.jsx` new, `doorLetteringOutline.js` new, `copy/accountShares.js` new, `lib/galleryUnlisted.js`, `styles/underDevelopment.css`); none is a file of a changed row. Every changed row's "today" was searched in its file at both commits (47 rows, by `git show <sha>:<file>`): each stands, the same number of times, at the tip. The new files carry no line of the six families but "Could not create the unlisted link" (`lib/galleryUnlisted.js:46`, `:127`), whose object is a link. No row moved.

