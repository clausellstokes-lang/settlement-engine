# What the engine holds of supply chains: FLOWS MEASURE 1

A reader seat of the eighteenth chair. It measured and built nothing: no file under `src` or `tests` changed. Cut from
the look's lane at `0b10c0f5`. Every row carries a mark: **READ** (read in the code, file and function named),
**MEASURED** (counted by a script under `tools/`, on the corpus named below), **JUDGED** (the seat's judgement where the
tables are silent, with a phrase of reason).

THE CORPUS. The repository's own census of towns: the 720 births of `tests/components/pageCensusWalk.shared.mjs ::
censusPlan('r2')` (six sizes; per size 60 calm and 4 under each of fifteen forced crises), born exactly as
`scripts/census/page-census.render.census.jsx` births them, with no page rendered. Used whole. One pass of all 722 towns
(the census and the look's two) takes 87 seconds in this container. The look's two sample towns (`look-city`,
`look-thorp`) are born as `tests/design/organicSampleTowns.test.jsx` births them and given alone. The fresh city's 31 lines
equal the frozen fixture's (`src/components/organic/samples/towns/city.town.json`) by line and state. Counts read
"all [thorp/hamlet/village/town/city/metropolis]".

## The first screen: what does the engine hold of each thing the owner asks for

| The owner asks for | Holds | Mark | What and where |
|---|---|---|---|
| The houses of one line of supply | HELD IN PART | READ, JUDGED | Each of the 74 lines names a flat list of houses; a line stands when any one is present (`computeActiveChains.js :: computeActiveChains`, L295-301). In 32 of 74 lines that list mixes different steps (a tanner and a cobbler; a mill and a maltster) read as "any one will do" (A1). The houses are a set, never an order. |
| Which are troubled, and what that reaches | HELD IN PART | READ, MEASURED | One state word a line; of 4,620 troubled lines on the census, 4,574 keep a cause in closed fields and 46 keep only a sentence (B1). Trouble passes line to line by two passes with different rules (A5); it reaches the end of every run (the longest run is 3 lines; no town leaves a fed line sound below a troubled one). A line keeps ONE cause: in 612 lines a first cause hides a missing feeder. A house's own state (short of a good, stopped by a siege, events) never feeds the line's state. |
| Where supply starts and where it ends | HELD IN PART | MEASURED | Starts: a line's ground, a house's trade need, a feeder line. Ends: the export list and "produced locally". On the census, 7,234 printed goods outputs (in 548 towns) and 13,522 printed services meet no end the record keeps (law 2); 2,824 cards have nothing going in (law 6); 493 towns hold a ground that is not worked, not sold and not said to be unworked (law 5). |
| What each house hands the next | NOT HELD | READ | No row says which house hands which good to which. Order exists only between whole lines: 17 feeding lists in the table and a second table of 14 lines in the code, which disagree on 20 lines (A1). House to house the engine holds only who can finish another house's work (`houseInputAtHand.js :: FINISHING_TRADES`) and where a house's raw input comes from (`houseInputAtHand`), not from which house. |
| A house standing in for another | HELD IN PART | READ, MEASURED | `FINISHING_TRADES` names 17 houses and the trades that do their work; 40 lines' house lists are true alternatives (JUDGED). Grounds stand in for grounds in 15 lines (534 lines on the census run on one); magic holds up 484. No recipe says "this house can do that house's work" for the rest. |
| One source feeding many | HELD IN PART | MEASURED | Derivable from the rows: on the census a ground stands in 2, 3 and 4 or more lines 606, 388 and 132 times; a house 1,891, 480 and 47 times (B3). Nothing passes a source's trouble to every line it feeds except the line passes. |
| One house needing many | HELD IN PART | READ, MEASURED | A house's need is one label, sometimes two goods in one ("Iron + fuel"): 3,286 houses on the census rosters carry a two-part need, and the import step keeps only the first part (`deriveImportsFromChains`, L942-944). A recipe whole from the tables exists for 66 of the 165 houses lines name (A2). |
| A line completed by trade | HELD IN PART | READ, MEASURED | A missing feeder adds an import by a fixed table of 13 labels, in 460 lines; but only when the line was not already lowered for another cause, and the import list is cut at ten before later writers add more (130 towns lost 261 imports at the cut). The owner's case, raw good sold and worked good bought because the middle house is missing, appears in 5 of 71 towns where a middle house is missing (B5). |
| Something going in and out at every house | NOT HELD | MEASURED | Per card: 2,824 cards have nothing going in and 122 have no output (law 6). Per house: 41 of the 165 houses lines name have no need and no product keyed to them in any table (A2). |

The chair's reading in E-80 point 3 was checked first; where it is wrong or says more than the code, the seat's first
message said so, and the parts below hold the figures.

## PART A: THE TABLES (READ)

### A1. The lines

`src/data/supplyChainData.js :: SUPPLY_CHAIN_NEEDS` holds 74 lines under 11 needs (READ, MEASURED). Fifteen lines name
substitute grounds (a sixteenth, river fishing, carries an empty list); seventeen name the lines that feed them; every
substitute and every ground resolves to a ground of the catalogue (MEASURED, `resourceKeyForLabel`). The whole table, list
by list, with the judgement and its reason, is `data/A1-lines.tsv` (written by `tools/a1-lines.mjs`).

How the code reads each list (READ, `computeActiveChains.js :: computeActiveChains`):

| List | The code reads it as |
|---|---|
| Substitute grounds | any one: the first available (L272-277) |
| Houses | any one: one match runs the line; the row keeps the table's matched names, not the town's houses (L295-301, L389) |
| Raw inputs, intermediate goods | not at all: the row does not carry them (read elsewhere only as "goods a chain touches", `worldPulse/supplyCompleteness.js`, `tierResourceDynamics.js`) |
| Outputs | all made wherever the line stands, the first four kept (L365-370, L390); cut by house only for the arena and for fine arms |
| Feeders | all needed: any missing or troubled entry lowers the line (L520-565) |

Judgement beside the code (JUDGED, a phrase each in the data file):

| List | Judged | Where judgement and code part |
|---|---|---|
| Substitute grounds (15 lines) | alternatives in all 15 | none |
| Houses (74) | 40 alternatives, 32 mixed steps, 2 single | **32**: a list of several steps read as "any one" |
| Outputs (73 with outputs) | 29 made by any house, 42 parted by house, 2 single | **42**: an output only one house (or one outside the list) makes, printed wherever any house stands |
| Feeders (17) | 1 all needed, 7 single needs, 9 single entries that are not a need of the whole line | **9**: an alternative to the line's own ground, or one house's need only |
| Raw inputs (59 lists), intermediates (55) | 4 raw lists name the line's own yields | not read by the code at all |

**83 lists part, in 52 of the 74 lines** (MEASURED from the JUDGED marks). Further faults (MEASURED): two house lists name
one house twice (fishing's Fishmonger, timber's Carpenter (part-time)); Fortifications has no output; the table's feeding
lists and the code's own table (`CHAIN_DEPS`, L472-487) disagree on 20 lines (leather goods: table livestock, code leather,
livestock and hunting; ceramics: table clay, code fuel and reed marsh).

### A2. The houses

The lines name 165 houses (156 with a catalogue id; nine are matched only by the twelve-letter name prefix: Adventurers'
guild, Alchemist, Arena, Boatyard, Cathedral, Major monasteries, Message Network, Monastery, Theater) (MEASURED).

The tables that say something of a house (READ; the schema `src/domain/goods.schema.js` and the index
`src/data/goods/chains.js` name the first five):

| Says | Table (keyed by) |
|---|---|
| what it needs | `TRADE_DEPENDENCY_NEEDS` (exact name; 65 houses, none a leather house); `INDUSTRY_WATER_NEEDS` (4 houses); `RESOURCE_CHAINS` (23 raw chains, their processors); `crisisDependence.js :: HOUSE_TRADE_INPUT` (28 ids), `HOUSE_NEED_INPUT` (3); `facts/houseKinds.js :: MATERIAL_OF` (47 ids), `RUNS_ON_BOUGHT` (3) |
| what it uses up | `INSTITUTION_FINISHED_GOODS_DEMAND` (5 kinds of house, by a fragment of the name) |
| what it makes | the export gates of `computeActiveChains.js` (`GOOD_WORKING_HOUSES` 41 goods, `CHAIN_OUTPUT_INST_GATES` 32, `RESOURCE_GOOD_INST_GATES` 14 goods of 14 grounds); a line's outputs where it is the only house; `RESOURCE_CHAINS` products where it is the only processor |
| what service it gives | `computeActiveChains.js :: INSTITUTIONAL_SERVICE_MAP` (12 rows; always "operational") |
| who can do the same work | `houseInputAtHand.js :: FINISHING_TRADES` (17 houses) |
| where its input comes from | `houseInputAtHand.js :: houseInputAtHand` with `CHAIN_INPUTS` (23 families): a live ground or a house making it, the road, an import by name, or missing |

A RECIPE FROM THE TABLES ALONE (MEASURED by `tools/a2-houses.mjs`; whole means at least one need and at least one thing
made keyed to the house itself, never by matching names across tables): **whole 66, in part 58 (27 needs only, 31 makes
only), not at all 41**. The 66 whole recipes are `data/recipes-whole.json`; every house is in `data/A2-houses.tsv`.
Examples: a Mill is whole (grain from three tables; flour from the gates); a Brewery is in part (water and grain, but no
table says a brewery makes ale); a Tanner (established) is whole only through "Camel leather" (no table says it makes
tanned leather: the gate's word "tannery" does not answer its name); a Courthouse makes legal services and needs nothing
any table names.

### A3. The goods' names

The supply tables hold **522 names of goods** (case aside) (MEASURED, `tools/a3-goods.mjs`). Of the lines' 136 raw inputs,
82 meet a made good of some table by exact name, 29 only through the catalogue's id, and **25 by neither** (eggs, hops, rope
and cordage, water power, fresh water, fine glass sand...): those can never meet a maker.

One good under two names (READ, MEASURED): "Milled timber" and "Milled lumber"; "Sea salt" and "Salt for preservation"
(the engine already calls these twins, D25); "Toll income" and "Toll revenue"; "Flour and meal", "Milled flour" and
"flour"; "Raw hides" (a line's input) and "animal hides" (the ground's commodity). The leather a tanner makes has no name
of its own: lines call it "Tanned leather" and "Leather goods" at once.

THE IDENTITY THE ENGINE KEEPS. `src/data/goods/identity.js` holds only the 33 grounds (`RESOURCE_DATA`: label,
commodities, trade goods), not goods. A canonical goods table exists elsewhere: `src/domain/region/goodsCatalog.js ::
GOOD_CATALOG` (27 goods with aliases; `normalizeGood`, used by `normalizeFinalTradeLists` on every town's trade lists).
279 of the 522 names take one of its ids, 243 take none. It is too coarse to serve as a good's identity: "Baked goods",
"Contraband goods", "Goods storage" and "Iron ore" all take the id `iron`; "Raw gemstones" and "Raw sand" take
`textiles` (MEASURED).

### A4. Stand-ins

| Kind | Where it lives (READ) | What the record keeps once it acted |
|---|---|---|
| A ground for a ground | `SUPPLY_CHAIN_NEEDS` `resourceSubstitutes` (15 lines); `computeActiveChains` L272-281 | `substituteActive`, `resourceInputKey`; the line is vulnerable |
| A house for a house (same line) | the line's house list, read as any one | `processingInstitutions` (the table's matched names) |
| A house for a house (finishing) | `houseInputAtHand.js :: FINISHING_TRADES`, `tradeFinisherIn` | nothing on the line; read by the record's gap writer and the page's gap reader |
| Magic for a failed ground | `chainMagicSubstitution.js :: applyMagicSubstitution` (food, timber, healing, extraction) | `status` (magically sustained or vulnerable), `magicNote` (a sentence), `magicRecovery`; `exportable` set false |
| Goods bought in for a missing line | `deriveImportsFromChains` step 3 (13 labels) | `upstreamMissing`, `upstreamNote` (a sentence), the label on the import list |
| A house's need bought in | `economicState.js` builds `tradeDependencies` from `TRADE_DEPENDENCY_NEEDS`; `deriveImportsFromChains` step 1 | `dependency` on one line; first part of its label imported |
| A mill outside the town | "Access to external mill" in the grain line; L340-361 | `externalMillNote` (a sentence); the line may not export |
| Passing trade for a ground | entrepot lines stand on a crossroads, port or river road (L319-328); magic transit for arcane lines | `entrepot`, state "entrepot"; transit exports marked "(transit)" |
| The road for a house's raw input | `houseInputAtHand` "route" (grapes, glass sand, camels; a market or caravanserai) | nothing stored; read when asked |
| Imports by name for a house's input | `houseInputAtHand` "imported" | nothing stored; read when asked |

### A5. State

Every place a line's or a house's state is set, lowered, raised or overridden, in the order they run (READ):

| # | Where | Can turn | Reason kept |
|---|---|---|---|
| 1 | `computeActiveChains` L433-453 (base) | none to impaired (ground spent), vulnerable (substitute ground; a house's trade need), running (a ground of the town names the line), entrepot, operational | closed fields: `resourceInputCondition`, `substituteActive`, `dependency` |
| 1b | same, a trade need marked critical (a crisis, or an isolated road) | to impaired outright | `dependency.severity` |
| 2 | `CHAIN_DEPS` cascade, L489-507 (code table, 14 lines, before magic) | running to vulnerable, only on an impaired feeder; never an operational line; a missing feeder does nothing; a vulnerable feeder adds a sentence only | `upstreamNote` (a sentence of internal names) |
| 3 | `applyMagicSubstitution` | impaired or spent to magically sustained or vulnerable (healing: impaired to vulnerable) | `magicNote` (a sentence), `magicRecovery` |
| 4 | multi-order pass 1, L520-546 (the table's 17 lists, after magic) | running or operational to vulnerable on a missing feeder (and the import) or an impaired or vulnerable one; a line already lowered keeps its first cause and records neither | `upstreamMissing` or `upstreamWeak` (internal ids) and `upstreamNote` |
| 5 | pass 2, L551-565 | the same for a troubled feeder, for lines the first pass met too early | `upstreamWeak`, `upstreamNote` |
| 6 | `economicState.js` L707 | a line whose label the world law refuses is removed | none |
| 7 | `customTradeEndpointIntegration.js` L118 | a custom line to "unexploited" | none |
| 8 | the card, `facts/tradeAtWork.js :: chainCrisisStateShown` | a working line PRINTS impaired under famine (its ground is the failed food source) or a siege (field work, trade); a line run only through "Access to..." prints no state; the stored state is not changed | none stored: computed at print |
| 9 | the world's later turns: `worldPulse/calamityKernel.js` (removes lines), `institutionLifecycle.js` and `resourceDynamicsKernel.js` (born again from the roster and grounds) | any | as at 1 to 5 |
| H1 | a house: `entities/status.js` (events) | active, impaired, removed, destroyed, vacant | an impairment with its event |
| H2 | a house: `houseInputAtHand.js :: housesShortOf` | "short of" a good (the record's gap unanswered, a spent ground, its trade's good not had) | the good's noun |
| H3 | a house: `tradeAtWork.js :: houseStoppedBySiege` | stopped or curtailed by a siege | none stored |

The services the page prints beside the lines (`deriveInstitutionalServices`) are always "operational"; in the look city
seven of its fifteen "Operational" cards are such services, not lines (READ, MEASURED on the minted page).

DOES TROUBLE REACH THE END OF A LONG RUN? The longest run of lines feeding lines is 3 lines (two links), in the table, in
the code's table and in both together (MEASURED over the table's 18 links, the code table's 21 and the 33 of both: iron,
smelting, weapons; also grain, food processing, garrison and herds, husbandry, caravans). Two passes always reach the third line. On the census **no town leaves a
fed line sound below a troubled feeder** by the table's lists (MEASURED, 0 of 9,589 lines). The code's own table leaves
30 lines sound below a vulnerable feeder by design (it only adds a sentence) and one operational line below an impaired
one (`r2s-religious_conversion-town-1`, caravans below husbandry), because it lowers only a running line (MEASURED).

## PART B: THE TOWNS (MEASURED, `tools/b-towns.mjs`, `tools/b5-b6.mjs`, `tools/b5-caps.mjs`)

### B1. Lines, states and causes

The census's 720 towns hold **9,589 lines** [212/432/499/1,581/3,053/3,812]. States: vulnerable 3,498, operational 2,225,
running 2,134, impaired 998, entrepot 610, magically sustained 124. **Troubled: 4,620** [60/102/141/638/1,288/2,391].

Causes the record keeps in closed fields (a line may hold several): a house's trade need 2,490 (2,395 vulnerable, 95
critical); a spent ground 1,403; a substitute ground 534; magic 484; a missing feeder 460; a troubled feeder 179.
**46 troubled lines keep only a sentence** (the code table's cascade writes no field); **none keeps nothing**. In **612
lines a first cause hides a missing feeder**: the line was already lowered, so its absent feeder is neither recorded nor
bought.

The look city: 31 lines (14 vulnerable, 8 running, 8 operational, 1 entrepot); its troubles are eleven trade needs, one
substitute ground (Leatherworking on the hunt in place of grazing land) and two missing feeders (Leather & Hides: herds;
Fortifications: stone, beside its own quarry). Behind the words: the two leather cards are vulnerable for two different
causes; the brewing card's row holds four outputs (ale, beer, malt, mead) and the minted page prints none, though "Ale
(barrel)" and "Beer (barrel)" stand on its "produced locally"; the garrison's card holds the city watch's need of "Iron +
fuel" and its table names food processing as its feeder. The look thorp holds no line.

### B2. Six laws (counts of towns in breach, then of items; three examples each)

| Law | Towns in breach | Items | Examples |
|---|---|---|---|
| 1. What a line takes has a source (by the engine's own links) | 352 [0/8/12/98/116/118] | 652 feeders absent and not bought; 367 house needs not imported; 354 more whose need is a word the import list refuses by design (ley lines, trade access) | r2r-hamlet-18 furs: feeder hunting absent, "Raw furs and pelts" not imported; r2r-village-0 caravans: warehouse feeder absent, not imported; r2r-town-3 fortification: Town walls needs stone, not imported |
| 1, by name (a raw input meets a ground, a line, a local good or an import) | 715 | 7,816 raw inputs meet nothing by name | r2r-thorp-0 parish: "Ritual components"; r2r-thorp-1 forage: "Eggs" |
| 2. Every printed output has an end (exports, a line that takes it by name, produced locally) | 548 for goods; 707 with services | 7,234 goods, 13,522 services | r2r-thorp-12 grain: "Baked goods"; look-city Leatherworking: "Boots and shoes" |
| 3. Every import is claimed by a line or a house's need | 445 [0/13/103/117/113/99] | 971 unclaimed by name | r2r-hamlet-18: "Salt"; r2r-hamlet-19: "Iron ore"; look-city: "Replacement arms and basic equipment" |
| 4. Every export is traced to a line's output or a ground's good | 60 [0/0/0/21/38/1] | 63 (service exports, 1,604, counted apart) | r2r-town-7: "Quality tools and weapons"; r2r-town-9: "Military services, standing army leasing..." |
| 5. Every ground is worked, sold raw or said unworked | 493 [103/82/95/84/63/66] | | r2r-thorp-0: hunting grounds; r2r-thorp-1: mill sites; look-thorp: deep harbour |
| 6. Every card has something in and something out | 703 | 2,824 cards with nothing going in; 122 with no output | r2r-thorp-0 parish: nothing in; look-city Fortifications: no output |

Where the imports come from (law 3's count by origin, items): a line (its feeder or its house) 1,716; a kind of house that
uses it up (`INSTITUTION_FINISHED_GOODS_DEMAND`) 883; a spent ground 651; the necessities 468; a house's need off every
line 200; the tier's rule 28 (where the rule's label is also a finished-goods label it is counted there); unclaimed 971.
Names are compared exactly, a trailing bracket struck; the canonical subsumption renames some imports, so a part of the
unclaimed may be a renamed claimed good.

### B5. A missing middle step

Five steps (JUDGED; the house words are in `tools/b5-b6.mjs`). A town is counted where its ground gives the raw good, a
house that needs the worked good stands, and no house that works it stands:

| Step | Towns | Raw good on exports | Worked good on imports | Both (the owner's picture) |
|---|---|---|---|---|
| hides, tanner, leather, cobbler or saddler | 6 [0/0/3/3/0/0] | 3 | 0 | 0 |
| grain, mill, flour, bakers | 0 | 0 | 0 | 0 |
| iron ore, smelter, iron, metalworkers | 10 [0/0/0/7/3/0] | 4 | 3 | 0 |
| timber, sawmill, lumber, carpenters or yards | 44 [0/3/15/18/8/0] | 29 | 0 | 0 |
| wool, weavers, cloth, tailors or dyers | 11 [0/0/5/3/3/0] | 9 | 6 | 5 |

So the owner's case is completed by trade in **5 of 71** such towns. The look city has no missing middle step of these
five (it holds a Tanner, a Mill, Weavers and a Sawmill). The necessities' list (`primaryTradeLists.js`, read whole) adds
salt and like staples by tier; it names no worked good.

THE CAPS (`tools/b5-caps.mjs`, a second birth with a load hook that only counts, no file changed): the chain-derived export
list stands at or over its cap of twelve in **250 towns** [0/0/7/45/99/99] and the rules would have added **2,490 goods**
past it; the import list stands at or over ten in **130 towns** [0/0/0/0/25/105], **261 goods** past it. The caps are
not caps on the record: later writers add after them, and the final lists stand above twelve exports in 235 census towns
(up to 22) and above ten imports in 262 (up to 15).

### B3. Shared sources and many needs

A ground stands in 2, 3, and 4 or more lines 606, 388 and 132 times over the census; a house 1,891, 480 and 47 times.
3,286 houses on the census rosters carry a need of two goods in one label (MEASURED). In the look city the Hunting grounds
stand in four lines and the Tanner (established) in three.

### B4. Stand-ins in use

Lines on a substitute ground 534; held up by magic 484; buying for a missing feeder 460; on a mill outside 40 (thorps and
hamlets only); lines where two or more houses of the list stand 4,989; lines hanging on one house 4,600 (MEASURED).

### B6. The reasons' words

The record keeps **715 sentences** on its lines (`upstreamNote`). Tested by the record's own facts:
"Needs imported X: no local source", 460: **98 false** beside the town's own ground of X (fortifications asking for stone
beside the town's quarry, r2r-hamlet-16), and 27 whose import is not on the list (an isolated road). "Upstream X chain is
impaired", 179: **153 false**, the named line being only vulnerable (weapons over a vulnerable smelter, r2r-town-42).
The code table's 76 sentences are true by construction. The earlier chair counted 337 of 432 and 149 of 175 on an older
tree; this seat's test of the first sentence is narrower (X's own ground or substitute ground only), which is why its
count is lower; the second agrees in kind.

### B7. Not begun

B7 (the recipes of A2 with the one rule "trouble passes down a need only where that need has no other sound source") is
named in the resume plan below and was not begun.

## PART C: WHAT A RESTATEMENT WOULD MOVE (READ; nothing built)

### C1. Who reads the lines, the export list and the import list

152 files under `src` (tests aside) read `economicState.activeChains`, `primaryExports` or `primaryImports` (MEASURED by
name). By reader, with what each needs of the row:

| Reader | Files (READ) | Needs of the row |
|---|---|---|
| The Economics tab and its flow cards | `components/new/tabs/EconomicsTab.jsx`, `components/new/SupplyChainsPanel.jsx`, `components/new/tabHelpers.js`, `components/organic/proving/EconomicsLedger.jsx`, `economicsView.js` | each line's label, need, state word, ground, houses, outputs, notes; the counts by state; both trade lists |
| The card's crisis word and the arrival scene | `domain/facts/tradeAtWork.js` (`chainCrisisStateShown`, `tradeAtWorkOf`), `facts/chainWorking.js`, `facts/chainRites.js` | state, ground, need, houses |
| The record's other facts | `domain/facts/houseInputAtHand.js` (houses short of a good read the lines' grounds and houses), `defenseGenerator.js` (a healthy line feeds the defence), `safetyProfile.js` (criminal lines), `chainYield.js` (an impaired line yields nothing) | state, dependency, substitute, houses |
| The display layer | 16 files of `domain/display` (the general desk, search, Resources, validation lines, the players' veil) | lines and both lists |
| The print | `pdf/sections/SupplyChainFlow.jsx`, `EconomicsTrade.jsx`, `ResourcesProduction.jsx`, `Services.jsx`, `pdf/lib/viewModel.js`, `viewModelBodySlices.js`, `headlines.js` | as the tab |
| The prose | 6 files of `data/dossierStateProse` and `domain/display/stateProse`; `narrativeGenerator.js` (tab economics) | lines, states, both lists |
| The world's later turns | 9 to 14 files of `domain/worldPulse` (calamity, lifecycle, resource dynamics, supply completeness); `domain/region` (regional goods), `domain/events` | lines rebuilt; both lists as goods |
| Editing and invariants | `domain/edit/recordInvariants.js` and two more | the count and roster of lines |
| Out of the app | `supabase/functions/_shared/engineBundle.js` and the AI grounding, charter and output-schema bundles; `generate-narrative/prompts.ts`; migration 215 | both lists and the lines as the AI reads them |
| Tests | 205 files read the lines, 418 the exports, 362 the imports (by name) | |

### C2. What holds those lists or a line's state

| Holder | What (READ) |
|---|---|
| The golden master | `tests/fixtures/generator-golden-master.json` over `tests/property/generatorGoldenMaster.test.js`: 525 configurations at four seeds; a restated line moves every row |
| The look's frozen towns | `src/components/organic/samples/towns/city.town.json`, `city.ledger.json`, `thorp.town.json`, `thorp.ledger.json`, and every minted look page of Economics under `docs/samples/organic-craft/` |
| Saved towns | `tests/fixtures/save-museum` (2 files), `tests/fixtures/legacy-saves` (1), one more fixture and one lint fixture hold the lists |
| Censuses | the page census (`scripts/census/page-census.mjs`, its register: no row is named for lines, exports or imports by its id, but its page checks read the page these print on); the composed-prose manifest (`tests/property/dossierProseManifest.test.js`) |
| Guards that pin a figure | the device ceilings (`tests/design/dossierDeviceCeilings.base.json`), the frozen towns' size bound (`tests/design/organicSampleTowns.test.jsx`) |

Every one of these is the owner's to sign when it moves (COMMON point 8); none was touched.

### C3. A tab of its own in Systems

| File | What a new sub-tab touches (READ) |
|---|---|
| `src/components/OutputContainer.jsx` | the routes' table (`TABS`, L133-138), the groups' table (`TAB_GROUPS.systems`, L111), the tab's render case (L713) |
| `src/components/HowToUse.jsx` | the how-to page's table of tabs (L404) |
| `src/pdf/SettlementPDF.jsx` | the print's groups (it reads `TAB_GROUPS`) and `pdf/sections/SupplyChainFlow.jsx` |
| `src/domain/dossier/dossierSearch.js` | the search index by tab |
| `src/domain/display/galleryVeil.js` | the players' page and the gallery by tab |
| `src/components/dossier/DossierNarrativeBanner.jsx` | the tabs that carry a narrative note (L30) |
| `src/components/new/generalDeskRead.js` | the general desk's links to a tab (L146) |
| `src/generators/narrativeGenerator.js` | a note addressed to the economics tab (L595) |
| `src/components/organic/samples/look/LookOverview.jsx`, `registry.jsx` | the look's samples by tab |
| Guards that count tabs | `tests/ui/dossierTabGroups.walker.test.js`, `tests/ui/dossier.smoke.test.jsx`, `tests/ui/versionsMount.test.jsx`, `tests/components/aboutCurrent.test.jsx`, `tests/design/organicSampleTowns.test.jsx`, `tests/design/dossierDeviceCeilings.test.jsx`, `tests/lint/proseNumerics.test.js`, `tests/domain/dossier/entityIndex.test.js` |

No other tab links to Economics by a call naming it (MEASURED: none).

### C4. The units a build would fall into (JUDGED)

1. **A goods identity for supply**: one name per good, the twins joined, the 25 inputs that meet no maker given one. Moves the tables' words only; the regional catalogue is too coarse to serve.
2. **The recipes**: per house its needs (all of), each need's sources (any of), what it makes, who can do the same work. 66 come whole from the tables; 99 want facts the owner signs.
3. **The line as steps**: each line's houses in order; 32 mixed house lists split, 42 parted outputs given to their houses; the feeders as needs of a step; the code's second table merged or retired (20 disagreements).
4. **State from the recipe and the one rule**: every cause kept, not the first (612 hidden today), the reasons in closed words (251 false sentences go). Moves every line's state, so every stored town: the golden master, the frozen towns, the saved fixtures.
5. **Trade from the same account**: exports and imports as the difference of what is made and taken here; the caps and the writers that come after them ruled (250 and 130 towns past the caps today); the necessities and the 13 labels folded in.
6. **The tab**: Supply Chains in Systems, the flows and the custom chains moved, Economics keeping its lists and one link; the files of C3, the print, the players' page; the look's pages minted again.
7. **The owner's signing**: the golden master, the frozen towns and their size bound, the ceilings, the prose manifest, as each unit moves them.

## RESUME PLAN

A successor starts here alone. The corpus: `node docs/chair/2026-12-11/eighteenth/flows-measure/tools/birth-corpus.mjs
<scratch>/corpus.json` (87 s); every other tool names its one command in its head. Parts A to C stand. Open: B7, a script
outside `src` that applies `data/recipes-whole.json` and the one rule ("trouble passes down a need only where that need has
no other sound source") to each town and compares the troubled lines and houses with today's count (B1: 4,620 lines). It
needs a goods identity to join a need to a maker (A3): without one it would match names, which the chair ruled out, so
its first step is to say which identity it uses.
