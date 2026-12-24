/**
 * domain/changeLog/changeLog.js: WHAT AN ENTRY OF THE CHRONICLE IS (CHRONICLE 1 and 2; the owner's words of 2026-12-24: "It is the complete
 * documentation of everything that was changed.").
 *
 * WHERE IT STANDS: a table of its own, one row a change (lib/settlementChanges.js). Nothing here writes, nothing here says a sentence
 * (components/changeLog/changeLogWords.js does): an entry holds FACTS and the words the pages printed that day, as text, never markup.
 *
 * NOTHING STORED IS TRUSTED, AND NOTHING OF IT IS CUT: the readers below take a stored entry as it is found and leave out what has not the form. They
 * shorten nothing and hold no list to a number.
 *
 * @typedef {'settlement' | 'institutions' | 'goods' | 'crises' | 'powers' | 'people' | 'history' | 'texts' | 'sharing' | 'versions'} Kind
 * @typedef {'size' | 'population' | 'terrain' | 'route' | 'threat'} PlacePart the parts of "Change settlement", `was` and `name` as the page prints them
 * @typedef {'institution' | 'backs' | 'export' | 'import' | 'crisis' | 'power' | 'government' | 'ruler' | 'person' | 'tie' | 'conflict' | 'words' | 'notes'
 *   | 'town' | 'rumour' | 'event' | 'tension' | PlacePart | 'resource' | 'settlement' | 'eye' | 'share' | 'way' | 'switch' | 'field' | 'cover' | 'campaign'
 *   | 'link' | 'reactivated' | 'destroyed' | 'narration' | 'snapshot' | 'version'} Of
 * @typedef {'add' | 'remove' | 'change' | 'rename' | 'choose' | 'restore' | 'hide' | 'show' | 'on' | 'off' | 'again'} ActWord
 * @typedef {'card' | 'place' | 'tie' | 'conflict'} On
 * @typedef {{ act: ActWord, of: Of, id?: string, name?: string, was?: string, other?: string, otherId?: string, fields?: string[], n?: number, part?: string,
 *   on?: On, how?: string, taken?: string }} Act
 *   `name`: as the page printed it that day, `id`: what the dossier's links know it by; `was`: what stood before; `other`, `otherId`: the second of a
 *   tie's or a conflict's two; `fields`: which of the notes; `n`: how many rumours; of `words`, `part`: the address of the part they stand on, `on`:
 *   what that part is; `how`: which of the ways, switches or fields of the sharing page, or that a campaign was deleted; `taken`: a version's own time
 * @typedef {import('./compareReadings.js').Thing} Thing
 * @typedef {import('./compareReadings.js').ThingLine} ThingLine
 * @typedef {ThingLine & { name?: string, op?: 'add' | 'remove' }} Line a line the maker set themselves; `name`: the card it stands on; `op`: a line of a
 *   card that came or went whole, or a plain statement
 * @typedef {{ added?: string[], removed?: string[], changed?: Array<{ page: string, n: number }> }} Counts what came with it, for the short lines
 * @typedef {{ id: string, at: string, kinds: Kind[], acts: Act[], own: Line[], by?: 'undo' | 'redo', more?: Counts, missed?: string[], open?: true }} Head
 *   `missed`: the pages that could not be read; `open`: what the pages say of it is still being read
 * @typedef {Head & { things: Thing[] | null }} Entry
 */

/** The kinds of the page's choice, in its order. @type {ReadonlyArray<Kind>} */
export const KINDS = Object.freeze(['settlement', 'institutions', 'goods', 'crises', 'powers', 'people', 'history', 'texts', 'sharing', 'versions']);
/** The parts of a changed place, in the order a sentence tells them. @type {ReadonlyArray<PlacePart>} */
export const PLACE_PARTS = Object.freeze(['size', 'population', 'terrain', 'route', 'threat']);
/** The one entry of a settlement's own creation: its name is its id, so there is never a second. */
export const CREATED_ID = 'created';
/** Which kind a change of each thing stands under. @type {Readonly<Record<Of, Kind>>} */
export const KIND_OF = Object.freeze({
  institution: 'institutions', backs: 'institutions', export: 'goods', import: 'goods', crisis: 'crises', power: 'powers', government: 'powers', ruler: 'powers', conflict: 'powers',
  person: 'people', tie: 'people', event: 'history', tension: 'history', words: 'texts', notes: 'texts', rumour: 'texts', narration: 'texts',
  size: 'settlement', population: 'settlement', terrain: 'settlement', route: 'settlement', threat: 'settlement', resource: 'settlement', town: 'settlement', settlement: 'settlement',
  campaign: 'settlement', reactivated: 'settlement', destroyed: 'settlement', link: 'settlement',
  eye: 'sharing', share: 'sharing', way: 'sharing', switch: 'sharing', field: 'sharing', cover: 'sharing', snapshot: 'versions', version: 'versions',
});
const ACTS = Object.freeze(['add', 'remove', 'change', 'rename', 'choose', 'restore', 'hide', 'show', 'on', 'off', 'again']);

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v : '');
/** @param {unknown} v @returns {unknown[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {string[]} */
const names = (v) => list(v).map(text).filter(Boolean);
/** The named texts of a record that hold something. @param {Record<string, unknown>} raw @param {ReadonlyArray<string>} keys @returns {Record<string, string>} */
const texts = (raw, keys) => Object.fromEntries(keys.map((k) => [k, text(raw[k])]).filter(([, v]) => v));

/** The kinds a list of acts stands under, with what came or went beside them, in the choice's order. @param {ReadonlyArray<Pick<Act, 'of'>>} acts @param {ReadonlyArray<Kind>} [beside] @returns {Kind[]} */
export const kindsOf = (acts, beside = []) => KINDS.filter((kind) => beside.includes(kind) || acts.some((a) => KIND_OF[a.of] === kind));

/** @param {unknown} raw @returns {Act | null} */
function readAct(raw) {
  if (!isRecord(raw) || !ACTS.includes(text(raw.act)) || typeof raw.of !== 'string' || !Object.hasOwn(KIND_OF, raw.of)) return null;
  const fields = names(raw.fields);
  const n = typeof raw.n === 'number' && Number.isInteger(raw.n) && raw.n > 0 ? raw.n : 0;
  return /** @type {Act} */ ({ act: raw.act, of: raw.of, ...texts(raw, ['id', 'name', 'was', 'other', 'otherId', 'part', 'on', 'how', 'taken']), ...(fields.length ? { fields } : {}), ...(n ? { n } : {}) });
}
/** @param {unknown} raw @returns {Line[]} */
const readLine = (raw) => {
  if (!isRecord(raw)) return [];
  const line = texts(raw, ['name', 'label', 'was', 'now', 'said']);
  const also = names(raw.also);
  if (!line.was && !line.now) return [];
  return [/** @type {Line} */ ({ ...line, ...(raw.op === 'add' || raw.op === 'remove' ? { op: raw.op } : {}), ...(raw.own === true ? { own: true } : {}), ...(also.length ? { also } : {}) })];
};
/** @param {unknown} raw @returns {Counts | null} */
function readCounts(raw) {
  if (!isRecord(raw)) return null;
  const [added, removed] = [names(raw.added), names(raw.removed)];
  const changed = list(raw.changed).flatMap((c) => (isRecord(c) && text(c.page) && Number.isInteger(c.n) && Number(c.n) > 0 ? [{ page: text(c.page), n: Number(c.n) }] : []));
  return added.length || removed.length || changed.length ? { ...(added.length ? { added } : {}), ...(removed.length ? { removed } : {}), ...(changed.length ? { changed } : {}) } : null;
}

/** An entry without what it opens to, as it is found; null for what is none. @param {unknown} raw `{ id, at, kinds, head }` @returns {Head | null} */
export function readHead(raw) {
  if (!isRecord(raw) || !text(raw.id)) return null;
  const time = Date.parse(text(raw.at));
  if (Number.isNaN(time)) return null;
  const head = isRecord(raw.head) ? raw.head : {};
  const more = readCounts(head.more);
  const missed = names(head.missed);
  return { id: text(raw.id), at: text(raw.at), kinds: KINDS.filter((k) => list(raw.kinds).includes(k)), acts: list(head.acts).map(readAct).filter((a) => a !== null), own: list(head.own).flatMap(readLine),
    ...(head.by === 'undo' || head.by === 'redo' ? { by: head.by } : {}), ...(more ? { more } : {}), ...(missed.length ? { missed } : {}), ...(head.open === true ? { open: /** @type {const} */ (true) } : {}) };
}

/** What an entry opens to, as it is found. @param {unknown} raw @returns {Thing[]} */
export const readThings = (raw) => list(raw).flatMap((t) => {
  if (!isRecord(t) || !text(t.page) || !['add', 'remove', 'change'].includes(text(t.op))) return [];
  const also = names(t.also);
  return [/** @type {Thing} */ ({ op: t.op, page: t.page, ...texts(t, ['head', 'over', 'name', 'id']), ...(t.own === true ? { own: true } : {}), ...(also.length ? { also } : {}), lines: list(t.lines).flatMap(readLine) })];
});

/** An entry as the table takes it. @param {Entry} entry */
export function storedEntry({ id, at, kinds, things, ...head }) {
  return { id, at, kinds, head, things: things ?? null };
}
