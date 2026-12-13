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
const DRINK = {
  south_asian: p('Toddy shop', 'palm toddy, not barley ale, is the village drink'),
  east_asian: p('Wine shop', 'rice wine, not barley ale, is sold by the cup'),
  arabic: p('Date-wine house', 'a home-fermented drink of dates (profile: foodways, dates); ale is another world\'s'),
  steppe: p('Koumiss house', 'fermented mare\'s milk (profile: foodways, fermented drinks)'),
  mesoamerican: p('Pulque house', 'fermented agave sap is that world\'s drink'),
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
  'Opera house': { south_asian: p('Hall of music and dance', 'music-drama and dance under elite patronage; opera is Europe\'s'), arabic: p('Hall of music', 'court music under elite patronage; opera is Europe\'s') },
  'Bardic college': { south_asian: p('College of music', '"bardic" is Celtic; the house is formal musical education'), east_asian: p('College of music', 'as South Asian'), arabic: p('College of music', 'as South Asian'), mesoamerican: p('House of song', 'that world taught song and dance in its own houses of song') },
  'Gladiatorial school': { south_asian: p('Wrestling school', 'wrestlers trained for public bouts; the gladiator is Rome\'s'), east_asian: p('Martial school', 'fighters trained for public display; the gladiator is Rome\'s'), arabic: p('School of arms', 'horsemanship and arms; the gladiator is Rome\'s'), steppe: p('Wrestling school', 'wrestling at the gatherings; the gladiator is Rome\'s'), mesoamerican: p("Warriors' school", 'the young trained as warriors; the gladiator is Rome\'s') },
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
  'the impresario': { south_asian: f('the master of the hall', ['Master of the Hall'], 'with its house'), arabic: f('the master of the hall', ['Master of the Hall'], 'with its house') },
  'the college master': { mesoamerican: f('the master of song', ['Master of Song'], 'with its house, the House of song') },
  'the alewife': { south_asian: f('the toddy seller', ['Toddy Seller'], 'with its house'), east_asian: f('the wine seller', ['Wine Seller'], 'with its house'), arabic: f('the date-wine seller', ['Date-Wine Seller'], 'with its house'), steppe: f('the koumiss maker', ['Koumiss Maker'], 'with its house'), mesoamerican: f('the pulque seller', ['Pulque Seller'], 'with its house') },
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
