/**
 * hn4-norse.mjs (HOUSE NAMES MEASURE 4; a measure, it changes nothing under src or tests). THE NORSE-INSPIRED CELLS of
 * the second pass, read by `hn4-proposals.mjs` (see its header for the verdicts and the cell's shape).
 *
 * THE WORLD READ: the Viking Age, about 800 to 1050, as CULTURES MEASURE 3 reads it (`e3495247151d`, its report's
 * "THE AGE"): "Great halls and the sea, open assemblies, and a year planned around the hard season" (the profile); long
 * halls and boat sheds by a landing; law speakers in assembly beneath a chieftain or royal representative; halls that
 * serve as trading places before specialized commercial institutions emerge; household rites, oath sites, burial memory
 * and formal sanctuaries; crews, ringworks, earth banks and beacons; a warrior following. Its office ladder
 * (`cultureOfficeTitles.js`): Jarl, Lawspeaker, Hersir, Stallari, King, High King; its overlay: the lord and the headman
 * Jarl, the priests Godi and Gydja.
 */

const N = (to, why) => ['NEW', to, why];
const R = (to, why) => ['RULED', to, why];
const W = (why) => ['NOWORD', null, why];
const X = (why) => ['NOCOUNTER', null, why];
const G = (why) => ['GAME', null, why];
const each = (names, cell) => Object.fromEntries(names.map((n) => [n, cell]));

const INN = X('no inn as a trade in that age: travellers lodged as guests in the farm\'s hall, by the law of hospitality');
const GUILD = X('the craft was there, the guild was not: no guilds in that age');
const TEMPLE = 'RULED (N-12 point 4): the temple (hof). Judged right, as CULTURES MEASURE 3 judged it';

const CELLS = {
  // THE ECONOMY SHELF
  'Shepherd collective': N('Summer pasture', '"collective" as a noun is a word of the twentieth century; that world drove its flocks to the shared summer pastures and their shielings (sel, sæter)'),
  'Mine': X('no shaft mines in that age: iron came from the bogs'),
  'Weekly market': X('no chartered weekly market in that age: trade came with the season\'s markets at the assemblies and the landings'),
  'Market square': R(null, 'RULED as today (N-12 point 4). Judged arguable: that world\'s market stood on the strand by the landing, and "square" is the later town\'s'),
  'Multiple market squares': R(null, 'RULED as today (N-12 point 4), as the rung below'),
  'International trade center': N('Trading hall', 'the profile\'s own words, "Halls serve as trading places" (N-20 point 11 (f): one of the four names that hold a later age\'s phrase in every culture)'),
  ...each(['Merchant guilds (3-8)', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)'], W('félag: the merchants\' sworn fellowship that shared a voyage\'s risk and gain; "guild" says as much')),
  ...each(['Money changers', 'Banking houses', 'Banking district'], X('silver was weighed, not changed: no money changer and no bank in that age')),
  'Pawnbroker': X('pledges were law (veð), but no pawnbroking trade'),
  ...each(['Wayside inn', "Travelers' inn", 'Inn (multiple)', 'Inns and taverns (district)', 'Taverns (5-20)'], INN),
  'Alehouse': R(null, 'RULED as today (N-12 point 4): ale was this world\'s drink. Judged right'),
  'Ale house': R(null, 'RULED as today (N-12 point 4). Judged right'),
  'Coaching inn': X('no coach and no relay inn in that age: travel went by ship and horse; whether the house stands there is the roster\'s question'),
  'Caravanserai': X('the desert world\'s house; its lines speak of camels and the desert'),
  'Waystation': X('no way stations in that age (the mountain shelter huts came in the twelfth century)'),
  ...each(["Caravaneer's post", "Caravan masters' exchange"], X('no caravans in that world')),
  ...each(["Carriers' hiring hall", "Carriers' guild"], X('goods went by ship and pack horse: no carriers\' trade')),
  'Post relay station': X('no post in that age'),
  'Docks/port facilities': N('Landing and boat sheds', 'the profile\'s own words ("boat sheds ... face a landing"): that world beached its ships at a landing and housed them in boat sheds (naust)'),
  "Harbour master's office": X('no harbour office in that age'),
  'Toll bridge': X('no toll bridges in that age'),
  'Customs house': X('the king took his toll at the trading place through his reeve; no customs house'),
  ...each(['Town granary', 'City granaries', 'State granary complex'], X('grain was kept in each farm\'s storehouse (búr): no common granary')),
  'Auction house': X('no auction house in that age'),
  'Assay office': X('each merchant tested silver himself, by scales and the knife\'s nick: no office'),
  'Listening post': G('the game\'s own house of road news; no word of that world reads plainly better'),
  "Chroniclers' exchange": G('the game\'s own guild of news'),
  // THE CRAFTS SHELF
  'Jeweller': N('Silversmith', 'that world\'s wealth was silver, worked into arm-rings and brooches by the silversmith; "jeweller" is a later trade\'s word'),
  'Luxury goods quarter': X('no such quarter: silks and spices came by the merchants at the market'),
  ...each(['Apothecary', 'Apothecary (established)', 'Apothecary district'], X('healing was the healer\'s (læknir) and the household\'s: no apothecary\'s shop')),
  'Bowyers & fletchers (guild)': GUILD,
  ...each(['Sawmill', 'Sawmill (commercial)'], X('planks were split and hewn: no sawmill in that age')),
  'Vintner': N('Wine merchant', 'no grape grew there; that world bought Rhenish wine through its trading towns (CULTURES MEASURE 3, M3-10; the chair\'s candidate for the Steppe-inspired, N-12 point 5 (d))'),
  'Brickmaker': X('no brick in that age and land'),
  "Cobbler's guild": GUILD,
  "Tailor's guild": GUILD,
  ...each(['Glassblower', 'Glassmakers'], X('glass came by trade (beads were made from it at the trading towns): no glassworks')),
  'Village scribe': N('Rune carver', 'that world wrote in runes, carved on wood and stone by the rune carver; letters and parchment came with the church'),
  'Printing house': X('no printing in that age'),
  ...each(["Cartographer's workshop", "Cartographer's guild"], X('no maps: the way was kept in memory and lore')),
  ...each(['Craft guilds (5-15)', 'Craft guilds (30-80)', 'Craft guilds (100-150+)'], X('no craft guilds in that age')),
  ...each(['Alchemist shop', 'Alchemist quarter'], X('no alchemy in that world; the shop\'s potions are the game\'s')),
  // THE RELIGIOUS SHELF
  'Wayside shrine': W('hörgr: a heap of stones raised as an altar; "Wayside shrine" says it plainly'),
  'Access to parish church': R('Access to a temple', TEMPLE),
  'Parish church': R('Temple', TEMPLE),
  'Parish churches (2-5)': R('Temples (2-5)', TEMPLE),
  'Parish churches (10-30)': R('Temples (10-30)', TEMPLE),
  'Parish churches (50-100+)': R('Temples (50-100+)', TEMPLE),
  'Graveyard': N('Burial mounds', 'that world raised mounds over its dead (haugr), the profile\'s "burial memory"; no burial mound prints today (CULTURES MEASURE 3)'),
  'Parish burial grounds': N('Grave fields', 'the town\'s dead lay in grave fields of mounds and stone settings beyond it (Birka, Lindholm Høje)'),
  'Burial grounds and charnel house': R('Great burial grounds', 'RULED (N-12 point 4). Judged right: no charnel house in that world'),
  'Priest (resident)': W('goði: the chieftain who kept the temple and its rites; the overlay already prints Godi as the priest\'s honorific'),
  ...each(['Monastery or friary', 'Multiple monasteries', 'Major monasteries (5-10)'], X('no monks in that world: a head monk does not read true there (the start file\'s (f)); in their place stood the goði\'s temple and the wandering seeress, already the priest\'s and the seer\'s')),
  'Cathedral (10,000+ only)': R(null, 'RULED as today ("Great temple", N-12 point 4). Judged right: the great temple, as at Uppsala'),
  'Great cathedral': R(null, 'RULED as today ("Grand temple"). Judged right'),
  ...each(['Small hospital', 'Major hospital', 'Hospital network'], X('the sick were tended in the household: no hospital')),
  'Almshouse': X('the poor were boarded among the farms in turn (the hreppr): no almshouse'),
  'Foundling home': X('no foundling home in that age'),
  'Druid Circle': R('Grove Circle', 'RULED (N-12 point 4): the druid is the Celtic world\'s. Judged right'),
  // THE GOVERNMENT SHELF
  "Lord's reeve": W('bryti: the steward of a great man\'s farm; "Lord\'s overseer" says it'),
  "Lord's steward": N("Jarl's steward", 'the lord here is the jarl, as the overlay prints him; his estates were kept by stewards (ármaðr); CULTURES MEASURE 3\'s word'),
  "Lord's appointee": N("Jarl's appointee", 'the lord here is the jarl; CULTURES MEASURE 3\'s word'),
  'Noble governor': N("King's jarl", 'the register\'s appointed ruler of a city is the Jarl: a king\'s jarl governed for him, as at Hlaðir'),
  'Village headman': W('hersir or stórbóndi: the local chieftain or the great farmer; "headman" says it'),
  'Village reeve': W('hreppr: the farmers\' commune that shared poor relief and losses; "Village overseer" says it'),
  'Town council': W('the town\'s own assembly (þing); "council" says as much'),
  'City administration': X('no administrative apparatus in that age'),
  'Mayor and council': N('Lawspeaker and assembly', 'the register\'s word for a council\'s first is Lawspeaker, and the profile\'s law speakers bargain in assembly; CULTURES MEASURE 3\'s word'),
  'Guild governance': X('no guild rule in that age'),
  'Guild consortium': N('Council of guilds', 'no counterpart in that age; the plain word, free of "consortium", a later business word (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Merchant oligarchy': X('no merchant rule in that age'),
  'City-state government': N('Free city council', 'no counterpart in that age; the plain word, free of "city-state", a coinage of the 1890s (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Democratic assembly': N("Freemen's assembly", 'the assembly (þing) where every free man spoke; "democratic" is the Greek world\'s word'),
  'Royal seat': N("King's hall", 'the king held court in his hall; CULTURES MEASURE 3\'s word'),
  'Town crier': X('proclamations were made at the assembly and summons went round by the message-stick: no crier'),
  // THE INFRASTRUCTURE SHELF
  'Dwellings (1-8)': N('Longhouses (1-8)', 'that world lived in longhouses, the profile\'s "long halls"'),
  'Dwellings (5-25)': N('Longhouses (5-25)', 'as the rung below'),
  'Dwellings (15-100)': N('Longhouses (15-100)', 'as the rung below'),
  'Aqueduct or water system': X('no water works in that age'),
  'Advanced water infrastructure': N('Town wells', 'a great town of that age drew its water from many timber-lined wells, as at Hedeby (N-20 point 11 (f): one of the four names that hold a later age\'s phrase in every culture)'),
  'Town hall': N('Assembly ground', 'the profile\'s own words: that world met in the open at its assembly ground'),
  'City hall': N('Assembly hall', 'a larger place\'s meeting hall; CULTURES MEASURE 3\'s word'),
  'Palace/government complex': N('Great hall', 'the profile\'s "Great halls": the great hall was the seat of rule, and no house prints it today (CULTURES MEASURE 3)'),
  ...each(['Courthouse', 'Multiple courthouses', 'Multiple court buildings'], W('dómr: the court sat in the open at the assembly; "court" says it')),
  ...each(['Small prison/stocks', 'Large prison', 'Massive prison'], X('no prisons: wrongs were paid by fines or outlawry')),
  'Workhouse': R(null, 'RULED: the six keep "Workhouse" (N-12 point 4 (d)). Judged right in its effect (no house of the kind stood there, and the name would stay), wrong in its reason here: the poor were boarded among the farms'),
  'Sewage system': X('no sewers in that age'),
  'Great library': X('no books in that age'),
  // THE DEFENSE SHELF
  'Town walls': N('Ringwork', 'the profile\'s own word: the towns of that age were ringed by earth banks and timber (Hedeby, the Trelleborg forts), not stone'),
  'City walls and gates': N('Ramparts and gates', 'as the rung below'),
  'Massive walls and fortifications': N('Great ramparts', 'as the rung below'),
  'Professional city watch': X('no standing watch in that age'),
  'Barracks': N("Warriors' hall", 'a warrior following lodged in its lord\'s hall (the profile)'),
  'Garrison': N('Warband', 'the profile\'s "warrior following", never printed today (CULTURES MEASURE 3): the lord\'s sworn warband (lið, hirð)'),
  'Multiple garrisons': N('Warbands', 'as the rung below'),
  'Citadel': N('Stronghold', 'the citadel is the sixteenth century\'s and the castle a later age\'s; that world\'s inner fortress was the fort (borg), its keeper "the keeper of the stronghold" (CULTURES MEASURE 3, M3-6)'),
  'Free company hall': N('Mercenary hall', '"free company" is a fourteenth-century European word; the five\'s ruled word'),
  // THE MAGIC SHELF
  'Traveling hedge wizard': N('Wandering seer', 'GAME, and that world has a plain word that reads better: its small magic was the seer\'s, who went from farm to farm (the völva); "hedge wizard" is an English idiom'),
  'Hedge wizard': N('Village seer', 'as the rung below'),
  // THE CRIMINAL SHELF
  'Rookery': R(null, 'RULED: the six keep "Rookery" (N-12 point 4 (d)). Judged right: no counterpart, and the plain word reads'),
  ...each(["Thieves' guild chapter", "Thieves' guild (powerful)", "Assassins' guild", 'Underground city', 'Underground network', 'Whisper market', 'Black market', 'Black market bazaar', 'Contract killer', 'Kidnapping ring', 'Human trafficking network', 'Front businesses'], G('the game\'s own; no word of that world reads plainly better')),
  // THE ENTERTAINMENT SHELF
  ...each(['Theaters', 'Multiple theaters'], X('no playhouse in that age')),
  'Opera house': N("Skalds' hall", 'opera is Italy\'s, of 1600; that world\'s high art under patronage was the skalds\' verse in the king\'s hall'),
  'Bardic college': R(null, 'RULED as today (N-12 point 4). JUDGED WRONG: the bard is the Celtic world\'s; that world\'s poets were the skalds, taught master to apprentice; "Skalds\' school" would read true'),
  ...each(['Gambling halls', 'Gambling district'], X('dice were thrown in the hall: no gaming houses')),
  'Brothel': X('no brothel is known in that age'),
  'Brothel (red light district)': N('Brothels', 'no counterpart is known in that age; the plain word, free of the 1890s phrase the four of N-20 point 11 (f) share'),
  'Red light district': N('Brothel quarter', 'no counterpart is known in that age; the plain word (N-20 point 11 (f): one of the four names that hold a later age\'s phrase in every culture)'),
  'Gladiatorial school': R('School of arms', 'RULED (N-12 point 4). Judged right'),
  'Colosseum/arena': R('Great arena', 'RULED (N-12 point 4). Judged right: the horse fights and wrestling of the assemblies'),
};

const OWN = {
  'Subsistence farming': 'bú, the farm', 'Farmland': 'the infield, tún', 'Common grazing land': 'the common, almenningr',
  'Communal root cellar': 'the storehouse, búr', 'Fishing community': 'the profile\'s fishing', "Fisher's landing": 'the fishers\' landing',
  'Fishmonger': 'the stockfish trade, skreið', 'Fish market': 'the fish trade', 'Shepherd': 'the flock, smali', 'Dairy farmer': 'the profile\'s dairy',
  'Beekeeper': 'honey for mead', 'Wildfowler': 'fowling on the bird cliffs', "Woodcutter's camp": 'the profile\'s timber yards',
  'Charcoal burner': 'charcoal for the iron', 'Peat cutter': 'torf', 'Mine (open cast)': 'the bog-iron diggings', 'Stone quarry': 'the soapstone quarries',
  'Salt works': 'salt boiled from the sea', "Hunter's lodge": 'the hunt, veiðr', "Furrier's district": 'the fur trade', 'Periodic market': 'the season\'s market',
  'Daily markets': 'the trading town\'s market', 'District markets (5-10)': 'the trading town\'s markets', 'Annual fair': 'the great market at the assembly, as the Disting',
  'Major annual fairs': 'the great markets', 'Pack animal trader': 'the horse trade', 'Stable yard': 'the horse, hestr', 'Stable master': 'the horse',
  'Stable district': 'the horse', 'Beast trainers': 'the falcons of the north', 'River ferry': 'ferja', 'River boatyard': 'the boat-builders',
  'Shipyard': 'the shipwrights of the longships', 'Barge and river transport company': 'the river boats of the eastern way',
  'Merchant warehouses': 'the storehouses at the landing', 'Warehouse district': 'the storehouses', 'Public bathhouse': 'the bath house, baðstofa',
  'Slave market': 'the thrall trade, as at Dublin and Hedeby', 'Slave market district': 'the thrall trade', 'Mint': 'the kings\' coin from about 995',
  'Mint (official)': 'the kings\' coin', 'Maltster': 'malt for the ale', 'Resident smith (part-time)': 'smiðr', 'Blacksmith': 'smiðr',
  'Blacksmiths (3-10)': 'smiðr', 'Specialized metalworkers': 'the sword- and brooch-makers', 'Carpenter (part-time)': 'the timber-wright',
  'Carpenter': 'the timber-wright', 'Carpenters (5-15)': 'the timber-wrights', 'Thatcher': 'turf and thatch', 'Cooper': 'casks for ale and fish',
  'Bowyer & fletcher': 'the bow, bogi', 'Brewer': 'ale, öl', 'Brewery': 'ale brewed for the feasts', 'Tannery': 'the tanner', 'Tanners': 'the tanner',
  'Tanner (established)': 'the tanner', 'Fuller': 'the fulling of vaðmál', 'Dyer': 'the dyer', 'Weavers/Textile workers': 'the woven cloth, vaðmál',
  'Potter': 'the potter beside the soapstone vessel', 'Cobbler': 'the shoemaker', 'Tailor': 'the tailor', 'Butchers (3-8)': 'the slaughter of the herds',
  'Smelter': 'the bloomery furnace', 'Chandler': 'tallow and lamp oil', 'Ropemaker': 'ropes of hide and bast', 'Midwife': 'the midwife',
  'Woodcarver': 'the carver of the profile\'s roof beams', 'Burial ground': 'the farm\'s grave plot', 'Cemetery network': 'grave fields beyond the town',
  'Elder Grove Council': 'the sacred grove, lundr; the druid\'s words are held for the Celtic-inspired alone', 'Informal elder consensus': 'the eldest\'s word',
  'Head-of-household consensus': 'the profile\'s household leaders', 'Household elder': 'the householder, bóndi', 'Village elder': 'the eldest',
  'Housing (75-650 households)': 'plain', 'Housing (500-4000 households)': 'plain', 'Housing (3500+ households)': 'plain', 'Water source': 'the well, brunnr',
  'Multiple water sources': 'wells', 'Palisade': 'the profile\'s earth banks', 'Palisade or earthworks': 'the profile\'s earth banks',
  'Gates (if walled)': 'the rampart\'s gates', 'Household levy': 'the levy, leiðangr', 'Citizen militia': 'the profile\'s readily mobilized crews',
  'Town watch': 'the townsmen\'s watch', 'Village watch': 'the farmers\' watch', 'Mercenary quarter': 'the Varangians', "Veteran's lodge": 'plain',
  "Warden's Lodge": 'plain', 'Local fence': 'plain', 'Fence (word of mouth)': 'plain', 'Outlaw shelter': 'the outlaw, útlagi', 'Bandit affiliate': 'plain',
  'Smuggling waypoint': 'plain', 'Smuggling operation': 'plain', 'Smuggling network': 'plain', 'Street gang': 'plain', 'Multiple criminal factions': 'plain',
  'Village musician': 'plain', 'Traveling performers': 'the travelling entertainers', 'Gambling den': 'dice in the hall',
  'Fighting pits': 'the horse fight and the holmgang', 'Charlatan fortune tellers': 'the spae-wife\'s trade',
};

const FACES = {
  'the jeweller': ['the silversmith', ['Silversmith'], 'with its house, the Silversmith'],
  'the vintner': ['the wine merchant', ['Wine Merchant'], 'with its house, the Wine merchant'],
  'the scribe': ['the rune carver', ['Rune Carver'], 'with its house, the Rune carver'],
  'the wharfinger': ['the landing master', ['Landing Master'], 'with its house, the Landing and boat sheds; "wharfinger" is a later word'],
  'the mayor': ['the lawspeaker', ['Lawspeaker'], 'with its house; the register\'s word'],
  "the lord's appointee": ["the jarl's appointee", null, "with its house, the Jarl's appointee"],
  'the doge': ['the first citizen', ['First Citizen'], '"doge" is one city\'s word (Venice); the five\'s ruled word; its house has no counterpart and keeps its name'],
  'the impresario': ['the chief skald', ['Chief Skald'], "with its house, the Skalds' hall"],
  'the castellan': ['the keeper of the stronghold', ['Keeper of the Stronghold'], 'with its house, the Stronghold (CULTURES MEASURE 3, M3-6)'],
  'the lanista': ['the master of arms', ['Master of Arms'], 'with its house, the School of arms (RULED)'],
  'the garrison commander': ['the warband leader', null, 'with its houses, the Warband and the Warbands; the honorific stays the overlay\'s'],
  'the hedge wizard': ['the seer', ['Seer'], 'with its houses, the Wandering seer and the Village seer'],
  'the consortium speaker': ['the speaker of the guilds', null, 'with its house, the Council of guilds'],
};

/** the old word a Norse renaming leaves, and its twin: [house, oldRe, twin, culture]. */
const NEVER = /(?!)/;
export const NORSE_OLD = [
  ['Shepherd collective', /\bcollective\b/i, 'summer pasture'],
  ['Docks/port facilities', /\b(docks?|wharf\w*|quays?)\b/i, 'the landing'],
  ['Jeweller', /\bjewell?ers?\b/i, 'silversmith'],
  ['Vintner', /\b(grapes?|vines?|vineyards?|must|press\w*)\b/i, 'imported wine; the wine of the south'],
  ['Village scribe', /\b(letters?|documents?|contracts?|parchment|ink|illiterate)\b/i, 'runes carved on wood and stone; those who cannot read runes'],
  ['Graveyard', /\b(graveyard|consecrated|house of worship|resident priest)\b/i, 'the mounds; hallowed; the temple; the goði'],
  ['Parish burial grounds', /\b(congregation|house of worship|sexton|parish)\b/i, 'the households; the temple; the keeper of the graves'],
  ["Lord's steward", NEVER, 'none: the jarl is the lord the lines name'],
  ["Lord's appointee", NEVER, 'none: "the lord\'s appointee" reads true of the jarl\'s'],
  ['Noble governor', /\b(ducal|fief)\b/i, 'the king\'s; the king\'s land'],
  ['Mayor and council', /\b(mayor\w*|council\w*|elected)\b/i, 'the lawspeaker; the assembly; chosen at the assembly'],
  ['Democratic assembly', /\b(democra\w*|voters?|ordinances?)\b/i, 'the free men; the laws'],
  ['Royal seat', /\b(crown\w*|palace)\b/i, 'the king; the king\'s hall'],
  ['Dwellings (1-8)', NEVER, 'none'], ['Dwellings (5-25)', NEVER, 'none'], ['Dwellings (15-100)', NEVER, 'none'],
  ['Town hall', /\b(administrative|bureau\w*|clerks?|town hall)\b/i, 'the assembly\'s business'],
  ['City hall', /\b(administrative|bureau\w*|clerks?|city hall|civic building)\b/i, 'the assembly\'s business; the assembly hall'],
  ['Palace/government complex', /\b(government complex|ministr\w+|bureau\w*|palace)\b/i, 'the great hall; the hall\'s men'],
  ['Town walls', /\b(stone|masonry|towers?)\b/i, 'earth and timber; the rampart'],
  ['City walls and gates', /\b(stone|masonry|towers?)\b/i, 'earth and timber; the rampart'],
  ['Massive walls and fortifications', /\b(stone|masonry|towers?|walls?)\b/i, 'earth and timber; the ramparts'],
  ['Barracks', /\b(barracks|garrisons?)\b/i, 'the warriors\' hall; the warband'],
  ['Garrison', /\b(garrisons?|barracks)\b/i, 'the warband'],
  ['Multiple garrisons', /\b(garrisons?|barracks)\b/i, 'the warbands'],
  ['Citadel', /\b(citadel\w*|castle\w*)\b/i, 'stronghold'],
  ['Free company hall', /\bfree compan\w*/i, 'mercenary'],
  ['Traveling hedge wizard', /\b(wizard\w*|hedge)\b/i, 'seer'],
  ['Hedge wizard', /\b(wizard\w*|hedge)\b/i, 'seer'],
  ['Opera house', /\bopera\w*/i, 'a new poem; verse'],
  ['International trade center', /\b(international|trade cent\w*)\b/i, 'foreign merchants\''],
  ['Advanced water infrastructure', /\b(aqueducts?|fountains?|infrastructure)\b/i, 'wells; troughs'],
  ['Brothel (red light district)', /\bred[- ]light\b/i, 'brothels'],
  ['Red light district', /\bred[- ]light\b/i, 'brothel quarter'],
  ['Guild consortium', /\bconsorti\w*/i, 'council of guilds'],
  ['City-state government', /\b(city-state|doge)\b/i, 'free city'],
].map((e) => [...e, 'norse']);

export const NORSE = {
  cells: CELLS, own: OWN, faces: FACES,
  sameWhy: (w) => `that world had it, and the plain word is its own (${w})`,
  gameWhy: 'the game\'s own house; no word of that world reads plainly better',
};
