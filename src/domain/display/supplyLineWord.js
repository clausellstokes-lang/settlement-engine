/**
 * domain/display/supplyLineWord.js: THE WORD A SURFACE PRINTS FOR A SUPPLY LINE'S STATE (LOOK LEDGER 6, unit W1; the
 * owner's word of 2026-12-12, "change the word vulnerable to trade dependent in the dossier", as the chair ruled it:
 * E-83 point 4, E-85 point 2, E-87).
 *
 * THE STORED STATE DOES NOT CHANGE: a line keeps `vulnerable` where its record holds it. What changes is the word a
 * surface prints for it, BY CAUSE, from the record's closed fields, so that the sentence on a page is true:
 *   "Trade dependent"  a need of one of its houses that can be carried, or access to trade itself, filed as hanging
 *                      on trade and not critical; or a missing feeder whose good stands on the town's import list;
 *   "On a substitute"  a substitute ground in use;
 *   "Feeder impaired"  a feeder line that is impaired, or the code's own table of feeders (`CHAIN_DEPS`), which lowers
 *                      a line only below an impaired feeder or one whose ground is spent; a feeder that itself stores
 *                      the state gives its own word, one step on;
 *   "Feeder missing"   a missing feeder whose good is not on the import list;
 *   "Strained"         a need that cannot be carried (a ley line, by `NOT_CARRIED_NEEDS`), a line held up in part by
 *                      magic, or a line whose record keeps no cause: the engine's own name for this state
 *                      (`domain/supplyChainState.js`).
 * Where a line holds more than one cause: trade, then a substitute, then the feeder's words, then "Strained".
 *
 * Every other stored state prints the word the calling surface prints today, from the surface's own table.
 *
 * It reads the record it is handed and no other (the line, and the town's own lines and import list), and never a
 * sentence: an upstream note counts by being there, never by what it says. What cannot be carried, the good a missing
 * feeder buys and the code's table of feeders are the engine's own tables (`data/supplyLineTables.js`), never copied.
 * Pure: no randomness, no clock, no write. Draws nothing.
 */
import { CHAIN_DEPS, NOT_CARRIED_NEEDS, UPSTREAM_IMPORT_LABELS } from '../../data/supplyLineTables.js';

/** The closed list of words for a line that stores `vulnerable`, by key. */
export const LINE_WORDS = Object.freeze({
  feederImpaired: 'Feeder disrupted',
  feederMissing: 'Feeder missing',
  substitute: 'On a substitute',
  strained: 'Strained',
  trade: 'Trade dependent',
});

/** Where several of the words stand together (a legend, a caption, a count, a filter): A to Z as printed (E-87 point 8). */
export const LINE_WORD_ORDER = Object.freeze(['feederImpaired', 'feederMissing', 'substitute', 'strained', 'trade']);

/** The stored state the words stand for. */
export const STATE_BY_CAUSE = 'vulnerable';

/** A line, or a town, as the record keeps it: every field read is narrowed where it is read. @typedef {Record<string, unknown>} LineRecord */

/** @param {unknown} v @returns {unknown[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);

/**
 * A need of a house, filed as hanging on trade and not critical: its key, "trade", or "strained" where what it needs
 * cannot be carried (`NOT_CARRIED_NEEDS`, the label as the record files it). Null for anything else.
 * @param {unknown} need one entry of `economicState.tradeDependencies` (or a line's `dependency`)
 * @returns {'trade' | 'strained' | null}
 */
export function needKeyOf(need) {
  const n = /** @type {{ severity?: unknown, resource?: unknown } | null} */ (need && typeof need === 'object' ? need : null);
  if (!n || n.severity !== STATE_BY_CAUSE) return null;
  return NOT_CARRIED_NEEDS.has(/** @type {string} */ (n.resource)) ? 'strained' : 'trade';
}

/**
 * THE WORD OF A HOUSE'S MARK, from the needs that set it (E-87 point 5): "Trade dependent" where any of them can be
 * carried or is access to trade, "Strained" where every one cannot be carried.
 * @param {ReadonlyArray<unknown>} needs
 * @returns {{ key: 'trade' | 'strained', word: string } | null}
 */
export function needsWord(needs) {
  const keys = listOf(needs).map(needKeyOf).filter(Boolean);
  if (keys.length === 0) return null;
  const key = keys.includes('trade') ? 'trade' : 'strained';
  return { key, word: LINE_WORDS[key] };
}

/**
 * The key of the word for a line that stores the state, by the precedence above.
 * @param {LineRecord} line @param {Map<unknown, LineRecord>} byId the town's own lines by id @param {Set<string>} imports the
 * import list, lower case @param {Set<LineRecord>} seen the lines already asked, one step on
 * @returns {keyof typeof LINE_WORDS}
 */
function causeKeyOf(line, byId, imports, seen) {
  if (needKeyOf(line.dependency) === 'trade') return 'trade';
  const missing = listOf(line.upstreamMissing);
  if (missing.some((id) => {
    const good = /** @type {Record<string, string>} */ (UPSTREAM_IMPORT_LABELS)[/** @type {string} */ (id)];
    return typeof good === 'string' && imports.has(good.toLowerCase());
  })) return 'trade';
  if (line.substituteActive === true) return 'substitute';
  const weak = listOf(line.upstreamWeak);
  if (weak.length > 0) {
    const feeders = weak.map((id) => byId.get(id)).filter((f) => f !== undefined);
    if (feeders.some((f) => f.status === 'impaired')) return 'feederImpaired';
    const held = feeders.find((f) => f.status === STATE_BY_CAUSE && !seen.has(f));
    if (held) return causeKeyOf(held, byId, imports, new Set([...seen, held]));
    return 'feederImpaired';
  }
  const tableLowered = Object.prototype.hasOwnProperty.call(CHAIN_DEPS, /** @type {PropertyKey} */ (line.chainId))
    && typeof line.upstreamNote === 'string' && line.upstreamNote !== ''
    && !line.dependency && missing.length === 0 && line.substituteActive !== true && !line.magicNote;
  if (tableLowered) return 'feederImpaired';
  if (missing.length > 0) return 'feederMissing';
  return 'strained';
}

/**
 * THE ONE FUNCTION. The word a surface prints for a line's state, and its key.
 * @param {unknown} line the line as the surface draws it (its stored state, or the state a crisis leaves it)
 * @param {unknown} town the record of the town it stands in, as the surface is handed it
 * @param {Readonly<Record<string, string>>} [surfaceWords] the surface's own words for every other state
 * @returns {{ key: string, word: string | null }} for the state by cause, a key of `LINE_WORDS` and its word; for any
 *   other state, the state itself and the surface's word for it (null where the surface's table holds none)
 */
export function supplyLineWord(line, town, surfaceWords = {}) {
  const l = /** @type {LineRecord} */ (line && typeof line === 'object' ? line : {});
  const state = String(l.status ?? '');
  if (state !== STATE_BY_CAUSE) return { key: state, word: Object.prototype.hasOwnProperty.call(surfaceWords, state) ? surfaceWords[state] : null };
  const es = /** @type {LineRecord} */ ((town && typeof town === 'object' ? /** @type {LineRecord} */ (town).economicState : null) || {});
  const byId = new Map(listOf(es.activeChains).filter((c) => c && typeof c === 'object').map((c) => {
    const row = /** @type {LineRecord} */ (c);
    return /** @type {[unknown, LineRecord]} */ ([row.chainId, row]);
  }));
  const imports = new Set(listOf(es.primaryImports).filter((g) => typeof g === 'string').map((g) => /** @type {string} */ (g).toLowerCase()));
  const key = causeKeyOf(l, byId, imports, new Set([l]));
  return { key, word: LINE_WORDS[key] };
}
