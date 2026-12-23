/**
 * domain/seat/crisisMovesUnsaid.js: THE HOUSES' MOVES IN A CRISIS, ON A READER'S COPY (migration 260's half on the page). What is closed is
 * spoken of by no move: `readerFace.js` lays the rule for a power its maker hides, and the veil for a closed card.
 * @enforced-by tests/domain/seat/crisisMovesUnsaid.test.js
 */
import { BLOCS } from '../../data/blocNames.js';
import { POWERS_OF_CRISIS } from '../../data/crisisMoves.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { factionDisplayNameOf } from '../factionRefs.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {{ rowKinds: (f: Rec) => ReadonlyArray<string>, baseKind: (f: Rec) => string }} ReadBy how the reader's face reads a power's row */

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {unknown[]} */
const listOf = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

/** The kinds a house's move names a power by (`data/crisisMoves.js`), as the rows here are read; the server's twin is `_reader_move_kinds`. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const MOVE_KINDS = Object.freeze({ merchant: ['merchant'], craft: ['craft'], religious: ['religion'], arcane: ['arcane'], military: ['military'], criminal: ['crime'], noble: ['nobility', 'steward'] });
/** The powers a crisis raises of its own, by every name one is written with; the server's twin is `_reader_crisis_powers`. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const CRISIS_POWERS = Object.freeze(Object.fromEntries(Object.entries(POWERS_OF_CRISIS).map(([type, names]) => [type, names.flatMap((n) => [n, ...BLOCS.flatMap((b) => (b.was === n && b.name ? [b.name] : []))])])));

/**
 * What the houses gave in a crisis (`powerStructure.crisisMoves`), told of nobody closed: a move of a closed house, and one to or from a closed
 * power, leaves; where another power of its kind is shown, the line is that power's. The same object where none leaves. The server's twin is
 * `_reader_moves_unsaid`.
 * @param {Rec} s @param {ReadonlyArray<Rec>} gone the closed powers' rows @param {ReadonlyArray<Rec>} shown every other power's
 * @param {ReadonlyArray<unknown>} houses the closed houses' names @param {boolean} seat a closed power that rules is one of them @param {ReadBy} by @returns {Rec}
 */
export function movesUnsaid(s, gone, shown, houses, seat, { rowKinds, baseKind }) {
  const ps = isRec(s.powerStructure) ? s.powerStructure : {};
  const moves = ps.crisisMoves;
  if (!Array.isArray(moves) || !(gone.length || houses.length)) return s;
  const kindsOf = (/** @type {Rec} */ f) => [...rowKinds(f), baseKind(f)];
  const open = shown.flatMap((f) => (rowKinds(f).length > 1 ? [baseKind(f)] : kindsOf(f)));
  const shut = gone.flatMap(kindsOf).filter((k) => k && !open.includes(k));
  const raised = (/** @type {ReadonlyArray<Rec>} */ rows, /** @type {string} */ type) => rows.some((f) => [factionDisplayNameOf(f), ...listOf(f.formerNames)].some((n) => (CRISIS_POWERS[type] || []).includes(str(n))));
  const closed = (/** @type {unknown} */ kind, /** @type {string} */ type) => (kind === 'government' ? seat && gone.some((f) => f.isGoverning === true)
    // a power a crisis raised may bear a name of its maker's: where no row has the crisis's own, a closed one that is no base power may be it
    : kind === 'own' ? raised(gone, type) || (!raised(shown, type) && gone.some((f) => !baseKind(f))) : (MOVE_KINDS[str(kind)] || []).some((k) => shut.includes(k)));
  const kept = moves.filter((m) => !(isRec(m) && (typeof m.house !== 'string' || houses.includes(m.house) || closed(m.to, str(m.crisis)) || closed(m.from, str(m.crisis)))));
  if (kept.length === moves.length) return s;
  const { crisisMoves: _was, ...rest } = ps;
  return { ...s, powerStructure: kept.length ? { ...ps, crisisMoves: kept } : rest };
}

/**
 * WHAT A CLOSED CARD TAKES FROM THE HOUSES' MOVES IN A CRISIS (260 :: `_closed_moves_cut`): each move of a house whose card is closed or that is
 * not sent, and each to or from a power whose card is closed. `was`: the record before its cards were cut.
 * @template T @param {T} record a reader's record @param {unknown} was @param {ReadonlyArray<{ address: string, hidden: boolean }>} deltas @param {ReadBy} by @returns {T}
 */
export function closedMovesCut(record, was, deltas, by) {
  if (!isRec(record) || !isRec(record.powerStructure) || !Array.isArray(record.powerStructure.crisisMoves)) return record;
  const last = new Map(deltas.filter((d) => d && typeof d.address === 'string').map((d) => [d.address, d.hidden === true]));
  const shut = (/** @type {string} */ kind, /** @type {Rec} */ card) => last.get(`card:${kind}:${CARD_KINDS[kind].idOf(card)}`) === true;
  const housesOf = (/** @type {unknown} */ r) => (isRec(r) ? listOf(r.institutions).filter(isRec) : []);
  const sent = new Set(housesOf(record).filter((i) => !shut('institution', i)).map((i) => i.name));
  const rows = listOf(record.powerStructure.factions).filter(isRec);
  return /** @type {T} */ (movesUnsaid(record, rows.filter((f) => shut('faction', f)), rows.filter((f) => !shut('faction', f)), housesOf(was).map((i) => i.name).filter((n) => !sent.has(n)), true, by));
}
