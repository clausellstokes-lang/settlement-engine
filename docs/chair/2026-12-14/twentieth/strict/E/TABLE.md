# STRICT E: the Compendium's frame, the table (STRICT E 1, 2026-12-16)

Surface: `/compendium` (the first page), every section page's frame (`/compendium/<section>`), an entry page's frame
(`/compendium/<entry-id>`), the custom content page (`/compendium/custom`) and every head (the tab's title and the
description). Measured on the running page at 1,440 and at 390, every fold open and shut, on the base
`eafdbfab9d96666a04d208396e4716a8e28afa3b`. The page prints the same lines at both widths and in every plan: no line
differs by width, sign-in or plan.

NOT THE PASS'S (start file; START-STRICT-PASS A 2): THE CATALOGUE'S ENTRIES, their names and their texts, wherever the
frame prints them (an institution, an archetype, a ladder and its levels and its blurb, a stress, a relationship, an
operation, a system, a preset, a variable, a pressure, a calamity kind, a culture, a deity axis, the hard-coded entry
lists of `CatalogTabs.jsx` and `CatalogHubs.jsx`, and the notes that `compendiumData.generated.js` carries). Part 3 lists
the catalogue lines where the reader would meet the machinery's words, for the chair, changed by no one here.

## Counts

| | lines |
|---|---|
| Lines in the table (part 1) | 153 |
| KEPT | 49 |
| REWRITTEN | 100 |
| GONE | 3 |
| HELD | 0 |
| ANOTHER'S (printed by a file not mine) | 1 (row 153) |
| UNREACHABLE (behind the shut door, part 4) | listed by file, not built |

The app's own words on the surface (part 1's lines, each counted once, a line printed per row counted once, the heads
included): 1264 before, 1215 after.

The kinds: L label, A action, S state, E error with its remedy, P promise, R one reason beside a request, NONE.
The verdict's reason cites T-48 point 3 (a) "(a)", T-49 point 3 "3x" and point 4 "4x", the strict file's C 7 "C7" and
C 8 "C8", and the reader's row by its test (W5, W7, R3, ...).

## Part 1: the lines

### The first page, `/compendium`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 1 | tab's title | L | The SettlementForge Compendium | REWRITTEN | SettlementForge Compendium | C7: "The" adds nothing to a name |
| 2 | description | L | Every catalog a settlement is simulated from: tiers, institutions, archetypes, the operations, calamity, and the Living World systems. | REWRITTEN | Every list a settlement is forged from: its sizes, institutions, trade, powers, faiths, stresses, and calamities. | 3e, 4a, 4b; the chair's ruling of 04:46 UTC on row 72 (a search result's line names the concrete things, under 160 characters): the same line here, one page, one description |
| 3 | head, kicker | L | Rules and data reference | GONE | (none) | C7: a Compendium is a reference; the deck says what it holds; "data" is the maker's word |
| 4 | head, h1 | L | Compendium | KEPT | Compendium | tested: the theme's name (C10) |
| 5 | head, deck | L | How the simulator builds and runs a settlement. | REWRITTEN | How a settlement is forged, what it is made of, and how it runs. | 3e: "simulator"; 4a: the act is "forge" |
| 6 | field, visible label | L | (none: the placeholder alone) | REWRITTEN | Search the Compendium | 3g, R3: a label that stays when typed in; "whole" struck (C7, the first page is the whole) |
| 7 | field, placeholder | L | Search the whole Compendium | GONE | (none) | C7: the label says it; a placeholder that repeats it says it twice |
| 8 | field, spoken name | L | Search the whole Compendium | REWRITTEN | Search the Compendium | the spoken name is the printed label (T-48 2 (a)) |
| 9 | field, clear control's spoken name | A | Clear search | KEPT | Clear search | tested: act and object |
| 10 | drop list, an option's spoken name | L | <term> (<category>) | KEPT | <term> (<category>) | tested; the category's words move by rows 12 to 20 |
| 11 | drop list, nothing found | E | No matches for "<q>". Try a tier, archetype, institution, neighbour, route, or stress name. | REWRITTEN | No entry matches "<q>". Try the name of a size, institution, archetype, trade route, or stress. | 4b "size"; 4h American; "neighbour" struck: a neighbor's relationship is found by its own name, which "route"/"stress" do not cover either; the clear control stays beside it |
| 12 | drop list, category | L | Tier | REWRITTEN | Size | 4b |
| 13 | drop list, category | L | Trade Route | REWRITTEN | Trade route | 3c sentence case |
| 14 | drop list, category | L | Monster Threat | REWRITTEN | Monster threat | 3c |
| 15 | drop list, category | L | Magic & Religion | REWRITTEN | Magic and religion | 3c; the section's word (row 26) |
| 16 | drop list, category | L | Neighbour System | REWRITTEN | Neighbors | 4h; the section's word (row 29) |
| 17 | drop list, category | L | Living World | REWRITTEN | Living world | 3c |
| 18 | drop list, category | L | Neighbour Relationship | REWRITTEN | Relationship | 4h; one word with the A to Z's mark (row 96) |
| 19 | drop list, category | L | Living World System | REWRITTEN | System | one word with the A to Z's mark (row 96) |
| 20 | drop list, categories Economy, Stress, Archetype, Operation, Calamity, Concept, Institution | L | (as listed) | KEPT | (as listed) | tested: each the name of its kind |
| 21 | tiles' landmark, spoken name | L | Compendium sections | KEPT | Compendium sections | tested |
| 22 | group head and its landmark's name | L | The world | KEPT | The world | the owner's approved words |
| 23 | group head and its landmark's name | L | How it works | KEPT | How it works | the owner's approved words |
| 24 | tile | L | Tiers & Routes | REWRITTEN | Size and region | 4b "size"; W7, O5: the page holds the sizes, the trade routes, the monster threat and the terrain, each a fact of the region the page's own note names |
| 25 | tiles | L | Economy / Powers / Institutions / Calamity / Operations | KEPT | (same) | tested: each reads alone; "Operations" is the name its rows bear on the page and in the A to Z |
| 26 | tile | L | Magic & Religion | REWRITTEN | Magic and religion | W7, 3c |
| 27 | tile | L | Stress | REWRITTEN | Stress and stability | O5: the page holds the stresses and how a settlement's stability reads |
| 28 | tile | L | Living World | REWRITTEN | Living world | W7, 3c |
| 29 | tile | L | Neighbour System | REWRITTEN | Neighbors | W7, O5, 4h: "System" is the maker's; the page is how linked neighbors shape each other |
| 30 | tile | L | A–Z Index | REWRITTEN | A–Z index | W7, 3c |
| 31 | tile | L | My Custom Content | REWRITTEN | Custom content | W7, W10, T-48 3 (a) ("Library", not "Your library") |
| 32 | tiles' counts | L | 6, 30, 282, 4, 8, 78, 21 | KEPT | (same) | 3d: each worked out from the data, never typed |
| 33 | tile's mark | S | Under development | KEPT | Under development | the door's own words (COMMON 10) |
| 34 | the reader's R1 row: "Available at launch" 11 px | S | (not on the base: the door's mark stands in its place) | KEPT | (no line) | (v): the row is untrue of the base; to the chair |
| 35 | the reader's R2 row: the custom tile drawn as a link while marked | NONE | (a look's matter) | KEPT | (no change) | a word seat changes no look; the tile opens the door's page, so it is a link |

### Every section page's frame

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 36 | way back | A | Back | REWRITTEN | Back to the Compendium | C1, O5: names its destination; the name's form as row 6 prints it |
| 37 | path, spoken name | L | Path | KEPT | Path | tested |
| 38 | path, first link | A | Compendium | KEPT | Compendium | tested |
| 39 | path and h1 | L | (the tile's word, rows 24 to 31) | REWRITTEN | (the tile's word) | 3i: a tab's word and its page's heading are the same word |
| 40 | field, visible label | L | (none: the placeholder alone) | REWRITTEN | Search this section | 3g, R3 |
| 41 | field, placeholder | L | Search this section | GONE | (none) | C7: the label says it |
| 42 | field, spoken name | L | Search this section | KEPT | Search this section | the printed label |
| 43 | field, clear control | A | x (spoken: Clear search) | REWRITTEN | × (spoken: Clear search) | one glyph for one control, as the first page prints it |
| 44 | a search that finds nothing (every section but Institutions and Powers) | NONE | (the page shows nothing) | KEPT | (no line) | a line here is new behaviour; named in STATE as an optional follow-up, not built |
| 45 | entry page, path's last item | L | <the entry's own word> | KEPT | (same) | the catalogue's word |
| 46 | entry page, tab's title | L | <term> · SettlementForge Compendium | REWRITTEN | <term>: SettlementForge Compendium | one form with every section's title |
| 47 | entry page, description, its lead | L | <term>, a <category> in the SettlementForge Compendium. | REWRITTEN | <term> (<category>) in the SettlementForge Compendium. | the category's new words (rows 15 to 19) are not all nouns that take "a" |
| 48 | entry page, description, its second sentence | P | Every entry renders from the deterministic engine's own registries, so the reference cannot drift from what the simulator does. | REWRITTEN | Each entry is read from the lists SettlementForge itself uses, so it always matches what SettlementForge does. | 3e: "deterministic", "engine", "registries", "simulator"; the promise kept whole (the freshness test holds it) |

### The section pages' tab titles and descriptions (`src/lib/seoCompendium.js`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 49 | tiers, title | L | Settlement tiers & trade routes: SettlementForge Compendium | REWRITTEN | Size and region: SettlementForge Compendium | 3i, 4b |
| 50 | tiers, description | L | Reference for thorp through metropolis tiers, trade route effects (road / crossroads / port / river / mountain pass / isolated), and monster threat levels in SettlementForge. | REWRITTEN | Every settlement size from Thorpe to Metropolis, and what the trade route, the monster threat, and the terrain do to a settlement. | 4b; C7 "Reference for", the list said by the page |
| 51 | economy, title | L | Economy reference: SettlementForge Compendium | REWRITTEN | Economy: SettlementForge Compendium | 3i; C7 "reference" |
| 52 | economy, description | L | Prosperity, priority bands, trade, supply chains, coherence. The simulator's economic model, documented. | REWRITTEN | Prosperity, priority bands, supply chains, food, and trade: how a settlement's economy works. | 3e "simulator", "model, documented" |
| 53 | powers, title | L | Kinds of power: SettlementForge Compendium | REWRITTEN | Powers: SettlementForge Compendium | 3i: the page's heading |
| 54 | powers, description | L | Forty-plus settlement archetypes (Merchant Republic, Mage Theocracy, Frontier Outpost, Crusader Synthesis) keyed to slider + threat conditions. | REWRITTEN | Every archetype a settlement's powers can take, such as Merchant Republic and Mage Theocracy, what brings each about, and how power changes hands. | C9: "Forty-plus" is untrue (the page counts 30); "keyed to slider + threat conditions" is the maker's |
| 55 | magic, title | L | Magic & religion reference: SettlementForge Compendium | REWRITTEN | Magic and religion: SettlementForge Compendium | 3i |
| 56 | magic, description | L | How magic and religious institutions interact in the simulator: heresy suppression, arcane economy, theocratic governance, sacred goods trade. | REWRITTEN | How magic and religion shape a settlement: the deity axes, magic's level and legality, heresy, theocracy, and cultures. | 3e "simulator"; the list made true of the page |
| 57 | living, title | L | Living World reference: SettlementForge Compendium | REWRITTEN | Living world: SettlementForge Compendium | 3i |
| 58 | living, description | L | The systems that wake once a campaign advances: the causal substrate, pressures, the world pulse, the war layer, and the living pantheon. Opt-in, off by default. | REWRITTEN | The systems that run a campaign's region over the years: its measures, pressures, endgame systems, and presets. Each is off until a campaign's preset switches it on. | 3e "causal substrate"; the list made true of the page |
| 59 | stress, title | L | Stress conditions: SettlementForge Compendium | REWRITTEN | Stress and stability: SettlementForge Compendium | 3i |
| 60 | stress, description | L | Famine, siege, plague, political fracture, monster pressure: how each stress shifts institutions, powers, and supply chains. | REWRITTEN | Famine, siege, plague, and every other stress, how they compound, and how to read a settlement's stability. | the list made true of the page (it prints no "monster pressure" stress by that name) |
| 61 | neighbours, title | L | Neighbour System reference: SettlementForge Compendium | REWRITTEN | Neighbors: SettlementForge Compendium | 3i, 4h |
| 62 | neighbours, description | L | Trade partner, ally, patron, client, rival, cold war, hostile. How linked settlements modify each other's economy, military, and criminal presence. | REWRITTEN | Trade partner, ally, patron, client, rival, cold war, hostile: how linked settlements shape each other's economy, military, and crime. | C8: "modify" to "shape"; "criminal presence" to "crime" |
| 63 | institutions, title | L | Institutional catalog: SettlementForge Compendium | REWRITTEN | Institutions: SettlementForge Compendium | 3i |
| 64 | institutions, description | L | Every institution the simulator can generate, the conditions that select it, what it implies for the settlement, and how it interacts with others. | REWRITTEN | Every institution a settlement can hold, what selects it, what it brings, and how it ties to the others. | W6, 3e "simulator", 4a "generate" |
| 65 | operations, title | L | The operation registry: SettlementForge Compendium | REWRITTEN | Operations: SettlementForge Compendium | 3i, 3e "registry" |
| 66 | operations, description | L | Every operation the engine can perform, with its class (canon / macro / mechanical), scope, the receipt it leaves, and whether it can be undone. | REWRITTEN | Every change that can be made to your settlements, campaigns, and account, with its class (canon, macro, mechanical), its scope, its receipt, and whether it can be undone. | 3e "engine" |
| 67 | calamity, title | L | Calamity reference: SettlementForge Compendium | REWRITTEN | Calamity: SettlementForge Compendium | 3i |
| 68 | calamity, description | L | The one unified calamity mechanic, its cosmetic terrain flavours, and its severity bands. Honest by design: a flood and a fire differ in the telling, not the maths. | REWRITTEN | The Great Calamity, its kinds by terrain, and its severity bands. A flood and a fire differ in the telling, not the effects. | 3e "mechanic"; 4h; "Honest by design" is a claim about the app (COMMON 15) |
| 69 | a-z, title | L | A–Z index: SettlementForge Compendium | KEPT | A–Z index: SettlementForge Compendium | tested; the page's heading |
| 70 | a-z, description | L | Every named Compendium entry in one alphabetical index: archetypes, operations, systems, and more, each a stable deep-link. | REWRITTEN | Every Compendium entry in one alphabetical index, each a link to its page. | 3e "stable deep-link" |
| 71 | custom, title | L | My Custom Content: SettlementForge Compendium | REWRITTEN | Custom content: SettlementForge Compendium | row 31 |
| 72 | custom, description (`VIEW_DESCRIPTIONS.compendium` in `src/lib/seo.js`) | L | The SettlementForge compendium: settlement tiers, trade, power and faction archetypes, religion, stress, and the institution catalog. | REWRITTEN | Every list a settlement is forged from: its sizes, institutions, trade, powers, faiths, stresses, and calamities. | RULED MINE by the chair (04:46 UTC): that one key alone, in place; the concrete things in plain words, 113 characters, no word of the machinery |

### Size and region (`/compendium/tiers`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 73 | note | L | Tier determines the maximum institution count, population band, and available institution categories. | REWRITTEN | A settlement's size sets its population range, the most institutions it can hold, and which kinds of institution it can have. | 4b "tier" to "size"; C8 the verb |
| 74 | each size's population | L | <n>–<m> pop. | KEPT | <n>–<m> pop. | C8 "the same word everywhere": the Gallery and a settlement's page print "pop."; "people" here alone would make two words for one thing |
| 75 | h2 | L | Trade Route Access | REWRITTEN | Trade routes | 3c; C7 "Access" |
| 76 | h2 | L | Monster Threat | REWRITTEN | Monster threat | 3c |
| 77 | note | L | The regional threat, set when a settlement is forged. It has three arms (heartland, frontier, plagued). | KEPT | (same) | drafted "Set for the region when a settlement is forged." (C7, 3e: the keys are the maker's); NOT BUILT: `tests/ui/compendiumMonsterThreat.test.jsx` guards that this note names the three keys of Create's control, and a guard is never weakened (kept stop 6). To the chair |
| 78 | h2 | L | Terrain | KEPT | Terrain | tested |
| 79 | note | L | Terrain steers which resources are nearby, how far a settlement leans on imported food, and which calamity flavour it draws. | REWRITTEN | Terrain shapes which resources lie near, how much food a settlement must import, and which kind of calamity it draws. | 4h "flavour"; C8 |
| 80 | each terrain's name | L | riverside, coastal, mountain, hills, forest, plains, desert | REWRITTEN | Riverside, Coastal, Mountain, Hills, Forest, Plains, Desert | W7: the frame printed the key; one way of capitals with the rows above |

### Economy (`/compendium/economy`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 81 | deck | L | How prosperity is produced, traded, and stressed. | REWRITTEN | How prosperity is made, traded, and stressed. | C8: the short word |
| 82 | index's spoken name | L | Economy by class | KEPT | Economy by class | tested |
| 83 | h2 and index word | L | Exports & Imports | REWRITTEN | Exports and imports | 3c |
| 84 | its note | L | Exports are a settlement's surplus production; imports are the gaps its own chains cannot cover. Each trade dependency is graded vulnerable (it leans on open trade routes, so a siege or blockade would disrupt its supply) or critical (already under stress or effectively isolated, running on stockpiles). Import capacity follows the trade route: highest for a port, then crossroads, river, and road, and lowest when isolated. | REWRITTEN | Exports are what a settlement makes beyond its needs; imports fill what its own supply chains cannot. A trade dependency is vulnerable when it leans on open trade routes that a siege or blockade would cut. It is critical when it is already under stress or isolated, living on stockpiles. Import capacity follows the trade route: highest for a port, then a crossroads, a river, and a road, and lowest when isolated. | (a): a sentence past 25 words cut in two; C8 |

### Powers (`/compendium/powers`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 85 | note | L | Archetypes are never picked: no single slider names one, and an archetype appears only once several world inputs have settled far enough into the shape it needs. A power's strength starts from the institutions it holds, then rises or falls with how the public sees the ruling seat. | REWRITTEN | No single slider picks an archetype: one appears only when several settings lean far enough its way. A power's strength starts from the institutions it holds, then rises or falls with how the public sees whoever rules. | 4b "world"; 3e "inputs"; 4c "seat" |
| 86 | index's spoken name | L | Powers by class | KEPT | Powers by class | tested |
| 87 | filter, first control | A | All | KEPT | All | tested |
| 88 | nothing found under a filter | E | No archetypes match the current filter. | REWRITTEN | No archetype matches this filter. | C7 "current" |
| 89 | its control | A | Clear filter | KEPT | Clear filter | tested: act and object |
| 90 | h2 | L | Kinds of power / Governance stability / How power changes hands / How corruption moves | KEPT | (same) | tested: each reads alone |
| 91 | note of "Kinds of power" | L | A power's category, not its name, decides its kind. These drive coup logic, power profiles, NPC roles, and event responses. | REWRITTEN | A power's category, not its name, decides its kind. Its kind shapes how it seizes or loses power, its people's roles, and how it answers events. | 3e "coup logic" |

### Magic and religion (`/compendium/magic-and-religion`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 92 | index's spoken name | L | Magic & Religion by class | REWRITTEN | Magic and religion by class | the page's word |
| 93 | h2 and index word | L | Deities: the four axes | REWRITTEN | Deity axes | C7: a count kept true by hand ("four") where the index counts them |
| 94 | an axis's mark | L | (derived) | KEPT | (derived) | tested |
| 95 | h2 | L | Magic / Cultures | KEPT | (same) | tested |

### Stress and stability (`/compendium/stress`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 97 | index's spoken name | L | Stress by class | REWRITTEN | Stress and stability by class | the page's word |
| 98 | h2 and index word | L | Stresses Compound | REWRITTEN | Stresses | 3c; the line under it says they compound (C7) |
| 99 | its note | L | Multiple stresses compound. Famine + Political Fracture means food distribution is contested by powers. | REWRITTEN | Stresses compound: under Famine and Political Fracture at once, the powers fight over the food. | C8: the verb; "+" a word |
| 100 | a stress's table line, its label | L | At the table: | KEPT | At the table: | tested: a game master's words |
| 101 | h2 | L | Reading a Settlement | REWRITTEN | Reading a settlement | 3c |

### Calamity (`/compendium/calamity`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 102 | note | L | There is one calamity mechanic: the Great Calamity. Its *type* is cosmetic flavour chosen from the terrain; the mechanics are the same underneath. A flood and a fire differ in the telling, not in the maths. | REWRITTEN | Every calamity is the Great Calamity. Its kind comes from the terrain and changes only the telling: a flood and a fire strike alike. | 3e "mechanic"; 4h "flavour", "maths"; C7 the third sentence said the second again |
| 103 | index's spoken name | L | Calamity by class | KEPT | Calamity by class | tested |
| 104 | h2 and index word | L | Flavours | REWRITTEN | Kinds | 4h; the note's word |
| 105 | h2 and index word | L | Severity bands | KEPT | Severity bands | tested |
| 106 | its note | L | Scale multiplies the deaths and exodus a calamity rolls; k-factor caps how far the settlement can rebuild afterward. The moderate band is exactly 1 and 1, so a forced strike is identical to a natural one. | REWRITTEN | Scale multiplies the deaths and the exodus a calamity brings; the rebuild cap sets how far the settlement can recover afterward. The moderate band is exactly 1 and 1, so a calamity you force strikes as a natural one does. | 3e "rolls", "k-factor" |
| 107 | each band's line | L | scale ×<n> · k-factor <m> | REWRITTEN | Scale ×<n> · rebuild cap <m> | 3e "k-factor"; 3c |
| 108 | h2 and index word | L | Terrain chooses the flavour | REWRITTEN | Kind by terrain | 4h; the note's word |

### Neighbors (`/compendium/neighbours`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 109 | note | L | Relationship types modify the economy, power weights, and institution probabilities before a settlement is forged. | REWRITTEN | Before a settlement is forged, each neighbor's relationship shapes its economy, the weight of its powers, and which institutions it is likely to hold. | 3e "probabilities", "weights" |
| 110 | h2 | L | Cross-Settlement Systems | REWRITTEN | Between linked settlements | 3c; 3e "Systems" |

### Operations (`/compendium/operations`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 111 | note | L | Every operation: the complete list of ways your world can change, each with its class and whether it can be undone. | REWRITTEN | Every change that can be made to your settlements, campaigns, and account, with its class and whether it can be undone. | 4b "world"; C7 "the complete list of" said "Every" again |
| 112 | note | L | The AI works in three stages: an analyst **reads** the state, a compiler **proposes** a plan or prose, and only these operations **write**. Read, propose, write. | REWRITTEN | The Surveyor reads a settlement or campaign and proposes a plan or prose; only these operations change it. | 4c "the Surveyor"; 3e "analyst", "compiler", "state"; C7 the last three words said the line again |
| 113 | count line | L | <78> operations · <70> pure-UI actions exempt | REWRITTEN | <78> operations | 3e "pure-UI"; C7: what is not listed needs no count |
| 114 | class filter | A | All / canon (<5>) / macro (<14>) / mechanical (<59>) | REWRITTEN | All / Canon (<5>) / Macro (<14>) / Mechanical (<59>) | 3c |
| 115 | legend | L | **canon** writes to your world's canon. / **macro** orchestrates a batch of changes as one intent. / **mechanical** moves store or view state without touching canon. | REWRITTEN | **Canon** changes your canon. / **Macro** makes a batch of changes as one act. / **Mechanical** changes what is stored or shown, never canon. | 4b "world"; 3e "orchestrates", "intent", "store or view state" |
| 116 | legend | L | scope: save = one settlement record · campaign = a linked campaign world · global = account-wide state. | REWRITTEN | Scope: save = one settlement · campaign = one campaign · global = your whole account. | 3c; 4b "world"; 3e "record", "state" |
| 117 | keys' control | A | Show keys | KEPT | Show keys | the chair's ruling H9 |
| 118 | index's spoken name | L | Operations by class | KEPT | Operations by class | tested |
| 119 | h2 and index word | L | canon / macro / mechanical | REWRITTEN | Canon / Macro / Mechanical | 3c |
| 120 | each operation's last line | S | reversible / one-way | REWRITTEN | Can be undone / Cannot be undone | C8: the words the page's note uses ("whether it can be undone"); one word for one thing |
| 121 | each operation's key lines (keys shown) | L | scope: <key> / receipt: <key> / no receipt | KEPT | (same) | the keys by design (H9) |

### Living world (`/compendium/living-world`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 122 | note | L | A settlement is forged; the living world then runs its region for years. [mark] These systems wake once a campaign advances. Each is opt-in and off by default. A non-campaign save stays byte-identical. | REWRITTEN | A settlement is forged; the living world then runs its region for years. [mark] These systems start once a campaign advances, and each is off until a campaign's preset switches it on. The living world never changes a settlement outside a campaign. | 3e "opt-in", "byte-identical"; 4b "save" |
| 123 | index's spoken name | L | Living World by class | REWRITTEN | Living world by class | the page's word |
| 124 | h2 and index word | L | The causal substrate: <16> variables | REWRITTEN | The <16> measures | 3e "causal substrate", "variables" |
| 125 | its note | L | Beneath every settlement sit <16> live causal variables, each with a score, a band (surplus / adequate / strained / critical / collapsed), and named contributors. They are the shared state every other system reads from. Advance time and they shift together. | REWRITTEN | Beneath every settlement sit <16> measures, each with a score, a band (surplus / adequate / strained / critical / collapsed), and the named causes that move it. Every other system reads them. As time advances they shift together. | 3e |
| 126 | h2 and index word | L | Pressures: <9> axes | REWRITTEN | The <9> pressures | 3e "axes" |
| 127 | its note | L | Above the variables ride <9> pressures, scored 0–1: the directional strain on the settlement, each carrying its own reasons. Pressures turn a static state into a settlement about to do something. | REWRITTEN | Above the measures sit <9> pressures, each scored from 0 to 1 with its own reasons: the strains that push a settlement to act. | 3e "variables", "directional", "static state" |
| 128 | h2 | L | The endgame systems | KEPT | The endgame systems | tested |
| 129 | its note | L | A system runs when a preset's rules switch it on. | KEPT | A system runs when a preset's rules switch it on. | tested |
| 130 | a system's presets | L | lit in: <preset keys> / dormant: lit by no preset | REWRITTEN | Runs in: <preset names> / Runs in no preset | 3e: the frame printed the presets' keys; C8 the note's verb "runs" |
| 131 | h2 | L | The <7> simulation presets | REWRITTEN | The <7> presets | 3e "simulation" |
| 132 | a preset's name mark | L | · default | KEPT | · default | tested |
| 133 | a preset's line | L | intensity: <x> · autonomy: <y> · lights <n> / no endgame systems | REWRITTEN | Intensity <x> · autonomy <y> · <n> endgame systems / Intensity <x> · autonomy <y> · no endgame systems | 3c; 3e "lights" |
| 134 | h2 | L | Birth and death / NPC goals | KEPT | (same) | tested |
| 135 | keys' control | A | Show keys | KEPT | Show keys | H9 |

### A–Z index (`/compendium/a-z`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 136 | index's spoken name | L | A to Z by letter | KEPT | A to Z by letter | tested |
| 137 | note | L | Every named entry in the Compendium (<147> in all) in one alphabetical index. | REWRITTEN | <147> entries | C7: the heading says the rest; the count line in the Institutions page's form |
| 96 | each row's mark | L | Archetype / Operation / System / Relationship / Tier / Calamity | REWRITTEN | Archetype / Operation / System / Relationship / Size / Calamity | 4b "size" |

### Institutions (`/compendium/institutions`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 138 | deck | L | Every institution a settlement can hold, and what selects it. | KEPT | (same) | tested |
| 139 | count line | L | <282> institutions / <n> results | KEPT | (same) | 3d: worked out |
| 140 | note | L | Each entry rolls a base chance shifted by the matching priority slider band; a Core entry always generates. | REWRITTEN | Each institution appears more or less often as its priority slider moves. A Core institution always appears at its size. | W6 (the reader's cure, made exact); 4a "generates" |
| 141 | nothing found | E | No institutions match your search. Clear the search to see the full catalog. | REWRITTEN | No institution matches this search. Clear it to see them all. | C7 "full catalog" |
| 142 | load fault | E | The institution catalog could not load. / Reload | REWRITTEN | The institutions could not load. / Reload | 4g "Reload"; "catalog" struck as in rows 2 and 141 |
| 143 | index's spoken name | L | Institutions by class | KEPT | (same) | tested |
| 144 | roll's head and each row's spoken label | L | Size | KEPT | Size | 4b |
| 145 | a row's mark | L | Core | KEPT | Core | tested |
| 146 | the mark's hover note | L | Always present at this tier. Generated every time, never rolled by chance. | REWRITTEN | Always appears at this size. | 4b; C7: the second sentence said the first again |
| 147 | a fold's labels | L | Priority slider / Backing / Services / Flows into | KEPT | (same) | the owner's nouns (H7) |

### The custom content page (`/compendium/custom`, its door shut)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 148 | way back | A | Back | REWRITTEN | Back to the Compendium | row 36 |
| 149 | kicker | L | Compendium | KEPT | Compendium | tested |
| 150 | h1 | L | My Custom Content | REWRITTEN | Custom content | row 31 |
| 151 | the door's mark | S | Under development | KEPT | (same) | the door's own words |
| 152 | drop list, the Economy result | L | Exports & Imports | KEPT | (same) | the global search's own entry (`searchIndex.js`); its id is an entry's address (`econ-exports-imports`), so it is not renamed to row 83's word here. To the chair |
| 153 | the Guide's link to the custom content page (door shut: not drawn) | L | My Custom Content | ANOTHER'S | (unchanged here) | the Guide's (`HowToUse.jsx`); when its door opens it must print row 31's "Custom content" (T-49 3 (j)). To the chair |

(Row 96 stands with the A–Z rows, where it belongs.)

## Part 2: the letters under the floor (measured; no size and no ink changed here)

| Where | Size | Ink on its ground | Whose |
|---|---|---|---|
| Every section page's way back, "Back" (to be "Back to Compendium") | 11 px at 1,440; 12 px at 390 | 16.1 to 1 | the shared `Button` at size `sm` (`src/components/primitives/Button.jsx`): not mine |
| The Powers and Operations filters, the keys' control ("All", the classes, "Show keys") | 11 px at 1,440; 12 px at 390 | 13.8 to 1 (the chosen one on its ink blot: not measurable by the ground's colour) | the shared `Button` at size `sm`: not mine |
| The custom content page's kicker, "Compendium" | 11 px, small capitals, both widths | 4.18 to 1 (under 4.5) | the shared `PageHeader` (`src/components/primitives/PageHeader.jsx`): not mine |

Every other line of the surface stands at 14 px or larger (sentences at 16 or 18, small capitals labels at 14) and at
6.3 to 1 or better. The reader's R1 rows (11 px "Available at launch"; 1,004 runs under 14 px at 390) are not true of
the base: the first is not printed, and the entries stand at 16 px at 390.

## Part 3: the catalogue's lines that speak the machinery (not changed; for the chair)

Read on the running page; each is an entry's text or a note that `compendiumData.generated.js` carries, the catalogue's
and not the pass's. The words that are the machinery's: Economy, "Priority Bands": "The engine reads each slider";
"Chain Status": "Two further engine states ... not yet produced by the generator"; "Coherence Check": "The engine
checks"; Magic and religion, the temper note: "The engine derives it"; Powers, each archetype's condition line
("tier: thorp or hamlet, threat: frontier", "threat: plagued"); Calamity, each kind's body (its key in code type);
Neighbors, "Patron": "The generating settlement"; "Neutral": "No generation influence"; "Cross-Settlement Conflicts":
"Mechanically-derived"; Living world, the system and preset rows' own lines. The ruling of who may change them is the
chair's.

## Part 4: the forms behind the shut door (UNREACHABLE)

The custom content page shows the door's two words at every width (`lib/underDevelopment.js`, `DOOR.CUSTOM_CONTENT`): its
manager, its editor, its forms (labels, hints, notes, errors), the phone's gate ("Author custom content on desktop" and
its line and control) and its read-only list are reached by no reader on the base. Their lines stand in
`src/components/compendium/` (`CustomContent.jsx`, `CustomContentEditor.jsx`, `customContentEditorCopy.js`,
`CustomItemAttributes.jsx`, `ContentPackBar.jsx`, `Dependencies.jsx`, `SupplyChainsManager.jsx`,
`PantheonActivationStrip.jsx`, `CustomContentCommitControls.jsx`, `CustomContentUsageEcho.jsx`,
`ReadOnlyCustomContentList.jsx`, `FactionEventBanner.jsx`, `HelpPopover.jsx`), in `src/copy/deityAuthoring.js` and in
`CompendiumPanel.jsx` (the phone's gate). NOT BUILT (the cheaper of two honest readings, COMMON 16 (b)): a line no
reader can reach is passed when its door opens, against the page that then stands. To the chair.

## Part 5: the second pen (one helper that wrote none of it, given this table and the strict file alone)

Forty marks; each answered. TAKEN, and built into the rows above: 1 (row 122: the living world, not the settlement,
leaves it unchanged), 2 (rows 58, 122: a preset switches a system on, as row 129 says), 3 (rows 66, 111: campaigns and
account), 4 (row 47: the category in brackets), 6 and 7 (row 73), 8 (row 140: "chance" struck), 9 (row 64), 10 (row
142), 11 (row 11), 12 (rows 36, 148: "Back to the Compendium"), 13 and 14 (row 84), 15 and 16 (row 106), 17 (row
127), 18 (row 48), 19 (row 2), 20 (row 5), 21 (row 85), 23 (row 91), 24 (row 56), 25 and 26 (row 109), 27 (row 68),
28 (row 116), 30 (row 54), 31 and 32 (row 60), 33 (row 146), 34 (row 99: the catalogue's stress names
keep their capitals), 35 (row 141), 36 (row 46: one form of title), 37 (row 70), 39 (row 112).
KEPT, each with its reason: 5 ("Thorpe"): the reader's word for the size is `SIZE_LABEL`'s "Thorpe", as Create, the
Gallery and the Guide print it (P38); the catalogue's "thorp" is its key. 22 ("several settings"): an archetype's
conditions name the size and the route as well as the sliders and the threat, so "sliders and the threat" would be
narrower than the truth. 29 (row 133): the second form stands mid-line, after "·", where sentence case gives a small letter. 38 ("receipt"): the operations' keys print "receipt:" (H9), and the description names what the
keys show. 40 (the address `/compendium/neighbours`): an address is not a line; it is kept so old links stand, and
listed for the chair as the one British spelling the surface still shows.

## Part 6: the catalogue's lines that speak the machinery (STRICT E 2, 2026-12-16)

Base: `d26a4c334aa3a89e68420c4d2edf8040944943fe` (E 1's close `f05ea562` with THE FIFTH MERGE `e2410d99` merged in).
By the seating message of STRICT E 2, part 3 is now this seat's: each line it names, and every other entry text of the
catalogue in the machinery's words, found at its source (`src/domain/compendium/bandLadders.js`,
`src/domain/compendium/catalogData.js`, `scripts/generate-compendium-data.mjs`, `src/store/operationRegistry.js`, and
two frame files that print a key), changed there, and the catalogue regenerated by `npm run gen:compendium-data`
(the generated file never edited by hand). Each new line is proved against the code (C9): its row names the file and
line that makes it true. A line that could not be proved in this sitting stays as it stands and says why.

### Counts

| | lines |
|---|---|
| Rows in part 6 (154 to 178) | 25 |
| REWRITTEN (built) | 19 (154 to 168, 171 to 173, 178) |
| GONE | 0 |
| KEPT | 2 (176, 177) |
| STAYS, ANOTHER'S (a word another surface prints) | 2 (169, 170) |
| STAYS, ANOTHER'S AND NOT PROVED IN THIS SITTING | 1 (174: its labels another's, its descriptions not proved) |
| STAYS, THE MAP TABLED | 1 (175) |
| HELD (a held kind) | 0 |

Words, measured on the changed source lines by the diff (each line's other strings, keys included, counted on both
sides alike): 545 before, 544 after. The frame's two computed lines add words where a key stood: the four kinds' bodies
(4 keys, then 4 lines of 3 to 6 words) and the seven terrains' links (7 keys, then 7 names of 2 words).

### The rows

| # | where (page, entry) and source | kind | the line as it stands | verdict | the line as it will stand | reason, and the proof (C9) |
|---|---|---|---|---|---|---|
| 154 | Economy, "Priority Bands" (`bandLadders.js` :227) | NONE (catalogue text) | The five priority sliders (...) run from 5 to 95 and default to 50. The engine reads each slider on these five bands to decide how strongly that domain shapes the settlement. The magic slider also resolves to a separate magic level the world reads (see the Magic and Religion tab). | REWRITTEN | ...run from 5 to 95 and default to 50. Each slider's band sets how strongly that domain shapes the settlement. The magic slider also sets the world's magic level (see Magic and religion). | C8 the reader's word, not "the engine reads"; "resolves ... the world reads" is the maker's. The claim is the same; the section's name as its tab prints it (`CompendiumPanel.jsx` :68). |
| 155 | Economy, Priority Bands, "Very Low" (`bandLadders.js` :70) | NONE | At or below 15. The engine expects almost nothing of this domain; its institutions are unlikely and its mark on the settlement is faint. | REWRITTEN | At or below 15. Almost nothing is expected of this domain; its institutions are unlikely and its mark on the settlement is faint. | C8; the same claim, as "Very High" (:74) already words it ("are expected"). |
| 156 | Economy, Priority Bands, "High" (`bandLadders.js` :73) | NONE | Up to 85. A strong emphasis. The engine expects this domain's institutions to be present and to leave a mark. | REWRITTEN | Up to 85. A strong emphasis. This domain's institutions are expected to be present and to leave a mark. | as 155 |
| 157 | Economy, "Chain Status" (`bandLadders.js` :229) | NONE | ...These are the states you will see. Two further engine states, captured and collapsing, are defined but not yet produced by the generator. | REWRITTEN (THE LINE WAS UNTRUE) | ...These are the states you will see. A scarce or blocked chain under heavy regional pressure can also collapse: a collapse counts against the settlement but has no chip of its own. | PROVED: "collapsing" IS produced today, when a settlement is read: a scarce or blocked chain under two severe regional pressures, or a scarce one under one of 0.8 or more, becomes collapsing (`src/domain/supplyChainState.js` :444 to :448, through `deriveAllSupplyChainStates`, called by `causalState.js` :562); it weighs against the settlement there (`causalState.js` :568 to :569); the chips read the chain's own status and hold no "collapsing" or "captured" key (`src/components/new/SupplyChainsPanel.jsx` :17 to :36). "captured" is produced by nothing (no writer; `supplyChainState.js` :175 to :183 maps no status to it), so it is not named. At forging the derivation runs without the settlement (`generateEconomy.js` :403), which is the one sense in which the old line held. |
| 158 | Economy, "Coherence Check" (`bandLadders.js` :231) | NONE | Not a score. The engine checks whether the settlement makes logical sense and returns one of three verdicts. The findings... | REWRITTEN | Not a score. One of three verdicts on whether the settlement makes sense. The findings... | C7 C8; the three verdicts are the ladder's own (`bandLadders.js` :111 to :115). |
| 159 | Magic and religion, the temper note (`generate-compendium-data.mjs` :491) | NONE | Temperament is not a dial you set. The engine derives it from the alignment and law axes: evil and chaos push a god warlike, good and law push it peacelike. | REWRITTEN | Temperament is not a dial you set. It follows from the alignment and law axes: evil and chaos push a god warlike, good and law push it peacelike. | C8; the temper is a function of the axes (`src/domain/worldPulse/deityAxes.js` :148, `deityTemper`). |
| 160 | Powers, six archetypes' conditions (`catalogData.js` :37, :38, :43, :47, :58, :60) | NONE | "Military ≥72, threat: plagued"; "Military ≥60, tier: thorp or hamlet, threat: frontier"; "Religion ≥65, Criminal ≤30, threat: heartland"; "Military ≥68, Religion ≥60, threat: plagued"; "All sliders 40-65, threat: heartland"; "Military ≥60, threat: plagued" | REWRITTEN | "Military ≥72, Embattled Region"; "Military ≥60, Thorpe or Hamlet, Active Frontier"; "Religion ≥65, Criminal ≤30, Safe Heartland"; "Military ≥68, Religion ≥60, Embattled Region"; "All sliders 40-65, Safe Heartland"; "Military ≥60, Embattled Region" | C8 the word the control prints: Create's "Regional Threat" labels its arms Safe Heartland, Active Frontier, Embattled Region (`src/components/ConfigurationPanel.jsx` :461 to :463), and the sizes read Thorpe and Hamlet (`src/config/tierFacts.js` :40). The guard moved with them (below). |
| 161 | Powers, "Trade Crossroads" condition (`catalogData.js`) | NONE | Economy ≥60, route: crossroads or port | REWRITTEN | Economy ≥60, Crossroads or Port | C8: Create's "Trade Route" prints Port and Crossroads (`ConfigurationPanel.jsx` :348 to :349). |
| 162 | Calamity, "Kinds", each kind's body (`src/components/compendium/CatalogHubs.jsx` :40, a frame file) | NONE | the kind's key in code type: `flood`, `fire`, `quake`, `storm` | REWRITTEN | The kind for riverside. / The kind for forest and plains. / The kind for mountain and hills. / The kind for coastal and desert. Under "Kind by terrain" each terrain's link now prints the kind's name ("Great Flood"), not its key ("flood"); its address unchanged. | 3e, C8: a key in code type is the machinery's. The terrains are the catalogue's own map (`calamity.terrainMap`, from `src/domain/spatial/calamity.js`), computed, not typed; each terrain draws exactly one kind ("Its kind comes from the terrain", the section's lead), so the line is exact. |
| 163 | Neighbors, "Patron" (`catalogData.js` :22) | NONE | The generating settlement is client-dependent. Economy shaped by patron demands. Fewer autonomous institutions. | REWRITTEN | The settlement being forged is client-dependent. Economy shaped by patron demands. Fewer autonomous institutions. | C8: "generating" is the maker's; the relationship is chosen for the settlement being forged (`src/generators/steps/resolveNeighbour.js` :36). Claim unchanged. |
| 164 | Neighbors, "Neutral" (`catalogData.js` :27) | NONE | No generation influence. Minor economic contact only. | REWRITTEN (THE LINE WAS UNTRUE) | Leaves the settlement's scores, defense, and market as they are; a power echoing or opposing the neighbor's may rarely appear. Minor economic contact only. | PROVED: a neutral neighbor shifts no score, defense or market (`resolveNeighbour.js` :65 to :69: multipliers exactly 1.0, military bias 0, economy independent) but rolls a mirrored or an opposed power at 0.05 each (`src/generators/neighbourGenerator.js` :49 to :53; rolled in `src/generators/steps/neighbourFactions.js` :73 to :74; noted at `resolveNeighbour.js` :79). |
| 165 | Neighbors, "Cross-Settlement Conflicts" (`CatalogTabs.jsx` :360) | NONE | Mechanically-derived disputes: market contests, border incursions, intelligence operations. | REWRITTEN | Disputes drawn from the two settlements and their relationship: market contests, border incursions, intelligence operations. | C8; the disputes come from the relationship type and the two settlements' data (`src/generators/crossSettlementConflicts.js` :1 to :4, :19 to :25, :53 to :57). |
| 166 | Living world, "Named travellers on the roads" (`generate-compendium-data.mjs` :122) | NONE | ...Journeys take time and can lead to capture, ransom, rescue, or return, but the engine never resolves a traveller's life. | REWRITTEN | ...Journeys take time and can lead to capture, ransom, rescue, or return, but the roads alone never end a traveler's life. | C8 (and the American spelling in the line; the system's NAME is row 169's). PROVED: the roads' kernel writes no death (`src/domain/worldPulse/roadsKernel.js`, no death outcome); the one death the realm records is "Record a death" (`src/store/operationRegistry.js` :243). |
| 167 | Living world, "The Great Calamity" (`generate-compendium-data.mjs` :128) | NONE | A rare seeded disaster can strike a settlement... | REWRITTEN | A rare disaster can strike a settlement... | C8: "seeded" is the maker's word; striking "seeded" takes nothing true away. |
| 168 | Living world, preset "Full Simulation", its summary (`generate-compendium-data.mjs` :215) | NONE | Everything on. The most complete and demanding simulation. | REWRITTEN | Everything on. The most demanding preset. | C8; the summary names a preset among presets. The preset's NAME is row 170's. |
| 169 | Living world, system "The peace engine" (its label, `src/domain/worldPulse/simulationRules.js`) | L | The peace engine | STAYS: ANOTHER'S | (unchanged) | The same label prints in the campaign's rules dialog (`tests/components/simulationRulesDialog.test.jsx`), another surface's key (seating 6). Draft for its owner: "Peace after war". To the chair. |
| 170 | Living world, preset "Full Simulation" (its name) | L | Full Simulation | STAYS: ANOTHER'S | (unchanged) | As 169: the rules dialog prints and presses it (`simulationRulesDialog.test.jsx` :53, :166). To the chair. |
| 171 | Size and region, the cultures' note (`generate-compendium-data.mjs` :202) | NONE | Culture shapes flavour more than math: ... and which gods a world tends to seed at the start. ... This is distinct from the culture-distance the living world derives to measure how alike two settlements behave. | REWRITTEN | Culture shapes flavor more than math: ... and which gods a world tends to start with. ... This is distinct from the living world's measure of how alike two settlements behave. | C8 (American spelling; "seed", "derives" the maker's). The distance is the living world's own (`src/domain/worldPulse/pulseKernel.js`, `supplyKernel.js`). |
| 172 | Operations, "Load custom content from the cloud" (`operationRegistry.js` :144) | NONE | Loads the account's saved custom content into the store from the cloud. | REWRITTEN | Loads the account's saved custom content from the cloud. | C7: "into the store" is the machinery's and the reader loses nothing. A strike only. |
| 173 | Operations, "Set the auto-resolve mode" (`operationRegistry.js` :284) | NONE | ...every major decision the world raises is settled by the engine and recorded as an engine ruling. ... | REWRITTEN | ...every major decision the world raises is settled on its own and recorded as a ruling. ... | C8. PROVED: under auto-resolve a proposal is ruled at once through the same accept path (`src/store/campaignWorldPulseSlice.js` :256). |
| 174 | Operations, the labels "Update the simulation rules", "Update the generation settings", "Pin legacy campaign content", "Persist an edit to the active save", "Retry the sync outbox"; and the descriptions of "Apply a custom-content command", "Apply a reviewed supply-chain command", "Import a custom-content archive", "Migrate local custom content to the cloud", "Apply a campaign content migration", "Load custom-content revision history", "Load archived custom content", "Load custom-content environments", "Roll back a custom-content environment", "Pin legacy campaign content" | L / NONE | (as they stand: "durable command boundary", "immutable", "projection", "pointer", "the store", "compare-and-swap", "legacy", "generation", "simulation") | STAYS | (unchanged) | THE LABELS ARE ANOTHER'S: an operation's label prints in the Surveyor's cards and lists (`src/components/surveyor/ProposalCard.jsx` :81, `SurveyorWorkshop.jsx` :190, `InterpretApplyPanel.jsx` :395), unit K's surface (seating 6). THE DESCRIPTIONS ARE NOT PROVED IN THIS SITTING: each names a custom-content step whose code is loaded on demand (`src/store/customContentSlice.js` :177 to :208, `invokeDeferredAction`) or a campaign binding session (`campaignContentBindingSession.js`) not read here, and their door is shut (part 4). Drafts for a later sitting, each to be proved first: "Applies one reviewed change to custom content; earlier versions are kept." "Moves the custom content saved in this browser to the account's cloud, and clears the browser's copy only once the cloud confirms." |
| 175 | Operations, the map's own lines ("Bump the map geometry version" and its kin, :134, :137 to :140) | NONE | Advances the map geometry version so dependent layers know to recompute. (and kin) | STAYS | (unchanged) | The map is tabled (COMMON 10); its lines wait for its door. |
| 176 | Operations, every other line read for the machinery's words (canon, snapshot, pending edits, the pulse record, the event log, the raw text) | NONE | (as they stand) | KEPT | (same) | The site's own words (C10: canon, the Chronicle) and the page's own controls ("Revert to Raw"); no machinery word. |
| 177 | The catalogue's other lines the search found: the governance reading "Stable but under external threat or monster pressure.", the goal "Get through an immediate threat.", the corruption vector "Coerced by threat.", the archetype "Crusader Chapter" ("...against monster threat."), a band's "a real threat would strain it" | NONE | (as they stand) | KEPT | (same) | Plain English, not the machinery's "threat:" key. The entries' NAMES in Title Case ("Priority Bands", "Chain Status", "Coherence Check") keep their capitals (3 (a): an entry's own name). |
| 178 | Size and region, "Monster threat", the note (E 1's row 77, drafted; `CatalogTabs.jsx` :65) | NONE | The regional threat, set when a settlement is forged. It has three arms (heartland, frontier, plagued). | REWRITTEN (built) | Chosen in Create under Regional Threat, or rolled when a settlement is forged. | C7, 3e: the keys are the maker's; the rows under the note name the three arms as Create prints them. PROVED: Create's "Regional Threat" is chosen before forging, or "Random" rolled at it (`ConfigurationPanel.jsx` :458 to :463). CREATE AND THE CATALOGUE AGREE on the three: "Safe Heartland", "Active Frontier", "Embattled Region" (`CatalogTabs.jsx` :41 against `ConfigurationPanel.jsx` :461 to :463). The guard `compendiumMonsterThreat` moved with it, red first (below). |

### The pins moved with their strings (old beside new; for the signing)

- `tests/ui/compendiumMonsterThreat.test.jsx`: RED FIRST on the build (the Tiers tab case: "plagued" no longer in the
  note). Old: the tab's text names the three keys. New: the tab prints "Chosen in Create under Regional Threat, or rolled
  when a settlement is forged.", and each display name it prints is, letter for letter, the label Create gives its arm
  (`<option value="heartland">Safe Heartland</option>` and its two kin). The conditions' case: old, any "threat:
  <key>" is one of the three keys; new, no condition keeps a key form, every threat word a condition holds is one of
  the three display names, and exactly six conditions name one (not vacuous). Neither case weaker.
- `tests/ui/compendiumGrammar.test.jsx`, the Size and region page's words by length and sha256 (row 178): old 2,160
  characters, `6ced15a7e51f947d23632f734331a7d1f3d6d69d9296fd58f3a609c4909d1ca4`; new 2,135,
  `8ba4ccc8ae3f5e536a7469a9b62a8b0e306863ff2a15090c0502a0660e912bd1`. FOR THE OWNER'S SIGNING (as E 1's move was).
- `compendiumGrammar`, the Calamity kinds' rows (row 162): old [name, key]; new [name, "Drawn by ..."], computed and
  also written out ("The kind for riverside." and its kin). The terrains' rows: old [terrain, key]; new [terrain, the kind's name]; the link followed from
  "riverside": old "flood", new "Great Flood" (its address `#calamity-flood` unchanged).
- `compendiumGrammar`, Neighbors under a search (rows 164, 165): "the" old 4 rows, new 6 (+ Neutral, + Cross-Settlement
  Conflicts); "settlement" old 4, new 5 (+ Neutral).

### The second pen (one helper that wrote none of it, given part 6 and the strict file alone; 22 marks)

TAKEN and built: 4 (row 157: "A scarce or blocked chain", the proof's own limit), 5 (158: "logical" struck), 9 (162:
"Drawn by" became "The kind for", exact since each terrain draws one kind), 12 (165: "relationship", the page's word),
13 (166: "the roads alone never end", since a death may still be recorded on a traveler), 15 (168: "complete and"
struck), 16 (171: "the living world's measure of"), 19 (178: the bridge to Create's control kept: "Chosen in Create
under Regional Threat, or rolled when a settlement is forged.").
KEPT, each with its reason: 1 (154): the old line's claim is by band ("reads each slider on these five bands"), so the
band stays. 10 (163): the relationship is chosen for the settlement being forged; "this settlement" would not say
which of the two. 11 (164): "1 in 20 each" would be untrue, the roll is made once per mirrored kind of power, so no one
figure holds; "may rarely" is exact. 17 (172): every operation's line restates its label in full; a strike only was
made. 18 (173): no surface prints a separate mark for an automatic ruling (no "engine ruling" in any printed string of
`src/`); "without asking" is already the line's own next clause. 20 (169's draft): the system's own line begins "When
a war ends"; a draft only, for its owner. 21 and 22 (174's drafts): drafts only, each to be proved before any build, as
the row says.

## Part 7: the Compendium against the merged site (STRICT E 2, PHASE A; a table, no source changed)

The chair's unit of 10:09 UTC on 2026-12-16, on the owner's word ("update ... the compendium keeping to [the maker]'s
rules with all of our latest changes"). Read whole on the merged tree `828f1782537257e76503406fe31445884ffd9e7e` (the
tip of `lane/fifth-join-2026-12-13` at 10:12 UTC; it holds this lane's build `74b77879`): every frame file of
`/compendium`, the catalogue `compendiumData.generated.js` (regenerated there and found FRESH: no operation missing)
and the strings it is made from. PHASE B (the build) waits for the chair's word.

THE FINDING: the Compendium documents the catalogue, not a settlement's page, so the seven changes the chair named
reach almost none of its lines. Each is answered by its own row (179 to 185). The lines our rules still find wrong
are the catalogue's British spellings and one name's case (186 to 194).

| # | where and source | the change | the line as it stands | verdict | the line as it will stand | reason |
|---|---|---|---|---|---|---|
| 179 | the whole Compendium | 1: War and Faith tabs hidden (MERGED) | (no line sends a reader to either tab or says a settlement shows them) | NO CHANGE | (none) | "Faith" on Magic and religion is that page's own head over the deity axes (`CatalogTabs.jsx` :255), not the settlement's tab; the living world's war systems are the Realm's, behind its marked closed door (`RegistryHubs.jsx` :187). |
| 180 | the whole Compendium | 2: Rumors reworked, no longer purple (COMING) | (no line names the Rumors tab or its color) | NO CHANGE | (none) | "Monsters are rumor." (`CatalogTabs.jsx` :41) is the plain word for the threat. "Information statecraft" and "News pays for distance" describe living-world systems, not the tab. Nothing describes the domestic rumors, which are not built. |
| 181 | Stress, each stress's "At the table:" line | 3: Crisis drawn like the rest (MERGED) | (catalogue text; no line names how Crisis is drawn) | NO CHANGE | (none) | Look only; no word of the Compendium depends on it. |
| 182 | Operations, "Import a gallery settlement" (`src/store/operationRegistry.js`), its description | 4: the Gallery (MERGED) | Imports a settlement shared in the gallery into a campaign as a new save, recording the gallery import. | REWRITTEN (to build on the chair's word) | Imports a settlement shared in the Gallery into a campaign as a new save, recording the import. | C10: the Gallery is the site's own name; "the gallery import" says "import" twice. The LABEL ("Import a gallery settlement") prints in the Surveyor's cards: another's (unit K), drafted "Import a Gallery settlement". No line names votes, the living-world figure, tags or "Readers say": nothing stale, nothing missing. "Import account data" says "recording a gallery-imported entry": TRUE of the code (its record kind is `GALLERY_IMPORTED`, `operationRegistry.js` :146), KEPT, flagged to the chair as odd. "Import a gallery map with its campaign": the map, tabled. |
| 183 | the whole Compendium | 5: Community, the last main tab (COMING) | (no line names a settlement's main tabs) | NO CHANGE | (none) | Nothing missing: the Compendium does not list a settlement page's tabs. |
| 184 | the whole Compendium | 6: Public or Private link; Summary and Description (COMING) | (no line on sharing) | NO CHANGE, no HELD line | (none) | No line says what a shared or private page shows, withholds or protects. Nothing to hold. |
| 185 | the whole Compendium | 7: Notes grow; no Notes tab on a shared page (MERGED) | (no line on Notes) | NO CHANGE | (none) | Nothing stale or missing. Economy's "Chain Status" still says a chain's status is "shown as a chip on the dossier": still true, the Economics tab draws the chips (`src/components/new/tabs/EconomicsTab.jsx`). |
| 186 | Living world, variable "Social cohesion" (`scripts/generate-compendium-data.mjs`) | the rules: American spelling (C8) | ...the everyday confidence that neighbours and institutions will hold. ... | REWRITTEN (to build) | ...the everyday confidence that neighbors and institutions will hold. ... | C8 one spelling, the American. |
| 187 | Living world, pressure "Hostility" (`generate-compendium-data.mjs`) | C8 | External strain from hostile neighbours and threats pressing on the settlement. ... | REWRITTEN (to build) | External strain from hostile neighbors and threats pressing on the settlement. ... | C8 |
| 188 | Operations, "Clear a neighbour" (`operationRegistry.js` :458), its description | C8, C7 | Removes a settlement's neighbour link data. | REWRITTEN (to build) | Removes a settlement's link to its neighbor. | C8; "data" is the machinery's (C7). The claim is the same. The LABEL "Clear a neighbour" prints in the Surveyor's cards: another's (unit K), drafted "Clear a neighbor". |
| 189 | Neighbors, "Trade Partner" (`src/domain/compendium/catalogData.js`) | C8 | Exports shift toward what the neighbour imports. ... | REWRITTEN (to build) | Exports shift toward what the neighbor imports. ... | C8 |
| 190 | Living world, system "Named travellers on the roads" (its label) | C8 | Named travellers on the roads | STAYS: ANOTHER'S | (unchanged) | The campaign's rules dialog prints the same label (as rows 169, 170). Drafted "Named travelers on the roads". |
| 191 | Powers, public standing "Approved" (`src/domain/compendium/bandLadders.js` :182) | C8 | ...with a modest edge in the ruling power's favour. | REWRITTEN (to build) | ...with a modest edge in the ruling power's favor. | C8 |
| 192 | the generator's catalogue lines (`generate-compendium-data.mjs`): a power's move ("toward the side it favours"), the strength of the powers ("organised powers"), the commitment system ("modelling sunk cost"), a loyalty's lure ("Lured with rank and honour."), the Labor faction ("Workers, labourers, and their organizations.") | C8 | favours / organised / modelling / honour / labourers | REWRITTEN (to build) | favors / organized / modeling / honor / laborers | C8, each word alone; no claim moves. |
| 193 | the operations' labels and the other surfaces' words that carry "neighbour" or "gallery" | | | NOT MINE | | Printed by the Surveyor and the rules dialog as well; listed for their seats (rows 182, 188, 190). |
| 194 | the address `/compendium/neighbours` | | | KEPT | | An address, as E 1's part 5 mark 40: kept so links stand. |

Counts: 16 rows; to build on the chair's word, 7 (182, 186 to 189, 191, 192); NO CHANGE 7 (179 to 181, 183 to 185, and
194 kept); another's 2 (190, 193, with the labels drafted in 182 and 188); HELD 0. No row depends on a change still
COMING: rows 182 to 192 are true of the merged tree as it stands.

## Part 8: row 174 in plain words (STRICT E 2; a table, no source changed; built only on the chair's ruling)

The chair's ruling of 10:28 UTC: the five labels and the ten descriptions of row 174 rewritten at their source,
`src/store/operationRegistry.js`, with none of the code's own terms ("durable command boundary", "immutable",
"projection", "pointer", "the store", "compare-and-swap", "legacy", "outbox"), each still saying what the operation
does, proved from the code. WHERE EACH PRINTS: every operation's LABEL prints in the Surveyor's cards and lists
(`ProposalCard.jsx` :81, `SurveyorWorkshop.jsx` :190, `InterpretApplyPanel.jsx` :395, through `operationLabel`); in the
Compendium a label and its description print only where the operation is SHOWN: twelve of the fifteen lines here belong
to operations behind the shut custom-content door or the closed Realm (`lib/underDevelopmentOperations.js`), which the
Compendium does not print today. PINS: the entry census (`tests/ui/compendiumEntryCensus.base.json`) records all five
labels by name, the shut ones included; no other test reads any of the fifteen lines.

| # | operation (registry line) | prints now | the line as it stands | the line as it will stand | proof |
|---|---|---|---|---|---|
| 195 | `updateCampaignSimulationRules` (:158), label | Surveyor; Compendium shut (Realm) | Update the simulation rules | Update the living world's rules | its own description: "Changes which living-world systems are enabled for the campaign" (:158). The living world is the site's word for it. |
| 196 | `updateConfig` (:467), label | Surveyor; Compendium | Update the generation settings | Update the forge's settings | its own description, "Changes the forge's settings, such as size, sliders, and options." (:467). |
| 197 | `pinLegacyCampaignContentBindings` (:408), label | Surveyor; Compendium shut | Pin legacy campaign content | Fix an older campaign's custom content | `campaignSlice.js` :564 to :600: called once the owner's library is loaded, for a campaign that had no binding; the definitions it resolves are written into the campaign and never follow later edits to the library. |
| 198 | the same, description | Compendium shut | Captures the correct owner's resolved custom definitions for legacy campaigns so future simulation cannot drift with later library edits. | Saves into an older campaign the custom content its owner had, so later edits to the library do not change how its world runs. | as 197. |
| 199 | `persistActiveSaveEdit` (:302), label | Surveyor; Compendium | Persist an edit to the active save | Save an edit to the open settlement | `settlementSlice.js` :900; its description, "Writes an edit to the active save so the change survives a reload." (kept: no term of the list). |
| 200 | `retryOutbox` (:355), label | Surveyor; Compendium | Retry the sync outbox | Retry campaign changes that failed to sync | `campaignSlice.js` :436 (and `campaignSliceEntry.js` :97); its description, "Retries any campaign changes that failed to sync to the cloud." (kept). |
| 201 | `applyCustomContentCommand`, description | Compendium shut | Executes one reviewed custom-content mutation through the durable command boundary, preserving immutable revisions and returning a persistence receipt. | Makes one checked change to a piece of custom content (a new version, an archive or a restore). Earlier versions are kept, and the save's result comes back. | `customContentSliceRuntime.js` :240 to :330: the three kinds (`content.definition.create-revision`, `.archive`, `.restore`), each entry admitted first and previewed before it is applied, against the expected current version; a receipt returned on success or failure; :616 to :620, no earlier version is moved or overwritten. |
| 202 | `applyReviewedSupplyChainCommand`, description | Compendium shut | Confirms, revises, restores, or removes one derived supply-chain review through its dedicated immutable command boundary. | Confirms, revises, restores, or removes one reviewed supply chain. Its earlier versions are kept, and the result counts only once the save is confirmed. | `customContentReviewedSupplyChainActions.js` :1 to :8 (its own head: a confirmed receipt alone is shown; archived versions are kept for restore; a change of account is refused), :106. |
| 203 | `importCustomContentArchive`, description | Compendium shut | Atomically imports a complete versioned custom-content graph, then refreshes its active, archived, and environment projections after persistence is confirmed. | Imports a whole custom-content archive, with its versions, in one step. Once the save is confirmed, the active, archived and environment lists reload. | `customContentArchiveActions.js` :81 to :135: one import call; only when `archiveImportWasConfirmed`, it reloads the content from the cloud, the environments and the archived content. |
| 204 | `migrateLocalCustomContentToCloud`, description | Compendium shut | Atomically transfers the anonymous and signed-in browser ledgers into the account's cloud graph, clearing local authorities only after a confirmed receipt. | Moves the custom content saved in this browser, made signed out or signed in, to the account in one step. The browser's copy is cleared only once the account confirms the move. | `customContentArchiveActions.js` :137 to :230: the two browser owners (`'anon'` and the account) merged into one archive and imported; if the import is not confirmed it stops and clears nothing; the local copies are cleared after (`localClearArchivesAfterSnapshot`). |
| 205 | `applyCampaignContentBindingMigration`, description | Compendium shut | Applies one reviewed immutable content-binding migration or rollback through compare-and-swap persistence, preserving the campaign's prior binding in history. | Applies one previewed change, or its rollback, to the custom content a campaign uses. It saves only if that content has not changed since the preview, and keeps what the campaign used before in its history. | `campaignContentBindingSession.js` :202 onward: the preview; :276 to :281, the save checked against the previous binding and the preview; :245 to :257 and :329 to :331, the binding history carried and kept. |
| 206 | `listCustomContentRevisions`, description | Compendium shut | Loads one custom definition's immutable revision history into the inspection cache without changing its active head. | Loads the earlier versions of one piece of custom content to look at, without changing the version in use. | `customContentSliceRuntime.js` :605 to :612: the history read and kept apart (`customContentRevisionHistory`); nothing set as current. |
| 207 | `loadArchivedCustomContent`, description | Compendium shut | Loads archived custom-content heads into their separate inspection projection without restoring them to generation. | Loads archived custom content to look at, without putting it back in use when settlements are forged. | `customContentSliceRuntime.js` :659 onward: loaded into `customContentArchived`, apart from the active content the forge reads. |
| 208 | `loadCustomContentEnvironments`, description | Compendium shut | Loads immutable environment history and the durable active-environment pointer into the store. | Loads every version of the custom-content environments and which one is in use. | `customContentEnvironmentSession.js` :259 onward: the environments' revisions and the active one read together. |
| 209 | `rollbackCustomContentEnvironment`, description | Compendium shut | Reactivates a reviewed immutable environment revision through the durable command boundary; no environment history is overwritten. | Puts an earlier version of a custom-content environment back in use. No version is changed or lost. | `customContentEnvironmentSession.js` :222 to :256 (its own head: "re-activating ... a prior revision. No environment row is mutated or discarded."). |

PINS THE BUILD WOULD MOVE: the entry census's five names (rows 195 to 197, 199, 200), old beside new, nothing else; no
test reads a description. The two descriptions of 199 and 200 stay as they are (no term of the list), named here so the
set is whole. HELD: none (no line says what a page shows, withholds or protects, and none is about money).
