`git rev-parse HEAD` at my start: `cd71eacbaceb6e90362849869826860e3b9585ce` (the tip of `lane/supply-account-2026-12-12` by name at 12:44 UTC).

# ENGINE STEP MEASURE 1: THE MEASURE BEFORE THE ENGINE STEP

A reader seat of the eighteenth chair (start file `prompts/START-ENGINE-STEP-MEASURE-1.txt` on the record at
`05590128ce`). It changes nothing under `src`, `tests`, `supabase` or `scripts`. Its branch
`lane/engine-step-measure-2026-12-12` is cut at `cd71eacbac` and every count below is by a tool under `tools/`,
run on that tree, its table pinned under `data/`. Every time below is from `date -u`.

THE BASE (13:03 UTC): the five supply test files 718 of 718; the 14 files of both walkers, the ten base reds and the
release line's two, one run by name: 28 failed of 337 in 12 files, equal to SUPPLY 4's named set; both walkers green.

THE ONE RUN. `tools/corpus-dump.mjs` births the 720 of the corpus exactly as the account lane's `a3-run.mjs` does
(`censusPlan('r2')`, the same configs and seeds), with the pipeline's own `onStep` hook, and writes per birth the two
lists after every step that moved them, the record's supply fields, the account's input and output, the twelve laws'
breaches, and the time of the birth and of the account apart. Its file is scratch; the row tools read it and their
tables are pinned. `tools/m1-trace.mjs` is a second pass that digests seventeen supply fields after every step.

## M1. THE WRITERS

THE STEPS BY EXECUTION: `data/m1-trace.md` (per step and field, the towns in which the step changed the field).
THE WRITERS BY READING, in the birth's own order (the table below). The rule column says by which rule the writer
decides: a table's row by id or key (ID), a fragment or pattern of a house's or a good's name (LIKENESS, law 12's
class), a chance draw (DRAW), or a fixed cut (CUT).

BY EXECUTION, THE LISTS (the dump's step snapshots, 720 births): the two trade lists are moved by THREE steps only,
`generateEconomy` (684 towns), `economyReconcilePass` (447) and `generateNarratives` (377); nothing after the steps.
BY EXECUTION, EVERY FIELD (`data/m1-trace.md`, `tools/m1-trace.mjs`, 720 births in 121 s): the grounds are written by
`resolveResources` alone (720) and never after; the houses by `assembleInstitutions` (720), then `subsumptionPass`
(189), `cascadePass` (442), `isolationPass` (32), and AFTER THE ECONOMY by `factionCorrelationPass` (92) and
`coherenceRepairPass` (109); the economy (lists, lines and states, food record, trade dependencies, income) in
`generateEconomy` (lines in 715, food record 720, dependencies 421; imports 4,323 labels added, exports 6,394) and
AGAIN in `economyReconcilePass` (imports 442 towns: 440 labels added, 663 removed; exports 58 towns; lines' states 80;
food record 154; dependencies 30); `generateNarratives` adds 817 import labels in 377 towns and writes the resource
analysis (720) and the viability's dependencies (382).

| # | Step (order) | File :: function | Writes | Reads | Rule |
|---|---|---|---|---|---|
| 1 | resolveResources | `steps/resolveResources.js` | the grounds (`config.nearbyResources`), each ground's state (the depletion sidecar) | terrain, route, the user's resource settings | DRAW (one draw per slot, the step's stream), terrain compatibility by key (ID) |
| 2 | assembleInstitutions; then cascadePass, factionCorrelationPass, coherenceRepairPass, subsumptionPass | `steps/assembleInstitutions.js :: rowRoll` (withheld at :581, :631); `cascadeGenerator.js` :213; `factionCorrelation.js` :227 | the houses | catalogue rows by tier; `landWithholdsHouse` | DRAW per row; withholding by the house's `livesOn` (exact name, ID) against `TERRAIN_DATA.withholds` and `LAND_GIVERS` (ID) |
| 3a | generateEconomy | `economy/tradeGoods.js :: generateTradeIncomeStreams` | `necessityImports`, `transit`, `localProduction`; a pre-list of exports and imports | houses, grounds, tier, route | exports: DRAW per row of `GOODS_MODIFIERS_BY_TIER`; imports: `UPGRADE_GOODS_BY_TIER` by tier (ID); salt by LIKENESS (`isSaltPreserved`). THE PRE-LISTS ARE OVERWRITTEN AT 3m (their draws still advance the stream) |
| 3b | generateEconomy | `economy/primaryTradeLists.js :: buildPrimaryTradeLists` | `necessityImports` (+grain, salt, "Iron (weapons)", herbs under a siege, famine, plague); the lists before the chains | stresses, the pre-lists, the goods toggles | stresses by key (ID); imports CUT at 10; toggles by LIKENESS (`includes`) |
| 3c | generateEconomy | `economy/economicState.js` (stage five, :560 to :632) | a military services export; a slave-trade export and import | the houses' names, power flags | LIKENESS (`includes('mercenary')`, `'garrison'`, `'market'`); the slave label by DRAW (`_rng`) |
| 3d | generateEconomy | `economicState.js` :646 to :682 | `tradeDependencies` (law 9's reasons) | `TRADE_DEPENDENCY_NEEDS` by the house's exact name; grounds | ID for the house; the home check by ground key and `localSupplyEvidence.js` regex (LIKENESS); a house here that makes the good is never asked |
| 3e | generateEconomy | `foodGenerator.js :: generateFoodSecurity` | `foodSecurity` and its `foodRecord` (band, shares) | houses, grounds, tier, route | numbers by table; crop fortune by a label-keyed fork (DRAW) |
| 3f | generateEconomy | `computeActiveChains.js :: computeActiveChains` | the lines (`activeChains`) and each line's `status` (running, vulnerable, impaired, entrepot, operational) and notes | houses, grounds, depletion, trade dependencies, the magic dial | a line's processor by `institutionMatchesProcessor`: an id set built from a FUZZY PATTERN over the catalogue's names (LIKENESS); outputs held by the food record (`goodsHeldByFoodRecord`) |
| 3g | generateEconomy | `computeActiveChains.js :: deriveExportsFromChains` | the export list's core | grounds (`RESOURCE_DATA.tradeGoods`), the lines' outputs | the land's goods behind extraction and processing gates by keyword (`institutionMatchesGate`, LIKENESS); each exportable line's FIRST TWO outputs (CUT); transit; siege 3, occupation 5 (CUT); the list CUT at 12 |
| 3h | generateEconomy | `computeActiveChains.js :: deriveImportsFromChains` | the import list's core | lines, necessity imports, tier | a line's `dependency.resource` first part; `UPSTREAM_IMPORT_LABELS` by line id (ID); tier constants; grain by LIKENESS (`r.includes('grain')`); CUT at 10 |
| 3i | generateEconomy | `computeActiveChains.js :: deriveLocalProductionFromChains`, `deriveServiceExports` | `localProduction`; the service exports | lines, houses, terrain | `INSTITUTIONAL_SERVICE_MAP` (ID by row) |
| 3j | generateEconomy | `economicState.js` :741 | shortage imports (town and up) | the spent grounds | `resourceShortageImport` by ground key (ID) |
| 3k | generateEconomy | `finishedGoodsDemand.js :: computeFinishedGoodsDemand` (with `data/finishedGoodsCategory.js`) | an import label by the size of the gap; an export bonus where supply exceeds demand by more than 2 | houses' names; grounds | consumers and suppliers by a FRAGMENT of the house's name (`n.includes(keyword)`, LIKENESS); the maritime rows only on a water route |
| 3l | generateEconomy | `economicState.js` :764 to :777, `customTradeEndpointIntegration.js :: restoreStageFiveTrade`, `applySubsistenceTradeBoundary` | THE OVERRIDE: exports = 3g + 3k + services; imports = 3h + 3j + 3k; stage five re-seated; an isolated thorp or hamlet cleared (its lines `unexploited`) | | toggles struck by LIKENESS |
| 3m | generateEconomy | `neighbourEconomicBias.js :: applyNeighbourEconomicBias` | exports CUT to 4, a patron's good added | the neighbour's bias | DRAW-free; the bias by the neighbour |
| 3n | generateEconomy | `customTradeEndpointIntegration.js :: normalizeFinalTradeLists`; `exportsImportedShort.js`; `primaryTradeLists.js :: sayHowLittleGrain` | both lists | | `goodsCatalog.js :: subsumeTradeGoods` and `reconcileTradeLists` (a canonical good by LABEL); grain by regex (LIKENESS) |
| 3o | generateEconomy | `economicState.js :: trueIncomeDesc`, `keepRowsThePageBearsOut` | PROSE: each income line's sentence | the lists, the lines, the food record | phrases by LIKENESS over the lists |
| 4 | economyReconcilePass | `steps/economyReconcilePass.js` | the economy DERIVED AGAIN where the roster changed after step 3 (`_rosterChangedAfterEconomy`, set by factionCorrelationPass and coherenceRepairPass); demand imports appended, CUT at 10; `finalizeTradeLists`; grain again | factions, the culture | `demandProfile.js :: computeDemandImports`: the culture packs' own labels (law 12's 418, M5) |
| 5 | generateNarratives | `resourceGenerator.js :: generateResourceAnalysis` (:897 to :916) | imports brought at birth; the words of an imported gap; `resourceAnalysis` (gaps, story rows: PROSE "runs on imported X") | the record in the making, the seed | `importsBroughtAtBirth`, `importWordsOfImportedGaps`; the birth's picks by the seed (DRAW) |

PROSE THAT STATES SUPPLY AS A FACT (writers, not readers): the income lines (3o); each line's notes (`upstreamNote`,
`magicNote`, `entrepotNote`, `externalMillNote`, 3f); each trade dependency's `impact` (3d); the food record's
`foodwaysLine` (3e); the resource analysis's gaps and story rows (5). Readers that turn lists into prose are M2's.

WHAT THE ENGINE STEP RETIRES OR KEEPS, BY THIS TABLE: 3g, 3h, 3k, 3l, 3m and the list half of 4 and 5 are the writers of
the two lists; 3a's two pre-lists are already dead (overwritten at 3l) though their draws are load-bearing for the
stream; 3d is law 9's only writer; 3f is the only writer of a line's state.

THE FINISHED-GOODS STEP ON THE LISTS TODAY (the seating's point 3; `data/m1-fgd.md`, by label over the 720): imports
"Replacement arms and basic equipment" 102 towns, "Quality weapons and armour" 28, "Advanced weapons and armour (bulk
contract)" 52; "Incense and votive candles" 263, "Incense, ritual oil, and vestment materials" 104, "Incense, ritual
oil, sacred texts, and vestment cloth (bulk)" 43; the three maritime labels 15, 38, 32 (only on a port or river route);
"Luxury textiles and exotic goods" 161 (the same label as a tier's structural import); the alchemical 32, 9, 4. Its
EXPORT BONUS (supply above demand by more than 2): "Quality tools and weapons" 92 towns, "Alchemical trade (potions,
reagents)" 124. Neither the bonus nor the water route is carried by the account (E-107 point 2 (e), E-111 point 2 (b)).

## M5. THE BREACHES BY THEIR MAKER

TAKEN AT THE ACCOUNT'S NEWEST TIP, `08dfa07c49b8538d1d4b4b3a8e4262a4f58c0df5` (units D and K2 built), in a worktree of
its own (E-112 point 4 (a)); between `cd71eacbac` and it only `supplyRecipes.js` and `supplyAccount.js` changed, so
every writer of the engine is the same. My own run at `cd71eacbac` equals the lane's `corpus.md` on all 17 law and
class rows. Table: `data/m5-makers.md` (`tools/m5-makers.mjs`). A label is traced to the step where it first stood and,
inside the economy, to the one table of M1 that writes exactly that label. LAW 10 IS THE SUM of law 1's imports part
and law 2's breaches (15,796 = 5,104 + 10,692, checked by the tool), so it is not counted again.

| Class | Law | Count | Writer (M1) | Rule that fires | A ruled unit not yet built (S2, H, X) moves it? |
|---|---|---|---|---|---|
| A good the account brings in, on no list | 1 (and 10) | 5,104 | 3h, 4, 5 (every import writer) | the list CUT AT TEN: 4,117; the engine has no row for the need: 987 (townsfolk 245 of them) | H: yes, upward (the townsfolk's wants and fuel brought in) |
| A house's `wins` need unmet, in no class | 1 | 202 | 2 (the house drawn) | the account's defect (my find sent at about 13:07 UTC): no cause on a `wins` need; 122 deposit houses with no ground, the rest on a spent ground | S2: no (same code path). The engine step's withholding: the 122 |
| An unmet need for want of a road | 1, noRoad (lawful) | 435 | 2 | | no |
| A good the account sells, not on the exports | 2 (and 10) | 10,692 | 3g | the list AT TWELVE OR MORE: 7,464; with room on the list (a house's good no line names, or a land good the export gates refuse): 3,228 | X: yes, by its letter (an unlisted MAY good is used, not sold) |
| An import with no taker | 3 | 3,130 | 3j shortage labels 747; 3k finished goods 666; 3h dependency 541; 5 birth imports 459; upstream labels 372; tier constants 213; necessity 83 | a label written by a table that does not ask whether a house here takes it | H: yes (cloth, metal goods, fuel get the townsfolk as taker) |
| An export with no maker | 4 | 1,160 | 3g chain outputs 729; 3g land goods 216; 3i service exports 186; transit 10; 3k bonus 8 | first two outputs of a line whose house the account does not find; a deposit's good with no house (E-112 (b): 142 breaches, coal 98, iron ore 36, salt 8; towns by tier thorp 14, hamlet 17, village 23, town 27, city 37, metropolis 16; with a taker here or none, in the table) | no (list G moves gems, precious metals) |
| A ground sold raw, none of its goods on the list | 5 | 168 | 3g land branch | gemstone 67, precious metals 41, magical node 33 | no (list G: gems, precious metals) |
| Home first broken | 7 | 1,125 | 3j 318; 3k 238; upstream 216; 3h 178; 5 birth 120; necessity 34 | a label written without asking the account's home sources | no |
| A missing middle step not on both lists | 8 | 210 | 3g with 3h | the chandler's tallow and beeswax 137 | X: maybe (what is sold) |
| A reason of trade that is false | 9 | 1,280 | 3d alone | `TRADE_DEPENDENCY_NEEDS` by exact house name; home asked only of grounds and a regex; bar iron 658, grain 159 | no |
| A service or condition on a list | 11 | 291 | 3g land goods 124; upstream labels 92; 3i services 53; 3j 13; 3f 8 | a condition written as a trade good ("Maritime trade access", "Transit trade"); a service by label | no |
| A name the goods' table does not resolve | 12 | 776 | 4 demand imports 418 (the culture packs); 3h 144 ("Paper", "Capital"); 5 birth 143 ("Grapes and must"); 3i 53; stage five 17 | labels from tables outside the goods' table | no |

THE WORK LIST CHECKED (E-104 point 8; E-105 points 2 (c), 4 (e), 9): the withholding extended to the deposits is M7 (125
houses, 110 towns); the two desert farms and the other single towns of E-105 (c) are not read town by town here; the
record brings in and sells one good in one town 154 times now (luxury goods 43, reagents 34, candles 23: E-104 said 146),
which a list written from the account cannot do; the export lists against MUST and MAY are law 2's row above; the draw
is M6. NO CLASS IS LEFT WITHOUT A WRITER, but one: law 1's 202, which is the account's own defect.

## M3. WHAT HOLDS IT

Table: `data/m3-holders.md` (`tools/m3-holders.mjs`, read-only, about 3 s; it walks `tests/`, `docs/` and every stored
JSON or snapshot outside `src`). The holder counts and governing sentences were gathered by a helper agent of this
seat under my brief; I ran the tool again myself and it reproduces its table (only the head sha moves).

| Holders that tests or registers check | Count | Moves when |
|---|---|---|
| Move on CONTENT (any holder derived from a birth: goldens, census registers, pins over a generated town) | 155 (among them 2,050 hash rows in three goldens) | the lists' goods or a line's state change |
| Move on WORDS only (pins over hand-built records or tables; 1,371 label literals in tests) | 145 | a label's text changes |
| Code-shape registers (field names, not values) | 5 | neither |
| Stored towns in fixtures (loaded forever) | 4 (10 towns) | neither: they keep their old goods and words |
| Not settled without a run (cartography 504 rows, the x46 person digests, goal hashes, the lighting witness) | 4 | unknown |
| Dated records under `docs/` that check nothing | 247 | never re-taken |

THE MOST CONSEQUENTIAL, with the rule that governs each (file:line in the table): the generator golden master (525
whole-town rows; re-recorded only through its door with a signed shift record, the owner's hand), and with it the
release line's version pin; the dossier prose manifest golden (1,050 rows; "only through the signed door"); the herald
knowledge desk golden (475 rows; moved once already by an imports change); the two fixtures' hash pins in
`worldFactRederive`; the fork census's control hash ("takes no update flag"); six "never re-recorded" pins of the
edit tests; the PDF view model's snapshot (`topExport.label`: content and words); the sameness census register (642
rows, 166 tied to the exports, the lines' outputs and the local production; a ceiling that only tightens); the
presumed-things register. EVERY ONE OF THESE MOVES WITH THE ENGINE STEP: it is THE OWNER'S SIGNING (COMMON point 8),
old beside new, at the step's own units.

THE STORED TOWN: every one of these fields rides in the saved record as is; the migrations name none; nothing is
re-derived on load (aliases are read at load only); a whole re-derivation runs only on an applied edit, and only for
a town born by the current engine; no schema constrains their content (one database bound: at most 100 lines). An
edge function's prompt reads the stored exports. So a town saved before the step keeps its old lists and states (M9).

## M2. THE READERS

Table: `data/m2-readers.md` (`tools/m2-readers.mjs`, read-only; by the same helper agent under my brief; I ran it
again and it reproduces its table). 363 readers (one per file and function), 922 hits outside M1's writers. Mode: S
splits or matches a label's text 76; T reads a line's state or a food band 133; P prints a label as it stands 30; C
counts or copies 117; W writes the field outside M1's writers 7 (`mutateWorld.js` writes "<label> (transit)" itself).

| Area | S / T / P / C / W | Break on goods' names | Maybe |
|---|---|---|---|
| display and prose helpers | 20 / 30 / 3 / 24 / 3 | 16 | 4 |
| facts | 14 / 24 / 2 / 10 / 0 | 12 | 2 |
| the living world | 14 / 10 / 4 / 23 / 0 | 3 | 11 |
| other generator files | 12 / 19 / 4 / 11 / 2 | 3 | 9 |
| pages and components | 7 / 17 / 4 / 3 / 0 | 5 | 2 |
| other domain | 4 / 18 / 3 / 23 / 1 | 1 | 3 |
| PDF; region; events; coherence; foundry export; AI prompts | 10 / 13 / 8 / 21 / 1 | 3 | 3 |

43 readers BREAK if a list held goods' printed names in place of today's labels, 34 maybe. The heaviest: the trade
list's printing (`tradeListDisplay.js`: its trade-mark regexes and three tables keyed by today's labels); the need not
brought in (`needNotBroughtIn.js`); the economics page's transit and necessity matches; the economy's prose
(`economyStateProse.js`: the transit pool key, the leading good's noun); the crisis rows' whole-word inputs; the iron
at hand and the war's iron (regex over imports); the military strength's materiel pattern; the magic economy regex;
a house's input at hand; a line at work; the neighbour's bias map; the commodity scan; the food surplus goods; the
living world's calamity (exports matched inside the lines' outputs). The goods' table, probed: of its 214 goods, 115
printed names reach the catalogue's same id as today's labels, 55 one of several, 44 an id no label of today reaches;
the trade list's not-a-good table would lose 11 rows (Food, Commerce, Tolls, Transport and 7 more).

## M6. THE DRAW

Table: `data/m6-draw.md` (`tools/m6-draw.mjs`, at the account's tip `08dfa07c49`).

| Tier | Exports median / max | Towns at 12 or more | Imports median / max | Towns at 10 or more | Stage five (towns) | MUST median | MAY median | MAY that today's list names, median |
|---|---|---|---|---|---|---|---|---|
| thorp | 3 / 9 | 0 | 1 / 3 | 0 | 0 | 3 | 2 | 0 |
| hamlet | 4 / 11 | 0 | 2 / 5 | 0 | 0 | 4 | 2 | 0 |
| village | 5 / 12 | 1 | 4 / 8 | 0 | 0 | 5 | 8 | 1 |
| town | 10 / 15 | 34 | 10 / 15 | 70 | 9 | 4 | 16 | 2 |
| city | 16 / 20 | 104 | 12 / 15 | 120 | 7 | 3 | 42 | 4 |
| metropolis | 18 / 22 | 115 | 13 / 15 | 120 | 1 | 2 | 51 | 3 |

(MUST and MAY are read from the account as built, BEFORE UNIT X: MUST a good sold with no taker or the over crop; MAY a
good made and taken here, sold as used or held because a house works it; the tool's header says so.)

WHAT IS DRAWN BY CHANCE TODAY, BY READING AND BY THE TRACE: NOTHING OF THE EXPORT LIST ITSELF. `deriveExportsFromChains`
(M1 3g) is a pure function of the houses, the grounds and the lines; so is `deriveImportsFromChains` (3h). The chance
behind a town's lists is upstream: the grounds (`resolveResources`, its own stream), the houses (`assembleInstitutions`
one draw per catalogue row, `cascadePass`, `factionCorrelationPass`), the slave-trade label (stage five, `_rng` on the
economy step's stream) and the birth's picks (`generateNarratives`, by the seed). ONE DEAD DRAW: `tradeGoods.js ::
getGoodsModifiers` draws once per row of `GOODS_MODIFIERS_BY_TIER` (`_rng() < spec.p`) and its exports are overwritten
at 3l; those draws are LOAD-BEARING for every later draw of the economy step's stream (the slave label among them).
THE CUTS: imports at 10 (`buildPrimaryTradeLists`, `deriveImportsFromChains`, the demand pass); exports at 12, two
outputs a line, 3 under a siege, 5 under occupation, 4 under a neighbour's bias; later writers append past the cuts
(services; the demand pass; the birth's imports): hence maxima of 22 and 15.

SO "TODAY'S NUMBERS BY TIER" ARE AN OUTCOME, NOT A DRAWN NUMBER. What the ruled draw (E-105 point 4 (c) (vi)) needs:
(a) THE POOL: the account's MAY goods of the town (unit X writes them); (b) THE NUMBER: a figure by tier the chair
fixes; the nearest to today is how many MAY goods today's list names (medians 0, 0, 1, 2, 4, 3), or today's list
length less MUST; (c) THE STREAM: a LABEL-KEYED FORK of the economy step's generator (as `foodGenerator.js` :232 forks
`food.cropFortune`), which consumes nothing of the step's own stream; and the dead draws of `getGoodsModifiers` KEPT
as they are, or the slave label moves. With both, one seed still gives one town, and the only births that differ in
something other than supply are: (i) the towns whose houses change (M7's withholding: 110 towns; every reader of the
roster then moves: services, people, factions, prose); (ii) whatever reads the lists downstream (M2: the living world,
the neighbour's bias map, the economy's prose, the crisis rows, the military strength, the magic economy), which move
wherever a list moves (264 to 464 towns at each unit of the account so far); (iii) the economy derived AGAIN where the
roster changed after it (201 towns), which runs the same writers twice.

## M7. THE LAND AND THE HOUSES

Table: `data/m7-deposits.md` (`tools/m7-deposits.mjs`, at `08dfa07c49`; the same at `cd71eacbac`).

`landWithholdsHouse` decides by the house's `livesOn` (the catalogue family, by exact name), the terrain's `withholds`
(`TERRAIN_DATA`) and `LAND_GIVERS` (routes and native grounds). It is asked AFTER each draw at four places:
`assembleInstitutions.js` :581 (an exclusive group's winner) and :631 (a row), `cascadeGenerator.js` :213 and
`factionCorrelation.js` :227; a withheld house has CONSUMED ITS DRAW (and, in the cascade, its place under the cap),
so no stream moves; `pageCensusFindings.js` :432 reads it as a finding. The grounds are final before the houses
(M1 by execution: `resolveResources` only), so the law can be asked there.

DEPOSIT HOUSES with no ground of their own named (any state) and no named stand-in: 125 HOUSES IN 110 TOWNS.

| House | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| stone quarry | 0 | 5 | 5 | 5 | 11 | 31 | 57 |
| salt works | 0 | 8 | 11 | 10 | 9 | 10 | 48 |
| mine | 0 | 0 | 2 | 5 | 1 | 5 | 13 |
| open-cast mine | 0 | 7 | 0 | 0 | 0 | 0 | 7 |

The account reads 122 of them short (own cause) and 3 stopped; 94 rows say `generated`, 31 carry no source. On a SPENT
named ground (lawful, impaired): 57 (quarry 32, mine 23, salt works 2). Usable: 178.

THE STEP THAT DRAWS THEM (`data/m7-steps.md`, `tools/m7-steps.mjs`, the 110 towns born again with `onStep`): 94 of the
125 are drawn by `assembleInstitutions` (quarry 43, salt works 31, mine 13, open-cast mine 7); the other 31 (quarry 14,
salt works 17, all town and up) stand on the roster with no catalogue id (the adapter resolves them by exact name), so
this tool does not see their step; they are the 31 rows with no `source`. RULED SINCE (the chair, 13:09 UTC, unit C):
`noGround` is a breach under its own label and `groundSpent` a lawful class.

WHAT THE EXTENSION NEEDS. (a) The thing a deposit house lives on is not one of today's four (`fish`, `timber`, `game`,
`furs`) and the law is TERRAIN-KEYED: a deposit must be withheld ON EVERY TERRAIN unless named, so the extension is a
second clause, not a row of `withholds`. (b) Its givers are the house's own `wins` and their stand-ins, which live in
`src/data/supplyRecipes.js`; today `tests/joins/supplyRecipes.test.js` :366 holds that NO FILE UNDER src IMPORTS THE
RECIPES but `src/domain/supply/` (and `supplyGoods.test.js` :292 the goods' table likewise): the draw cannot read them
without that guard moving, or the deposit grounds are written into the catalogue's family as their own field (a
registry row, read by name as `livesOn` is). (c) The same four call sites; nothing else. It would refuse the 125.

EVERY OTHER PLACE WHERE THE BIRTH GIVES WHAT THE ACCOUNT THEN FINDS UNLAWFUL, by class (houses or goods): a deposit
ground with no house, its good on the sold list (E-112 point 4 (b)): 142 breaches of law 4 (coal 98, iron ore 36, salt
8), written by the land branch of 3g (`landRaw`) and by a line's outputs (`chainOutput`), in 134 towns by tier in
`data/m5-makers.md`; the same grounds lying unworked, lawful: 507 (iron 130, coal 113, quarry 92); a living-land house
with no ground named (S2's spent stand-ins among them): 9; a house on a spent ground: 36 besides the deposits; a house
short for want of a road: 221 (lawful); a house the record stops: 135 (lawful).

## M4. THE WORDS ON THE LISTS

Table: `data/m4-words.md` (`tools/m4-words.mjs`, at `08dfa07c49`; the owner's city from a one-birth dump,
`corpus-dump.mjs <out> city`). 352 DISTINCT LABELS stand on the two lists over the corpus.

| Kind (by the goods' table, letter for letter) | Exports: distinct / uses | Imports: distinct / uses |
|---|---|---|
| one good | 116 / 3,387 | 38 / 2,456 |
| several goods | 7 / 550 | 26 / 1,522 |
| a service | 33 / 2,121 | 1 / 66 |
| a condition | 4 / 82 | 0 |
| a class name | 7 / 216 | 3 / 168 |
| nothing the table resolves | 5 / 71 | 117 / 705 |

THE TWO FORMS, on the owner's city (the full old-beside-new is in the table; the account as built, before unit X):
brought in, TODAY 12 labels ("Iron", "Paper materials", "Luxury materials", "Capital", "Replacement arms and basic
equipment", "Incense and votive candles", ...); (a) 19 goods each by its one name (Ash wood, Iron, Clay, Cut stone, Draft
horses, Fine cloth, Gemstones, Glass, Grain, Incense, ...); (b) a label kept: only 6 of the 19 have a label of today's
to keep ("Iron", "Clay and raw materials", "Cut stone and masonry", "Luxury textiles and exotic goods", "Incense and
votive candles", "Precious metals"); the other 13 have NONE and would print by the good's name anyway. Sold: today 19
labels, ten of them services; (a) the account's goods by name; (b) a label of today for 6 of them.

THE PROPOSAL. (a) A LIST HOLDS GOODS, EACH PRINTED BY ITS ONE NAME, the services and conditions never on it. Why: (b) is
not a real choice: today's labels exist for a minority of the goods the account names (6 of 19 in the city), and a
label that names several goods ("Incense and votive candles") would put on the list a good the account does not bring
in (candles are made in the city), which is law 3 or law 10 again; and 117 import labels resolve to nothing. (a) holds
law 12 and law 11 by construction. ITS COST: the 43 readers of M2 that match today's label text break and are cured
in the step's own units (the trade list's printing and its three label tables, the need not brought in, the economics
page's transit test, the economy's prose, the crisis rows, the iron and war readers, the materiel and magic patterns,
the house input and line at work, the neighbour's bias map, the commodity scan, the food surplus goods, the calamity);
the 145 WORDS-only holders of M3 move (139 test pins over hand-built records); the content holders move under either
form. A STORED town keeps its old labels (nothing re-derives on load), so every reader keeps reading today's labels
too: the cure must read both, or a stored town's lists are read through `goodsOfListName` at load. The marks the code
appends ("(transit)", "(naval route only)", "(taxed by occupation)") become a field of the entry, not text. (b) would
cost fewer readers but keeps law 12's class alive and cannot say most of the account's goods.

## M8. THE SEAM, PROPOSED

I RULE (A): ONE PASS, BUT AT THE END OF `economyReconcilePass`, NOT OF `generateEconomy`. The rows show why.

THE MEASURES IT RESTS ON. (1) The roster changes AFTER the economy in 201 towns (`factionCorrelationPass` 92,
`coherenceRepairPass` 109) and the economy is then derived again; the lists move again in 447 towns there and once
more in 377 at `generateNarratives` (M1). A pass at the end of `generateEconomy` would be overwritten; the first point
where houses, grounds, road and food record are all final is the end of `economyReconcilePass`. (2) Every class of
breach has a writer of M1 (M5) and the list writers are many (3g, 3h, 3j, 3k, 3l, 3m, 3n, the demand pass, the birth's
imports): curing each where it stands (B) means teaching eight writers the account's answer, twice in 201 towns, and
the cuts at 10 and 12 alone make 4,117 + 7,464 breaches. (3) THE COST: over the 720, the births took 116.5 s and the
adapter, the account and the twelve laws 13.3 s (my run at `08dfa07c49`; 131.1 s and 14.5 s at `cd71eacbac`): AT MOST
ABOUT 18 MS A BIRTH, 11 PER CENT, the laws included; the pass runs the adapter and the account only.

THE CHAIR'S READING OF E-110 POINT 5 (a), CONFIRMED AND CORRECTED. If the engine writes the two lists from the account,
laws 2, 3, 4, 7, 8 and 10 hold by construction (no cut), AND ALSO: law 5 (a ground is "sold raw" only where the
account sells a good of it, which the list then names); law 11 for conditions (the account never sells one; the services
it gives are written or not by the chair's word); law 12 under M4's form (a). LEFT: law 1's unmet needs in no class
(the 202 of M5: the 122 deposit houses with no ground, which the withholding of M7 removes, and the houses on a spent
ground, which the account's own defect miscounts: my find); law 6 (the tables; 0 breaches now); law 9 (3d writes the
reasons of trade by itself: 1,280).

WHAT THE PASS RETIRES: the list half of 3g and 3h; 3j's and 3k's labels (the finished-goods step's import labels and its
export bonus, NOT CARRIED, as ruled); the demand pass's labels (the culture packs' 418 of law 12: their goods become
the account's or go); the birth's imports (817 labels; the house that works its material is the account's own need);
3l's override, 3m's patron good (it becomes a weight of the draw or goes: the chair's), 3n's canonicalisation of goods
lists. WHAT IT KEEPS: every draw, as it is (the dead draws of `getGoodsModifiers`, the slave draw, the houses, the
grounds), so that no stream moves; the lines (3f) as the account's input for the magic notes; the food record (3e);
the local production; the income lines, made to read the written lists.

THE UNITS, in order, each small enough to prove alone:

| # | Unit | Proof | Holders it moves |
|---|---|---|---|
| 0 | THE ACCOUNT'S DEFECT CURED (the account's builder, not the step): a `wins` need keeps its cause | the laws' class of the 202; the five supply files | none of M3 |
| 1 | THE ADAPTER ON THE RECORD IN THE MAKING: `supplyTownInputs` asked of the context at the end of `economyReconcilePass`, nothing written | the input equal, birth by birth over the 720, to the stored record's | none |
| 2 | THE WITHHOLDING EXTENDED TO THE DEPOSITS (M7), pushed alone | 125 houses refused in 110 towns, no other house moved, no stream moved (the draw consumed); `supplyRecipes` importer guard, or the catalogue's own field | every content holder (houses move): the goldens, the owner's signing |
| 3 | THE IMPORT LIST WRITTEN FROM THE ACCOUNT (form (a)); the import writers' labels retired | law 1's imports part, 3, 7 at zero; the cut gone | content and words holders; the readers of imports among M2's 43 cured in the same unit |
| 4 | THE EXPORT LIST: MUST written; MAY by the draw (a label fork, the number by tier the chair fixes), after unit X | laws 2, 4, 5, 8, 10 at zero; the medians by tier old beside new | content and words; the readers of exports |
| 5 | EACH LINE'S STATE FROM THE ACCOUNT (a line's houses' states; the mapping the chair rules) and its notes | the states old beside new; the page's lines | content holders; the T readers of M2 (133) |
| 6 | THE REASONS OF TRADE (3d) FROM THE ACCOUNT: a house hangs on trade exactly where its need is met by the road | law 9 at zero | content holders |
| 7 | THE BAR: zero outside a lawful class over the corpus, and no deposit house drawn without a ground named | the laws over the 720 by the account's lane's own tool | none new |

THE RISK THE CHAIR SHOULD WEIGH: every unit from 2 on moves the goldens (the generator golden master, the prose
manifest, the herald desk), each the owner's signing; folding 3 and 4 into one unit halves the signings but doubles
what one proof must show.

## M9. WHAT ELSE THE STEP REACHES

- A TOWN SAVED BEFORE THE STEP AND OPENED AFTER IT keeps its old lists, labels and states: nothing re-derives on load
  (M3); a re-derivation runs only on an applied edit of a town born by the current engine. Its readers must read both
  forms (M4), or the stored lists are read through `goodsOfListName` at load; nothing is owed to it, and nothing breaks
  if the readers read both.
- THE LIVING WORLD AND THE TRADE BETWEEN TOWNS rewrite lists: `calamityKernel.js` :369 to :378 and
  `resourceDynamicsKernel.js` :664 to :678 rewrite `primaryExports` (matching export labels inside the lines' outputs),
  `mutateWorld.js` :839 writes "<label> (transit)", `warCosts.js` :276, `routeNetworkFlowsMaterial.js` :137 and the
  region's goods catalogue read the labels (M2). Under form (a) each is a reader to cure; none recomputes from the account.
- THE CULTURE PACKS' OWN NAMES FOR GOODS: the demand pass's labels are law 12's largest writer (418 breaches, 268 towns:
  "Fine pottery for libations", "Incense and frankincense", "Gold and silver torcs", ...). They are either goods of the
  table (a row each) or demand the account does not carry: the chair's.
- THE FINISHED-GOODS STEP (the seating's point 3; M1's table): today it writes import labels by the size of a gap and an
  export bonus (92 and 124 towns); the step must decide that it writes NOTHING to the lists (its demand is the
  account's wants, list K) and that its export bonus and water route stay not carried, as ruled.
- THE RECIPES THAT NEED A CARRIED GOOD NO HOUSE MAKES AND NO GROUND GIVES (`data/m9-unmade.md`, `tools/m9-unmade.mjs`, 14 needs): the
  one the record names for the engine step, by catalogue id only: `slave_market`, `slave_market_district` (one recipe);
  and list W's others: paper (six houses), draft horses or pack animals (three), glass, fine cloth, dyes.
- WHAT A PLAYERS' PAGE PRINTS of a town's supply is not my row: the helper's reading touched it; said to the chair by
  message only.

## M10. THE OWNER'S CITY AND THREE MORE: NOT WRITTEN

Not written: my context line came first. What stands for it: the owner's city's two lists old beside new, good by
good, in `data/m4-words.md` (the account at `08dfa07c49`, before unit X). The tools to take it are in place.

## THE CLOSE

THE RECORD READ AT THE CLOSE: `cfd642f855`, through E-113 (its point 2 records this seat's first message and find,
and rules unit C; nothing in it asks more of these rows than M5, M7 and M8 now say).

| Row | Words | Pinned |
|---|---|---|
| M1 | 3 steps move the lists (684, 447, 377 towns); 18 writers in the birth's order, each by its rule; every supply field by step | `data/m1-trace.md`, `data/m1-fgd.md` |
| M2 | 363 readers; 43 break on goods' names, 34 may | `data/m2-readers.md` |
| M3 | 155 content holders, 145 words-only; the goldens the owner's; a stored town keeps its lists | `data/m3-holders.md` |
| M4 | 352 labels; (a) proposed | `data/m4-words.md` |
| M5 | every class has a writer; law 1's 202 the account's defect (now unit C) | `data/m5-makers.md` |
| M6 | nothing of the export list drawn today; the draw needs a pool, a number, a forked stream | `data/m6-draw.md` |
| M7 | 125 deposit houses in 110 towns; 94 drawn by `assembleInstitutions` | `data/m7-deposits.md`, `data/m7-steps.md` |
| M8 | (A) at the end of `economyReconcilePass`; seven units | this file |
| M9 | stored towns, the living world, the culture packs, the finished-goods step, 14 needs no house makes | `data/m9-unmade.md` |
| M10 | NOT WRITTEN | |

NOT READ WHOLE: the supply reader's `READ.md` (its heads and class tables only) and the flows measure's `REPORT.md`
(its head only). M2's and M3's tables were gathered by helper agents of this seat under my brief; I ran both tools
again and read their summaries, not every row.

RESUME PLAN (a successor starts here alone): read COMMON, the start file and this file; `npm ci`; a worktree of the
account's lane at its newest tip with `node_modules` linked and these tools copied in; `tools/corpus-dump.mjs <out>`
(about 20 minutes) and `<out> city`; then M10: the owner's city and one thorp, one village, one town chosen by a rule
stated first (e.g. the first of each tier in the plan's order with the road open), each as today's two lists and lines
beside the account's, good by good, with the quarry of E-112 point 5 (d) said so. Re-run `m5-makers.mjs` after units C,
S2, H and X land.
