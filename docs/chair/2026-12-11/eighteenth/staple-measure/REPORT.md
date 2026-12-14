# STAPLE MEASURE 1: the report

A reader seat of the eighteenth chair. It changes no source and no test. Base: `07f4e264dc7043758f8424369c29f91f11698a58`
(the engine step's lane at ENGINE STEP 4's close). The births are the 720 of `censusPlan('r2')`, the same configs and
seeds as `engine-step/tools/corpus-dump.mjs`. Every figure names the tool that gives it; every tool is in `tools/` and
runs again:

- `tools/staple-dump.mjs <out.jsonl>`: one pass over the 720, the food facts per birth (about two minutes).
- `tools/staple-measure.mjs <dump.jsonl>`: questions (2), (3) and (3b). Its output is reproduced whole in the appendix.
- `tools/staple-sites.mjs <dump.jsonl>`: question (3), the required sites counted where they fire.
- `tools/q1-sites.mjs <repoRoot> <outDir>` and `tools/q1-catalog.mjs <repoRoot> <module...>`: question (1), the census
  of `src/`.

Two dumps taken apart gave a byte-equal measure output: the births are deterministic.

The rules applied below are the chair's starting figures (E-142 and the seating message of 22:38 UTC), named as
constants in `staple-measure.mjs`. They are measured, not built.

## THE ONE TABLE

| question | answer, by its tool |
|---|---|
| (1) the bread-grain assumption | About 890 hard sites in `src/`; about 370 of them are behaviour or data: food source and land about 47, chains and houses about 175, import readers about 105, the goods tables about 40. Words: famine and shortage about 90, display about 430 (both by sampling, plus soft granary-only lines that need nothing). No rice good, ground, house, chain or source exists; "rice" is read as grain in 9 lines. (`q1-sites.mjs`) |
| (2) where rice fits | No climate field (`factsOf.js`: "Climate and season have no record field"). Wet land stands in: a fertile floodplain, riverside terrain, coastal land with marshlands. 127 of 720 would take some rice; 18 mostly rice (East-Asian or South-Asian on wet land). 123 rice-leaning births stand on dry land and stay bread grain. No blended culture is in the 720. The 55 Mesoamerican births name maize in their own foodways. (`staple-measure.mjs` section 2) |
| (3) where grain or a mill is required | 13 sites. The two that force it on small places are catalogue rows: the field row (360 of 360 small places) and the mill row (720 of 720). The one test frees 106 small places: 42 thorps, 44 hamlets, 20 villages. Each frees by its main source: fish 78, herds 25, game 3. All 106 carry a mill row today, which would go. (`staple-sites.mjs`, `staple-measure.mjs` section 3) |
| (3b) kinds and ceilings | These places meet the expected kinds, on their own land and bought food. Thorps 114 of 120, hamlets 83, villages 15 (61 if the field row on workable ground counts as a starch), towns 73, cities 86, metropolises 87. These lean on a wild source above its ceiling: hamlets 13 (game), villages 36. Every town and above with no grain named has a hinterland share or a grain import, except 15. Food security today does not see kinds: the bands read alike in every group. Gardens and foraging enter the record nowhere. The route stand-in is `hasTradeRouteConnection(route)` plus the isolation receipt. (`staple-measure.mjs` section 3b) |
| (4) the proposal | One pure reader, `stapleOf`, with one record field, `foodRecord.staple`. An old saved town reads as bread grain, farmed, with nothing stored moved. Six units in order, below. |

## WHAT THE ENGINE DOES TODAY, IN SHORT

- **The food figure follows the land, not the source.** `foodLand.js :: foodLandOf` grows
  `(1 - hinterland) x grownShareOf(terrain agricultureCapacity + bonuses)`. The bonuses are grain land .25,
  floodplain farmland .10, herds .10, fish .09 and the mill on `river_mills` .08, capped at .5. A thorp on forest land
  with no grain grows about its need. The source list (`foodSources`: grain, livestock, fish, mill, game) moves only
  five things: the chains and their diversity, the stores (+0.25 months per preserved source, x1.25 with a real mill),
  the famine cut, the prosperity bonus, and the words.
- **The record already lives without grain; the roster does not.** 555 of 720 records name no grain or mill source.
  But the catalogue (`institutionalCatalog.js:134`, `:608-612`) marks two rows `required: true` at every small tier.
  One is the field row: Subsistence farming at thorp and hamlet, Farmland at village. The other is the mill row:
  "Access to external mill" at thorp and hamlet, the Mill at village, Mills (2-5) at town and above. So every small
  place has both. `localSupplyEvidence.js` reads the field row as a local grain producer. That is why the mill's grain
  dependency never fires below town.
- **Herds are forced too.** Common grazing land is `required: true` at hamlet and village (240 births). The chair's
  reading does not speak of it; it is the same forcing as the mill's, of another food. It is named here and not
  carried into the proposal.
- **The writer misses some land it rolls.** `alpine_pasture` and `camel_herds` (38 births with no herds named) are read
  by no food source, nor are `foraging_areas` (131), `date_palms` or `oasis_water` (28).

## (1) THE BREAD-GRAIN ASSUMPTION

The census runs on `q1-sites.mjs`. It splits identifiers and matches whole words. It drops false hits (price,
sawmill, flourish, texture "grain") and drops comment-only lines. Then it was judged by reading for kinds a, b, c and
f, and by samples for d and e. One behaviour or one data entry is one site.

| kind | candidate lines | true sites | where, and what a rice share changes |
|---|---|---|---|
| a. food source and land | 50 | about 47 (5 soft) | `foodLand.js` (9: the source list, the land bonuses, the mill read); `foodGenerator.js` (5: stores x1.25, the famine pairing); `foodBalance.js` legacy land model (3); `isolationSupport.js` (3); `worldPulse/foodStockpile.js` (2: twin of the stores); `domain/foodways.js` (5); `facts/institutions.js :: isGrainFoodSource`, `facts/ownPlots.js`; `crisisDependence.js` (`FAMINE_FAILED_FOOD`, `SPENT_GROUND_YIELD`); `supplyAccount.js` (3: the "eat" goods); `stressGenerator.js` (2). A rice share: the sources gain rice or grain splits by share; a rice ground in the land arithmetic; the mill's bonus and the stores scale with the bread share. |
| b. chains and houses | 440 | about 175 (about 20 soft) | `institutionalCatalog.js` (6 families: required mill and granary, Bakers at 0.9 chance from town); `supplyRecipes.js` (21: mill, bakers, farmland, grounds, 10 food needs); `supplyChainData.js` (5: "Grain & Bread"); `computeActiveChains.js` (10); `crisisDependence.js` (46 dependence entries); `resourceData.js` (3); `institutionServices.js` (15); `geographyData.js` (8); `resourceGenerator.js` (6); and smaller files. A rice share: a huller house, recipe and chain; a paddy ground or a wet-land read; mill and bakers scale with the bread share. |
| c. import readers | 178 | about 105 | `economicData.js :: TRADE_DEPENDENCY_NEEDS` (27 of 65 entries tie a house to grain land); `foodBalance.js` (5: `hasImportProcessor`'s grain branch, the urban staple baseline, `GRAIN_IMPORT`); `primaryTradeLists.js` (2: siege or famine "Grain", the top-up rule); `computeActiveChains.js` ("Bulk grain and foodstuffs"); terrain `mustImport` (4); `generationCoherence.js` (3); `tradeListDisplay.js` (5); about 26 one-line classifiers matching mill, granary, bakery or grain. A rice share: the `/grain/` reads match rice, and the processor for rice is the huller. |
| d. famine and shortage words | 215 | about 90 hard, about 45 granary-only | "grain harvest" (`FAILED_SOURCE_WORDS`), "months of grain", "price of grain", "lbs of grain/day". They become staple-aware through one word reader. |
| e. display words | 1,039 | about 430 hard, about 240 granary-only | bread, baker, flour, mill in dossier, people and daily-life prose; most in `src/data` (238 hard) and `dossierStateProse`. |
| f. goods tables | 36 | about 40 | `supplyGoods.js` (22: grain at 76, flour at 132, bread at 166, malt, 8 compound names; "Dried rice and provisions" and "Rice and dried provisions" map to grain); `goodsCatalog.js` (3); `tradeGoodsData.js` (5: "grain" names the whole food category); `demandProfile.js` (8). A rice share: a raw rice good and a husked rice good, with no flour step. |

**The ten that carry behaviour, not words:**
1. `foodLand.js:147-153`, the source list.
2. `foodLand.js:164-169`, the land bonuses.
3. `foodBalance.js:652-666 :: hasImportProcessor`'s grain branch: the mill source, the +0.08, the x1.25 stores, the
   must-import.
4. `foodGenerator.js:140-154`, with its twin at `foodStockpile.js:195-199`: the stores.
5. The famine pairing, grain and mill failing together: `foodGenerator.js:204-206` and `:557-560`, `isGrainFoodSource`,
   `FAMINE_FAILED_FOOD`.
6. The catalogue's required rows (`:134`, `:516-518`, `:608-612`) and the Bakers' chance (`:817-819`).
7. `supplyRecipes.js`: the mill, bakers and farmland recipes, and the grounds.
8. `supplyAccount.js:99, 124, 131, 449, 499`: the "eat" need, and the food-short town importing grain.
9. The staple import is always grain: `foodBalance.js:705-713`, `primaryTradeLists.js:27`,
   `computeActiveChains.js:951-952`, terrain `mustImport`.
10. `crisisDependence.js`: what a famine or siege stops (`HOUSE_DEPENDENCE`, `HOUSE_TRADE_INPUT`,
    `SERVICE_DEPENDENCE`), with the 27 `TRADE_DEPENDENCY_NEEDS`.

The uncertainty is about 20% overall; d and e are by sample. `q1-sites.mjs` writes every candidate line to
`sites.tsv`, and `sites-full.tsv` adds the context and a cluster id. Those files are scratch and the tool remakes them.

## (2) WHERE RICE FITS

- **What a birth holds that could choose the mix:**
  - `config.terrainType`: seven terrains.
  - The resources present and available (`availableNativeResourceKeys`): `fertile_floodplain` (riverside only, 7
    births), `marshlands` (99), `grain_fields` (129), `river_fish`, `fishing_grounds`.
  - The water kind (`waterAccessKind(terrain, route)`).
  - `config.cultureProfileKey`, and for a blend, `culturalIdentity.sourceKeys`.
- **Warm and wet.** There is no climate field. Wet land stands in for wet. Nothing stands in for warm, and the
  culture key is the only proxy for it.
- **The figures.** 127 births would take some rice by the strict wet read: floodplain, riverside, or coastal with
  marshlands. 18 would be mostly rice, being rice-leaning cultures on wet land. Read wide (marshlands anywhere), the
  figures are 211 and 33. By tier and culture, see the appendix.
- **Rice-leaning cultures on dry land: 123 births.** By "the land decides" they grow bread grain. The East-Asian and
  South-Asian foodways lines name "wheat or millet" beside rice, so that reads true.
- **No blend in the 720.** `random_culture` resolves to one key. A blend arises only when "mixed" is chosen; its
  `sourceKeys` can lean half and half.
- **A RULING WORTH A SECOND LOOK (point 13 of COMMON).** The Mesoamerican profile's own foodways line names "Maize,
  beans, squash ..." as "the staple pattern" (55 births). Under a two-grain list, these births read as bread grain,
  which their own record contradicts. The third grain is nearer than "later". The proposal reserves maize's place in
  the closed list without building it, and these births' words should not be made more bread-specific in the
  meantime.

## (3) WHERE GRAIN OR A MILL IS REQUIRED, AND THE ONE TEST

**The one test for a thorp, a hamlet or a village.** No grain and no mill are needed where all three hold:
- (i) its food record names no grain or mill source;
- (ii) its main source is a wild source whose ceiling reaches its tier. The main source is the record's first, by the
  writer's own largest-first order. The ceilings: game, a thorp; herds, a hamlet; fish, a village where the fishing is
  rich, else a hamlet;
- (iii) its land, without the grain terms, grows 100% or more of its need, in the writer's own figure:
  `(1 - hinterlandShareOf(tier)) x grownShareOf(effectiveAgri - grain terms)`.

The sources that count, from which land:
- fish: `fishing_grounds` or `river_fish`, or a fishing row on water (`fishSource`). "Rich" means the land rolled a
  fishery. Drying and smoking need no salt, so no salt term is taken.
- herds: `grazing_land`. `alpine_pasture` and `camel_herds` are named for the builder as herds the writer misses.
- game: `hunting_grounds`.

Nothing is forced away: a place with grain land names grain first and keeps it.

**The engine has no per-source quantity.** "Covers" can only be read off the land's grown share, so term (iii) is
the writer's own figure and term (ii) does the real choosing.

| site | where | fires today (all tiers) | small places today | the test there, for a thorp, hamlet or village | freed places it touches |
|---|---|---|---|---|---|
| S1 field row required | `institutionalCatalog.js:134` | 360 | 360 | Stays: on workable ground it is the gardens the reading assumes. It is read as a starch only where no substitute holds. | 106 of 106 |
| S2 mill row required | `institutionalCatalog.js:608-612` | 720 | 360 | Required only where the test fails: the stand-in and the village Mill go where a substitute holds. | 106 of 106 |
| S3 Common grazing land required | `institutionalCatalog.js:143` | 240 | 240 | Named, not ruled: it is the herd's own forcing. | 64 of 106 |
| S4 granary required | `institutionalCatalog.js:514` | 360 | 0 | Town and above: unchanged under (A). | 0 |
| S5 trade dependency on grain | `economicData.js :: TRADE_DEPENDENCY_NEEDS`, `economicState.js:651` | 289 | 0 (the field row suppresses it) | With the mill row gone, nothing asks it. If the field row ever goes, it must read the test. | 0 |
| S6 grain house without grain | `resourceGenerator.js` gaps | 189 | 1 | Goes with the mill row. | 1 |
| S7 terrain mustImport grain through the mill | `foodBalance.js:793-820` | 196 | 50 | Fires only where a mill stands, so it falls away where the test frees the place. | 12 |
| S8 urban staple baseline | `foodBalance.js:705-713` | 140 | 0 | City and above: unchanged. | 0 |
| S9 food import requirement, uncovered deficit | `foodBalance.js:460-520` | 74 | 53 | Its words say "grain/day": the staple word reader. | 14 |
| S10 necessity "Grain" | `primaryTradeLists.js:27` (siege, famine); `tradeGoods.js:79` (port, or city without farm or granary) | 75 (all siege or famine) | 49 | Siege or famine asks the place's staple, or its main source's preserved form, where freed. `tradeGoods.js` would fire on 35 freed port places if the field row went, so it must read the test. | 16 |
| S11 primary import naming grain | `primaryTradeLists.js`, `computeActiveChains.js`, `resourceSemantics.js` | 317 | 29 | Kept as a small extra where a route exists (the reading: "grain is at most a small extra it buys"). | 15 |
| S12 grain source named by the writer | `foodLand.js:147-153` | 165 | 67 | Untouched: the land decides. | 0 |
| S13 the mill extends the stores x1.25 | `foodGenerator.js:154`, `foodStockpile.js` | 480 | 120 | Goes with the mill: the freed villages' stores drop by a fifth. | 20 |

Freed by tier and main source (`staple-measure.mjs` section 3):
- thorps 42: fish 26, herds 13, game 3;
- hamlets 44: fish 32, herds 12;
- villages 20: all fish.

What each term cuts, on the small places with no grain source:
- thorps 105 have no grain source. 56 have a main wild source within its ceiling, and 75 grow at least 100% without
  grain;
- hamlets 95: 45 within the ceiling, 13 above it (game), 72 grow enough;
- villages 93: 20 within, 36 above, 65 grow enough.

The bands today on the 106 freed are mostly secure. The others: 7 deficit, 9 famine (crisis births), 3 pressured.

## (3b) KINDS AND CEILINGS

**The kinds** (`staple-measure.mjs` section 3b):
- a starch: the record names grain or mill;
- an animal food: livestock, fish or game named;
- plants: gardens on workable ground (terrain `agricultureCapacity` 0.6 or more, or an oasis), or foraging on forest,
  riverside or coastal land, or on `foraging_areas`.

Bought kinds count only where `hasTradeRouteConnection(route)` holds, and are read off the import list. For a town and
above, a flowing hinterland share (`normalImportPct > 0`) counts as bought staple.

**Meeting the expected kinds:**

| tier | own land only | own + bought | own + bought + missed herds | own + bought, field row as starch | in births |
|---|---|---|---|---|---|
| thorp (1) | 114 | 114 | 119 | 114 | 120 |
| hamlet (2) | 83 | 83 | 84 | 111 | 120 |
| village (3) | 10 | 15 | 16 | 61 | 120 |
| town (3 + staple) | 16 | 73 | 75 | 73 | 120 |
| city | 21 | 86 | 86 | 86 | 120 |
| metropolis | 13 | 87 | 88 | 87 | 120 |

**Short of the expected kinds, own + bought, by how many kinds** (0 / 1 / 2 / 3):
- thorp 114 / 6 / 0 / 0
- hamlet 83 / 28 / 9 / 0
- village 15 / 66 / 36 / 3
- town 73 / 38 / 7 / 2
- city 86 / 26 / 7 / 1
- metropolis 87 / 26 / 6 / 1

**On one wild source above its ceiling** (the main source):
- hamlets 13, all game;
- villages 36: herds 14, fish 13, game 9.

For a town and above, the same read gives 39, 45 and 41. Those places are fed by a hinterland: only 15 of them (7, 4
and 4) have no starch named and none bought.

**What today's food security reads for each group:** see the group table in the appendix.
- The bands and the grown shares are nearly equal between the groups at each tier: starch, wild within, wild above,
  and none. For example, villages: starch 24 of 27 secure, wild-above 30 of 36, none 22 of 37.
- Meeting or missing kinds moves the band only by chance. Food security today does not see kinds.
- So a shortfall term is new arithmetic. It lowers what it touches and nothing reads it yet.

**A ruling to settle before any unit: is the field row a starch?** Read by the record's sources, only 15 villages of
120 meet three kinds. The roster's own Farmland is not a starch there, though `localSupplyEvidence.js` already reads
it as a grain producer. Counted as a starch on workable ground, the figure is 61 villages and 111 hamlets. The
proposal counts it: that is the engine's own existing read.

**Where gardens and foraging would enter the record.** Nowhere today. `foodSources` is a closed list of five, and the
chain "Hunting & foraging" is fed by game alone. The place is `foodLand.js`: one new `kinds` read beside
`foodSources`, never a new source in the famine or bonus arithmetic. Gardens are assumed, not rolled, so they add no
food figure, and the grown share already counts the land.

**What could stand for a route:**
- `config.tradeRouteAccess` read by `hasTradeRouteConnection`: road, river, port, crossroads and mountain pass are
  connected; isolated and none are not. 659 births are connected and 61 are not.
- The isolation receipt's `isolationFoodImportShareOf` for isolated places.
- `importCoverageRate` and `minorRoutesReach` (a village off the road is reached by minor routes).

## (4) THE PROPOSAL, FOR THE CHAIR'S RULING

**One pure reader serves the staple, the substitute and the kinds:**
`stapleOf({ tier, foodSources, land, culture, route, imports, normalImportPct, roster })`. It lives in a leaf beside
`foodLand.js`, draws no RNG, and returns:

```
{ need: 'farmed' | 'bought' | 'substitute',
  substitute: 'fish' | 'livestock' | 'game' | null,
  mix: { bread_grain: share, rice: share },            // shares sum to 1; keys from the closed list
  kinds: { starch, animal, plants, bought: [...] }, expected, short, lean }
```

- **The closed list:** `STAPLE_GRAINS = ['bread_grain', 'rice']`, frozen and held by a test. Maize is named in a
  comment as the reserved third (the Mesoamerican foodways), and is not built.
- **need.**
  - Town and above: 'farmed' where a starch is named, else 'bought'. Never 'substitute'.
  - Thorp, hamlet, village: 'substitute' where the one test of (3) holds, else 'farmed'.
- **mix.** Wet land as in (2), strict. A rice-leaning culture on wet land reads rice .8, bread .2. Another culture on
  wet land reads rice .2. Dry land reads bread 1. A blend averages its two keys' leanings. Old towns, and no leaning,
  read bread 1. These are starting figures.
- **kinds.** As in (3b), with the field row on workable ground as a starch. A thorp short of one is marked `lean`. A
  shortfall lowers food security by a starting figure of 5 points of gap per missing kind, and prints one plain line.
  It never blocks a birth.

**What is stored.** One field, `foodRecord.staple`, the reader's output, written by `foodGenerator.js` into the
record it already writes.

**How an old saved town reads.** An old town has no `staple`. The one reader, `stapleOf(record)`, gives
`{ need: 'farmed', mix: { bread_grain: 1 } }`, so it reads as bread grain, farmed, exactly as today. Its kinds are
derived on read from its stored sources and config, and are never stored. Its stored roster keeps its mill row. No
stored field moves, and there is no migration.

**The units, in order, each red first, each pushed alone, each with a field proof over the 720 (E-115 point 3 (l):
no golden, pin or census taken again in the step's seats; the movers named red):**

1. **U1, the reader.** `stapleOf`, the ceilings table and `STAPLE_GRAINS` in a new leaf, with its test, red on its
   absence. Nothing writes or reads it: 0 fields move over the 720.
2. **U2, the record.** The writer stores `staple`, and the default reader serves old towns. It moves one new record
   field in 720 of 720; the golden rows that hold `foodRecord` are named red. It touches `foodGenerator.js`,
   `foodBalance.js :: deriveFoodRecord`, and the record's typedef and shape tests.
3. **U3, the mill on need.**
   - The change: the catalogue's mill row (`institutionalCatalog.js:608-612`) is required only where `need` is not
     'substitute'. Lockstep readers: `hasImportProcessor` and the stores are unchanged, and simply find no mill. The
     guard of `tradeGoods.js:79` reads `need`, for safety, though the field row stays.
   - What it moves: 106 rosters lose one house (42 stand-ins, 44 stand-ins, 20 village Mills), and their people (the
     cast is one face per house). 20 village stores drop by a fifth. 12 villages lose "Imports grain". 1 hamlet loses
     the "lacks access to grain" gap.
   - What it touches: the roster walkers and the people census rows of those births, named red.
4. **U4, the kinds term.** The shortfall's lowering and its plain line. Moves: the bands of the births short, by the
   tally above at most (6 thorps, 37 hamlets, 105 villages, 47 towns, 34 cities, 33 metropolises), measured exactly in
   the unit. It touches `foodBandOf` readers and the food card's words; the visible line goes old beside new to
   STATE.
5. **U5, the mix and the huller.**
   - The change: `mix` from culture and wet land. The mill row and the Bakers' chance scale with the bread share:
     required while bread is above 0, which no figure here takes to 0 (the most rice is .8). A new house, the rice
     huller, is required where rice is above 0. It comes with a catalogue entry, a supply recipe, a dependency entry,
     a raw rice good and a husked rice good in `supplyGoods.js`. Imports and shortages name the grain that falls
     short.
   - What it moves: 127 births take a rice share (18 mostly) and gain a huller; their import words change where rice
     falls short.
   - What it touches: the catalogue walkers, the goods tables' tests, the census rows of those births.
6. **U6, the words.** One staple word reader (`foodStoreWord` widened to grain, rice or food) and the famine words
   ("grain harvest" becomes the staple's harvest). Then the about 90 hard shortage sites and about 430 display sites,
   batched by directory, each batch old beside new for the owner's veto (COMMON point 9).

**What is NOT done:**
- no Create choice now;
- no third grain built (maize's place only reserved);
- no change to a town or above under (A);
- no climate field;
- Common grazing land's forcing named, not ruled;
- the missed herds (`alpine_pasture`, `camel_herds`) and the unread `foraging_areas` and `date_palms` are named for a
  later unit, not built.

## APPENDIX: THE TOOLS' OUTPUT, WHOLE

### `staple-measure.mjs` over the 720

## (2) Rice over the 720 (tool: staple-measure.mjs, section 2)

| tier | births | wet (strict) | any rice: wet, strict | mostly rice: rice culture on wet, strict | rice culture on dry land | wet (wide) | mostly rice, wide |
|---|---|---|---|---|---|---|---|
| thorp | 120 | 18 | 18 | 2 | 22 | 33 | 3 |
| hamlet | 120 | 20 | 20 | 3 | 12 | 33 | 6 |
| village | 120 | 23 | 23 | 3 | 24 | 37 | 6 |
| town | 120 | 25 | 25 | 2 | 24 | 38 | 5 |
| city | 120 | 20 | 20 | 4 | 15 | 36 | 8 |
| metropolis | 120 | 21 | 21 | 4 | 26 | 34 | 5 |
| all | 720 | 127 | 127 | 18 | 123 | 211 | 33 |

| culture | births | on wet ground (strict) | on wet ground (wide) |
|---|---|---|---|
| arabic | 60 | 9 | 18 |
| celtic | 61 | 17 | 22 |
| east_asian (rice-leaning) | 67 | 14 | 20 |
| germanic | 69 | 14 | 23 |
| greek | 67 | 14 | 25 |
| latin | 63 | 12 | 17 |
| mesoamerican (its foodways name maize) | 55 | 8 | 19 |
| norse | 58 | 8 | 14 |
| slavic | 64 | 10 | 15 |
| south_asian (rice-leaning) | 74 | 4 | 13 |
| steppe | 82 | 17 | 25 |

| wet ground by which land (strict) | births |
|---|---|
| fertile_floodplain | 7 |
| riverside terrain | 124 |
| coastal with marshlands | 3 |
| (wide only) marshlands off those | 84 |
| blended culture births ('mixed') | 0 |
| births with grain land today (grain_fields or fertile_floodplain available) | 136 |
| births whose food record names grain or mill as a source | 165 |

## (3) The one test on the small places (tool: staple-measure.mjs, section 3)

The test: a thorp, a hamlet or a village needs no grain and no mill where (i) its record names no grain or mill source, (ii) its main source (the record's first, the writer's largest-first order) is a wild source whose ceiling reaches its tier, and (iii) its land without the grain terms grows 100% or more of its need (the writer's own `grownShareOf`, `hinterlandShareOf`).

| tier | births | no grain source | (ii) main wild within ceiling | (iii) grows >= 100% w/o grain | FREED: all three | freed with grain imports today | freed with necessity "Grain" | freed on a port route | no source named (own plots) |
|---|---|---|---|---|---|---|---|---|---|
| thorp | 120 | 105 | 56 | 75 | 42 | 6 | 7 | 11 | 49 |
| hamlet | 120 | 95 | 45 | 72 | 44 | 7 | 7 | 16 | 37 |
| village | 120 | 93 | 20 | 65 | 20 | 2 | 2 | 8 | 37 |

| tier | freed, by main source | freed: today's field row | freed: today's mill row | freed: band today |
|---|---|---|---|---|
| thorp | fish 26, game 3, livestock 13 | 42 of 42 | 42 of 42 | deficit 4, famine 3, pressured 2, secure 33 |
| hamlet | fish 32, livestock 12 | 44 of 44 | 44 of 44 | deficit 2, famine 5, pressured 1, secure 36 |
| village | fish 20 | 20 of 20 | 20 of 20 | deficit 1, famine 1, secure 18 |

Each term alone, small places with no grain source (to show what each term cuts):

| tier | no grain source | main source wild | ...within ceiling | ...above ceiling | grows >= 100% w/o grain, any source |
|---|---|---|---|---|---|
| thorp | 105 | 56 | 56 | 0 | 75 |
| hamlet | 95 | 58 | 45 | 13 | 72 |
| village | 93 | 56 | 20 | 36 | 65 |

## (3b) Kinds and ceilings over the 720 (tool: staple-measure.mjs, section 3b)

Kinds: a starch (the record names grain or mill), an animal food (livestock, fish or game named), plants (gardens on workable ground, or foraging on forest, riverside or coastal land or foraging areas). Bought kinds count only where `hasTradeRouteConnection(route)`. Expected: thorp 1, hamlet 2, village 3, town and above 3 with a starch farmed or bought.

| tier | births | meet, own land only | meet, own + bought | meet, own + bought + herds the writer misses | meet, own + bought, field row on workable ground as starch | median kinds own | starch own | animal own | plants own | bought any kind |
|---|---|---|---|---|---|---|---|---|---|---|
| thorp | 120 | 114 | 114 | 119 | 114 | 2 | 15 | 62 | 108 | 9 |
| hamlet | 120 | 83 | 83 | 84 | 111 | 2 | 25 | 66 | 111 | 11 |
| village | 120 | 10 | 15 | 16 | 61 | 2 | 27 | 66 | 108 | 21 |
| town | 120 | 16 | 73 | 75 | 73 | 2 | 31 | 55 | 110 | 110 |
| city | 120 | 21 | 86 | 86 | 86 | 2 | 43 | 66 | 111 | 116 |
| metropolis | 120 | 13 | 87 | 88 | 87 | 2 | 24 | 54 | 106 | 116 |

| tier | group | births | bands today | median grown % | median gap % | median stores (months) |
|---|---|---|---|---|---|---|
| thorp | starch | 15 | secure 15 | 115 | 0 | 1.5 |
| thorp | wild-within | 56 | deficit 4, famine 3, importDependent 1, pressured 4, secure 44 | 100 | 0 | 1.7 |
| thorp | none | 49 | deficit 2, famine 9, importDependent 1, pressured 3, secure 34 | 98 | 0 | 1.3 |
| hamlet | starch | 25 | deficit 1, importDependent 1, pressured 1, secure 22 | 116 | 0 | 1.5 |
| hamlet | wild-within | 45 | deficit 2, famine 5, pressured 1, secure 37 | 106 | 0 | 1.8 |
| hamlet | wild-above | 13 | deficit 1, famine 1, importDependent 1, secure 10 | 110 | 0 | 1.8 |
| hamlet | none | 37 | famine 7, pressured 4, secure 26 | 97 | 1 | 1.4 |
| village | starch | 27 | famine 2, pressured 1, secure 24 | 111 | 0 | 1.8 |
| village | wild-within | 20 | deficit 1, famine 1, secure 18 | 100 | 0 | 2.1 |
| village | wild-above | 36 | deficit 2, importDependent 3, pressured 1, secure 30 | 96 | 0 | 2.1 |
| village | none | 37 | deficit 3, famine 3, importDependent 2, pressured 7, secure 22 | 91 | 3 | 1.8 |
| town | starch | 31 | famine 1, pressured 2, secure 28 | 88 | 0 | 6 |
| town | wild-above | 39 | deficit 1, pressured 2, secure 36 | 86 | 0 | 6.3 |
| town | none | 50 | deficit 3, famine 3, importDependent 1, pressured 7, secure 36 | 78 | 2 | 5.8 |
| city | starch | 43 | famine 2, pressured 1, secure 40 | 66 | 0 | 8.3 |
| city | wild-above | 45 | deficit 2, famine 1, importDependent 1, secure 41 | 65 | 0 | 8.7 |
| city | none | 32 | deficit 1, famine 2, pressured 2, secure 27 | 62 | 2 | 8.1 |
| metropolis | starch | 24 | famine 1, pressured 1, secure 22 | 52 | 0 | 14.1 |
| metropolis | wild-above | 41 | famine 2, importDependent 2, pressured 1, secure 36 | 51 | 0 | 15.3 |
| metropolis | none | 55 | deficit 2, famine 1, importDependent 1, pressured 7, secure 44 | 47 | 0 | 14.6 |

| tier | meets kinds (own + bought): bands | misses kinds (own + bought): bands |
|---|---|---|
| thorp | deficit 6, famine 11, importDependent 1, pressured 6, secure 90 | famine 1, importDependent 1, pressured 1, secure 3 |
| hamlet | deficit 4, famine 6, importDependent 2, pressured 2, secure 69 | famine 7, pressured 4, secure 26 |
| village | deficit 3, famine 1, importDependent 1, secure 10 | deficit 3, famine 5, importDependent 4, pressured 9, secure 84 |
| town | deficit 2, famine 2, pressured 7, secure 62 | deficit 2, famine 2, importDependent 1, pressured 4, secure 38 |
| city | deficit 2, famine 5, importDependent 1, secure 78 | deficit 1, pressured 3, secure 30 |
| metropolis | famine 3, importDependent 2, pressured 6, secure 76 | deficit 2, famine 1, importDependent 1, pressured 3, secure 26 |

| tier | wild-above, by main source | of them single-source | of them with a route |
|---|---|---|---|
| thorp | - | 0 | 0 |
| hamlet | game 13 | 13 | 12 |
| village | livestock 14, fish 13, game 9 | 33 | 31 |
| town | livestock 14, fish 25 | 38 | 39 |
| city | fish 23, livestock 22 | 43 | 45 |
| metropolis | fish 30, livestock 11 | 37 | 41 |

| tier | kinds short of expected (own + bought): 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| thorp | 114 | 6 | 0 | 0 |
| hamlet | 83 | 28 | 9 | 0 |
| village | 15 | 66 | 36 | 3 |
| town | 73 | 38 | 7 | 2 |
| city | 86 | 26 | 7 | 1 |
| metropolis | 87 | 26 | 6 | 1 |

| tier | no starch named, own | ...and none bought (no grain import, no hinterland share flowing) | ...of those, bands |
|---|---|---|---|
| town | 89 | 7 | deficit 1, importDependent 1, pressured 2, secure 3 |
| city | 77 | 4 | secure 4 |
| metropolis | 96 | 4 | secure 4 |

| fact | births |
|---|---|
| alpine_pasture or camel_herds available, record names no livestock | 38 |
| foraging_areas available (read by no food writer today) | 131 |
| date_palms or oasis_water available (read by no food writer today) | 28 |
| land not workable by the 0.6 figure (mountain, desert without an oasis) | 73 |
| route connected (road, river, port, crossroads, mountain pass) | 659 |
| route isolated or none | 61 |

### `staple-sites.mjs` over the 720

| site | thorp | hamlet | village | town | city | metropolis | all | freed small places it touches |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S1 catalogue: field row required (Subsistence farming; Farmland at village) | 120 | 120 | 120 | 0 | 0 | 0 | 360 | 106 of 106 |
| S2 catalogue: mill row required (stand-in at thorp and hamlet; Mill; Mills (2-5)) | 120 | 120 | 120 | 120 | 120 | 120 | 720 | 106 of 106 |
| S3 catalogue: Common grazing land required (hamlet, village) | 0 | 120 | 120 | 0 | 0 | 0 | 240 | 64 of 106 |
| S4 catalogue: granary required (town and above) | 0 | 0 | 0 | 120 | 120 | 120 | 360 | 0 of 106 |
| S5 trade dependency naming grain (TRADE_DEPENDENCY_NEEDS) | 0 | 0 | 0 | 99 | 87 | 103 | 289 | 0 of 106 |
| S5a ...of it, the mill row's own | 0 | 0 | 0 | 89 | 77 | 96 | 262 | 0 of 106 |
| S6 resource gap: a grain house without grain ("lacks access to grain", "runs on imported grain") | 0 | 1 | 0 | 32 | 67 | 89 | 189 | 1 of 106 |
| S7 viability: terrain mustImport grain through the mill ("Imports grain", "Imports Bulk grain ...") | 0 | 0 | 50 | 52 | 43 | 51 | 196 | 12 of 106 |
| S8 viability: "Imports staple food at urban scale" (city and above) | 0 | 0 | 0 | 0 | 75 | 65 | 140 | 0 of 106 |
| S9 viability: "Food Import Requirement" / uncovered food deficit (grain in its words) | 20 | 17 | 16 | 8 | 7 | 6 | 74 | 14 of 106 |
| S10 necessity import "Grain" (siege or famine, primaryTradeLists.js; port or city without farm or granary, tradeGoods.js) | 18 | 18 | 13 | 8 | 9 | 9 | 75 | 16 of 106 |
| S11 primary import naming grain (any label) | 9 | 10 | 10 | 98 | 87 | 103 | 317 | 15 of 106 |
| S11a ...of it, the top-up rewrite "Grain (a little, beside its own harvest)" (coherence rule F8) | 0 | 0 | 0 | 28 | 0 | 0 | 28 | 0 of 106 |
| S11b ...of it, a shortage import of spent grain land ("Bulk grain (local grain fields depleted)", floodplain) | 0 | 0 | 0 | 3 | 10 | 32 | 45 | 0 of 106 |
| S12 food writer: grain source named (grain land, or the mill on river_mills) | 15 | 25 | 27 | 31 | 43 | 24 | 165 | 0 of 106 |
| S13 food writer: the mill extends the stores x1.25 (a real mill: village Mill, Mills (2-5)) | 0 | 0 | 120 | 120 | 120 | 120 | 480 | 20 of 106 |

births under famine or siege by tier: thorp 18, hamlet 18, village 13, town 8, city 9, metropolis 9
freed small places on a port route with the field row (tradeGoods.js would add necessity "Grain" if the field row went): 35
