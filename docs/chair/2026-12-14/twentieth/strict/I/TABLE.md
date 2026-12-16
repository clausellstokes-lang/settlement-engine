# STRICT I: the Guide, the table (STRICT I 1, 2026-12-16)

Surface: `/about/guide`, whole, at 1,440 and at 390, with the tab's title and the page's description. Measured on the
running page on the base `495d06e12fc2e5ebfe31d9e8d95f475a71c91dfd` (THE FOURTH MERGE). The page prints the same lines
at both widths, signed in or out and in every plan: nothing on it reads the account or the plan. It has no dialog, no
fold, no field, no error, no empty state and no wait of its own. The `handbookVoice` flag is ON by default, so the
"Why it works this way" essay printed is the voiced one (`howto/HandbookVoiced.jsx`).

Files: `src/components/HowToUse.jsx`; `src/components/howto/HandbookVoiced.jsx` (the voiced header); the Guide's four
rows of `src/lib/aboutMapping.js` (their `heading`, printed only by the Guide's sections and its index; the About rows
are unit H's and untouched); the Guide's key `about-guide` of `src/lib/seo.js`. The Guide prints no key of
`src/copy/en.js` of its own: the questions it printed are the Account page's keys (`accountFaq.*`), which it stops
printing and does not change.

NOT THE PASS'S, AND NOT CHANGED HERE: the header, the footer and the floating scroll controls (unit J's, part 3);
every control of a settlement's page that the Guide names, named as that page prints it today (START-STRICT-PASS A 2);
the share panel's sentences (held, row 98); the sections behind a shut door (part 4).

## Counts

| | lines |
|---|---|
| Lines in the table (part 1) | 120 |
| KEPT | 14 |
| REWRITTEN | 90 (two of them lines added: rows 14 and 118; row 22 its ruled part, its clause held at row 34) |
| GONE | 13 |
| HELD | 3 (rows 34, 98, 111) |
| ANOTHER'S (part 3) | 4 rows, not counted above |
| UNREACHABLE (behind a shut door, part 4) | listed by file, not built |

The app's own words on the surface (the sheet's text, its spoken names, the tab's title and the description, counted
on the running page at 1,440): 1,819 before, 1,347 after. The page's height at 1,440: 8,619 px before, 7,148 after.

The kinds: L label, A action, S state, E error with its remedy, P promise, R one reason beside a request, I
instruction (the Guide is its home, COMMON 15), NONE. The reason cites T-48 point 3 "(a)" or "(h)", T-49 point 3 "3x"
and point 4 "4x", the strict file's C 7 "C7" and C 8 "C8", the unit file's ruled items "U(a)" to "U(f)", the seating
message's overrides "S(ix)", and the reader's row by its test (W1, G1, ...).

A control the Guide names now stands in quotation marks, “so”, and no longer in bold (U(b)). A quoted word is written
here between straight quotes.

## Part 1: the lines

### The head

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 1 | tab's title | L | Guide · SettlementForge | KEPT | (same) | tested: the page's name and the site's; the header's link says "Guide" |
| 2 | description | NONE (a summary for a search) | How to use SettlementForge from a first town on, with a reference and the common questions. | REWRITTEN | How to forge, keep and share settlements in SettlementForge. (Behind the Realm's door, source only: "..., from a first settlement to the living world.") | pen 1: "step by step" struck, half the page is reference; C7 "How to use" says nothing a guide does not; 4a "forge"; 4b "town" where no size is meant; "the common questions" leave the page (row 117) |
| 3 | h1 | L | Guide | KEPT | (same) | tested: the page's name, the footer's word |
| 4 | deck, first sentence | NONE | The Keeper's Handbook: keeping a world, day to day. | GONE | (none) | W2 (both readers): filler; pen 2: a sentence of what the page holds says the index again (E 12) |
| 5 | deck, second sentence | L (a pointer) | Every rule and catalog is in the Compendium. | REWRITTEN | Every rule and list is in the Compendium. | C8 "list" (the Compendium's own word for what it holds, STRICT E row 2); the one place the Compendium is pointed to (W1, row 33) |
| 6 | the index's spoken name | L | Sections of this guide | REWRITTEN | (the visible label, by reference: the landmark is named by "In this guide" itself) | the spoken name is the printed label (T-48 2 (a)); pen 3: said once, not twice |
| 7 | the index's label | L | In this guide | KEPT | (same) | tested |
| 8 | index row | A | Quick start | REWRITTEN | Forge your first settlement | G1: the section's task; the index prints its heading (row 12) |
| 9 | index rows' lines | NONE | A first settlement, step by step, and the idea underneath it. / Priorities, stresses, neighbour links, campaigns and names. / Navigation, the detail tabs, the workflow, and deep links to the Compendium. / Credits, billing, gallery privacy, and how the simulator relates to AI. | GONE | (none: each row is its section's name alone) | C3 (reader 2): the link is the name alone; W1: each line said its section's heading again once the headings are tasks; W6 "deep links", "the simulator" |
| 10 | index row | A | Power user | REWRITTEN | Shape a settlement | G1, O5 (both readers; reader 2's cure) |
| 11 | index rows | A | Reference / Frequently asked questions | REWRITTEN | Find your way around / Look up plans and billing | G1; rows 51 and 117 |

### Section 1, `#quick-start`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 12 | h2 | L | Quick start | REWRITTEN | Forge your first settlement | G1 (reader 1's cure, "Forge" for "Make" by 4a) |
| 13 | h3 | L | Your first settlement | GONE | (none) | C7: the h2 now says it |
| 14 | opening sentence | S | (none) | REWRITTEN (added) | No account is needed until you save. | (h): one opening sentence; true: the save is the first step that asks for an account (`SaveToLibraryButton.jsx`, save-as-signup) |
| 15 | step 1 | I | Open Create and choose Basic or Advanced. | REWRITTEN | Open "Create" and choose "Basic" or "Advanced". | U(b): each control in quotation marks; "Create" the header's word (painted, U(b)) |
| 16 | step 2 | I | Choose a Size. Without an account, every settlement is a Town. | REWRITTEN | Choose a "Size". Without an account, every settlement is a Town. | U(b); the limit's second sentence tested and kept: the reader needs it at that step |
| 17 | step 3 | I | Choose a Trade Route and a Terrain. | REWRITTEN | Choose a "Trade route" and a "Terrain". | U(b): "Trade route" as STRICT C prints it (its row B18; register) |
| 18 | step 4 | I | Press Forge a draft. | REWRITTEN | Press "Forge a settlement". | U(b), 4a (register: STRICT C row B36) |
| 19 | step 5 | I | Before the session, read Overview, NPCs and Power. At the table, press Open Tonight. | REWRITTEN | Before the session, read the "Overview", "NPCs" and "Power" tabs. / (step 6) At the table, press "Open Tonight" on the "Overview" tab. | one act a step (h); "tabs" says what the three words are (O5); "Open Tonight" is the Overview tab's control (`OverviewTab.jsx` prints `tonightSheet.js`'s word), so the step says where it is |
| 20 | step 6 (now 7) | I | Press Save to Library. | REWRITTEN | Press "Save to Library". | U(b); the owner's word for the press (S(ix)) |
| 21 | step 7 (now 8), its act | I | In the Library, press Export PDF on the saved settlement | REWRITTEN | In the Library, press "Export PDF" on the saved settlement | U(b) |
| 22 | step 7, its condition | P (money) | (with Cartographer; on a free account, $2.99 keeps a saved settlement's PDF). | REWRITTEN (the price), the rest HELD | (with Cartographer; on Wanderer, once you buy its PDF). | U(d) RULED: a price is not said again in a step, the plans' page says the sum. Built: the figure out, the plan named, nothing else moved. The clause about a purchase is a held kind and stands as built until the chair rules row 34 |
| 23 | the tip | I | For a particular service, such as Remove Curse, find the institution that provides it in the Compendium's Institutions tab and force it in Advanced's Institutions step. | REWRITTEN | For a settlement with a service such as Remove Curse, find the institution that provides it in the Compendium. Then, in "Advanced", force it under "Institutions". | pen 5: the settlement offers the service; one order with row 39; W11: 26 words, cut in two; C7 "particular"; the Compendium's tab is not a control of this pass's pages, and the Compendium's search finds it by name; Advanced's "Institutions" is a fold, not a step (`LayeredConfigurationPanel.jsx`) |
| 24 | h3 | L | Why it works this way | GONE | (none) | U(d) RULED: the account of why the thing works leaves the Guide, listed for the chair; W9, O7 (both readers) |
| 25 | essay, p 1 | NONE | The town is simulated, so each piece explains the others. Every institution, every guarded secret, every power's grudge and the reach of its trade is settled by the same mechanical pressures that governed real towns. | GONE | (none) | U(d); W8 (both readers) "the same mechanical pressures that governed real towns" |
| 26 | essay, p 2 | NONE | Constraint is the whole method. You set the bounds of the town that can exist: a slider, a stress, a forced institution, the terrain at its gates. The settlement that emerges stands inside all of them at once. | GONE | (none) | U(d); W2 (both readers) |
| 27 | essay, p 3 | NONE | Coherence follows from constraint. A hungry frontier town told to fear its criminals will have a bought guard, a weak wall, a black market, and people whose secrets answer that pressure, because every one of those answers is drawn from the same set of bounds. | GONE | (none) | U(d); W2, W11 (41 words) |
| 28 | essay, p 4 | NONE | The Narrative Refinement Layer is powered by AI. When you want table-ready prose, Narrate with AI gathers the whole simulated state (...) into one voice that says only what the simulator already holds. | GONE | (none) | U(d); W5 one name ("The Narrative Refinement Layer" out by 4c), W8 "table-ready prose", W11 (44 words) |
| 29 | (the plain essay, flag OFF; source) | NONE | The town is simulated ... A struggling frontier town with high criminal priority ... The Narrative Refinement Layer is powered by AI. On a saved settlement, Narrate with AI turns what the simulator holds into table-ready prose. | GONE | (none) | as rows 25 to 28; printed only with the flag off |

### Section 2, `#power-user`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 30 | h2 | L | Power user | REWRITTEN | Shape a settlement | G1, O5 |
| 31 | h3 | L | Priorities, stresses and institutions | REWRITTEN | Set what the settlement cares about / (and a second group) Force or exclude institutions, and add stresses | G1, O7: one group, one point; 4f "exclude" (out: "forbid") |
| 32 | the sliders' paragraph, first sentence | I | The five sliders compete for institutional probability: under Priorities in Advanced, Economy, Military, Magic, Religion and Criminal say what the settlement cares about. | REWRITTEN | In "Advanced", the "Priorities" (Economy, Military, Magic, Religion and Criminal) make institutions of that kind more likely. | W6 (both readers) "compete for institutional probability"; "cares about" is the h3 now; condition first (h) |
| 33 | the same, second sentence | I | Raising Economy doesn't suppress Military; it makes economic institutions more likely. | REWRITTEN | Raising one slider does not move the others. | C7: its second half is the sentence before; pen 8: narrowed to what is proved, each slider is its own control |
| 34 | (row 22's held clause; pen 42: one line, counted once, here) | P | (with Cartographer; on a free account, $2.99 keeps a saved settlement's PDF). | HELD | DRAFT: With Cartographer, or on Wanderer once you buy its PDF, press "Export PDF" on the saved settlement in the Library. | a promise about money (D 11): when a charge falls. Built only on the chair's ruling of this row |
| 35 | the same, third and fourth | I | High Religion with low Magic triggers heresy suppression. High Criminal with low Military enables shadow governance. | KEPT | (same) | tested: exact mechanisms (`handbookClaimsParity` binds each to `priorityHelpers.js`); pen 9 kept: "triggers" and "enables" keep the difference between a cause and a possibility, and the claims test binds the words |
| 36 | archetype paragraph | I | Under Character, an Archetype sets the five Priorities. Random rolls them fresh for each settlement; Custom leaves them to you. | REWRITTEN | Under "Archetype", each archetype sets the "Priorities". "Random" rolls them for each settlement; "Custom" leaves them to you. | U(b): "Archetype" is the word STRICT C makes the group's heading (its row B5) and the word the group prints today; pen 10: "each archetype" (Random and Custom set nothing), "fresh" struck |
| 37 | resources paragraph | I | With Random on under Nearby Resources, the resources are picked to suit the route and terrain, and some may begin depleted. Turn Random off to set each one yourself. | REWRITTEN | With "Random" on under "Nearby resources", the resources suit the route and terrain, and some may begin depleted. Turn "Random" off to set each one. | U(b) ("Nearby resources", STRICT C row A8; register); C7 "are picked to", "yourself"; "may" stays: some do and some do not |
| 38 | food paragraph | NONE | An isolated town or larger is supported first by local food, its hinterland, reserves, seasonal access and patronage. A gap that remains is kept and shown as part of the design; where magic exists, it may fill the gap as a last resort. | GONE | (none) | U(d): how the thing works, not a task; W9 |
| 39 | step 1 | I | In Advanced's Institutions step, force or forbid an institution. | REWRITTEN | In "Advanced", under "Institutions", force or exclude an institution. | 4f "exclude"; "Institutions" is a fold, not a step |
| 40 | step 2 | I | Under Settlement Stress, choose one or more stresses. Each changes institution probabilities, NPC goals, power tensions and safety, and several compound. | REWRITTEN | Under "Settlement stress", choose one or more stresses. / (a note) Each stress changes which institutions are likely, what NPCs want, power tensions and safety. Several stresses can apply at once. | one act a step (h); W6 "probabilities"; "Settlement stress" (STRICT C row A16; register); pen 11: "are likely" keeps the chance; "compound" said as what the claims test proves, two stresses in one settlement |
| 41 | note | I | Forces and exclusions persist through regeneration. | REWRITTEN | Forced institutions stay, and excluded ones stay out, when the settlement is forged again. | W6 "regeneration"; pen 12: exact for each |
| 42 | note | I | A forced institution is placed unless the world's rules refuse it, and one forced below its usual size keeps its own description. The settlement's other text may not mention it, and two institutions that normally exclude each other both stay. | REWRITTEN | A forced institution is placed unless the world's rules refuse it. Forced below its usual size, it keeps its own description, and the settlement's other text might not mention it. Two forced institutions that usually exclude each other both stay. | one point a sentence; pen 13: "might" (a chance, not a ban), "usually" as "usual"; the old line's "one forced below its usual size keeps ... The settlement's other text may not mention it" was read as of that one too (pen's less-true note answered: the old grammar ties both to it) |
| 43 | h3 | L | Linking settlements as neighbours | REWRITTEN | Link settlements as neighbors | G1 (reader 1's cure); 4h American |
| 44 | step 1 | I | Open a saved settlement in the Library and press Link a Neighbouring Settlement, then choose another saved settlement. | REWRITTEN | In the Library, open a saved settlement and press "Link a Neighbouring Settlement". / (step 2) Choose another saved settlement. | one act a step; the place first; the control named as the settlement's page prints it today (A 2), its spelling not changed here |
| 45 | step 2 (now 3) | I | Choose a relationship type: Trade Partner, Allied, Patron, Client, Rival, Cold War, or Hostile. The relationship is bidirectional and both settlements update immediately. | REWRITTEN | Choose a relationship: Trade Partner, Allied, Patron, Client, Rival, Cold War or Hostile. | C7 "type"; the second sentence moves into the note (row 47), W1 |
| 46 | step 3 (now 4) | I | Open either settlement's Relationships tab for the relationship, its NPC contacts and its active engagements. | REWRITTEN | Open either settlement's "Relationships" tab to see the link, its NPC contacts and its conflicts. | C8 "to see"; "active engagements" is the conflicts the note names (W1) |
| 47 | note | I | A link adds each settlement to the other's neighbour network and gives both NPC contacts and conflicts that suit the relationship type. | REWRITTEN | A link adds each settlement to the other's neighbors at once, and gives both NPC contacts and conflicts that suit the relationship. | W6 "network" (reader 1's cure for row 45, "both change at once", here); 4h; pen 15: "both" kept; its opening kept, the sentence the chair's ruling of 11:22 UTC (2026-12-14) names |
| 48 | h3 | L | Campaigns and names | REWRITTEN | Group settlements and rename people and powers | G1; pen 16: what is renamed |
| 49 | step 1 | I | With Cartographer, create a campaign in the Library and move saved settlements into it. A campaign exports as one PDF from its folder. | REWRITTEN | With Cartographer, create a campaign in the Library and move saved settlements into it. / (step 2) Export a campaign as one PDF from its folder. | one act a step; a step begins with a verb |
| 50 | step 2 (now 3) | I | With Cartographer, rename any NPC or power under Edit Names on a saved settlement. The change reaches every linked neighbour's records. | REWRITTEN | With Cartographer, rename any NPC or power under "Edit Names" on a saved settlement. The new name reaches every linked neighbor. | U(b) ("Edit Names" as the settlement's page prints it today); 4h |

### Section 3, `#reference`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 51 | h2 | L | Reference | REWRITTEN | Find your way around | G1, O5 |
| 52 | h3 | L | Look it up in the Compendium | KEPT | (same) | tested: a task, a verb first |
| 53 | its line | L | Every catalog the simulator uses is in the Compendium. | GONE | (none) | W1 (both readers): the deck says it (row 5) |
| 54 | link | A | Tiers & Routes | REWRITTEN | Size and region | 3i, 3j: the Compendium's own word for the section (STRICT E row 24; register) |
| 55 | its line | L | Size tiers, trade routes, and what each unlocks. | REWRITTEN | Sizes, trade routes, terrain and the threat a region holds. | 4b "size" (out: "tier"); "unlocks" is the machinery's; the page's four lists named (STRICT E row 24) |
| 56 | link and line | A, L | Economy / Exports, imports, prosperity, and supply chains. | KEPT | (same) | tested; pen 18: kept whole, the comma as it stood |
| 57 | link and line | A, L | Powers / Government types, blocs of powers, and legitimacy. | REWRITTEN (the line) | Powers / Kinds of government, the powers in a settlement, and legitimacy. | W6 "blocs"; C8 |
| 58 | link and line | A, L | Magic & Religion / Arcane institutions, deities, and faith systems. | REWRITTEN | Magic and religion / Magical institutions, deities and faiths. | the section's word (STRICT E row 26; register); C7 "systems"; C8 the common word |
| 59 | link and line | A, L | Living World / The simulation verbs, dials, and how a region moves. | REWRITTEN | Living world / How a region changes over time. | STRICT E row 28 (register); W6 "simulation verbs, dials" |
| 60 | link and line | A, L | Stress / Stressors, severity, and how compound conditions read. | REWRITTEN | Stress and stability / Each stress, its severity, and how stresses combine. | STRICT E row 27 (register); W6 "compound conditions read" |
| 61 | link and line | A, L | Neighbour System / Relationship types and their mechanical effects. | REWRITTEN | Neighbors / Each kind of relationship and what it changes. | STRICT E row 29 (register); W6 "mechanical effects" |
| 62 | link and line | A, L | Institutions / The full institution catalog and what each provides. | REWRITTEN (the line) | Institutions / Every institution and what it provides. | C7 "full", "catalog" |
| 63 | h3 | L | Navigation | REWRITTEN | Find each page | G1 |
| 64 | row: Create | L, I | Create / Where you forge a settlement, in Basic or Advanced mode. | REWRITTEN (the line) | Create / Forge a settlement in Basic or Advanced. | C7 "Where you", "mode"; a line begins with its verb |
| 65 | row: Library | L, I | Library / Your saved settlements. With Cartographer, group them into campaigns, link them as neighbours, edit, rename, and export without limit. | REWRITTEN | Library / Your saved settlements. With Cartographer, group them into campaigns, link them as neighbors, edit, rename and export without limit. | 4h |
| 66 | row: Realm, its line | L | The world map, with the region's Pulse, Chronicle and Pantheon beside it. With Cartographer, drag saved settlements onto the map to place them and toggle the relationship and supply-chain overlays. | REWRITTEN | The world map, with the region's Pulse, Chronicle and Pantheon beside it. | the second sentence teaches acts behind a shut door (COMMON 10: the mark stays; the steps return with the door, part 4) |
| 67 | row: Realm, its mark | S | Under development | KEPT | (same) | the door's own words (COMMON 10) |
| 68 | row: Compendium | L | How the simulator builds and runs a settlement. | REWRITTEN | How a settlement is forged, what it is made of, and how it runs. | 3e "simulator"; the Compendium's own deck as STRICT E builds it (its row 5) |
| 69 | row: Gallery | L | Settlements other DMs have shared. Click a tile to read its dossier. | REWRITTEN | Settlements other DMs have listed. | pen 21: an unlisted share is not in the Gallery; the second sentence names a device's act ("Click") and a part of another page; the row no longer prints the Gallery's key `gallery.pageSubtitle` (unit D's), so the Guide's line is its own |
| 70 | row: About | L | What SettlementForge is, and this Guide. | KEPT | (same) | tested |
| 71 | row: DM Screen, its line (Realm shut) | L | At-the-table view of whatever you have open: the dossier at a glance and the session ledger, with a player-safe face you can turn around. | REWRITTEN | The open settlement at a glance for play, with its session ledger and a face you can show players. | C8: the concrete thing ("the open settlement"); "player-safe" is the maker's coinage |
| 72 | row: DM Screen, its link | A | Open the DM Screen | KEPT | (same) | tested: act and name |
| 73 | row: Feedback & support | L, I | Opens from the footer and sends the team a note about something you found, or a question. | REWRITTEN | Send the team a note or a question, from the footer. | pen 23: the verb first, as the rows beside it; C7 "about something you found" |
| 74 | h3 (four, one a group) | L | Dossier tabs: Summary / Dossier tabs: Systems / Dossier tabs: World / Dossier tabs: Notes | REWRITTEN | Read a dossier (h3), then the labels Summary / Systems / World / Notes in small capitals | G1: one task; W5: one name, "tabs" ("the detail tabs" out with row 9); the group's word stays a label (3c) |
| 75 | tab row: Overview | L | The town at a glance: identity, status tags, any active crisis, and who governs. | REWRITTEN | The settlement at a glance: what it is, any crisis, and who governs. | 4b "town" where no size is meant; W6 "status tags" |
| 76 | tab row: Crisis | L | (the label alone) | REWRITTEN | Shown while a crisis is active: what happened, who is involved and why, and what follows if nothing is done. | O5 (both readers): a line; proved by `CrisisTab.jsx`'s sections and its registration |
| 77 | tab row: Foundations | L | What is holding and what is strained, reading by reading. | KEPT | (same) | tested |
| 78 | tab row: Plot Hooks | L | Every plot hook in the dossier, grouped by the page it comes from. | REWRITTEN | Every plot hook, grouped by the tab it comes from. | C7 "in the dossier"; C8 "tab" |
| 79 | tab row: Guidance | L | (the label alone) | REWRITTEN | After narration: plot hooks, warning signs, a twist, and the ties between people, powers and institutions. | O5; proved by `DMCompassTab.jsx` (present only once narration made it) |
| 80 | tab row: Institutions | L | Every institution, house by house, with the services each provides. | KEPT | (same) | tested |
| 81 | tab row: Services | L | Available services and goods by category, with availability indicators. | REWRITTEN | Services and goods by category, and how available each is. | C7 "Available" twice; W6 "indicators" |
| 82 | tab row: Economics | L | Full export/import profile, prosperity analysis, supply chains, trade dependencies. | REWRITTEN | Exports, imports, prosperity, supply chains, and what trade depends on. | C7 "Full", "profile", "analysis"; one sentence's form |
| 83 | tab row: Resources | L | Nearby natural resources and their economic implications. | REWRITTEN | Nearby resources and what they mean for the economy. | C8 the plain words; pen 27: "natural" struck, "the economy" as wide as "economic" |
| 84 | tab row: Power | L | Government type, the leading power, the people's standing, political dynamics. | REWRITTEN | The government, the leading power, the people's standing, and the politics between them. | C7 "type"; C8 |
| 85 | tab row: Defense | L | Walls, garrison, threat response, fortification profile. | REWRITTEN | Walls, garrison, fortifications, and how threats are met. | C7 "profile"; C8 the verb |
| 86 | tab row: Magic | L | (the label alone) | REWRITTEN | How far magic reaches here, its roles, and what depends on it. | O5; proved by `MagicTab.jsx` |
| 87 | tab row: Outlook | L | Economic stress: what is fragile and what will break. | REWRITTEN | What is fragile and what will break. | C7: the tab is not only the economy's; the rest says it |
| 88 | tab row: NPCs | L | All named characters with personality, goals, secrets, and plot hooks. | REWRITTEN | Every named character, with personality, goals, secrets and plot hooks. | C8 "Every", as the Guide says it elsewhere |
| 89 | tab row: Relationships | L | Ties between people, active conflicts, and linked settlements with their contacts. | KEPT | (same) | tested |
| 90 | tab row: Daily Life | L | Wealth level, diet, crime, safety. What it feels like to live here. | REWRITTEN | Wealth, diet, crime and safety: what it is like to live here. | C7 "level"; one sentence |
| 91 | tab row: Traditions | L | (the label alone) | REWRITTEN | Holidays, festivals and rites, from the founding on. | O5; proved by `TraditionsTab.jsx` |
| 92 | tab row: History | L | Generated historical events that explain current conditions. | REWRITTEN | Past events that explain how things stand now. | W6 "Generated"; pen 29 |
| 93 | tab row: Rumors & News | L | (the label alone) | REWRITTEN | What this settlement has heard of the wider realm. | O5; proved by `RumorsTab.jsx` |
| 94 | tab rows: War, Faith | L | (the labels alone) | GONE | (not named) | S(ix): the owner's word, hidden behind their switch until ready, so the Guide names neither. The list keeps both ids, which mirror the dossier's groups |
| 95 | tab rows: DM Notes, AI Notes | L | (the labels alone) | REWRITTEN | Your notes on the settlement. / What narration should know about your campaign. | O5; proved by `NotesTab.jsx` |
| 96 | tab rows: Chronicle, Versions | L | (the labels alone) | REWRITTEN | Every event that has touched the settlement, newest first. / Earlier versions of a saved settlement, and a way back to one. | O5; proved by `ChronicleTab.jsx` and `VersionsTab.jsx` |
| 97 | h3 | L | In the Library | REWRITTEN | Use the Library and the Gallery | G1; pen 31: the rows reach the Gallery too |
| 98 | row: Share | P (what a share shows) | Public dossiers appear in the gallery. Your name and email stay private. Mark Canon before sharing the dossier publicly. An unlisted link is for your players. It stays the same for as long as this settlement exists, and it always shows your latest changes. A settlement can be listed in the gallery and have an unlisted link at the same time. | HELD | DRAFT: To share a saved settlement, press "Share" on its page. Once listed, it appears in the Gallery; your name and email stay private. An unlisted link is for your players: it stays the same while the settlement exists and always shows your latest changes. A settlement can be listed and have an unlisted link at once. | D 11: what a share shows. The draft names the press by the owner's word (S(ix), "Share"); it drops "Mark Canon before sharing" only if the chair rules the panel's own sentence is no longer printed. Each sentence today is the panel's own, pinned to it |
| 99 | row: Search and filters | I | Search matches the names of settlements, NPCs and powers. Under Filters, Pending edits shows settlements edited since they were canonized, Has neighbours those linked to a neighbour, and In crisis those in a vulnerable or critical health band. | REWRITTEN | Search finds settlements, NPCs and powers by name. Under "Filters", "Pending edits" shows settlements edited since they were canonized. "Has neighbours" shows linked ones, and "In crisis" those whose health is vulnerable or critical. | W11 (reader 1's cure); W6 "band" (the pen: "in danger" was wider); each control as the Library prints it (`LibraryToolbar.jsx`) |
| 100 | row: Canonize | I | Canonize a draft from its More actions menu in the Library. Canon locks its NPC and power names and starts its campaign timeline. | REWRITTEN | In the Library, press "Canonize" in a saved settlement's "More" menu. Canon locks its NPC and power names and starts its campaign timeline. | 4b: in the Library it is a saved settlement, not a draft; "More" is what the control prints ("More actions" is its spoken name); C6 one word, "Canonize" |
| 101 | row: Import | I | In a campaign folder's Books and export menu, Import reads notes you paste or upload, an event to a line, and proposes an event for each; you confirm each one before it joins the chronicle. It also compares ... before anything is applied. | REWRITTEN | In a campaign folder's "Books and export" menu, "Import" reads notes you paste or upload, one event a line. You confirm each event before it joins the Chronicle. It also compares settlements from an earlier SettlementForge export with the campaign, and you choose what happens to each. | W11: 33 words cut in two; C7 "and proposes an event for each" says the next clause; "before anything is applied" says "you choose" again |
| 102 | row: Gallery listing | I | To change a listed settlement's cover image, description, tags or visibility, or to remove it from the gallery, open Manage gallery from its dossier or its gallery page. A cover image is dropped on its box or chosen from a file, then cropped to a landscape cover. | REWRITTEN | To change a listed settlement or remove it from the Gallery, open "Manage gallery" from its dossier or its gallery page. There you set its cover image, description, tags and visibility. Drop a cover image on its box or choose a file; it is cropped to landscape. | W11 (32 words); the verb first |
| 103 | row: Reports | I | Report, on a gallery page or beside a comment, sends a reason and any notes you add for review. | REWRITTEN | On a gallery page or beside a comment, "Report" sends your reason and any notes for review. | the place first (h); C7 "you add" |
| 104 | row: Export PDF | L | Print-ready settlement briefing. Cover page, index, relationship diagram, NPC cards, and economic appendix. | REWRITTEN | A printable dossier: a cover, an index, a relationship diagram, NPC cards and an economic appendix. | 4b: its file is a "dossier"; one sentence |
| 105 | row: Session mode | I | Among a saved settlement's actions, Session mode shows its dossier for play at the table. Esc returns to the dossier. | REWRITTEN | Among a saved settlement's actions, "Session mode" shows its dossier for play. Esc leaves it. | C7 "at the table": play is at the table; U(b) |
| 106 | h3 | L | On the Account page | REWRITTEN | Manage your account | G1 |
| 107 | row label | L | Login and security | REWRITTEN | Security | 4d: the Account's section is "Security", as its tab says (`AccountNav.jsx`) |
| 108 | its line | I | Any provider linked there signs you in, and the sign-in screen can also email you a sign-in link. If you lose a device, Sign out everywhere ends every session. | REWRITTEN | Any provider linked there signs you in, and the sign-in screen can also email you a link. If you lose a device, "Sign out everywhere" signs you out on every device. | U(b); pen 36: "sign-in" said once; "session" is the table's word |
| 109 | row: Recovery questions | I | Set two questions there, and a forgotten password can be reset by answering one of them. | REWRITTEN | Set two questions. If you forget your password, answer one to reset it. | one point a sentence; pen 37: the verb, "there" struck as in row 110 |
| 110 | row: Email preferences | I | Choose there which of the optional emails you receive. | REWRITTEN | Choose which of the optional emails you receive. | C7 "there": the row's label is the place |
| 111 | row: Redeem a code | P (money) | Under Subscription, enter a code to check it before you choose a purchase. An accepted code goes with that purchase to checkout. | HELD (the words), the quote built | Under "Subscription", enter a code ... (same) | a promise about money (D 11): what a code does at checkout. Only U(b)'s quotation marks are built. DRAFT: Under "Subscription", enter a code to check it. An accepted code is applied at checkout to the purchase you then choose. |
| 112 | row: Profile image | I | An image you upload is cropped to a circle. | KEPT | (same) | tested |
| 113 | row label | L | Customer Support | REWRITTEN | Support | 4d (out: "Customer Support"); the Account's tab word |
| 114 | its line | I | A question the FAQ there does not answer goes in a new ticket. | REWRITTEN | Ask anything not answered there in a new ticket. | C8: "FAQ" is an abbreviation the tab does not print; pen 38: the reader's verb |
| 115 | row label | L | AI provider and keys | REWRITTEN | AI & keys | the Account's tab word (`AccountNav.jsx`) |
| 116 | its line | I | A key that does not start with sk-ant- can still be saved. Save & verify checks it. | REWRITTEN (the quotes) | A key that does not start with sk-ant- can still be saved. "Save & verify" checks it. | tested, every word kept: "sk-ant-" is what the reader reads on the key (C8, the exact over the near); U(b) |

### Section 4, `#faq`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 117 | h2 | L | Frequently asked questions | REWRITTEN | Look up plans and billing | G1; the anchor `#faq` stays, where every old link lands |
| 118 | its line | L (a pointer) | (none) | REWRITTEN (added) | Pricing answers the common questions. | U(d) RULED: the plans' questions leave the Guide, not moved by me; the pointer says where they are (the plans' page prints its "Questions" at its foot) |
| 119 | its line | L | Your plan, credit balance and billing portal are on your Account page. | KEPT | (same) | tested; pen 41 kept: the Account's control opens the billing portal, the exact thing |
| 120 | six questions and answers (`accountFaq.creditGrant`, `cancelAnytime`, `refundWindow`, `founderLifetime`, `galleryPrivacy`, `aiOrSim`) | P, I | How does the free first Narrative work? ... Does SettlementForge use AI to write my settlement? (and their answers) | GONE (from the Guide alone) | (not printed by the Guide) | U(d) RULED: the plans' questions and the account of why the thing works leave the Guide (O7, O4, W6 "deterministic simulator"). The keys are the Account page's and are not changed; the Account still prints them. Listed for the chair: "Export to gallery", "Narrative Refinement" and "tier" in them are words of the one list's out list, the Account's to cure |

## Part 2: the letters (START-STRICT-PASS F 14; the floor of CURES LOOK 1's unit (12))

Measured on the running page at 1,440 and at 390, every piece of text on the Guide's sheet with its size, its ink and
the ground it stands on (the sheet's paper, rgb(247, 240, 228)):

| size | ink | contrast | what |
|---|---|---|---|
| 32 px (28 at 390) | rgb(27, 20, 8) | 16.12 | h1 |
| 22 px | rgb(27, 20, 8) | 16.12 | h2 |
| 18 px | rgb(27, 20, 8) | 16.12 | h3 |
| 18 px | rgb(74, 59, 34) | 9.56 | the deck |
| 16 px | rgb(74, 59, 34) | 9.56 | the prose, the rows' lines |
| 16 px | rgb(44, 34, 16) | 13.80 | the rows' labels, the links |
| 16 px | rgb(92, 70, 27) | 7.90 | the closed door's mark |
| 14 px | rgb(44, 34, 16) | 13.80 | "In this guide" (a label) |
| 16 px | rgb(139, 46, 46) | 7.33 | after the build: the dossier's four group labels in small capitals (the Guide's own `.guide-caps`, the rubric ink) |

NOTHING ON THE GUIDE'S SHEET IS UNDER THE FLOOR, before or after, at either width: every sentence at 16 px, every
label at 14 px or more, every ink at 7.90 to 1 or better. No size and no ink is changed.

## Part 3: lines on the page that are another's

| # | Where | Line | Whose | Note |
|---|---|---|---|---|
| O1 | the header, its painted words and its sign-in control | Create, Library, Realm, Compendium, Gallery, About; Sign In | unit J's; the painted words the owner's alone (S(iv)) | the Guide names "Create" and "Library" as the header prints them |
| O2 | the footer | Pricing, Feedback & support, Terms, Privacy, Guide, Roadmap | unit J's | the Guide's row 73 names "Feedback & support" as the footer prints it |
| O3 | the floating scroll controls | (the arrows; "Back to top", "Jump to bottom") | unit J's; kept wordless by the owner | they are the page's way back to its top (reader O6): the Guide adds no "Back to contents" of its own |
| O4 | the controls of a settlement's page the Guide names | "Overview", "NPCs", "Power", "Relationships", "Open Tonight", "Save to Library", "Link a Neighbouring Settlement", "Edit Names", "Session mode", "Mark Canon" (in row 98) | a settlement's page (A 2) | named as printed today; "Link a Neighbouring Settlement" and "Edit Names" keep their capitals and British spelling there, which T-48 2 (a) and 4h would change: listed for the chair, not changed |

## Part 4: unreachable on the running page (behind a shut door), listed and not built

| Where | File | Door |
|---|---|---|
| Section "The living world" (`#the-living-world`), its line and `LivingWorldTab` whole | `HowToUse.jsx`, `howto/LivingWorldTab.jsx` | the Realm |
| The World Map step in "Group and rename settlements" | `HowToUse.jsx` | the Realm |
| The group "The Realm's map", its four rows | `HowToUse.jsx` | the Realm |
| The DM Screen row's form with the letter and the Auspice | `HowToUse.jsx` | the Realm |
| The custom content paragraph, its link "My Custom Content": BUILT as "Custom content", by the chair's ruling X-12 2 (j) (STRICT E row 153, the section's word as that lane prints it; register row added); the rest of the paragraph unchanged | `HowToUse.jsx` | custom content |

## Part 5: the guard (U(c))

`tests/lint/guideControls.guard.test.js` reads every word the Guide puts in quotation marks (its `<Q>` in
`HowToUse.jsx`) and every Compendium link's word, and finds each in the file that prints it, as a literal of that file's
source. `GUIDE_CONTROLS` in `HowToUse.jsx` names that file for each word. Its register,
`tests/lint/guideControls.register.json`, lists the words that stand on another lane until the join, each with its
lane; a registered word must still be absent from its file on this tree (so the row leaves when its lane joins), and
the register's size only shrinks. At this table's push the register holds:

| word | printed by | lane |
|---|---|---|
| Trade route | `ConfigurationPanel.jsx` | `lane/strict-c-2026-12-16` (row B18) |
| Forge a settlement | `GenerateWizard.jsx` | `lane/strict-c-2026-12-16` (row B36) |
| Nearby resources | `ConfigurationPanel.jsx` | `lane/strict-c-2026-12-16` (row A8) |
| Settlement stress | `ConfigurationPanel.jsx` | `lane/strict-c-2026-12-16` (row A16) |
| Size and region | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 24) |
| Magic and religion | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 26) |
| Living world | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 28) |
| Stress and stability | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 27) |
| Neighbors | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 29) |
| Custom content | `CompendiumPanel.jsx` | `lane/strict-e-2026-12-16` (row 31; the link behind the shut door, X-12 2 (j)) |

## Part 6: the second pen

One helper of mine that wrote none of it read the table against sections C and E, given this table and
START-STRICT-PASS and nothing else. It made 45 marks and listed 18 rows as less true. Each answered (T taken, K kept):

1 T (row 2). 2 T (row 4 GONE). 3 T (row 6: the landmark named by its visible label). 4 T in part: "once you buy its
PDF"; "Wanderer" for "a free account" (4c: the plan's name where a plan's name belongs; the clause stays HELD). 5 T
(row 23). 6 T (row 31). 7 T (row 32). 8 T (row 33, narrowed). 9 K (row 35: the claims test binds the words; a cause
and a possibility). 10 T (row 36). 11 T (row 40; "several stresses can apply at once" in place of either "compound"
or "combine"; row 60 keeps "combine"). 12 T (row 41). 13 T (row 42). 14 K: the relationship and slider names are
options a reader reads, not controls a reader presses; "Basic" and "Advanced" are the two modes' own buttons, so
quoted. 15 K in part (row 47): its opening stays, the sentence the chair's ruling of 11:22 UTC on 2026-12-14 names;
"both" put back. 16 T (row 48, "people and powers"). 17 T (row 50). 18 T (row 56 KEPT whole). 19 T (row 64). 20 K,
TO THE CHAIR: whether linking needs Cartographer is not proved from the code I read (the link's toggle sits under the
saved page's editing card); rows 44 and 65 stand as they stood, neither widened. 21 T (row 69). 22 K (row 70: the comma
parts two things). 23 T (row 73). 24 T (row 75). 25 K (row 77: "reading" is the Foundations tab's own word for its
measures). 26 T (row 79). 27 T (row 83). 28 T in part (row 91: "from the founding on"). 29 T (row 92). 30 T (row 95).
31 T (row 97, "Use the Library and the Gallery"). 32 T in part (row 100: the place first; "campaign timeline" kept, not
proved to be the Chronicle). 33 T (row 101, "Chronicle"). 34 T (row 102). 35 T (row 105). 36 T (row 108). 37 T (row
109). 38 T (row 114). 39 T in part (row 117: "Look up plans and billing", a verb by G1, and no promise of answers here).
40 T (row 118, "Pricing answers the common questions."). 41 K (row 119). 42 T (rows 22 and 34: one line, counted once,
at row 34). 43, 44, 45 T (the three HELD drafts).
THE LESS-TRUE LIST: rows 2, 23, 31, 33, 36, 40, 41, 46, 47, 48, 75, 83, 98 (draft), 99, 102 and 117 cured as above; row
42 answered in its row (the old grammar already tied the clause to the one forced below its size); rows 44 and 65 to
the chair (mark 20).
