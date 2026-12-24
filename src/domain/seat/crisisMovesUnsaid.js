/**
 * domain/seat/crisisMovesUnsaid.js: THE HOUSES' MOVES IN A CRISIS, ON A READER'S COPY (migration 260's half on the page). What is closed is
 * spoken of by no move: `readerFace.js` lays the rule for a power its maker hides, and the veil for a closed card.
 * And (2026-12-23) what the town's own notes and its history say by a power's share: told by the powers the reader's page shows, and by no
 * hidden one (`shownPowers`; migration 254's `_reader_face_shown`, `_reader_face_notes`, `_reader_face_past`, `_reader_face_trade` and `_reader_face_unnamed`).
 * @enforced-by tests/domain/seat/crisisMovesUnsaid.test.js
 */
import { BLOCS } from '../../data/blocNames.js';
import { POWERS_OF_CRISIS } from '../../data/crisisMoves.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { UNRESOLVED_LEGACY_WORDINGS } from '../../data/legacyUnresolvedWordings.js';
import { isCriminalSeat } from '../crimeSignal.js';
import { sharesOfPrinted } from '../display/wholeShares.js';
import { factionDisplayNameOf } from '../factionRefs.js';
import { doorSpeltNames, maskText, powerRefName } from '../display/hiddenPowerNames.js';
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

/** With any power's card closed no share is told, so no note that rests on one (260 :: `_closed_notes_cut`). @template T @param {T} record @param {ReadonlyArray<{ address: string, hidden: boolean }>} deltas @returns {T} */
export function closedNotesCut(record, deltas) {
  const last = new Map(deltas.filter((d) => d && typeof d.address === 'string').map((d) => [d.address, d.hidden === true]));
  if (!isRec(record) || !Array.isArray(record.coherenceNotes) || ![...last].some(([address, shut]) => shut && address.startsWith('card:faction:'))) return record;
  const kept = record.coherenceNotes.filter((n) => !(isRec(n) && n.type === 'power_economic' && Object.hasOwn(TRADE_NOTE_SHARE, str(n.tab))));
  return kept.length === record.coherenceNotes.length ? record : /** @type {T} */ ({ ...record, coherenceNotes: kept });
}

/** The names a power's row has and had: today's first. The server's twin is `_reader_power_names`. @param {Rec} f @returns {string[]} */
const namesOf = (f) => [factionDisplayNameOf(f), ...listOf(f.formerNames).map(powerRefName).filter(Boolean)];
/** Whether a text names one of those powers, as the mask of a hidden name reads it (display/hiddenPowerNames.js). @param {string} text @param {string[]} names @returns {boolean} */
const holds = (text, names) => maskText(text, names) !== text;

/** The way of an old seizure of power each kind of power goes, in the birth's own order, and the way every other goes (generators/history/historyEventStrands.js, generators/historyTemplate.js). @type {ReadonlyArray<readonly [RegExp, RegExp]>} */
const SEIZED_WAYS = Object.freeze([[/merchant/i, /economic pressure/], [/military|garrison/i, /armed (?:negotiation|coercion)/], [/guild|^(?:the )?(?:artisans|organi[sz]ed crime)$/i, /guild coalition/]]);
const ANY_OTHERS_WAY = 'legal manoeuvring';
/** The way a power goes; a power of the trade goes the guilds'. The server's twin is `_reader_seized_way`. @param {string} name @param {boolean} trade @returns {RegExp|null} */
const wayOf = (name, trade) => (SEIZED_WAYS.find(([is]) => is.test(name)) ?? (trade ? SEIZED_WAYS[2] : null))?.[1] ?? null;
/** The old events, and the quarrels that remember them, as the face has them: the way the hidden power goes, by the name it has or by one it had, is told only where a power that goes it leads the page's powers. @param {unknown} list @param {HolderRead} h @param {ReturnType<typeof shownPowers>} shown @returns {unknown} */
export function eventsFaced(list, h, shown) {
  if (!Array.isArray(list)) return list;
  const ways = [...new Set(namesOf(h.row).map((n) => wayOf(n, h.crime)))].filter((way) => way !== null && list.some((e) => isRec(e) && way.test(str(e.description))));
  if (!ways.length) return list;
  const first = shown.reduce((/** @type {typeof shown[number]|null} */ top, p) => (top === null || (p.share ?? 0) > (top.share ?? 0) ? p : top), null);
  const leads = first && !first.hidden ? wayOf(factionDisplayNameOf(first.row), isTrade(first.row)) : null;
  const goes = /** @type {RegExp[]} */ (ways.filter((way) => way !== leads));
  return goes.length ? list.map((e) => (isRec(e) && typeof e.description === 'string' ? { ...e, description: goes.reduce((t, way) => t.replace(way, ANY_OTHERS_WAY), e.description) } : e)) : list;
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

/** What an old event of magic left, by the standing of the arcane powers (generators/legacyGenerator.js): where one is strong, and where none is. */
const ARCANE_LINES = Object.freeze(['set up ways of doing things that have since changed: the arcane houses still hold the standing in public affairs they were given then.', `${UNRESOLVED_LEGACY_WORDINGS[0]}: the mages and the settlement's rulers have never settled which of them has the say.`]);
/** What an old event of magic left, as the face has it: a strong arcane power is told only where the page shows one. Without it the line stands last, but for one of its own weight that stood behind it. @param {unknown} list @param {HolderRead} h @param {ReturnType<typeof shownPowers>} shown @returns {unknown} */
export function arcaneFaced(list, h, shown) {
  const arcane = (/** @type {Rec} */ row, /** @type {string} */ name) => str(row.category).trim().toLowerCase() === 'magic' || /arcane/i.test(name);
  if (!Array.isArray(list) || h.crime || !arcane(h.row, h.own[0])) return list;
  const at = list.findIndex((a) => isRec(a) && a.eventType === 'magical' && str(a.annotation).includes(ARCANE_LINES[0]));
  if (at < 0 || shown.some((p) => !p.hidden && ['Dominant', 'Strong'].includes(p.word) && arcane(p.row, factionDisplayNameOf(p.row)))) return list;
  const rest = list.filter((_a, i) => i !== at);
  const before = rest.findIndex((a, i) => i >= at && isRec(a) && a.eventType === 'political' && str(a.annotation).includes('have since changed: '));
  rest.splice(before < 0 ? rest.length : before, 0, { ...list[at], annotation: list[at].annotation.replace(ARCANE_LINES[0], ARCANE_LINES[1]) });
  return rest;
}

/** The history as one hidden power leaves it, the seat's holder or another: the same object where nothing of it moves. The server's twin is `_reader_face_past`. @param {Rec} history @param {HolderRead} h @param {ReturnType<typeof shownPowers>} shown @returns {Rec} */
export function pastFaced(history, h, shown) {
  const now = { historicalEvents: eventsFaced(history.historicalEvents, h, shown), currentTensions: eventsFaced(history.currentTensions, h, shown), legacyAnnotations: arcaneFaced(faithFaced(history.legacyAnnotations, h, shown), h, shown) };
  return Object.entries(now).reduce((o, [k, v]) => (o[k] === v ? o : { ...o, [k]: v }), history);
}

/** The word on public order in a town the trade rules, and in one where it is everywhere (generators/power/governanceNarrative.js); the birth may write more after either. */
const ORDER = Object.freeze(['Unstable \u2014 criminal governance', 'Unstable (pervasive organized crime)']);
const ORDER_OF_TRADE = /^Unstable (?:\u2014 criminal governance|\(pervasive organized crime\))/;
const SAFETY_LABEL = Object.freeze(['Dangerous \u2014 Criminal Governance', 'Dangerous']);
const SAFETY_LEAD = 'The criminals are the government here.';
const SAFETY_DESC = Object.freeze({
  small: 'Violence and theft are routine. Residents protect themselves through their neighbours, or by paying whoever is strongest.',
  other: 'Violence and theft are routine. Residents protect themselves through community networks or tribute paid to whoever controls their street.',
});
const SAFETY_TYPE = 'Criminal governance';
const SERVICE_MARK = '(criminal governance)';
/** The arrival's closing lines, each to one of the next rung (data/arrivalProse.js :: ARRIVAL_TENSIONS). @type {ReadonlyArray<readonly [string, string]>} */
const ARRIVAL_LINES = Object.freeze([
  ['A shopkeeper hands a fat purse to a man who is plainly not a tax collector, and does not argue.', 'Doors are barred early here, and nobody lingers outside after dark.'],
  ['Certain doorways have someone standing in them who does not seem to be waiting for anyone.', 'People keep their purses close and watch anyone they do not know.'],
  ['People step aside for a well-dressed group in the street, and nobody meets their eyes.', 'Doors are barred early here, and nobody lingers outside after dark.'],
  ['A posted notice of new duties carries a seal nobody here seems willing to name.', 'People keep their purses close and watch anyone they do not know.'],
]);
/**
 * A town whose trade is hidden, without the lines that say the trade rules it, and its word on public order without the trade. Where the page shows another
 * power of it, all stands as born beside the seat, and in the seat that word alone keeps the trade; but where that word names a hidden power, a town
 * the trade rules loses all of it together, the word and the safety line. The server's twin is `_reader_face_trade`.
 * @param {Rec} s @param {ReturnType<typeof shownPowers>} shown @param {boolean} seat the hidden one holds the seat @param {boolean} small
 * @param {string[]} [names] the hidden powers' @returns {Rec}
 */
export function tradeFaced(s, shown, seat, small, names = []) {
  const { powerStructure: ps, economicState: es, availableServices: av, arrivalScene: scene } = s;
  const rules = (isRec(ps) && str(ps.stability).startsWith(ORDER[0])) || (isRec(es) && isRec(es.safetyProfile) && str(es.safetyProfile.safetyDesc).startsWith(SAFETY_LEAD));
  const another = shown.some((p) => !p.hidden && isTrade(p.row)) && !(rules && holds(ORDER[1], names));
  if (another && !seat) return s;
  const out = { ...s };
  if (isRec(ps) && typeof ps.stability === 'string') out.powerStructure = { ...ps, stability: another ? ps.stability.replace(ORDER[0], ORDER[1]) : ps.stability.replace(ORDER_OF_TRADE, 'Unstable') };
  if (isRec(es) && isRec(es.safetyProfile)) {
    const sp = { ...es.safetyProfile };
    if (typeof sp.safetyLabel === 'string') sp.safetyLabel = sp.safetyLabel.replace(SAFETY_LABEL[0], SAFETY_LABEL[1]);
    if (str(sp.safetyDesc).startsWith(SAFETY_LEAD)) sp.safetyDesc = small ? SAFETY_DESC.small : SAFETY_DESC.other;
    if (Array.isArray(sp.crimeTypes)) sp.crimeTypes = sp.crimeTypes.filter((c) => !(isRec(c) && c.type === SAFETY_TYPE));
    out.economicState = { ...es, safetyProfile: sp };
  }
  if (isRec(av)) out.availableServices = Object.fromEntries(Object.entries(av).map(([k, rows]) => [k, Array.isArray(rows) ? rows.filter((r) => !(isRec(r) && r.institution === SERVICE_MARK)) : rows]));
  if (typeof scene === 'string') out.arrivalScene = ARRIVAL_LINES.reduce((t, [was, now]) => t.replace(was, now), scene);
  return out;
}

/** The word on public order: the word, its ending in brackets or after a dash or a colon, and what the birth writes after either. */
const ORDER_WORD = /^(.+?)(?: \(| \u2014 |: ).*?(; monsters on the roads)?$/s;
/**
 * The three lines that would be told in broken words where they name a hidden power: the word on public order keeps its first word and loses its ending,
 * the safety line loses the sentence, and the recent conflict is not told, as in a village that is born with none (nor by the pressure line, where that
 * is the same line). The seat's own power is told by the folk's name in the last two (readerFace.js). The server's twin is `_reader_face_unnamed`; the same object where nothing leaves.
 * @param {Rec} s @param {string[]} names every hidden power's @param {string[]} beside those of the ones beside the seat @returns {Rec}
 */
function unnamed(s, names, beside) {
  const { powerStructure: ps, economicState: es } = s;
  let out = s;
  if (isRec(ps)) {
    const word = ORDER_WORD.exec(str(ps.stability));
    if (word && holds(str(ps.stability).slice(word[1].length), names)) out = { ...out, powerStructure: { ...ps, stability: `${word[1]}${word[2] ?? ''}` } };
    if (typeof ps.recentConflict === 'string' && holds(ps.recentConflict, beside)) {
      if (s.pressureSentence === ps.recentConflict) out = { ...out, pressureSentence: null };
      out = { ...out, powerStructure: { .../** @type {Rec} */ (out.powerStructure), recentConflict: null } };
    }
  }
  if (isRec(es) && isRec(es.safetyProfile) && typeof es.safetyProfile.safetyDesc === 'string' && holds(es.safetyProfile.safetyDesc, beside)) {
    out = { ...out, economicState: { ...es, safetyProfile: { ...es.safetyProfile, safetyDesc: es.safetyProfile.safetyDesc.split(/(?<=[.!?]) +/).filter((t) => !holds(t, beside)).join(' ') } } };
  }
  return out;
}

/** What a record says by the hidden powers (`gone`: their rows), in the seat or beside it: the notes, the history, the lines on the trade, the lines that name them. @param {Rec} s @param {ReadonlyArray<Rec>} gone @param {unknown} held @param {string} seated @param {boolean} small @returns {Rec} */
export function hiddenUnsaid(s, gone, held, seated, small) {
  const shown = shownPowers(s, held, seated);
  let out = s;
  if (isRec(s.history)) {
    const past = gone.reduce((/** @type {Rec} */ h, row) => pastFaced(h, { own: [factionDisplayNameOf(row)], crime: isTrade(row), row }, shown), s.history);
    if (past !== s.history) out = { ...out, history: past };
  }
  const names = (/** @type {ReadonlyArray<Rec>} */ rows) => doorSpeltNames(rows.flatMap(namesOf).filter(Boolean));
  const inSeat = (/** @type {Rec} */ f) => f.isGoverning === true || (seated !== '' && factionDisplayNameOf(f) === seated);
  if (gone.some(isTrade)) {
    if (Object.hasOwn(s, 'coherenceNotes')) out = { ...out, coherenceNotes: tradeNotesBorne(s, held, seated) };
    out = tradeFaced(out, shown, false, small, names(gone));
  }
  return unnamed(out, names(gone), names(gone.filter((f) => !inSeat(f))));
}
