5a1b9f434f8f0f3d93b34d8cab681aa98048a5a3

# SUPPLY 1: STATE (a builder of the eighteenth chair; the first sitting of the supply program)

Branch `lane/supply-chains-2026-12-12`, cut at the commit above (the supply measure's close), its one writer this seat.
Start file `docs/chair/2026-12-11/eighteenth/prompts/START-SUPPLY-1.txt` on the chair's record (its first paragraph ends
"written 04:42 UTC on 2026-12-12"); the record stood at `f398789b3b185e6757581c074e8f297adb0f047e` at seating.
Every row carries a mark: READ (in the code, file and function named), MEASURED (by a tool under `supply/tools/` or the
measure's, on the corpus named), JUDGED (this seat's judgement, with a phrase of reason).

Written 05:25 UTC on 2026-12-12.

## G0: MEASURE AND PROPOSE (nothing built)

### G0's table

| Item | Finding | Mark |
|---|---|---|
| The cut | The remote held no branch of this name; `origin/lane/flows-measure-2026-12-12` read `5a1b9f434f`; branch cut there. | READ |
| (1) The base | `npm ci` exit 0. The push's three gates at the base, each through `sh scripts/gate-tail.sh`: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0 (0 errors, 40 warnings). NO BASE RED IN THE PUSH GATES. The measure's corpus born by its tool: 722 towns in 82.2 s, kept in scratch. | MEASURED |
| (2) The counts again | `a3-goods.mjs`: 522 names; `a2-houses.mjs`: 165 houses (156 with a catalogue id), recipes whole 66, in part 58 (27 needs only, 31 makes only), not at all 41. Its two data files written again are EQUAL TO THE BYTE to the report's (`data/A2-houses.tsv`, `data/recipes-whole.json`). No figure differs from the report. | MEASURED |
| (2b) The names the trade lists print (seating point 3) | The measure walked 8 tables (the lines' raw inputs, intermediates and outputs; the grounds' goods; `RESOURCE_CHAINS`; the house-need labels; the 13 labels of the step that buys in for a missing line, as a copy; the finished-goods labels). IT DID NOT WALK: the tier's rule (3), the words the import step refuses (`ABSTRACT_IMPORTS`, 11), the necessities (6), the grain top-up (1), `IMPORT_GOODS_BY_TIER` (28), `GOODS_MODIFIERS_BY_TIER` (57), `COMMODITY_CATEGORY_MAP` (33), the grounds' shortage imports (33), the three export gates' goods (40, 32, 24), the service map's outputs and export labels (21), `CHAIN_INPUTS` nouns (20), `RUNS_ON_BOUGHT` (3), water. WALKED WHOLE BY `supply/tools/g0-names.mjs`: **629 names case aside, 522 of the measure's and 107 new** (`data/G0-names.tsv`, one row a name with its tables). NOT WALKED, FOR THE CHAIR: `INSTITUTION_SERVICES` (`tradeGoodsData.js`), the Services tab's table of 854 service names under 299 houses, 95 of them names of the walk. | MEASURED |
| (2c) Marks in a trailing bracket | On the corpus's printed lists: units `(barrel)`, `(sheaf)`, `(bottled)`, `(basic)`, `(minor)`, `(bulk)`, `(bulk contract)`; `(transit)`, `(naval route only)`, `(taxed by occupation)`; the spent ground's reason, `(local <ground> exhausted / depleted / cleared / damaged / unproductive)` (from `RESOURCE_SEMANTICS`); `(a little, beside its own harvest)`; `(weapons)`. Some brackets are part of a table's own name (`Iron (weapons)`, `Healing waters (bottled)`, the service map's export labels such as `Financial services (letters of credit)`): those resolve whole, as written. The full list of marks the code appends goes into G1's STATE. | MEASURED, READ |
| (3) The universe | The catalogue (`institutionalCatalog.js :: institutionalCatalog`, every tier) holds **282 houses by catalogue id** (`catalogIdForName`), in 212 families; 10 are fabric rows (six Dwellings and Housing, two water sources, `Access to external mill`, `Access to parish church`). A LINE'S HOUSE NAME IS A PATTERN: the engine matches its first twelve letters inside a catalogue name (`computeActiveChains.js :: fuzzyProcessorMatch`, `processorPatternIdSet`); the 165 names resolve to 186 ids (156 exact, 30 by pattern only; 29 patterns reach two or more ids, `Mill` five, among them the fabric row `Access to external mill`, a match the code names as known and frozen; `Parish church` reaches `Access to parish church`). The nine names that are no catalogue name all resolve by pattern (`Cathedral`, `Monastery`, `Alchemist`, `Theater`, `Arena`, `Boatyard`, `Adventurers' guild`, `Major monasteries`, `Message Network`). **96 houses are named by no line; 23 of them have a table keyed to them that says they take or make something.** Over all 282, by the tables keyed to the house (lines aside): 76 whole, 86 in part, 120 none. THE RECIPES' UNIVERSE IS 282, KEYED BY CATALOGUE ID. | MEASURED (`supply/tools/g0-universe.mjs`, `data/G0-universe.tsv`) |
| (3b) Found on the way | `INDUSTRY_WATER_NEEDS` names houses by a `names` list (its `Tannery` row names `Tanners` and `Tanner (established)`); the measure keyed it by the row's key alone, so the two tanners' need of water is missing from its recipes. `ABSTRACT_IMPORTS` (`deriveImportsFromChains`) is the code's own closed list of what the import step refuses (11 names, three of them compounds with a carried good: `Trade access + grain`). | READ |
| (4) What the gates notice | A PROBE, placed and taken out: the two modules as proposed under `src/data/` (`supplyGoods.js`, `supplyRecipes.js` importing it) and a test under `tests/joins/`, nothing importing them. The push's three gates with the probe in place equal the base (`typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0 errors, 40 warnings). The 224 test files that walk `src` or name the goods' tables (found by their source; the list in scratch), run by name: 213 green, 11 red. One is the probe's own test (its planted duplicate name, "Grain" and "grain", tripped the load-time guard as designed). THE OTHER TEN ARE THE BASE'S OWN REDS, re-run at the base with the probe out: `proseWiringCensus.walker` 9, `observedShapeReaders.walker` 4, `proseNumerics` 3, `voiceMechanics` 2, `espionageDormancyFence` 1, `guidanceRegistry.walker` 1, `playerFilesAtRest` 1, `styleShorthandLonghand.walker` 1, `sectionHelp` 1 (23 of 23 equal at the base), and `editCorpusRatchet` 3 (3 of 8 at the base, equal). No failure names a probe file. So NO GATE, WALKER, CEILING OR MANIFEST NOTICES the two modules or a new test: the goods roster (`vendorPdfLazy.test.js`) counts only files that reach the namespace; the `src/data` purity rule bans only imports of generators, store and lib; the prose walkers find no sentence in them. The look's proving twins answer the walkers by named entries (`chainPrintSites` EXEMPT, `economyReadModelCoverage` buckets, the `PROVING_TWIN` mirror rule of `factLayers` and `presumedThings`); the two tables need none, holding no prose and read by no component. NO STOP. "No more" is held at each push on the three push gates (0) and on these ten files' red counts. | MEASURED |

### G0 (5): THE PROPOSAL

WHERE. Two pure data modules beside today's physical goods tables (the convention of `src/domain/goods.schema.js`: the
tables live in `src/data/*.js`; `src/data/goods/` holds only the two surfaces): `src/data/supplyGoods.js` and
`src/data/supplyRecipes.js`. The second imports the first and nothing else; the first imports nothing. NO SURFACE: neither
is re-exported from `src/data/goods/identity.js` or `chains.js`, so the namespace's roster (machine-read by
`tests/build/vendorPdfLazy.test.js`) does not move; each file carries its own typedefs (`goods.schema.js` is not edited).
They join the lazy surface and the roster in the engine's unit, when something first reads them. Tests:
`tests/joins/supplyGoods.test.js` and `tests/joins/supplyRecipes.test.js`, beside `tests/joins/goods.test.js`.

ONE GOOD. `SUPPLY_GOODS[key] = { name, kind, names, class? }`: `key` snake case, never changed; `name` the one printed name;
`kind` one of `SUPPLY_GOOD_KINDS` (`raw`, `worked`, `finished`, `service`, `condition`); `names` every name of today's
tables that means it, as written there; `class: true` where the name says a class of goods (G1 (e)). `CARRIED_KINDS` =
raw, worked, finished: trade is a source of these and of no other. `SUPPLY_COMPOUND_NAMES[name] = [key, key...]`: a
table's name that says several goods at once, written out. ONE RESOLVER, `supplyGoodsOfName(name)`: the name trimmed and
lower-cased, looked up exactly in a map built at load from both; it returns the list of keys or null; a name under two
entries throws at load. Nothing splits, strips a plural, or matches part of a word. A mark the code appends in a trailing
bracket is struck by the caller (the list in G1's STATE); a bracket that is part of a table's own name resolves whole.

ONE RECIPE. `SUPPLY_RECIPES[catalogue id] = { needs, makes, doesWorkOf, takes, gives, facts, ruling? }`: `needs` a list of
at most three needs, all of them; each need a list of good keys, any one of them, in the house's order (the first wanted,
the rest stand-ins); `makes` one or more good keys; `doesWorkOf` catalogue ids whose work it can do, never a copy of their
recipe; `takes` closed, `supply` or `none` (none exactly when `needs` is empty); `gives` closed, `carried`, `service`,
`both`, `condition` or `nothing`, held equal by the test to what the kinds of `makes` say (`nothing` only on a fabric
row of the catalogue, for the chair's ruling below); `facts` closed, `tables` or `ruled`, with `ruling` the record's entry
where ruled. NO FIELD FOR A SOURCE: the test holds the entry's keys to exactly this set. ONE GROUND:
`SUPPLY_GROUNDS[ground key of RESOURCE_DATA] = { gives, standsInFor? }`: `gives` good keys; `standsInFor[good] = [ground
keys]` where today's lines let this ground stand in for those grounds for that good (from the lines' substitute grounds,
never invented). `SUPPLY_RECIPES_OWED`: the catalogue ids still without an entry; it may only shrink, and is empty at G2b.

DERIVED, NEVER WRITTEN (for the arms and the next sitting): a need's sources in a town are the town's grounds that give
one of its goods (wanted before stand-in), the houses there that make one, and trade where the good's kind is carried. A
handoff is a house there whose `makes` meets another's need.

THREE EXAMPLES (keys of G1 as proposed; each fact's table in the test's table of proofs):
- `mill`: needs `[[grain]]`, makes `[flour]`, takes `supply`, gives `carried`, facts `tables` (`TRADE_DEPENDENCY_NEEDS`
  "Grain"; `RESOURCE_CHAINS.grain`; the gates "Flour and meal", "Milled flour"). `mills_2_5` adds the need `[water_power]`
  (its label "Grain + water power").
- `tanner_established`: needs `[[raw_hides], [fresh_water]]`, makes `[leather]`, gives `carried`, facts `ruled`: the
  tables give hides (`HOUSE_TRADE_INPUT`) and water (`INDUSTRY_WATER_NEEDS`, by its names list), but say it makes only
  "Camel leather" (the gate's keyword `tann`); leather is the seat's reading, so it is ruled, and the fault is named in
  G2a.
- `garrison`: needs `[[bread, salted_meat, grain], [iron], [charcoal, coal]]`, makes `[defence]`, takes `supply`, gives
  `service`, facts `ruled`: the tables give "Iron + grain + fuel" (`TRADE_DEPENDENCY_NEEDS`) and the military finished
  goods (`INSTITUTION_FINISHED_GOODS_DEMAND`), a fourth need, and nothing it makes; the three that decide and the
  stand-ins are for the chair (G2b).

WHAT THE TESTS WALK. G1: the 23 tables of (2b), each by its export where it has one; a module-private literal by its
declaration in the source text (the measure's own reader: the 13 labels, the refused words, the three gates, the service
map); a literal the trade lists add inside a function (the tier's rule, the necessities) as the string arguments of
its `add(` or `push(` calls in the named function. A name added to any of them without an entry reds. G2: every catalogue
id has an entry or stands on the owed list; every key a recipe or ground names is a good of G1; the closed fields; the
owner's five cases, each a hand-built arm on the two tables alone; nothing under `src` but `supplyRecipes.js` imports
`supplyGoods.js`, and nothing imports `supplyRecipes.js`.

FOR THE CHAIR'S RULING NOW: (a) whether `INSTITUTION_SERVICES` (854 service names) is walked in G1; the seat recommends
NOT (it is the Services tab, not a supply table; a service house's recipe names its one service good, from the service
map or ruled); (b) the 10 fabric rows: the seat recommends that the six dwellings take none and give `nothing`, the
two water sources give `fresh_water` (a condition), and the two "Access to" rows take none and give `nothing` (the work
is done in another settlement); (c) the key: catalogue id, one entry an id, so the 282 (two tiers of a family that the
tables treat alike get two equal entries).


## THE LOOK'S SIGNING TOOL

Before the first commit (`node docs/chair/2026-12-04/fifteenth/dossier-look/signing-red-set.mjs`, exit 0, 05:24 UTC on
2026-12-12): RED 202 rows; LIST 202 rows; EQUAL.

## WHERE THE SEAT STANDS

G0 sent to the chair at 05:13 UTC on 2026-12-12, with the three questions of G0 (5) (the Services table; the fabric rows;
one entry a catalogue id). NOTHING UNDER `src` OR `tests` IS BUILT, AND NOTHING IS UNTIL THE CHAIR ANSWERS. G1's table,
test and generator are drafted in the seat's scratch (281 goods by kind: raw 57, worked 38, finished 86, service 81,
condition 19; 58 names that say several goods; 23 classes; every one of the 629 names resolves), to be built on the
answer.

FAULTS OF TODAY'S TABLES MET SO FAR (for G1 (d) and G2): "Leather goods" is the tanner's leather in four places (the
outputs of the livestock, hunting, northern furs and leather lines; the grounds' trade goods) and the finished goods of
leather beside boots in one (the leather goods line's outputs); it resolves to leather. The export gate's keyword `tann`
says a tannery makes boots, saddles and leather armour and that both tanners make camel leather.
