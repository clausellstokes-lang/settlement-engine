# THE PLAIN SURFACE: THE FIRST SCREENS' PROPOSAL (PLAIN MEASURE 1, unit 3)

Tree: `739d33936a9d` (the fifth join's tip). Census: `census.mjs` beside this file, its rows in `census.tsv`, the
row number in brackets after each file and line where one is given. Every new line below is the owner's to veto.
Nothing here is built. Rule: N-90 (the five kinds; instruction only in the Guide and the pills; selling only on the
landing and pricing pages), N-91, COMMON point 15, and the words' rule book (`WORDS-RULES.md`).

Marks: GONE; LABEL (a label in its place, its control named); SHORTER (old beside new, the new at most one short
sentence); GUIDE (moved to the Guide, where); STAYS (its reason in a few words); CHAIR (a ruling is asked).

## 0. THE TWO SENTENCES THE OWNER NAMED (N-90 point 3), AND A THIRD WAIT

| # | where | old | new | mark |
|---|---|---|---|---|
| 0.1 | `src/copy/sectionHelp.js:43`, the houses' pill with the Realm closed | Each house: what it is, who it backs, what it offers. The badge says who put it here: you or a dependency. | Each house: what it is, who it backs, what it offers. | SHORTER |
| 0.2 | `src/copy/sectionHelp.js:44`, the same pill with the Realm open | Each house: what it is, who it backs, what it offers. The badge says who put it here: you, the living world, or a dependency. | Each house: what it is, who it backs, what it offers. | SHORTER; the getter then returns one line in both forms and the door's branch has nothing left to choose |
| 0.3 | `src/copy/en.js:155` `generate.subline`, under the Create page's button (`GenerateWizard.jsx:491`) | Roughly 10 to 20 seconds. Watch the pipeline as it runs. | (nothing: the `<p className="cr-after">` is removed with it) | GONE |
| 0.4 | `src/copy/en.js:1715` `sampleDossier.footer`, on the landing page's sample (`home/HomeSampleDossier.jsx`) | A whole settlement from the simulator. Yours is forged in about eight seconds. | A whole settlement, as the Create page makes one. | SHORTER; THE SECOND WAIT N-90 point 3 found: this page says eight seconds, the Create page said 10 to 20. With 0.3 gone, the surface states no wait |

WHAT SHOWS WHILE A SETTLEMENT IS MADE, so that the chair sees 0.3's removal leaves the state in place: the button
itself turns to "Forging…" and is busy and disabled (`GenerateWizard.jsx:487`, `busy={generating}`); the step list
(`generate/PipelineReveal.jsx`) prints each stage as it runs from `pipelineSteps` (`en.js:1575` to `1591`:
"sourcing institutions…", "naming the powers…", "casting NPCs…" and twelve more) inside the journey overlay
(`loadingJourney/ProgressJourneyOverlay.jsx`); while the dossier's code loads, "Laying out the settlement dossier…"
(`GenerateWizard.jsx:567`). Each is a STATE. None is a forecast. (Those fifteen step words carry machinery's own
names twice: "assembling the dossier…" is plain; "resolving constraints…", "collapsing duplicates…", "walking
outliers…" speak of the machinery's work and not the town's. Proposed in section 3, row C30.)

THE HOLDERS THAT RED with 0.1 and 0.2 (the build's list): `tests/components/doorsCuresSectionHelp.test.jsx` (lines
28, 29, 50, 53, 59 pin both sentences and the words "you or a dependency"). With 0.3: none found by the sentence;
`tests/components/createWorkflowRail.test.jsx` is read by the builder for the `cr-after` paragraph. With 0.4: none
found by the sentence.

The sentence N-80 point 1 showed the owner is withdrawn with 0.1 and 0.2, as N-90 point 3 (a) rules.

## 1. THE GENERATION RAIL (N-93 point 4 (c), the named row)

The rail: `src/components/PipelineRail.jsx`, inside the drawer opened from the Create page's output and from a
dossier (`dossier/SimulationDrawer.jsx`). Each opened step prints its first eight trace lines
(`stepTraces.slice(0, 8)`, line 131) and then "+ N more decisions in this step" (line 181).

THE FINDING (STAPLE BUILD 11, `U11-PROOF.md` on `lane/staple-build-2026-12-12`, over the 324 births whose staple
withholds a row): the stored trace is a log in order; in 201 births (88 of them golden) the draw's line stands among
the first eight and the staple's line that takes it back stands past them. The draw's line is the required row's
reason, written at `src/generators/steps/assembleInstitutions.js:546`:
`` `Every ${tier}-sized settlement has a ${name.toLowerCase()}.` `` It prints "Every thorp-sized settlement has a
access to external mill." (144), "... has a mill." (43), "... has a mills (2-5)." (14).

THE SLIP OF GRAMMAR, NAMED: the article is fixed as "a" before any name ("a access"), and the name is printed with
its range in brackets ("a mills (2-5)"), a tool's mark.

THE THREE CANDIDATES, MEASURED:

| candidate | the 201 births | what else it moves | the app's lines it cuts or adds | holders that red |
|---|---|---|---|---|
| (A) THE RAIL PRINTS NO LINE OF A STEP: a step shows its name and its one summary line; the trace blocks go | 0 print the draw's line alone | every trace line leaves the page (no other page prints them, per the staple's proof); the step list, the step's name, its summary and the spine card above stay | cut: "Because of …", "What this shaped:", "+ N more decisions in this step", the result word in brackets, and every generator's reason line on this page ("Toggled on by user config." and the rest) | `tests/components/generatorPresentationTranslation.test.jsx` (lines 95, 96 assert "Because of …" and "What this shaped: …" in the rail's text) |
| (B) THE RAIL PRINTS A STEP'S LINES WHOLE: the slice and the "+ N more" line go | 0 | an opened step grows: in the 201 births the staple's line stands past the eighth, so `assembleInstitutions` alone prints at least 11 lines there (`r2r-thorp-8`: the draw's line 3rd, the staple's line 11th); the length in the other births is not measured here | adds no new words; keeps every machinery line on the page ("Because of tier.thorp", "Toggled on by user config.") | none found by name; the builder reads `generatorPresentationTranslation` |
| (C) THE LINE REWORDED (the article fixed, the range dropped) | 201 still print the draw's line without the line that takes it back | the stored reason moves: the trace is in the golden records, so every golden that holds the line moves (the staple counted 103 golden moves in the trace's staple line alone) | the slip is cured; the take-back is not | the goldens: FOR THE OWNER'S SIGNING |

PROPOSED: (A). It is the only candidate that cures the take-back without a golden's move, and it removes the
machinery's own voice from a first screen (N-90 point 1 (c)): a cause written as "Because of tier.thorp" is a tool's
mark. The slip of grammar then prints nowhere; its cure (C) waits for the next re-recording of the goldens and rides
with it, the owner's to sign. The rail's own heading and subline are proposed in rows D1 and D2 below.

## 2. THE LANDING PAGE (selling's home)

Selling stays on this page (N-90 point 1 (b)). What goes here too: a sentence about a part of the screen, a forecast
of a wait, the machinery's own names. CHAIR, ruling L0: does "simulated" / "simulator" stay on the landing and the
pricing page as the description of what the product is (the words' rule book 2.2: "a page may say what the engine
does")? PROPOSED: YES for the one word "simulated" where it is the product's claim; NO for "the engine", "the seed",
"the simulator" as an actor, and "pipeline". The rows below follow that proposal.

| # | file, key | old | new | mark |
|---|---|---|---|---|
| L1 | `en.js:64` `hero.eyebrow` | A simulator for Dungeon Masters | Settlements for Dungeon Masters | SHORTER (L0) |
| L2 | `en.js:66` `hero.subtitle` | Every street, every power, every reason the place hasn't collapsed yet. Simulated in seconds, exported in a click. | Every street, every power, every reason the place hasn't collapsed yet. | SHORTER: the wait and the benefit talk go (rule book W9) |
| L3 | `en.js:79` `hero.v2.headline` | The town is simulated, so each piece explains the others. | STAYS (L0: the product's claim) | STAYS |
| L4 | `en.js:102` `hero.v2.sublineRerolls` | Rerolls left today: {rerolls} | STAYS (a state) | STAYS |
| L5 | `en.js:1715` `sampleDossier.footer` | see 0.4 | see 0.4 | SHORTER |
| L6 | `en.js:1787` `replay.subtitle` | One campaign, advanced four months. No account, the same read-outs the simulation produces. | One campaign, advanced four months. | SHORTER |
| L7 | `landing.js:102` `landing.brief.h2` | Read the Summary tab. That's your session prep. | The Summary is your session prep. | SHORTER: names no tab as a part of the screen |
| L8 | `landing.js:109` `landing.brief.body` | This is Cnocby: eighty-two people, a mountain village the road reaches. The Summary tab is your session prep. Systems, powers and history sit one tab deeper, for when the party starts digging. | This is Cnocby: eighty-two people, a mountain village the road reaches. Its systems, powers and history are there for when the party starts digging. | SHORTER: says L7 twice; the tab talk goes |
| L9 | `landing.js:125` `landing.brief.deterministic` | The same seed makes the same town every time. | The same choices make the same town every time. | SHORTER: the seed's name goes (L0) |
| L10 | `landing.js:145` `landing.voice.body` | Left is what the engine derived about Cnocby: the road it rolled, the timber it marked out, the blacksmith it seated. Right is the same three facts for the table. Everything it needs is already in the … | Three facts about Cnocby, as worked out and as told at the table. | SHORTER: "left", "right" and "the engine" go |
| L11 | `landing.js:152` `landing.voice.aiNote` | The Narrative Layer is powered by AI. Every AI feature here reads and proposes; only the deterministic engine writes canon. | The Narrative Layer uses AI. It proposes; it does not change the town. | SHORTER: the disclosure STAYS (rule book 2.3); "the deterministic engine" goes |
| L12 | `landing.js:153` `landing.voice.rawTag` | what the engine derived | As worked out | LABEL (the column's tag) |
| L13 | `landing.js:63` `landing.forge.body` | Everything after the size is worked out from the place: … | STAYS: no part of the screen is named; the census flags "right" falsely | STAYS |
| L14 | `landing.js:201` `landing.realm.body2` | Then advance time. In its first week Cnocby turned … | STAYS (selling's home; the Realm's own story; the flag is "simulation" in a later clause, read by the builder) | STAYS |
| L15 | `landing.js:288` `landing.closer.tiers.1.body` | Unlimited saves, unlimited exports, and gallery import. The living simulation: the Realm, wars that end themselves, and custom content. | STAYS (a tier's promise on selling's home) | STAYS |
| L16 | `en.js:651` `pricing.tiers.founder.features.1` | Founder badge on your dossiers | STAYS (a promise of what a purchase gives) | STAYS |
| L17 | `en.js:653` `pricing.tiers.founder.features.3` | Early access to new simulators | Early access to new features | SHORTER (L0); RULE C of the rule book may cut it whole: FOR THE OWNER |
| L18 | `en.js:1160` `errors.forgeUpdated` (`HomeHero.jsx`) | SettlementForge was updated while this page was open. Reload the page to forge with the new version. | SettlementForge has been updated. Reload to continue. | SHORTER (an error with its remedy) |
| L19 | `HomeHero.jsx:291` aria-label | Anonymous settlement generator / Welcome back. Instant generator | STAYS (screen readers' labels stay, N-90 point 1 (d)); listed because each names the machinery: "Make a settlement" proposed, the owner's to veto | STAYS (listed) |

## 3. THE PAGE THAT MAKES A SETTLEMENT (Create)

| # | file:line, key | old | new | mark |
|---|---|---|---|---|
| C1 | `en.js:153` `generate.subtitle` | Pick a size and a region. The rest is up to the simulator. | GONE: the size and region controls carry their own labels | GONE |
| C2 | `en.js:159` `generate.introSubtitleBasic` | Pick a character and set the foundations, then generate. The simulator fills in everything else. To shape institutions, services, and trade yourself, switch to Advanced. | GONE; GUIDE (the Guide's "Making a settlement" section holds Basic and Advanced) | GUIDE |
| C3 | `en.js:160` `generate.introSubtitleAdvanced` | Pick a character and the foundations. Open Fine-tune and the deep constraints to control institutions, services, and trade. Generate when ready. | GONE; GUIDE (the same section) | GUIDE |
| C4 | `generate/ModeSelector.jsx:24` `longDesc` (Basic) | Pick a character and set the foundations: size, culture, terrain. The simulator rolls priorities, institutions, services, and trade for you. The fastest way to a usable settlement; refine it afterward. | Character and foundations. The rest is rolled. (the short `desc` beside it already says this: the long one goes) | SHORTER |
| C5 | `generate/ModeSelector.jsx:25` `longDesc` (Advanced) | Everything in Basic, plus the Fine-tune sliders and hard constraints on institutions, services, and trade. Full control over the probability space, for when you have a specific settlement in mind. | Every dial: institutions, services, trade. (its `desc`) | SHORTER |
| C6 | `generate/WizardEmptyState.jsx:44` | For full control, pick a mode below. | GONE: the modes are the controls | GONE |
| C7 | `generate/WizardEmptyState.jsx:83` `subtitle` | Pick a mode. | GONE | GONE |
| C8 | `GenerateWizard.jsx:647`, `650` | Or start a new settlement / Pick a mode to forge another. | "Start a new settlement" stays as the heading's LABEL; "Pick a mode to forge another." GONE | LABEL + GONE |
| C9 | `GenerateWizard.jsx:669` `body` (leave dialog) | This draft isn't saved, and the same result won't come back. Your configuration is kept, so you can forge again. | This draft is not saved and will be lost. | SHORTER: the person must act; the reassurance goes |
| C10 | `generate/WizardCloseout.jsx:197` | The simulator decides everything. Steer it with the controls above. | GONE | GONE |
| C11 | `generate/WizardCloseout.jsx:217` | Forging from your chosen foundations below. | GONE | GONE |
| C12 | `generate/WizardOutputToolbar.jsx:100` title | Forge a new draft from the same configuration. The current draft is discarded. | The current draft is discarded. | SHORTER (a tooltip: the button's own label says the act) |
| C13 | `generate/WizardOutputToolbar.jsx:111` title | Start a fresh draft from the Create landing. Your current draft is cleared. | The current draft is cleared. | SHORTER |
| C14 | `generate/CharacterPresetCard.jsx:143` | Pick an archetype to shape the five priorities, choose Random to roll them for each settlement, or set Custom and tune the sliders yourself. | GONE; GUIDE (the same section) | GUIDE |
| C15 | `generate/CharacterPresetCard.jsx:144` | Pick an archetype to shape the settlement. The simulator rolls the finer priorities for you. | GONE | GONE |
| C16 | `generate/CharacterPresetCard.jsx:162` | Pick a settlement archetype to shape it in one tap | Archetype | LABEL (the archetype chooser) |
| C17 | `generate/CharacterPresetCard.jsx:167`, `186` chips | Roll all five priorities fresh for each settlement / Tune the sliders yourself from the current values | Random / Custom (the chips' own names stand; the lines go) | GONE |
| C18 | `generate/PrioritySliders.jsx:49` | Random rolls these five priorities fresh for each settlement. Drag a slider or pick an archetype to set them yourself. | GONE; GUIDE | GUIDE |
| C19 | `generate/FoundingWorlds.jsx:132` (also on the landing) | Fork one of these curated settlements into your own draft, all deterministic from their seed. | GONE: each card's "Fork" button is the action | GONE |
| C20 | `generate/LayeredConfigurationPanel.jsx:64`, `65`, `66` hints | Force or exclude specific institutions as hard constraints. / Guarantee or forbid a service. Force one in, and the simulator adds whatever institution it takes to provide it. / Control which goods leave and which arrive. This feeds supply chains and trade between settlements. | Force or forbid. / Force or forbid. A forced service brings the house that provides it. / Goods that leave and goods that arrive. | SHORTER |
| C21 | `generate/LayeredConfigurationPanel.jsx:287`, `298`, `300` | size, route, culture: the essentials / Institutions, services and trade / force or forbid specifics | STAYS (labels) | STAYS |
| C22 | `generate/LayeredConfigurationPanel.jsx:316`, `317` (phone) | Hard constraints are best set on desktop / Forcing or forbidding specific institutions, services, and trade goods needs the full constraint console, which has room to work on a larger screen. On your phone you can pick a character, set the foundations, and generate a draft … | Open on a wider screen to force or forbid. | SHORTER: a state with its remedy |
| C23 | `ConfigurationPanel.jsx:110`, `111` | Settlement conditions decide whether an eligible stress emerges. A settlement may have none; occasionally a second accompanies the primary. / {n} of {m} stress types selected. Each selected stress is applied to the settlement. | GONE / "{n} of {m} selected" | GONE + SHORTER |
| C24 | `ConfigurationPanel.jsx:193`, `224` | A random compatible subset is selected each time you forge. / In random pool. Eligible for this settlement. The pick is made when it is forged, based on route and terrain. | GONE / "In the random pool" | GONE + SHORTER |
| C25 | `ConfigurationPanel.jsx:210`, `234`, `236`, `238`, `239` (each resource chip's title) | Not compatible with current access. Click to force include anyway / Not included. Click to add (Allow state). / Included; availability is resolved for this settlement size. Click to guarantee Abundant. / Forced abundant. Full export potential. Click to force Depleted. / Forced depleted. Local use only, import dependency at town+. Click to remove. | Not compatible / Not included / Included / Abundant / Depleted (the state alone; "Click to …" goes: the chip's cycle is the control) | SHORTER (five states) |
| C26 | `ConfigurationPanel.jsx:251`, `255` | Compatible resources are selected automatically. Some may begin depleted, with that pressure rising as settlement size grows. Toggle Random OFF to control them individually. / Click each resource to cycle: | GONE; GUIDE (the Fine-tune section) | GUIDE |
| C27 | `ConfigurationPanel.jsx:305` placeholder | Leave blank for a random name | Random name | SHORTER (a placeholder) |
| C28 | `ConfigurationPanel.jsx:373`, `376`, `377`, `443`, `512`, `519` | The generator will test local food, hinterland production, reserves, seasonal access, and patronage first. / Without magic, any remaining support gap is preserved and labeled as an intentional tension. / Functional high magic is available only as a last-resort substitution for a remaining gap. / Allow the generator to introduce / This realm was built without magic, so that is the starting answer here. Change it if this one place is the exception. / This explicit isolated premise will be preserved. If local food, reserves, seasonal access, and patronage are insufficient, the dossier will label the support gap as by design. | GONE / GONE / GONE / "Allow" (the toggle's LABEL) / GONE / GONE; the Guide's Fine-tune section holds isolation and magic once | GONE + LABEL + GUIDE |
| C29 | `ConfigurationPanel.jsx:404`, `428`, `495` | Sets names and a local design grammar for built form, civic life, foodways, exchange, worship, and defense, with modest institution likelihoods. / Grounded is the default. Grim explicitly permits generated slavery, trafficking, and torture themes. / Heartland is quiet. Frontier sees raids and patrols. Embattled means active war or monster pressure. | GONE / "Grim permits slavery, trafficking and torture." STAYS as a CONSENT (a promise: what the choice lets in) / GONE; GUIDE | GONE + STAYS + GUIDE |
| C30 | `en.js:1575` to `1591` `pipelineSteps` (the state while it runs) | resolving constraints… / collapsing duplicates… / walking outliers… / cascading tensions… / mirroring the neighbours… (and ten more) | the states kept, in the town's words: "reading the land…", "seating the houses…", "naming the powers…", "casting the people…", "assembling the dossier…"; the five that name the machinery's work go from the list | SHORTER (CHAIR: the list's length is the builder's; a state stays) |
| C31 | `en.js:1152` `errors.generateFail` | The simulator hit a snag. We're looking at it. Try again in a moment. | That settlement could not be made. Try again. | SHORTER: error with its remedy; "we", the machinery and the wait go |
| C32 | `ServicesTogglePanel.jsx:209` `body` | Larger settlements sustain more trades. Raise the size, or widen the filters above, and the services return to the roster. | Raise the size to see more services. | SHORTER: a state's remedy |
| C33 | `generate/SaveToLibraryButton.jsx:129` title | We'll save your dossier as soon as you're in. | Saves once you sign in. | SHORTER: "we" goes |
| C34 | `en.js:1338` `save.signupButton` | Save this {tierNoun}. Free account → | Save with a free account | SHORTER: the arrow (rule book A8) goes |
| C35 | `generate/nextSteps.js:23` to `99` (the "what next" list after a forge) | Save it to your library / Keep it for campaigns, inline editing, and export. / Save it. Free up a slot or upgrade / You've reached your library's save cap. / Save it. Create a free account / A free account keeps your settlements and reaches every size up to metropolis. / A print-ready dossier for the table. / Rename or tweak fields inline, then re-roll anything that misses. / Place it on your world map / Drag it from your library onto the map to link trade and neighbours. / Save it first, then drag it from your library to link trade and neighbours. / Same settings for a new draft, or switch modes to start over. | CHAIR: the list is instruction outside its home (N-90 point 1 (b)). PROPOSED: the list GOES whole, each act already a button on the toolbar; "Your library is full." STAYS where the save button refuses (a state where a person must act); "Free account" stays as the save button's label for a visitor; the map rows sit behind the closed Realm | CHAIR |
| C36 | `en.js:194` `generate.regenerate.confirm` | Reforge the settlement? All unsaved placements will be lost. | STAYS (a person must act) | STAYS |
| C37 | `en.js:170` to `175` `generate.sizeHint.*` | A few households at a crossroads. Barely a dot on the map. / A handful of families. One inn, if you're lucky. / A market square, a temple, a militia of farmers. / A real economy. Guilds. A jail. / Politics. Districts. Things that go wrong at scale. / The seat of something larger than itself. | CHAIR: each is ornament beside a size's label, the app's voice and not the town's. PROPOSED: GONE (the size's name and its population range stand) | CHAIR |
| C38 | `generate/characterPresets.js:16` to `30` `desc` (fifteen) | Trade hub; guild security / Small post on edge of civilisation / … / The guild IS the government | STAYS as labels (each names the archetype's character in a fragment); "IS" in capitals → "is" | STAYS, one SHORTER |
| C39 | `generate/ExportDraftButton.jsx:97` title | Export this draft as a PDF without saving it | PDF without saving | SHORTER |
| C40 | `generate/ResetConstraintsButton.jsx:36` | nothing forced or forbidden yet | Nothing forced or forbidden | SHORTER (a state) |
| C41 | `en.js:192`, `193` | Minimal config. Set the foundations and go. / Full configuration, step by step | Read by `GenerateWizard.jsx`? The builder checks; if printed: "Foundations only" / "Every setting" | SHORTER |
| C42 | `en.js:1351` `detail.canonizeHint`; `en.js:1434` `lifecycle.hints.canon` | Marks this town as part of your campaign world. Future changes become events on a timeline. / Part of your campaign world. | GONE (behind the Realm's door: the builder checks) / STAYS (a state) | GONE + STAYS |

The Create page's rows the census reads and this table passes as LABEL, ACTION or STATE by rule (226 labels, 29
actions, 34 states) are not listed one by one: a builder reads `census.tsv` with `surface == CREATE`.

## 4. THE SIGN-IN AND ITS PAGES

| # | key or file:line | old | new | mark |
|---|---|---|---|---|
| S1 | `en.js:211` `auth.title` | Sign in to keep your work | Sign in | LABEL (the dialog's head) |
| S2 | `en.js:218` `auth.signinSubtitle` | Sign in to save your work and forge every settlement size. | GONE | GONE |
| S3 | `en.js:219` `auth.signupSubtitle` | Create a free {tier} account to save your work and reach every settlement size. | A free {tier} account saves your work and opens every size. | SHORTER: a PROMISE of what the account gives |
| S4 | `en.js:220` `auth.resetPageSubtitle` | We will email you a reset link to set a new password. | A reset link is sent to your email. | SHORTER: "we" goes |
| S5 | `en.js:223` `auth.discord.placeholder` | Coming soon. We're finishing the OAuth review. | CHAIR: a control that does not work yet is shown with a forecast. PROPOSED: the Discord button is not shown until it works; if it stays: "Not available yet." | CHAIR |
| S6 | `en.js:238` `auth.email.sent` | Check your inbox. The link signs you in. | Sign-in link sent. Open it from your email. | SHORTER: a person must act |
| S7 | `en.js:259`, `260` `auth.reset.prose`, `.sent` | Enter your email address and we will send a link to reset your password. / Check your email for a password reset link. | GONE (the field's label "Email" and the button "Send reset link" carry it) / "Reset link sent." | GONE + SHORTER |
| S8 | `en.js:268` `auth.recovery.lookupProse` | Enter your email address. If it has an account with a security question set, we will ask you that question to confirm it is you. | GONE (the field's label carries it) | GONE |
| S9 | `en.js:272` `auth.recovery.questionProse` | Answer your security question to confirm this account is yours. | GONE (the question is its own label) | GONE |
| S10 | `en.js:275` `auth.recovery.sent` | That matched. Check your email for a link to set a new password. | Reset link sent to your email. | SHORTER |
| S11 | `en.js:277` `auth.recovery.tooMany`; `en.js:385` `auth.error.rateLimit` | Too many attempts. Wait a few minutes, then try again. / Too many attempts. Try again in a minute. | STAYS (an error where a person must wait before acting); ONE WORD FOR ONE THING: one sentence for both: "Too many attempts. Try again later." | SHORTER |
| S12 | `en.js:278` `auth.recovery.unavailable` | Account recovery is unavailable right now. Please try again shortly. | Account recovery is unavailable. Try again later. | SHORTER |
| S13 | `en.js:279` `auth.recovery.startOver` | Start over with a different email | Use a different email | ACTION (shorter) |
| S14 | `en.js:286` `auth.setNew.prose` | Choose a new password for your account. You are signed in through your reset link. | GONE (the field "New password" carries it) | GONE |
| S15 | `en.js:287` `auth.setNew.requestProse` | This page completes a password reset. Open it from the link in your reset email, or request a new link below. | This reset link is missing or expired. (with the existing "Request a new link" button) | SHORTER: an error with its remedy |
| S16 | `en.js:291`, `309` `setNew.success`, `verify.confirmed` | Your password is set. Taking you to your settlements… / Your email is confirmed. Taking you to your settlements… | Password set. / Email confirmed. (the move itself is the state) | SHORTER |
| S17 | `en.js:298` `auth.magic.sent` | Check {email} for a sign-in link. The link works for 1 hour. | Sign-in link sent to {email}. It works for one hour. | SHORTER: the hour STAYS (a person must act within it) |
| S18 | `en.js:306` `auth.verify.sent`; `AuthPanel.jsx:231`, `232` | We sent a confirmation link to {email}. Check your inbox and click the link to activate your account. | Confirmation link sent to {email}. | SHORTER |
| S19 | `en.js:316`, `317` `auth.verify.polling`, `.pollingTimedOut` | Keep this window open. The moment you confirm your email, here or on any device, we will sign you in automatically. / We are still waiting on your confirmation. Once you have clicked the link, you can sign in directly. | Waiting for confirmation. / Not confirmed yet. Sign in once you have opened the link. | SHORTER: a state; then a state with its remedy |
| S20 | `en.js:325` `auth.security.prose` | Pick two questions and answer them. When you recover your account, you are asked one of them, chosen at random. | One of these is asked if you lose your password. | SHORTER: a promise of use |
| S21 | `en.js:328`, `329` | Answer to the first question / Answer to the second question | First answer / Second answer | LABEL |
| S22 | `en.js:367`, `371` `auth.confirm.confirmed`, `.closeNote` | Your email is confirmed. You can close this tab. Your original window is signing you in. / If this tab does not close, you can close it yourself. | Email confirmed. You can close this tab. / GONE | SHORTER + GONE |
| S23 | `en.js:380` `auth.rememberMe` | Remember me on this device | STAYS (a consent's label) | STAYS |
| S24 | `en.js:381` `auth.localMode`; `AuthPanel.jsx:131` | Running in local mode. No backend configured. / OAuth ({p}) is mocked in local mode. No real sign-in occurred. | STAYS: a developer's build only (no hosted build prints it); counted DEV | STAYS (DEV) |
| S25 | `en.js:387` to `402` `auth.error.*` (16 errors) | e.g. We could not sign you in. Please try again. / Something went wrong. Try again. | Each "We could not X. Please try again." becomes "X failed. Try again." ("Sign-in failed. Try again."); the rest STAY (an error with its remedy, no "we"): 6 rows SHORTER, 10 STAY | SHORTER / STAYS |
| S26 | `en.js:1729` to `1736` `authBlurb.*` | (four rows) | NO READER FOUND by the census: dead copy, GONE | GONE |
| S27 | `en.js:217` `auth.subtitle` | Saves and every settlement size. | The builder checks its reader; if printed, STAYS (a promise) | STAYS |

## 5. THE FIRST RUN

| # | key or file | old | new | mark |
|---|---|---|---|---|
| F1 | `en.js:835` to `864` `onboarding.coach.step*`, `onboarding.firstRun.*`, `onboarding.checklist.*` (19 rows: e.g. "The rail on the right shows the steps the engine took. Tap any to see what it decided.", "Hit the Generate button below.", "You're all set") | NO `t()` reader found outside the copy file (read by hand: `PostGenCoach.jsx` reads only `onboarding.coach.dismiss`); the census's "by namespace" is that one key | GONE (dead copy) | GONE |
| F2 | `en.js:842` `onboarding.coach.dismiss` | I've got it from here | Close | ACTION |
| F3 | `en.js:877` `guidance.postGenCoach.read` (read by `domain/display/guidanceRegistry.js:178`) | Every tab is a different angle on the same place. Start with Overview. | CHAIR: the post-forge coach is instruction outside its home and speaks of tabs. PROPOSED: the coach card GOES; its matter is the Guide's "Reading a dossier" section | CHAIR / GUIDE |
| F4 | `en.js:878` `guidance.postGenCoach.simulated` | The rail shows the steps the engine took. Open any to see what it decided. | GONE (with F3) | GONE |
| F5 | `en.js:879` `guidance.postGenCoach.save` | Sign in and your work survives the tab close. Your first three saves are free. | "Your first three saves are free." STAYS as a PROMISE where the save button is; the rest GONE | SHORTER |
| F6 | `en.js:882` `guidance.wizardNextSteps` | A short, state-aware list of what to do with a fresh settlement. | GONE (a developer's description printed as help) | GONE |
| F7 | `en.js:887` `guidance.welcomeBack` | Pick up your last settlement, or forge a follow-up. | GONE: the card's two buttons carry it | GONE |
| F8 | `en.js:956` to `965` `guidance.notes.dossier.*` (six notes: e.g. "You are reading the engine's own reasoning here, not a tale told at you; every line was decided before you arrived.") | read by `guidance/SurveyorNote.jsx`, mounted only by `settlements/SampleDashboard.jsx`: the builder confirms whether the dossier ones print at all | GONE wherever printed: each speaks of the page, names the engine, or reassures | GONE |

## 6. A DOSSIER'S PAGE

N-90 point 1 (e): the app's own words on a dossier's page are the names of its tabs and sections, and the pills.

- THE TABS' AND SECTIONS' NAMES (`OutputContainer.jsx:104` to `140`, the groups and the tabs; the section heads in
  `src/components/new/tabs/`): LABELS, they STAY. ONE WORD FOR ONE THING is unit 7's.
- THE PILLS (`src/copy/sectionHelp.js`, nine), held to the owner's word of 2026-11-02 and to N-90:

| pill | old | red? | new |
|---|---|---|---|
| systemsHealth | Safety, viability and defense, read side by side. As judged at the first survey. | RED: "read side by side" speaks of the page's layout | Safety, viability and defense. As judged at the first survey. (the second sentence is the G5 vintage law's and is pinned byte for byte with the PDF's caption: `tests/components/g5FirstSurveyPdfTwins.test.js`; with the Realm open it adds "Food Security is re-judged as your campaign goes on.", behind the closed door) |
| tensions | Who is at odds with whom, and how badly. | no | STAYS |
| foundations | What is holding up and what is under strain. | no | STAYS |
| institutions | see 0.1, 0.2 | RED: "The badge" | see 0.1, 0.2 |
| services | What can be bought or hired here, and what is short. | no ("here" is the place) | STAYS |
| supplyChains | What is made here and what it depends on. | no | STAYS |
| rulers | Who holds power and how firmly. | no | STAYS |
| relationships | The settlement's ties, inside and with its neighbours. | no | STAYS |
| npcs | The people worth knowing and what each one holds. | no | STAYS |

- EVERY WORD OF THE APP'S THAT STANDS IN A TOWN'S CONTENT. The census reads 2,374 rows on the dossier's surface: 1,280
  labels, 216 actions, 104 states, 102 errors, 19 promises, 105 screen readers' labels, 81 MACHINERY and 459 UNSURE by
  rule. The 81 MACHINERY rows, read by hand:

| # | file:line | old | new | mark |
|---|---|---|---|---|
| D1 | `en.js:199` `pipeline.title`; `SimulationDrawer.jsx:84`, `141`; aria-label `PipelineRail.jsx`, `SimulationDrawer.jsx:111` | How this was simulated | How it was made | LABEL (the drawer's head) |
| D2 | `en.js:200` `pipeline.subtitle`; `SimulationDrawer.jsx:147` | Every stage leaves a record. Open one to see what it decided and why. / The same choices and seed rebuild the same settlement. Open a stage to see what it decided and why. | GONE / "The same choices rebuild the same settlement." (a PROMISE, kept once) | GONE + SHORTER |
| D3 | `SimulationDrawer.jsx:78` title | See the stages and decisions that built this settlement | How it was made | LABEL (the drawer's button) |
| D4 | `en.js:201`, `202` `pipeline.cogLabel`, `.quillLabel` | Procedural step / Narrative refinement | Worked out / Written with AI | LABEL (the legend; the AI disclosure STAYS) |
| D5 | `OutputContainer.jsx:881`; `SimulationDrawer.jsx:167` | Opening the simulation record… / Loading simulation record… | Opening… | STATE |
| D6 | `OutputContainer.jsx:1059` `regenerateBody` | This discards the current narrative prose and generates a new one{·}. The raw simulation is unchanged. | This replaces the current narrative. | SHORTER: a person must act; the reassurance goes |
| D7 | `SettlementDetail.jsx:502`, `503`, `511` tooltips | This save has a narrative refinement or daily-life prose layer atop the simulated facts. / This save has no narrative layer. The raw simulator output is shown. / Clear the narrative refinement and daily-life prose on this save, returning it to the raw simulator output. Chronicle history is preserved. | Narrative added / No narrative / Removes the narrative. | SHORTER (two states, one act) |
| D8 | `dossier/DossierNarrativeButtons.jsx:58`, `105`, `116`; `en.js:1112`, `1113` | Narrative Refinement Layer. Turns the simulator output into prose that feels specific to this settlement. Uses credits. / View Raw Simulation / Regenerate the Narrative Layer from the simulator output. Spends {n} credits. / Continue with raw simulation / No credits spent. The dossier shows the raw simulation until you regenerate later. | Narrative Layer. Uses credits. / View without narrative / Regenerate the narrative: {n} credits. / Continue without narrative / No credits spent. | SHORTER: the price STAYS as a PROMISE |
| D9 | `dossier/DossierActionBand.jsx:71` | Turns the simulated dossier into prose your players will hear at the table. | GONE (selling outside its home) | GONE |
| D10 | `dossier/DossierAiConfirms.jsx:20` | The simulator could not be reached. Check your connection and try again. | Could not connect. Check your connection and try again. | SHORTER |
| D11 | `dossier/WelcomeCreditCard.jsx:158`, `164` | Welcome credit · on us / Try the Narrative Layer once. | One free credit / GONE | LABEL + GONE: "us" and the instruction go; the gift STAYS as a promise |
| D12 | `AiAnalystPanel.jsx:129`; `new/tabs/InstitutionsTab.jsx:250`; `en.js:797` | ◇ the engine does not record this / As the engine has it / PROPOSED: the engine writes canon | Not recorded / As recorded / PROPOSED (the machinery's name goes from each) | SHORTER |
| D13 | `InstitutionalGrid.jsx:98`, `238`, `239`, `352` | These institutions are excluded by default. Click to force-include. Contradictions will appear in the Viability tab. / Out-of-tier ({tier} tier). Click to force include / Cross-tier forced. Click to remove / A house you require is placed as asked, unless the world's rules refuse it. … | Excluded at this size. / Out of tier / Forced across tiers / GONE (GUIDE: Fine-tune) | SHORTER + GUIDE |
| D14 | `TableView.jsx:200` | Tap outside or press Esc to close | GONE (the close button is the control) | GONE |
| D15 | `new/tabs/NotesTab.jsx:156` | Type freely. Save this settlement to keep your notes with it. | Notes are kept when the settlement is saved. | SHORTER: a promise of what is kept |
| D16 | `new/tabs/ViabilityTab.jsx:305` title | Generator checks (staff) ({n}) | STAYS for staff only (ADMIN); the builder confirms it never prints to a person who is not staff | STAYS (staff) |
| D17 | `new/tabs/WarTab.jsx:174`; `session/SessionMode.jsx:157`; `pdf/sections/FaithWar.jsx:228` | Roughly {n} from marching. | STAYS: the town's own content (a march's distance), not a forecast of the app's | STAYS (town) |
| D18 | `settlementDetail/SettlementDetailActions.jsx:51`; `settlement/NextActionRail.jsx:233` | Manual editing is a Cartographer feature. Click to upgrade. | Cartographer | LABEL on the locked control; selling goes to the pricing page |
| D19 | `settlementDetail/SettlementDetailActions.jsx:75` title | Choose Draft Brief / Canon Dossier / Timeline Packet. | Export | LABEL |
| D20 | `settlementDetail/SettlementDetailEditNames.jsx:63`, `167` | Names of people and powers are locked once this settlement is canonized. Reset it to draft (Phase badge above) if you need to rename them. / Renaming updates this settlement's JSON export and any linked neighbour references. Press Enter or click Save to confirm. Escape to cancel. | Names are locked in canon. Return it to draft to rename. / GONE | SHORTER (a state with its remedy) + GONE |
| D21 | `settlementDetail/SettlementDetailNetworkEffectsPanel.jsx:31` | These figures inform your reading. The simulation does not apply them. | For reading only. | SHORTER |
| D22 | `dossier/SettlementWorkbench.jsx:432` | A character's secret can be hand-written on their card. Goal, personality, and role stay engine-managed for now. The NPC controls rewrite them, which would silently ove… | Only the secret can be edited here. | SHORTER |
| D23 | `dossier/CascadePreviewPanel.jsx:227` | Partial projection. Known queued changes are shown, but some consequences are not simulated. | Partial preview. | SHORTER |
| D24 | `InterviewPanel.jsx:285` placeholder | Ask something safe to share with the party… | Ask a question… | SHORTER |
| D25 | `UndoHistoryPanel.jsx:243`; `settlement/Timeline.jsx:93`; `settlement/VersionDiffView.jsx:198`; `settlement/VersionsTab.jsx:216`, `415`; `settlement/PendingIntentions.jsx:118`; `settlement/SystemStateBar.jsx:117`; `settlement/SuccessorPrompt.jsx:97` | Return the realm to any point below. … / Apply an in-world event to start the campaign timeline. Founding history lives in the History tab. / One of these entries carries no stored settlement, … / · {n} deterministic repair{s} recorded / Pick a second snapshot to compare. / Left as-is, the tick will refuse it visibly. / {name}: {state}. Click for details. / A new figure rises to fill the vacuum left by {name}. | Each: GONE where it is instruction or speaks of the page ("below", "tab", "Click for details"); "No stored settlement to compare." STAYS as a state; "{n} repairs" as a label; the successor line STAYS (the town's voice). Most stand behind the Realm's closed door: the builder reads the gate | GONE / SHORTER / STAYS |
| D26 | `settlement/EventComposer.jsx:613`; `eventComposer/*` (14 rows); `settlement/ExportSheet.jsx:183`; `surveyor/*` (8 rows); `tableLedger/TableLedgerPanel.jsx:58`, `152`, `226`; `copy/deityAuthoring.js:42`, `43`, `105`, `106`; `en.js:1672`, `1889`, `1900`, `2010` | e.g. Flavor only. No engine effect / Exports the raw simulation. Your AI narrative stays out of this file. / Asked for, but the engine cannot express it / Latent pantheon in every seed / Every settlement is generated with gods already latent in its seed, identical for every account. Tier never touches generation. | THE EVENTS, THE SURVEYOR, THE LEDGER AND THE GODS' AUTHORING stand mostly behind the closed doors (Realm, custom content): listed for the second proposal (unit 5), each a MACHINERY row by name in `census.tsv`; one rule for them all: "No engine effect" becomes "Flavor only"; "the engine" and "the seed" go | NOT REACHED BY HAND HERE (unit 5) |

- THE 459 UNSURE ROWS on the dossier's surface: NOT REACHED BY HAND IN THIS PUSH. By file the largest:
  `src/copy/en.js` 67, `new/tabs/EconomicsTab.jsx` 32, `copy/deityAuthoring.js` 31, `new/tabs/WarTab.jsx` 20,
  `new/dailyLifeLogic.js` 19, `tableLedger/TableLedgerPanel.jsx` 17, `eventComposer/EventComposerSecondaryFields.jsx`
  17, `settlementDetail/CharterRoadCard.jsx` 16, `settlement/faithPanelModel.js` 16, `SettlementDetail.jsx` 16. Many
  are the town's own voice composed in a screen file (a tab's sentence about the place); those are unit 6's to
  measure, not this proposal's to rewrite. A successor reads each and marks it APP or TOWN, then proposes the APP
  ones in this form.

## 7. WHAT MUST STAY (each with its reason)

- A sentence where a person must act or must wait before acting: C9, C36, S11, S15, S17 (the hour), S19.
- A promise: the price lines (D8, D11), the AI disclosure (L11, D4), the consent of Grim (C29), what an account gives
  (S3, F5), what is kept (D15), "the same choices rebuild the same settlement" (D2).
- The state while a thing runs (the button's "Forging…", the step list C30, "Opening…" D5).
- The screen readers' labels (L19 listed, kept).
- The town's own voice (D17, D25's successor line).

## 8. THE COUNTS OF THIS PROPOSAL

| screen | rows read by hand | GONE | SHORTER | LABEL | GUIDE | STAYS | CHAIR | not reached |
|---|---|---|---|---|---|---|---|---|
| the two sentences and the wait (0) | 4 | 1 | 3 | 0 | 0 | 0 | 0 | 0 |
| the rail (1) | 1 row, 3 candidates | (A) proposed | | | | | 1 | 0 |
| landing (2) | 19 | 0 | 11 | 1 | 0 | 7 | 1 (L0) | 0 |
| Create (3) | 42 rows (about 95 lines) | 17 | 16 | 3 | 7 | 6 | 3 (C30, C35, C37) | 0 |
| sign-in (4) | 27 rows (44 lines) | 6 | 17 | 2 | 0 | 5 | 1 (S5) | 0 |
| first run (5) | 8 rows (31 lines) | 5 | 1 | 1 | 1 | 0 | 1 (F3) | 0 |
| dossier: pills (6) | 9 | 0 | 2 | 0 | 0 | 7 | 0 | 0 |
| dossier: MACHINERY (6) | 81 lines in 26 rows | 6 | 15 | 6 | 1 | 3 | 0 | D26 (about 30 lines, to unit 5) |
| dossier: UNSURE (6) | 0 | | | | | | | 459 |

A row may hold several lines; a mark counts the row once by its main mark.

## 9. THE HOLDERS THE BUILD WILL RED (by name, from a search of the tests for each old sentence; the builder runs each)

- `tests/components/doorsCuresSectionHelp.test.jsx` (0.1, 0.2).
- `tests/copy/sectionHelp.test.js` (the pills' own rules; no sentence pinned, the entries' set read).
- `tests/components/g5FirstSurveyPdfTwins.test.js`, `tests/copy/doorsCuresSystemsHealthVintage.test.js` (the
  systems pill's second sentence; the proposal keeps it, so neither reds).
- `tests/components/generatorPresentationTranslation.test.jsx` (the rail, candidate A).
- The builder searches `tests/` for each other old sentence before the build; this proposal names only what a search
  of the first sentences of section 0, 1 and 6 found.
