/**
 * forgedValues.js - the values that generation_completed and neighbour_generated may say of a new settlement, field by field. A value outside its list, such as
 * one an imported file brought, is said as 'other', and never as it was written. The totals hold the same lists
 * (supabase/migrations/262_usage_totals.sql, usage_rows).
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
  // of neighbour_generated
  relationship_type: TIES,
  neighbour_tier: TIERS,
});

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
