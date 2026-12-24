/**
 * domain/changeLog/changeLog.js: THE MAKER'S OWN CHANGES, AS THEY ARE KEPT (CHRONICLE 1; the owner's words of 2026-12-23, "All it does is
 * record any changes based on date and time that the user did").
 *
 * WHERE IT STANDS: the saved row's own campaign state, under `changeLog`, newest last. Nothing here writes a row
 * (components/changeLog/changeLogWriter.js does) and nothing here says a sentence (components/changeLog/changeLogWords.js does): an entry holds FACTS.
 *
 * NOTHING STORED IS TRUSTED. A maker can bring in a data file of their own, so `readChangeLog` takes the stored list as it is found, drops
 * what has not the form, and caps every length. What it hands on is text, never markup.
 *
 * @typedef {'institutions' | 'goods' | 'crises' | 'powers' | 'people' | 'settlement' | 'texts'} Kind
 * @typedef {'institution' | 'backs' | 'export' | 'import' | 'crisis' | 'power' | 'government' | 'ruler' | 'person' | 'tie' | 'quarrel'
 *   | 'words' | 'notes' | 'town' | 'rumour' | 'event' | 'tension' | 'snapshot' | 'destroyed' | 'link' | PlacePart | 'resource'} Of
 * @typedef {'size' | 'population' | 'terrain' | 'route' | 'threat'} PlacePart the parts of "Change settlement", `was` and `name` as the page prints them
 * @typedef {'add' | 'remove' | 'change' | 'rename' | 'choose' | 'restore'} ActWord
 * @typedef {'card' | 'place' | 'tie' | 'quarrel'} On
 * @typedef {{ act: ActWord, of: Of, id?: string, name?: string, was?: string, other?: string, otherId?: string, fields?: string[], n?: number, part?: string, on?: On }} Act
 *   `name`: as the page printed it that day, `id`: what the dossier's links know it by; `was`: the name before a rename; `other`, `otherId`: the
 *   second of a tie's or a quarrel's two; `fields`: what of a person, or which of the notes; `n`: how many rumours or links; of `words`, `part`: the
 *   address of the part they stand on, `on`: what that part is; of a `resource` set to a state, `other`: the state (`RESOURCE_WORDS` of changeLogWords.js)
 * @typedef {{ label?: string, words: string }} CardLine a head has no words, a line may have no label
 * @typedef {{ of: Of, name: string, lines: CardLine[] }} KeptCard
 * @typedef {{ added?: string[], removed?: string[], seat?: Pair, government?: Pair, ruler?: Pair, pages?: string[] }} Along what came with it
 * @typedef {{ was: string, now: string }} Pair
 * @typedef {{ id: string, at: string, kinds: Kind[], acts: Act[], by?: 'undo' | 'redo', along?: Along, cards?: KeptCard[], older?: true }} Entry
 *   `older`: older entries than this one have dropped off
 */

import { wallClockMs } from '../clock.js';

/** How many changes a settlement keeps, and how many deleted cards. Measured 2026-12-23: 500 and 50 weigh more than a village's own record, so the
 *  smaller pair the order names for that case stands. */
export const LOG_MOST = 200;
export const CARDS_MOST = 25;
/** How many letters the whole stored log may hold. 200 plain lines with 25 of the longest cards measured are under 80,000. */
export const LOG_SIZE_MOST = 100_000;
/** An entry dated further ahead of now than this is no change that was made. */
const AHEAD_MS = 24 * 60 * 60 * 1000;
/** The same text written again within this time is one entry. */
export const SAME_TEXT_MS = 60 * 60 * 1000;

/** The kinds of the page's choice, in its order. @type {ReadonlyArray<Kind>} */
export const KINDS = Object.freeze(['institutions', 'goods', 'crises', 'powers', 'people', 'settlement', 'texts']);
/** The parts of a changed place, in the order a sentence tells them. @type {ReadonlyArray<PlacePart>} */
export const PLACE_PARTS = Object.freeze(['size', 'population', 'terrain', 'route', 'threat']);
/** Which kind a change of each thing stands under. @type {Readonly<Record<Of, Kind | null>>} */
export const KIND_OF = Object.freeze({
  institution: 'institutions', backs: 'institutions', export: 'goods', import: 'goods', crisis: 'crises', power: 'powers', government: 'powers', ruler: 'powers',
  person: 'people', tie: 'people', quarrel: 'people', words: 'texts', notes: 'texts', town: 'texts', rumour: 'texts', event: 'texts', tension: 'texts', snapshot: null,
  destroyed: null, link: null,
  size: 'settlement', population: 'settlement', terrain: 'settlement', route: 'settlement', threat: 'settlement', resource: 'settlement',
});
const ACTS = Object.freeze(['add', 'remove', 'change', 'rename', 'choose', 'restore']);

/** The most a stored thing may hold: letters of a name, of a label, of a line; acts, names and lines in one. */
const MOST = Object.freeze({ id: 160, name: 300, label: 80, text: 4000, acts: 60, names: 120, lines: 60, cards: 40 });

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @param {number} most @returns {string} */
const text = (v, most) => (typeof v === 'string' ? v.slice(0, most).trim() : '');
/** @param {unknown} v @returns {string[]} */
const names = (v) => (Array.isArray(v) ? v.slice(0, MOST.names).map((n) => text(n, MOST.name)).filter(Boolean) : []);
/** @param {unknown} v @returns {Pair | null} */
const pair = (v) => (isRecord(v) && text(v.now, MOST.name) ? { was: text(v.was, MOST.name), now: text(v.now, MOST.name) } : null);
/** Only what holds something. @template {Record<string, unknown>} T @param {T} o @returns {Partial<T>} */
const filled = (o) => /** @type {Partial<T>} */ (Object.fromEntries(Object.entries(o).filter(([, v]) => (Array.isArray(v) || typeof v === 'string' ? v.length > 0 : v != null))));

/** The kinds a list of acts stands under, in the choice's order. @param {ReadonlyArray<Act>} acts @returns {Kind[]} */
export const kindsOf = (acts) => KINDS.filter((kind) => acts.some((a) => KIND_OF[a.of] === kind));

/** @param {unknown} raw @returns {Act | null} */
function readAct(raw) {
  if (!isRecord(raw) || !ACTS.includes(text(raw.act, MOST.id)) || typeof raw.of !== 'string' || !Object.hasOwn(KIND_OF, raw.of)) return null;
  const n = typeof raw.n === 'number' && Number.isInteger(raw.n) && raw.n > 0 && raw.n < 1000 ? raw.n : null;
  const act = /** @type {Act} */ ({ act: raw.act, of: raw.of, ...filled({ id: text(raw.id, MOST.id), name: text(raw.name, MOST.name), was: text(raw.was, MOST.name),
    other: text(raw.other, MOST.name), otherId: text(raw.otherId, MOST.id), fields: names(raw.fields).slice(0, 20), n, part: text(raw.part, MOST.id),
    on: ['card', 'place', 'tie', 'quarrel'].find((on) => on === raw.on) || '' }) });
  // what a sentence cannot be made without
  if (act.of === 'notes') return act.fields ? act : null;
  if (act.of === 'rumour') return act;
  // these two are said without a name, and hold none
  if (act.of === 'destroyed' || act.of === 'link') return act.act === 'remove' ? { act: act.act, of: act.of, ...(n ? { n } : {}) } : null;
  if (!act.name) return null;
  if ((act.act === 'rename' || PLACE_PARTS.some((part) => part === act.of)) && !act.was) return null;
  if (act.of === 'resource' && act.act === 'change' && !act.other) return null;
  const pairOf = act.of === 'words' ? act.on : act.of;
  if (act.of === 'words' && !act.on) return null;
  return (pairOf === 'tie' || pairOf === 'quarrel') && !act.other ? null : act;
}

/** @param {unknown} raw @returns {KeptCard | null} */
function readCard(raw) {
  if (!isRecord(raw) || typeof raw.of !== 'string' || !Object.hasOwn(KIND_OF, raw.of) || !text(raw.name, MOST.name)) return null;
  const lines = (Array.isArray(raw.lines) ? raw.lines : []).slice(0, MOST.lines).flatMap((/** @type {unknown} */ l) => {
    if (!isRecord(l)) return [];
    const [label, words] = [text(l.label, MOST.label), text(l.words, MOST.text)];
    return label || words ? [{ ...(label ? { label } : {}), words }] : [];
  });
  return { of: /** @type {Of} */ (raw.of), name: text(raw.name, MOST.name), lines };
}

/** @param {unknown} raw @returns {Along | null} */
function readAlong(raw) {
  if (!isRecord(raw)) return null;
  const along = filled({ added: names(raw.added), removed: names(raw.removed), seat: pair(raw.seat), government: pair(raw.government), ruler: pair(raw.ruler), pages: names(raw.pages) });
  return Object.keys(along).length ? /** @type {Along} */ (along) : null;
}

/** @param {unknown} raw @returns {Entry | null} */
function readEntry(raw) {
  if (!isRecord(raw)) return null;
  const id = text(raw.id, MOST.id);
  const time = typeof raw.at === 'string' && raw.at.length <= 40 ? Date.parse(raw.at) : NaN;
  const acts = (Array.isArray(raw.acts) ? raw.acts : []).slice(0, MOST.acts).map(readAct).filter((a) => a !== null);
  if (!id || Number.isNaN(time) || time > wallClockMs() + AHEAD_MS || !acts.length) return null;
  const along = readAlong(raw.along);
  const cards = (Array.isArray(raw.cards) ? raw.cards : []).slice(0, MOST.cards).map(readCard).filter((c) => c !== null);
  return { id, at: new Date(time).toISOString(), kinds: kindsOf(acts), acts, ...(raw.by === 'undo' || raw.by === 'redo' ? { by: raw.by } : {}),
    ...(along ? { along } : {}), ...(cards.length ? { cards } : {}), ...(raw.older === true ? { older: /** @type {const} */ (true) } : {}) };
}

/** @param {unknown} v how many letters it is stored in */
const sizeOf = (v) => JSON.stringify(v).length + 1;

/**
 * Held to the whole size: the oldest lines go first; where the newest alone is still too large, its cards go, then what came with it, then the line.
 * @param {Entry[]} list newest last @returns {Entry[]}
 */
function withinSize(list) {
  let [from, size] = [list.length, 40];
  while (from > 0 && size + sizeOf(list[from - 1]) <= LOG_SIZE_MOST) { from -= 1; size += sizeOf(list[from]); }
  if (from === 0) return list;
  if (from < list.length) return [{ ...list[from], older: true }, ...list.slice(from + 1)];
  const { cards = [], ...told } = list[list.length - 1];
  const { along: _along, ...bare } = told;
  const older = list.length > 1 ? { older: /** @type {const} */ (true) } : {};
  /** @type {Entry[]} */
  const smaller = [...cards.map((_, i) => ({ ...told, ...(i + 1 < cards.length ? { cards: cards.slice(i + 1) } : {}) })), told, bare];
  const fits = smaller.find((entry) => 40 + sizeOf(entry) <= LOG_SIZE_MOST);
  return fits ? [{ ...fits, ...older }] : [];
}

/** Held to the limits: the oldest go first, and of the number of cards a kept card goes before its line. @param {Entry[]} list newest last @returns {Entry[]} */
export function withinLimits(list) {
  let cards = 0;
  const kept = list.slice(-LOG_MOST).reverse().map((entry) => {
    if (!entry.cards) return entry;
    const stay = entry.cards.slice(0, Math.max(0, CARDS_MOST - cards));
    cards += entry.cards.length;
    if (stay.length === entry.cards.length) return entry;
    const { cards: _gone, ...rest } = entry;
    return stay.length ? { ...rest, cards: stay } : rest;
  }).reverse();
  if (list.length > LOG_MOST) kept[0] = { ...kept[0], older: true };
  return withinSize(kept);
}

/** THE ONE READER of a stored log. @param {unknown} stored @returns {Entry[]} newest last */
export function readChangeLog(stored) {
  if (!Array.isArray(stored)) return [];
  const seen = new Set();
  const list = stored.slice(-2 * LOG_MOST).map(readEntry).filter((e) => e !== null).filter((e) => !seen.has(e.id) && !!seen.add(e.id));
  return withinLimits(list);
}

/** Whether older entries have dropped off. @param {ReadonlyArray<Entry>} list */
export const olderGone = (list) => list.some((e) => e.older);

/** The place a rewriting stands in: one part's words, or the notes. Null for any other change. @param {Entry} entry */
const rewritingOf = (entry) => {
  const [act, ...rest] = entry.acts;
  if (rest.length || entry.by || entry.cards || entry.along) return null;
  return act.of === 'notes' ? 'notes' : act.of === 'words' && act.part ? `words:${act.part}` : null;
};

/** One entry laid at the end; the same text again within the hour takes the new time instead. @param {Entry[]} list @param {Entry} entry @returns {Entry[]} */
export function withEntry(list, entry) {
  const last = list[list.length - 1];
  const place = rewritingOf(entry);
  const since = last ? Date.parse(entry.at) - Date.parse(last.at) : NaN;
  if (!last || !place || rewritingOf(last) !== place || !(since >= 0 && since < SAME_TEXT_MS)) return withinLimits([...list, entry]);
  const act = place === 'notes' ? { ...entry.acts[0], fields: [...new Set([...(last.acts[0].fields || []), ...(entry.acts[0].fields || [])])].sort() } : entry.acts[0];
  return withinLimits([...list.slice(0, -1), { ...last, at: entry.at, acts: [act] }]);
}

/**
 * Two copies of one settlement's log, joined by entry: this device's and the row's, where another device has written since. Of an entry both hold,
 * the later time stands. @param {Entry[]} one @param {Entry[]} other @returns {Entry[]}
 */
export function joinLogs(one, other) {
  /** @type {Map<string, Entry>} */
  const by = new Map();
  for (const e of [...one, ...other]) { const held = by.get(e.id); if (!held || held.at < e.at) by.set(e.id, e); }
  const list = [...by.values()].map((e, i) => /** @type {const} */ ([e, i])).sort(([a, i], [b, j]) => (a.at < b.at ? -1 : a.at > b.at ? 1 : i - j)).map(([e]) => e);
  const older = list.some((e) => e.older);
  const joined = withinLimits(list.map(({ older: _mark, ...e }) => e));
  return older && joined.length && !joined[0].older ? [{ ...joined[0], older: true }, ...joined.slice(1)] : joined;
}
