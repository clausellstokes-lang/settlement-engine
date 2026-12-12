0879a6906a461d8e43db4c1c9a5dfa56f34cabcd

# SUPPLY CHECK 1: READ (a reader of the eighteenth chair: the one account of supply read over the whole corpus, by class and with counts)

Branch `lane/supply-check-2026-12-12`, cut at the commit above (the tip of `lane/supply-account-2026-12-12`, read by name at
10:20 UTC on 2026-12-12, equal to the seating message's). Start file
`docs/chair/2026-12-11/eighteenth/prompts/START-SUPPLY-CHECK-1.txt` on the chair's record (its first paragraph ends "written
10:15 UTC on 2026-12-12)"); the record stood at `4f5b26d9bad13244c650ad82cf22018cad9035f2` at seating, E-101 its newest
entry. This seat changes no source, no test and no table; it writes this folder alone.

Written 10:36 UTC on 2026-12-12; R2 and R4 added 10:41 UTC; R9, R5, R3, R6, R10 10:47 UTC; R7, R8, K-tables 2 and the close 10:57 UTC; SOLD-M (E-104 point 4 (c)) 11:02 UTC; the chair's three messages 11:11 UTC.

## THE BASE (first message, sent 10:25 UTC)

- `npm ci` exit 0. The two supply test folders at the tip (the committed tables, as of `400297cc74`), the five files by
  name through `sh scripts/gate-tail.sh`: 700 of 702; the two red BY NAME are the known arms against importers under src
  (`tests/joins/supplyGoods.test.js` "no file under src imports the table but src/data/supplyRecipes.js";
  `tests/joins/supplyRecipes.test.js` "no file under src imports the recipes"). No other red.
- THE TABLES READ: `src/data/supplyGoods.js` and `src/data/supplyRecipes.js` taken whole from K-tables 1,
  `d95705a9df6a38209f0befee842b344c7c4a4a05` (`lane/supply-chains-2026-12-12`), IN THE WORKTREE ONLY, NEVER COMMITTED
  (sha256 goods `8831fe06ca59...`, recipes `af9cb068dc4d...`). Every table pinned here names that sha.
- THE FIRST CHECK: the account lane's own `tools/a3-run.mjs corpus` on those tables, 122 s, 138 lines, EQUAL line for line
  to `supply-account/data/corpus.md` with its hand-written head (its lines 3 to 7) struck; sha256 `69c9c4f9...` both.

## THE METHOD (sent 10:29 UTC)

THE ONE RUN: `tools/c1-run.mjs <out.jsonl>` births the census's 720 exactly as `a3-run.mjs corpus` does (`censusPlan('r2')`,
`configOf`, `birthConfig`, the seed), runs the adapter, the account and the twelve laws, and writes one JSON line per town:
the input, the whole account, the breaches, and the slice of the stored record the rows measure against (the trade lists
as stored, the trade needs, the lines, the houses by name and id, terrain, route, native grounds, the food record's band).
116 s; 30.8 MB, kept in scratch OUTSIDE the repository. Its totals equal `corpus.md`'s (houses short 541, strained 331,
stopped 139, sound 26,101 with the households; roads open 666, closed 54). Every count below comes from a tool of this
folder reading that file (`tools/c-lib.mjs` the one reader) and is pinned under `data/`.

RULES OF CHOICE, fixed before looking:

| Row | Rule |
|---|---|
| R1 | A house is a catalogue id with a recipe; every id short or strained in more than a quarter of the towns where it stands is read |
| R7 | Per good: n = towns whose stored list holds it (resolved letter for letter, compounds written out, trailing marks struck); m = towns where the account brings it in, or sells it; the fifty largest m minus n and the fifty largest n minus m, on each list; ties by key |
| R8 | Per tier, in the plan's own order: town 1 the first with the road open; town 2 the first with the road closed where the tier has one, else the first under a crisis with the road open |
| R9 | The engine's own matcher (a fragment of the name, as the engine reads it) over the catalogue's names; a category's goods are what its labels resolve to, classes struck; each consumer's recipe read for a need, a use or neither; each supplier's recipe for a good of the category |
| R11 | A as built; B the chain starts at home (a house's good sold only where some maker is rooted: sound, every need met at home, down to the grounds, to a greatest fixed point); C the townsfolk's own (in a thorp, hamlet or village nothing the households take is sold); Crows (C with the households' named rows only); B+C; and this seat's own: C+F, C+R, C+R+O |
| No end | made here, taken by no one here, road open, not sold under the rule |

## R1 EVERY HOUSE, BY ITS STATE: A CLASS (two), sent 10:34 UTC

`data/r1-houses.md` (`tools/c2-r1.mjs`): 278 houses with a recipe stand; 10 short or strained in more than a quarter of the
towns where each stands. `data/r4c-deposits.md` (`tools/c4-deposits.mjs`): the deposits beside today's record.

| Class | The rule | Count | Three towns | The measure | Proposal |
|---|---|---|---|---|---|
| R1-1 MAGIC STRAINED NEARLY EVERYWHERE | the recipe's NEED `[ley_line]` on academy_of_magic, mages_district, wizard_s_tower, mages_guild, teleportation_circle, planar_embassy, under K1 | 329 of 346 such houses strained, in 202 towns; 66 of 720 towns name a magical node | r2r-city-0, r2r-city-1, r2r-metropolis-0 | E-80 point 4 (g): a recipe names the supplies whose LOSS would stop or hurt the house within a season; a house founded where no ley line runs lost none; a state 95 in 100 of a house's towns share says nothing of a town | `ley_line` a USE (sound without; marked where had) |
| R1-2 A DEPOSIT HOUSE WITH NO DEPOSIT | `deposit: true` (K2) on stone_quarry, mine, mine_open_cast, salt_works, the record naming none of the house's grounds | 122 houses short (noGround) in 107 towns: the quarry 54, the salt works 48, the mine 13, the open-cast mine 7 | r2r-hamlet-23, r2r-village-13, r2r-hamlet-2 | sense: the town says its quarry is idle for want of a quarry; today's record gives the 54 quarries, 13 mines and 7 open-cast mines no line at all and imports their stone in 28; it runs 26 of the 48 salt works by a line, 25 as entrepot | the chair's: the house proves its deposit (K2's unnamed land, for its own use, never sold), or the draw withholds a deposit house where no ground of it is named (the draw's own law, as `landWithholding.js`); the seat leans to the draw |

HOLDS: a deposit house on a SPENT named ground, 50 towns (the quarry 31, the mine 23, the salt works 2): today's record says
impaired and imports the good. Below the threshold, kept for R4 (b): `common_grazing_land` short in 47 towns for "no ground"
where a ground that stands in for its own is named (K2's stand-in clause beside a `wins` need that takes no stand-in).

## R11 WHAT IS SOLD: A CLASS, sent 10:35 UTC

`data/r11-sold.md` (`tools/c3-r11.mjs`). A sells, in 657 of the 666 towns with an open road, a good its townsfolk live on.

| Rule (median goods sold) | thorp | hamlet | village | town | city | metropolis | goods with no end | towns selling nothing, road open |
|---|---|---|---|---|---|---|---|---|
| The record | 3 | 4 | 5 | 10 | 16 | 18 | | |
| A as built | 6 | 7 | 11 | 17 | 33 | 38 | 0 | 0 |
| B | 6 | 7 | 9 | 8 | 12 | 15 | 371 | 0 |
| C | 4 | 4 | 5 | 17 | 33 | 38 | 0 | 3 |
| Crows | 4 | 5 | 8 | 17 | 33 | 38 | 0 | 0 |
| B+C | 4 | 4 | 5 | 8 | 12 | 15 | 371 | 4 |
| C+R+O | 4 | 4 | 5 | 13 | 27 | 32 | 0 | 4 |

A's thirty most sold begin honey 425, metal goods 316, tools 316, clothing 307, furniture 300, medicines 288, nails 282, meat
261; 400 towns short of food (grain brought in for the households) sell meat (253), flour (145) or fish (110). B LEAVES 371
GOODS WITH NO END (pig iron 195, tallow 43, finished cloth 34, leather 29, rope 25, reagents 19, raw hides 17, sawn timber
9), cuts the larger tiers below the record and leaves the thorp and the hamlet as A. TRUEST, C+R+O: C; in a town or larger
the townsfolk's named rows (eat, drink, wear, burn) used at home; the crop of a town over still sold (47 sales C strikes).
WHAT IT GETS WRONG: a small town's craft speciality goes with its everyday goods; the larger tiers still sell every craft good
they make (medicines 270 towns, furniture 258, pottery 248), 1.3 to 1.8 times the record (whose list is cut at twelve):
choosing among them needs a house's scale, which the record does not hold (K4's); goods no recipe takes stay sold wherever
made (pig iron 232; ritual components, sacred wood 297), R2's. PROPOSAL: C+R+O the account's rule of sale.

## R2 EVERY GOOD, BY ITS ENDS: A CLASS (two), sent 10:38 UTC

`data/r2-goods.md` (`tools/c5-r2.mjs`): every good of the table by its ends over the 720 (towns making, taking, bringing
in, selling, keeping; the recipes taking and making it; the grounds giving it). "Many" fixed before looking at twenty towns.

| Class | The rule | Count | Three towns | The measure | Proposal |
|---|---|---|---|---|---|
| R2-1 BOUGHT EVERYWHERE, MADE NOWHERE | seven goods recipes take that no recipe makes and no ground gives: paper (brought in by 270 towns), dyes 218, fine cloth 208, draft horses 190, animal feed 168, glass 117, pack animals 27 (takers: the dyer; the luxury goods quarter; the sage's quarter, the cartographer, the scroll scribe, the printing house; the stable district, the coaching inn, the post relay, the carriers; the craft guilds (30-80); the pack animal trader) | 358 towns | r2r-village-4, r2r-village-26, r2r-city-0 | E-80 point 4 (d): each good has one account, who makes it and who takes it, the difference over the wall; no town of the world makes what 270 buy | a maker for each, by ruling: a recipe or a ground's gift |
| R2-2 MADE AND SOLD, TAKEN BY NO ONE | eight goods no recipe and no row of the households takes: ritual components and sacred wood (the ancient grove; sold in 297 towns), pig iron (the smelter; 232), alum, sulfur, mineral salts (33), precious ore (79), recovered artefacts (38) | 494 towns sell one | r2r-thorp-4, r2r-thorp-5, r2r-thorp-6 | sense: a good no house of the world uses has no buyer abroad; the start file's own reading: a taker missing from a recipe | the takers the trades have (the dyer alum, the alchemists sulfur, the apothecary mineral salts, the smith pig iron, the druids and temples sacred wood, the wizard's tower ritual components), else struck from the ground's or the smelter's list |

HOLDS: the account never brings in and sells one good in one town (0; it cannot arise). Today's record does, 146 times
(luxury goods 43, reagents 34, candles 23): the record's own, the engine step's. Kept for R3: about forty finished goods taken
by no recipe and only by H1's use are never brought in anywhere and sold by every maker (tools: sold in 316 towns, bought in
none).

## R4 THE LAND: A CLASS (two), sent 10:40 UTC

`data/r4-land.md` (`tools/c6-r4.mjs`) and `data/r4c-deposits.md` (`tools/c4-deposits.mjs`).

| Class | The rule | Count | Three towns | The measure | Proposal |
|---|---|---|---|---|---|
| R4-1 A GROUND GIVES WORKED OR FINISHED GOODS, NO HOUSE WORKING THEM | `SUPPLY_GROUNDS` gives: foraging areas beeswax; grazing land, alpine pasture, camel herds dairy; hunting grounds hunting trophies; hot springs bottled healing waters; precious metals refined precious metals; a magical node reagents; ancient ruins rare texts | 569 towns; goods in towns: beeswax 195, dairy 214, trophies 134, healing waters 109, bullion 91 (sold in 50), reagents 45, rare texts 39 | r2r-thorp-0, r2r-thorp-1, r2r-thorp-2 | the goods table's own kinds ("RAW: as a ground gives it"); clearest, refined bullion sold from 50 towns with no mine, smelter or mint (the mine's `wins` leaves out the precious metals ground) | a ground gives raw goods and conditions; each worked or finished good to the house that works it (a mine winning precious metals, the dairy farmer, the beekeeper, a bathhouse or apothecary, the hunter's lodge), or re-kinded where it is truly as found (rare texts); the chair's, row by row |
| R4-2 SHORT BESIDE ITS OWN STAND-IN | K2's stand-in clause keeps the house off unnamed land and its `wins` need takes no stand-in, so it reads "no ground" | 53 houses in 49 towns: common_grazing_land 47 (hunting grounds 28, alpine pasture 11, both 4, camel herds 4), shepherd 4, shepherd_collective 2 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-32 | the account's own stand-in for goods (`groundStandIn`), and sense: alpine pasture gives every good grazing land gives | a `wins` need takes a named ground that stands in for one of its own, marked `groundStandIn` |

HOLDS: (a) the engine's own withholding: 34 towns' land withholds fish, timber, game or furs, and in none does the account
make one. (b) The 356 towns with a house on unnamed land (subsistence farms 199, common grazing land 152, farmland 97, the
fisher's landing 29, the woodcutter's camp 28, the shepherds' collective 22, the hunter's lodge 21, the shepherd 18, the
fishing community 13, the peat cutter 9, the beekeeper 2, the wildfowler 2): every fisher has a river or a coast, every
woodcutter stands in forest, no hunter in desert. (c) as R1-2 (the 107 towns) and the spent ground HOLDS. (d) Fifteen
grounds no recipe wins; their raw goods and conditions as ruled; their worked goods are R4-1. Single towns: two desert farms
with no river, coast, oasis or palms (r2r-thorp-10, r2s-wartime-village-1).

## R9 THE WANTS: A CLASS, sent 10:44 UTC

`data/r9-wants.md` (`tools/c7-r9.mjs`). K-tables 1 holds no want: the engine's table of demands read against the recipes as
they stand, both its sides, by the engine's own matcher.

| Class | The rule | Count | Three towns | The measure | Proposal |
|---|---|---|---|---|---|
| R9-1 SUPPLIERS THAT MAKE NOTHING OF THEIR CATEGORY | `INSTITUTION_FINISHED_GOODS_DEMAND` names suppliers whose recipes make no good of the category: the smith family and the smelter (military); the dyer (luxury); the apothecaries and the foraging grounds (alchemical); the beekeeper and the apothecaries (religious); the managed forest (maritime) | 280 towns where such a supplier stands beside a consumer and the account brings a good of the category in (military 43, religious 15, maritime 10, luxury 185, alchemical 214) | r2r-hamlet-10, r2r-city-0, r2r-town-51 | the engine's own table, its supplier side | the two tables made to agree, row by row: the smiths make arms beside tools (the chair's case: 43 towns, 36 of them buying iron too); the dyer's finished cloth serves the luxury quarter's need of fine cloth; the apothecaries and the foraging grounds leave the alchemical suppliers |

THE BOWS: 52 towns with a sound bowyer and a military house bring in arms; the seat's answer: yes, bows serve the military
need as a member after arms. THE CONSUMERS: needs stand (E-101 point 8 (b)); uses become wants by (c); holding none of their
category: the palisade, the veteran's lodge, the warden's lodge, the harbour master, the barge company, the river ferry,
the auction house, the bardic college, the small hospital, the alchemist shop and quarter (the alchemists MAKE reagents: a
maker counted a consumer). THE MILITARY NEED HOLDS: of 22 military houses short for arms with no road, 20 are under siege (the
engine buys iron for weapons under a siege); 2 are isolated hamlets' militias (single towns).

## R5, R3, R6, R10, sent together 10:46 UTC

`data/r5-road.md`, `data/r3-households.md`, `data/r6-lists.md`, `data/r10-states.md` (`tools/c8-rows.mjs`).

| Row: class | The rule | Count | Three towns | The measure | Proposal |
|---|---|---|---|---|---|
| R3-1 NO CLOTH, NO TOOLS IN A SMALL TOWN | `HOUSEHOLD_NEEDS`: wear a use never bought; metal goods a row of the city and the metropolis only | 308 small towns with an open road (no cloth or clothing 299; no tools or metal goods 261) | r2r-thorp-0, r2r-hamlet-1, r2r-village-1 | the engine's own basic imports (`tradeGoods.js :: UPGRADE_GOODS_BY_TIER`): metal tools and cloth to every thorp; metal goods and cloth to every hamlet and village | wear and metal goods NEEDS that buy, from the thorp up (the chair's ruling (e) on A0 wrong for the small tiers) |
| R3-2 NO FUEL | burn a use, never a shortage | 312 towns burn nothing made here; 18 of them with no road, the account silent | r2r-town-0, r2r-city-2, r2r-metropolis-3 | sense; the start file: fuel among what no town lives without | burn a need that buys, firewood first, short with no road |
| R10-1 NO WORD OF THE FIVE | a house short for want of its own ground (no feeder, no trade, no stand-in) | 246 houses (noGround 175, groundSpent 71) and 19 compounds | r2r-thorp-8, r2r-hamlet-10 | E-87 point 6: none of the five is true | a sixth word, or the surface's own ("idle"); a service over the road (20) new, as named at A0 |

R5 HOLDS: the 54 towns with no road are short of salt (54) and of food (47), and say so; services over an open road, 15
towns, finance only. R6 HOLDS: medians brought in 1/2/4/11/18/19, sold 6/7/11/17/33/38; the 38 thorps selling a finished good
sell bottled waters and trophies from grounds (R4-1); the 6 cities and metropolises that bring nothing in are all under
siege. For a page to choose its first twelve truly the record would have to hold, per good, how much is made beyond what the
town takes (the making houses' count and scale beside the takers' count); today it holds neither. R3: the thorps buy salt
(92), grain (40) and a palisade's timber (22): HOLDS.

## R7 THE ACCOUNT AGAINST TODAY'S RECORD: A CLASS (one, small), sent 10:50 UTC

`data/r7-account-vs-today.md` (`tools/c9-r7.mjs`), the words in `data/r7-verdicts.json`: all 167 rows (the fifty largest
differences each way on each list, fewer where fewer differ). Brought in: ACCOUNT 64, TODAY 4, NEITHER 6. Sold: ACCOUNT 33,
TODAY 23, NEITHER 37. TODAY's brought-in rows are K5's wants (incense, candles, sacred books; cured by K-tables 2) and R3-1's
cloth; TODAY's sold rows are R11's (the townsfolk's own) and the services H3 lets stand (the account lists carried goods
only); NEITHER is every craft sold from every maker (R11). NEW, R7-1 A RIVER OR SEA TOWN BUYS ITS FISH: `SUPPLY_PLACE_GIVES`
gives conditions only, so the fish markets of 32 towns with a river or a coast bring fish in (r2r-town-3, r2r-town-31,
r2r-town-35); the measure, the engine's own `LAND_GIVERS` (a port or river route gives fish); the proposal, `water:river` and
`water:coast` give fish. Seen (NEITHER): feathers bought for fletchers in 179 towns; canvas, which no recipe takes or makes.

## R8 TWELVE TOWNS READ WHOLE: A CLASS (one, new), sent 10:52 UTC

`data/r8-towns.md` (`tools/c10-r8.mjs`). The twelve by the rule of 10:29 UTC: r2r-thorp-0, r2r-thorp-9, r2r-hamlet-1,
r2r-hamlet-0, r2r-village-0, r2r-village-21, r2r-town-0, r2s-under_siege-town-0, r2r-city-0, r2s-under_siege-city-1,
r2r-metropolis-0, r2r-metropolis-14 (the second of each tier with no road). NEW, R8-1 A DEPOSIT GIVES WITH NO HOUSE (the mirror
of R1-2): a sound ground gives its goods with no house (E-94), also the grounds a deposit house wins (quarry, iron, coal, salt
flats, desert salt): 322 towns, a good of it sold in 229 (a thorp of eleven sells stone from a quarry nobody works); the
measure, the chair's own K2 from the catalogue's sentences (a deposit is worked by its house); the proposal, a deposit
ground gives only where a house that wins it stands at work, else it lies unworked (law 5's lawful class); gems (115 towns)
and precious metals (91), which no recipe wins, the same. Every other odd line of the twelve is a class already named (R11,
R4-1, R2-2, R2-1, R3-1, R3-2, R1-1).

## K-TABLES 2 (`da24980bda8f0e0f69debd063aa45bc35de958d9`, the record's E-103 point 2: passed at 10:34 UTC), ONE RUN AGAIN

`data/k2-moved.md` (`tools/c11-moved.mjs`), `data/classes-k2.md`. Only `src/data/supplyRecipes.js` differs (sha256
`ba186bfc2089...`); taken into the worktree only. WHAT MOVED: no house's state; nothing sold; brought in, candles 0 to 264
towns and incense 0 to 464 (today's record: 263 and 410); breaches law 1 4,809 to 5,128, law 3 3,606 to 3,197, law 8 75 to
216, law 10 15,353 to 15,672; the median list brought in, village 4 to 6, town 11 to 12, city 18 to 19, metropolis 19 to 20.
OF THE CLASSES ONLY R2-1 MOVED: 358 to 472 towns, as incense is made by no house and given by no ground. No thorp brings a want
in (E-101 point 8 (g) holds at K-tables 2 by the corpus).

## THE CLASSES, ORDERED BY TOWNS TOUCHED (`data/classes.md` on K-tables 1, `tools/c12-classes.mjs`)

| Class | Towns (of 720) | Three towns | The measure | Proposal |
|---|---|---|---|---|
| R11-1 WHAT IS SOLD: the end of a made good sells what the townsfolk live on | 654 (the message said 657: three towns whose only struck sale was a town's over crop, which C+R+O keeps) | r2r-village-0, r2r-village-1, r2r-village-2 | the engine's own lists (a choice by tier and by house); sense | C+R+O |
| R4-1 A GROUND GIVES A WORKED OR FINISHED GOOD | 569 | r2r-thorp-0, r2r-thorp-1, r2r-thorp-2 | the goods table's own kinds | grounds give raw goods; the rest to their houses |
| R2-2 MADE AND SOLD, TAKEN BY NO ONE | 494 | r2r-thorp-4, r2r-thorp-5, r2r-thorp-6 | sense; a taker missing | the trades' takers, or struck |
| R2-1 BOUGHT EVERYWHERE, MADE NOWHERE | 358 (472 at K-tables 2) | r2r-village-4, r2r-village-26, r2r-city-0 | E-80 point 4 (d) | a maker for each |
| R8-1 A DEPOSIT GIVES WITH NO HOUSE | 322 | r2r-thorp-0, r2r-thorp-1, r2r-thorp-2 | K2's own reading of a deposit | gives only with its house |
| R3-2 NO FUEL | 312 | r2r-town-0, r2r-city-2, r2r-metropolis-3 | sense (the start file) | burn a need that buys |
| R3-1 NO CLOTH, NO TOOLS IN A SMALL TOWN | 308 | r2r-thorp-0, r2r-hamlet-1, r2r-village-1 | the engine's basic imports | wear and metal goods needs from the thorp |
| R9-1 SUPPLIERS THAT MAKE NOTHING OF THEIR CATEGORY | 280 | r2r-hamlet-10, r2r-city-0, r2r-town-51 | the engine's table, its supplier side | the tables agree; bows serve arms |
| R1-1 MAGIC STRAINED NEARLY EVERYWHERE | 202 | r2r-city-0, r2r-city-1, r2r-metropolis-0 | E-80 point 4 (g) | ley line a use |
| R10-1 NO WORD OF THE FIVE (short for its own ground) | 200 | r2r-thorp-8, r2r-hamlet-10 | E-87 point 6 | a sixth word |
| R1-2 A DEPOSIT HOUSE WITH NO DEPOSIT | 107 | r2r-hamlet-23, r2r-village-13, r2r-hamlet-2 | sense; today's record gives it no line | the draw withholds it (or it proves its deposit) |
| R4-2 SHORT BESIDE ITS OWN STAND-IN | 49 | r2r-hamlet-2, r2r-hamlet-6, r2r-hamlet-32 | the account's own stand-in | `wins` takes a stand-in |
| R7-1 A RIVER OR SEA TOWN BUYS ITS FISH | 32 | r2r-town-3, r2r-town-31, r2r-town-35 | the engine's `LAND_GIVERS` | river and coast give fish |

ROWS NOT READ: none. THE RULINGS JUDGED (COMMON point 13): K1 for the ley line (R1-1, wrong by E-80 point 4 (g)); K2's
`deposit` both ways (R1-2, R8-1); the households' uses of A0 (e) for wear and burn (R3-1, R3-2: wrong for the small tiers and
for fuel); the end of a made good (R11-1, as E-101 point 6 (b) already says); E-94's grounds giving worked goods (R4-1);
E-101 point 8 (b), the military need, HOLDS (20 of its 22 short houses are under a siege).

SINGLE TOWNS: two desert farms with no river, coast, oasis or palms (r2r-thorp-10, r2s-wartime-village-1); r2r-village-21,
coastal on a river route under a siege, read closed while its record sells by sea ("naval route only"); two isolated
hamlets' militias short for arms; r2r-city-0's townsfolk drink nothing while its veterans' lodge buys ale.

## SOLD-M, MUST AND MAY (the record's E-104 point 4 (c), the chair's message of 10:54 UTC, found on the record at 11:00): COUNTED, sent 11:01 UTC

`data/r11-sold-m.md` (`tools/c13-sold-m.mjs`), on K-tables 2 (the goods sold did not move). Medians sold, thorp to
metropolis: the record 3, 4, 5, 10, 16, 18; C+R+O 4, 4, 5, 13, 27, 32 (no end 0; none sold with the road open 4); M as written
(MUST only what a house makes) 0, 1, 2, 3, 5, 5 (no end 1,919; none sold 102); M-loose (a ground's untaken raw goods MUST too)
5, 6, 6, 6, 7, 6 (no end 0; none sold 1). THE SEAT WOULD RULE C+R+O. WHAT M GETS WRONG: MAY rests on today's export list, the
record under measure (cut at twelve, partly by likeness, selling goods made nowhere), which names 1,006 of the 10,012 sales of
goods the townsfolk also take, so the larger tiers fall level with a thorp; as written it leaves 1,919 goods with no end;
MUST still sells what no house takes (pig iron 232), and today's list lacks 933 of its 1,222 house-made MUST goods (law 10).
Its sound part, for the engine step once the record's list is lawful: the draw chooses which of C+R+O's lawful goods a larger
town prints first (K4's).

## THE CHAIR'S THREE MESSAGES (10:34, 10:54, 11:01 UTC; they reached this seat at 11:07, after its close), HELD, AND WHAT THEY ASKED

- SOLD-M TO THE CHAIR'S SPECIFICATION, sent 11:10 UTC: `data/r11-sold-m-spec.md` (`tools/c15-m-spec.mjs`, K-tables 2). M (MUST
  with today's listed MAY goods) medians 0, 1, 2, 3, 6, 5 beside the record's 3, 4, 5, 10, 16, 18; it leaves 1,919 goods with no
  end (918 a good no house takes, cured by the chair's R2; 140 a ground's worked good, by R4-1; 861 a living ground's raw good no
  one here takes). THE SEAT'S ADVICE, CHANGED FROM 11:01: rule M, amended: (a) MUST takes a living ground's untaken raw goods,
  sold raw; (b) the draw choosing MAY is the engine step's, among the account's MAY goods (today's list holds 1,189 of 10,012);
  C+R+O the fixed rule until that draw is built (its townsfolk's rows strike a salt town's salt, a hunting town's game, a marsh
  town's wildfowl).
- THE ONE TABLE ON K-TABLES 2 (`data/k2-asks.md`, `tools/c16-k2-asks.mjs`): law 3 incense 410 to 120, candles 263 to 144; law 1
  incense 0 to 174, candles 0 to 145; law 1 4,809 to 5,128, law 3 3,606 to 3,197; median brought in, village 4 to 6, town 11 to
  12, city 18 to 19, metropolis 19 to 20 (thorp and hamlet unmoved). THE THORPS' WANTS: none stands at K-tables 2 (no house of
  prayer in a thorp); law 3 lines for candles or incense in a thorp, 0 as built and 0 as ruled. C BESIDE CROWS: C keeps at home
  what Crows sells, thorp 28 (healing waters, trophies, rare texts), hamlet 114 (metal goods, nails, tools 23 each), village
  386 (metal goods, nails, tools 31 each; boats); Crows keeps at home nothing C sells.
- R7 UNDER C+R+O ON K-TABLES 2 (`data/k2-asks.md` (4); the 14 new rows worded in `data/r7-verdicts.json`): sold, ACCOUNT 36,
  TODAY 24 (13 of them H3's services; salt, game and wildfowl where R strikes what a town rightly sells), NEITHER 40, beside A's
  33, 23, 37; brought in unchanged by any rule of sale (64, 4, 6), K-tables 2 bringing incense and candles near today's (464
  beside 410; 264 beside 263).

## THE CLOSE

All eleven rows read; the classes above; K-tables 2 run and what moved said; SOLD-M counted as E-104 point 4 (c)
ordered. The record read to E-104 before this close: its rulings on the classes go to the one supply builder (E-102, E-104). The two tables stand in this worktree as of
K-tables 2, never committed. Scratch (the two runs' files) is outside the repository and is not kept.

## RESUME PLAN (a successor starts here alone)

READ this file, the start file and `COMMON-EIGHTEENTH.md` on the record (`lane/chair-2026-11-08`), and the record's entries
newer than E-101 that name this seat or supply. `npm ci`. Take the two tables whole from K-tables 1 (or the newer sha the
chair names) into the worktree only (`git show <sha>:src/data/supplyGoods.js > src/data/supplyGoods.js`, the same for the
recipes; never commit them). Run `node docs/chair/2026-12-11/eighteenth/supply-check/tools/c1-run.mjs <scratch>/corpus.jsonl`
(about 2 minutes), then each measure `node .../tools/<tool>.mjs <scratch>/corpus.jsonl .../data/<table>.md` (`c8-rows.mjs` takes the
`data/` folder; `c11-moved.mjs` takes an old and a new run). Nothing owed: the chair's rulings on the classes go to the one
supply builder (E-102); a further unit for this seat comes by message.
