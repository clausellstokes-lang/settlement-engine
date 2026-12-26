/**
 * domain/townEdit/rumourEdit.js: THE MAKER'S CHOICES ON THE TOWN'S RUMOURS THROUGH THE ONE DOOR (RUMOURS EDIT 1, unit (1); the
 * owner's words of about 21:07 UTC on 2026-12-21; the chair's design and its ruling on where the choices are stored).
 *
 * ONE STEP, `edit-rumours`, carries the Rumours page's choices together: `rumours` is the whole overlay the page leaves
 * (`rumourEdits.js`: `{ edits, added, removed }`), written under the record's `dmNotes.rumours` in place of the one stored. The made
 * set is not written: it is read at view time, and the overlay laid over it there (`rumorWords.js :: townRumorWordsOf`); a made
 * rumour the maker deleted is told by its id in `removed` (REMOVING 1).
 *
 * REFUSALS, the record untouched: `bad_change` (no overlay, or more added rumours than ADDED_MAX, or an added id twice);
 * `unknown_rumour` (an edit of no rumour the town makes); `unknown_person` (a person the set may not name); `unknown_house`;
 * `bad_line` (no line of the rumour's own pool); `bad_pool` (an added rumour of no pool of ADDABLE_POOLS, or of none and no
 * words); the maker's words' and truth's (`typedWords.js`): `bad_words`, `words_too_long`, `words_refused`.
 *
 * WHAT THE STORED RUMOUR ALREADY NAMED AND WHAT IS GONE NOW IS LET GO (SAMPLE CURES S17): the page hands every stored choice back at each
 * Save, so a house or a person that has left since is no refusal: the place is left empty, a person's place too beside the maker's own
 * words; a line of a pool keeps what the page shows for it, the town's own telling. One chosen anew that does not stand is refused.
 */
import { sameJson } from '../../kernel/sameJson.js';
import { townRumorsOf, rumorFactsOf } from '../rumors/townRumors.js';
import { rumorFrameOf, namedSlotsOf, readyRumoursOf, townRumorWordsOf } from '../rumors/rumorWords.js';
import { isTyped } from '../editKit/typedByMaker.js';
import { namesOf, wordsCompared } from '../editKit/wordsCompared.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { typedWords } from './typedWords.js';
import { rumourEditsOf, EDIT_RUMOURS, OWN_RUMOUR_ID, ADDABLE_POOLS, ADDED_MAX, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../rumors/rumourEdits.js';

/** @typedef {Record<string, any>} Rec */

/** @param {unknown} v @returns {Rec | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : null);

/**
 * One choice, read against the town: the stored form, or a refusal.
 * @param {Rec} raw @param {string} pool @param {{ people: Map<string, unknown>, houses: Set<string> }} town @param {Rec} [stored] the same rumour's stored choice
 * @returns {{ code: string, detail?: number } | { choice: Rec }}
 */
function checked(raw, pool, town, stored = {}) {
  /** @type {Rec} */ const out = {};
  for (const [key, bound] of /** @type {const} */ ([['words', RUMOUR_WORDS_MAX], ['truth', RUMOUR_TRUTH_MAX]])) {
    if (raw[key] === undefined) continue;
    const typed = typedWords(raw[key], bound);
    if ('code' in typed) return typed;
    if (typed.words) out[key] = typed.words;
  }
  if (raw.line !== undefined) {
    if (!Number.isInteger(raw.line) || raw.line < 0 || raw.line >= (RUMOR_LINES[pool] || []).length) return { code: 'bad_line' };
    out.line = raw.line;
  }
  if (raw.people !== undefined) {
    const people = rec(raw.people);
    if (!people) return { code: 'bad_change' };
    const gone = (/** @type {unknown} */ id) => typeof id === 'string' && id !== '' && !town.people.has(id) && Object.values(rec(stored.people) || {}).includes(id);
    // a line of the pool saved as it was, with somebody gone: the page shows the town's own telling, and that is what stays
    if (!out.words && raw.pool === undefined && Object.values(people).some(gone) && Object.keys({ ...raw, ...stored }).every((key) => sameJson(raw[key], stored[key]))) return { choice: {} };
    const slots = namedSlotsOf(pool, !!out.words); // beside the maker's own words a place may be left empty
    /** @type {Rec} */ const named = {};
    for (const [slot, id] of Object.entries(people)) {
      if (!slots.includes(slot)) return { code: 'bad_change' };
      if (id === '' && out.words) { named[slot] = ''; continue; }
      if (gone(id)) { if (out.words) named[slot] = ''; continue; }
      if (typeof id !== 'string' || !town.people.has(id)) return { code: 'unknown_person' };
      named[slot] = id;
    }
    if (Object.keys(named).length) out.people = named;
  }
  if (raw.place !== undefined) {
    const place = typeof raw.place === 'string' ? raw.place.trim() : null;
    if (place === null || (place && !town.houses.has(place) && place !== stored.place)) return { code: 'unknown_house' };
    out.place = town.houses.has(place) ? place : '';
  }
  return { choice: out };
}

/** @type {Record<'words' | 'truth', Set<string>> | null} */
let lines = null;
/** Every telling of the pools and every truth of one, its kind before it, as they are compared: a place for a name is a name's one sign. */
function poolLines() {
  if (lines) return lines;
  const of = (/** @type {RegExp} */ pools) => Object.entries(RUMOR_LINES).filter(([pool]) => pools.test(pool)).flatMap(([, list]) => list.map((l) => l.text));
  const said = (/** @type {string[]} */ texts) => new Set(texts.map((text) => wordsCompared(text, [])));
  lines = { words: said(of(/^(?:tell|true|half|false)\./)), truth: said(of(/^kind\./).flatMap((kind) => of(/^so\./).map((so) => `${kind}. ${so}`))) };
  return lines;
}

/**
 * A choice with those of its texts named that its maker typed (`typed`). A text that says what was stored keeps what was known of it; another is held
 * against what the settlement tells there itself and every rumour suggested for it.
 * @param {Rec} settlement @param {string} id @param {Rec} choice @param {Rec | undefined} was the stored one
 * @param {((choice: Rec) => Rec) | null} alone the overlay that holds a choice and no other; null for a rumour the settlement tells nothing of itself @returns {Rec}
 */
function withTyped(settlement, id, choice, was, alone) {
  const fields = /** @type {const} */ (['words', 'truth']).filter((field) => choice[field]);
  if (!fields.length) return choice;
  // the readers keep what they made of a settlement by the object they were handed, and this one is still being written: they are handed another
  const s = { ...settlement };
  const names = namesOf(s);
  const { words: _words, truth: _truth, ...bare } = choice;
  /** @type {import('../rumors/rumorWords.js').RumorWords | null | undefined} */
  let told;
  const own = (/** @type {'words' | 'truth'} */ field) => {
    if (told === undefined) told = !alone ? null : townRumorWordsOf({ ...s, dmNotes: { rumours: alone(bare) } }).find((w) => w.id === id) ?? null;
    return !told ? '' : field === 'words' ? told.telling : `${told.kind}. ${told.so}`;
  };
  /** @type {ReturnType<typeof readyRumoursOf> | undefined} */
  let ready;
  const typed = fields.filter((field) => {
    if (was?.[field] && wordsCompared(was[field], names) === wordsCompared(choice[field], names)) return was.typed?.includes(field);
    // the quickest first: a line of the pools with a name of the settlement in each place for one; then what is told here; the suggestions last
    return !poolLines()[field].has(wordsCompared(choice[field], names)) && isTyped(choice[field], [own(field)], names)
      && isTyped(choice[field], (ready ??= readyRumoursOf(s, id)).map((r) => r[field]), names);
  });
  return typed.length ? { ...choice, typed } : choice;
}

/**
 * @param {Rec} settlement the door's copy @param {Rec} change `{ kind, rumours: { edits, added, removed? } }`
 * @returns {{ ok: true, settlement: Rec, delta: import('./delta.js').DeltaLine[] } | { ok: false, code: string, detail?: number }}
 */
function apply(settlement, change) {
  const next = rec(change.rumours);
  if (!next) return { ok: false, code: 'bad_change' };
  const edits = next.edits === undefined ? {} : rec(next.edits);
  const added = next.added === undefined ? [] : next.added;
  if (!edits || !Array.isArray(added) || added.length > ADDED_MAX) return { ok: false, code: 'bad_change' };
  const made = new Map(townRumorsOf(settlement).map((r) => [r.id, r]));
  // THE MADE RUMOURS THE MAKER DELETED (REMOVING 1): each one the town makes, once; an edit of one leaves with it
  const removed = next.removed === undefined ? [] : next.removed;
  if (!Array.isArray(removed) || new Set(removed).size !== removed.length) return { ok: false, code: 'bad_change' };
  if (removed.some((id) => typeof id !== 'string' || !made.has(id))) return { ok: false, code: 'unknown_rumour' };
  const town = {
    people: rumorFactsOf(settlement).people,
    houses: new Set(liveInstitutions(settlement).map((i) => (typeof rec(i)?.name === 'string' ? String(rec(i)?.name).trim() : '')).filter(Boolean)),
  };
  const held = rumourEditsOf(settlement);
  /** @type {Rec} */ const storedEdits = {};
  for (const [id, raw] of Object.entries(edits)) {
    const r = made.get(id);
    if (!r) return { ok: false, code: 'unknown_rumour' };
    if (!rec(raw)) return { ok: false, code: 'bad_change' };
    const frame = rumorFrameOf(settlement, r);
    const got = checked(/** @type {Rec} */ (raw), frame?.pool || '', town, held.edits[id]);
    if ('code' in got) return { ok: false, ...got };
    if (Object.keys(got.choice).length && !removed.includes(id)) storedEdits[id] = withTyped(settlement, id, got.choice, held.edits[id], (choice) => ({ edits: { [id]: choice }, added: [] }));
  }
  /** @type {Rec[]} */ const storedAdded = [];
  const ids = new Set();
  for (const raw of added) {
    const a = rec(raw);
    if (!a || typeof a.id !== 'string' || !OWN_RUMOUR_ID.test(a.id) || ids.has(a.id)) return { ok: false, code: 'bad_change' };
    ids.add(a.id);
    const pool = a.pool === undefined ? '' : a.pool;
    if (pool !== '' && !ADDABLE_POOLS.includes(/** @type {string} */ (pool))) return { ok: false, code: 'bad_pool' };
    const was = held.added.find((h) => h.id === a.id);
    const got = checked(a, /** @type {string} */ (pool), town, was);
    if ('code' in got) return { ok: false, ...got };
    if (!pool && !got.choice.words) return { ok: false, code: 'bad_pool' };
    if (pool && got.choice.line === undefined) return { ok: false, code: 'bad_line' };
    storedAdded.push(withTyped(settlement, a.id, { id: a.id, ...(pool ? { pool } : {}), ...got.choice }, was, pool ? (choice) => ({ edits: {}, added: [choice] }) : null));
  }
  const notes = rec(settlement.dmNotes) || {};
  settlement.dmNotes = { ...notes, rumours: { edits: storedEdits, added: storedAdded, ...(removed.length ? { removed: [...removed] } : {}) } };
  return { ok: true, settlement, delta: [{ op: 'change', thing: { kind: 'part', name: 'dmNotes' }, field: 'rumours', cause: 'rumours_edited' }] };
}

export default { kind: EDIT_RUMOURS, apply };
