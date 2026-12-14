/**
 * domain/voices/peopleLinesSite.js : THE LINES' SITE OF THE STAMP, COMPOSED (PLAYERS GAIN BUILD 3, unit 2; N-121 point 1
 * (b); the chair's rulings on PLAYERS GAIN MEASURE 1's parts B and C; T-9 point 1 (d)).
 *
 *   peopleLinesOf(settlement, readers)   the site `people:lines` (display/peopleLines.js): one entry a person,
 *                                        `{ id, roots, bond, with }`, or null where no person bears a line
 *
 * Drawn on the maker's side, at every save, by the stamp's one composer (`components/new/publicProseCompose.js`), on the
 * maker's own record, by the very functions the maker's page prints from (`roots.js :: rootsLineOf`, `bonds.js ::
 * bondLineOf`): a line is the maker's line letter for letter, or none. `readers` is the record the players' page is built
 * from (the composer's served record).
 * WHAT IS GUARANTEED:
 *   - A LINE IS COMPOSED ONLY FOR A PERSON THE READERS' RECORD HOLDS.
 *   - A BOND'S LINE THAT NAMES A PERSON THE READERS' RECORD DOES NOT HOLD IS NOT COMPOSED.
 *   - EVERY PERSON A BOND'S LINE NAMES STANDS IN THE ENTRY'S OWN LIST OF THE NAMED (`with`).
 *   - C1: A BOND'S LINE THAT NAMES A VEILED CARD, AND A VEILED CARD'S BOND'S LINE THAT NAMES ANYONE, ARE NOT COMPOSED.
 *   - C2: A VEILED CARD BEARS ITS ROOTS' LINE, AND A BOND'S LINE THAT NAMES NO ONE.
 *   - C4b: NO ROOTS' LINE A READER IS HANDED RESTS ON A POWER THE PAGE WITHHOLDS (read from the readers' record's powers).
 *   - C5: ABOUT ONE CARD IN FIVE BEARS NO ROOTS' LINE ON A READER'S PAGE, BY A KEYED DRAW OVER EVERY CARD ALIKE, THE SAME
 *     AT EVERY SAVE; the share is one tuning value, the owner's to change.
 * A person with neither line has no entry.
 * @enforced-by tests/security/peopleLinesSite.test.jsx
 */
import { postingPowersOf, rootsLineOf, rootsOf } from './roots.js';
import { bondLineOf, bondsOf } from './bonds.js';
import { cardInstitutionVeilOf } from '../people/cardPowers.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { seedDrawOf } from '../display/seedDraw.js';

/** THE SITE'S TUNING, the owner's to change: the share of cards that bear no roots' line on a reader's page (C5). */
export const PEOPLE_LINES_TUNING = Object.freeze({ rootsSilentShare: 0.2 });

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {Record<string, any>[]} */
const recs = (v) => (Array.isArray(v) ? v.filter(isRec) : []);

/**
 * C5's draw: whether the card's roots' line is left off a reader's page, by the door for a draw that stands on the stored
 * seed (display/seedDraw.js). It reads the person's id and the seed alone; with no seed, every card is left silent.
 * @param {Record<string, unknown>} settlement the maker's record @param {string} id the person's id @returns {boolean}
 */
export function rootsSilentByDraw(settlement, id) {
  const draw = seedDrawOf(settlement, `players.roots.silent::${id}`);
  return draw === null || draw < PEOPLE_LINES_TUNING.rootsSilentShare;
}

/**
 * @param {unknown} settlement the maker's own record
 * @param {unknown} readers the record the players' page is built from
 * @returns {Array<{ id: string, roots?: string, bond?: string, with?: string[] }> | null}
 */
export function peopleLinesOf(settlement, readers) {
  if (!isRec(settlement) || !isRec(readers)) return null;
  const held = new Set(recs(readers.npcs).map((n) => str(n.id)).filter(Boolean));
  /** @type {Map<string, Record<string, any>>} the first card of each id, as the bond's line finds a name */
  const byId = new Map();
  for (const n of recs(settlement.npcs)) if (str(n.id) && !byId.has(str(n.id))) byId.set(str(n.id), n);
  const powers = new Map(recs(settlement.powerStructure?.factions).map((f) => [str(f.faction) || str(f.name), f]));
  const printed = new Set(recs(readers.powerStructure?.factions).map((f) => str(f.faction) || str(f.name)).filter(Boolean));
  const roots = rootsOf(settlement);
  const bonds = bondsOf(settlement);
  const veiled = (/** @type {string} */ id) => cardInstitutionVeilOf(byId.get(id)) === 'veiled';
  /** @type {Array<{ id: string, roots?: string, bond?: string, with?: string[] }>} */
  const out = [];
  for (const [id, npc] of byId) {
    if (!held.has(id)) continue;
    let rootsLine = rootsLineOf(settlement, npc);
    if (rootsLine && (rootsSilentByDraw(settlement, id) || (roots.get(id)?.why === 'posted'
      && postingPowersOf(settlement, npc).some((p) => !powers.has(p) || !printed.has(p) || isVeiledPower(powers.get(p)))))) rootsLine = null;
    let bond = bondLineOf(settlement, npc);
    const b = bonds.get(id);
    const named = [...new Set([b?.present?.other, b?.past?.other].filter((o) => !!o && !!str(byId.get(String(o))?.name)).map(String))];
    if (bond && named.length && (veiled(id) || named.some((o) => veiled(o) || !held.has(o)))) bond = null;
    if (!rootsLine && !bond) continue;
    out.push({ id, ...(rootsLine ? { roots: rootsLine } : {}), ...(bond ? { bond, ...(named.length ? { with: named } : {}) } : {}) });
  }
  return out.length ? out : null;
}
