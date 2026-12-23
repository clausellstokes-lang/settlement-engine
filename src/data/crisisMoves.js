/**
 * data/crisisMoves.js: WHO MOVES IN A CRISIS (the owner, 2026-12-23: "all powers come from contributions by institutions"; in a siege
 * "some or all of the institutions, or the relevant institutions, take their contributions from someplace else and give it to the
 * military"; in a famine "some of the current institutions decided to give more weight to the grain holders").
 *
 * A crisis adds nothing to any power. Each house of the place answers for itself (`domain/institutions/crisisMoves.js`): whether it moves
 * a part of its backing, how large a part, and, where a crisis has two sides, to which. How far the place as a whole rallies comes first
 * (the owner, the same night: "in some scenarios it may make sense" that "everyone supports the military vs a select few"). This leaf holds
 * the tables of that answer.
 *
 *   `HOUSE_GROUPS`   the houses by the work they do, by the family keys of the backing catalogue (`institutionBacking.js`);
 *   `CRISIS_MOVES`   for each crisis its sides: the power a house moves to, the groups whose work stands close to the crisis and those it
 *                    touches. Every other house moves seldom and little;
 *   `CRISIS_NEED`    for each crisis what a place holds to meet it, and how far it can carry everyone;
 *   `NEARNESS`       how close the work stands, as a house's score counts it.
 *
 * A house never moves more than half, never the part it owes Organized Crime, and no house moves to a power that works in secret.
 * The figures are the chair's judgement; the history behind the lines is named beside them. Pure data.
 */

/** @typedef {keyof typeof HOUSE_GROUPS} HouseGroup */

/** The houses by the work they do. */
export const HOUSE_GROUPS = Object.freeze({
  land: ['Subsistence farming', 'Common grazing land', 'Shepherd', 'Dairy farmer', 'Beekeeper', 'Peat cutter', 'Vintner'],
  wood: ["Woodcutter's camp", 'Charcoal burner', 'Sawmill (commercial)'],
  game: ["Hunter's lodge", 'Wildfowler', "Furrier's district", "Warden's Lodge"],
  fish: ["Fisher's landing", 'Fishmonger', 'Fish market'],
  store: ['Town granary', 'Communal root cellar', 'Mills (2-5)', 'Bakers (5-15)'],
  food: ['Maltster', 'Brewery', 'Butchers (3-8)'],
  trade: ['Weekly market', 'Multiple market squares', 'Major annual fairs', 'International trade center', 'Merchant guilds (3-8)', 'Warehouse district', 'Auction house', 'Luxury goods quarter', 'Merchant oligarchy'],
  money: ['Money changers', 'Pawnbroker', 'Assay office', 'Mint (official)'],
  toll: ['Customs house', 'Toll bridge', "Harbour master's office", 'River ferry', 'Post relay station'],
  inns: ['Inns and taverns (district)', 'Alehouse', 'Coaching inn', 'Caravanserai'],
  carriage: ["Caravan masters' exchange", "Carriers' hiring hall", 'Pack animal trader', 'Stable district', 'Beast trainers'],
  water: ['River boatyard', 'Shipyard', 'Barge and river transport company', 'Docks/port facilities'],
  dig: ['Mine', 'Stone quarry', 'Salt works', 'Smelter'],
  arms: ['Blacksmiths (3-10)', 'Specialized metalworkers', 'Bowyers & fletchers (guild)', 'Tanners', 'Tanner (established)', 'Ropemaker'],
  build: ['Carpenters (5-15)', 'Thatcher', 'Brickmaker', 'Potter', 'Cooper'],
  cloth: ['Weavers/Textile workers', 'Fuller', 'Dyer', "Tailor's guild", "Cobbler's guild"],
  fine: ['Jeweller', 'Chandler', 'Glassmakers', 'Woodcarver'],
  guilds: ['Craft guilds (5-15)', 'Guild consortium'],
  healing: ['Small hospital', 'Healer (divine, 1st level)', 'Midwife', 'Apothecary district', 'Public bathhouse'],
  charity: ['Almshouse', 'Foundling home', 'Monastery or friary', 'Workhouse'],
  worship: ['Wayside shrine', 'Access to parish church', 'Priest (resident)', 'Cathedral (10,000+ only)', 'Burial ground', 'Druid Circle', 'Elder Grove Council'],
  rule: ['Informal elder consensus', 'Head-of-household consensus', 'Household elder', 'Village headman', 'City administration', 'Village elder', 'Mayor and council', 'City-state government', 'Democratic assembly', 'Town crier', 'City hall'],
  lords: ["Lord's reeve", "Lord's steward", 'Royal seat', 'Palace/government complex'],
  law: ['Courthouse', 'Small prison/stocks', 'Village scribe'],
  walls: ['Palisade or earthworks', 'Gates (if walled)', 'Citizen militia', 'Village watch', 'Barracks', 'Citadel', 'Mercenary quarter', "Veteran's lodge"],
  lore: ['Great library', 'Printing house', "Sage's quarter", "Cartographer's workshop", "Chroniclers' exchange", 'Bardic college'],
  magic: ["Wizard's tower", "Mages' guild", 'Academy of magic', "Enchanter's shop", 'Scroll scribe', 'Teleportation circle', 'Planar embassy', 'Golem workforce', 'Undead labor', 'Message network (high magic)', 'Airship docking (high magic)', 'Planar traders', 'Dream parlors (high magic)', 'Alchemist quarter'],
  adventure: ["Adventurers' charter hall", 'Hireling hall', 'Hired blades', 'Dungeon delving supply district'],
  pleasure: ['Theaters', 'Opera house', 'Gladiatorial school', 'Colosseum/arena', 'Fighting pits'],
  bondage: ['Slave market', 'Slave market district'],
});

/**
 * @typedef {Object} CrisisSide
 * @property {string} to        a kind of power (the backing catalogue's), `own`, the power this crisis raised of its own (`POWERS_OF_CRISIS`),
 *   or `any`, a power another house of the place backs by its nature, picked by the dice
 * @property {string} [from]    the one kind the part is taken from; without it, all the house backs in proportion
 * @property {boolean} [alone]  the side stands only where the crisis raised no power of its own
 * @property {ReadonlyArray<string>} close    groups (or single family keys) whose work stands close to the crisis
 * @property {ReadonlyArray<string>} touched  those it touches
 */
/** @param {string} to @param {string[]} close @param {string[]} touched @param {{ from?: string, alone?: boolean }} [more] @returns {Readonly<CrisisSide>} */
const side = (to, close, touched, more = {}) => Object.freeze({ to, close: Object.freeze(close), touched: Object.freeze(touched), ...more });

/**
 * WHO MOVES, AND TO WHOM. One side: whoever moves goes there. Two: the dice pick, weighted by where the house's work stands closest.
 * @type {Readonly<Record<string, ReadonlyArray<Readonly<CrisisSide>>>>}
 */
export const CRISIS_MOVES = Object.freeze({
  // The guilds and quarters of a medieval town manned its walls and kept its towers; smiths, carts and those who know the land serve a defence
  // first, and a church's tower is its lookout and its bells the alarm.
  under_siege: [side('military', ['arms', 'carriage', 'game', 'land', 'adventure', 'walls', 'build'], ['inns', 'store', 'food', 'guilds', 'dig', 'wood', 'water', 'fish', 'healing', 'charity', 'worship'])],
  wartime: [side('military', ['arms', 'carriage', 'adventure', 'walls', 'Shipyard'], ['inns', 'store', 'build', 'cloth', 'game', 'water', 'dig', 'land'])],
  monster_pressure: [side('military', ['game', 'land', 'adventure', 'walls'], ['wood', 'dig', 'carriage', 'arms', 'fish', 'inns'])],
  // Bequests made the charities rich in 1348, and the brotherhoods of the trades buried their own. What backs Religion already has nothing to move.
  plague_onset: [side('religious', ['healing', 'charity', 'law'], ['inns', 'guilds', 'trade'])],
  // In 1315 to 1317 those who held grain held it back, and everyone else had to come to them.
  famine: [side('own', ['store', 'land'], ['fish', 'food', 'trade', 'water', 'carriage', 'toll'])],
  // The creditors of a state sat where its customs were taken.
  indebted: [side('own', ['toll', 'money', 'trade'], ['water', 'dig', 'guilds', 'lords', 'City administration', 'store'])],
  occupied: [side('own', ['walls', 'inns', 'toll', 'carriage', 'store'], ['arms', 'trade', 'law', 'water', 'pleasure', 'rule'])], // its soldiers sit in the barracks and at the gates
  slave_revolt: [
    side('own', ['bondage', 'dig', 'Docks/port facilities', 'land'], ['store', 'build', 'pleasure', 'cloth', 'inns', 'Workhouse']),
    side('military', ['lords', 'walls'], ['trade', 'law', 'money']),
  ],
  insurgency: [
    side('own', ['inns', 'Printing house', 'guilds'], ['cloth', 'water', 'carriage', 'land', 'trade', 'worship']),
    side('military', ['walls', 'law'], ['lords', 'money', 'rule']),
  ],
  // The trades pressed for the new faith from below, the council and the court for one of their own from above.
  religious_conversion: [
    side('own', ['worship', 'charity'], ['guilds', 'cloth', 'lore', 'healing']),
    side('religious', ['worship', 'charity'], ['lords', 'rule']),
    side('religious', ['rule', 'law', 'lords'], ['guilds', 'trade', 'walls'], { alone: true }),
  ],
  mass_migration: [
    side('own', ['inns', 'Docks/port facilities', 'build', 'Workhouse'], ['land', 'store', 'trade', 'cloth', 'carriage']),
    side('merchant', [], ['carriage', 'water', 'inns', 'money'], { alone: true }), // where people leave, those who buy up what they leave
  ],
  succession_void: [side('noble', ['lords'], ['law', 'money', 'pleasure', 'arms', 'land', 'carriage', 'rule'])],
  politically_fractured: [side('any', ['rule', 'law', 'toll', 'walls'], ['guilds', 'trade', 'worship', 'lords'])],
  recently_betrayed: [
    side('military', ['walls', 'law'], ['arms', 'adventure'], { from: 'government' }),
    side('religious', ['rule', 'charity'], ['law', 'healing'], { from: 'government' }),
  ],
  infiltrated: [], // nobody in the place knows
});

/**
 * THE CRISES THAT ARE NOT THE RULER'S DOING. A place does not turn on whoever rules it because an enemy stands at its gates: the contest for the
 * seat asks how far they were trusted before it came (`factionDynamics.js :: trustInTheContest`), and a house may turn to them instead of the power
 * the crisis calls for. In the others the ruler's standing of today counts, and nobody rallies behind them.
 */
export const NOT_THE_RULERS_DOING = Object.freeze(['under_siege', 'wartime', 'monster_pressure', 'plague_onset', 'famine', 'mass_migration', 'religious_conversion', 'slave_revolt']);

/** The power a crisis calls for always comes to throw weight: one of the three strongest, and at least this part of the ruler's strength. */
export const FLOOR_OF_A_RISE = Object.freeze({ place: 3, ofTheRuler: 0.5 });

/** @typedef {'close' | 'touched' | 'other'} MoveGrade */
/** HOW CLOSE THE WORK STANDS, as a house's score counts it: two, one, nought. @type {Readonly<Record<MoveGrade, number>>} */
export const NEARNESS = Object.freeze({ close: 2, touched: 1, other: 0 });

/**
 * WHAT MEETS A CRISIS. The groups that serve a place against it, and the part of all its houses they usually make up: with less of them than
 * usual the place needs more of the others, with more of them fewer. `everyone`: the crisis stands at every door, and can carry the whole
 * place; the others stay the concern of those who deal with them.
 * @type {Readonly<Record<string, Readonly<{ groups: ReadonlyArray<string>, usual: number, everyone?: boolean }>>>}
 */
export const CRISIS_NEED = Object.freeze({
  under_siege: { groups: ['walls', 'adventure', 'store'], usual: 0.18, everyone: true },
  wartime: { groups: ['walls', 'adventure', 'arms'], usual: 0.18 },
  monster_pressure: { groups: ['walls', 'adventure', 'game'], usual: 0.12, everyone: true },
  plague_onset: { groups: ['healing', 'charity'], usual: 0.06 }, // it reaches everyone, but not everyone looks to the church for help
  famine: { groups: ['store', 'fish', 'food'], usual: 0.1, everyone: true },
  indebted: { groups: ['money', 'toll', 'trade'], usual: 0.15 },
  occupied: { groups: ['walls', 'adventure'], usual: 0.12, everyone: true },
  slave_revolt: { groups: ['walls', 'law', 'lords'], usual: 0.15 },
  insurgency: { groups: ['walls', 'law'], usual: 0.15 },
  religious_conversion: { groups: ['worship', 'charity'], usual: 0.12 },
  mass_migration: { groups: ['inns', 'build', 'charity', 'store'], usual: 0.18 },
  succession_void: { groups: ['lords', 'rule', 'law'], usual: 0.15 },
  politically_fractured: { groups: ['rule', 'law'], usual: 0.12 },
  recently_betrayed: { groups: ['walls', 'law'], usual: 0.15 },
});

/**
 * THE POWERS A CRISIS RAISES OF ITS OWN, by the names the crisis step pushes them with (`power/stressFactions.js`). None that works in
 * secret stands here.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const POWERS_OF_CRISIS = Object.freeze({
  famine: ['Grain Holders'],
  indebted: ["Creditor's Representative"],
  religious_conversion: ['New Faith Community', 'Reform Congregation'],
  mass_migration: ["Newcomers' Settlement"],
  slave_revolt: ['Revolt Leadership'],
  insurgency: ["People's Council", 'Reform Movement', "Commons' Reform Assembly", "Journeymen's League", 'Loyalist Noble Opposition', "Reform Stewards' Coalition"],
  occupied: ['Occupation Authority', 'The Occupiers'],
});

/** The crises whose own power stands by what is given to it, so that one house always gives: an occupier brings soldiers of its own. */
export const ALWAYS_BACKED = Object.freeze(['famine', 'indebted', 'religious_conversion', 'mass_migration', 'slave_revolt', 'insurgency']);
