/**
 * domain/search/searchListWords.js: THE COMMON WORDS FOR WHAT ONLY THE SITE'S LISTS HOLD (SEARCH IDEAS, 2026-12-25): the sizes, the scales and
 * their levels, the archetypes, the ways of ruling, the trade routes, the lands, the faith and the magic the Compendium explains, and the
 * crises by the names a shelf prints. The table of common words of the dossier (dossier/dossierSearchWords.js) knows the houses, the
 * services, the goods, the people and the ties, and is asked first; no row of it is told again here.
 *
 * A row reads as one of that table: what is typed, and the names to look for, the best answer first. The same rules hold it.
 *
 * Data only. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchList.test.js
 */

/** @param {string[]} common @param {string[]} own */
const row = (common, own) => Object.freeze({ common: Object.freeze(common), own: Object.freeze(own) });

export const SEARCH_LIST_GROUPS = Object.freeze([
  // who rules, and how
  row(['ruler', 'rule', 'rules town', 'who rules', 'who is in charge', 'in charge', 'leader', 'leadership', 'who runs town', 'head of town', 'authority', 'politics', 'political', 'politician', 'leaders', 'power structure', 'seat', 'throne'], ['The seat and its contenders', 'Ruling authority', 'Powers and people', 'Governments', 'Public legitimacy', 'Mayor and council', 'Town council', 'Village headman', 'Royal seat', 'Elders and Officials', 'Nobility']),
  row(['government', 'governance', 'governor', 'council', 'type of government', 'regime', 'administration'], ['Ruling authority', 'The seat and its contenders', 'Elders and Officials', 'Town council', 'Mayor and council', 'Powers and people', 'Noble governor']),
  row(['faction', 'factions', 'power', 'powers', 'influence', 'group', 'groups'], ['Powers and people', 'How strong a power is', 'Order among the powers', 'The seat and its contenders', 'Rivals for rank', 'Priorities']),
  row(['king', 'queen', 'prince', 'princess', 'royal', 'royalty', 'monarch', 'monarchy', 'emperor', 'palace', 'crown', 'noble', 'nobles', 'aristocracy', 'aristocrat', 'duke', 'baron', 'count'], ['Royal seat', 'Nobility', 'Palace and government complex', 'Manor', 'Noble governor']),
  row(['mayor'], ['Mayor and council', 'Town council', 'City hall', 'Town hall', 'Elders and Officials']),
  row(['heir', 'heirs', 'inheritance', 'next ruler', 'no heir', 'dead king', 'ruler died', 'ruler dies', 'interregnum'], ['Succession void', 'Succession', 'The seat and its contenders', 'Mentor and successor']),
  row(['elections', 'vote', 'voting', 'democracy'], ['Election', 'Mayor and council', 'Town council', 'Public legitimacy']),
  row(['takeover', 'overthrow', 'usurper', 'putsch', 'seize power', 'coups'], ['Coup', 'Insurgency', 'Conquest', 'Succession void', 'The seat and its contenders']),
  row(['theocracy', 'priests rule', 'church rule', 'rule by priests'], ['Religion', 'Religious authority', 'Theocratic economy', 'Mage theocracy']),
  row(['popularity', 'approval', 'loyalty', 'unpopular ruler', 'hated ruler', 'trust in ruler', 'support of people'], ['Public legitimacy', 'Legitimacy crisis', 'Legitimacy', 'Endorsed', 'Contested']),
  row(['order', 'law and order', 'social order', 'public order'], ['Law & order', 'Ordered', 'Enforced order', 'Stability', 'Restore order']),
  row(['tyranny', 'tyrant', 'oppression', 'oppressive', 'dictator', 'police state', 'repression', 'martial law'], ['Enforced order', 'Suppressed', 'Active suppression', 'Rigid', 'Under occupation', 'Heresy suppression']),
  row(['corruption', 'corrupt', 'bribery', 'bribe', 'bribes', 'crooked', 'graft', 'corrupt officials'], ['Corrupt arrangement', 'Partly in criminal hands', 'Crime and the hall', 'Run by the criminals', 'Greed', 'State crime', 'Merchant-criminal blur']),
  row(['rebellion', 'rebel', 'rebels', 'uprising', 'revolt', 'revolution', 'civil war', 'unrest', 'riot', 'riots', 'resistance'], ['Insurgency', 'Slave revolt', 'Legitimacy crisis', 'Unstable', 'Volatile', 'Coup']),
  row(['occupied', 'occupation', 'invaded', 'invasion', 'conquered', 'foreign army', 'occupiers', 'foreign rule'], ['Under occupation', 'The Occupiers', 'Conquest', 'Suppressed', 'Wartime']),
  row(['traitor', 'betrayal', 'betrayed', 'treason', 'treachery'], ['Recently betrayed', 'Infiltrated', 'Coup']),
  row(['spy', 'spies', 'infiltration', 'sleeper agent', 'double agent'], ['Infiltrated', 'Whisper market', 'Cold War', 'Rookery']),
  // crises
  row(['starvation', 'starving', 'starve', 'hunger', 'hungry', 'no food', 'food shortage', 'failed harvest', 'crop failure', 'bad harvest', 'empty granary', 'famished'], ['Famine', 'Active famine', 'Food security', 'Deficit', 'Food', 'Failed this year']),
  row(['plague', 'epidemic', 'pandemic', 'sickness', 'illness', 'disease', 'infection', 'pestilence', 'contagion', 'sick'], ['Disease outbreak', 'Disease', 'Health', 'Healing capacity']),
  row(['siege', 'besieged', 'surrounded', 'blockade'], ['Under siege', 'Besieged holdout', 'Wartime']),
  row(['war', 'warfare', 'battle', 'at war', 'conflict'], ['Wartime', 'Conflict', 'Supply-line war', 'Under siege', 'Causes of war and peace', 'Military']),
  row(['debt', 'debts', 'in debt', 'owe', 'owed', 'bankrupt', 'bankruptcy', 'loan', 'broke'], ['Indebted to outside power', 'Outstanding debt', 'Financial dependence', 'Banking houses', 'Money changers']),
  row(['refugee', 'refugees', 'migrants', 'migration', 'exodus', 'displaced', 'newcomers', 'immigrants'], ['Mass migration', 'Housing']),
  row(['monster', 'monsters', 'creature', 'creatures', 'beast', 'beasts', 'dragon', 'raiders', 'raider', 'goblins', 'orcs', 'undead'], ['Beast and raider threat', 'Beset by creatures', 'Embattled region', 'Monster hunters\' lodge']),
  row(['schism', 'new religion', 'new faith', 'converted', 'conversion', 'religious conflict', 'change of faith'], ['Religious conversion', 'Heresy suppression', 'Religious authority', 'Religion']),
  row(['divided', 'split', 'factional', 'infighting', 'polarized', 'polarised'], ['Politically fractured', 'Fractured', 'Order among the powers', 'Politically']),
  row(['crisis', 'crises', 'disaster', 'trouble', 'emergency', 'problems', 'bad times', 'hard times'], ['Crises and safety', 'Famine', 'Disease outbreak', 'Under siege', 'The Great Calamity']),
  row(['recovery', 'boom', 'rebuilding', 'rebuild', 'bounce back', 'prosper again'], ['Recovery and boom', 'Aid and generosity', 'Restore order']),
  row(['earthquake', 'quake', 'tremor', 'landslide'], ['Great Quake', 'The Great Calamity']),
  row(['great flood', 'flooding', 'flooded', 'deluge'], ['Great Flood', 'The Great Calamity']),
  row(['doctor', 'physician', 'medic', 'surgeon'], ['Healer (divine, 1st level)', 'Healer', 'Small hospital', 'Apothecary', 'Major hospital']),
  // money, food and trade
  row(['rich', 'richest', 'riches', 'wealth', 'affluent', 'money', 'well off'], ['Wealthy', 'Prosperous', 'Prosperity', 'Comfortable', 'Merchants\' haven']),
  row(['poverty', 'destitute', 'poorest', 'struggling', 'slum', 'slums', 'needy'], ['Poor', 'Struggling', 'Prosperity', 'Almshouse']),
  row(['economy', 'economics', 'economic', 'living', 'business'], ['Economy', 'Economic capacity', 'Prosperity', 'Exports and imports', 'Trade']),
  row(['price', 'prices', 'cost of goods', 'expensive', 'costly', 'inflation'], ['Prices', 'Dearer', 'Cheaper', 'The reason']),
  row(['cheap', 'bargain'], ['Cheaper', 'Prices']),
  row(['import', 'imports', 'export', 'exports', 'trade balance', 'trade', 'trading', 'commerce'], ['Exports and imports', 'Trade connectivity', 'Trade', 'Trade dependent', 'Trade crossroads', 'Goods and services']),
  row(['shortage', 'shortages', 'scarcity', 'scarce', 'run out', 'supplies', 'supply', 'supply line', 'logistics'], ['Supply chains', 'Short of a good', 'Stopped for lack of a good', 'Deficit', 'Supply-line war']),
  row(['food supply', 'self sufficient', 'self sufficiency', 'feeding people', 'feed town'], ['Food security', 'Surplus', 'Secure', 'Food', 'Import-dependent']),
  row(['natural resources', 'raw materials', 'resource', 'deposits', 'what land gives'], ['Resources', 'Resource exploitation', 'Resource discovery']),
  row(['future', 'survive', 'survival', 'sustainable', 'viability', 'will it last'], ['Outlook', 'Viable', 'Not viable', 'Survive a crisis']),
  // sizes, lands and roads
  row(['size', 'sizes', 'settlement size', 'how big', 'how many people', 'population', 'scale', 'inhabitants'], ['Size and region', 'Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']),
  row(['thorp', 'tiny', 'tiny place', 'smallest', 'few houses', 'farmstead', 'small settlement'], ['Thorpe', 'Hamlet', 'Village']),
  row(['small town', 'small village', 'rural', 'countryside'], ['Village', 'Hamlet', 'Thorpe', 'Farmland']),
  row(['capital', 'big city', 'huge city', 'largest', 'megacity', 'great city', 'large city'], ['Metropolis', 'City', 'Safe province capital']),
  row(['terrain', 'geography', 'land', 'lands', 'landscape', 'climate', 'biome', 'region', 'environment'], ['Size and region', 'Coastal', 'Mountain', 'Forest', 'Rolling hills', 'River valley', 'Farmland', 'Desert']),
  row(['sea', 'seaside', 'coast', 'ocean', 'shore', 'beach', 'cliff', 'island', 'by sea'], ['Coastal', 'Port', 'Deep natural harbour', 'Sea lanes', 'Fishing grounds']),
  row(['harbour', 'harbor', 'port', 'ports', 'seaport', 'docks', 'dock'], ['Port', 'Deep natural harbour', 'Docks', 'Coastal', 'Sea lanes', 'Harbour master\'s office']),
  row(['woods', 'wood', 'woodland', 'jungle', 'trees', 'forests'], ['Forest', 'Managed woodland', 'Mountain timber', 'Coastal timber', 'Ancient grove']),
  row(['swamp', 'bog', 'marsh', 'wetland', 'fen', 'swamps'], ['Marshlands']),
  row(['plain', 'plains', 'grassland', 'steppe', 'fields', 'prairie', 'farm', 'farming', 'agriculture', 'fertile'], ['Farmland', 'Extensive grain fields', 'Fertile floodplain', 'Open grazing land']),
  row(['hill', 'hills', 'highlands', 'moor'], ['Rolling hills', 'Alpine pastures']),
  row(['sand', 'dunes', 'arid', 'wasteland', 'dry'], ['Desert', 'Oasis', 'Camel herds']),
  row(['mountains', 'peak', 'alpine', 'highland'], ['Mountain', 'Mountain pass', 'Alpine pastures', 'Mountain timber']),
  row(['trade route', 'trade routes', 'road', 'roads', 'highway', 'caravan', 'travel', 'access'], ['Crossroads', 'Road', 'River', 'Port', 'Mountain pass', 'Isolated', 'Trade connectivity']),
  row(['remote', 'cut off', 'middle of nowhere', 'lonely', 'far from anywhere', 'secluded', 'isolation', 'no roads', 'hidden village'], ['Isolated', 'No trade route', 'Mountain pass']),
  row(['dangerous', 'danger', 'threat', 'peril', 'unsafe area', 'wild lands'], ['Dangerous', 'Unsafe', 'Embattled region', 'Active frontier', 'Lawless frontier', 'Beast and raider threat', 'Safety']),
  row(['safe', 'safety', 'peaceful', 'peace', 'calm', 'secure place'], ['Very safe', 'Safe', 'Safety', 'Safe heartland', 'Stable']),
  row(['frontier', 'border', 'borderland', 'edge of civilization', 'outpost'], ['Active frontier', 'Frontier outpost', 'Lawless frontier', 'Embattled region']),
  // defence
  row(['defence', 'defense', 'defences', 'defenses', 'defended', 'fortified', 'fortification', 'fortifications', 'protection', 'how strong are walls'], ['Defence', 'Defence readiness', 'Defensive posture', 'Town walls', 'City walls and gates', 'Garrison']),
  row(['castle', 'fort', 'fortress', 'keep', 'stronghold', 'bastion'], ['Citadel', 'Military fortress', 'Royal seat', 'Palace and government complex', 'Garrison', 'Barracks']),
  // magic and faith
  row(['magic', 'magical', 'sorcery', 'arcane magic', 'magic system', 'how much magic'], ['Magic level', 'Magic and religion', 'Magic in a settlement', 'Magical capability', 'Arcane', 'Mages\' guild', 'Hedge wizard']),
  row(['no magic', 'low magic', 'without magic', 'magic free'], ['Magic level', 'Reliance on magic', 'Secular brutalism']),
  row(['high magic', 'magic city', 'city of magic', 'wizard city'], ['Mage city', 'Arcane academy', 'Magic level', 'Mage theocracy']),
  row(['magic illegal', 'illegal magic', 'magic banned', 'magic ban', 'magic law', 'magic laws', 'outlawed magic', 'banned magic', 'forbidden magic'], ['Magic legality', 'Forbidden', 'Restricted', 'Regulated']),
  row(['religion', 'faith', 'religious', 'church', 'belief', 'beliefs', 'worship'], ['Religion', 'Religious authority', 'Magic and religion', 'Devout community', 'Parish church', 'House of worship']),
  row(['god', 'gods', 'deity', 'deities', 'goddess', 'pantheon', 'divine', 'patron god'], ['A god\'s rank', 'Religious authority', 'Religion', 'Alignment', 'Temperament', 'Cult']),
  row(['heresy', 'heretic', 'heretics', 'inquisition', 'witch hunt', 'blasphemy'], ['Heresy suppression', 'Religious conversion', 'Forbidden', 'Crusader synthesis']),
  row(['cult', 'cultist', 'cultists', 'sect', 'secret cult'], ['Cult', 'Forbidden patron', 'Heresy suppression', 'Religious fraud']),
  row(['culture', 'cultures', 'names', 'naming', 'people names', 'ethnicity', 'language'], ['Germanic-inspired', 'Latin-inspired', 'Celtic-inspired', 'Norse-inspired', 'Arabic-inspired', 'Slavic-inspired', 'Greek-inspired', 'Mixed']),
  row(['viking', 'norse'], ['Norse-inspired']),
  // people and their ties
  row(['relationship', 'relationships', 'relation', 'relations', 'connections', 'bond', 'bonds', 'who knows who'], ['Ties between people', 'Shared allegiance', 'Long acquaintance', 'Allied']),
  row(['rival', 'rivals', 'rivalry', 'enemy', 'enemies', 'feud', 'grudge'], ['Professional rivalry', 'Rivals for precedence', 'Settle a rivalry', 'Rivals for rank', 'Unresolved history']),
  row(['friend', 'friends', 'friendship', 'ally', 'allies'], ['Long acquaintance', 'Genuine respect', 'Allied', 'Shared allegiance', 'Pragmatic alliance']),
  row(['family', 'kin', 'relatives', 'brother', 'sister', 'father', 'mother'], ['Family complication']),
  row(['blackmail', 'leverage', 'extortion'], ['Mutual leverage', 'A secret between them', 'Protection arrangement', 'Protection racket']),
  row(['secret', 'secrets', 'hidden secret'], ['A secret between them', 'Whisper market', 'Infiltrated', 'Forbidden patron']),
  row(['neighbour', 'neighbor', 'neighbours', 'neighbors', 'nearby town', 'other towns', 'diplomacy', 'neighbouring towns'], ['Neighbours', 'Allied', 'Trade partner', 'Rival', 'Hostile', 'Cold War', 'Patron', 'Client']),
  row(['mentor', 'apprentice', 'teacher', 'master and apprentice'], ['Mentor and successor', 'Craft guilds']),
  // crime
  row(['crime', 'crimes', 'criminal', 'criminals', 'underworld', 'organised crime', 'mafia', 'gang', 'gangs', 'mob', 'illegal'], ['Organized Crime', 'Crime and the hall', 'Criminal haven', 'Criminal opportunity', 'Crime', 'Thieves\' guild', 'Street gang']),
  row(['lawless', 'anarchy', 'chaos', 'no law'], ['Lawless frontier', 'Law & order', 'Collapsed', 'Volatile', 'Criminal haven']),
  // time passing
  row(['simulation', 'time passes', 'world changes', 'living world', 'what happens over time', 'years later'], ['Living world', 'Full simulation', 'Living realm', 'Quiet local', 'Momentum', 'People who change']),
  row(['calamity', 'cataclysm', 'catastrophe', 'apocalypse', 'ruined', 'destroyed'], ['The Great Calamity', 'Relic ruin', 'Abandoned site', 'Quarters with a past']),
  row(['ruins', 'ruin', 'abandoned', 'ghost town', 'deserted'], ['Abandoned site', 'Relic ruin', 'Ancient ruins', 'Quarters with a past']),
  row(['tradition', 'traditions', 'custom', 'customs', 'festival', 'festivals', 'holiday', 'holidays', 'celebration', 'feast'], ['Feasts and customs', 'Annual fair', 'Major annual fairs', 'Village musician']),
  row(['rumour', 'rumours', 'rumor', 'rumors', 'gossip', 'news', 'hearsay'], ['News and distance', 'Town crier', 'Whisper market', 'Alehouse', 'Taverns']),
  row(['health', 'hospital care', 'medicine', 'healthcare'], ['Health', 'Healing capacity', 'Small hospital', 'Healer (divine, 1st level)']),
  row(['house', 'houses', 'homes', 'home', 'overcrowded', 'accommodation', 'dwelling', 'housing shortage'], ['Housing', 'Dwellings']),
  row(['sewer', 'sewers', 'bridge', 'bridges', 'streets', 'sanitation'], ['Infrastructure condition', 'Sewage system']),
  row(['workforce', 'workers', 'labour', 'labor', 'manpower'], ['Labour capacity', 'Hireling hall', 'Artisans', 'Craft guilds']),
  row(['morale', 'mood', 'happiness', 'happy', 'unhappy', 'atmosphere', 'trust', 'community'], ['Social trust', 'Stability', 'Public legitimacy']),
  row(['priority', 'focus', 'emphasis', 'character of town', 'town type', 'personality'], ['Priorities', 'Archetype', 'Balanced']),
  row(['foundations', 'what holds town up', 'fundamentals', 'causes'], ['Foundations', 'Causes on record']),
]);
