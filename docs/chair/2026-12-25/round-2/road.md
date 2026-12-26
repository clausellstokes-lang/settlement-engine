# Round 2: Land, road, water and size, after a change

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A house's description still tells the land or road it was forged for (must)

- Rule: A line that names a land, a road or a water must be asked again for the land the place has now. The catalogue guarantees the land only at the draw (terrainRequired, tradeRouteRequired, forbiddenTradeRoutes). The change of place keeps the house and re-answers only lines that have a sibling set. A line whose need stands only in the draw's table, or nowhere, prints as stored.
- Where: src/domain/townEdit/placeWords.js:10-12 leaves land and road to the printer. src/domain/display/institutionDescShown.js :: institutionDescShown reads DESC_VARIANT_SIBLINGS alone and hands back the stored line where there is no set. The needs already written in src/data/institutionDescVariants.js:2248 (DESC_VARIANT_DECLARATIONS) are read only by src/generators/steps/institutionDescDraw.js:19-25, at the draw. The caravanserai's words: src/data/institutionalCatalog.js:385 and :387, and institutionDescVariants.js:318-319.
- Members:
  - Nearly every change of land leaves a house description that names the old land, road or water
  - src/data/institutionalCatalog.js:387 Caravanserai (hamlet): 'A walled waystation of the desert trade ... Without one, caravans cannot safely cross the surrounding terrain.'
  - src/data/institutionDescVariants.js:318-319 'built for desert traders: camel stabling'; 'stout walled enclosure for desert merchants, with stabling for camels'
  - src/data/institutionalCatalog.js:221 and institutionDescVariants.js:127 Woodcutter's camp: 'a stacking yard at the forest edge'; 'Axe crews work the treeline' (forest changed to any other land)
  - src/data/institutionDescVariants.js:134 Peat cutter: 'Cuts peat from the marsh nearby'
  - src/data/institutionDescVariants.js:579 Shipyard: 'Sea-going trade vessels are built and repaired here' in a desert or inland place (its need, coast, stands at :2272 and is not asked)
  - src/data/institutionalCatalog.js:488 Docks: 'River or coastal dock. Essential for bulk water trade', and its variants 'Landings on the coast or the river'
  - src/data/institutionalCatalog.js:494 Harbour master's office: 'Regulates harbour and river-port traffic, collects anchorage fees'
  - src/data/institutionalCatalog.js:478 Barge company: 'Operates a fleet of river barges ... along the river network'; sibling need 'river' stands only in the draw's table
  - src/data/institutionDescVariants.js, draw's table: charcoal burner 'Works kilns out in the surrounding woods', tannery 'keeps it downstream', village fish market 'the day's catch'
  - River ferry and River boatyard have twins for 'river' only, so in a dry desert they print 'A flat-bottomed ferry over the water' and 'Shallow-water boats ... made and repaired here'
  - The other way, a change to an isolated route: Wayside inn 'whoever the road brings through', Coaching inn 'scheduled coach departures', Carriers' guild 'They know every road and toll'
  - The want the house brings with it: 'Needed, and not brought in: camel herds' in a river valley
- Seen (how two pages stood beside each other):
  - "A large walled compound for desert merchants: stabling for camels, locked storage, a well, and sleeping quarters for fifty. Any desert settlement on a caravan route does most of its trade in one." (institutions (Caravanserai)), beside "City, population 7,131, River, 478 years old, River valley" (overview)
- Seen after: a desert city moved to a river.
- Cure proposed: Have institutionDescShown also ask DESC_VARIANT_DECLARATIONS on the finished record. A refused line takes another member of the same house's pool that the record admits, else one neutral twin that names no land. Give the lines with no declaration theirs: caravanserai = desert, woodcutter = forest, peat = marsh, docks, harbour and barges = navigable. The neutral caravanserai twin already exists as a culture's words in houseNameLinesByCulture.js:607-614 ('overland merchants: stabling for horses and mules').
- THE CHAIR'S WORD: At the print, from the record as it stands, so that a settlement saved before is told right too; a maker's own description is never touched. YOU write the question in institutionDescShown, for every declared need (land, road, water, house, size). slips-place lays the needs and twins of the lines that suppose a house or a number of people. Push that function first, and say in STATE how a row is laid.

## 2. The customs house reads the docks where it means the trade route (should)

- Rule: A line about how goods come and go must ask the trade route. The twin asks whether the house Docks stands, so the page can deny the route that Economics prints, in both directions.
- Where: src/data/institutionDescVariants.js:2036-2049 (three original and twin pairs on 'institution: docks') and :2372-2379 (the late twins, which know only 'route: isolated'), answered by institutionDescShown.js through lineOnFinal.
- Members:
  - institutionDescVariants.js:2038 'Levies duties on goods entering and leaving by the main roads' in a river city whose River toll runs via this same house
  - institutionDescVariants.js:2043 'Duties are taken here on goods passing along the main roads'
  - institutionDescVariants.js:2048 'Levies charged on all trade in and out by road'
  - The other way, seen in a forged place moved from the river to an isolated desert: 'Levies charged on all trade in and out by road or harbour' stays, because the docks still stand
  - Removing Docks from a port: by the same condition the customs house turns to 'by the main roads' while the port route remains (read from the code, not forged)
  - Births are clean: a customs house by the water has docks. Only a change makes it
  - I searched src/data, src/generators and src/domain for 'institution: docks': the other users (spatialGenerator.js, foundingRowAdmits.js, narrativeData.js:39) speak of the harbour, jetty or landing itself and are right to ask for it
- Seen (how two pages stood beside each other):
  - "Levies duties on goods entering and leaving by the main roads. Run by royal or municipal officials." (institutions (Customs house)), beside "Via: Coaching inn, Customs house" (economics (River toll, From: River traffic))
- Seen after: a desert city moved to a river.
- Cure proposed: In the three pairs, change the condition from 'institution: docks' to the route (river or port), and add a river and port wording: 'on goods entering and leaving by the water or the roads'. Nine lines of data, no code.
- THE CHAIR'S WORD: As proposed. In plain words: goods that come and go "by water or by road".

## 3. The place is still called by its old size after a change (must)

- Rule: The size is respoken in the stored line only, and only where the noun follows 'the', 'this' and a few other openings. Words added later by the print table, and size words that are not the noun itself (ward, district, quarter, 'city-scale', 'City defence', a bare 'Town'), are never asked against the size.
- Where: src/domain/townEdit/placeWords.js :: tellerBetween / describe: the noun is swapped on the stored text and the result kept if that text needs no change. src/domain/display/institutionDescPlain.js:40 then adds 'in several parts of the city' in descPlain, through speakTierNoun, which moves only 'town'.
- Members:
  - Most places made villages print a house line with city, town, ward, district or quarter
  - institutionDescPlain.js:40 'Markets held every day, in several parts of the city.'
  - institutionDescPlain.js:139 'The home of a great spellcaster. A city may have several.' (a general saying, mild)
  - institutionDescVariants.js:1023 'Every ward has its bakehouses' and 'Bakehouses throughout the wards'
  - institutionDescVariants.js:940 'A city-scale exchange with standing offices'; institutionalCatalog.js:470 'City-scale shipyard building large merchant and war vessels'
  - institutionDescVariants.js:769 Guild governance: 'Town rule belongs to the guilds' in a village
  - Town council: 'The town's notables see to the village's common affairs', two sizes in one sentence
  - 'Every quarter has its forges'; 'A house of worship to every quarter'; 'Several inn districts'; 'nowhere in the district hears more news'
  - src/data/institutionServices.js:1172 'Each district has its own market square for what people there need.'
  - src/generators/economy/economicState.js:100 'Duties on goods sold in each district, one of the largest sources of public money.'
  - Economics: 'City defence, gate control and customs inspection here depend on stone brought in'
  - Not a member: a metropolis called 'the city' (placeWords.js allows it on purpose)
- Seen (how two pages stood beside each other):
  - "Markets held every day, in several parts of the city." (institutions (Daily markets)), beside "{settlement}, village, 380 people" (header and overview)
- Seen after: a city made a village.
- Cure proposed: Ask the size once, on the line as printed. In descPrintedBritish, tell the plain table's result again in today's noun, 'the city' included. Give the lines that speak of wards, districts, quarters or 'city-scale' a declared 'tier: town or larger' with a plain twin for small places, answered by the sibling rule that already runs at print.
- THE CHAIR'S WORD: Once, on the line as it is printed. A metropolis may stay "the city".

## 4. How many smithies are told by the size, not by the houses that stand (should)

- Rule: A plural or a 'one' in a line about a house must ask how many such houses stand. The lines take 'town or larger' to mean many forges and 'village or smaller' to mean one. That holds at every birth and fails after a change of size, both ways.
- Where: src/data/arrivalProse.js:69-88 and :100-103 (ARRIVAL_SENSES, key 'smiths': needs 'institution: smith' and 'tier: town or larger', twins excluding it), drawn anew by src/generators/narrative/arrivalScene.js in the second working of placeChange.js.
- Members:
  - No birth; villages made towns ('Hammering from the forges carries all over {settlement}' over one Blacksmith) and places made villages ('{settlement} has one smithy' beside 'Blacksmiths', which its own page puts in each quarter)
  - arrivalProse.js:73 'Hammering from the forges carries all over ...'
  - arrivalProse.js:74 'The forges of ... are short of iron or charcoal'
  - arrivalProse.js:77-78 'outside the workshops'
  - arrivalProse.js:80 'The smithies of ... are quieter than they ought to be', and its original 'A smithy can be heard at work down most of the lanes'
  - arrivalProse.js:83-84 'nearest the smithies'; 'cinders from the forges'
  - arrivalProse.js:87-88 '... has one smithy, and its front is dark with soot'; 'cinders from the smithy'
  - arrivalProse.js:101 'The forges of ... are cold'
  - arrivalProse.js:266 'When the bells of ... ring' over a single parish church, by the same size reading (mild: one church can have several bells)
  - arrivalProse.js:123 'Carts of grain rattle off towards the mills' asks only for a mill, so one mill gives a plural, also at birth
- Seen (how two pages stood beside each other):
  - "Hammering from the forges carries all over {settlement}." (overview), beside "A full-time metalworker, who makes the tools and shoes the horses." (institutions)
- Seen after: a village made a town.
- Cure proposed: Add one fact, 'several smithies' (a house whose name carries a range or the plural, or two smith's houses), and let these lines and their twins ask it in place of the size. Births stay as they are, because there the two agree.
- THE CHAIR'S WORD: As proposed. Births stay to the letter.

## 5. A position on the road outlives the road (must)

- Rule: A ground that is the route itself (a crossroads, a harbour, a river mill site) may count as available only while the route it requires is there.
- Where: src/domain/townEdit/placeSettings.js :: writePlace / editsFromTheLists keeps the position as the maker's own; src/generators/steps/resolveResources.js:191-205 asks 'requires' of rolled grounds only; src/data/resourceData.js:168-180 crossroads_position; src/generators/resourceGenerator.js:74-75 'Central trade hub' stands by the key OR the route; the toll chain runs on the same key.
- Members:
  - the road cut: 'Central trade hub', 'Crossroads' available, 'Crossroads toll Running', all isolated
  - src/data/chainAccessNames.js: only river and port have names, so road, pass and isolated all print 'Crossroads toll'
  - deep_harbour when a port is taken off the sea
  - river_mills and river_fish when the river route is changed to road or isolated
  - fishing_grounds on a road or isolated
  - defended_pass when the ground is no longer mountain
  - oasis_water when the desert is changed
  - stored exports 'Transit trade', 'Toll revenue', 'Toll income (transit)' after the cut
- Seen (how two pages stood beside each other):
  - "Central trade hub" (resources), beside "Traders seldom reach {settlement}, and people there seldom miss them: the town has more than enough to get through a hard year." (viability)
- Seen after: the road cut.
- Cure proposed: In one reader of available grounds, drop a positional ground whose 'requires' or 'forbidden' the present route or terrain breaks; a toll chain needs a route that passes.
- THE CHAIR'S WORD: By one reader, at the reading: the record keeps the ground, so that it comes back with the road. Everything that asks which grounds there are asks that reader. r1-ties has the wants of the houses that lived by the road and will ask it too: push it early.

## 6. A place on the river takes no river toll, though the chain and the page say it does (should)

- Rule: The income row and the chain of one toll must open by the same door.
- Where: src/generators/economy/economicState.js about 140-160: River Tolls and Port Duties open only with docks, a harbour master or a shipyard; about 190: Toll Revenue opens for any toll or customs house, but only at a crossroads. The chain crossroads_trade (src/data/supplyChainData.js about 860-880) runs on every hub route with a customs house, bridge or coaching inn.
- Members:
  - a desert city moved to a river: 'River toll Running' with a customs house, and the Toll Revenue row (9) gone from the incomes
  - economy.generated.js:5353 'takes its share both ways'
  - a port with a customs house and no docks: 'Harbour dues' runs, no Port Duties
  - a mountain pass: chain 'Mountain Pass Control' gives 'Toll income', no income row at all
  - the reverse: a hub with only a coaching inn runs a toll chain and has no one to take a toll
- Seen (how two pages stood beside each other):
  - "River toll Running" (economics (Supply chains, Trade and transit)), beside "Record, economicState.incomeSources after the change: Market Taxes 30, Guild Fees 15, Banking Fees 8, Property Rents 8, Court Fees & Fines 7, Military Levy 7, Arcane Industry 6, Wool & Textile Trade 5, Iron & Metalwork 4, Spellcasting Services 4, Apothecary & Alchemy 3, Grain Sales 3. Before the ..." (economics (Income sources) and the record)
- Seen after: a desert city moved to a river.
- Cure proposed: Use the one test takesTolls (toll house, customs house or bridge) for the row on every route, named by the route, and for the chain.
- THE CHAIR'S WORD: The row exists already. It opens by the same test as the chain, on every route, under the name of that route; a hub where nobody takes a toll runs no toll chain. Shares move only where such a row opens or closes, and no draw moves. Births with docks stay figure for figure; if more than a few births move, stop there and say so in STATE. r1-wealth works on the incomes: fetch its lane first.
