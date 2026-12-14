/**
 * domain/voices/bonds.js: THE BONDS OF THE HEART, ONE DOOR (the owner's words of 2026-12-14: "lovers, spouses ... peppered
 * in there but more rare", "not everyone has a spouse", "some could be ex-spouses as well", "you could have a current spouse
 * and an ex spouse in one character"; ruled N-107 point 2 and N-108 point 1; START-PEOPLE-VOICES-2 (k) to (q); PEOPLE
 * VOICES 2).
 *
 * THE DOOR'S FACE, for every reader (the card's line, the hearth's quotes, RUMORS 1's whispers):
 *   bondsOf(settlement)   Map<person id, Bonds>, ONLY those who hold a bond; one who is absent holds none
 *     Bonds = { present: Bond | null, past: Bond | null }
 *     Bond  = { kind, other }   present kinds: 'wed', 'courting' (openly); past kinds: 'former' (a former spouse), 'late'
 *             (a spouse who died); `other` is the other person's id on the roster, or null where the roster does not name
 *             them (a late spouse is never on the roster)
 *   bondLineOf(settlement, npc)   the bond as one short line of a card ("Married to Tobin.", "Widowed.", ...), or null
 *
 * HELD AS THE ROOTS ARE (N-95): one keyed function over the whole town at view time, from facts fixed at birth (each
 * person's id, name, stored age band, stored gender, stored secret, the stored ties), nothing stored, no birth moved. THE
 * SAME PERSON IN THE SAME TOWN ALWAYS HAS THE SAME BONDS, AND THE OTHER AGREES: a named pair is written to both at once.
 * THE READERS' RECORD DEALS NO BONDS OF ITS OWN (PLAYERS GAIN BUILD 4, unit 2b; T-16 point 2 (e)): every draw here decides
 * a fact (who holds a bond, of which kind, and with whom), and every one stands on the stored seed through the one door
 * (`display/seedDraw.js`), which the served record does not carry; A RECORD THAT HOLDS NO SEED DEALS NO BONDS, ON ANY PAGE.
 * PEPPERED: most people hold none (`BONDS_TUNING`, the owner's to sign). A person holds at most one present bond and at
 * most one past bond, each drawn apart, so one may hold a spouse and a former spouse.
 * A NAMED PAIR'S BOUNDS: both grown (by the stored age band's lower year); no family name in common; no stored family tie
 * between them; a PRESENT pair holds no stored tie of rival or enemy between them (a FORMER pair may); most pairs are a man
 * and a woman by their stored genders, about one in ten of one gender. ONE WHOSE STORED SECRET IS OF THE HEART OR OF THE
 * FAMILY HOLDS NO BOND (a secret is no subject, and no bond speaks beside it). A SECRET IS NO SUBJECT: no bond is read
 * from a secret.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicesBonds.test.js + tests/security/peopleLinesSite.test.jsx
 */
import { seedDrawOf } from '../display/seedDraw.js';
import { GROWN_AT, ageLowerOf, familyNameOf } from './roots.js';

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * THE BONDS' TUNING, THE OWNER'S TO SIGN (its register row is NAMED, not written).
 *   bands       by the stored age band's lower year (the first band whose `upTo` reaches it): `present` the chance of a
 *               present bond, `courting` of that, the share that is courting; `past` the chance of a past bond, `late` of
 *               that, the share that is a late spouse. The young court, the old are widowed.
 *   named       the share of present bonds, and of former spouses, that are with a person of the roster
 *   sameGender  the share of named pairs of one gender
 */
export const BONDS_TUNING = Object.freeze({
  bands: Object.freeze([
    Object.freeze({ upTo: 24, present: 0.14, courting: 0.7, past: 0.01, late: 0 }),
    Object.freeze({ upTo: 39, present: 0.18, courting: 0.2, past: 0.05, late: 0.25 }),
    Object.freeze({ upTo: 54, present: 0.17, courting: 0.06, past: 0.09, late: 0.45 }),
    Object.freeze({ upTo: 999, present: 0.12, courting: 0.03, past: 0.15, late: 0.75 }),
  ]),
  named: 0.5,
  sameGender: 0.1,
});

/** A stored secret of the heart or of the family: such a person holds no bond. */
const HEART_SECRET = /\b(?:spouse|husband|wife|wives|lovers?|affair|love[sd]?|married|marriage|marry|wed|wedding|betroth\w*|mistress|courting|sweetheart|child|children|son|sons|daughters?|bastard|heirs?|siblings?|brothers?|sisters?|mother|father|parents?|family|kin|foundlings?|widow\w*)\b/i;
/** @param {Record<string, unknown>} npc @returns {boolean} */
export function secretIsOfHeart(npc) {
  const s = npc?.secret;
  const text = s && typeof s === 'object' ? `${str(/** @type {{ what?: unknown }} */ (s).what)} ${str(/** @type {{ stakes?: unknown }} */ (s).stakes)}` : str(s);
  return HEART_SECRET.test(text);
}

/**
 * @typedef {object} Bond
 * @property {'wed' | 'courting' | 'former' | 'late'} kind
 * @property {string | null} other the other person's id on the roster, or null
 */
/**
 * @typedef {object} Bonds
 * @property {Bond | null} present
 * @property {Bond | null} past
 */

/** @type {WeakMap<object, Map<string, Bonds>>} */
const MEMO = new WeakMap();

/**
 * EVERY BOND OF THE TOWN, by person id (only those who hold one).
 * @param {Record<string, unknown> | null | undefined} settlement
 * @returns {Map<string, Bonds>}
 */
export function bondsOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return new Map();
  const held = MEMO.get(settlement);
  if (held) return held;
  const out = composeBonds(/** @type {Record<string, any>} */ (settlement));
  MEMO.set(settlement, out);
  return out;
}

/** @param {Record<string, any>} s @returns {Map<string, Bonds>} */
function composeBonds(s) {
  /** @type {Map<string, Bonds>} */ const out = new Map();
  // THE FACTS' DRAW, through the one door: none where the record holds no seed, and then no bonds at all
  const drawOf = (/** @type {string} */ what) => /** @type {number} */ (seedDrawOf(s, `voices.bonds::${what}`));
  if (seedDrawOf(s, 'voices.bonds') === null) return out;
  const T = BONDS_TUNING;
  /** @type {Array<{ id: string, npc: Record<string, any>, lower: number, family: string, gender: string }>} */ const people = [];
  for (const npc of Array.isArray(s.npcs) ? s.npcs : []) {
    const id = str(npc?.id);
    const lower = ageLowerOf(npc?.physical?.age);
    if (!id || lower === null || lower < GROWN_AT || secretIsOfHeart(npc)) continue;
    people.push({ id, npc, lower, family: familyNameOf(str(npc.name)), gender: str(npc.gender).toLowerCase() });
  }
  // the stored ties between two people, by pair
  /** @type {Map<string, Set<string>>} */ const ties = new Map();
  const pairKey = (/** @type {string} */ a, /** @type {string} */ b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  for (const t of Array.isArray(s.relationships) ? s.relationships : []) {
    if (!t || !str(t.from) || !str(t.to)) continue;
    const k = pairKey(str(t.from), str(t.to));
    if (!ties.has(k)) ties.set(k, new Set());
    /** @type {Set<string>} */ (ties.get(k)).add(str(t.type));
  }
  const bandOf = (/** @type {number} */ lower) => T.bands.find((b) => lower <= b.upTo) || T.bands[T.bands.length - 1];
  const slot = (/** @type {string} */ id) => { if (!out.has(id)) out.set(id, { present: null, past: null }); return /** @type {Bonds} */ (out.get(id)); };
  // a fixed order of the town's people on the stored seed, so the draws do not hang on the roster's order
  const place = new Map(people.map((p) => [p.id, drawOf(`order::${p.id}`)]));
  const order = [...people].sort((a, b) => (/** @type {number} */ (place.get(a.id)) - /** @type {number} */ (place.get(b.id))) || (a.id < b.id ? -1 : 1));
  /**
   * The partner of a named pair, or null: one of the town's grown people who holds no bond of this time yet, within the
   * bounds, the gender drawn first, ranked on the stored seed.
   * @param {typeof people[number]} p @param {'present' | 'past'} when
   */
  const partnerOf = (p, when) => {
    const same = drawOf(`${when}.same::${p.id}`) < T.sameGender;
    const fits = order.filter((q) => q.id !== p.id && !(out.get(q.id)?.[when])
      && !(when === 'past' && out.get(p.id)?.present?.other === q.id) && !(when === 'present' && out.get(p.id)?.past?.other === q.id)
      && !(p.family && p.family === q.family)
      && !(ties.get(pairKey(p.id, q.id))?.has('family'))
      && !(when === 'present' && (ties.get(pairKey(p.id, q.id))?.has('rival') || ties.get(pairKey(p.id, q.id))?.has('enemy')))
      && (p.gender && q.gender ? (same ? p.gender === q.gender : p.gender !== q.gender) : !same));
    if (!fits.length) return null;
    const rank = new Map(fits.map((q) => [q.id, drawOf(`${when}.with::${p.id}::${q.id}`)]));
    return fits.reduce((best, q) => (/** @type {number} */ (rank.get(q.id)) > /** @type {number} */ (rank.get(best.id)) ? q : best));
  };
  // THE PRESENT BONDS, then THE PAST, each drawn apart
  for (const p of order) {
    if (out.get(p.id)?.present) continue;
    const band = bandOf(p.lower);
    if (drawOf(`present::${p.id}`) >= band.present) continue;
    const kind = drawOf(`present.kind::${p.id}`) < band.courting ? 'courting' : 'wed';
    const q = drawOf(`present.named::${p.id}`) < T.named ? partnerOf(p, 'present') : null;
    slot(p.id).present = { kind, other: q ? q.id : null };
    if (q) slot(q.id).present = { kind, other: p.id };
  }
  for (const p of order) {
    if (out.get(p.id)?.past) continue;
    const band = bandOf(p.lower);
    if (drawOf(`past::${p.id}`) >= band.past) continue;
    if (drawOf(`past.kind::${p.id}`) < band.late) { slot(p.id).past = { kind: 'late', other: null }; continue; }
    const q = drawOf(`past.named::${p.id}`) < T.named ? partnerOf(p, 'past') : null;
    slot(p.id).past = { kind: 'former', other: q ? q.id : null };
    if (q) slot(q.id).past = { kind: 'former', other: p.id };
  }
  return out;
}

/**
 * THE BOND AS ONE LINE OF A CARD (N-108 point 1 (b)): from the one fact the voices read; one short plain line, not a quote;
 * a present and a past bond are one line of two short sentences; the other named by the one name door (the name as the
 * record prints it). Null for one who holds no bond. No word presumes a gender.
 * @param {Record<string, unknown> | null | undefined} settlement @param {Record<string, unknown> | null | undefined} npc
 * @returns {string | null}
 */
export function bondLineOf(settlement, npc) {
  const b = bondsOf(settlement).get(str(npc?.id));
  if (!b) return null;
  const npcs = /** @type {Record<string, unknown>[]} */ (Array.isArray(/** @type {any} */ (settlement)?.npcs) ? /** @type {any} */ (settlement).npcs : []);
  const nameOf = (/** @type {string | null} */ id) => (id ? str(npcs.find((n) => str(n?.id) === id)?.name) : '');
  /** @type {string[]} */ const parts = [];
  if (b.present) {
    const name = nameOf(b.present.other);
    parts.push(b.present.kind === 'courting' ? (name ? `Courting ${name}.` : 'Courting.') : (name ? `Married to ${name}.` : 'Married.'));
  }
  if (b.past) {
    const name = nameOf(b.past.other);
    parts.push(b.past.kind === 'late' ? (b.present ? 'Widowed once.' : 'Widowed.')
      : (name ? `Formerly married to ${name}.` : (b.present ? 'Divorced once.' : 'Formerly married.')));
  }
  return parts.join(' ') || null;
}
