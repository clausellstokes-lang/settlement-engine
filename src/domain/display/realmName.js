/**
 * realmName.js — A STORED DEFAULT REALM NAME PRINTS PLAIN (point 129).
 *
 * The default name of a new realm is plain "Instant Realm" (composeInstantWorld). A realm
 * saved earlier keeps the default it was saved with, and the stored name is never
 * rewritten here: every place the owner's realm name prints asks this one function, and
 * a stored default prints as "Instant Realm".
 *
 * EXACT FIRST: the exact stored default, compared against the realm's own stored record,
 * prints plain. THEN ONE SHAPE (ruling 129-S4, a deliberate widening for a record that holds
 * nothing to compare, an imported copy above all): the fixed words, one space, one token of a
 * generated default's own alphabet and full length, then zero or more " (imported)" suffixes,
 * and nothing else, prints as the plain words with the same suffixes. Any other name a DM typed
 * prints as typed, whatever it starts with.
 *
 * Pure. Reads by destructure only.
 */

export const PLAIN_REALM_NAME = 'Instant Realm';

/**
 * The one shape a stored default takes: the words, a generated token, then " (imported)" × n.
 * The token holds AT LEAST ONE DIGIT (ruling 129-S16 (2)): an all-letter word of ten or
 * seventeen letters ("Instant Realm northwards") is a name a DM typed and prints as typed.
 */
const STORED_DEFAULT_SHAPE = /^Instant Realm (?=[a-z]*[0-9])(?:[0-9a-z]{10}|[0-9a-z]{17})((?: \(imported\))*)$/;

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
  const shaped = STORED_DEFAULT_SHAPE.exec(stored);
  if (shaped) return `${PLAIN_REALM_NAME}${shaped[1]}`;
  return stored;
}
