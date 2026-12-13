/**
 * cn-proposals.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 * THE PROPOSALS AS DATA: the measure's answer to question (2), read by `cn-table.mjs` (which writes TABLE.tsv, one row
 * for a house and a culture) and by `cn-collisions.mjs` (question 3). Every house beside every culture carries a cell:
 * a PROPOSED name below, a RULED one (the chair's), or TODAY ("as printed today") by one of the RULES, the rule chosen by
 * the house's shelf unless a row below names it. A proposed name is the LABEL form (the seam's `institutionDisplayName`
 * form, keeping a count where the seam keeps one); the house label strips the count as the seam's own
 * `institutionHouseLabel` does.
 *
 * The words are proposals for the chair's ruling under the owner's veto. Plain English that reads true in that world;
 * never a living faith's or a nation's own term where a plain word serves (N-8 point 4 (e)).
 */

export const FIVE = Object.freeze(['south_asian', 'east_asian', 'arabic', 'steppe', 'mesoamerican']);
export const SIX = Object.freeze(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek']);
/** The record that names no culture, and the blended town (`mixed`): N-8 point 4 (a), the seam's label. */
export const NONE_AND_MIXED = Object.freeze(['(none)', 'mixed']);

/** The rules a TODAY cell is kept by. */
export const RULES = Object.freeze({
  PLAIN: 'plain English for a function that world had; reads true and stays',
  GAME: "the game's own house (magic, the exotic, adventuring, the guilds of thieves and killers); no world's word",
  SEAM: "the seam's neutral label (2026-09-18) already reads true in this world",
  NOCOUNTER: 'no counterpart in that world; keeps the neutral name (the house standing there is a roster question, named, not a name)',
  STAPLE: "plain; where the house stands goes by the bread share (the staple lane's U5); the miller's face by culture is the South Asian builder's (E-150 (b) U6)",
  RULED: 'ruled by the chair',
  OWNER0918: "the six keep what they print today until this measure is read (N-8 point 4 (h)); the owner's word of 2026-09-18 took the church's words off the roster for every setting",
  NEUTRAL: "a record that names no culture prints the seam's label (N-8 point 4 (a))",
  BLEND: "a blended town prints the seam's label (N-8 point 4 (a)); see the report on the leaf's gate, which reads a blend as one of the five",
});

/** @typedef {{ to: string, why: string, ruled?: boolean }} Cell */
/** @type {(to: string, why: string) => Cell} */
const p = (to, why) => Object.freeze({ to, why });

const TEMPLE = 'a house of a god is a temple in this world (profile: sacredLife)';
const PRAYER = 'daily observance at a hall of prayer (profile: sacredLife); "temple" reads another world here, the faith\'s own word is not used';
const TEMPLES = (n) => ({ south_asian: p(`Temples ${n}`, TEMPLE), east_asian: p(`Temples ${n}`, TEMPLE), arabic: p(`Prayer halls ${n}`, PRAYER), mesoamerican: p(`Temples ${n}`, 'neighborhood temples (profile: sacredLife)') });
const DRINK = { // the chair's words, N-11 point 5 (b): a word a table knows without a gloss
  south_asian: p('Palm-wine house', 'palm wine, not barley ale, is the village drink (N-11 (b))'),
  east_asian: p('Wine house', 'rice wine by the cup; "Wine shop" read as a seller of bottles (N-11 (b))'),
  arabic: p('Date-wine house', 'a home-fermented drink of dates (profile: foodways, dates); kept at N-11 (b)'),
  steppe: p("Mare's-milk house", 'the culture\'s lines say "fermented mare\'s milk" (N-11 (b))'),
  mesoamerican: p('Agave-wine house', 'PROVISIONAL on CULTURES MEASURE 2\'s word for that world\'s drink (N-11 (b))'),
};
const RELAY = p('Relay inn', 'horses changed on the road; the coach is another world\'s');
const MERC = p('Mercenary hall', '"free company" is a 14th-century European word');
const GREAT_BURIAL = p('Great burial grounds', 'the charnel house (bones lifted and stacked) is another world\'s rite');

/**
 * THE FIVE: each house whose printed name sits wrong in a town of that culture, and the name it should print.
 * @type {Readonly<Record<string, Readonly<Record<string, Cell>>>>}
 */
export const HOUSES = Object.freeze({
  // THE RELIGIOUS SHELF
  'Access to parish church': { south_asian: p('Access to a temple', TEMPLE), east_asian: p('Access to a temple', TEMPLE), arabic: p('Access to a prayer hall', PRAYER), mesoamerican: p('Access to a temple', TEMPLE) },
  'Parish church': { south_asian: p('Temple', TEMPLE), east_asian: p('Temple', TEMPLE), arabic: p('Prayer hall', PRAYER), mesoamerican: p('Temple', 'neighborhood temples (profile: sacredLife)') },
  'Parish churches (2-5)': TEMPLES('(2-5)'),
  'Parish churches (10-30)': TEMPLES('(10-30)'),
  'Parish churches (50-100+)': TEMPLES('(50-100+)'),
  'Cathedral (10,000+ only)': { arabic: p('Great prayer hall', PRAYER), steppe: p('Great sanctuary', '"major sanctuaries anchor regional gatherings" (profile: sacredLife)') },
  'Great cathedral': { arabic: p('Grand prayer hall', PRAYER), steppe: p('Grand sanctuary', 'the profile\'s own word, as the rung below') },
  'Burial ground': { south_asian: p('Cremation ground', 'most of this world burned its dead') },
  'Graveyard': { south_asian: p('Cremation ground', 'most of this world burned its dead'), steppe: p('Burial mounds', 'the steppe raised mounds over its dead (profile: ancestor)') },
  'Parish burial grounds': { south_asian: p('Cremation grounds', 'most of this world burned its dead'), steppe: p('Burial mounds', 'as the rung below') },
  'Burial grounds and charnel house': { south_asian: p('Great cremation grounds', 'most of this world burned its dead; no charnel house'), east_asian: GREAT_BURIAL, arabic: GREAT_BURIAL, steppe: GREAT_BURIAL, mesoamerican: GREAT_BURIAL },
  'Cemetery network': { south_asian: p('Cremation and burial grounds', 'a metropolis burns most and buries some') },
  'Druid Circle': Object.fromEntries(FIVE.map((k) => [k, Object.freeze({ to: 'Grove Circle', why: 'the druid is one religion\'s word (N-6 point 3, SOUTH ASIAN BUILD 2\'s twin)', ruled: true })])),
  // THE ECONOMY SHELF
  'Alehouse': DRINK,
  'Ale house': DRINK,
  'Coaching inn': { south_asian: RELAY, east_asian: RELAY, arabic: RELAY, steppe: RELAY },
  'Market square': { south_asian: p('Bazaar', 'bazaars (profile: scope, builtForm, exchangePattern)'), east_asian: p('Market ward', 'a walled market ward (profile: wards)'), mesoamerican: p('Market plaza', '"broad market plaza" (profile: builtForm)') },
  'Multiple market squares': { south_asian: p('Bazaars', 'as the rung below'), east_asian: p('Market wards', 'as the rung below'), mesoamerican: p('Market plazas', 'as the rung below') },
  'Daily markets': { south_asian: p('Daily bazaars', 'bazaars (profile)') },
  'District markets (5-10)': { south_asian: p('District bazaars (5-10)', 'bazaars (profile); the count kept as the seam keeps it') },
  // THE INFRASTRUCTURE SHELF
  'Aqueduct or water system': { south_asian: p('Tanks and water channels', '"tanks", "water channels" (profile: builtForm, architecturalDetails)'), arabic: p('Water channels and cisterns', '"managed water points", "waterworks" (profile: builtForm, scope)') },
  // THE DEFENSE SHELF
  'Free company hall': Object.fromEntries(FIVE.map((k) => [k, MERC])),
  // THE ENTERTAINMENT SHELF
  'Opera house': { south_asian: p('Hall of music and dance', 'music-drama and dance under elite patronage; opera is Europe\'s'), arabic: p('Hall of music', 'court music under elite patronage; opera is Europe\'s'), steppe: p('Hall of music', 'the singers of the khan\'s court; opera is Europe\'s (N-11 (c))'), mesoamerican: p('Hall of dance', 'dance under the palace\'s patronage; "House of song" is the college\'s (N-11 (c))') },
  'Bardic college': { south_asian: p('College of music', '"bardic" is Celtic; the house is formal musical education'), east_asian: p('College of music', 'as South Asian'), arabic: p('College of music', 'as South Asian'), mesoamerican: p('House of song', 'that world taught song and dance in its own houses of song'), steppe: p('College of music', '"bard" is the Celtic word; the house is formal musical education (N-11 (c))') },
  'Gladiatorial school': { south_asian: p('Wrestling school', 'wrestlers trained for public bouts; the gladiator is Rome\'s'), east_asian: p('Martial school', 'fighters trained for public display; the gladiator is Rome\'s'), arabic: p('School of arms', 'horsemanship and arms; the gladiator is Rome\'s'), steppe: p('Wrestling school', 'wrestling at the gatherings; the gladiator is Rome\'s'), mesoamerican: p("Warriors' school", 'the young trained as warriors; the gladiator is Rome\'s') },
  'Vintner': { south_asian: p('Palm-wine maker', 'the wine of this world is the palm\'s, not the grape\'s (N-11 (c))'), mesoamerican: p('Agave-wine maker', 'the wine of this world is the agave\'s; PROVISIONAL with the house of drink (N-11 (c))') },
  'Workhouse': Object.fromEntries(FIVE.map((k) => [k, p('Labour house', '"workhouse" is one country\'s poor-law word; the poor work for their keep (N-11 (c))')])),
  'Rookery': Object.fromEntries([...FIVE, ...SIX].map((k) => [k, p('Message loft', 'the catalogue\'s house is a loft of message birds; "rookery" is also one country\'s slang (N-11 (c))')])),
  'Colosseum/arena': { south_asian: p('Great arena', 'the colosseum is Rome\'s; "Arena" is a service row'), east_asian: p('Great arena', 'as South Asian'), arabic: p('Great arena', 'as South Asian'), steppe: p('Great arena', 'as South Asian'), mesoamerican: p('Great ballcourt', 'the ballcourt was that world\'s great arena') },
});

/** No counterpart in that world: the house keeps the neutral name, and its standing there is named as a roster question. */
export const NO_COUNTERPART = Object.freeze({
  mesoamerican: Object.freeze(['Shepherd collective', 'Shepherd', 'Dairy farmer', 'Pack animal trader', 'Stable yard', 'Stable master', 'Stable district', 'Coaching inn', 'Caravanserai', 'Resident smith (part-time)', 'Blacksmith', 'Blacksmiths (3-10)', 'Maltster', 'Vintner', 'Cooper', 'Sawmill', 'Sawmill (commercial)', 'Peat cutter', 'Glassblower', 'Glassmakers', 'Printing house']),
  south_asian: Object.freeze(['Maltster', 'Peat cutter']),
  east_asian: Object.freeze(['Peat cutter']),
  arabic: Object.freeze(['Peat cutter', 'Maltster']),
  steppe: Object.freeze(['Peat cutter', 'Vintner', 'Maltster']),
});

/** The houses kept by the seam's label where it reads true (the cell says so rather than PLAIN). */
export const SEAM_KEPT = Object.freeze(new Set(['Access to parish church', 'Parish church', 'Parish churches (2-5)', 'Parish churches (10-30)', 'Parish churches (50-100+)', 'Parish burial grounds', 'Cathedral (10,000+ only)', 'Great cathedral', 'Monastery or friary', "Lord's reeve", 'Village reeve']));
/** The game's own houses on shelves that are otherwise plain. */
export const GAME_OWN = Object.freeze(new Set(["Thieves' guild chapter", "Thieves' guild (powerful)", "Assassins' guild", 'Underground city']));
export const STAPLE_HOUSES = Object.freeze(new Set(['Access to external mill', 'Mill', 'Mills (2-5)', 'Bakers (5-15)']));

/**
 * THE FACES' TITLES IN THE FIVE: a face whose title or honorific is one world's word, with the plain word. `title` is the
 * printed title (the card's), `honorifics` the pool. A face not named keeps today's (its overlay, U1's door or the
 * registry). @type {Readonly<Record<string, Readonly<Record<string, Readonly<{ title?: string, honorifics?: readonly string[], why: string }>>>>>}
 */
const f = (title, honorifics, why) => Object.freeze({ title, honorifics: honorifics && Object.freeze(honorifics), why });
const every = (cell) => Object.fromEntries(FIVE.map((k) => [k, cell]));
export const FACES = Object.freeze({
  'the lanista': { south_asian: f('the wrestling master', ['Wrestling Master'], 'with its house, the Wrestling school'), east_asian: f('the master of arms', ['Master of Arms'], 'with its house, the Martial school'), arabic: f('the master of arms', ['Master of Arms'], 'with its house, the School of arms'), steppe: f('the wrestling master', ['Wrestling Master'], 'with its house'), mesoamerican: f('the master of youths', ['Master of Youths'], "with its house, the Warriors' school") },
  'the arena master': { mesoamerican: f('the ballcourt master', ['Ballcourt Master'], 'with its house, the Great ballcourt') },
  'the impresario': { south_asian: f('the master of the hall', ['Master of the Hall'], 'with its house'), arabic: f('the master of the hall', ['Master of the Hall'], 'with its house'), steppe: f('the master of the hall', ['Master of the Hall'], 'with its house'), mesoamerican: f('the master of the hall', ['Master of the Hall'], 'with its house') },
  'the college master': { mesoamerican: f('the master of song', ['Master of Song'], 'with its house, the House of song') },
  'the alewife': { south_asian: f('the palm-wine seller', ['Palm-Wine Seller'], 'with its house (N-11 (b))'), east_asian: f('the wine seller', ['Wine Seller'], 'with its house'), arabic: f('the date-wine seller', ['Date-Wine Seller'], 'with its house'), steppe: f("the mare's-milk seller", ["Mare's-Milk Seller"], 'with its house (N-11 (b))'), mesoamerican: f('the agave-wine seller', ['Agave-Wine Seller'], 'with its house, PROVISIONAL (N-11 (b))') },
  'the vintner': { south_asian: f('the palm-wine maker', ['Palm-Wine Maker'], 'with its house'), mesoamerican: f('the agave-wine maker', ['Agave-Wine Maker'], 'with its house, PROVISIONAL') },
  'the workhouse master': every(f('the labour-house master', ['Labour-House Master'], 'with its house')),
  'the rookery boss': every(f('the loft boss', ['Boss'], 'with its house')),
  'the coaching-inn keeper': { south_asian: f('the relay-inn keeper', null, 'with its house'), east_asian: f('the relay-inn keeper', null, 'with its house'), arabic: f('the relay-inn keeper', null, 'with its house'), steppe: f('the relay-inn keeper', null, 'with its house') },
  'the doge': every(f('the first citizen', ['First Citizen'], '"doge" is one city\'s word (Venice)')),
  'the castellan': { south_asian: f('the keeper of the citadel', ['Keeper of the Citadel'], "the castle's word is Europe's (SOUTH ASIAN BUILD's U3 mechanism)"), east_asian: f('the commandant', ['Commandant'], "EA-4's register (N-8 point 7 (c))"), arabic: f('the keeper of the citadel', ['Keeper of the Citadel'], "the castle's word is Europe's"), steppe: f('the keeper of the citadel', ['Keeper of the Citadel'], "the castle's word is Europe's"), mesoamerican: f('the keeper of the citadel', ['Keeper of the Citadel'], "the castle's word is Europe's") },
  'the hospitaller': every(f(null, ['Keeper of the Sick'], '"Infirmarian" is a monastery\'s office; the pool\'s own plain form')),
  'the musician': every(f(null, ['Musician', 'Singer'], '"Minstrel" and "Bard" are Europe\'s')),
  'the healer': every(f(null, ['Healer'], '"Leech" is medieval English')),
  'the hedge wizard': every(f(null, ['Hedge Wizard'], '"Cunning-Man" is English folk magic')),
  "the lord's appointee": every(f(null, ["Lord's Agent"], '"Bailiff" is an English and Norman office (an estate word, U3\'s kind)')),
  'the steward': every(f(null, ['Steward'], '"Seneschal" is a Norman office')),
  'the mayor': every(f(null, ['Mayor'], '"Lord Mayor" is one city\'s style; the office word itself is EA-4\'s and CULTURES MEASURE 2\'s')),
  'the horse-coper': { south_asian: f('the horse-dealer', ['Horse-Dealer'], '"coper" is English dialect'), east_asian: f('the horse-dealer', ['Horse-Dealer'], '"coper" is English dialect'), arabic: f('the horse-dealer', ['Horse-Dealer'], '"coper" is English dialect'), steppe: f('the horse-dealer', ['Horse-Dealer'], '"coper" is English dialect') },
});
/** Faces named for another unit (the cell says where), not proposed here. */
export const FACES_ELSEWHERE = Object.freeze({
  'the miller': "the mill's face by culture: the South Asian builder's (E-150 (b) U6), after the staple's U6",
  'the abbot': "U1's overlay and door (Head Monk, Head Nun), ruled",
  'the senior abbot': "U1's overlay and door, ruled",
  'the archdruid': "U1's overlay and door (Grove Keeper), ruled",
  'the grove elder': "U1's overlay (Elder), ruled",
  'the bishop': 'CULTURE-TRUE 127 (the chief priest) and U1\'s door, ruled',
  'the dean': 'CULTURE-TRUE 127 (the senior priest), ruled',
  'the priest': "the owner's overlay of 2026-11-08 (WAVE-RULINGS item 14)",
  'the headman': "the owner's overlay of 2026-11-08",
  'the monarch': "the owner's overlay of 2026-11-08",
  'the governor': "the owner's overlay of 2026-11-08; the office words are EA-4's and CULTURES MEASURE 2's",
  'the garrison commander': "the owner's overlay of 2026-11-08",
});

/**
 * THE SIX, read by their own profiles (N-8 point 4 (h): they keep what they print today until this measure is read; the
 * chair rules). Today's neutral labels read true in the Slavic-inspired ("temples or churches") and stay. The Germanic
 * profile names parish observance and saints: its own word is the church's, and putting it back in that one culture is
 * the owner's call under his word of 2026-09-18 (one setting's words on every town), which a per-culture table does not
 * breach. The Latin (formal priesthoods, civic cult), Celtic (sacred enclosures, groves, learned keepers), Norse (formal
 * sanctuaries) and Greek (sanctuaries, oracles, patron cults) profiles are not churches' worlds.
 * @type {Readonly<Record<string, Readonly<Record<string, Cell>>>>}
 */
const OWN_CHURCH = 'the profile\'s own word ("Parish observance ... saints"); the owner\'s word of 2026-09-18 governs, the chair\'s to put to him';
const ROMAN = 'formal priesthoods and civic cult (profile: sacredLife); the overlay\'s Pontifex';
const NORSE_T = 'formal sanctuaries (profile: sacredLife); the overlay\'s Godi';
const GREEK_T = 'sanctuaries and patron cults (profile: sacredLife); the overlay\'s Hierophant';
const CELT = '"sacred enclosures ... formal sanctuaries" (profile: sacredLife)';
const SIX_WORSHIP = (n) => ({ germanic: p(`Churches ${n}`, OWN_CHURCH), latin: p(`Temples ${n}`, ROMAN), celtic: p(`Sacred enclosures ${n}`, CELT), norse: p(`Temples ${n}`, NORSE_T), greek: p(`Temples ${n}`, GREEK_T) });
const WINE = p('Wine house', 'wine, not ale, is this world\'s drink (profile: foodways); the chair\'s word for a house of drink (N-11 (b))');
const ARENA6 = p('Great arena', 'the colosseum is Rome\'s word; "Arena" is a service row');
const ARMS6 = p('School of arms', 'the gladiator is Rome\'s');
export const SIX_HOUSES = Object.freeze({
  'Access to parish church': { germanic: p('Access to a church', OWN_CHURCH), latin: p('Access to a temple', ROMAN), celtic: p('Access to a sacred enclosure', CELT), norse: p('Access to a temple', NORSE_T), greek: p('Access to a temple', GREEK_T) },
  'Parish church': { germanic: p('Church', OWN_CHURCH), latin: p('Temple', ROMAN), celtic: p('Sacred enclosure', CELT + '; "Sanctuary" is a service of the great houses'), norse: p('Temple', NORSE_T), greek: p('Temple', GREEK_T) },
  'Parish churches (2-5)': SIX_WORSHIP('(2-5)'),
  'Parish churches (10-30)': SIX_WORSHIP('(10-30)'),
  'Parish churches (50-100+)': SIX_WORSHIP('(50-100+)'),
  'Cathedral (10,000+ only)': { germanic: p('Cathedral', OWN_CHURCH), celtic: p('Great sanctuary', CELT) },
  'Great cathedral': { germanic: p('Great cathedral', OWN_CHURCH), celtic: p('Grand sanctuary', CELT) },
  "Lord's reeve": { germanic: p("Lord's reeve", 'the reeve is this world\'s own office (Old English); the owner\'s call with the church\'s words') },
  'Village reeve': { germanic: p('Village reeve', 'as the rung above') },
  'Burial grounds and charnel house': { latin: p('Great burial grounds', 'this world burned or laid its dead outside the walls; no charnel house'), celtic: GREAT_BURIAL, norse: GREAT_BURIAL, greek: GREAT_BURIAL },
  'Druid Circle': { germanic: p('Grove Circle', 'the druid is the Celtic world\'s; "wells, groves" (profile)'), latin: p('Grove Circle', 'the druid is the Celtic world\'s; sacred groves'), norse: p('Grove Circle', 'the druid is the Celtic world\'s'), slavic: p('Grove Circle', 'the druid is the Celtic world\'s; springs and groves'), greek: p('Grove Circle', 'the druid is the Celtic world\'s; sacred groves') },
  'Alehouse': { latin: WINE, greek: WINE },
  'Ale house': { latin: WINE, greek: WINE },
  'Market square': { latin: p('Forum', '"civic squares" (profile: scope); the forum was the market'), greek: p('Agora', '"An agora at the centre" (profile: scope)') },
  'Multiple market squares': { latin: p('Forums', 'as the rung below'), greek: p('Agoras', 'as the rung below') },
  'Bardic college': { latin: p('College of music', '"bardic" is the Celtic world\'s'), greek: p('College of music', '"bardic" is the Celtic world\'s') },
  'Gladiatorial school': { germanic: p('Fencing school', 'fencing guilds fought public prize-fights; the gladiator is Rome\'s'), celtic: ARMS6, norse: ARMS6, slavic: ARMS6, greek: p('Wrestling school', 'the wrestling school of the games; the gladiator is Rome\'s') },
  'Colosseum/arena': { germanic: ARENA6, celtic: ARENA6, norse: ARENA6, slavic: ARENA6, greek: ARENA6 },
});
const OWN_FACE = 'with its house: the profile\'s own word; the owner\'s call with the church\'s words';
export const SIX_FACES = Object.freeze({
  'the lanista': { germanic: f('the fencing master', ['Fencing Master'], 'with its house, the Fencing school'), celtic: f('the master of arms', ['Master of Arms'], 'with its house'), norse: f('the master of arms', ['Master of Arms'], 'with its house'), slavic: f('the master of arms', ['Master of Arms'], 'with its house'), greek: f('the wrestling master', ['Wrestling Master'], 'with its house') },
  'the alewife': { latin: f('the wine seller', ['Wine Seller'], 'with its house'), greek: f('the wine seller', ['Wine Seller'], 'with its house') },
  'the rookery boss': Object.fromEntries(SIX.map((k) => [k, f('the loft boss', ['Boss'], 'with its house')])),
  'the doge': { germanic: f('the first citizen', ['First Citizen'], '"doge" is one city\'s word (Venice)'), celtic: f('the first citizen', ['First Citizen'], 'as Germanic'), norse: f('the first citizen', ['First Citizen'], 'as Germanic'), slavic: f('the first citizen', ['First Citizen'], 'as Germanic'), greek: f('the first citizen', ['First Citizen'], 'as Germanic') },
  'the reeve': { germanic: f('the reeve', ['Reeve'], OWN_FACE) },
  'the dean': { germanic: f('the dean', ['Dean'], OWN_FACE) },
  'the bishop': { germanic: f('the bishop', ['Bishop'], OWN_FACE) },
});

/** N-11 point 5 (c): the houses whose name carries an office's or an estate's word take a cell OFFICE in the five, which
 * follows that culture's office register; the six keep today's. */
export const OFFICE_HOUSES = Object.freeze(['Mayor and council', "Lord's steward", "Lord's appointee", 'Noble governor', 'Town hall', 'City hall', 'Royal seat', 'Palace/government complex']);
export const OFFICE_REGISTER = Object.freeze({ east_asian: 'EA-4 (N-8 point 7 (c))', south_asian: "SOUTH ASIAN BUILD 2's U3", arabic: "CULTURES MEASURE 2's", steppe: "CULTURES MEASURE 2's", mesoamerican: "CULTURES MEASURE 2's" });
/** N-11 point 5 (f), the blend's default: the seam's label, save the Druid Circle. */
export const BLEND_CELLS = Object.freeze({ 'Druid Circle': Object.freeze({ to: 'Grove Circle', why: 'the blend\'s default (N-11 (f)): agrees with its keeper\'s title', ruled: true }) });
/** The word a renaming leaves or a new name denies, by family (N-11 point 5 (e)), for the scan's count of towns. */
export const OLD_WORDS = Object.freeze([
  [/^(Access to parish church|Parish church|Parish churches|Cathedral|Great cathedral)/, /\b(church|churches|parish|cathedral|chapel|clergy|bishop|sacrament|consecrated|congregation)\b/i],
  [/^(Burial ground|Graveyard|Parish burial grounds|Burial grounds and charnel house|Cemetery network)$/, /\b(charnel|bones?|buri\w*|grave\w*|consecrated|coffin|tomb\w*|clergyman|congregation)\b/i],
  [/^Druid Circle$/, /\bdruid\w*/i],
  [/^(Alehouse|Ale house)$/, /\b(ale|alehouses?|brew\w*|barley|malt)\b/i],
  [/^Vintner$/, /\b(grapes?|vines?|vineyards?|must)\b/i],
  [/^Coaching inn$/, /\bcoach\w*/i],
  [/^(Market square|Multiple market squares|Daily markets|District markets)/, /\bsquares?\b/i],
  [/^Aqueduct or water system$/, /\baqueducts?\b/i],
  [/^Free company hall$/, /\bfree compan\w*/i],
  [/^Opera house$/, /\bopera\b/i],
  [/^Bardic college$/, /\b(bard\w*|amphitheat\w*)\b/i],
  [/^Gladiatorial school$/, /\b(gladiat\w*|arena)\b/i],
  [/^Colosseum\/arena$/, /\b(gladiat\w*|colosseum)\b/i],
  [/^Workhouse$/, /\bworkhouses?\b/i],
  [/^Rookery$/, /\brook\w*\b/i],
]);
