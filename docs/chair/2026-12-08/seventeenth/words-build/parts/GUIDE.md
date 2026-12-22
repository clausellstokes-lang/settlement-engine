# WORDS-BUILD B, the Guide: every row, old beside new

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Built on `wb/guide` from the base e5ce0621e7 (the fourth join), in three commits: RULED-1, RULED-2, RULED-3. No
RULED-4 commit: its one Guide row is not built and its other is standing (section 4). Paths: `H` is
`src/components/HowToUse.jsx`, `V` is `src/components/howto/HandbookVoiced.jsx`, `LW` is
`src/components/howto/LivingWorldTab.jsx`, `FAQ` is `src/components/account/AccountFAQ.jsx`, `en` is
`src/copy/en.js`, `AM` is `src/lib/aboutMapping.js`. Lines are the tip's. Every changed line is the owner's to veto
by its row.

THE DOORS, as this seat read them. A line that carries a door's mark keeps its mark: its words may change, the mark
stays where it was (N3, RF23 to RF27, LW1, VL11). A row whose change would REMOVE a mark is not built (P3, P3m). A
withheld line (shown only with the door open) is behind a closed door and not built (VL12, SY9: both kept anyway).
The Guide's door table (`tests/helpers/doorSites/guide.js`) is unchanged; the doors' tests that find a site by its
words were moved with the words (`doorsGuideHowToUse`: the two headings; `doorsGuideLivingWorld`: the rung's body
read with the ladder's printed figures).

## 1. RULED-1 (commit 1): 5 rows built

| Row | File:line | Old | New | Status | Pins moved |
|---|---|---|---|---|---|
| B5 (FQ13) | en `accountFaq.aiOrSim.a` | ... is a deterministic simulator, not an LLM. Optional ... | ... is a deterministic simulator. Optional ... | BUILT. Prints on the Guide and on Account (the row names the Guide) | none quoted it |
| B7 (V4a) | V:56-60 | ... waits under a single button. The town itself is simulated, never written; but when you want table-ready prose, ... | ... When you want table-ready prose, ... (then RULED-2 V4b) | BUILT | none |
| B8 (V2b) | V:47-48 | ... from rolling dice, prompting for prose, or choosing from a list. | ... from rolling dice or choosing from a list. | BUILT | none |
| B9 (F8a) | H:230 | The settlement itself is simulated, not AI-generated. But you can optionally refine ... | You can optionally refine ... | BUILT | none |
| B10 (F6b) | H:220-221 | ... from rolling tables, natural language prompting, or selecting from a list. | ... from rolling tables or selecting from a list. | BUILT | none |

## 2. RULED-2 (commit 2): PAGE-guide.md, 61 rows: built 33, kept 12, standing 5, not built 9, another commit's 2

| Row | File:line | Old | New | Status | Pins moved |
|---|---|---|---|---|---|
| G1 | `src/lib/routes.js` (tab title) | Practical Guide | Guide | NOT THIS COMMIT: WORDS-BUILD B's titles commit | |
| G2 | `src/lib/seo.js` (description) | The Keeper’s Handbook: how to drive ... | How to use SettlementForge, from a first town ... | NOT THIS COMMIT: WORDS-BUILD B's descriptions | |
| G3 | V:21-25 `VOICED_HEADER.eyebrow` | The keeper’s craft | (cut) | BUILT | handbookVoice: the cut asserted absent |
| G4 | V:23 | The Keeper’s Handbook | Guide | BUILT | |
| G5 | V:24 | How to keep a world, day to day: the plain working of the engine. Any rule or catalog is set down in the Compendium. | The Keeper’s Handbook: keeping a world, day to day. Every rule and catalog is in the Compendium. | BUILT | |
| N0 | H:133-151 | (five boxes) | In this guide (a list) | NOT BUILT: a list in place of the boxes is a layout change (the reading pages' wave) | |
| N1 | AM:80, H:545 | Quick Start | Quick start | BUILT (anchor `quick-start` kept) | |
| N2 | AM:82, H:546 | Power User | Power user | BUILT | |
| N3 | AM:84, H:547 | The Living World | The living world | BUILT; its Realm mark stays under it | howToUseLivingWorld:56; doorsGuideHowToUse:76 |
| N4, N5, N7 | | Reference; Frequently asked questions; Sections of this guide | the same | KEPT | |
| N6 | H:105-111 `SECTION_BLURBS` | the five lines under the boxes | (cut) | NOT BUILT: rides N0 (the roadmap replaces the boxes with the list); the blurbs' totality pin (aboutSplit) binds them to the boxes | |
| Q1 | H:248 | First settlement in 60 seconds | Your first settlement | BUILT | handbookVoice STEPS; howToInversion STEPS_ANCHOR |
| Q2 | H:249 | ... on the Create tab - Basic Generate ... | ... on the Create tab: Basic Generate ... | BUILT | |
| Q3, Q4 | H:250-251 | | the same | KEPT | |
| Q5 | H:254 | Looking for a specific service? If you need Remove Curse, Healing, or any institutional service, search for it in the Compendium → Institutions tab, find the institution that provides it, then use Advanced Generate to force that institution in the Institutions step. | To get a specific service such as Remove Curse or Healing, find the institution that provides it in the Compendium's Institutions tab, then force that institution in Advanced Generate's Institutions step. | BUILT. "Institutions" is the step's printed label (`src/components/generate/LayeredConfigurationPanel.jsx:61`) | |
| Q6 | H:256 | ... Read the Overview tab first. It gives you the town at a glance, ready for the table. | ... Read the Overview tab first. | BUILT | |
| Q7 | H:257 | Browse NPCs and Power tabs ... The Power tab shows public legitimacy, ... power structure. Daily Life ... | Browse the NPCs and Power tabs to build your session picture. Daily Life is for mid-session quick reference. | BUILT | |
| Q8 | H:258 | ... on a free account, $2.99 keeps ... | the same words, the price printed from the config (`SINGLE_DOSSIER_PRICE`, `src/config/tierFacts.js:254`) | BUILT (the chair's: printed from the config) | |
| Q9, Q10 | | | the same | KEPT | |
| V0 | V:36 | A generator that keeps a world. And stays inside your bounds. | A generator that keeps a world inside your bounds. | BUILT | |
| V1 | V:38-41 | Most generators roll on a table. This one keeps a world. Every institution, ... is derived, not drawn from a hat, but settled by ... towns. Nothing here is decoration. | The town is simulated, so each piece explains the others. Every institution, ... is settled by the same mechanical pressures that governed real towns. | BUILT (in step with RULED-1 C1; C1 itself is WORDS-BUILD A's on Create, and no pin is shared: Create's line is "This one simulates.", the Guide's anchor was "This one keeps a world.") | `VOICED_ANCHOR` re-pointed to "Every institution, every guarded secret" (the voiced essay's own; the opening line is now shared with the plain form); handbookVoice:155-205 read it |
| V2a | V:43-47 | ... You do not describe the town you want; you set the bounds ... : each is a wall. The settlement that emerges is the only one that can stand inside ... | Constraint is the whole method. You set the bounds of the town that can exist: a slider, a stress, a forced institution, the terrain at its gates, the temper of its neighbours. The settlement that emerges stands inside all of them at once. | BUILT | |
| V2b | | (B8) | | STANDING (commit 1) | |
| V3 | V:51-53 | Coherence is the reward for constraint. ... will grow a bought guard, a starved wall, ... secrets bend to exactly that pressure, ... not invented apart from the others. | Coherence follows from constraint. A hungry frontier town told to fear its criminals will have a bought guard, a weak wall, a black market, and people whose secrets answer that pressure, because every one of those answers is drawn from the same set of bounds. | BUILT | handbookVoice VOICED_ONLY and PLAIN_ONLY re-anchored on each essay's example town (the two now share "Coherence follows from constraint") |
| V4a | | (B7) | | STANDING (commit 1) | |
| V4b | V:56-57 | The Narrative Refinement Layer waits under a single button. | The Narrative Refinement Layer is powered by AI, and it waits under a single button. | BUILT | |
| V4c | V:60 | It dresses the truth; it never replaces it. | (cut) | BUILT | |
| V5 | V:62-65 | ... an outside assistant keeps its story straight across a dozen questions. ... | ... an outside assistant has the same facts each time you ask. ... | BUILT | |
| P1h | H:282 | Sliders, Stress & Institution Control | Sliders, stresses and institutions | BUILT | |
| P1p | H:284-287 | High Religion + low Magic ...; High Criminal + low Military ... | High Religion with low Magic ...; High Criminal with low Military ... | BUILT | handbookClaimsParity:82, :85 (the claim's words, the same mechanism asserted) |
| P1s1 | H:289 | Open Institution Configuration to force or exclude ... | In Advanced Generate's Institutions step, force or exclude ... | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: row temple dd715763e20197ae | |
| P1s2 | H:290 | Apply Stress Conditions (Famine, Plague, Siege, Political Fracture, etc.) to shift the entire output. Stresses are not cosmetic. They modify ... | Apply stresses such as Famine, Plague, Siege or Political Fracture. Each changes institution probabilities, NPC goals, power tensions, and safety profiles. | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: the line would add fresh famine and plague hits | |
| P1s3 | H:291 | Famine + Political Fracture means food distribution is contested by powers, not just scarce. | Famine with Political Fracture means food distribution contested by powers. | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: row famine f1c4b2989338f185 | |
| P1t | H:292 | Forces and exclusions persist through regeneration. Configure once, generate many variations. | Forces and exclusions persist through regeneration. | BUILT | |
| P2h | H:296 | Linking Settlements as Neighbours | Linking settlements as neighbours | BUILT | |
| P2p, P2s2, P2s4, P2s5 | | | the same | KEPT ("Edit Names" prints, `SettlementDetail.jsx`) | |
| P2s1 | H:301 | ... In the detail view, click Link Neighbour and choose ... | ... In the detail view, click Link a Neighbouring Settlement and choose ... | BUILT: the detail view's own control prints "Link a Neighbouring Settlement" (`src/components/SettlementDetail.jsx:698`), the name RULED-2 1.4 asked the builder to find. (The "Make Changes" item "Link a neighbour" is another control) | |
| P2s3 | H:303 | ... click Set as Neighbour on a saved settlement ... | | NOT BUILT: no control prints "Set as Neighbour" or a like name (searched `src/components`, `src/copy`); none is guessed. The step stays as it stands, FOR THE OWNER: the step may name a control that no longer exists | |
| P2t | H:306 | Relationship types matter mechanically. A Rival crowds ... | A Rival crowds ... | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: rows market and armedForce 764bcdae20329acf | |
| P3 | H:311-324 | the block "Managing Saved Settlements & Campaigns" | (cut) | NOT BUILT, A DOOR ROW: the block carries two Realm marks (door table rows 42, its lead and its step 6; `doorsGuideHowToUse` counts 8 marks); cutting it removes them | |
| P3m | H Reference "Export PDF" | | The detail view also exports a Map AI Prompt ... | NOT BUILT: it moves only with P3's cut | |
| L0 | H:552-554 | | the same | KEPT | |
| B5 | | | | STANDING (commit 1) | |
| F1 | H:529 | The practical guide | (cut) | BUILT | handbookVoice: the cut asserted absent |
| F2 | H:529 | The Keeper’s Handbook | Guide | BUILT | |
| F3 | H:532 | How to drive the generator, day to day. Look any rule or catalog up in the Compendium. | The Keeper’s Handbook: keeping a world, day to day. Every rule and catalog is in the Compendium. | BUILT | |
| F4 | H:210 | A settlement generator that thinks. And stays within your constraints. | A generator that keeps a world inside your bounds. | BUILT | |
| F5 | H:213-215 | Most generators roll on a table. This one simulates. Every output. ... They're derived. | The town is simulated, so each piece explains the others. Every institution, NPC secret, power tension and export emerges from the mechanical relationships that governed real historical settlements. | BUILT | howToInversion ESSAY_ANCHOR (the line both forms now open on) |
| F6a | H:218-220 | ... You don't describe what you want. You constrain what's possible. Sliders, ...: each is a constraint. The settlement that comes out is the only coherent settlement that satisfies all your constraints simultaneously. | Constraint-driven is the core principle. You constrain what's possible: sliders, stress conditions, forced institutions, terrain, neighbour relationships. The settlement that comes out satisfies all your constraints at once. | BUILT | |
| F6b | | (B10) | | STANDING (commit 1) | |
| F7 | H:224-227 | ... exactly that pressure. Because all those outputs are derived from the same constraint set, not generated independently. | ... exactly that pressure, because all those outputs are derived from the same constraint set. | BUILT | |
| F8a | | (B9) | | STANDING (commit 1) | |
| F8b | H:230-234 | Narrative Refinement Layer is built in. ... The refinement augments the outputs rather than replacing them, giving you something ready for the table without transcribing anything. | The Narrative Refinement Layer is powered by AI. ... grounded in what was actually simulated. | BUILT | |
| F9 | H:237-241 | ... the full settlement brief. Economy, ... history. As a structured prompt ... Because the data is coherent, the AI produces consistent fiction across multiple queries. ... | ... the full settlement brief (economy, ..., history) as a structured prompt for any external AI tool. Because the brief is coherent, an outside assistant has the same facts each time you ask. ... | BUILT | |

## 3. RULED-3 (commit 3): PAGE-guide-2.md sections 1 to 3 and SY4n: built 40, kept 27, standing 1, not built 5, another builder's 1

| Row | File:line | Old | New | Status | Pins moved |
|---|---|---|---|---|---|
| LW1 | en `aboutLiving.thesis` | It generates a town in seconds, then it runs the region for years. | Forge a town, then run its region for years. | BUILT; its Realm mark stays under it | howToUseLivingWorld:92 |
| LW2 | en `aboutLiving.thesisSub` | The static dossier is the start. Advance time and the whole region becomes a living, self-consistent simulation: wars that end themselves, faiths that rise, a chronicle that writes itself. | The dossier is the start. Advance time and the whole region moves with it. | BUILT | |
| LW3, PT1, PT2 | | | the same | KEPT | |
| PT3 | LW:179-180 | ... Here a dark cult is overtaking the old church. | (sentence cut) | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: row temple 84b38b5d1fbafb81 (the paragraph's literal) | |
| PT4 | LW:140-142, :190 | 47% · ascendant · peaceful · good · legitimacy tenuous | 47%, ascendant, peaceful and good, legitimacy tenuous (the three lines alike; the third reads "neutral and neutral") | BUILT | |
| PT5 | LW:198 | Odds next turn: ... | Odds at the next advance: ... | BUILT | |
| PT6 | LW:147 | Divine mandate: A contested faith weakens the ruler’s divine mandate, and the throne wavers with it. | Divine mandate: weakened while the faith is contested. | BUILT | |
| VL1 | en `valueLadder.heading` | Three rungs, one engine | Accounts and tiers | BUILT | pricingP9 (lens arm, now asserts the heading) |
| VL2 | en `valueLadder.subhead`, `.lens.*`; LW ValueLadder | the line under the heading and its three variants by reader | (cut, with the ladder's use of `useReaderAudience`) | BUILT | pricingP9: the lens arm asserts the keys gone |
| VL3 | en `valueLadder.rungs.*.eyebrow`; LW | Try it. Save it. Run it. | (cut) | BUILT | pricingP9 (no eyebrow key); howToUseLivingWorld:94 (the rungs found by their tiers) |
| VL4, VL6, VL7, VL9, VL10 | | | the same | KEPT | |
| VL5 | en `valueLadder.rungs.tries.body` | Generate a coherent town, no signup. See the moat before you commit. | Forge a settlement with no account, up to a {size}. (prints "up to a Town.", the size from `ANON_MAX_SIZE_LABEL`) | BUILT (the chair's order of words) | |
| VL8 | en `valueLadder.rungs.saves.body` | A free account generates any size, from thorpe to metropolis, and saves your work. Keep any dossier’s PDF for $2.99. | Forge any size, from thorpe to metropolis, and save your work. Keep any dossier’s PDF for {dossierPrice}. ($2.99 from the config) | BUILT | |
| VL11 | en `valueLadder.rungs.simulates.body` | Advance time and the region runs for years: wars ignite and end, faiths rise, trade routes flip, and a chronicle writes itself. Off by default, opt-in, reversible. | Advance time across a realm of your canon settlements, and save as many settlements as you like. {price} a month. ($5.99 from `TIERS.cartographer.priceCents`) | BUILT; its Realm mark stays after it | doorsGuideLivingWorld: the body read with `LADDER_VARS` |
| VL12, SY9 | | See what the Realm unlocks; See the Realm | the same | KEPT (withheld while the Realm is closed) | |
| SY0 | en `aboutLiving.intro` (its style-law allowance for "the engine" died with the old words and leaves `scripts/lib/style-law-scan.mjs`) | These are the systems the simulation runs once you advance time. Each one is premium, opt-in, and off until you turn it on. A peacetime, non-campaign save renders exactly as it does today. | These systems run only when time advances, and only with Cartographer. An advance can be undone. | BUILT (the chair's form) | pricingP9 (the qualifier arm asserts the three facts here) |
| SY1 | LW:117, :169 (hover) | ... the living simulation, $5.99 a month. | the same, the price printed from the config | BUILT (the chair's: printed from the config) | |
| SY2 | LW LivingSystemCard | How it stays coherent: (x4) | (cut) | BUILT | |
| SY3 | en `aboutLiving.qualifier`; LW | Off by default · opt-in · reversible (x4) | (cut) | BUILT | pricingP9 |
| SY4 | en `aboutLiving.systems.advanceTime` | Advance Time. Push the world forward a month at a time and the whole region responds at once. Every change is derived from the same causal substrate the dossier already shows. Nothing moves at random, and each shift carries its own record of what changed and why. | Advance time. The realm moves a week, a month, a season or a year at a step, and the whole region responds at once. Each change follows from the readings the dossier’s Foundations tab shows, and each advance records what changed and why. | BUILT | howToUseLivingWorld:96 |
| SY4n | the same card, a third sentence (in `coherence`) | (nothing) | Set a realm to Living or Autonomous, and when you reopen it the weeks you were away have passed, up to half a year. | BUILT, NEW | |
| SY5 | en `aboutLiving.systems.war` | Sieges form, coalitions gather, settlements fall, yet wars burn themselves out. ... The homeostasis is the engine, not a script. | Sieges form, coalitions gather and settlements fall. War drains the economy, ... back to peace. The war layer is off until you turn it on. | BUILT (title kept, the owner's); its dead style-law allowance leaves the allow-list | `scripts/lib/style-law-scan.mjs` (two dead allowances out) |
| SY6 | en `aboutLiving.systems.pantheon.claim` | Deities contest converts, win seats, and rise from cult to major across the region. | In each settlement, deities contest converts and the patron seat. Faith spreads between settlements only when you turn on Faith spread. | BUILT | |
| SY7 | en `aboutLiving.systems.chronicle` | Every advance writes itself into a scrubbable history of what happened and to whom. The chronicle is derived from the pulse record, not authored separately. It can only say what the simulation actually did. | Every advance is written into a history of what happened and to whom, which you can scroll back through on the Realm. It is read from the record of each advance, so it can only say what the simulation did. | NOT BUILT, STOPPED ON A RATCHET: the ruled words carry "the record", a phrase the style law strikes in `en.js` (`tests/lint/styleLaw.walker.test.js`: the-record 1 -> 2, shrink-only). A cure is read against the same list (WORDS-RULES 3); a new form is the chair's to rule. FOR THE CHAIR | |
| SY8 | | Cartographer | the same | KEPT | |
| RF1, RF3, RF5, RF8, RF12, RF14, RF17, RF22 | | | the same | KEPT | |
| RF2 | H:486-488 | Every catalog (tiers, ...) is rendered live from the engine in the Compendium, so the reference can never drift from what the simulator actually does. Jump straight to a section: | Every catalog the engine uses is in the Compendium. Go straight to a section: | BUILT | |
| RF4 | H:491-499 | ... in the Settlement Editor catalog ... | | NOT BUILT: a door site (custom content, door table row 45; `doorsGuideHowToUse:58` holds the sentence whole), and "Settlement Editor" prints nowhere as a control: none is guessed | |
| RF6 | H:376 | The generation wizard. Two modes: ... | The form that makes a settlement, in Basic Generate or Advanced Generate. | BUILT | |
| RF7 | H:377 | Your saved settlement library. With Cartographer, group into campaigns, link as neighbours, ... | Your saved settlements. With Cartographer, group them into campaigns, link them as neighbours, edit, rename, and export without limit. | BUILT: the line no longer names a library, so its register row (house: library fb303703d03a3051) went stale and leaves by the door's `--shrink` in this commit (the register falls by one row) | presumedThings.widened.register.json, one row out |
| RF9 | H:381 | The reference spine: every catalog rendered live from the engine. See the deep-links below. | How the simulator builds and runs a settlement. | BUILT | |
| RF10 | en `gallery.pageSubtitle` (printed here and on the Gallery) | Settlements other DMs have shared. Browse for inspiration; ... | | NOT THIS BUILDER'S: RULED-1 G1 names the Gallery, so WORDS-BUILD A builds the key; the Guide follows it | |
| RF11 | H:383 | What this is (the trust page) and this Practical Guide. | What SettlementForge is, and this Guide. | BUILT | |
| RF13 | H:442 | Settlement Detail Tabs: Summary (and Systems, World, Notes) | Dossier tabs: Summary (and Systems, World, Notes) | BUILT | howToUseLivingWorld:80 |
| RF15 | H:410 | Economic stress analysis. What is working, what is fragile, what will break. | Economic stress: what is fragile and what will break. | BUILT | |
| RF16 | H:465 | Settlement Workflow | In the Library | NOT BUILT, STOPPED ON A REGISTER: the new line is a fresh hit of the presumed-things walker (`tests/lint/presumedThings.walker.test.js`, arm 1), and the line's row in the widened register (`tests/lint/presumedThings.widened.register.json`, shrink-only, its own door `scripts/presumed-things-door.mjs`) would go stale. A re-key by identity is banked by hand under a chair's ruling (the register's precedents); this seat signs none. FOR THE CHAIR'S SIGNING: "In the Library" is a fresh house: library hit; the walker reads the Library page as a town's library | |
| RF18, RF19, RF20 | H Reference | Link Neighbour; Set as Neighbour; Edit Names, and their lines | (cut) | BUILT | |
| RF21 | H:431-437 | | | RULED-4 (section 4) | |
| RF23 | H:474 | World Map | The Realm's map | BUILT; its block mark stays under it | doorsGuideHowToUse:76 |
| RF24 | H:475 | Drag to Place. Drag a saved settlement from the drawer below the map onto any location on the map. A new burg is created at that point, linked to your settlement. | Place a settlement. Drag a saved settlement's card onto the map. A new burg is made at that point, linked to your settlement. | BUILT | |
| RF25 | H:476 | Click for Detail. Click any placed burg to see its linked SettlementForge data and jump to the detail view in the Library tab. | Open a placed settlement. Click its burg to see its settlement and open it in the Library. | BUILT | |
| RF26 | H:477 | Relationship Overlay. Toggle "Relations" to draw ... Line color indicates relationship type. | Relationships. In Layers, turn on Relationships to draw colored lines between linked settlements. A line's color gives the relationship type. | BUILT | |
| RF27 | H:478 | Supply Chain Overlay. Toggle "Chains" to draw supply-chain routes ... across your saved settlements. | Supply chains. In Layers, turn on Supply chains to draw the routes between exporters and importers among your saved settlements. Cartographer only. | BUILT | |
| FQ0, FQ2, FQ4, FQ6, FQ8, FQ10, FQ12 | | | the same | KEPT | |
| FQ1 | H:509-511 | Credits, billing, gallery privacy, and how the simulator relates to AI. Account-specific controls (your plan, credit balance, billing portal) live on your Account page. | Your plan, credit balance and billing portal are on your Account page. | BUILT | |
| FQ3 | en `accountFaq.creditGrant.a` | Every account gets one free Narrative. It refines a saved settlement into prose, and it costs you nothing the first time. After that, ... | Every account gets one free Narrative, which refines a saved settlement into prose. After that, ... | BUILT (prints on the Guide and Account) | |
| FQ5 | en `accountFaq.cancelAnytime.a` | | the same | KEPT (the owner answered: his portal is set that way) | |
| FQ7 | en `accountFaq.refundWindow.a` | ... contact Customer Support below with your Stripe receipt. ... | ... contact Customer Support on your Account page with your Stripe receipt. ... | BUILT | |
| FQ9 | en `accountFaq.founderLifetime.a` | A place in the credits, and everything the paid Cartographer tier runs, for as long as SettlementForge runs. ... They are given by invitation and have never been for sale; you can ask for one by letter in the Hall. | A place in the credits and the paid Cartographer tier’s features, with no renewal. The Founders’ Hall holds {seats} chairs. They are given by invitation and are not for sale. You can ask for one by letter in the Hall. | BUILT (also PLEDGES HC11 for this key; Pricing's twin is WORDS-BUILD A's). FOR THE OWNER (rule C.7): a founder already seated keeps what they were told | |
| FQ11 | en `accountFaq.galleryPrivacy.a` | Yes by default. Only you can see saved settlements. Sharing to the public Gallery is an explicit opt-in per settlement. Use Share to Gallery in a saved settlement’s header, ... | Yes. A saved settlement is private until you share it. To share one, use Share to Gallery in its header, or Export to gallery in a live dossier’s action band. | BUILT | |
| FQ13 | | (B5) | | STANDING (commit 1) | |
| FQ14 | FAQ:80-87 | Still stuck? Reach Customer Support from your Account page. (both forms: plain, and with the link off the Account page) | Customer Support is on your Account page. | BUILT. NAMED, NO WORDS: the Guide mounts the list without `linkAccount`, so the line is plain text on the Guide; that is a control, not a wording | |

## 4. RULED-4: no commit

| Row | File:line | Old | New | Status |
|---|---|---|---|---|
| SH1 on the Guide (RF21) | H:431-437 `SHARE_ENTRY_SENTENCES` | It stays the same for as long as this settlement exists, and it always shows your latest changes. | An unlisted link is for your players. It opens the town as last saved, and it stays the same until you rotate it. | NOT BUILT: the Guide's sentences are pinned word for word to the share panel's own (`tests/components/aboutCurrent.test.jsx`, and `doorsGuideHowToUse:72`), and the panel (`ShareToGallery.jsx:704`, `UnlistedShareBar.jsx:65-66`) is another builder's file. The two move in one commit, by the panel's builder, as RULED-3 said |
| RF2 (PLEDGES 7) | | | | STANDING: built by the RULED-3 commit ("can never drift" cut) |

## 5. Words, before and after

The Guide's printed words, counted by `tools/guideWords.scratch.test.jsx` (copied into `tests/components/` of a
checkout, run by name, then removed; it renders `<HowToUse />` as AppViews mounts it, the voiced form, the doors as
shipped, and counts the page's textContent split on spaces, a word being any piece with a letter or a figure; the
questions' answers sit in closed folds and print nothing until opened): BASE e5ce0621e7 2,324; TIP 2,013 (a fall of
311). The roadmap's anatomy counted 2,543 on an older tree with another method; the figures here are base beside tip
by one method.

## 6. Gates (logs in the builder's scratch, `/tmp/claude-0/s/383622627563/scratchpad/guide/`)

| Gate | Base | Tip | Note |
|---|---|---|---|
| tests/copy whole | 2 red (voiceMechanics: `CampaignStatePanel.jsx` bang 2) | the same 2 red, nothing more | base red, WORDS-BUILD C's row (T-23) |
| handbookVoice, howToInversion, handbookClaimsParity, howToUseLivingWorld, aboutSplit, aboutCurrent, doorsGuideHowToUse, doorsGuideSites, doorSites.walker, guidanceRegistry.walker, tierFacts.contract, deepCraftKillList, vendorPdfLazy, rawButtonBaseline, sourceCitationIntegrity.walker, copyKeyResolution.walker, samenessCensus.walker, founderPurchasePathAbsent | green | green | |
| doorsGuideLivingWorld | 1 red (:61, the mark's gold, DOORS 18's part 3) | the same red at :61; past it, :65 (the body with `LADDER_VARS`) holds and :66 is the same colour red (probed by commenting :61 out, the file restored, sha256 equal) | base red |
| styleLaw.walker | green | green | the tip's first run red on SY7 ("the record" 1 -> 2) and on two allowances the new words left dead; SY7 is not built, and the two dead allowances leave the allow-list |
| presumedThings.walker | 1 red (arm 1: `PlaceInRegionCard.jsx`, not this page's) | the same 1 red, nothing more; no stale row | the tip's first run added 7 fresh hits and 6 stale rows: rows P1s1, P1s2, P1s3, P2t, PT3, RF16 are not built (above), and RF7's stale row left by the door's `--shrink` |
| proseNumerics | red (the doors lane moved `LivingWorldTab.jsx`'s four rows by 7 lines) | the same four rows by identity, now 2 lines from the baseline | base red; no row added or changed but its line |
| observedShapeReaders.walker | 2 red | the same 2, byte for byte | base red |

Last run on the tip's tree: `r3-final.log` (exit 1, the base reds above and nothing else). The base reds by name:
`tests/copy/voiceMechanics.test.js` (2), `tests/components/doorsGuideLivingWorld.test.jsx` (1),
`tests/lint/presumedThings.walker.test.js` (1), `tests/lint/proseNumerics.test.js` (1),
`tests/lint/observedShapeReaders.walker.test.js` (2), each the same at e5ce0621e7 (`base-set.log`).

## 7. For the chair

- SEVEN ROWS STOPPED ON TWO RATCHETS. Six on the presumed-things register (P1s1, P1s2, P1s3, P2t, PT3, RF16): each
  ruled line, built, is a fresh hit and leaves its old row stale; a re-key is banked by hand under a ruling (as the
  register's `after-base` reasons were). One on the style law (SY7, "the record"): the ruled words need a new form.
- RF21 (SH1) waits on the share panel's builder; the pin binds the two.
- P2s3 and RF4 name controls that print nowhere ("Set as Neighbour", "Settlement Editor"); the Guide keeps the old
  names until a control is named.
