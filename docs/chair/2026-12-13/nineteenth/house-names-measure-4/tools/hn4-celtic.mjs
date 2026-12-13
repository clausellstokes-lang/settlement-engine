/**
 * hn4-celtic.mjs (HOUSE NAMES MEASURE 4; a measure, it changes nothing under src or tests). THE CELTIC-INSPIRED CELLS of
 * the second pass, read by `hn4-proposals.mjs` (see its header for the verdicts and the cell's shape).
 *
 * THE WORLD READ: the early medieval Gaelic and British world of kin and king, before towns (about 500 to 1100), with
 * the druid and the poet kept, as the profile has it: "Kin districts and open assemblies, with pasture and earthworks
 * around them"; round or oval compounds among later rectangular halls; an assembly green, a defended height, a sacred
 * enclosure; kin groups, oath relationships, learned mediators and an assembly; hospitality; pastoral wealth, seasonal
 * fairs, metalwork, gift exchange, tribute and fosterage; sacred enclosures, wells, groves and learned keepers; ditches
 * and banks; war bands and kin levies about a retinue. Its office ladder (`cultureOfficeTitles.js`): Pencenedl and
 * Chieftain for the head, Maer for the lord's officer, Vergobret for the council's first, Penteulu for the war captain,
 * Chieftain, King and High King for the sovereign; its overlay: the headman Chieftain, the priests Druid. The druid's
 * words are held for this culture alone (N-19 point 6 (a)), and its church's rungs are the Sacred enclosure (N-12).
 */

const N = (to, why) => ['NEW', to, why];
const R = (to, why) => ['RULED', to, why];
const W = (why) => ['NOWORD', null, why];
const X = (why) => ['NOCOUNTER', null, why];
const G = (why) => ['GAME', null, why];
const each = (names, cell) => Object.fromEntries(names.map((n) => [n, cell]));

const F11 = '(N-20 point 11 (f): one of the four names that hold a later age\'s phrase in every culture)';
const GUILD = X('the craft was there, the guild was not: no guilds in that age');
const SACRED = 'RULED (N-12 point 4): the profile\'s own "sacred enclosure". Judged right';
const MAER = W('maer: the lord\'s officer over his lands, the register\'s word; "steward" and "overseer" say it');

const CELLS = {
  // THE ECONOMY SHELF
  'Shepherd collective': N('Summer pasture', '"collective" as a noun is a word of the twentieth century; that world drove its herds to the summer pastures (the booley, the hafod)'),
  'Communal root cellar': W('souterrain: the stone-lined passage under the ringfort, a store and a refuge; "root cellar" says it'),
  "Furrier's district": X('no such quarter: hides and skins were pastoral wealth, traded at the fairs'),
  'Mine': X('no shaft mines in that age: iron came from the bogs'),
  'Weekly market': X('no chartered weekly market in that age: trade came at the seasonal fairs'),
  ...each(['Daily markets', 'District markets (5-10)'], X('no standing markets in that age: buying and selling went on at the seasonal fairs (the profile)')),
  'Market square': R(null, 'RULED as today (N-12 point 4). Judged arguable: that world traded at the fair on the assembly green, and "square" is the later town\'s'),
  'Multiple market squares': R(null, 'RULED as today (N-12 point 4), as the rung below'),
  'International trade center': N("Strangers' market", 'the great fairs kept a market of foreign merchants (the Óenach Carmain\'s market of the foreigners) ' + F11),
  ...each(['Merchant guilds (3-8)', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)'], X('no merchant guilds in that age')),
  ...each(['Money changers', 'Banking houses', 'Banking district'], X('value was counted in cattle and in bondmaids (cumal), with silver by weight: no money changer and no bank')),
  'Pawnbroker': X('pledges were law (gell), but no pawnbroking trade'),
  'Wayside inn': N('Wayside hostel', 'that world\'s house of hospitality on the road was the hostel (bruiden), kept by the hosteller, who by law fed all comers; the profile\'s "hospitality"'),
  "Travelers' inn": N('Hostel', 'as the rung below'),
  'Inn (multiple)': N('Hostels', 'as the rung below'),
  'Inns and taverns (district)': X('no district of inns in that age'),
  'Alehouse': R(null, 'RULED as today (N-12 point 4): ale was this world\'s drink. Judged right'),
  'Ale house': R(null, 'RULED as today (N-12 point 4). Judged right'),
  'Taverns (5-20)': X('no taverns in that age: drink was the hall\'s and the hostel\'s'),
  'Coaching inn': X('no coach and no relay inn in that age'),
  'Caravanserai': X('the desert world\'s house; its lines speak of camels and the desert'),
  ...each(['Waystation', "Caravaneer's post", "Caravan masters' exchange"], X('no way stations and no caravans in that world')),
  ...each(["Carriers' hiring hall", "Carriers' guild"], X('no carriers\' trade in that age')),
  'Post relay station': X('no post in that age'),
  'Barge and river transport company': X('no barge trade in that age'),
  'Docks/port facilities': N('Docks and wharves', 'no port in that age before the Norse towns; the plain word, free of "port facilities", a later phrase (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  ...each(["Harbour master's office", 'Toll bridge', 'Customs house'], X('no such office in that age')),
  ...each(['Town granary', 'City granaries', 'State granary complex'], X('grain was kept by each household and paid as tribute: no common granary')),
  ...each(['Merchant warehouses', 'Warehouse district'], X('no warehouses in that age')),
  'Public bathhouse': X('no public bath in that age'),
  'Slave market district': X('no standing district of the trade in persons in that age: bondmen changed hands at the fairs'),
  ...each(['Auction house', 'Assay office', 'Mint', 'Mint (official)'], X('no coin in that age before the Norse towns struck it: no mint, assay or auction')),
  'Listening post': G('the game\'s own house of road news; no word of that world reads plainly better'),
  "Chroniclers' exchange": G('the game\'s own guild of news'),
  // THE CRAFTS SHELF
  'Jeweller': N('Goldsmith', 'that world\'s workers in precious metal (the cerd) made its brooches and gold collars; "jeweller" is a later trade\'s word'),
  'Luxury goods quarter': X('no such quarter: precious goods came as gifts and tribute'),
  ...each(['Apothecary', 'Apothecary (established)', 'Apothecary district'], X('healing was the physician\'s (liaig) and the household\'s: no apothecary\'s shop')),
  'Bowyers & fletchers (guild)': GUILD,
  ...each(['Sawmill', 'Sawmill (commercial)'], X('planks were split and hewn: no sawmill in that age')),
  'Vintner': N('Wine merchant', 'no grape grew there; wine came by sea from Gaul and was bought from the merchants'),
  'Brickmaker': X('no brick in that age and land'),
  "Cobbler's guild": GUILD,
  "Tailor's guild": GUILD,
  ...each(['Glassblower', 'Glassmakers'], X('glass came by trade, worked only into beads and enamel: no glassworks')),
  'Village scribe': X('writing was ogham cut on stone and wood, and the learned kept their law in memory: the house\'s letters, contracts and documents had no counterpart; "ogham carver" weighed'),
  'Printing house': X('no printing in that age'),
  ...each(["Cartographer's workshop", "Cartographer's guild"], X('no maps: the land was kept in lore')),
  ...each(['Craft guilds (5-15)', 'Craft guilds (30-80)', 'Craft guilds (100-150+)'], X('no craft guilds in that age')),
  ...each(['Alchemist shop', 'Alchemist quarter'], X('no alchemy in that world; the shop\'s potions are the game\'s')),
  // THE RELIGIOUS SHELF
  'Wayside shrine': N('Holy well', 'the profile\'s own "wells": a holy well was that world\'s place of prayer with no keeper'),
  'Access to parish church': R('Access to a sacred enclosure', SACRED),
  'Parish church': R('Sacred enclosure', SACRED),
  'Parish churches (2-5)': R('Sacred enclosures (2-5)', SACRED),
  'Parish churches (10-30)': R('Sacred enclosures (10-30)', SACRED),
  'Parish churches (50-100+)': R('Sacred enclosures (50-100+)', SACRED),
  'Graveyard': N('Burial mounds', 'the kindred raised mounds over its dead (ferta), which marked its land'),
  'Parish burial grounds': N('Kin burial grounds', 'each kindred kept its own burial ground, as the house\'s line has each congregation keep its own'),
  'Burial grounds and charnel house': R('Great burial grounds', 'RULED (N-12 point 4). Judged right: no charnel house in that world'),
  'Priest (resident)': W('druid: the overlay already prints Druid as the priest\'s honorific; "Priest" serves, and the bar keeps a faith\'s own title off a house where a plain word serves'),
  ...each(['Monastery or friary', 'Multiple monasteries', 'Major monasteries (5-10)'], X('the profile keeps no monks: a head monk does not read true in a world of druids and poets (the start file\'s (f)); its learned keepers\' houses are the Druid Circle, the Elder Grove Council and the Bardic college')),
  'Cathedral (10,000+ only)': R('Great sanctuary', 'RULED (N-12 point 4): the profile\'s "formal sanctuaries". Judged right'),
  'Great cathedral': R('Grand sanctuary', 'RULED (N-12 point 4). Judged right'),
  ...each(['Small hospital', 'Major hospital', 'Hospital network'], X('the law bound the kin to keep its sick (sick-maintenance): no hospital')),
  'Almshouse': X('the kindred kept its own poor: no almshouse'),
  'Foundling home': X('children were raised by fosterage in another household, by law (the profile\'s "fosterage"): no foundling home'),
  'Druid Circle': R(null, 'RULED as today: the druid is this world\'s own (N-12 point 4). Judged right'),
  // THE GOVERNMENT SHELF
  "Lord's reeve": MAER,
  "Lord's steward": MAER,
  "Lord's appointee": MAER,
  'Noble governor': W('the over-king\'s client king (rí) ruled for him; "governor" says it'),
  'Village headman': N('Head of kindred', 'the register\'s word for the head of a hamlet is Pencenedl, the head of the kindred, and the profile\'s authority is the kin group\'s'),
  'Village reeve': X('no elected reeve in a world of kindreds'),
  'Town council': W('óenach: the assembly of the free men of the district; "council" says as much'),
  'City administration': X('no administrative apparatus in that age'),
  'Mayor and council': N('Council of the kindreds', 'the profile\'s authority is the kin groups\' with the assembly; the register\'s council word, Vergobret, is the Gauls\' and would need a gloss, and "Chieftain" already names two offices here (CULTURES MEASURE 5, at `7481d8f2f`)'),
  'Guild governance': X('no guild rule in that age'),
  'Guild consortium': N('Council of guilds', 'no counterpart in that age; the plain word, free of "consortium", a later business word (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Merchant oligarchy': X('no merchant rule in that age'),
  'City-state government': N('Free city council', 'no counterpart in that age; the plain word, free of "city-state", a coinage of the 1890s (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Democratic assembly': N('Open assembly', 'the profile\'s own words ("open assemblies"): the assembly of the district\'s free men; "democratic" is the Greek world\'s word'),
  'Royal seat': ['SAME', null, 'that world\'s own name for it is the plain word: the royal seat, as at Tara and Cashel'],
  'Town crier': X('proclamations were made at the assembly: no crier'),
  // THE INFRASTRUCTURE SHELF
  'Dwellings (1-8)': N('Roundhouses (1-8)', 'the profile\'s round compounds: that world lived in round houses of wattle and timber'),
  'Dwellings (5-25)': N('Roundhouses (5-25)', 'as the rung below'),
  'Dwellings (15-100)': N('Roundhouses (15-100)', 'as the rung below'),
  'Aqueduct or water system': X('no water works in that age'),
  'Advanced water infrastructure': N('Town wells', 'that world drew its water from wells, the profile\'s own ' + F11),
  'Town hall': N('Assembly green', 'the profile\'s own words: the settlement grew around an assembly green'),
  'City hall': N('Assembly hall', 'a larger place\'s meeting hall, among the profile\'s "rectangular halls"'),
  'Palace/government complex': N('Great hall', 'the king\'s great hall was the seat of rule (the profile\'s halls) ' + F11),
  ...each(['Courthouse', 'Multiple courthouses', 'Multiple court buildings'], W('brehon: the judge of the old law, who sat in the open at the assembly; "court" says it')),
  ...each(['Small prison/stocks', 'Large prison', 'Massive prison'], X('no prisons: wrongs were paid by honour-price and secured by hostages')),
  'Workhouse': R(null, 'RULED: the six keep "Workhouse" (N-12 point 4 (d)). Judged right in its effect (no house of the kind, and the name would stay), wrong in its reason here: the kindred kept its poor'),
  'Sewage system': X('no sewers in that age'),
  'Great library': X('the learned kept their law and lore in memory: no library'),
  // THE DEFENSE SHELF
  'Town walls': N('Earthen ramparts', 'the profile\'s own "ditches and banks": that world ringed its places with banks and ditches, not stone walls'),
  'City walls and gates': N('Ramparts and gates', 'as the rung below'),
  'Massive walls and fortifications': N('Great ramparts', 'as the rung below'),
  'Professional city watch': X('no standing watch in that age'),
  'Barracks': N("Warriors' hall", 'the retinue of experienced fighters lodged in its lord\'s hall (the profile)'),
  'Garrison': N('Warband', 'the profile\'s own "war bands"'),
  'Multiple garrisons': N('Warbands', 'as the rung below'),
  'Citadel': N('Hillfort', 'the profile\'s "defended height": the inner fortress was the fort on the height (dún); the citadel is the sixteenth century\'s'),
  'Free company hall': N('Mercenary hall', '"free company" is a fourteenth-century European word; the five\'s ruled word'),
  // THE CRIMINAL SHELF
  'Rookery': R(null, 'RULED: the six keep "Rookery" (N-12 point 4 (d)). Judged right: no counterpart, and the plain word reads'),
  ...each(["Thieves' guild chapter", "Thieves' guild (powerful)", "Assassins' guild", 'Underground city', 'Underground network', 'Whisper market', 'Black market', 'Black market bazaar', 'Contract killer', 'Kidnapping ring', 'Human trafficking network', 'Front businesses'], G('the game\'s own; no word of that world reads plainly better')),
  // THE ENTERTAINMENT SHELF
  ...each(['Theaters', 'Multiple theaters'], X('no playhouse in that age')),
  'Opera house': N("Harpers' hall", 'opera is Italy\'s, of 1600; the high art under the king\'s patronage was the harper\'s and the poet\'s'),
  'Bardic college': R(null, 'RULED as today: the bard is this world\'s own (N-12 point 4). Judged right'),
  ...each(['Gambling halls', 'Gambling district'], X('board games and dice were played in the hall: no gaming houses')),
  'Brothel': X('no brothel is known in that age'),
  'Brothel (red light district)': N('Brothels', 'no counterpart is known in that age; the plain word, free of the 1890s phrase the four of N-20 point 11 (f) share'),
  'Red light district': N('Brothel quarter', 'no counterpart is known in that age; the plain word ' + F11),
  'Gladiatorial school': R('School of arms', 'RULED (N-12 point 4). Judged right'),
  'Colosseum/arena': R('Great arena', 'RULED (N-12 point 4). Judged right: the races and games of the great fairs'),
};

const OWN = {
  'Subsistence farming': 'the kin\'s farm', 'Farmland': 'the infield and the outfield', 'Common grazing land': 'the commonage',
  'Fishing community': 'the profile\'s fish', "Fisher's landing": 'the strand', 'Fishmonger': 'the fish trade', 'Fish market': 'the fish trade',
  'Shepherd': 'the flock', 'Dairy farmer': 'the profile\'s dairy', 'Beekeeper': 'the bees, whose law had its own judgments (Bechbretha)',
  'Wildfowler': 'fowling', "Woodcutter's camp": 'the woods', 'Charcoal burner': 'charcoal for the smith', 'Peat cutter': 'turf, móin',
  'Mine (open cast)': 'the bog-iron diggings', 'Stone quarry': 'the stone of the cashels', 'Salt works': 'salt from the sea', "Hunter's lodge": 'the hunt',
  'Periodic market': 'the seasonal fair', 'Annual fair': 'the fair at the assembly, óenach', 'Major annual fairs': 'the great fairs, as at Tailtiu',
  'Pack animal trader': 'the horse trade', 'Stable yard': 'the horse', 'Stable master': 'the horse', 'Stable district': 'the horse',
  'Beast trainers': 'the hounds and horses', 'River ferry': 'the ford and the ferry', 'River boatyard': 'the boat of hides, currach',
  'Shipyard': 'the boat-builders', 'Slave market': 'the bondman and the bondmaid, the cumal', 'Maltster': 'malt for the ale',
  'Resident smith (part-time)': 'the smith, gobae', 'Blacksmith': 'gobae', 'Blacksmiths (3-10)': 'gobae', 'Specialized metalworkers': 'the profile\'s metalwork',
  'Carpenter (part-time)': 'the wright, saer', 'Carpenter': 'saer', 'Carpenters (5-15)': 'saer', 'Thatcher': 'the thatch', 'Cooper': 'the cooper',
  'Bowyer & fletcher': 'the bow', 'Brewer': 'ale, cuirm', 'Brewery': 'ale brewed for the feasts', 'Tannery': 'the tanner', 'Tanners': 'the tanner',
  'Tanner (established)': 'the tanner', 'Fuller': 'the fuller', 'Dyer': 'the dyer of the cloaks', 'Weavers/Textile workers': 'the weaver',
  'Potter': 'the potter', 'Cobbler': 'the shoemaker', 'Tailor': 'the tailor', 'Butchers (3-8)': 'the cattle of the profile', 'Smelter': 'the bloomery',
  'Chandler': 'tallow', 'Ropemaker': 'rope', 'Midwife': 'the midwife', 'Woodcarver': 'the profile\'s carved timber markers',
  'Burial ground': 'the kin\'s burial ground', 'Cemetery network': 'burial grounds beyond the settlement',
  'Elder Grove Council': 'the druids\' council, this world\'s own; the druid\'s words are held here', 'Informal elder consensus': 'the eldest\'s word',
  'Head-of-household consensus': 'the heads of the kin\'s households', 'Household elder': 'the householder', 'Village elder': 'the eldest',
  'Housing (75-650 households)': 'plain', 'Housing (500-4000 households)': 'plain', 'Housing (3500+ households)': 'plain', 'Water source': 'the well',
  'Multiple water sources': 'wells and springs', 'Palisade': 'the profile\'s banks', 'Palisade or earthworks': 'the profile\'s earth-banked enclosures',
  'Gates (if walled)': 'the rampart\'s gates', 'Household levy': 'the profile\'s kin levy', 'Citizen militia': 'the kin levy',
  'Town watch': 'the townsmen\'s watch', 'Village watch': 'the farmers\' watch', 'Mercenary quarter': 'the hired swords', "Veteran's lodge": 'plain',
  "Warden's Lodge": 'plain', 'Local fence': 'plain', 'Fence (word of mouth)': 'plain', 'Outlaw shelter': 'the outlaw and the reaver band, díberga',
  'Bandit affiliate': 'plain', 'Smuggling waypoint': 'plain', 'Smuggling operation': 'plain', 'Smuggling network': 'plain', 'Street gang': 'plain',
  'Multiple criminal factions': 'plain', 'Village musician': 'the harper and the singer', 'Traveling performers': 'the poets\' and the entertainers\' circuit',
  'Gambling den': 'the board game, fidchell, and dice', 'Fighting pits': 'plain', 'Charlatan fortune tellers': 'the seer\'s trade',
};

const FACES = {
  'the jeweller': ['the goldsmith', ['Goldsmith'], 'with its house, the Goldsmith'],
  'the vintner': ['the wine merchant', ['Wine Merchant'], 'with its house, the Wine merchant'],
  'the mayor': ['the first of the council', null, 'with its house, the Council of the kindreds; the honorific is the cultures\' lane\'s row (N-20 point 11 (g))'],
  'the headman': ['the head of the kindred', null, 'with its house, the Head of kindred; the overlay\'s "Chieftain" stays its honorific'],
  'the doge': ['the first citizen', ['First Citizen'], '"doge" is one city\'s word (Venice); the five\'s ruled word; its house has no counterpart and keeps its name'],
  'the impresario': ['the chief harper', ['Chief Harper'], "with its house, the Harpers' hall"],
  'the castellan': ['the keeper of the hillfort', ['Keeper of the Hillfort'], 'with its house, the Hillfort'],
  'the lanista': ['the master of arms', ['Master of Arms'], 'with its house, the School of arms (RULED)'],
  'the garrison commander': ['the warband leader', null, 'with its houses, the Warband and the Warbands; the honorific stays the overlay\'s'],
  'the consortium speaker': ['the speaker of the guilds', null, 'with its house, the Council of guilds'],
};

const NEVER = /(?!)/;
export const CELTIC_OLD = [
  ['Shepherd collective', /\bcollective\b/i, 'summer pasture'],
  ['International trade center', /\b(international|trade cent\w*)\b/i, 'foreign merchants\''],
  ['Wayside inn', /\binns?\b/i, 'hostel'],
  ["Travelers' inn", /\binns?\b/i, 'hostel'],
  ['Inn (multiple)', /\binns?\b/i, 'hostels'],
  ['Jeweller', /\bjewell?ers?\b/i, 'goldsmith'],
  ['Vintner', /\b(grapes?|vines?|vineyards?|must|press\w*)\b/i, 'imported wine; the wine of Gaul'],
  ['Wayside shrine', /\b(road\w*|wayside)\b/i, 'the spring; the well'],
  ['Graveyard', /\b(graveyard|consecrated|house of worship|resident priest)\b/i, 'the mounds; hallowed; the sacred enclosure; the druid'],
  ['Parish burial grounds', /\b(congregation|house of worship|sexton|parish)\b/i, 'the kindred; the sacred enclosure; the keeper of the graves'],
  ['Village headman', /\bheadman\b/i, 'head of kindred'],
  ['Mayor and council', /\b(mayor\w*|elected)\b/i, 'the first of the council; chosen'],
  ['Democratic assembly', /\b(democra\w*|voters?|ordinances?)\b/i, 'the free men; the laws'],
  ['Dwellings (1-8)', NEVER, 'none'], ['Dwellings (5-25)', NEVER, 'none'], ['Dwellings (15-100)', NEVER, 'none'],
  ['Advanced water infrastructure', /\b(aqueducts?|fountains?|infrastructure)\b/i, 'wells; troughs'],
  ['Town hall', /\b(administrative|bureau\w*|clerks?|town hall)\b/i, 'the assembly\'s place'],
  ['City hall', /\b(administrative|bureau\w*|clerks?|city hall|civic building)\b/i, 'the assembly\'s business; the assembly hall'],
  ['Palace/government complex', /\b(government complex|ministr\w+|bureau\w*|palace)\b/i, 'the great hall; the hall\'s men'],
  ['Town walls', /\b(stone|masonry|towers?)\b/i, 'banks and ditches; the rampart'],
  ['City walls and gates', /\b(stone|masonry|towers?)\b/i, 'banks and ditches; the rampart'],
  ['Massive walls and fortifications', /\b(stone|masonry|towers?|walls?)\b/i, 'banks and ditches; the ramparts'],
  ['Barracks', /\b(barracks|garrisons?)\b/i, 'the warriors\' hall; the warband'],
  ['Garrison', /\b(garrisons?|barracks)\b/i, 'the warband'],
  ['Multiple garrisons', /\b(garrisons?|barracks)\b/i, 'the warbands'],
  ['Citadel', /\b(citadel\w*|castle\w*)\b/i, 'hillfort'],
  ['Free company hall', /\bfree compan\w*/i, 'mercenary'],
  ['Opera house', /\bopera\w*/i, 'a new lay; harping'],
  ['Brothel (red light district)', /\bred[- ]light\b/i, 'brothels'],
  ['Red light district', /\bred[- ]light\b/i, 'brothel quarter'],
  ['Docks/port facilities', /\bfacilit\w*/i, 'wharves'],
  ['Guild consortium', /\bconsorti\w*/i, 'council of guilds'],
  ['City-state government', /\b(city-state|doge)\b/i, 'free city'],
].map((e) => [...e, 'celtic']);

export const CELTIC = {
  cells: CELLS, own: OWN, faces: FACES,
  sameWhy: (w) => `that world had it, and the plain word is its own (${w})`,
  gameWhy: 'the game\'s own house; no word of that world reads plainly better',
};
