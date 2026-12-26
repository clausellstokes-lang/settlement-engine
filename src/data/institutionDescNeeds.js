/**
 * data/institutionDescNeeds.js: WHAT A HOUSE'S DESCRIPTION NEEDS OF THE PLACE IT STANDS IN TODAY, asked where it prints (round 2 of
 * 2026-12-25, docs/chair/2026-12-25/round-2/road.md class 1).
 *
 * The catalogue holds a house to its land and its road only when it is drawn. A change of place keeps the house, so its line is asked
 * again, by `domain/display/descForThePlace.js` through `institutionDescShown.js`, over the settlement as it stands: a settlement saved
 * before is told right too, and the stored line never moves. THE DRAW NEVER READS THIS TABLE, so no birth moves by it.
 *
 * HOW A ROW IS LAID: `row(lines, { needs, excludes }, plain)`.
 *   lines   the stored lines, letter for letter as the catalogue or a table of `institutionDescVariants.js` holds them (a twin too)
 *   needs   atoms of `domain/facts/factVocabulary.js` that must all hold; `excludes` those that must not
 *   plain   the line that takes their place where nothing else of the house's own pool fits: one sentence or a list of them, each a
 *           string or `{ text, needs, excludes }`; the first that fits is printed. Left out, the stored line stays.
 * A line may stand in several rows: all its needs are asked, and the plain lines of the rows that refuse it are tried in their order.
 * The needs already declared for the draw (`DESC_VARIANT_DECLARATIONS`, and the first line of a sibling set) are asked too and need no row,
 * unless they want a plain line. A plain line says "the town" for the place: the size's own word is put in where it prints.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/descForThePlace.test.js
 */

/** @typedef {{ text: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string> }} PlainLine */
/** @typedef {Readonly<{ lines: ReadonlyArray<string>, needs: ReadonlyArray<string>, excludes: ReadonlyArray<string>, plain: ReadonlyArray<Readonly<PlainLine>> }>} NeedsRow */

/**
 * @param {ReadonlyArray<string>} lines @param {{ needs?: string[], excludes?: string[] }} asks @param {string | ReadonlyArray<string | PlainLine>} [plain]
 * @returns {NeedsRow}
 */
const row = (lines, { needs = [], excludes = [] }, plain = []) => Object.freeze({
  lines: Object.freeze([...lines]), needs: Object.freeze(needs), excludes: Object.freeze(excludes),
  plain: Object.freeze((typeof plain === 'string' ? [plain] : plain).map((p) => Object.freeze(typeof p === 'string' ? { text: p } : p))),
});

/** @type {ReadonlyArray<NeedsRow>} */
export const DESC_NEEDS = Object.freeze([
  // THE LAND
  row([
    'A walled waystation of the desert trade, with secure overnight lodging for merchants, animals, and goods. Without one, caravans cannot safely cross the surrounding terrain. Water, fodder, and protection can be had for a fee.',
    'A walled waystation where merchants, their beasts, and their goods can spend a night in safety. Water, fodder, and protection all cost a fee, and no caravan crosses the country around safely without stopping here.',
    'Behind its walls, merchants shelter their animals and cargo overnight, and pay for water, fodder, and guard. The country around is too dangerous to cross without such a stop.',
  ], { needs: ['terrain: desert'] }, 'A walled yard where merchants, their animals, and their goods can spend the night in safety. Water, fodder, and a guard can be had for a fee.'),
  row([
    'A large walled compound for desert merchants: stabling for camels, locked storage, a well, and sleeping quarters for fifty. Any desert settlement on a caravan route does most of its trade in one.',
    "A large walled compound built for desert traders: camel stabling, storage under lock, a well, and beds for fifty. Where caravans come, most of the settlement's trade goes on in here.",
    'A stout walled enclosure for desert merchants, with stabling for camels, locked stores, a well, and sleeping room for fifty.',
  ], { needs: ['terrain: desert'] }, 'A large walled compound for overland merchants: stabling for horses and mules, locked storage, a well, and sleeping quarters for fifty.'),
  row([
    'Seasonal felling and timber stacking. The whole settlement smells of fresh sawdust and pine resin.',
    'Felling and stacking timber by the season. The whole camp smells of fresh sawdust and pine resin.',
    'Timber cut and stacked when the season allows, and the air over the thorp is all sawdust and resin.',
  ], { needs: ['terrain: forest'] }, 'The camp fells and stacks timber by the season, whenever timber can be had.'),
  row([
    'Felling crews and a stacking yard at the forest edge, cutting timber and charcoal wood and carting both.',
    "A forest-edge camp of fellers and a yard where the logs are stacked. Timber and the hauling of it are the camp's whole living.",
    'Axe crews work the treeline and stack their cut in a yard nearby. The crews live by timber and the carting of it.',
  ], { needs: ['terrain: forest'] }, 'A camp of fellers and a yard where the logs are stacked. It lives by timber, whenever timber can be had.'),
  row([
    'Wheels turn on every usable watercourse, many under guild or civic licence.',
    'Wheels turn on every usable stream, many licensed by guild or city.',
    "Every workable watercourse turns a wheel, most under a guild's or the city's licence.",
  ], { excludes: ['terrain: desert'] }, 'Several mills, most of them under licence, where the grain is ground.'),
  row([
    'Wheels turn on every usable stream, many licensed by guild or city.',
  ], { needs: ['tier: ≥ city'] }),
  row([
    'Catches waterfowl and game birds using nets, traps, and trained birds. Sells ducks, geese, and pigeons to the households here.',
    'Takes waterfowl and game birds with nets, traps, and trained hunting birds, and sells the ducks, geese, and pigeons.',
    'Nets and snares wildfowl, or takes them with trained birds, and stocks the market with duck, goose, and pigeon.',
  ], { excludes: ['terrain: desert'] }, 'Takes wild birds with nets, traps, and trained birds, and sells them to the households here.'),
  // THE WATER
  row([
    'Nets, traps, and drying racks, kept by the households that fish the water.',
    'Nets, traps, and racks for drying. Whoever fishes the water here keeps them.',
    'The nets, the traps, the drying racks, worked by the fishing households whenever fish can be had.',
  ], { needs: ['navigable'] }, 'Nets, traps, and drying racks, kept by households whose trade is fishing.'),
  row([
    'A rough landing with racks for drying and salting fish. Whenever fish can be had, the primary protein source near water.',
    'A crude landing hung with racks for drying and salting the catch. People here eat more fish than meat, whenever fish can be had.',
    "A rough jetty and its salting-and-drying racks, where the hamlet's catch is landed and cured whenever fish can be had.",
  ], { needs: ['navigable'] }, 'Racks for drying and salting fish, whenever fish can be had.'),
  row([
    "An open-air stall or small covered market where the day's catch is sold. Anything unsold by evening goes cheap.",
    "An open stall or small roofed market for selling the day's catch. The price falls quickly, for fish keeps no better than a day.",
    "Where the day's catch is sold, from an open stall or a small covered market. The price drops as the day goes on.",
  ], { needs: ['navigable'] }, 'An open stall or small covered market for fish, dried or salted, whenever fish can be had.'),
  row([
    'Converts hides into leather using oak bark, whenever hides can be had. It smells foul and stands downstream. The leather goes into shoes, harness, and straps.',
    'Turns hides to leather with oak bark, whenever hides can be had, for shoes, harness, and straps. The stink of it keeps it downstream.',
    'Hides become leather here whenever hides can be had, cured with oak bark. It reeks, and so it sits downstream. People need the leather for shoes, harness, and straps.',
  ], { needs: ['river'] }, 'Turns hides to leather with oak bark, whenever hides can be had, for shoes, harness, and straps. It smells foul, and stands well apart from the houses.'),
  row([
    'Constructs and repairs ocean-going merchant vessels. Requires steady timber supply, iron fittings, and specialist shipwright labour. A major employer and a significant capital investment.',
    'Builds and mends ocean-going merchantmen. It employs a great many people, and needs timber, iron fittings, skilled shipwrights, and a lot of capital.',
    'Sea-going trade vessels are built and repaired here. It takes a constant supply of timber and iron fittings, many specialist hands, and much capital.',
  ], { needs: ['coast'] }, 'A yard of skilled shipwrights, who build and repair vessels. It needs timber, iron fittings, and a good deal of money.'),
  row([
    "City-scale shipyard building large merchant and war vessels, with several dry docks, a ropewalk, a sail loft, and ironworks of its own. Many of the city's people work here, and in a war the yard matters.",
    "A city-scale yard building large merchant ships and warships. It holds several dry docks, a ropewalk, a sail loft, and its own ironworks. It employs many, and matters to the state's defence.",
    'Here large merchant and war vessels are built at city scale, across several dry docks, with a ropewalk, a sail loft, and an ironworks besides. It employs a great many, and the state counts on it in war.',
  ], { needs: ['coast', 'tier: ≥ city'] }, [
    { text: 'Builds and repairs ocean-going merchant ships. It needs a steady supply of timber, iron fittings, and skilled shipwrights. It gives work to many, and costs a great deal to set up.', needs: ['coast'] },
    'A yard of skilled shipwrights, who build and repair vessels. It needs timber, iron fittings, and a good deal of money.',
  ]),
  row([
    'River or coastal dock. Essential for bulk water trade and river transport.',
    'A dock on river or coast, for bulk trade and river carriage.',
    'Coastal or riverside wharfage for the heavy trade that goes by water.',
    'Where the bulk trade is loaded and unloaded, and the cargoes are tallied in and out.',
    'Landings on the coast or the river, where cargo is handled in bulk.',
    'The place for trade in bulk, by sea or by river.',
  ], { needs: ['navigable'] }, 'Sheds and a broad yard, where heavy goods are loaded and unloaded.'),
  row([
    'Regulates harbour and river-port traffic, collects anchorage fees, assigns berths, and enforces port law.',
    'It orders waterborne traffic, gathers anchorage fees, assigns the berths, and enforces port law.',
    'Berths are given out here and anchorage fees taken. The same office keeps the traffic in order and enforces sea-law.',
  ], { needs: ['navigable'] }, 'The office keeps order where goods are unloaded, and collects the fees.'),
  row([
    'Operates a fleet of river barges on scheduled and commissioned runs. Carries bulk cargo, passengers, and military supply along the river network.',
    'Passengers, bulk cargo, and army supplies go by its fleet of river barges, on regular runs or on commission.',
    'River barges, some running to a schedule and some to order. They take bulk freight and passengers, and supply the army up and down the river.',
  ], { needs: ['river'] }, 'Carries heavy goods, passengers, and supplies for the army, some on fixed runs and some for hire.'),
  row([
    "A flat-bottomed ferry crossing the river. The ferryman's family holds the crossing rights, and every crossing pays the family its fare.",
    'A flat-bottomed ferry over the river, the crossing rights held in one family. Carts, beasts and walkers wait their turn on the bank.',
    'The river is crossed here by a flat-bottomed ferry, worked by the family that holds the right to it.',
    "A flat-bottomed ferry across the water. The ferryman's family holds the crossing rights, and every crossing pays the family its fare.",
    'A flat-bottomed ferry over the water, the crossing rights held in one family. Carts, beasts and walkers wait their turn at the landing.',
    'The water is crossed here by a flat-bottomed ferry, worked by the family that holds the right to it.',
  ], { needs: ['navigable'] }, 'A family of ferrymen lives here, and owns a flat-bottomed boat.'),
  row([
    'Builds and repairs flat-bottomed river craft: barges, punts, ferries, fishing boats. The builders know how to make a shallow, flexible hull with parts that can be replaced.',
    'Builds and mends flat-bottomed river craft: barges, punts, ferries, fishing boats. The work turns on river-boat knowledge: shallow draught, a hull that flexes, parts made to be replaced.',
    "River boats, all flat-bottomed, made and repaired here: barges, punts, ferries, and fishing craft. A shallow hull that flexes, with parts that can be swapped out, is a specialist's work.",
    'Builds and repairs flat-bottomed craft for shallow water: punts, ferries, fishing boats. The builders know how to make a shallow, flexible hull with parts that can be replaced.',
    'Builds and mends flat-bottomed boats for shallow water: punts, ferries, fishing craft. The work turns on a shallow draught, a hull that flexes, and parts made to be replaced.',
    "Shallow-water boats, all flat-bottomed, made and repaired here: punts, ferries, and fishing craft. A shallow hull that flexes, with parts that can be swapped out, is a specialist's work.",
  ], { needs: ['navigable'] }, 'Boatbuilders work here, and make and mend small flat-bottomed craft.'),
  row([
    'Sells road maps, regional surveys, and coastal charts. Takes commissions for estate surveys and dungeon sketching. Maintains a reference collection of older maps for consultation. Adventurers, merchants, and military scouts all use it.',
    'Sells road maps, regional surveys, and coastal charts, and takes commissions to survey estates or sketch dungeons. An older collection is kept for reference. Adventurers, merchants, and army scouts all stop here.',
    'Road maps, regional surveys, and coastal charts for sale; estate surveys and dungeon sketches to order; a reference shelf of older maps to consult. Merchants and scouts use it as much as adventurers do.',
  ], { needs: ['coast'] }, 'Sells road maps and regional surveys, and takes commissions to survey estates or sketch dungeons. Older maps are kept for reference. Adventurers, merchants, and army scouts all stop here.'),
  // THE ROAD: a place no road reaches
  row([
    'A room above a stable and a common meal for travellers passing through.',
    'A room over the stable and a shared meal for whoever the road brings through.',
    'Lodging above the stable and a common table for passing travellers. Without the road there would be no inn.',
  ], { excludes: ['route: isolated'] }, 'A room over the stable and a shared meal, for the few who come this way.'),
  row([
    'A single inn serving traders, pilgrims, and travellers passing through. Rooms, stabling, and a common meal.',
    "The village's one inn for the traders, pilgrims, and wayfarers who pass. Beds, a stable, and a shared table.",
    'A lone inn catering to whoever the road brings, merchants and pilgrims among them. There are rooms and stabling, and a common meal.',
  ], { needs: ['tier: ≤ village'], excludes: ['route: isolated'] }, [
    { text: 'An inn with rooms, stabling, and a common meal, for the traders and travellers who pass.', excludes: ['route: isolated'] },
    'An inn with rooms, stabling, and a common meal. Few travellers come this way.',
  ]),
  row([
    'A single inn serving the road, with rooms, stabling, and a common meal. Nobody has passed through since the siege began.',
    "The village's one inn for whoever passes. Beds, a stable, and a shared table, and nobody on the road to use them while the siege lasts.",
    'A lone inn catering in other times to whoever the road brings. There are rooms and stabling, and a common meal, but while the siege lasts the road brings nobody.',
  ], { needs: ['tier: ≤ village'] }, 'An inn with rooms, stabling, and a common meal. Nobody has passed through since the siege began.'),
  row([
    'A fortified overnight stop with stabling, a well, and basic provisions, for merchant caravans and long-distance travellers. There is room for animals and loaded wagons, though an inn is more comfortable.',
    'A fortified halt for the night, with stabling, a well, and plain provisions for merchant caravans and travellers going far. It is made for beasts and loaded wagons more than for comfort.',
    'An overnight stop behind walls for caravans and long-haul travellers, with stabling, a well, and basic supplies. There is room for the animals and the laden wagons, and not much comfort.',
  ], { excludes: ['route: isolated'] }, 'A fortified place to stop for the night, with stabling, a well, and plain provisions. There is room for animals and loaded wagons.'),
  row([
    'A yard where carters, teamsters, and pack-animal drivers can be hired for the road. Returning drivers share road conditions and bandit reports over a cup of ale. Transactional, not institutional.',
    'A yard where carters, teamsters, and pack-drivers take on road work. They have no guild. Drivers back from the road trade news of the way and of bandits over ale.',
    'Here one hires carters, teamsters, and pack-drivers for a journey. Those lately returned swap road conditions and bandit sightings over a cup.',
  ], { excludes: ['route: isolated'] }, 'A yard where carters, teamsters, and drivers of pack animals can be hired. They belong to no guild.'),
  row([
    'Lodging for travelling merchants.',
    'Beds for merchants on the road.',
    'Lodging for the travelling trade.',
  ], { excludes: ['route: isolated'] }, 'Several inns, for the few travellers who come this way.'),
  row([
    'Purpose-built for road travellers: stabling for relay horses, scheduled coach departures, meals served at fixed hours, and a passenger waiting room. Tired horses are changed for fresh ones.',
    'Relay stabling, coaches on a schedule, meals at set hours, and a room for waiting passengers. A tired team is left here and a fresh one taken on.',
    "A house made for travellers by coach: fresh horses stabled, departures timed, fixed mealtimes, and a passengers' waiting room.",
  ], { excludes: ['route: isolated'] }, 'A large inn with stabling for many horses, and meals served at set hours.'),
  row([
    'Coordinates regional caravan assembly, departure schedules, and route intelligence. Merchants register goods, hire guards, and arrange joint ventures here.',
    'The post puts caravans together and times their departure, and has word of the roads. Merchants register cargo here, take on guards, and pool ventures.',
    'Regional caravans are mustered here, and told when to leave and by what road. Traders enrol their goods and hire escorts, and some go shares in a venture.',
  ], { excludes: ['route: isolated'] }, 'An office where merchants register their goods, hire guards, and join in one another’s ventures.'),
  row([
    'A guild of professional carters, teamsters, and pack-animal drivers who move goods overland for hire. They know every road and toll and every seasonal closure, and their prices allow for it.',
    'A guild of carters, teamsters, and pack-drivers who haul goods overland for pay. They know every road and toll, and which roads the season shuts.',
    'Professional carters and teamsters, organized, moving cargo across country for hire. They know the routes and the levies, and which roads close in winter, and charge for it.',
  ], { excludes: ['route: isolated'] }, 'A guild of carters, teamsters, and drivers of pack animals, who move goods for hire.'),
  row([
    'A bridge with a toll house. The keeper collects passage fees and performs basic maintenance. It is small money, but steady.',
    'A bridge with a toll house upon it. The keeper takes the passage fees, which are small but regular, and sees to simple upkeep.',
    'A toll house guards this bridge. Its keeper gathers the crossing fees, never much but always something, and handles the basic repairs.',
  ], { excludes: ['route: isolated'] }, 'A bridge with a toll house. The keeper takes the passage fees, which are few, and sees to simple upkeep.'),
  row([
    'Permanent offices where caravan masters, merchants, and armed escorts transact. Bonded freight, route intelligence, armed convoy assembly, and commercial dispute resolution.',
    'Permanent offices where caravan masters, merchants, and armed escorts do business: bonded freight, armed convoys, news of the routes. Commercial disputes are heard here as well.',
  ], { excludes: ['route: isolated'] }, 'Offices where caravan masters, merchants, and armed escorts do business, and have their disputes settled.'),
  row([
    'A city-scale exchange with standing offices, where caravan masters meet merchants and armed escorts. They arrange bonded freight and armed convoys, trade word of the routes, and have their disputes settled.',
  ], { needs: ['tier: ≥ city'], excludes: ['route: isolated'] }, 'Offices where caravan masters, merchants, and armed escorts do business, and have their disputes settled.'),
  row([
    'A guild house for news: paid correspondents on several roads, an archive that cross-checks one road against another, and a standing rate for a written answer. Expensive to keep, and the only counter in the city where a claim is graded before it is sold.',
    'A guild house that deals in news. It keeps correspondents on several roads, checks one report against another in its archive, and sells an answer in writing at a fixed price. It is costly, but no other counter grades a claim before selling it.',
    'A chartered house of correspondents. Reports arrive from several roads and are checked against each other before anything is sold. The written answer carries a standing rate and a grade.',
  ], { excludes: ['route: isolated'] }, 'A guild house that deals in news. It checks one report against another in its archive, and sells an answer in writing at a fixed price.'),
  row([
    'A licensed house that pays for road news and keeps the register: who arrived, from where, and what they carried word of. Cheap to run and openly taxed, and found wherever the roads bring traffic.',
  ], { excludes: ['route: isolated'] }),
  row([
    'Bowyers and fletchers under one guild. Standard arrows by the sheaf, special broadheads, composite bows to commission. Restocks merchant caravans and outfits their guards.',
    'Several craftsmen banded into a guild. Standard arrows by the sheaf, speciality broadheads, and composite bows made to order. They restock the merchant caravans and arm their guards.',
    'A guild of bowyers and fletchers. It sells standard arrows by the sheaf and special broadheads, and makes composite bows on commission. The caravans resupply here and outfit their guards.',
  ], { excludes: ['route: isolated'] }, 'Bowyers and fletchers under one guild. They make standard arrows by the sheaf and special broadheads, and composite bows to order.'),
  // the watch and the garrison they supply may be gone (round 2, again-place.md class 1)
  row([
    'Guild bowyers and fletchers: standard arrows by the sheaf, speciality broadheads, composite bows to commission. Supplies the watch, the garrison, and the caravans.',
    'Guild bowyers and fletchers selling arrows by the sheaf, special broadheads, and composite bows to order, supplying the watch, the garrison, and the caravans.',
    "Arrows by the sheaf, speciality broadheads, and commissioned composite bows from the guild's bowyers and fletchers. The watch, the garrison, and the caravans buy here.",
  ], { needs: ['watch', 'garrison'], excludes: ['route: isolated'] }, 'Bowyers and fletchers under one guild. They make standard arrows by the sheaf and special broadheads, and composite bows to order.'),
  row([
    'Stone-built, and in the middle of everything. Tithing is not optional.',
  ], { needs: ['tier: ≤ village'] }, 'A house of worship built of stone.'),
  row([
    'Keeps the stables and breaks horses to saddle and harness. Any settlement on a road needs one.',
  ], { excludes: ['route: isolated'] }),
  row([
    'Levies duties on goods entering and leaving by the main roads. Run by royal or municipal officials.',
  ], { excludes: ['route: isolated'] }, 'Levies duties on goods entering and leaving by road. Run by royal or municipal officials.'),
  row([
    'Duties are taken here on goods passing along the main roads. Royal or municipal officers run it.',
  ], { excludes: ['route: isolated'] }, 'Duties are taken here on goods passing along the road. Royal or municipal officers run it.'),
  row([
    'Levies duties on goods entering and leaving by road. Run by royal or municipal officials.',
  ], { excludes: ['goods by water'] }, 'Levies duties on goods that come and go by water or by road. Run by royal or municipal officials.'),
  row([
    'Duties are taken here on goods passing along the road. Royal or municipal officers run it.',
  ], { excludes: ['goods by water'] }, 'Duties are taken here on goods that come and go by water or by road. Royal or municipal officers run it.'),
  // THE SIZE: wards, quarters and districts, and the words of one size
  row([
    'Milling here is a monopoly, water or wind powered. Whoever holds it is usually the wealthiest villager, and is resented for it.',
  ], { needs: ['tier: = village'] }),
  row([
    'Built of stone, at the centre of village life. The tithe is mandatory.',
    'Built in stone. Most of village life goes on in it or around it, and tithes are compulsory.',
  ], { needs: ['tier: = village'] }, 'A house of worship built of stone.'),
  row([
    "Town rule belongs to the guilds; it is the guildmasters who fill the council's chairs.",
  ], { needs: ['tier: = town'] }),
  row([
    'Permanent market activity in multiple locations.',
    'Standing markets in more than one quarter, open every day.',
  ], { needs: ['tier: ≥ town'] }, 'Markets held every day.'),
  row([
    'Multiple permanent market squares serve different districts.',
    'Several standing market squares, one to a district.',
    'Permanent markets in more than one square, each serving its own quarter.',
  ], { needs: ['tier: ≥ town'] }, 'Several market squares, open all year.'),
  row([
    'Five to ten permanent specialized market districts: grain, livestock, cloth, metals, exotica.',
    'Between five and ten standing market districts, each to its own trade: grain, livestock, cloth, metals, exotica.',
    'Grain, livestock, cloth, metals, and exotic wares each have a permanent market quarter. There are five to ten of them in all.',
  ], { needs: ['tier: ≥ town'] }, 'Several lasting markets, each with a trade of its own: grain, livestock, cloth, metals, or rare goods.'),
  row([
    'Multiple inn districts catering to merchants, travellers, and long-term visitors.',
    'Several inn districts, given over to merchants, travellers, and those who stay long.',
    'More than one quarter of inns, for merchants, travellers, and guests who stay on.',
  ], { needs: ['tier: ≥ town'], excludes: ['route: isolated'] }, [
    { text: 'Several inns, for merchants, travellers, and those who stay for months.', excludes: ['route: isolated'] },
    'Several inns, for the few travellers who come this way.',
  ]),
  row([
    'Concentrated stabling, horse trading, and farriery. Serves merchants, military, and travellers needing fresh mounts.',
    'Stabling, horse-dealing, and farriery, all in one quarter. Merchants, soldiers, and travellers look here for a fresh mount.',
    'A district of stables and horse dealers, with farriers among them. Anyone who needs a new mount can find one here.',
  ], { needs: ['tier: ≥ town'] }, 'Stables, horse dealers, and farriers, where anyone who needs a new mount can find one.'),
  row([
    'Fur processors, traders, and retailers concentrated in one area. High-value trade. Quality furs are luxury goods.',
    'Furriers and fur dealers gathered into one quarter. There is money in it, since good fur is a luxury.',
    'Those who dress, trade, and sell fur, all pressed into one district.',
  ], { needs: ['tier: ≥ town'] }, 'Furriers and fur dealers, side by side. Good fur is a luxury, and fetches a high price.'),
  row([
    'Apothecary shops crowded into one quarter, where competition forces each to specialize. One leans to chirurgery, another to herbal preparations, a third to imported medicines. Between them they carry herbalism kits, medicinal herbs, surgical supplies, and basic antidotes.',
  ], { needs: ['tier: ≥ town'] }),
  row([
    'Communal baths with heated water. Some people come to meet their friends, and some suspect the place of vice. Nowhere in the district is better for rumour and news.',
    "Heated communal baths. Some call them a meeting place and some a den of vice, and either way they are the district's best place for rumour and news.",
    'A public bathhouse with hot water. People talk of vice and go there all the same, and nowhere in the district hears more news.',
  ], { needs: ['tier: ≥ town'] }, 'Public baths with heated water. Some people come to meet their friends, and others suspect the place of vice. Nowhere here is better for rumour and news.'),
  row([
    'A permanent, licensed district for commerce in persons: auction halls, holding compounds, broker offices, and associated legal and financial infrastructure. Operates at a scale beyond a single market block.',
    'A standing, licensed quarter for the trade in persons: auction halls, holding compounds, broker offices, and the legal and lending offices around them. No single market block could hold it all.',
    'A permanent district, licensed for commerce in persons, with auction halls, holding compounds, broker offices, and the clerks and lenders to serve them. It takes up far more than one market block.',
  ], { needs: ['tier: ≥ town'] }, 'A permanent, licensed market for the trade in people, with holding compounds, brokers’ offices, and the clerks and lenders who serve them.'),
  row([
    'Consolidated financial quarter: international banking, letters of credit, currency speculation at scale.',
    'A whole quarter given to money. Its banks lend across borders, give credit by letter, and gamble on the price of foreign coin.',
    "The city's finance, gathered into one district. The houses here do business in many lands by letter of credit, and deal in large sums of foreign currency.",
  ], { needs: ['tier: ≥ town'] }, 'Great banks, which lend across borders, write letters of credit, and deal in foreign coin.'),
  row([
    'Farriers, toolsmiths, and general forges in every quarter.',
    'General forges, farriers, and toolsmiths in each quarter.',
    'Every quarter has its forges: farriers, toolsmiths, and general smiths.',
  ], { needs: ['tier: ≥ town'] }, 'Several smiths: farriers, toolsmiths, and general forges.'),
  row([
    'Bakehouses in every ward. Guild-regulated weights and prices.',
    'Every ward has its bakehouses, with weights and prices set by the guild.',
    "Bakehouses throughout the wards, the loaf's weight and price fixed by guild rule.",
  ], { needs: ['tier: ≥ town', 'guild'] }, [
    { text: 'Several bakers, whose weights and prices the guild sets.', needs: ['guild'] },
    'Several bakers, who sell their bread to the households here.',
  ]),
  row([
    'Several houses of worship within town.',
    'Several quarters, each with its house of worship.',
  ], { needs: ['tier: ≥ town'] }, 'Several houses of worship.'),
  row([
    'A house of worship to every quarter.',
  ], { needs: ['tier: ≥ town'] }, 'Several houses of worship.'),
  row([
    'Scores of parishes, from fifty to a hundred and more. The faith reaches every street of the city.',
    'Parishes by the score, anywhere from fifty to past a hundred, and no street is far from one.',
    'Every quarter keeps its own parish.',
  ], { needs: ['tier: ≥ city'] }, 'Several houses of worship.'),
  row([
    "Bishop's seat. Defines major city status.",
    "The bishop's seat, which few cities have.",
    'Seat of a bishop, in a city of the first rank.',
  ], { needs: ['tier: ≥ city'] }, 'The seat of a high priest.'),
  row([
    'Metropolitan cathedral. Seat of the highest regional religious authority. Pilgrimage destination.',
    "The metropolitan cathedral, seat of the region's highest prelate and a draw for pilgrims.",
    "The great church of the metropolis. The region's chief religious authority sits here, and the faithful travel to it.",
  ], { needs: ['tier: = metropolis'] }, [
    { text: 'The seat of the region’s highest priest. Pilgrims come to it.', excludes: ['crisis: under_siege'] },
    'The seat of the region’s highest priest.',
  ]),
  row([
    'Burial has left the walls entirely: grounds beyond every gate, each with its own road, its own gatekeepers, and a trade in plots that the revenue office watches. The local registers are copied into a central roll because no single ground can any longer say where its own dead are. Wards are assigned to grounds, so a family that moves across the city can find itself divided by the assignment.',
    'Burial has left the walls: grounds beyond every gate, each with its road and its gatekeepers, and a trade in plots the revenue office keeps an eye on.',
    'One central roll now holds what the local grounds can no longer track. Wards are assigned to grounds, so a family that moves across the city may find itself divided by the assignment.',
  ], { needs: ['tier: ≥ city', 'walls', 'gate'] }, 'Several burial grounds, with one roll of the dead between them.'),
  row([
    'Multiple hospitals and infirmaries across districts. Organized medical care at population scale.',
    "Hospitals and infirmaries across the districts, run as one to look after a whole city's sick.",
    'Hospitals and infirmaries throughout the quarters, enough for so large a population.',
  ], { needs: ['tier: ≥ town'] }, 'Several hospitals and infirmaries, run as one.'),
  row([
    'Multiple aqueducts, cisterns, and distributed fountains. City-wide water management at scale.',
    'Several aqueducts feed cisterns and fountains spread across the districts, enough for a city of this size.',
  ], { needs: ['tier: ≥ town'] }, 'Several aqueducts, with cisterns and fountains.'),
  row([
    'Seat of metropolitan or state government: palace, ministries, audience halls, administrative bureaux.',
    "A palace with its ministries, audience halls, and clerks' bureaux, from which the metropolis or the state is ruled.",
    'Where the metropolis or the state governs from: palace, ministries, halls of audience, and offices without number.',
  ], { needs: ['tier: ≥ city'] }, 'A palace, with ministries, audience halls, and offices.'),
  row([
    "An apparatus of officials, clerks, and ward officers carries out the city's business, whoever sits above it. It works, mostly out of habit.",
    "Officials, clerks, and ward officers do the city's daily business between them, whoever gives the orders.",
    "A standing body of officials, clerks, and ward officers runs the city's administration, and stays in place when its rulers change.",
  ], { needs: ['tier: ≥ town'] }, 'Officials and clerks do the town’s daily business between them, whoever gives the orders.'),
  row([
    'Garrison forces are spread over the quarters. No single barracks can secure a metropolis.',
    'Troops quartered in several places at once, a metropolis being far too large for one garrison.',
  ], { needs: ['tier: = metropolis'] }, 'Soldiers are quartered in several places at once.'),
  row([
    'Garrisons spread through the quarters; no single barracks could secure a city this size.',
  ], { needs: ['tier: ≥ town'] }, 'Soldiers are quartered in several places at once.'),
  row([
    'Concentrated gaming houses. Play kept honest by compelled truth.',
    'A whole quarter of gaming houses.',
  ], { needs: ['tier: ≥ town'] }, 'Several gaming houses, close together.'),
  row([
    'Quarter inhabited by arcane practitioners: towers, workshops, libraries, reagent merchants.',
    'A whole quarter of arcane practitioners, all towers, workshops, libraries, and reagent sellers.',
    'The magic-workers keep to one district. Its towers, workshops, libraries, and reagent merchants mark it out.',
  ], { needs: ['tier: ≥ town'] }, 'Mages live and work side by side here, among towers, workshops, libraries, and merchants of reagents.'),
  row([
    'Multiple scholars and researchers.',
  ], { needs: ['tier: ≥ town'] }),
  row([
    'Legal or tolerated prostitution quarter.',
    'A prostitution quarter, lawful or merely suffered.',
    'A quarter given to prostitution, whether licensed or just tolerated.',
  ], { needs: ['tier: ≥ town'] }, 'Brothels, which the law allows or only tolerates.'),
  row([
    'Large organized prostitution quarter.',
    'A large prostitution quarter, and an organized one.',
    'Prostitution on a large and organized scale, held to one quarter.',
  ], { needs: ['tier: ≥ town'] }, 'Organized prostitution, held to a few houses.'),
  row([
    'High-level spellcaster residence. Multiple towers possible.',
    'Home to a powerful spellcaster. A city may hold more than one.',
    'The seat of a high-level mage. Several may stand in a single city.',
  ], { needs: ['tier: ≥ city'] }, 'The home of a powerful spellcaster.'),
  row([
    'Ancient wyrm living in city.',
  ], { needs: ['tier: ≥ city'] }),
  // A SIZE NAMED BY ANOTHER WORD THAN "THE": a free hamlet, a bound village, the villager (the chair's second reading of 2026-12-25)
  row([
    "A free hamlet with no lord's representative. The elders govern shared affairs by consensus.",
    "A free hamlet, with no lord's man set over it; the elders, agreeing among themselves, settle what the community holds in common.",
  ], { needs: ['tier: = hamlet'] }, 'No lord has a man here. The elders settle shared affairs by agreement.'),
  row([
    'The oldest or most respected resident guides village decisions on the strength of standing alone; no office goes with it.',
    'The oldest or most respected villager has no office but steers the decisions, and the others go along.',
  ], { needs: ['tier: = village'] }, 'The oldest or most respected person here guides what is decided, and holds no office.'),
  row([
    "A lord's steward collects rents and enforces manor authority over a bound village.",
    "A steward in the lord's service, gathering the rents and pressing the manor's authority on a village that is bound to it.",
  ], { needs: ['tier: = village'] }, 'The steward collects the rents for the lord and holds people here to their duties.'),
  row([
    "People here have organized their own defence. They muster for raids and monster attacks, and are more reliable than a hamlet's levies.",
    'A community drawn up for its own defence. It turns out for raids and monster attacks, and holds together better than any hamlet levy.',
  ], { needs: ['tier: ≥ village'] }, [{ text: 'Local people, organized to defend the place. They muster against raiders and monsters.', excludes: ['crisis: occupied'] }]),
  row([
    'A shaft or excavation to extract iron ore, coal, or stone. A thorp could not pay for one, but a village near deposits can. The mine employs the poorest labourers.',
    'Ore, coal, or stone is won from a shaft or open cut here. The capital and organization are more than a thorp could carry, but a village near the seams can. Its poorest hands do the work.',
  ], { needs: ['tier: = village'] }, 'A shaft or working dug for iron ore, coal, or stone. The poorest do the digging.'),
  row([
    "A quarry of building stone, laid out in ordered workings. On good land a village quarry can supply half a region's construction needs.",
    "A building-stone quarry laid out in an ordered working. A village sitting on good quarry ground can furnish half a region's building, and the quarry master is well aware of the fact.",
    'A quarry for building stone, opened with method. On good ground a village can supply half a region.',
  ], { needs: ['tier: = village'] }, 'A quarry for building stone, its workings laid out in order.'),
  row([
    'Heated water for communal bathing. It is a gathering-house or a den of vice, depending on who is asked, and nowhere in town carries more rumour and news.',
  ], { needs: ['tier: = town'] }),
  row([
    'The official voice, reading proclamations, market prices, and news at set hours in the market square. Town or guild pays the wage.',
  ], { needs: ['tier: = town'] }, 'The official voice, reading out proclamations, prices, and news at set hours.'),
  // THE HOUSES (slips-place, again-place.md class 1): each line of a pool that supposes a house, and the plain line of a place without it
  row([
    'Full-scale tannery with several vats. Guild-trained workers make good leather here for shoes, armour, and saddlery.',
    'A full tannery of many vats, where guild-trained hands turn out fine leather for shoes, armour, and saddlery.',
    'A proper tannery with many vats and guild-trained hands, whose leather is good enough for footwear, armour, and saddlery.',
  ], { needs: ['guild'] }, 'A full tannery with several vats, which makes good leather for shoes, armour, and saddlery.'),
  row([
    'Bread production. Guild-regulated prices.',
    "The town's bread. Prices fixed by the guild.",
    'Bread baked for sale, with the guild setting the price.',
  ], { needs: ['guild'] }, 'Several bakers, who sell their bread to the households here.'),
  row([
    'Construction carpenters, joiners, and furniture makers, organized by guild.',
    'Guild-organized carpenters, joiners, and furniture makers for building and fitting out.',
    "Builders' carpenters, joiners, and furniture makers, each trade organized under its guild.",
  ], { needs: ['guild'] }, 'Carpenters, joiners, and furniture makers, for building and for fitting out.'),
  row([
    'Multiple alchemical workshops. Guild organization.',
    'Several alchemical workshops, run under a guild.',
    "A cluster of alchemists' workshops, organized into a guild.",
  ], { needs: ['guild'] }, 'Several alchemical workshops, close together.'),
  row([
    'Armourers, swordsmiths, jewellers. Separate guilds.',
    'Armourers, swordsmiths, and jewellers, each in its own guild.',
    'Swordsmiths, armourers, and jewellers, kept to separate guilds.',
  ], { needs: ['guild'] }, 'Armourers, swordsmiths, and jewellers, each in workshops of their own.'),
  row([
    'Official announcer who reads proclamations, market prices, and news at fixed times in the market square. Employed by the town or a guild.',
    'The official voice, reading proclamations, market prices, and news at set hours in the market square. Town or guild pays the wage.',
    'At fixed times the proclamations, the prices, and the news are called out in the market square. The town pays for it, or else a guild.',
    'Official announcer who reads proclamations, market prices, and news at fixed times in the market squares. Employed by the city or a guild.',
    'The official announcer, reading proclamations, market prices, and news in the market squares at set hours, paid by the city or a guild.',
    'Employed by the city or a guild to call proclamations, prices, and news in the market squares at fixed times.',
  ], { needs: ['market'] }, 'The official announcer, who reads out proclamations and news at fixed times.'),
  row([
    'Dense multi-storey blocks, tenement courts, and suburbs spilling past the walls.',
    'Tall, crowded blocks and tenement courts, with suburbs spreading beyond the walls.',
    'Multi-storey blocks packed around tenement courts, and suburbs that have outgrown the walls.',
  ], { needs: ['walls'] }, 'Tall, crowded blocks and tenement courts.'),
  row([
    'A loft of message birds kept by people who file no returns. Word arrives unsigned and ahead of the watch. Only a standing criminal organization can protect a loft like this.',
    'Message birds kept above a city yard by people who declare nothing. The word arrives unsigned and moves faster than the watch.',
  ], { needs: ['watch'] }, 'A loft of message birds, kept by people who declare nothing. The word arrives unsigned.'),
  row([
    'Bards, jugglers, and acrobats, come for the festivals.',
    'The festivals bring bards, jugglers, and acrobats through.',
  ], { needs: ['market'] }, 'Bards, jugglers, and acrobats who pass through.'),
  // a claim true of a hundred people (again-place.md class 3): one mill, one priest and one plot of a village
  row([
    'Performs sacraments, collects tithes. Often only literate person.',
    'Administers the sacraments and gathers the tithe. Frequently the sole person here who can read.',
    'Says the sacraments, takes the tithe. Usually the one literate soul in the village.',
  ], { needs: ['tier: ≤ village'] }, 'Says the sacraments and takes the tithe.'),
  row([
    'Can read and write. Copies letters, draws up simple contracts, reads documents for the illiterate. Often the priest\'s assistant or a monastery-educated lay person.',
    'One of the few here who can read and write: letters copied, plain contracts set down, documents read out for those who cannot. Usually schooled at a monastery, or by whoever here could teach.',
  ], { needs: ['tier: ≤ village'] }, 'Copies letters, draws up simple contracts, and reads documents for people who cannot.'),
  row([
    'Water or windmill with monopoly milling rights. The miller is often the wealthiest and most resented figure in the village.',
    'Water or wind drives the grindstones, and with them goes the sole right to grind. Whoever keeps them tends to be the richest in the village, and is seldom liked.',
    'Milling here is a monopoly, water or wind powered. Whoever holds it is usually the wealthiest villager, and is resented for it.',
  ], { needs: ['tier: ≤ village'], excludes: ['several mills'] }, 'Grinds the grain of the people here, for a share of it.'),
  // THE HOUSES: the first line of a pool that says what its others declare 
  row([
    "A rough hall operating under a regional adventurers' charter. Posts bounties, shelters monster hunters, and coordinates local defence where no garrison stands. Dangerous frontiers have a good many of these halls.",
  ], { excludes: ['garrison'] }),
  row([
    'Saws planks and beams for builders, by water power or with oxen, and keeps a permanent crew. A town near timber can supply an entire region this way.',
  ], { needs: ['timber at hand'] }),
  // THE OCCUPIERS (round 2 of 2026-12-25, force.md class 4): while they hold the place, no card says that its own people hold its works, keep its order or muster at will
  row([
    'Able-bodied residents drill and muster against local threats. Part-time service.',
    'Fit residents train and turn out when trouble comes near. Service is part-time.',
    'The able-bodied drill together and assemble against local danger. Nobody does it full-time.',
    "People here have organized their own defence. They muster for raids and monster attacks, and are more reliable than a hamlet's levies.",
    'A community drawn up for its own defence. It turns out for raids and monster attacks, and holds together better than any hamlet levy.',
    'Local people, organized to defend the place. They muster against raiders and monsters.',
  ], { excludes: ['crisis: occupied'] }, 'Local people who drill together. They muster only when the occupiers allow it.'),
  row([
    'One able-bodied adult from each household musters with hunting bows, spears, and farm tools when danger reaches the fields.',
    'When danger reaches the fields, each household sends one able-bodied adult with a hunting bow, spear, or whatever farm tool can serve as a weapon.',
    "One fit adult musters from every household when the alarm is raised. Their arms are hunting bows, spears, and sharpened tools; no one has a soldier's kit.",
  ], { excludes: ['crisis: occupied'] }, 'One able-bodied adult from each household, with a hunting bow, a spear, or a farm tool. They muster only when the occupiers allow it.'),
  row([
    'Householders who take turns walking the lanes after dark, keep a lantern at the crossroads, and raise the alarm. Unpaid; the rota is their own.',
    'Each household takes its turn walking the lanes after dark, a lantern kept burning at the crossroads and the alarm raised at the first sign of trouble. Nobody is paid, and the households hold the rota.',
    'A rota of unpaid householders who walk the lanes by night, keep a lantern lit at the crossroads, and raise the alarm.',
  ], { excludes: ['crisis: occupied'] }, 'Unpaid householders who take turns walking the lanes after dark, on the rounds the occupiers allow.'),
  row([
    'Part-time guards who walk the night and keep the peace.',
  ], { excludes: ['crisis: occupied'] }, 'Part-time guards who walk the rounds the occupiers allow.'),
  row([
    'Keeps the law full-time. About one officer for every hundred people.',
    'A standing force of the law, roughly one in a hundred residents.',
    'Full-time keepers of order, about one for every hundred people in the city.',
  ], { excludes: ['crisis: occupied'] }, 'About one officer for every hundred people, on the rounds the occupiers allow.'),
  row([
    'A professional force, under arms full-time.',
    'A professional force, kept under arms for pay.',
    'A standing force, paid to bear arms.',
  ], { excludes: ['crisis: occupied'] }, 'A professional force, now under the command of the occupiers.'),
  row([
    'Inner fortress. Last refuge in siege.',
    'The inner fortress, and the last refuge when a siege closes in.',
    "An innermost stronghold, the city's final hold under siege.",
  ], { excludes: ['crisis: occupied'] }, 'The inner fortress. The occupiers hold it now.'),
  row([
    "A rough hall operating under a regional adventurers' charter. Posts bounties, shelters monster hunters, and coordinates local defence where no garrison stands. Dangerous frontiers have a good many of these halls.",
    "A plain hall held under a regional adventurers' charter, as halls along dangerous frontiers often are. It posts bounties, houses monster hunters, and takes up the local defence no garrison is here to keep.",
    "Chartered by the region's adventuring order and little more than a rough hall for it. Bounties go up on its board, monster hunters bed down inside, and with no garrison to call on it musters the defence. Such halls are common where the country is dangerous.",
  ], { excludes: ['crisis: occupied'] }, "A rough hall held under a regional adventurers' charter. It posts bounties and shelters monster hunters."),
]);
