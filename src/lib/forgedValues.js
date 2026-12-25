/**
 * forgedValues.js - the values that generation_completed and neighbour_generated may say of a new settlement, field by field. A value outside its list, such as
 * one an imported file brought, is said as 'other', and never as it was written. The totals hold the same lists
 * (supabase/migrations/262_usage_totals.sql, usage_rows). Beside them the codes of settlement_measured (balanceCodes.js).
 * @enforced-by tests/lib/forgedValues.test.js
 */

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const TIES = ['neutral', 'trade_partner', 'allied', 'patron', 'client', 'rival', 'cold_war', 'hostile', 'criminal_network'];

/** The property of the event, and the values it may have. @type {Readonly<Record<string, readonly string[]>>} */
export const FORGED_VALUES = Object.freeze({
  tier: TIERS,
  culture: ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek', 'west_african', 'east_african', 'mixed'],
  terrainType: ['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert'],
  tradeRouteAccess: ['road', 'river', 'port', 'crossroads', 'mountain_pass', 'isolated'],
  magicLevel: ['none', 'low', 'medium', 'high'],
  monsterThreat: ['heartland', 'frontier', 'plagued'],
  prosperity: ['Subsistence', 'Struggling', 'Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy'],
  neighbour_relationship_type: TIES,
  age: ['new', 'under_50', '50_to_199', '200_to_499', '500_or_more'],
  content: ['heroic', 'grounded', 'grim', 'custom'],
  neighbour: ['yes', 'no'],
  resources: ['chosen', 'left'],
  // of neighbour_generated
  relationship_type: TIES,
  neighbour_tier: TIERS,
});

const SHARES = ['none', 'under_10', '10_to_24', '25_to_49', '50_or_more'];
const COUNTS = ['none', '1', '2', '3_to_5', '6_or_more'];
/**
 * What settlement_measured says of how a settlement stands: its fields in the order the staff page prints them, each with its codes from low
 * to high. @type {Readonly<Record<string, readonly string[]>>}
 */
export const BALANCE_VALUES = Object.freeze({
  dearer: SHARES,
  cheaper: SHARES,
  top_price: ['less', 'usual', 'quarter_more', 'half_more', 'double', 'triple'],
  stopped: COUNTS,
  short: COUNTS,
  bought: COUNTS,
  prosperity: FORGED_VALUES.prosperity.map((word) => word.toLowerCase()),
  health: ['critical', 'vulnerable', 'strained', 'stable'],
  food: ['deficit_active_famine', 'deficit', 'import_dependent', 'pressured', 'secure', 'surplus'],
  safety: ['desperate', 'critical', 'volatile', 'dangerous', 'unsafe', 'strained', 'restricted', 'suspicious', 'moderate', 'controlled', 'tense', 'quarantined', 'safe', 'very_safe'],
  defence: ['undefended', 'vulnerable', 'lightly_defended', 'defensible', 'well_defended', 'fortress'],
  legitimacy: ['legitimacy_crisis', 'contested', 'tolerated', 'approved', 'endorsed'],
  strongest: ['government', 'noble', 'military', 'merchant', 'religious', 'criminal', 'arcane', 'craft', 'labor', 'outsider', 'occupation', 'civic', 'other'],
  lead: ['level', 'slight', 'clear', 'far', 'alone'],
  unity: ['loses', 'even', 'gains'],
  conflicts: COUNTS,
});
/** When a settlement is measured: when it is forged, and at a Save that changed it. */
export const BALANCE_MOMENTS = Object.freeze(['forged', 'changed']);

/**
 * The same properties with every value outside its list said as 'other'; one that is empty stays empty.
 * @template {Record<string, any>} T
 * @param {T} props
 * @returns {T}
 */
export function withKnownValues(props) {
  /** @type {Record<string, any>} */
  const out = { ...props };
  for (const [field, known] of Object.entries(FORGED_VALUES)) {
    if (out[field] && !known.includes(out[field])) out[field] = 'other';
  }
  return /** @type {T} */ (out);
}

/** The fields a person can set by hand, in the order in which a combination is written in the totals (262, kind 'combo'). */
export const CHOSEN_FIELDS = Object.freeze(['size', 'culture', 'terrain', 'trade_route', 'crisis', 'monsters', 'magic', 'priorities', 'age', 'content', 'neighbour', 'resources']);
/** The sliders of the priorities, all at 50 until one is moved. */
const SLIDERS = Object.freeze(['priorityEconomy', 'priorityMilitary', 'priorityReligion', 'priorityCriminal', 'priorityMagic']);

/** A setting that is neither empty nor left to chance. @param {unknown} v */
const set = (v) => typeof v === 'string' && v !== '' && v !== 'auto' && !v.startsWith('random');

/**
 * The fields a person set by hand, read from the settings as they were sent to the forge: a setting left on its random word or on its
 * default is not among them.
 * @param {Record<string, any>|null|undefined} sent the settings the forge was handed; they still hold the random words
 * @param {{ size?: unknown, rolledSliders?: boolean|null }} [asked] size: as the form held it, since an account that cannot forge
 *   every size has a random one aimed before it is sent; rolledSliders: false where the priorities were set by hand
 * @returns {string[]}
 */
export function chosenFields(sent, { size, rolledSliders } = {}) {
  const c = sent || {};
  const noMagic = c.magicExists === false;
  /** @type {Record<string, boolean>} */
  const by = {
    size: set(size), culture: set(c.culture), terrain: set(c.terrainOverride), trade_route: set(c.tradeRouteAccess),
    crisis: c.selectedStressesRandom === false, monsters: set(c.monsterThreat), magic: noMagic,
    // "No" to magic puts its slider at 0, which is no choice of priorities
    priorities: c._randomizePriorities !== true
      && (rolledSliders === false || SLIDERS.some((k) => c[k] != null && c[k] !== 50 && !(noMagic && k === 'priorityMagic'))),
    age: set(c.settlementAgeMode), content: set(c.contentProfile) && c.contentProfile !== 'grounded',
    neighbour: !!c._importedNeighbor, resources: c.nearbyResourcesRandom === false,
  };
  return CHOSEN_FIELDS.filter((field) => by[field]);
}

/**
 * The settings of a forge as codes, for one that failed: there is no settlement then to say its values. A setting left to
 * chance is left out, and so is everything a person typed (a name, a population, the years).
 * @param {Record<string, any>|null|undefined} sent the settings the forge was handed
 * @param {{ size?: unknown, rolledSliders?: boolean|null, crises: readonly string[] }} asked `crises`: the kinds of crisis there are
 * @returns {Record<string, any>}
 */
export function saidOfSettings(sent, { crises, ...asked }) {
  const c = sent || {};
  const chosen = chosenFields(c, asked);
  /** @param {string} field @param {unknown} value */
  const kept = (field, value) => (chosen.includes(field) ? value : undefined);
  const said = withKnownValues({
    tier: asked.size === 'custom' ? undefined : kept('size', c.settType), culture: kept('culture', c.culture), terrainType: kept('terrain', c.terrainOverride),
    tradeRouteAccess: kept('trade_route', c.tradeRouteAccess), monsterThreat: kept('monsters', c.monsterThreat), magicLevel: kept('magic', 'none'),
    content: c.contentProfile || 'grounded', neighbour: c._importedNeighbor ? 'yes' : 'no', resources: c.nearbyResourcesRandom === false ? 'chosen' : 'left',
    crises: kept('crisis', (Array.isArray(c.selectedStresses) ? c.selectedStresses : []).filter((/** @type {string} */ kind) => crises.includes(kind))),
    chosen,
  });
  return Object.fromEntries(Object.entries(said).filter(([, value]) => value !== undefined));
}

/** A settlement's age as a band; the years themselves are never said. @param {unknown} years @returns {string|undefined} */
export function ageBand(years) {
  if (typeof years !== 'number' || !Number.isFinite(years) || years < 0) return undefined;
  return years < 1 ? 'new' : years < 50 ? 'under_50' : years < 200 ? '50_to_199' : years < 500 ? '200_to_499' : '500_or_more';
}

/**
 * What generation_completed says beside the values: the values it did not say before, and which fields were chosen.
 * @param {any} settlement
 * @param {Record<string, any>|null|undefined} sent
 * @param {{ size?: unknown, rolledSliders?: boolean|null, free: boolean, traits?: boolean }} asked free: whether the person
 *   may set anything; a signed-out visitor's forge is all left to chance, its size included. traits: the size, the culture and the terrain
 *   are those rolled for a settlement named before it was forged
 * @returns {Record<string, any>}
 */
export function saidOfChoices(settlement, sent, asked) {
  return {
    ...withKnownValues({
      age: ageBand(settlement?.history?.age), content: sent?.contentProfile || 'grounded',
      neighbour: sent?._importedNeighbor || settlement?.neighborRelationship ? 'yes' : 'no', resources: sent?.nearbyResourcesRandom === false ? 'chosen' : 'left',
    }),
    chosen: asked.free ? chosenFields(sent, asked).filter((field) => !(asked.traits && ['size', 'culture', 'terrain'].includes(field))) : [],
  };
}
