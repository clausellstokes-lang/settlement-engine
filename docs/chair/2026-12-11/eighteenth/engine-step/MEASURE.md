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
