/**
 * domain/seat/crisisMovesUnsaid.js: THE HOUSES' MOVES IN A CRISIS, ON A READER'S COPY (migration 260's half on the page). What is closed is
 * spoken of by no move: `readerFace.js` lays the rule for a power its maker hides, and the veil for a closed card.
 * And (2026-12-23) what the town's own notes and its history say by a power's share: told by the powers the reader's page shows, and by no
 * hidden one (`shownPowers`; migration 254's `_reader_face_shown`, `_reader_face_notes` and `_reader_face_faith`).
 * @enforced-by tests/domain/seat/crisisMovesUnsaid.test.js
 */
import { BLOCS } from '../../data/blocNames.js';
import { POWERS_OF_CRISIS } from '../../data/crisisMoves.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { UNRESOLVED_LEGACY_WORDINGS } from '../../data/legacyUnresolvedWordings.js';
import { isCriminalSeat } from '../crimeSignal.js';
import { sharesOfPrinted } from '../display/wholeShares.js';
import { factionDisplayNameOf } from '../factionRefs.js';
import { isOldPowerShape, powerLabelOf } from '../factions/powerBands.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {{ rowKinds: (f: Rec) => ReadonlyArray<string>, baseKind: (f: Rec) => string }} ReadBy how the reader's face reads a power's row */

/** @typedef {{ own: ReadonlyArray<string>, crime: boolean, row: Rec }} HolderRead what is read here of the seat's holder (readerFace.js :: Holder) */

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
  const sent = housesOf(record).filter((i) => !shut('institution', i)).map((i) => i.name);
  const rows = listOf(record.powerStructure.factions).filter(isRec);
  return /** @type {T} */ (movesUnsaid(record, rows.filter((f) => shut('faction', f)), rows.filter((f) => !shut('faction', f)), housesOf(was).map((i) => i.name).filter((n) => !sent.includes(n)), true, by));
}

/** The base power of the trade, by either of its names (readerFace.js :: TRADES_OWN_POWER). */
const TRADES_NAME = /^(?:the )?(?:organi[sz]ed crime|thieves['\u2019] guild)$/i;
/** The other side of a quarrel of faith where the roster shows no power of it (generators/historyGenerator.js). */
export const FAITH_SIDE = 'the orthodox clergy';
/** @param {Rec} f @returns {boolean} a power of the trade, by its kind or by its name */
export const isTrade = (f) => isCriminalSeat({ category: str(f.category).trim().toLowerCase() }) || TRADES_NAME.test(factionDisplayNameOf(f));

/**
 * THE POWERS AS THE READER'S PAGE SHOWS THEM, each with the share that page prints (display/printedFigures.js) and the standing word it reads;
 * `hidden` stands on the seat's own row alone, whose share is the page's under another name. The server's twin is `_reader_face_shown`.
 * @param {Rec} s @param {unknown} held the settlement an older copy was told from @param {string} seated the name the record gives the power in its seat
 * @returns {Array<{ row: Rec, hidden: boolean, share: number|null, word: string }>}
 */
export function shownPowers(s, held, seated) {
  const rowsOf = (/** @type {unknown} */ r) => (isRec(r) && isRec(r.powerStructure) ? listOf(r.powerStructure.factions).filter(isRec) : []);
  const names = new Set([...rowsOf(s), ...rowsOf(held)].filter((f) => f.hidden === true).map((f) => factionDisplayNameOf(f)));
  const hidden = (/** @type {Rec} */ f) => f.hidden === true || names.has(factionDisplayNameOf(f));
  const rows = rowsOf(s).filter((f) => !hidden(f) || f.isGoverning === true || (seated !== '' && factionDisplayNameOf(f) === seated));
  const shares = sharesOfPrinted(rows, 'power');
  const old = isOldPowerShape(rows); // an old save's standing is a word, and it passes as stored
  return rows.map((row, i) => ({ row, hidden: hidden(row), share: shares ? shares[i] : null, word: shares ? powerLabelOf(shares[i]) : old ? str(row.powerLabel) || str(row.power) : '' }));
}

/** The share of the page's powers a power of the trade needs before a note tells of it, by the part of the page the note is for (generators/narrativeGenerator.js :: genCoherence). @type {Readonly<Record<string, number>>} */
const TRADE_NOTE_SHARE = Object.freeze({ economics: 20, overview: 35 });
/**
 * The notes on what the trade holds, told only where a power of it the page shows bears them, on the figures the page prints; every other note as
 * it stands. The server's twin is `_reader_face_notes`. @param {Rec} s @param {unknown} held @param {string} seated @returns {unknown}
 */
export function tradeNotesBorne(s, held, seated) {
  const needs = (/** @type {unknown} */ n) => (isRec(n) && n.type === 'power_economic' && Object.hasOwn(TRADE_NOTE_SHARE, str(n.tab)) ? TRADE_NOTE_SHARE[str(n.tab)] : null);
  if (!Array.isArray(s.coherenceNotes) || !s.coherenceNotes.some((n) => needs(n) !== null)) return s.coherenceNotes;
  const most = Math.max(-1, ...shownPowers(s, held, seated).map((p) => (!p.hidden && isTrade(p.row) && p.share !== null ? p.share : -1)));
  return s.coherenceNotes.filter((n) => { const need = needs(n); return need === null || most > need; });
}

const GUILDS_NAME = /guild|^(?:the )?artisans$/i;
/** The way of an old seizure of power that guilds alone go, and the way a town led by none has (generators/history/historyEventStrands.js). */
const GUILDS_WAY = Object.freeze(['guild coalition', 'legal manoeuvring']);
/** The old events, and the quarrels that remember them, as the face has them: a way that guilds alone go is told only where guilds lead the page's powers. @param {unknown} list @param {HolderRead} h @param {ReturnType<typeof shownPowers>} shown @returns {unknown} */
export function eventsFaced(list, h, shown) {
  if (!Array.isArray(list) || !(h.crime || GUILDS_NAME.test(h.own[0]))) return list;
  const first = shown.reduce((/** @type {typeof shown[number]|null} */ top, p) => (top === null || (p.share ?? 0) > (top.share ?? 0) ? p : top), null);
  if (first && !first.hidden && (GUILDS_NAME.test(factionDisplayNameOf(first.row)) || isTrade(first.row))) return list;
  return list.map((e) => (isRec(e) && typeof e.description === 'string' ? { ...e, description: e.description.replace(GUILDS_WAY[0], GUILDS_WAY[1]) } : e));
}

const FAITHS_NAME = /church|religio|clergy|temple/i;
/** What an old event of faith left, by the standing of the faith (generators/legacyGenerator.js): how the line opens, what it says, and its place among the lines. */
const FAITH_LINES = Object.freeze({
  weak: Object.freeze({ says: 'set up ways of doing things that have since changed: the faith has lost much of its hold here since, and the settlement now runs its affairs with little say from the clergy.', place: 55 }),
  strong: Object.freeze({ says: 'set up ways of doing things that have since changed: the faith has kept its hold here ever since, and its strength today was built up over the years.', place: 45 }),
  quarrel: Object.freeze({ says: `${UNRESOLVED_LEGACY_WORDINGS[0]}: the quarrel it started between the clergy and the settlement's rulers has never been settled.`, place: 35 }),
});
/** The place of every other line: the kind of its event, and how it opens. @type {ReadonlyArray<readonly [string, string, number]>} */
const LINE_PLACES = Object.freeze([['political', 'has never been put right: ', 70], ['political', 'has since recovered: ', 45], ['political', 'have since changed: ', 30], ['economic', 'has never been put right: ', 80], ['economic', 'has since recovered: ', 50],
  ['economic', 'have since changed: ', 40], ['disaster', 'has never been put right: ', 80], ['disaster', 'has since recovered: ', 40], ['magical', 'have since changed: ', 50], ['magical', 'has never been put right: ', 30]]);
/**
 * What an old event of faith left, as the face has it: the line, and its place, follow the standing of the faith the page shows, with the ages the birth
 * reads; where that standing bears none, the line goes. A town that shows no power of faith reads as one where it is weak, as at its birth. The server's
 * twin is `_reader_face_faith`. @param {unknown} list @param {HolderRead} h @param {ReturnType<typeof shownPowers>} shown @returns {unknown}
 */
export function faithFaced(list, h, shown) {
  if (!Array.isArray(list) || h.crime || !(FAITHS_NAME.test(h.own[0]) || str(h.row.category).trim().toLowerCase() === 'religious')) return list;
  const lines = Object.values(FAITH_LINES);
  const saysOf = (/** @type {unknown} */ a) => (isRec(a) && a.eventType === 'religious' ? lines.find((l) => str(a.annotation).includes(l.says)) : undefined);
  const at = list.findIndex(saysOf);
  const was = saysOf(list[at]);
  if (!was) return list;
  const others = shown.filter((p) => !p.hidden && p.word !== ''); // a roster with no standing prints no power
  const word = (others.find((p) => FAITHS_NAME.test(factionDisplayNameOf(p.row))) ?? others.find((p) => str(p.row.category).trim().toLowerCase() === 'religious'))?.word ?? 'Suppressed';
  const years = typeof list[at].yearsAgo === 'number' ? list[at].yearsAgo : 0;
  const stands = ['Minor', 'Suppressed'].includes(word) ? FAITH_LINES.weak : ['Dominant', 'Strong'].includes(word) ? FAITH_LINES.strong : null;
  const now = stands && years > 60 && years <= 300 ? stands : years <= 120 ? FAITH_LINES.quarrel : null;
  if (now === was) return list;
  const rest = list.filter((_a, i) => i !== at);
  if (!now) return rest;
  const placeOf = (/** @type {unknown} */ a) => LINE_PLACES.find(([type, opens]) => isRec(a) && a.eventType === type && str(a.annotation).includes(opens))?.[2] ?? now.place;
  const before = rest.findIndex((a, i) => placeOf(a) < now.place || (placeOf(a) === now.place && i >= at));
  rest.splice(before < 0 ? rest.length : before, 0, { ...list[at], annotation: list[at].annotation.replace(was.says, now.says) });
  return rest;
}
