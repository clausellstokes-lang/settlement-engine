/**
 * realmName.js — A STORED DEFAULT REALM NAME PRINTS PLAIN (point 129).
 *
 * The default name of a new realm is plain "Instant Realm" (composeInstantWorld). A realm
 * saved earlier keeps the default it was saved with, and the stored name is never
 * rewritten here: every place the owner's realm name prints asks this one function, and
 * a stored default prints as "Instant Realm".
 *
 * EXACT, NEVER A PATTERN: only the exact stored default, compared against the realm's own
 * stored record, prints plain. A name a DM typed prints as typed, whatever it starts with.
 * Where the record holds nothing to compare, the name prints as stored.
 *
 * Pure. Reads by destructure only.
 */

export const PLAIN_REALM_NAME = 'Instant Realm';

/**
 * The realm's name as it prints.
 * @param {unknown} campaign a campaign record (or null)
 * @param {string} [fallback] printed when the campaign has no name
 * @returns {string}
 */
export function realmNameOf(campaign, fallback = '') {
  if (!campaign || typeof campaign !== 'object') return fallback;
  const { name, instantWorld } = /** @type {{ name?: unknown, instantWorld?: unknown }} */ (campaign);
  const stored = typeof name === 'string' ? name : '';
  if (!stored) return fallback;
  const record = instantWorld && typeof instantWorld === 'object'
    ? /** @type {{ seed?: unknown }} */ (instantWorld)
    : {};
  const { seed } = record;
  if ((typeof seed === 'string' || typeof seed === 'number') && String(seed) !== '' && stored === `${PLAIN_REALM_NAME} ${seed}`) {
    return PLAIN_REALM_NAME;
  }
  return stored;
}
