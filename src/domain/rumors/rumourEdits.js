/**
 * domain/rumors/rumourEdits.js: THE MAKER'S CHOICES ON THE TOWN'S RUMOURS (RUMOURS EDIT 1; the owner's words of about 21:07 UTC
 * on 2026-12-21: "add the quill to the rumors page as well so DMs can edit content or choose from the pool and which NPCs are
 * included"; the chair's design and its ruling of the same evening on where they are stored).
 *
 *   rumourEditsOf(settlement)       the stored choices, read fail closed: `{ edits, added }`
 *   ADDABLE_POOLS                   the pools an added rumour is picked from
 *   toldIdsOf(rumor)                the people a made rumour's telling names, by its line's slots
 *   rumourTruthOf(s, matter, ids)   what the record holds of a rumour's matter for the people named: its kind and its line
 *
 * WHERE THEY ARE STORED: under the record's `dmNotes.rumours` (the chair's ruling): a key no reader's road serves (the public
 * projection's allowlist omits it, its deep denylist and the server's full projection drop it, the import strip drops it).
 * Nothing of it is ever copied into a field a reader is served; a reader is served a lifted rumour's words and where it is
 * heard by the lift's own stamp alone.
 *
 * THE SHAPE: `{ edits: { [rumour id]: Choice }, added: Added[] }`. A Choice holds any of: `words` (the maker's own words for the
 * telling), `truth` (the maker's truth, for words the maker wrote), `line` (a line of the rumour's own pool, by its place),
 * `people` (`{ person?, other?, target? }`: the people the line's slots name, by id; beside the maker's own words the people the
 * DM's truth names, '' for no one), `place` (the name of a house the town
 * holds where it is heard; '' for nowhere). `removed` (REMOVING 1) lists the made rumours the maker deleted, by id; a record without
 * it holds none, and it is written only where it holds one. An Added holds its own id (`rumour.own.<n>`) and either the maker's `words` (with
 * `truth`) or a `pool` of ADDABLE_POOLS, a `line` and its `people`; and `place`.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/rumors/rumourEdits.test.js
 */
import { rumorFactsOf, OPEN_MATTERS, POWER_MATTERS } from './townRumors.js';
import { betweenThemOf, TIE_GROUP } from '../voices/personGrounds.js';
import { bondsOf } from '../voices/bonds.js';
import { debtorFirst } from '../../data/people/debtorOf.js';

/** The door's word for the page's one step. */
export const EDIT_RUMOURS = 'edit-rumours';
/** An added rumour's id begins so: never a made rumour's (`rumor.<n>...`). */
export const OWN_RUMOUR_PREFIX = 'rumour.own.';
/** An added rumour's whole id: the prefix and up to 32 small letters and digits (no ':', so its eye's address is one address). */
export const OWN_RUMOUR_ID = /^rumour\.own\.[0-9a-z]{1,32}$/;
/** The bound of the maker's words for a telling, and of the maker's truth, in visible characters (FOR STRIKING). */
export const RUMOUR_WORDS_MAX = 200;
export const RUMOUR_TRUTH_MAX = 200;
/** The most rumours a maker may add (FOR STRIKING). */
export const ADDED_MAX = 40;
/** The slots of a line that name a person. */
export const PERSON_SLOTS = Object.freeze(['person', 'other', 'target']);
/**
 * THE POOLS AN ADDED RUMOUR IS PICKED FROM (a gap closed small, FOR STRIKING): the town's telling pools whose every slot names a
 * person, so that the people chosen are the whole of what a pick needs.
 */
export const ADDABLE_POOLS = Object.freeze(['true.secret', 'tell.cold-tie', 'tell.debt', 'true.bond',
  'false.short-weight', 'false.night-goods', 'false.favour-bought', 'false.sweetheart']);

/** @param {unknown} v @returns {Record<string, any> | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : null);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * @typedef {{ words?: string, truth?: string, line?: number, people?: Record<string, string>, place?: string }} RumourChoice
 * @typedef {RumourChoice & { id: string, pool?: string }} AddedRumour
 * @typedef {{ edits: Record<string, RumourChoice>, added: AddedRumour[], removed?: string[] }} RumourEdits
 */

/** @param {unknown} raw @returns {RumourChoice | null} a choice read fail closed: a field of the wrong shape is left out */
function choiceOf(raw) {
  const c = rec(raw);
  if (!c) return null;
  /** @type {RumourChoice} */ const out = {};
  if (typeof c.words === 'string' && c.words.trim()) out.words = c.words;
  if (typeof c.truth === 'string' && c.truth.trim()) out.truth = c.truth; // chosen or typed, printed as it is stored
  if (Number.isInteger(c.line) && c.line >= 0) out.line = c.line;
  const people = rec(c.people);
  if (people) {
    // beside the maker's own words a place may be left empty ('': no one named); a line of a pool names someone in each
    const named = Object.fromEntries(PERSON_SLOTS.filter((k) => str(people[k]) || (out.words && people[k] === '')).map((k) => [k, str(people[k])]));
    if (Object.keys(named).length) out.people = named;
  }
  if (typeof c.place === 'string') out.place = c.place.trim();
  return out;
}

/**
 * The stored choices, read fail closed: anything that is not an overlay is read as none.
 * @param {unknown} settlement @returns {RumourEdits}
 */
export function rumourEditsOf(settlement) {
  const stored = rec(rec(rec(settlement)?.dmNotes)?.rumours);
  /** @type {RumourEdits} */ const out = { edits: {}, added: [] };
  if (!stored) return out;
  const edits = rec(stored.edits);
  if (edits) {
    for (const [id, raw] of Object.entries(edits)) {
      const c = choiceOf(raw);
      if (c && Object.keys(c).length) out.edits[id] = c;
    }
  }
  if (Array.isArray(stored.added)) {
    for (const raw of stored.added.slice(0, ADDED_MAX)) {
      const a = rec(raw);
      const c = choiceOf(raw);
      const id = str(a?.id);
      if (!c || !OWN_RUMOUR_ID.test(id)) continue;
      const pool = str(a?.pool);
      if (pool && ADDABLE_POOLS.includes(pool)) out.added.push({ ...c, id, pool });
      else if (!pool && c.words) out.added.push({ ...c, id });
    }
  }
  const removed = Array.isArray(stored.removed) ? [...new Set(stored.removed.map(str).filter(Boolean))] : [];
  if (removed.length) out.removed = removed;
  return out;
}

/**
 * The people a made rumour's telling names, by its line's slots (`rumorWords.js :: tell` fills them so): a dead wrong rumour of an
 * opened subject names whom it is aimed at in {person}; a half right rumour of a secret its wrong one in {person}, of a cold tie
 * in {other}.
 * @param {Record<string, any>} r @returns {Record<string, string>}
 */
export function toldIdsOf(r) {
  const matter = str(r.matter);
  const person = r.kind === 'false' && OPEN_MATTERS.includes(matter) && !POWER_MATTERS.includes(matter) ? str(r.target)
    : r.kind === 'half' && matter === 'secret' ? str(r.wrong) : str(r.person);
  const other = r.kind === 'half' && matter === 'cold-tie' ? str(r.wrong) : str(r.other);
  return Object.fromEntries(Object.entries({ person, other, target: str(r.target) }).filter(([, v]) => v));
}

/** @param {string} pool @returns {string} the matter a telling pool speaks of */
export function matterOfPool(pool) {
  return pool.replace(/^(tell|true|false)\./, '');
}

/**
 * WHAT THE RECORD HOLDS of a rumour's matter for the people its telling names: its kind, the maker's-fold line (a pool of
 * `so.*`) and the people that line names. Read for a rumour whose people the maker chose, so a choice that makes it untrue says
 * so. A matter of no person (a power, a house, a trade) is not read here.
 * @param {Record<string, any>} s @param {string} matter @param {Record<string, string>} ids the telling's slots
 * @returns {{ kind: 'true' | 'half' | 'false', so: string, names: Record<string, string> } | null}
 */
export function rumourTruthOf(s, matter, ids, line = '') {
  const facts = rumorFactsOf(s);
  const a = str(ids.person) || str(ids.target);
  const b = str(ids.other);
  if (!a) return null;
  const ties = debtorFirst(s.relationships, s.npcs).map(rec).filter((t) => t !== null);
  const npc = facts.people.get(a);
  const debtOf = (/** @type {string} */ x) => ties.find((t) => str(t.type) === 'debtor_creditor' && str(t.from) === x);
  if (matter === 'secret') {
    return npc?.secret ? { kind: 'true', so: 'so.true.secret', names: { person: a } } : { kind: 'false', so: 'so.false.nothing', names: { target: a } };
  }
  if (matter === 'cold-tie') {
    const between = b ? coldBetweenTwo(ties, a, b) : null;
    if (!between) return { kind: 'false', so: 'so.false.cold-tie', names: { target: a, other: b } };
    return between === 'enemies' ? { kind: 'true', so: 'so.true.cold-tie', names: { person: a, other: b } } : { kind: 'half', so: `so.cold.${between}`, names: { person: a, other: b } };
  }
  if (matter === 'debt') return debtTruthOf(ties, a, b, line);
  if (matter === 'bond') {
    const bond = bondsOf(s).get(a);
    const with_ = str(bond?.present?.other);
    if (with_ && with_ === b) return { kind: 'true', so: 'so.true.bond', names: { person: a, other: b } };
    if (with_) return { kind: 'false', so: 'so.true.bond', names: { person: a, other: with_ } };
    return { kind: 'false', so: 'so.false.nothing', names: { target: a } };
  }
  // a dead wrong rumour's small matter: its note, as the set reads it (`townRumors.js :: composeRumors`). IT IS TRUE ONLY WHERE THE RECORD HOLDS THE THING
  // ITSELF, somebody they are courting; the words of a card that speak of the like (`heldByTheCard.js`) pass a tale over and prove none
  const debtor = !!debtOf(a);
  const held = matter === 'sweetheart' && bondsOf(s).get(a)?.present?.kind === 'courting';
  return { kind: held ? 'true' : 'false', so: npc?.secret || debtor ? 'so.false.something' : 'so.false.nothing', names: { target: a } };
}

/**
 * WHAT LIES BETWEEN TWO PEOPLE A RUMOUR SETS AT ODDS: read from the kind of their tie, never from its type alone. Rivals can like
 * each other, two with a hold on each other work together, and a kept secret is no quarrel; "bad blood" is so of enemies alone.
 * Where two ties stand between them the worst is told.
 * @param {Record<string, any>[]} ties @param {string} a @param {string} b @returns {string | null} null where nothing of the sort stands between them
 */
export function coldBetweenTwo(ties, a, b) {
  const kinds = ties.filter((t) => TIE_GROUP[str(t.type)] === 'rival' && [str(t.from), str(t.to)].includes(a) && [str(t.from), str(t.to)].includes(b))
    .map((t) => betweenThemOf(t));
  return ['enemies', 'orders', 'rivals', 'hold', 'secret'].find((k) => kinds.includes(k)) ?? null;
}
/** The tellings of bad blood between two powers that are true of two who are at odds, and of two who only compete (`rumorLines.js`, `tell.cold-power`). */
const TRUE_OF_POWERS = Object.freeze(/** @type {Record<string, Set<string>>} */ ({
  tense: new Set(['RUM.tell.cold-power.2', 'RUM.tell.cold-power.4', 'RUM.tell.cold-power.5']), competitive: new Set(['RUM.tell.cold-power.5']),
}));
/**
 * WHAT LIES BETWEEN TWO POWERS a rumour sets at odds: bad blood where the record holds them hostile, or a quarrel of theirs its
 * pages list; else what their tie is. @param {Record<string, any>} s @param {string} p @param {string} q @param {string} line the telling's id
 * @returns {{ held: 'hostile' | 'tense' | 'competitive', fits: boolean }}
 */
export function coldBetweenPowers(s, p, q, line) {
  const both = (/** @type {unknown} */ pair) => Array.isArray(pair) && pair.map(str).includes(p) && pair.map(str).includes(q);
  const types = (rec(s.powerStructure)?.factionRelationships ?? []).filter((/** @type {any} */ r) => both(rec(r)?.pair)).map((/** @type {any} */ r) => str(r.type));
  const quarrel = (Array.isArray(s.conflicts) ? s.conflicts : []).some((/** @type {any} */ c) => both(rec(c)?.parties));
  const held = quarrel ? 'hostile' : types.includes('hostile') || types.includes('rival') ? 'hostile' : types.includes('tense') ? 'tense' : types.includes('competitive') ? 'competitive' : 'hostile';
  return { held, fits: held === 'hostile' || TRUE_OF_POWERS[held].has(line) };
}

/** The tellings of a debt that speak of money, those that name only the one said to owe, and the one that says no more than that there is a debt (`rumorLines.js`, `tell.debt`). */
const SPEAKS_OF_MONEY = new Set([2, 5, 6, 7, 8].map((n) => `RUM.tell.debt.${n}`));
const NAMES_THE_DEBTOR = new Set([6, 7, 8, 9, 10].map((n) => `RUM.tell.debt.${n}`));
const NAMES_NO_SIDE = 'RUM.tell.debt.4';
/** The lines of an old debt that is owed in coin: a fine paid for them, a sum borrowed (`npcData.js`, `old_debt`). */
const OWED_IN_COIN = new Set([3, 4]);
/**
 * WHAT A TIE OF DEBT HOLDS, by its kind and its line, never by its type alone: money, a favour, a secret, or another hold.
 * @param {Record<string, any>} t @returns {'money' | 'favour' | 'secret' | 'hold'}
 */
export function heldByTie(t) {
  const key = str(t.archetypeKey);
  if (key === 'handler_leverage_secret' || key === 'handler_leverage_crime') return 'secret';
  if (key === 'handler_leverage_loved') return 'hold';
  return key === 'old_debt' && !OWED_IN_COIN.has((Number(t.proseVariant) || 0) % 65536) ? 'favour' : 'money';
}
/**
 * WHAT IS SO OF A DEBT TOLD OF ONE PERSON, or of two: whether there is one, which way it runs, and what is owed, each beside
 * what the telling says and no more. @param {Record<string, any>[]} ties each debt from the one who owes (`debtorFirst`) @param {string} a the one said to owe @param {string} b
 * the one said to be owed, '' for none @param {string} [line] the telling's id
 * @returns {{ kind: 'true' | 'half' | 'false', so: string, names: Record<string, string> }}
 */
export function debtTruthOf(ties, a, b, line = '') {
  const debts = ties.filter((t) => str(t.type) === 'debtor_creditor');
  const between = (/** @type {string} */ x, /** @type {string} */ y) => debts.find((t) => str(t.from) === x && str(t.to) === y);
  const alone = !b || NAMES_THE_DEBTOR.has(line);
  const own = debts.filter((t) => str(t.from) === a);
  const back = b ? between(b, a) : undefined;
  // of one person alone: the money they owe; where they owe none, the rumour's own two are answered before a kindness to a third
  const direct = (b ? between(a, b) : undefined) ?? (alone ? own.find((t) => heldByTie(t) === 'money') ?? (back ? undefined : own.find((t) => heldByTie(t) === 'favour') ?? own[0]) : undefined);
  if (direct) {
    const names = { person: a, other: str(direct.to) };
    const held = heldByTie(direct);
    if (held === 'money') return { kind: 'true', so: 'so.true.debt', names };
    if (held === 'favour') return SPEAKS_OF_MONEY.has(line) ? { kind: 'half', so: 'so.debt.favour-not-money', names } : { kind: 'true', so: 'so.debt.favour', names };
    return { kind: 'half', so: `so.debt.${held}`, names };
  }
  if (back) {
    const names = { person: a, other: b };
    const held = heldByTie(back);
    if (held !== 'money' && held !== 'favour') return { kind: 'false', so: `so.debt.back-${held}`, names };
    const favour = held === 'favour' ? '-favour' : '';
    if (NAMES_THE_DEBTOR.has(line)) return { kind: 'false', so: `so.debt.is-owed${favour}`, names };
    if (line === NAMES_NO_SIDE) return { kind: 'true', so: `so.debt.between${favour}`, names };
    return { kind: 'half', so: favour ? 'so.debt.back-favour' : 'so.half.debt', names };
  }
  if (own.length) { const held = heldByTie(own[0]); return { kind: 'false', so: held === 'money' ? 'so.true.debt' : `so.debt.${held}`, names: { person: a, other: str(own[0].to) } }; }
  return { kind: 'false', so: 'so.false.debt', names: { target: a } };
}
