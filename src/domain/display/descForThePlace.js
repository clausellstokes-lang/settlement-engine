/**
 * domain/display/descForThePlace.js: DOES THIS HOUSE'S LINE FIT THE PLACE AS IT STANDS (round 2 of 2026-12-25, road.md class 1).
 *
 * Every need a table declares for a description (`data/institutionDescNeeds.js`, how a row is laid stands there; the draw's own
 * `DESC_VARIANT_DECLARATIONS`; the first line of a sibling set) is asked of the finished record. A line the record refuses gives way to
 * another line of the same house's pool that the record admits, chosen by a hash and never by a draw, else to the plain line laid for it,
 * else it stays: a description is never left empty. Asked by `institutionDescShown.js` alone, after the sibling sets have answered.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/descForThePlace.test.js
 */
import { institutionalCatalog } from '../../data/institutionalCatalog.js';
import { DESC_LATE_SIBLINGS, DESC_VARIANT_DECLARATIONS, DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../data/institutionDescVariants.js';
import { DESC_NEEDS } from '../../data/institutionDescNeeds.js';
import { declarationAdmits, declarationOf } from '../facts/factVocabulary.js';
import { lineText } from '../facts/drawDeclared.js';
import { hashKey, speakTierNoun } from './stateProse/stateProseKernel.js';
import { asThePoolsSpell } from './poolSpelling.js';
import { descPrintedBritish } from './descWordsBritish.js';
import { saidAtItsSize } from './toldAtSize.js';

/** @typedef {import('../facts/factVocabulary.js').FactsLike} FactsLike */
/** @typedef {{ asks: ReadonlyArray<object>, late: ReadonlyArray<object>, plain: ReadonlyArray<{ asks: object, rows: ReadonlyArray<import('../../data/institutionDescNeeds.js').PlainLine> }>, pool: ReadonlyArray<string> }} Known */

/** Every line the tables know, with what is asked of it, its plain lines and the pool it was drawn from. @type {Map<string, Known> | null} */
let KNOWN = null;
function knownLines() {
  if (KNOWN) return KNOWN;
  /** @type {Map<string, { asks: object[], late: object[], plain: Array<{ asks: object, rows: ReadonlyArray<import('../../data/institutionDescNeeds.js').PlainLine> }>, pool: ReadonlyArray<string> }>} */
  const known = new Map();
  const at = (/** @type {string} */ line) => { let k = known.get(line); if (!k) known.set(line, (k = { asks: [], late: [], plain: [], pool: [] })); return k; };
  for (const [tier, shelves] of Object.entries(institutionalCatalog)) for (const [shelf, rows] of Object.entries(shelves)) for (const [name, house] of Object.entries(rows)) {
    const own = /** @type {{ desc?: unknown } | null} */ (house)?.desc;
    if (typeof own !== 'string') continue;
    const pool = [own, .../** @type {Record<string, ReadonlyArray<string>>} */ (INSTITUTION_DESC_VARIANTS)[`${tier}|${shelf}|${name}`] ?? []];
    for (const line of pool) { const k = at(line); if (!k.pool.length) k.pool = pool; }
  }
  for (const [line, asks] of Object.entries(DESC_VARIANT_DECLARATIONS)) at(line).asks.push(declarationOf(asks));
  for (const table of [DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS]) for (const [first, set] of Object.entries(/** @type {Record<string, ReadonlyArray<object>>} */ (table))) for (const member of set) {
    const line = String(lineText(/** @type {unknown} */ (member))), k = at(line);
    (table === DESC_VARIANT_SIBLINGS ? k.asks : k.late).push(declarationOf(member)); // the late sets are answered as the settlement is made: asked here of a line put in another's place alone
    if (!k.pool.length) k.pool = at(first).pool; // a twin's house is its first line's
  }
  for (const { lines, needs, excludes, plain } of DESC_NEEDS) {
    const asks = declarationOf({ needs, excludes });
    for (const line of lines) { const k = at(line); k.asks.push(asks); if (plain.length) k.plain.push({ asks, rows: plain }); }
  }
  KNOWN = known;
  return known;
}

/** @type {Map<string, Map<string, string>>} the size's word: each line as it is spoken there, and as the tables hold it */
const SPOKEN = new Map();
/** @param {string} noun */
function spokenAt(noun) {
  let table = SPOKEN.get(noun);
  if (!table) {
    const lines = [...knownLines().keys()].reverse();
    // a change of size once stored a line as it was printed, told at the new size: that is the same line, found after the tables' own
    const told = lines.map((line) => /** @type {[string, string]} */ ([saidAtItsSize(descPrintedBritish(speakTierNoun(line, noun).trim(), noun), noun), line]));
    SPOKEN.set(noun, (table = new Map([...told, ...lines.map((line) => /** @type {[string, string]} */ ([speakTierNoun(line, noun).trim(), line]))])));
  }
  return table;
}

/** A stored description as the tables hold it, in the size's own word; one that no table knows comes back as it is. @param {string} stored @param {string} noun @returns {string} */
export function asTheTablesHoldIt(stored, noun) {
  const line = asThePoolsSpell(stored), known = spokenAt(noun).get(line) ?? spokenAt(noun).get(stored);
  return known === undefined ? line : speakTierNoun(known, noun).trim();
}

/** @param {unknown} asks @param {FactsLike} facts */
const admits = (asks, facts) => declarationAdmits(/** @type {Parameters<typeof declarationAdmits>[0]} */ (asks), facts).admitted;

/**
 * The line this house prints in the place as it stands: itself where it fits, or one no table knows.
 * @param {string} spoken the line, in the size's own word @param {{ facts: () => object, noun: string, house: string }} at `house`: the name the record stores
 * @returns {string}
 */
export function descForThePlace(spoken, { facts, noun, house }) {
  const line = spokenAt(noun).get(spoken), known = line === undefined ? undefined : knownLines().get(line);
  if (!known || !known.asks.length) return spoken;
  const now = /** @type {FactsLike} */ (facts());
  if (!now.tier || (!now.terrain && !now.route)) return spoken; // a record that does not say its size, or where the place lies
  const fits = (/** @type {ReadonlyArray<object>} */ asked) => asked.every((asks) => admits(asks, now));
  if (fits(known.asks)) return spoken;
  const [next] = known.pool.filter((l) => { const other = knownLines().get(l); return l !== line && !!other && fits([...other.asks, ...other.late]); }).sort((a, b) => hashKey(`${house}::${b}`) - hashKey(`${house}::${a}`));
  if (next !== undefined) return speakTierNoun(next, noun).trim();
  for (const { asks, rows } of known.plain) {
    if (admits(asks, now)) continue;
    const plain = rows.find((p) => admits(declarationOf(p), now));
    if (plain) return speakTierNoun(plain.text, noun).trim();
  }
  return spoken;
}

/** Every plain line the rows hold, for the walks over the words. @returns {ReadonlyArray<string>} */
export const plainDescLines = () => DESC_NEEDS.flatMap(({ plain }) => plain.map((p) => p.text));
