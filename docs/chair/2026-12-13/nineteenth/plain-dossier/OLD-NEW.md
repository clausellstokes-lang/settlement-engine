# PLAIN DOSSIER 1: OLD BESIDE NEW (the owner's list)

Every sentence and every mark this lane changes on a settlement's page and in its exports, old beside new, by place, in
the order a visitor meets it. Each line is the owner's to strike: a struck line goes back to its old words in one
commit.

## UNIT 2: THE APP'S ROWS ON A SETTLEMENT'S PAGE (rows D1 to D25)

### The bar above a settlement, and its narrative

| where | old | new |
|---|---|---|
| the button to the narrative, its tooltip | Narrative Refinement Layer. Turns the simulator output into prose that feels specific to this settlement. Uses credits. | Narrative Layer. Uses credits. |
| the view switch | View Raw Simulation | View without narrative |
| the regenerate button, its tooltip | Regenerate the Narrative Layer from the simulator output. Spends 5 credits. | Regenerate the narrative: 5 credits. |
| the line beside "Narrative Layer" | Turns the simulated dossier into prose your players will hear at the table. | (gone) |
| the confirm before a regenerate | This discards the current narrative prose and generates a new one, spending 5 credits. The raw simulation is unchanged. | This replaces the current narrative, for 5 credits. |
| an error when the connection fails | The simulator could not be reached. Check your connection and try again. | Could not connect. Check your connection and try again. |
| the first-save gift card, its head | Welcome credit · on us | One free narrative |
| the first-save gift card, its title | Try the Narrative Layer once. | (gone) |
| after an event, the choice not to regenerate | Continue with raw simulation | Continue without narrative |
| its line | No credits spent. The dossier shows the raw simulation until you regenerate later. | No credits spent. |

### How it was made (the drawer, and its rail on a shared page)

| where | old | new |
|---|---|---|
| the button, its tooltip, the drawer's head, the rail's head | How this was simulated / See the stages and decisions that built this settlement | How it was made |
| under the head | The same choices and seed rebuild the same settlement. Open a stage to see what it decided and why. (on a shared page: Every stage leaves a record. Open one to see what it decided and why.) | (gone, both) |
| the legend | Procedural step / Narrative refinement | Worked out / Written with AI |
| while it opens | Opening the simulation record… / Loading simulation record… | Opening… |

### A saved settlement's page

| where | old | new |
|---|---|---|
| the narrative mark, its tooltip | This save has a narrative refinement or daily-life prose layer atop the simulated facts. / This save has no narrative layer. The raw simulator output is shown. | Narrative added / No narrative |
| "Revert to Raw", its tooltip | Clear the narrative refinement and daily-life prose on this save, returning it to the raw simulator output. Chronicle history is preserved. | Removes the narrative. |
| "Edit (Cartographer)", its tooltip and its hint | Manual editing is a Cartographer feature. Click to upgrade. | Cartographer |
| "Export Dossier", its tooltip | Choose Draft Brief / Canon Dossier / Timeline Packet. | Export |
| renaming, when the settlement is canon | Names of people and powers are locked once this settlement is canonized. Reset it to draft (Phase badge above) if you need to rename them. | Names are locked in canon. Return it to draft to rename. |
| renaming, under the names | Renaming updates this settlement's JSON export and any linked neighbour references. Press Enter or click Save to confirm. Escape to cancel. | (gone) |
| the neighbours' figures | These figures inform your reading. The simulation does not apply them. | For reading only. |
| a state's tile, its tooltip | Volatility: Critical. Click for details. | Volatility: Critical |
| the timeline, empty | Apply an in-world event to start the campaign timeline. Founding history lives in the History tab. | No events yet. |
| a lapsed intention | (its reason) Left as-is, the tick will refuse it visibly. | (its reason) |
| versions, a snapshot's line | · 2 deterministic repairs recorded | · 2 repairs |
| versions, after one pick | Pick a second snapshot to compare. | (gone) |
| versions, a comparison with no stored settlement | One of these entries carries no stored settlement, so there is nothing to compare. Snapshots taken from this tab always carry one. | No stored settlement to compare. |

### The tabs

| where | old | new |
|---|---|---|
| Institutions and Crisis, the button that drops the DM's edit | As the engine has it | As recorded |
| Notes, under the box | Type freely. Save this settlement to keep your notes with it. | Notes are kept when the settlement is saved. |
| a person's card in the workbench | A character's secret can be hand-written on their card. Goal, personality, and role stay engine-managed for now. The NPC controls rewrite them, which would silently overwrite your text. | Only the secret can be edited here. |
| a pending change's preview | Partial projection. Known queued changes are shown, but some consequences are not simulated. | Partial preview. |

### The table view, the Interview, the analyst

| where | old | new |
|---|---|---|
| the table view, at its foot | Tap outside or press Esc to close | (gone: the close button is the control) |
| the Interview, a player's question box | Ask something safe to share with the party… | Ask a question… |
| the analyst, a claim with no source | ◇ the engine does not record this | ◇ Not recorded |
| the analyst's proposal mark | PROPOSED: the engine writes canon | PROPOSED |

### The institutions' picker (in Fine-tune)

| where | old | new |
|---|---|---|
| the out-of-tier group | These institutions are excluded by default. Click to force-include. Contradictions will appear in the Viability tab. | Excluded at this size. |
| an out-of-tier institution, its tooltip | Out-of-tier (city tier). Click to force include | Out of tier |
| one forced across tiers, its tooltip | Cross-tier forced. Click to remove | Forced across tiers |
| the line beside the picker | A house you require is placed as asked, unless the world's rules refuse it. The town's other text may not mention it, a house forced below its usual size keeps its own description, and two houses that normally exclude each other both stay. | (gone from the picker; the Guide says it, below) |

### The Guide (ruling (n))

| where | old | new |
|---|---|---|
| Advanced mode, the institutions section, a new tip | (none) | A forced institution is placed unless the world's rules refuse it, and one forced below its usual size keeps its own description. The settlement's other text may not mention it, and two institutions that normally exclude each other both stay. |

### Stand, read

- The staff's own checks on the Viability tab ("Generator checks (staff)") print only to an elevated viewer, never on
  the players' view or a shared page: read in the code. They stand.
- "Roughly N from marching." is the town's own content. It stands.
- "A new figure rises to fill the vacuum left by (name)." is the town's own voice. It stands.

## UNIT 3: THE FORM'S MARKS (part B), each shown as the measure's towns print it

| sort | where | old | new |
|---|---|---|---|
| 3 | Crisis tab, a role row | instigator: an outside hand, unnamed / collaborates: no power gains | Instigator: an outside hand, unnamed / Collaborates: no power gains |
| 3 | the Foundry export, a person's page | Role: the miller | Role: The miller |
| 4 | Crisis tab, a power's stake | Religious Authorities loses · its own people feel the crisis first | Religious Authorities loses: its own people feel the crisis first |
| 4 (TAKEN BACK, not built) | Power tab, under "who runs", a boost (and its new-look twin) | Merchant Guilds · a little stronger than its own members make it | Merchant Guilds, a little stronger than its own members make it |
| 6 | History tab, an event's age | 13y ago / 1y ago | 13 years ago / 1 year ago |
| 6 | History tab, a dot's tooltip on the timeline | Disaster - 13y ago · still relevant today | Disaster, 13 years ago, still relevant today |
| 8 | Faith tab, under the faith's line (every view of the page) | The faith's god and the name of its house of worship are yours to set. | (gone from the page; the DM's PDF keeps it; nothing added to the Guide, since setting a god stands behind the closed custom content page) |
| 11 (TAKEN BACK, not built) | Power tab, a power's row (and its new-look twin) | 100 | Power 100 |
| 12 | an institution's card, "Processes" | Grain → bread, Grapes → aged wine, Livestock → leather goods | Grain into bread, Grapes into aged wine, Livestock into leather goods |
| 14 | an institution's card, a chip beside its head | SERVICES Services offered | Services offered |
| 14 | History tab, the type beside an event's name | The Occupation Occupation | The Occupation |
| 15 (TAKEN BACK, not built) | Power tab, a power's member line (and its new-look twin) | ↳ 1 member · first Felix Brauer | ↳ 1 member · Felix Brauer, first in standing |
| 16 | an institution's card, a list cut short | ..., Livestock → leather goods, +2 more | ..., Livestock into leather goods, and two more |
| 20 | the Foundry export, Overview | Population: 21400 | Population: 21,400 |

## PLAIN DOSSIER 2, UNIT 2: THE REST OF A SETTLEMENT'S PAGE (part A)

### The bar above a settlement, and its narrative

| where | old | new |
|---|---|---|
| the view switch, its tooltip (both ways) | Switch to the raw generated data (no AI polish). No credits used. / Switch to the AI-refined view. No credits used. | No credits used. |
| the first-save gift card, under its head | It turns this town's facts into prose your players can hear, the difference between a sheet and a session. | (gone) |
| How it was made, the drawer's eyebrow | Behind the curtain | (gone; the head "How it was made" stands alone) |

### A saved settlement's page

| where | old | new |
|---|---|---|
| the export sheet, the two choices | Raw Simulation / AI-Enhanced | Without narrative / With narrative |
| the export sheet, under the choices | Exports the raw simulation. Your AI narrative stays out of this file. / Exports the narrated dossier. Canonical facts are preserved. | (gone: the choice's own label says it) |
| the export sheet, under "Foundry VTT Module" | A module zip: the dossier as journal pages. Extract into Foundry's Data/modules and enable. The journals import on first load. | A module zip: the dossier as journal pages. (the steps stand in the module's own README, ruled their home) |
| what changed after an event, when nothing moved | The causal substrate held steady. No variable moved. | Nothing changed. |
| the chronicle, the "Full" chip's tooltip | Full snapshot retained. Open Read full to re-read the whole narrative. | Full snapshot retained. |
| the chronicle, the "Summary" chip's tooltip | Thesis kept, the full snapshot rotated out. Summaries hold the through-line, not the full prose. | Thesis kept, the full snapshot rotated out. |

### The tabs

| where | old | new |
|---|---|---|
| Economics, under the trade roads' movement | Live movement on the trade roads: a drift on top of the settlement's founding trade profile, not a replacement for it. | (gone; the block's own label "measured now" stands) |

### The workbench and its changes

| where | old | new |
|---|---|---|
| a record with no cause | No recorded cause is attached to this dossier record. SettlementForge will not infer one from correlation. | No recorded cause. |
| a power renamed, once queued | Queued for review. Commit it from the Change Dock. | Queued for review. |
| a text edited, once queued | Queued for review. Commit it from the pending changes bar. | Queued for review. |
| a pending change's preview, the full kind | Bounded projection. This uses the queued intents and current read model; commit has not run. | Preview. Not yet applied. |

### An in-world event

| where | old | new |
|---|---|---|
| adding an NPC, "Minor", its hint | Flavor only. No engine effect | Flavor only |
| a death, a minor NPC's importance, its hint | Minor. No engine effect. | Minor. Flavor only. |

### The Interview

| where | old | new |
|---|---|---|
| the question box, after a first answer | Ask a follow-up… (it remembers what you already asked) | Ask a follow-up… |

### The Surveyor (its workshop on a settlement's page)

| where | old | new |
|---|---|---|
| custom content, what was asked and cannot be made | Asked for, but the engine has no registered rule | Asked for, but not supported |
| an autonomous run, the same | Asked for, but the engine cannot express it | Asked for, but not supported |
| an autonomous run, the nudges' head | Proposed nudges: raise conditions, the simulator decides | Proposed nudges |
| a recap with no change in it | Nothing in that recap is a change the engine records. | Nothing in that recap can be recorded. |

### Read, and stand

- The Viability tab's "isolation-support capacity": read where it stands; the tab already prints the person's label
  "Supply in isolation" and the corpus's sentence. Nothing to build.
- The Session Ledger's "Kept verbatim on the receipt. Flavor only: the engine does not read it." is a ruled line
  (RULED-4, DS4, the seventeenth chair's words wave): it stands.
- The pricing ladder's "plus the living simulation" is the product's own name on a promise with a price, on selling's
  ground: it stands, named for the plain build's lane.

## PLAIN DOSSIER 2, UNIT 3: THE MEASURE'S RENDERED ROWS ON THE DOSSIER (N-110 point 5 (b)), AND ONE WORD FOR ONE THING (part D)

### The rendered rows, as the chair ruled them

| where | old | new |
|---|---|---|
| the War tab, while the Realm is closed (every view) | From here you raise Radhakot's troops, send them out, call them home, and read what they report back. Under development | Under development (the mark alone; with the Realm opened the teaser is as before, as the doors promise) |
| Versions, a snapshot's date (and a comparison's) | Save · Dec 14, 26, 02:30 AM | Save · Dec 14, 2026, 02:30 AM |
| the Overview's identity line | Village · 264 pop. | Village · population 264 |
| the summary's head, and its copied text | VILLAGE · 264 POP. · ... / Village · Pop. 264 · ... | VILLAGE · POPULATION 264 · ... / Village · Population 264 · ... |
| a saved settlement's name, its rename pencil | Warmfeld✎ (the pencil read as a letter of the name) | Warmfeld (the pencil still shows on hover and focus, drawn by the style sheet, no letter of the name) |

### One word for one thing

| where | old | new |
|---|---|---|
| the first-save gift card, its button | Narrate this town | Narrate this village (the settlement's own size, by the product's one helper; "settlement" where the size is unknown) |
| Overview, a section's head | What the town is living through | What the settlement is living through |
| Overview, a section's head | The place | The settlement |
| Power, the head | Who runs this place? | Who runs this settlement? |
| Institutions, the foot group's head | The fabric of the place | The fabric of the settlement |
| Economics, a settlement with no name | This place | This settlement |
| the state bar, Resilience's tooltip | Can the place absorb shocks? | Can the settlement absorb shocks? |
| renaming, a name already used (four refusals) | ... how this town names ... / ... in this town's text ... | ... how this settlement names ... / ... in this settlement's text ... |
| renaming, a name held by the settlement itself | this town | this settlement |
| Services, empty | Generate a settlement to see available services. | Forge a settlement to see available services. |
| Viability, empty | No coherence data available. Generate a settlement first. | No coherence data available. Forge a settlement first. |
| NPCs and History, the button | ↺ Reroll | ↺ Regenerate |
| the edit button's tooltip (two places) | Edit dossier prose. Edited NPCs survive a reroll. / Edit dossier prose in place. Edited NPCs survive a reroll; the AI overlay passes them through. | Edit dossier prose. Edited NPCs are kept when NPCs are regenerated. / Edit dossier prose in place. Edited NPCs are kept when NPCs are regenerated. |
| the hand-edited mark's tooltip | This dossier contains hand-edited prose. An edited NPC survives an NPC reroll; the AI overlay passes edits through verbatim. | This dossier contains hand-edited prose. Edited NPCs are kept when NPCs are regenerated, and the narrative keeps edits as written. |
| the Surveyor's receipt | Reproducible: engine 1.2 | Reproducible: version 1.2 |
| editing, an off-stage counterparty | A counterparty off-stage is a name the table keeps, never a world the simulation carries. | An off-stage counterparty is a name only, not a settlement. |
| Institutions, who an institution backs | Who this house stands behind. Your choice replaces the original. | Who this institution stands behind. Your choice replaces the original. |
| those without a place, empty | Everyone here belongs to one house or another. | Everyone here belongs to one institution or another. |
| an event adding an NPC, the secret's hint | Known only to the GM | Known only to the DM |
| the Surveyor's standing instructions, its example | e.g. favor diplomacy; never resolve a named character's fate… | e.g. favor diplomacy; never resolve a named NPC's fate… |
| NPCs, the head and its empty state | 12 Key Figures / No key figures are recorded for this settlement. | 12 Key NPCs / No key NPCs are recorded for this settlement. |
| a successor's card, a person with no office | Notable figure | Notable NPC |

### Read, and stand (a word in another sense, or the town's own voice)

- "Town" in the size badge; "Roll another" (a field's next choice, not a settlement); "{actual} of {max} characters"
  and "These characters will not print" (letters).
- The faith tab's lines of the settlement ("most of the town", "The town lives by its god's creed.") and the War
  tab's "The town under arms." and "as this town believes": the dossier's own reading of the town, its voice. They
  stand.
- "Generator checks (staff)": printed to staff alone (D16). It stands.
- The pricing ladder's "living simulation": the product's name on a promise, on selling's ground. It stands.
- The Library's "your towns" (the campaign folder): the plain rest's lane.

## PLAIN DOSSIER 2, UNIT 4: THE EXPORTS (part C with part D), each row by the ruling its tab took

### The printed dossier

| row | where | old | new |
|---|---|---|---|
| E5 | Relationships, a settlement with no links | This settlement is not yet linked to any neighbours, conflicts, or shared NPCs. Use the Settlements panel to build a network. | This settlement is not yet linked to any neighbours, conflicts, or shared NPCs. |
| E6 | NPC Quick Reference, its legend | Everyone named in the dossier, on one page; the number beside each name is how much power they hold, and the warmer its colour, the more. Full sheets in chapter 13. | Number: power held. Warmer colour: more power. Full sheets: chapter 13. |
| E7 | Timeline, its head line | What has happened here since your campaign began. | What has happened here since the campaign began. |
| E8 | History & Founding, the age, an event's age, the axis | 299y old / 13y AGO / Founding (-299y) / 0y after founding | 299 years old / 13 years ago / Founding (299 years ago) / 0 years after founding (one year reads "1 year") |
| E9 (TAKEN BACK, not built) | Overview's food bar and Economics & Trade (a city, a metropolis) | Needed 15128 / Produced 7834 | (unchanged: the parity holder `foodFiguresEverySurface` holds the PDF's figure equal to the tab's, which prints it bare; built only with the tab's row together) |
| E10 | NPC Quick Reference's column head; Notable NPCs' pills | PWR / PWR 10 | POWER / Power 10 (the column, 38pt wide at 7pt, holds the word) |
| E11 | the contents page, a chapter's note | systems / narrative + raw / state + substrate / 4-dim snapshot / what players can buy | at a glance / with narrative / state in full / four measures / what can be bought |
| E12 | Resources & Production | Commodities available · processed/refined in this settlement | Commodities available · processed or refined in this settlement |
| E15 | the cover, canon only | DATE December 14, 2026 | PRINTED December 14, 2026 (measured: the date is the day the file is made, by the clock, in the month's own name; the measure's "2026-12-14" was its own harness's) |

### The file for a virtual tabletop

| row | where | old | new |
|---|---|---|---|
| F1 | a person's page | Secrets (GM only) | Secrets (DM only) |
| F4 | Foundry's notice when the import fails | SettlementForge: journal import failed - see console. | SettlementForge: the journal import failed. Reload the world to try again. (the console's own line stands) |
| F6 | the module's README, whole | # SettlementForge (a long dash) {name} / A Foundry VTT module carrying this settlement's dossier as a multi-page journal entry, exported from SettlementForge. / Install: 1. Extract this zip into your Foundry `Data/modules/` directory (it contains the `{id}/` folder). 2. Enable the module in your world (Game Settings → Manage Modules). 3. As GM, confirm the one-time journal import prompt. / Manual fallback (no module install): Create a Journal Entry in your world, right-click it in the sidebar → Import Data, and select `data/{file}` from this archive. / Re-exporting after the world changes: The loader skips the import while journals from this module exist in the world. To re-import a fresh export of the same settlement and variant, delete the previously imported journal entry (or its folder) first, then reload the world. / Compatible with Foundry VTT v11 (a dash) v13. Content is plain journal pages (markdown): no game-system dependency. | # SettlementForge: {name} / This settlement's dossier as Foundry VTT journal pages. / Install: 1. Extract this zip into Foundry's `Data/modules/` folder (it holds the `{id}/` folder). 2. Enable the module in your world (Game Settings → Manage Modules). 3. Open the world as the DM and confirm the import prompt. / Without the module: In your world, create a Journal Entry, right-click it in the sidebar → Import Data, and select `data/{file}` from this zip. / Importing again after a change: Delete the journal entry this module imported (or its folder), then reload the world. / Foundry VTT v11 to v13. Plain journal pages; no game system needed. |

### The printed dossier, one word (part D)

| where | old | new |
|---|---|---|
| Overview, the woven block's head | The place | The settlement |

### Stand, by ruling or by holder

- E1, E2, E3 stand with sort 17 (the vintage in the doors' own form).
- E4 STANDS in the DM's own PDF: its holder is `tests/components/faithTabChurch.test.jsx` ("the print chapter carries
  the same line and no denial"), which keeps the line at the print position `faith.hint` under the ruling SW-6 R5.
- E13: "NEED" stands as a label. "Essential Religious" and its kin: NOT LOCATED in the time of this seat (the measure
  found no source line; it is composed); named, not built.
- E14, E16, F2, F3 (built by PLAIN DOSSIER 1), F5, F7, C1, C2 stand. The plain file is not touched (ruling (c)(i)).
