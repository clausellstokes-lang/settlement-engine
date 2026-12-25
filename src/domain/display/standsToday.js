/**
 * domain/display/standsToday.js: DOES THE RECORD HOLD WHAT A LINE OF THE PAST SAYS IS STILL STANDING? A lasting effect may say that a
 * court, an archive, a guild or a second congregation goes on today; this answers from the settlement itself, so that the line is said only
 * where another page can show the thing (the four points of 2026-12-25; the table: `data/historySaidOfToday.js`).
 *
 * Asked over THE FLOOR (`traditions/traditionFloor.js`): a house a maker can hide counts as absent for every reader alike, so the line says
 * nothing that a page keeps back. Answered only when asked, and once for each. Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/historyOfToday.test.js
 */
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { atomHolds } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { hasInstitution } from '../facts/institutions.js';
import { liveInstitutionNames } from '../facts/liveInstitutionNames.js';
import { traditionFloorOf } from '../traditions/traditionFloor.js';

/** @typedef {import('../../data/historySaidOfToday.js').Standing} Standing */

/** The services that open a place's archive (`data/institutionServices.js`): the council's own record, and a city's. */
const ARCHIVE_SERVICES = Object.freeze(['Record of custom', 'Public record access']);
/** The house whose record is an archive, not a memory of custom; a library of a city's size keeps one by its own description. */
const KEEPS_ARCHIVE = /^(?:town council|town hall|city hall|city administration|palace\/government complex)$/i;
const GREAT_LIBRARY = /^great library$/i;
/** One row of the roster that stands for several houses of worship. */
const SEVERAL = /\b(?:churches|temples|monasteries)\b/i;
/** The tensions and the crisis that say the faithful are divided today. */
const DIVIDED = Object.freeze(['religious_tension', 'heresy_trial']);

/** @param {unknown} rows @returns {Array<Record<string, unknown>>} */
const rowsOf = (rows) => (Array.isArray(rows) ? rows : rows ? [rows] : []).filter((r) => r && typeof r === 'object');

/** @type {WeakMap<object, (asked: Standing) => boolean>} */
const MEMO = new WeakMap();

/** @param {unknown} settlement @returns {(asked: Standing) => boolean} */
export function standsToday(settlement) {
  if (!settlement || typeof settlement !== 'object') return () => false;
  const held = MEMO.get(settlement);
  if (held) return held;
  /** @type {Map<Standing, boolean>} */
  const said = new Map();
  /** @type {{ facts: Parameters<typeof atomHolds>[1], names: string[], houses: unknown[] } | undefined} */
  let floor;
  const read = () => {
    if (!floor) {
      const record = traditionFloorOf(/** @type {Record<string, unknown>} */ (settlement));
      floor = { facts: /** @type {Parameters<typeof atomHolds>[1]} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (record))), names: liveInstitutionNames(record), houses: liveInstitutions(record) };
    }
    return floor;
  };
  const atom = (/** @type {string} */ a) => atomHolds(a, read().facts) === true;
  /** @type {Readonly<Record<Standing, () => boolean>>} */
  const ASKS = {
    court: () => atom('court sits'),
    guild: () => atom('guild'),
    guard: () => atom('guardPresence'),
    debt: () => atom('crisis: indebted'),
    mage: () => atom('magic practitioner'),
    archive: () => read().names.some((n) => GREAT_LIBRARY.test(n)) || Object.values(/** @type {{ availableServices?: Record<string, unknown> }} */ (settlement).availableServices || {}).flat()
      .some((row) => { const r = /** @type {{ name?: unknown, institution?: unknown } | null} */ (row); return ARCHIVE_SERVICES.includes(String(r?.name)) && KEEPS_ARCHIVE.test(String(r?.institution)) && read().names.includes(String(r?.institution)); }),
    granary: () => atom('institution: granary') && !atom('crisis: famine') && !atom('famine') && !atom('nothing laid by'),
    walls: () => defenseFactsOf({ institutions: read().houses }).hasWalls === true,
    'holy place': () => atom('sacredHouse'),
    'fixed prices': () => atom('market') && atom('court sits'),
    'two congregations': () => {
      const s = /** @type {{ history?: { currentTensions?: unknown }, stress?: unknown }} */ (settlement);
      const divided = rowsOf(s.history?.currentTensions).some((t) => DIVIDED.includes(String(t.type))) || rowsOf(s.stress).some((x) => x.type === 'religious_conversion');
      const houses = read().names.filter((name) => ['temple', 'monastery'].some((kind) => hasInstitution({ institutions: [{ name }] }, kind)));
      return divided && (houses.length > 1 || houses.some((n) => SEVERAL.test(n)));
    },
  };
  const ask = (/** @type {Standing} */ asked) => {
    const known = said.get(asked);
    if (known !== undefined) return known;
    const answer = ASKS[asked]();
    said.set(asked, answer);
    return answer;
  };
  MEMO.set(settlement, ask);
  return ask;
}
