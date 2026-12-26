/**
 * domain/rumors/powersAtOdds.js: WHETHER THE RECORD HOLDS BAD BLOOD BETWEEN TWO POWERS, on any page a reader can turn to: their tie, a conflict
 * its pages list, or, for the faith and those who work magic, the word Hostile on the page Magic. A rumour of bad blood is called false only
 * where none of the three speaks (`townRumors.js`); a pair passed over costs nothing, the draw takes the next.
 *
 * THE FAITH'S WORD IS THE MAGIC PAGE'S OWN (`magicProfile.js`, through the heresy flag it is printed under), read once for a record and only
 * where a pair of the two is asked. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1VoicesRumours.test.js
 */
import { religiousAcceptanceUnderHeresy } from '../facts/heresyStance.js';
import { deriveMagicProfile } from '../magicProfile.js';
import { FAVOUR_OF } from '../voices/personGrounds.js';

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Rec[]} */
const recordsOf = (v) => /** @type {Rec[]} */ ((Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object' && !Array.isArray(x)));
/** @param {unknown} pair @param {string} p @param {string} q @returns {boolean} */
const both = (pair, p, q) => Array.isArray(pair) && pair.map(str).includes(p) && pair.map(str).includes(q);

/** @type {WeakMap<object, boolean>} */ const HOSTILE = new WeakMap();
/** Whether the page Magic says that the faith here is hostile to magic. @param {Rec} s @returns {boolean} */
function faithIsHostile(s) {
  const held = HOSTILE.get(s);
  if (held !== undefined) return held;
  const word = deriveMagicProfile(/** @type {Parameters<typeof deriveMagicProfile>[0]} */ (s))?.religiousAcceptance;
  const hostile = religiousAcceptanceUnderHeresy(s, word) === 'hostile';
  HOSTILE.set(s, hostile);
  return hostile;
}

/** @param {Rec} s the settlement @param {string} p @param {string} q two of its powers, by name @param {boolean} [magicPage] whether the page Magic is asked @returns {boolean} */
export function coldBetween(s, p, q, magicPage = true) {
  const powerStructure = /** @type {Rec} */ (s.powerStructure && typeof s.powerStructure === 'object' ? s.powerStructure : {});
  if (recordsOf(powerStructure.factionRelationships).some((r) => FAVOUR_OF[str(r.type)] === 'cold' && both(r.pair, p, q))) return true;
  if ([...recordsOf(s.conflicts), ...recordsOf(powerStructure.conflicts)].some((c) => both(c.parties, p, q))) return true;
  if (!magicPage) return false;
  const kinds = recordsOf(powerStructure.factions).filter((f) => str(f.faction) === p || str(f.faction) === q).map((f) => str(f.category));
  return kinds.sort().join(' ') === 'magic religious' && faithIsHostile(s);
}
