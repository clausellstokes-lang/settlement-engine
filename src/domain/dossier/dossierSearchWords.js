/**
 * dossierSearchWords.js - THE TABLE OF COMMON WORDS for the dossier's own search (SEARCH 1; the owner's order of
 * 2026-12-19, "Search that also finds common words for a service it institutions or people or other objects, so
 * "forger" finds the scriveners, sorted by relevance"; the chair's AA-2 point 8 (i)).
 *
 * A row is a GROUP: its COMMON words, what a person at the table types, and its OWN words, what the town's pages print
 * for the things that answer, taken from the catalogue letter for letter (a house's name or a word of it, a service, a
 * title or a role, a good, a resource). A typed query that is a common word, whole, or one with an "s" added at its
 * end, also searches the group's own words; a query that is only part of a common word names no group, nor does a
 * common word with its last "s" taken off. So a row lists the singular a person types. Each own
 * word is searched through the search's one matcher over the same names and text (dossierSearch.js :: searchOwnWordsFor). So a common word finds nothing that its own words, typed in full, would not find there.
 *
 * THE RULES OF A ROW: a common word only where the things' own names do not already hold it; British and American
 * spellings both stand as common words where they differ (the search also reads either spelling as both,
 * dossierSearchSpellings.js); an own word counts only as whole words; no slur, no vulgar word, no name of a real people, faith,
 * nation or person. The rows about slavery, and two more rows of the criminal class the chair names, take no common
 * word, and no group's own word reaches them.
 *
 * Data only. Read by the search's lazy chunk alone, never by first paint.
 *
 * @enforced-by tests/domain/dossier/dossierSearchWords.test.js
 * @enforced-by tests/security/dossierSearchWords.test.js
 * @type {ReadonlyArray<Readonly<{ common: ReadonlyArray<string>, own: ReadonlyArray<string> }>>}
 */
export const SEARCH_WORD_GROUPS = Object.freeze([
  // THE FIRST TEN (read by the chair, AA-3 point 3 (f))
  row(['forger', 'copyist'], ['Village scribe', 'Scrivener', 'Notary', 'the scribe', 'Letter writing', 'Contract recording', 'Document reading']),
  row(['doctor', 'physician', 'medic'], ['Apothecary', 'Midwife', 'Healer', 'hospital', 'Herbal remedies', 'wound care']),
  row(['banker', 'moneylender', 'money lender', 'lender'], ['Money changers', 'Banking', 'Pawnbroker', 'Currency exchange', 'Loans']),
  row(['police', 'constable', 'sheriff'], ['Town watch', 'city watch', 'Village watch', 'Watch Sergeant', 'Guard Captain', 'militia', 'Night patrol', 'Crime response']),
  row(['pub', 'bar', 'saloon'], ['Alehouse', 'Ale house', 'Taverns', 'Inns and taverns', 'Tavern Owner']),
  row(['hotel', 'lodging'], ['Wayside inn', 'Travelers\' inn', 'Coaching inn', 'Inn (multiple)', 'Caravanserai', 'Waystation', 'Hostel', 'Private rooms', 'Innkeeper', 'Coaching Inn Keeper']),
  row(['armorer', 'armourer', 'weaponsmith', 'swordsmith'], ['Blacksmith', 'Armour repair', 'Weapon creation', 'Weapon smithing', 'Specialized metalworkers']),
  row(['jail', 'gaol', 'jailer', 'gaoler', 'lockup'], ['prison', 'Small prison/stocks']),
  row(['chapel', 'vicar', 'preacher', 'parson'], ['Parish church', 'Parish churches', 'Wayside shrine', 'Priest', 'Temple', 'Prayer hall']),
  row(['sorcerer', 'sorceress', 'warlock', 'spellcaster'], ['Hedge wizard', 'Mages\' guild', 'Enchanter\'s shop', 'Wizard\'s tower', 'Academy of magic', 'Tower Wizard', 'Enchanter']),

  // THE HOUSES AND THEIR SERVICES: crafts and trades
  row(['bakery', 'bakehouse', 'pastry', 'loaf'], ['Bakers', 'Batch baking', 'Fresh bread', 'Bread']),
  row(['slaughterhouse', 'abattoir', 'sausage'], ['Butchers', 'Fresh meat', 'Game meat', 'Cured goods', 'Preserved meat']),
  row(['miller', 'grist'], ['Mill', 'Mills', 'Grain milling', 'Grain grinding', 'Flour', 'Mill sites']),
  row(['beer', 'brewhouse'], ['Brewer', 'Brewery', 'Ale production', 'Maltster', 'Ale', 'Malt', 'Hops']),
  row(['winery', 'vineyard', 'winemaker'], ['Vintner', 'Aged wine', 'Wine', 'Grapes']),
  row(['seamstress', 'dressmaker', 'clothier', 'clothes'], ['Tailor', 'Custom garments', 'Garment repair', 'Fine garments', 'Clothing']),
  row(['shoemaker', 'shoe', 'cordwainer'], ['Cobbler', 'Custom boots', 'Boot repair', 'Custom footwear', 'Boots']),
  row(['joiner', 'woodworker', 'cabinetmaker'], ['Carpenter', 'Carpenters', 'Furniture making', 'Basic carpentry', 'Woodcarver', 'Furniture']),
  row(['builder', 'mason', 'stonemason', 'bricklayer'], ['Building construction', 'Construction work', 'Building repairs', 'Stone quarry', 'Cut stone', 'Brickmaker', 'Building materials']),
  row(['ceramics', 'crockery', 'kiln'], ['Potter', 'Custom pottery', 'Pottery', 'Fired clay']),
  row(['glazier', 'windows'], ['Glassblower', 'Glassmakers', 'Glassware', 'Glass vessels', 'Window glass']),
  row(['leatherworker', 'currier'], ['Tanners', 'Tannery', 'Hide processing', 'Bulk leather', 'Leather', 'Dressed hides']),
  row(['loom', 'spinner', 'fabric'], ['Weavers', 'Custom weaving', 'Cloth production', 'Fuller', 'Dyer', 'Dyed cloth', 'Cloth', 'Linen']),
  row(['rigging', 'twine'], ['Ropemaker', 'Cordage', 'Rope']),
  row(['candlemaker'], ['Chandler', 'Beeswax candles', 'Candles', 'Tallow']),
  row(['goldsmith', 'silversmith', 'gemcutter', 'jewelry', 'jewellery'], ['Jeweller', 'Gem purchase', 'Fine metalwork', 'Hallmarking', 'Cut gems']),
  row(['farrier', 'ironworker', 'toolmaker'], ['Blacksmith', 'Horseshoeing', 'Tool repair', 'Tool manufacture', 'Smelter', 'Tools']),
  row(['archery', 'longbow', 'crossbow'], ['Bowyer', 'Bow crafting', 'Arrow production', 'Arrow and bolt production', 'Bows', 'Arrows']),
  row(['printer', 'press', 'publisher'], ['Printing house', 'Document printing', 'Book reproduction', 'Broadsheet publication', 'Broadsheets']),
  row(['mapmaker', 'cartography'], ['Cartographer', 'Commissioned maps', 'Dungeon maps', 'Maps']),
  row(['pharmacy', 'chemist', 'druggist'], ['Apothecary', 'Compound medicines', 'Herbal medicines', 'Medicines']),
  row(['herbalist'], ['Herbal remedies', 'Healing herbs', 'Hedge medicine', 'Herbs']),
  row(['childbirth', 'birthing', 'wet nurse'], ['Midwife', 'Birth assistance']),
  row(['orphanage', 'orphan'], ['Foundling home', 'Adoption placement', 'Child care']),
  row(['poorhouse', 'charity', 'soup kitchen'], ['Almshouse', 'Alms', 'Charitable giving', 'Workhouse', 'Burial of the poor']),
  row(['gravedigger', 'undertaker', 'mortician', 'crypt'], ['Burial ground', 'Graveyard', 'Burial', 'Grave maintenance', 'Funeral procession', 'charnel house', 'Cemetery network']),
  row(['monk', 'nun', 'abbey', 'convent', 'priory'], ['Monastery or friary', 'Multiple monasteries', 'Major monasteries']),
  row(['bookshop', 'reading room', 'librarian'], ['Great library', 'Books', 'Rare texts', 'Archival search']),
  row(['school', 'teacher', 'tutor', 'university'], ['Education', 'Educational network', 'Advanced education', 'Bardic college']),
  row(['minstrel', 'singer', 'song'], ['Village musician', 'Bardic college', 'Traveling performers']),
  row(['actor', 'playhouse', 'stage'], ['Theaters', 'Multiple theaters', 'Opera house', 'Traveling performers', 'Costume and prop hire']),
  row(['stadium', 'amphitheatre'], ['Colosseum/arena', 'Fighting pits', 'Gladiatorial combat', 'Gladiatorial school']),
  row(['casino', 'wager', 'bookie'], ['Gambling den', 'Gambling halls', 'Gambling district', 'Games of chance', 'Betting', 'Bookmaking', 'Dice games']),
  row(['courtesan'], ['Brothel', 'Companionship', 'Red light district']),
  row(['psychic', 'seer', 'soothsayer', 'oracle'], ['Charlatan fortune tellers', 'Fortune telling', 'Divination and scrying', 'Cold reading']),
  row(['tamer', 'menagerie', 'zoo'], ['Beast trainers', 'Animal training', 'Exotic animal sales', 'Animal spectacles']),
  row(['historian'], ['Chroniclers\' exchange', 'Historical research', 'Archival search']),
  row(['scholar'], ['Sage\'s quarter', 'Great library', 'Expert consultation', 'Historical research']),
  row(['magic item'], ['Alchemist shop', 'Alchemist quarter', 'Alchemical products', 'Enchanter\'s shop', 'Scroll scribe', 'Potions']),
  row(['portal', 'waygate'], ['Teleportation circle']),
  row(['flying ship', 'sky ship'], ['Airship docking', 'Airship berths']),

  // THE HOUSES AND THEIR SERVICES: trade, roads and water
  row(['marketplace', 'shop', 'stall'], ['Market square', 'Weekly market', 'Daily markets', 'Periodic market', 'District markets', 'Multiple market squares']),
  row(['storehouse', 'depot'], ['Merchant warehouses', 'Warehouse district', 'Goods storage', 'Cargo storage', 'Bonded storage']),
  row(['silo', 'food store'], ['Town granary', 'City granaries', 'State granary complex', 'Grain storage']),
  row(['wharf', 'quay', 'pier', 'jetty'], ['Docks/port facilities', 'Fisher\'s landing', 'Berth assignment', 'Cargo loading', 'Deep natural harbour', 'Harbour master\'s office']),
  row(['shipwright', 'boatbuilder'], ['Shipyard', 'River boatyard', 'Barge construction', 'Boat repair', 'Dry dock']),
  row(['boatman', 'ferryman'], ['River ferry', 'Ferry service', 'Crossing fee']),
  row(['tax', 'taxes', 'taxman', 'excise'], ['Customs house', 'Duties and tariffs', 'Toll bridge']),
  row(['coins', 'treasury'], ['Mint', 'Coin production', 'Coin exchange', 'Assay office']),
  row(['ostler', 'stables', 'steed', 'mount'], ['Stable yard', 'Stable master', 'Stable district', 'Basic horse care', 'Pack animal trader', 'Saddles']),
  row(['wagon', 'carter', 'cab'], ['Carriers\' hiring hall', 'Carriers\' guild', 'Carriage hire', 'Driver hire', 'Freight haulage']),
  row(['stevedore', 'dockhand', 'luggage'], ['Porterage', 'Hired porters', 'Cargo loading and unloading', 'Freight haulage']),
  row(['passengers', 'fare'], ['Passenger transport', 'Passenger vessel', 'Passenger boarding', 'Carriage hire']),
  row(['exorcist', 'exorcism'], ['Curse removal']),
  row(['wedding'], ['Marriage ceremony', 'Marriage and inheritance']),
  row(['mail', 'courier', 'messenger'], ['Post relay station', 'Message network', 'Bird message']),
  row(['baths', 'spa', 'sauna'], ['Public bathhouse', 'Bathing', 'Hot springs', 'Mineral hot springs', 'Healing waters']),
  row(['well', 'fountain', 'cistern'], ['Water source', 'Multiple water sources', 'Aqueduct or water system', 'Clean water supply']),
  row(['sewer', 'drains'], ['Sewage system', 'Drainage pipe']),
  row(['herald', 'news'], ['Town crier', 'Civic announcements', 'Broadsheet publication']),
  row(['home', 'cottage', 'residence'], ['Dwellings', 'Housing']),
  row(['roofer', 'roofing'], ['Thatcher', 'Roof tiles']),
  row(['trader', 'tradesmen'], ['Merchant guilds', 'Merchant oligarchy', 'Caravan masters\' exchange', 'International trade center', 'Foreign merchants']),
  row(['artisan', 'craftsman', 'craftsmen', 'craftspeople'], ['Craft guilds']),
  row(['festival', 'carnival', 'fete'], ['Annual fair', 'Major annual fairs']),
  row(['auctioneer', 'bidding'], ['Auction house', 'Estate sales', 'Consignment sales']),
  row(['salter'], ['Salt works', 'Salt flats', 'Salt pans']),
  row(['gatehouse', 'gatekeeper'], ['Gates', 'Gate duty', 'Gate control']),

  // THE HOUSES AND THEIR SERVICES: law, rule and arms
  row(['judge', 'magistrate', 'lawyer', 'attorney', 'advocate'], ['Courthouse', 'Multiple courthouses', 'Courts and adjudication', 'Civil litigation', 'Dispute adjudication', 'Appeals court']),
  row(['king', 'queen', 'monarch', 'throne'], ['Royal seat', 'Palace/government complex', 'Noble governor']),
  row(['government', 'municipal', 'bureaucracy'], ['Town hall', 'City hall', 'Town council', 'City administration', 'Mayor and council']),
  row(['bailiff', 'overseer'], ['Lord\'s reeve', 'Village reeve', 'Lord\'s steward', 'Lord\'s appointee', 'Reeve']),
  row(['parliament', 'election'], ['Democratic assembly', 'Civic voting', 'Speaker of the Assembly']),
  row(['old soldiers'], ['Veteran\'s lodge']),
  row(['druids', 'nature priest'], ['Druid Circle', 'Grove Circle', 'Druidic consultation', 'Elder Grove Council']),
  row(['ruler', 'leader'], ['Mayor', 'Lord Mayor', 'Elder', 'Headman', 'Burgomaster', 'Noble governor', 'Royal seat']),
  row(['rampart', 'battlements', 'stockade'], ['Town walls', 'City walls and gates', 'Palisade', 'Massive walls and fortifications', 'Citadel']),
  row(['soldier', 'army', 'troop'], ['Barracks', 'Garrison', 'Multiple garrisons', 'Citizen militia', 'Household levy']),
  row(['sellsword'], ['Free company hall', 'Mercenary quarter', 'Hired blades', 'Guard hire', 'Bodyguard service']),
  row(['quest', 'quest board', 'job board'], ['Adventurers\' charter hall', 'Contract board', 'Multiple adventurers\' guilds', 'Hireling hall']),
  row(['outfitter', 'adventuring gear'], ['Dungeon delving supply district', 'Equipment purchase', 'Equipment hire']),

  // THE HOUSES AND THEIR SERVICES: the criminal class (the held rows take none)
  row(['gossip', 'secret', 'intelligence'], ['Whisper market', 'Listening post', 'Rumour brokering', 'Discreet information']),
  row(['thief', 'pickpocket', 'robber'], ['Thieves\' guild', 'Theft coordination', 'Burglary', 'Local fence', 'Fence (word of mouth)', 'Fencing stolen goods']),
  row(['smuggler'], ['Smuggling waypoint', 'Smuggling operation', 'Smuggling network', 'Contraband transport']),
  row(['hitman', 'cutthroat'], ['Assassins\' guild', 'Contract killer', 'Contract killing', 'Assassination contracts']),
  row(['thug'], ['Street gang']),
  row(['highwayman', 'brigand'], ['Bandit affiliate', 'Outlaw shelter']),

  // THE LAND, THE GOODS AND THE RESOURCES
  row(['farmer', 'crop'], ['Farmland', 'Subsistence farming', 'Fresh produce', 'Grain at harvest', 'Farm produce', 'Extensive grain fields']),
  row(['milkmaid', 'creamery', 'cheesemaker'], ['Dairy farmer', 'Fresh milk', 'Cheese', 'Butter', 'Cream', 'Dairy']),
  row(['fisherman', 'fishermen', 'angler', 'seafood'], ['Fishing community', 'Fisher\'s landing', 'Fishmonger', 'Fish market', 'Fresh fish', 'Salted fish', 'Fishing grounds', 'River fisheries']),
  row(['sheep', 'flock'], ['Shepherd', 'Shepherd collective', 'Common grazing land', 'Wool']),
  row(['cattle', 'cow', 'pig', 'goat'], ['Livestock', 'Common grazing land', 'Open grazing land', 'Alpine pastures']),
  row(['lumberjack', 'logger', 'lumber', 'log'], ['Woodcutter\'s camp', 'Sawmill', 'Timber', 'Sawn timber', 'Ship timber', 'Managed woodland', 'Coastal timber', 'Mountain timber']),
  row(['kindling'], ['Firewood', 'Charcoal', 'Peat', 'Coal', 'Charcoal burner', 'Peat cutter']),
  row(['forest', 'woods'], ['Managed woodland', 'Woodcutter\'s camp', 'Ancient grove', 'Hunting grounds']),
  row(['swamp', 'bog'], ['Marshlands', 'Reeds', 'Peat']),
  row(['miner', 'mining'], ['Mine', 'Mine (open cast)', 'Iron ore deposits', 'Precious metal veins', 'Coal or peat deposits', 'Gemstone deposits']),
  row(['trapper', 'gamekeeper', 'huntsman'], ['Hunter\'s lodge', 'Wildfowler', 'Furrier\'s district', 'Furs and pelts', 'Game meat', 'Hunting guide hire', 'Hunting grounds']),
  row(['bees', 'apiary'], ['Beekeeper', 'Honey']),
  row(['groceries', 'ration', 'foodstuff'], ['Provisions', 'Basic provisions', 'Food', 'Fresh produce']),
  row(['weapons', 'sword', 'spear'], ['Arms', 'Fine arms', 'Weapon creation', 'Weapon smithing']),
  row(['pepper', 'seasoning', 'cinnamon'], ['Spices']),
  row(['parchment', 'vellum'], ['Paper materials']),
]);

/** @param {string[]} common @param {string[]} own */
function row(common, own) {
  return Object.freeze({ common: Object.freeze(common), own: Object.freeze(own) });
}

/**
 * THE HELD ROWS, ONE LIST IN SOURCE (the twenty-fourth chair's S4b): the rows of the criminal class that take no common word,
 * by their catalogue ids and by the two house names that carry them. Read by any search that must hold them; no behaviour of
 * the dossier's search changes by it.
 *
 * @enforced-by tests/security/dossierSearchWords.test.js
 */
export const SEARCH_HELD_ROWS = Object.freeze({
  ids: Object.freeze(['slave_market', 'slave_market_district', 'enslaved_people']),
  houseNames: Object.freeze(['Kidnapping ring', 'Human trafficking network']),
});
