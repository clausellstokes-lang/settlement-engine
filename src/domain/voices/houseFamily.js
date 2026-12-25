/**
 * domain/voices/houseFamily.js — A HOUSE'S FAMILY, as the voices' lines are keyed (S-G1; VOICES-LINES' `survey/lines/A-keys.md`
 * §1 and its addendum, as the chair ruled L-1 to L-4: `blades` merged into `watch`; the healer family is `care`, holding the
 * almshouse and the foundling home; the brewery and the brewer are `workshop`; the listening post is `watch`).
 *
 *   houseFamilyOf(inst)   'workshop' | 'market' | 'temple' | 'inn' | 'hall' | 'watch' | 'grain' | 'learning' | 'field' | 'show'
 *                         | 'pit' | 'care' | 'water', or a SILENT family: 'criminal' | 'works' | 'exotic' | 'access'
 *
 * A Government row is the seat's own (`hall`); any other by name first (the rules below, first match wins, in this order),
 * else by the catalogue category. A silent family's
 * card never speaks: a criminal house (no public mouth names it), the works of the place (water, housing, sewers: no
 * keeper), an exotic house (too few to write for), and an "Access to …" row (no house in the place).
 *
 * Pure: no randomness, no clock, no write. Imports nothing.
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */

/** The families a line may be keyed on. */
export const SPEAKING_FAMILIES = Object.freeze(['workshop', 'market', 'temple', 'inn', 'hall', 'watch', 'grain', 'learning',
  'field', 'show', 'pit', 'care', 'water']);
/** The families whose cards stay the surveyor's alone. */
export const SILENT_FAMILIES = Object.freeze(['criminal', 'works', 'exotic', 'access']);
/**
 * Named groups of the speaking families, for a reader that asks "is this house's family one of these?" (the liar's way
 * through their own house, the chair's reading V-1 (b): `voicePlan.js :: liarOf`). A family is the voices' own key of a
 * house, read here, its home (V-7 (2), (4)): never a name test of a defence, market or faith fact.
 */
export const FAMILY_GROUPS = Object.freeze({
  /** a house of office: the seat's own hall, the watch */
  office: Object.freeze(['hall', 'watch']),
  /** a house of a stall or a bench, whose keeper sells or makes with their own hands */
  handed: Object.freeze(['market', 'workshop']),
  /** a house whose people go armed */
  arms: Object.freeze(['watch']),
  /** a house of faith, care or learning */
  faith: Object.freeze(['temple', 'care', 'learning']),
  /** a house of trade: a front's honest face */
  trade: Object.freeze(['market', 'inn', 'workshop', 'grain', 'pit', 'water']),
});

/**
 * THE LIAR's CRIMINAL HOUSE, BY ITS KIND (the chair's ruling on V-7 (4) (b), 22:34 UTC 2026-11-28): the Criminal catalogue's
 * houses (`data/institutionalCatalog.js`, shelf `Criminal`), by catalogue id, to the seven kinds a liar's line may be keyed
 * on. Exact, never a name test: a DM's rename keeps the house's id and so its lie; a DM's own criminal house, and a
 * catalogue house listed with no kind here (an outlaw shelter, a bandit affiliate, front businesses, a kidnapping ring, a
 * trafficking network), give none. It answers every catalogue house exactly as the name rules it replaced did
 * (`tests/domain/voices/voicesLiarKind.test.js` keeps those rules as its oracle).
 * @type {Readonly<Record<string, string>>}
 */
export const CRIMINAL_KINDS = Object.freeze({
  smuggling_waypoint: 'smuggling', smuggling_operation: 'smuggling', smuggling_network: 'smuggling',
  black_market: 'blackmarket', black_market_bazaar: 'blackmarket',
  local_fence: 'theft', fence_word_of_mouth: 'theft', thieves_guild_chapter: 'theft', thieves_guild_powerful: 'theft',
  whisper_market: 'secrets', rookery: 'secrets', // a loft of unsigned messages, as its own page describes it
  contract_killer: 'killing', assassins_guild: 'killing',
  street_gang: 'extortion', multiple_criminal_factions: 'extortion',
  underground_network: 'tunnels', underground_city: 'tunnels',
});

/** The Criminal catalogue's own names (lower case) to their ids: read only where a house holds no id on the roster. */
const CRIMINAL_CATALOGUE_IDS = Object.freeze(/** @type {Record<string, string>} */ ({
  'local fence': 'local_fence', 'fence (word of mouth)': 'fence_word_of_mouth', 'outlaw shelter': 'outlaw_shelter',
  'bandit affiliate': 'bandit_affiliate', 'smuggling waypoint': 'smuggling_waypoint', 'smuggling operation': 'smuggling_operation',
  'smuggling network': 'smuggling_network', 'street gang': 'street_gang', 'multiple criminal factions': 'multiple_criminal_factions',
  "thieves' guild chapter": 'thieves_guild_chapter', "thieves' guild (powerful)": 'thieves_guild_powerful',
  'front businesses': 'front_businesses', 'underground network': 'underground_network', 'underground city': 'underground_city',
  rookery: 'rookery', 'whisper market': 'whisper_market', 'black market': 'black_market', 'black market bazaar': 'black_market_bazaar',
  'contract killer': 'contract_killer', "assassins' guild": 'assassins_guild', 'kidnapping ring': 'kidnapping_ring',
  'human trafficking network': 'human_trafficking_network',
}));

/**
 * The kind of a criminal house: by its catalogue id; by its exact catalogue name only where it holds no id. Null for a
 * house with no kind (fail-closed: the liar's own house's line alone).
 * @param {string | null | undefined} catalogId the house's id on the live roster, if it holds one
 * @param {string | null | undefined} name the house's name, read only where it holds no id
 * @returns {string | null}
 */
export function criminalKindOf(catalogId, name) {
  const id = catalogId || (Object.hasOwn(CRIMINAL_CATALOGUE_IDS, String(name || '').trim().toLowerCase())
    ? CRIMINAL_CATALOGUE_IDS[String(name || '').trim().toLowerCase()] : '');
  return id && Object.hasOwn(CRIMINAL_KINDS, id) ? CRIMINAL_KINDS[id] : null;
}

/** @type {ReadonlyArray<readonly [string, RegExp]>} by name, first match wins */
const BY_NAME = Object.freeze([
  ['access', /^access to /i],
  ['works', /dwellings|housing|water source|sewage|aqueduct|water infrastructure|water system/i],
  ['care', /hospital|apothecar|midwife|healer|alchemist|almshouse|foundling/i],
  // two rows of one family, so no alternation mixes an arcane token with an ambiguous one (the arcane census's rule,
  // tests/lint/arcaneClassifierCensus.walker.test.js; V-7 (1)): the same family either way, first match unchanged
  ['learning', /library|sage|scribe|printing|cartographer|chronicler|academy/i],
  ['learning', /wizard|mage|enchanter|planar|teleportation/i],
  ['watch', /watch\b|garrison|militia|levy|walls|citadel|barracks|warden|palisade|earthworks|gates|fortification|listening post|mercenar|free company|hired blades|adventurer|hireling|veteran/i],
  ['temple', /church|cathedral|monaster|friary|shrine|grove|burial|graveyard|cemetery|charnel|priest|druid/i],
  ['pit', /\bmine\b|quarry|salt works|peat|charcoal|woodcutter|sawmill|smelter/i],
  ['grain', /\bmills?\b|baker|granar|root cellar|maltster/i],
  ['water', /fish|landing|docks|harbour|ferry|boatyard|shipyard|barge/i],
  ['field', /farm|grazing|shepherd|dairy|beekeeper|hunter|wildfowler|beast trainer|furrier/i],
  ['show', /theat|arena|colosseum|fighting pit|gladiator|gambling|performer|musician|bardic|brothel|red light|opera|fortune teller/i],
  ['market', /market|fair|merchant|warehouse|auction|bank|money changer|\bmint\b|assay|customs|pawnbroker|exchange|trade center|supply/i],
  ['inn', /\binns?\b|tavern|alehouse|ale house|bathhouse|stable|post relay|toll bridge|carrier|caravanserai|waystation|caravaneer|coaching|pack animal/i],
  ['hall', /\bhall\b|court|prison|stocks|workhouse|crier|palace|reeve|steward|elder|headman|council|mayor|governor|administration|assembly|royal seat|oligarchy|appointee/i],
]);

/** @type {Readonly<Record<string, string>>} the catalogue category's family, where no name rule answers */
const BY_CATEGORY = Object.freeze({
  Economy: 'market', Crafts: 'workshop', Religious: 'temple', Government: 'hall', Infrastructure: 'hall', Defense: 'watch',
  Adventuring: 'watch', Entertainment: 'show', Magic: 'learning', Criminal: 'criminal', Exotic: 'exotic',
});

/**
 * A house's family. A criminal or exotic house is silent by its category before any name is read.
 * @param {{ name?: unknown, category?: unknown } | null | undefined} inst
 * @returns {string | null} null for no house
 */
export function houseFamilyOf(inst) {
  if (!inst || typeof inst !== 'object') return null;
  const category = typeof inst.category === 'string' ? inst.category : '';
  if (category === 'Criminal') return 'criminal';
  if (category === 'Exotic') return 'exotic';
  if (category === 'Government') return 'hall'; // the seat's own forms ("Merchant oligarchy", "Guild consortium")
  const name = typeof inst.name === 'string' ? inst.name : '';
  for (const [family, re] of BY_NAME) if (re.test(name)) return family;
  return Object.hasOwn(BY_CATEGORY, category) ? BY_CATEGORY[category] : 'workshop';
}
