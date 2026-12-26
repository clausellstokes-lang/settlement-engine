/**
 * domain/display/stateProse/looseCrimeForReaders.js: THE READER'S FACE: ONE NOTE FOR EVERY LOOSE STRUCTURE (the chair's word, 2026-12-26).
 * The page (`components/new/defenseDeskRead.js`) and the print (`printProse.js`) ask this leaf.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2DefenceReaders.test.js
 */
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../data/dossierStateProse/defense.generated.js';
import { isLooseNote } from '../defenseDisplay.js';
import { publicProseOf } from '../publicProse.js';

const LOOSE_POOL = 'structure semi-organized';
/** The openings of the loose pool's lines. @type {ReadonlyArray<RegExp>} */
const OPENINGS = Object.freeze((/** @type {{ pools: Record<string, ReadonlyArray<{ text: string }>> }} */ (/** @type {unknown} */ (DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'])).pools[LOOSE_POOL])
  .map(({ text }) => { const [before, after] = text.split('{settlement}'); return new RegExp(`^${esc(before)}.+?${esc(after.split(/\btown\b/)[0])}`); }));
/** @param {string} s @returns {string} */
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['\u2019]/g, "['\u2019]"); }

/**
 * Whether the structure is a loose one.
 * @param {unknown} settlement the served record @param {unknown} key the key of the structure read off it @returns {boolean}
 */
export function looseCrimeServed(settlement, key) {
  if (key === 'semi-organized') return true;
  const shipped = /** @type {{ ringNote?: unknown, structure?: { sentence?: unknown } | null } | null} */ (publicProseOf(/** @type {never} */ (settlement), 'defense:criminal'));
  const said = shipped?.structure?.sentence;
  return isLooseNote(shipped?.ringNote) || (typeof said === 'string' && OPENINGS.some((re) => re.test(said)));
}

/** The lens beside the one note. @template T @param {T} lens @returns {T} */
export const withoutStructureLine = (lens) => /** @type {T} */ (Object.freeze({ ...lens, structure: null }));
