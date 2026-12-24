/**
 * domain/changeLog/compareReadings.js: WHAT DIFFERS BETWEEN TWO READINGS OF ONE DOSSIER (CHRONICLE 2; the owner's words of 2026-12-24: "Chronicles
 * should be very detailed on what was changed added or removed. It is the complete documentation of everything that was changed.").
 *
 * A reading is what the pages print, page by page, block by block, line by line (components/changeLog/readPages.jsx takes it from the pages
 * themselves). Two of them are laid side by side here and every line that stands on one side alone is told: nothing is left out because a kind of
 * thing was not thought of, and nothing is said a second time. Pure: no page, no clock, no store.
 *
 * THE RULES (the order's): what only moved is no change; a card on one side alone is told whole; a card that kept its address or was renamed by the
 * step is one card changed; the same label with other words is `was` and `now`; lines without a label are paired by likeness, and those left over in
 * one place by their order there (`inPlace`), a value never with a sentence; of a list the single items are told, and of a row of parts the parts that
 * differ; what several pages print of one subject is told at the page it belongs to, with the others named at the line; the bare count of a heading, a
 * label or a name is no change, and nothing else of a line is ever passed over.
 *
 * @typedef {{ label?: string, words: string, items?: string[], of?: string, spot?: string }} ReadLine `items`: a list the page draws as items, each whole; `of`: whom or what the line is about, where the page says it (a tie's other, a stake's power, `QUOTED`); `spot`: its place on the card
 * @typedef {{ head: string, stood?: string, key?: string, name?: string, lines: ReadLine[] }} Block `stood`: its heading as it was, where the heading alone has another name now; `key`: a card's own address on its page; `name`: its printed name
 * @typedef {{ id: string, failed?: true, blocks: Block[] }} ReadPage
 * @typedef {{ pages: ReadPage[] }} Reading
 * @typedef {{ label?: string, was?: string, now?: string, said?: string, own?: true, also?: string[] }} ThingLine `said`: what stands under both `was` and `now`, two labels of one line; `also`: the other pages that print this line
 * @typedef {{ op: 'add' | 'remove' | 'change', page: string, head?: string, over?: string, name?: string, id?: string, own?: true, also?: string[], lines: ThingLine[] }} Thing
 *   `over`: the heading that came or went with it (`tidied`, domain/changeLog/tidyThings.js)
 */

/** @param {unknown} v @returns {string} the letters as a reader reads them */
export const plainWords = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
/** Words without their bare counts: "Institutions (23)" is "Institutions", "Civic (14) 2 trade dependent, 3 short" is "Civic". @param {unknown} v @returns {string} */
export const headWords = (v) => { const said = plainWords(v); const bare = said.replace(/\s*\(\d[^()]*\)/g, ''); return plainWords(bare === said ? said : bare.replace(/(\S)\s+\d+ \p{L}+(?: \p{L}+)?(?:, \d+ \p{L}+(?: \p{L}+)?)*$/u, '$1')); };
const low = (/** @type {unknown} */ v) => plainWords(v).toLocaleLowerCase('en');
const lineKey = (/** @type {ReadLine} */ l) => `${l.label || ''}\u0000${l.items ? [...l.items].sort().join('\u0001') : l.words}`;
/** Does it hold a sentence, and not a value alone? @param {string} words */
export const isSentence = (words) => /[.!?\u2026][)\]'"\u2019\u201d]*(\s|$)/.test(words);
/** What a place of the page with a name of its own begins with, where `spot` says it. */
export const PLACE = '@';
/** What a quotation is about, as a line knows it: the one voice of its card, its speaker with it. */
export const QUOTED = '\u201c';
/** Names in one line; a semicolon parts them where one holds a comma. @param {ReadonlyArray<string>} names */
export const namesInLine = (names) => names.join(names.some((n) => n.includes(',')) ? '; ' : ', ');
/** A name of two sides, whichever stands first: "A against B" is "B against A". @param {unknown} name */
export const sidesOf = (name) => { const said = low(name); const by = [' against ', ' and '].find((w) => said.includes(w)); return by ? said.split(by).sort().join(by) : said; };

/** @param {string} words @returns {Map<string, number>} */
function wordCounts(words) {
  const by = new Map();
  for (const w of low(words).match(/[\p{L}\p{N}]+/gu) || []) by.set(w, (by.get(w) || 0) + 1);
  return by;
}
/** How alike two texts are, 0 to 1, by the words they share. @param {string} a @param {string} b @returns {number} */
export function likeness(a, b) {
  const [x, y] = [wordCounts(a), wordCounts(b)];
  let [shared, all] = [0, 0];
  for (const [w, n] of x) { shared += Math.min(n, y.get(w) || 0); all += n; }
  for (const n of y.values()) all += n;
  return all ? (2 * shared) / all : 0;
}

const ITEM_MOST = 80;
/** A line with a full stop is a list only where its items are no more than names: of a sentence, never a clause alone is told. */
const NAME_WORDS = 4;
/** The labels over a list of names written out in one line: with commas alone, or with an "and" before the last. Every other line is told whole. */
const COMMAS = Object.freeze(['via', 'connection', 'connections', 'defence']);
const LISTS = Object.freeze([...COMMAS, 'exports', 'imports']);
/** The items of a list written out in one line, or null where the line is no list. @param {string} words @param {ReadonlySet<string>} other the items of the other side, small @param {boolean} [commas] with commas alone @returns {string[] | null} */
function itemsOf(words, other, commas = false) {
  const bare = words.replace(/[.]$/, '');
  if (isSentence(bare)) return null;
  const parts = bare.split(/\s*(?:,|;)\s+/).map(plainWords).filter(Boolean);
  const last = parts[parts.length - 1] || '';
  const at = last.lastIndexOf(' and ');
  // the last "and" parts two items, but not inside a name the other side holds whole
  if (at > 0 && !commas && !other.has(low(last)) && (parts.length > 1 || other.has(low(last.slice(0, at))) || other.has(low(last.slice(at + 5))))) parts.splice(-1, 1, last.slice(0, at), last.slice(at + 5));
  const stopped = bare !== words;
  return parts.length && parts.every((p) => p.length <= ITEM_MOST && (!stopped || p.split(' ').length <= NAME_WORDS)) ? parts : null;
}
const upper = (/** @type {string} */ v) => v.charAt(0).toLocaleUpperCase('en') + v.slice(1);
/** What of a run of items stands on one side alone, each as often as it does. @param {ReadonlyArray<string>} a @param {ReadonlyArray<string>} b @returns {{ gone: string[], came: string[] }} */
function alone(a, b) {
  const left = [...b];
  return { gone: a.filter((i) => { const at = left.indexOf(i); if (at >= 0) left.splice(at, 1); return at < 0; }), came: left };
}
/** What of a written list came and went; null where the two lines are not one list. The first word of the line has a capital for its place alone.
 * @param {string} was @param {string} now @param {boolean} [commas] @returns {{ gone: string[], came: string[] } | null} */
export function listMoved(was, now, commas = false) {
  const first = new Set((itemsOf(now, new Set(), commas) || []).map(low));
  const a = itemsOf(was, first, commas);
  const b = itemsOf(now, new Set((a || []).map(low)), commas);
  if (!a || !b || a.length + b.length < 3) return null;
  // the first item of one line may stand further on in the other, with a small letter
  const placed = (/** @type {string[]} */ mine, /** @type {string[]} */ theirs) => mine.map((i, k) => (theirs.includes(i) ? i : theirs.find((t, m) => (k === 0) !== (m === 0) && upper(t) === upper(i)) ?? i));
  const { gone, came } = alone(a, placed(b, a));
  return gone.length === a.length ? null : { gone, came };
}
/** The word an item carries after it, as "(scarce)", is no part of its name. @param {string} item */
const bareItem = (item) => low(item).replace(/(?:\s*\([^()]*\))+$/, '');
/** The lines of a list's items: one that only took another word after it, or another name, is one item changed.
 * @param {{ gone: string[], came: string[] }} moved @param {{ label?: string }} named @param {Renames} [renames] @returns {ThingLine[]} */
function itemLines({ gone, came }, named, renames = []) {
  const left = [...came];
  /** @type {ThingLine[]} */
  const same = [];
  const went = gone.filter((g) => { const at = left.findIndex((c) => bareItem(c) === bareItem(g) || isRenamed(g, c, renames)); if (at >= 0) same.push({ ...named, was: g, now: left.splice(at, 1)[0] }); return at < 0; });
  return [...same, ...went.map((was) => ({ ...named, was })), ...left.map((now) => ({ ...named, now }))];
}

/** @typedef {ReadonlyArray<readonly [string, string]>} Renames what the step itself renamed */
/** @typedef {{ l: ReadLine, i: number }} At a line and its place */
/** What a line says before its colon, as a label does. @param {string} words */
const lead = (words) => /^([^:.!?]{1,40}): (?=\S)/.exec(words)?.[1] || '';
/** May the two lines be one line, before and after? A tie to one person is no tie to another, and a value is no sentence. @param {ReadLine} a @param {ReadLine} b */
const oneSort = (a, b) => (a.of || b.of ? bareThe(a.of) === bareThe(b.of) : !!a.label || (!!lead(a.words) && low(lead(a.words)) === low(lead(b.words))) || isSentence(a.words) === isSentence(b.words));

/** Words without their capitals and articles: "the Manor" is "Manor". @param {unknown} words */
const bareThe = (words) => plainWords(low(words).replace(/(?<![\p{L}\p{N}])the /gu, ' '));
/** The step's new names, in words that hold an old one, `bareThe`. All of them at once, so a name given on is not renamed twice. @param {unknown} words @param {Renames} renames */
function follow(words, renames) {
  const next = new Map(renames.map(([was, now]) => [bareThe(was), bareThe(now)]));
  const said = bareThe(words);
  if (!next.size) return said;
  const old = [...next.keys()].filter(Boolean).sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return old.length ? said.replace(new RegExp(`(?<![\\p{L}\\p{N}])(?:${old.join('|')})(?![\\p{L}\\p{N}])`, 'gu'), (w) => next.get(w) ?? w) : said;
}
/** Is the one the other under the step's new name? @param {unknown} was @param {unknown} now @param {Renames} renames */
const isRenamed = (was, now, renames) => { const next = follow(was, renames); return next !== bareThe(was) && next === bareThe(now); };

/** So many words are an opening. */
const OPENING = 3;
/** Two lines of one place of the page that open with the same words are one line. @param {ReadLine} a @param {ReadLine} b */
const opensAlike = (a, b) => { const [x, y] = [a, b].map((l) => low(l.words).split(' ').slice(0, OPENING).join(' ')); return !!a.spot && a.spot === b.spot && x === y && x.split(' ').length === OPENING; };
/** The best pairs of two runs of lines, by likeness; what is left has no partner. @param {At[]} a @param {At[]} b @param {number} least */
function pairs(a, b, least) {
  const all = a.flatMap((x) => b.filter((y) => oneSort(x.l, y.l)).map((y) => ({ x, y, like: x.l.of ? 1 : Math.max(likeness(x.l.words, y.l.words), opensAlike(x.l, y.l) ? least : 0) }))).filter((p) => p.like >= least)
    .sort((p, q) => q.like - p.like || Math.abs(p.x.i - p.y.i) - Math.abs(q.x.i - q.y.i));
  const taken = new Set();
  const out = all.filter(({ x, y }) => !taken.has(x) && !taken.has(y) && !!taken.add(x) && !!taken.add(y));
  return { out, a: a.filter((x) => !taken.has(x)), b: b.filter((y) => !taken.has(y)) };
}

const SHORT = 60;
/** What a short line keeps when its value moves: its letters without its figures, and the words before its colon. @type {ReadonlyArray<(words: string) => string>} */
const SHAPES = Object.freeze([(words) => (/\d/.test(words) ? low(words).replace(/[^\p{L}\d]/gu, '').replace(/\d+/g, '#') : ''), (words) => low(lead(words))]);
/** Short lines that share no word are still one line with another value: the same but for its figures, or the same before its colon.
 * @param {ReturnType<typeof pairs>} matched @returns {ReturnType<typeof pairs>} */
function withShort({ out, a, b }) {
  const [left, right] = [a, b].map((side) => side.filter(({ l }) => l.words.length <= SHORT && !l.of));
  const taken = new Set();
  const more = [...out];
  for (const shape of SHAPES) for (const x of left) {
    const said = shape(x.l.words);
    const y = said && !taken.has(x) ? right.find((r) => !taken.has(r) && shape(r.l.words) === said) : undefined;
    if (y) { taken.add(x).add(y); more.push({ x, y, like: 0 }); }
  }
  return { out: more, a: a.filter((x) => !taken.has(x)), b: b.filter((y) => !taken.has(y)) };
}

/**
 * What stands in one place of the card and has no partner yet: between two lines that stayed, or an end, as many lines of one sort on either side are
 * pairs in their order; a tie that took another label, too. A place the card has but once says one thing, whatever its label and its kind.
 * @param {At[]} a @param {At[]} b @param {ReadonlyArray<readonly [number, number]>} stayed the places of the lines that have a partner @param {ReadonlySet<string>} places those the card has once @returns {Array<{ x: At, y: At }>}
 */
function inPlace(a, b, stayed, places) {
  // the longest run of them that keeps its order on both sides
  const held = [...stayed].sort((p, q) => p[0] - q[0]);
  const run = held.map(() => ({ n: 1, from: -1 }));
  held.forEach(([, j], k) => { for (let m = 0; m < k; m += 1) if (held[m][1] < j && run[m].n >= run[k].n) run[k] = { n: run[m].n + 1, from: m }; });
  /** @type {Array<readonly [number, number]>} */
  const fixed = [[Infinity, Infinity]];
  for (let k = run.reduce((best, r, at) => (best < 0 || r.n > run[best].n ? at : best), -1); k >= 0; k = run[k].from) fixed.unshift(held[k]);
  /** @type {Array<{ x: At, y: At }>} */
  const out = b.flatMap((y) => { const x = y.l.spot && places.has(y.l.spot) ? a.find((z) => z.l.spot === y.l.spot && bareThe(z.l.of) === bareThe(y.l.of)) : undefined; return x ? [{ x, y }] : []; });
  [a, b] = [a.filter((x) => !out.some((o) => o.x === x)), b.filter((y) => !out.some((o) => o.y === y))];
  const sortOfLine = (/** @type {ReadLine} */ l) => `${l.label || ''}\u0000${bareThe(l.of)}\u0000${isSentence(l.words)}`;
  const sorts = [(/** @type {ReadLine} */ l) => (l.spot ? `${sortOfLine(l)}\u0000${l.spot}` : null), sortOfLine, (/** @type {ReadLine} */ l) => (l.label ? low(l.words) : null)];
  let [i, j] = [-1, -1];
  for (const [p, q] of fixed) {
    let [here, there] = [a.filter((x) => x.i > i && x.i < p), b.filter((y) => y.i > j && y.i < q)];
    for (const sortOf of sorts) for (const sort of new Set(here.map(({ l }) => sortOf(l)))) {
      const [x, y] = [here, there].map((side) => side.filter(({ l }) => sort !== null && sortOf(l) === sort));
      if (!x.length || x.length !== y.length) continue;
      out.push(...x.map((one, k) => ({ x: one, y: y[k] })));
      [here, there] = [here.filter((z) => !x.includes(z)), there.filter((z) => !y.includes(z))];
    }
    [i, j] = [p, q];
  }
  return out;
}

const DOT = ' \u00b7 ';
/** Longer than this a value takes a paragraph of its own. */
export const VALUE_MOST = 72;
/** The rows whose first part says what the rest of them is said of. */
const LED_BY_FIRST = Object.freeze(['governed by', 'head', 'second', 'third']);
/** A part of a row, before and after, behind the part that says what it is of. @param {string} first @param {string} was @param {string} now @param {{ label?: string }} named @returns {ThingLine[]} */
const behind = (first, was, now, named) => { const one = !!now && (!!was || /^\p{Ll}/u.test(now)) && was.length + first.length < VALUE_MOST && now.length < VALUE_MOST && !isSentence(was) && !isSentence(now); return [{ ...named, was: was ? `${first}${DOT}${was}` : first, now: one ? now : now ? `${first}${DOT}${now}` : first }]; };
/** What of two words of one line differs. @param {string} was @param {string} now @param {{ label?: string }} named @param {{ rows?: boolean, about?: boolean }} [how] `rows`: a row without a label is named by its first part; `about`: the first part says what the line is about @returns {ThingLine[]} */
function wordsMoved(was, now, named, { rows = false, about = false } = {}) {
  if (was === now) return [];
  const said = lead(was);
  if (!named.label && said && low(said) === low(lead(now)) && (said.split(' ').length <= 2 || ![was, now].some((w) => isSentence(w.slice(said.length + 2))))) return wordsMoved(was.slice(said.length + 2), now.slice(said.length + 2), { label: said });
  const [figure, other] = [was, now].map((w) => /^([\p{L} ]+) (\d[\d.,]*%?)$/u.exec(w));
  if (!named.label && figure && other && low(figure[1]) === low(other[1])) return [{ label: upper(figure[1]), was: figure[2], now: other[2] }];
  // a row of parts: those that differ, each with the one that took its place
  const [a, b] = [was, now].map((w) => w.split(DOT));
  const { gone, came } = alone(a, b);
  if (!gone.length && !came.length) return []; // the parts only changed places
  if (gone.length < a.length) {
    const first = a[0] === b[0] ? a[0] : '';
    if (first && named.label && (about || LED_BY_FIRST.includes(low(named.label)))) return behind(first, gone.join(DOT), came.join(DOT), named);
    if (first && rows && !named.label) return wordsMoved(a.slice(1).join(DOT), b.slice(1).join(DOT), { label: first });
    if (gone.length === came.length) return gone.flatMap((g, k) => wordsMoved(g, came[k], named));
    return [{ ...named, ...(gone.length ? { was: gone.join(DOT) } : {}), ...(came.length ? { now: came.join(DOT) } : {}) }];
  }
  const moved = LISTS.includes(low(named.label)) ? listMoved(was, now, COMMAS.includes(low(named.label))) : null;
  return moved ? itemLines(moved, named) : [{ ...named, was, now }];
}

/** @param {ReadLine} l @param {'was' | 'now'} side @returns {ThingLine[]} a line that stands on one side, a list item by item; a head with no words is told by its own letters */
const oneSide = (l, side) => (l.words ? (l.items?.length ? l.items : [l.words]).map((words) => ({ ...(l.label ? { label: l.label } : {}), [side]: words })) : [{ [side]: l.label || '' }]);

/** What a line says that stands under another label now: the label alone where the words are the same, and of a list its items beside. @param {ReadLine} p @param {ReadLine} q @param {Renames} renames @returns {ThingLine[]} */
function relabelled(p, q, renames) {
  const [was, now] = [String(p.label || ''), String(q.label || '')];
  if (was && now && lineKey({ ...p, label: '' }) === lineKey({ ...q, label: '' })) return [{ was, now, said: q.words }];
  const moved = was && now && p.items && q.items ? alone(p.items, q.items) : null;
  const stay = moved ? (q.items || []).filter((i) => !moved.came.includes(i)) : [];
  if (moved && stay.length) return [{ was, now, said: namesInLine(stay) }, ...itemLines(moved, { label: now }, renames)];
  return [{ was: was ? `${was}: ${p.words}` : p.words, now: now ? `${now}: ${q.words}` : q.words }];
}

/** Where what went stood, in the order of the side that is: after the last one before it that stayed. @param {ReadonlyArray<readonly [number, number]>} stayed */
const wentAt = (stayed) => { const by = [...stayed].sort((p, q) => p[0] - q[0]); return (/** @type {number} */ i) => (by.filter(([p]) => p < i).at(-1)?.[1] ?? -1) + 0.5 + i / 1e4; };

/** What a line that can be there or not says where it is not. */
const NONE = Object.freeze(new Map([['price', 'none']]));
/** What differs between the lines of one block. @param {ReadonlyArray<ReadLine>} before @param {ReadonlyArray<ReadLine>} after @param {Renames} [renames]
 * @param {{ rows?: boolean, whole?: boolean }} [how] `rows`: the block has no name, so a row in it is known by its first part; `whole`: the maker's own text, of which no line is taken apart @returns {ThingLine[]} */
export function linesMoved(before, after, renames = [], { rows = false, whole = false } = {}) {
  // "Connection" and "Connections" are one label, of one and of several
  const labels = new Map(after.flatMap((l) => (l.label ? [/** @type {const} */ ([low(l.label).replace(/s$/, ''), l.label])] : [])));
  before = before.map((l) => { const said = l.label && !after.some((m) => m.label === l.label) ? labels.get(low(l.label).replace(/s$/, '')) : undefined; return said ? { ...l, label: said } : l; });
  /** @type {Map<string, number[]>} */
  const at = new Map();
  before.forEach((l, i) => at.set(lineKey(l), [...(at.get(lineKey(l)) || []), i]));
  /** @type {Array<readonly [number, number]>} */
  const stayed = [];
  // the first of several equal lines is the one that stays
  const b = after.map((l, i) => ({ l, i })).filter(({ l, i }) => { const p = at.get(lineKey(l))?.shift(); if (p !== undefined) stayed.push([p, i]); return p === undefined; });
  const kept = new Set(stayed.map(([p]) => p));
  const a = before.map((l, i) => ({ l: l.of ? { ...l, of: follow(l.of, renames) } : l, i })).filter(({ i }) => !kept.has(i));
  const once = (/** @type {ReadonlyArray<ReadLine>} */ lines) => { const by = new Map(); for (const { spot } of lines) if (spot) by.set(spot, (by.get(spot) || 0) + 1); return by; };
  const [had, has] = [once(before), once(after)];
  const places = new Set([...had].flatMap(([spot, n]) => (spot.startsWith(PLACE) && n === 1 && has.get(spot) === 1 ? [spot] : [])));
  /** @type {Array<{ at: number, lines: ThingLine[] }>} */
  const out = [];
  const told = new Set();
  const tell = (/** @type {At} */ x, /** @type {At} */ y) => {
    told.add(x).add(y); stayed.push([x.i, y.i]);
    const [p, q] = [x.l, y.l];
    if ((p.label || '') !== (q.label || '')) { out.push({ at: y.i, lines: relabelled(p, q, renames) }); return; }
    const named = p.label ? { label: p.label } : {};
    if (whole || p.of === QUOTED) out.push({ at: y.i, lines: [{ ...named, was: p.words, now: q.words }] });
    else out.push({ at: y.i, lines: p.items && q.items ? itemLines(alone(p.items, q.items), named, renames) : wordsMoved(p.words, q.words, named, { rows, about: !!p.of }) });
  };
  // a label that holds a name the step gave anew
  for (const x of a) { const y = x.l.label ? b.find((z) => !told.has(z) && isRenamed(x.l.label, z.l.label, renames)) : undefined; if (y) tell(x, y); }
  for (const label of new Set([...b, ...a].map(({ l }) => l.label || ''))) {
    const [x, y] = [a, b].map((side) => side.filter((z) => !told.has(z) && (z.l.label || '') === label && z.l.words));
    if (label !== '' && x.length === 1 && y.length === 1 && bareThe(x[0].l.of) === bareThe(y[0].l.of)) tell(x[0], y[0]);
    else for (const { x: p, y: q } of withShort(pairs(x, y, label ? 0.3 : 0.45)).out) tell(p, q);
  }
  const [x, y] = [a, b].map((side) => side.filter((z) => !told.has(z) && z.l.words));
  for (const { x: p, y: q } of inPlace(x, y, stayed, places)) tell(p, q);
  const place = wentAt(stayed);
  for (const z of a) if (!told.has(z)) out.push({ at: place(z.i), lines: oneSide(z.l, 'was') });
  for (const z of b) if (!told.has(z)) out.push({ at: z.i, lines: oneSide(z.l, 'now') });
  const lines = out.sort((p, q) => p.at - q.at).flatMap((o) => o.lines);
  if (whole && !lines.length && before.some((l, i) => l.words !== after[i]?.words)) return [{ was: before.map((l) => l.words).join(' '), now: after.map((l) => l.words).join(' ') }];
  return lines.map((l) => { const none = NONE.get(low(l.label)); return none && !(l.was && l.now) ? { ...l, was: l.was || none, now: l.now || none } : l; });
}

/** The blocks of a page, the runs of plain lines under one heading joined. @param {ReadPage | undefined} page @returns {Block[]} */
function blocksOf(page) {
  /** @type {Block[]} */
  const out = [];
  const plain = new Map();
  for (const raw of page?.blocks || []) {
    const block = { ...raw, head: headWords(raw.head) };
    if (block.name || block.key) { out.push(block); continue; }
    const held = plain.get(low(block.head));
    if (held) held.lines = [...held.lines, ...block.lines]; else { plain.set(low(block.head), block); out.push(block); }
  }
  return out;
}

/** Is the name a whole sentence, as a rumour's and a tension's is? A name of two sides, however long, is none. @param {string | undefined} name */
const saidWhole = (name) => plainWords(name).split(' ').length > 6 && isSentence(plainWords(name));

/** Which block of the one side is which of the other. @param {Block[]} before @param {Block[]} after @param {Renames} renames */
function matchBlocks(before, after, renames) {
  const [a, b] = [new Set(before), new Set(after)];
  /** @type {Array<[Block, Block]>} */
  const same = [];
  /** @param {(x: Block) => string | null} keyA @param {(y: Block) => string | null} keyB */
  const pass = (keyA, keyB) => {
    /** @type {Map<string, Block[]>} */
    const by = new Map();
    for (const x of a) { const k = keyA(x); if (k) by.set(k, [...(by.get(k) || []), x]); }
    for (const y of [...b]) {
      const held = by.get(keyB(y) || '');
      if (!held?.length) continue;
      // of several that answer to one name, the one that says the same
      const lines = new Set(y.lines.map(lineKey));
      const x = held.length === 1 ? held[0] : held.reduce((p, q) => (q.lines.filter((l) => lines.has(lineKey(l))).length > p.lines.filter((l) => lines.has(lineKey(l))).length ? q : p));
      held.splice(held.indexOf(x), 1);
      a.delete(x); b.delete(y); same.push([x, y]);
    }
  };
  const named = (/** @type {Block} */ x) => (x.name ? low(x.name) : null);
  // the step's new names, in a name that holds the old one too; the old one may stand behind the new in brackets
  const followed = (/** @type {Block} */ x) => { const next = follow(x.name, renames); return !x.name || next === bareThe(x.name) ? null : next; };
  const unbracketed = (/** @type {Block} */ y) => (y.name ? bareThe(y.name).replace(/ \([^()]*\)$/, '') : null);
  const sided = (/** @type {Block} */ x) => (x.name ? sidesOf(x.name) : null);
  pass((x) => (x.key ? `${x.key}\u0000${named(x)}` : null), (y) => (y.key ? `${y.key}\u0000${named(y)}` : null));
  pass((x) => x.key || null, (y) => y.key || null);
  pass((x) => (x.name ? `${low(x.head)}\u0000${named(x)}` : null), (y) => (y.name ? `${low(y.head)}\u0000${named(y)}` : null));
  pass(named, named);
  pass(followed, (y) => (y.name ? bareThe(y.name) : null));
  pass(followed, unbracketed);
  pass((x) => (x.name ? `${low(x.head)}\u0000${sided(x)}` : null), (y) => (y.name ? `${low(y.head)}\u0000${sided(y)}` : null));
  pass(sided, sided);
  // a card that has a whole sentence for its name is known by the likeness of it
  for (const y of [...b]) {
    if (!saidWhole(y.name)) continue;
    const near = [...a].filter((x) => saidWhole(x.name) && low(x.head) === low(y.head)).map((x) => ({ x, like: likeness(String(x.name), String(y.name)) })).sort((p, q) => q.like - p.like)[0];
    if (near && near.like >= 0.6) { a.delete(near.x); b.delete(y); same.push([near.x, y]); }
  }
  const plain = (/** @type {Block} */ x) => (x.name || x.key ? null : `h\u0000${low(x.head)}`);
  pass(plain, plain);
  return { same, gone: before.filter((x) => a.has(x)), came: after.filter((y) => b.has(y)) };
}

/** The plain lines of a page without those that only went from under one heading to another. @param {Block[]} a @param {Block[]} b @param {ReadonlyArray<readonly [Block, Block]>} same */
function withoutMoves(a, b, same) {
  const plain = (/** @type {Block} */ x) => !x.name && !x.key;
  const partner = new Map(same.flatMap(([x, y]) => [[x, y], [y, x]]));
  const counted = (/** @type {ReadonlyArray<ReadLine>} */ lines) => { const by = new Map(); for (const l of lines) by.set(lineKey(l), (by.get(lineKey(l)) || 0) + 1); return by; };
  /** The lines that have no equal under their own heading on the other side. @param {Block} x */
  const loose = (x) => { const by = counted(partner.get(x)?.lines || []); return x.lines.filter((l) => { const n = by.get(lineKey(l)) || 0; if (n) by.set(lineKey(l), n - 1); return !n; }); };
  const [was, now] = [a, b].map((side) => new Map(side.filter(plain).map((x) => [x, loose(x)])));
  for (const [mine, other] of [[was, counted([...now.values()].flat())], [now, counted([...was.values()].flat())]]) {
    for (const [x, lines] of /** @type {Map<Block, ReadLine[]>} */ (mine)) {
      const moved = new Set(lines.filter((l) => { const n = /** @type {Map<string, number>} */ (other).get(lineKey(l)) || 0; if (n) /** @type {Map<string, number>} */ (other).set(lineKey(l), n - 1); return n > 0; }));
      if (moved.size) x.lines = x.lines.filter((l) => !moved.has(l));
    }
  }
}

/** The headings of a page with their first blocks. @param {ReadonlyArray<Block>} side */
const headsOf = (side) => new Map([...side].reverse().flatMap((x) => (x.head ? [/** @type {const} */ ([low(x.head), x])] : [])));
/** The headings that say the same with another word, or with a name the step gave anew, which is one heading changed; what stood under the old one stands under the new. @param {Block[]} a @param {Block[]} b @param {Renames} renames */
function headsRenamed(a, b, renames) {
  const [gone, came] = [[a, b], [b, a]].map(([side, other]) => { const held = headsOf(other); return [...headsOf(side)].flatMap(([key, x]) => (held.has(key) ? [] : [x])); });
  /** @type {Array<{ was: string, now: string, first: Block }>} */
  const out = [];
  for (const x of gone) {
    const was = String(x.head);
    const y = came.filter((c) => !out.some((o) => o.first === c)).map((c) => ({ c, like: isRenamed(was, c.head, renames) ? 1 : likeness(was, String(c.head)) })).sort((p, q) => q.like - p.like)[0];
    if (!y || y.like < 0.6) continue;
    out.push({ was, now: String(y.c.head), first: y.c });
    for (const z of a) if (z.head === was) { z.stood = was; z.head = y.c.head; }
  }
  return out;
}

/** The maker's own notes: every letter of them is theirs. */
const NOTES = 'notes';

/** What differs on one page. @param {string} page @param {ReadPage | undefined} before @param {ReadPage | undefined} after @param {Renames} renames @returns {Thing[]} */
function pageMoved(page, before, after, renames) {
  const [a, b] = [blocksOf(before), blocksOf(after)];
  const renamed = headsRenamed(a, b, renames);
  const { same, gone, came } = matchBlocks(a, b, renames);
  const whole = page === NOTES;
  if (!whole) withoutMoves(a, b, same);
  /** @type {Array<{ at: number, thing: Thing }>} */
  const out = [];
  const about = (/** @type {Block} */ x) => ({ page, ...(x.head ? { head: x.head } : {}), ...(x.name ? { name: x.name } : {}), ...(x.key ? { id: x.key } : {}) });
  /** @type {Set<string>} */
  const saidHeads = new Set();
  for (const [x, y] of same) {
    const lines = linesMoved(x.lines, y.lines, renames, { rows: !y.name && !y.key, whole });
    // a card that stands under another heading now
    if (x.name && y.name && x.head && y.head && low(x.head) !== low(y.head) && follow(x.head, renames) !== bareThe(y.head)) { lines.unshift({ was: x.stood || x.head, now: y.head }); saidHeads.add(low(x.head)).add(low(y.head)); }
    if (sidesOf(x.name) !== sidesOf(y.name) || (low(x.name) === low(y.name) && plainWords(x.name) !== plainWords(y.name))) lines.unshift({ ...(saidWhole(y.name || x.name) ? {} : { label: 'Name' }), ...(x.name ? { was: x.name } : {}), ...(y.name ? { now: y.name } : {}) });
    out.push({ at: b.indexOf(y), thing: { op: 'change', ...about(y), lines } });
  }
  const place = wentAt(same.map(([x, y]) => [a.indexOf(x), b.indexOf(y)]));
  for (const x of gone) out.push({ at: place(a.indexOf(x)), thing: { op: x.head || x.name ? 'remove' : 'change', ...about(x), lines: x.lines.flatMap((l) => oneSide(l, 'was')) } });
  for (const y of came) out.push({ at: b.indexOf(y), thing: { op: y.head || y.name ? 'add' : 'change', ...about(y), lines: y.lines.flatMap((l) => oneSide(l, 'now')) } });
  const kept = out.filter(({ thing: t }) => t.lines.length || (t.op !== 'change' && t.name));
  // a heading that came or went, at its own place; a plain run is told by its own heading
  const heads = [a, b].map(headsOf);
  for (const [op, side, mine, other] of /** @type {const} */ ([['remove', a, heads[0], heads[1]], ['add', b, heads[1], heads[0]]])) {
    for (const [key, x] of mine) {
      if (other.has(key) || saidHeads.has(key) || kept.some(({ thing: t }) => !t.name && t.op === op && low(t.head) === key)) continue;
      kept.push({ at: (op === 'remove' ? place(side.indexOf(x)) : side.indexOf(x)) - 1e-5, thing: { op, page, head: x.head, lines: [] } });
    }
  }
  for (const { was, now, first } of renamed) {
    const told = kept.find(({ thing: t }) => !t.name && t.op === 'change' && t.head === now);
    if (told) told.thing.lines.unshift({ was, now }); else kept.push({ at: b.indexOf(first) - 1e-5, thing: { op: 'change', page, head: now, lines: [{ was, now }] } });
  }
  return kept.sort((p, q) => p.at - q.at).map((o) => o.thing);
}

/** The pages that say again what another page says first. */
const LAST = Object.freeze(['overview', 'plot_hooks']);
/** So many words are a text, which is one text wherever it stands. */
const TEXT_WORDS = 6;
const isText = (/** @type {ThingLine} */ l) => [l.was, l.now].every((w) => !w || (isSentence(w) && w.split(' ').length >= TEXT_WORDS));
/** Are two lines that say the same said of one thing? Of a value, only the same label on a card of the same name; a text may stand without either on one of the two pages.
 * @param {{ t: Thing, l: ThingLine }} x @param {{ t: Thing, l: ThingLine }} y */
function oneFact(x, y) {
  const [name, other] = [sidesOf(x.t.name), sidesOf(y.t.name)];
  const [label, second] = [low(x.l.label), low(y.l.label)];
  return isText(x.l) && isText(y.l) ? (name === other || !name || !other) && (label === second || !label || !second) : name === other && label === second && !!(name || label);
}
/** What several pages print alike is told once, at the page of its card, and each line names the others that print it; a card, where they print all of it. @param {Thing[]} things @returns {Thing[]} */
function toldOnce(things) {
  const rank = (/** @type {Thing} */ t) => (t.id ? 0 : 2) + (LAST.includes(t.page) ? 1 : 0);
  const order = things.map((t, i) => ({ t, i })).sort((p, q) => rank(p.t) - rank(q.t) || q.t.lines.length - p.t.lines.length || p.i - q.i).map((o) => o.t);
  const key = (/** @type {ThingLine} */ l) => [l.was, l.now, l.said].map((w) => w || '').join('\u0000');
  /** @type {Map<string, Array<{ t: Thing, l: ThingLine }>>} */
  const said = new Map();
  /** @type {Set<Thing>} */
  const empty = new Set();
  for (const t of order) {
    const had = t.lines.length;
    if (t.page === NOTES) continue;
    if (t.op === 'change') {
      t.lines = t.lines.filter((l) => {
        const twin = (said.get(key(l)) || []).find((s) => s.t.page !== t.page && oneFact(s, { t, l }));
        if (twin) twin.l.also = [...new Set([...(twin.l.also || []), t.page])];
        return !twin;
      });
    } else {
      // a card that came or went is told whole, once: a second page's telling goes only where the first holds every line of it
      const home = t.name ? order.find((o) => o !== t && !empty.has(o) && o.op === t.op && o.page !== t.page && order.indexOf(o) < order.indexOf(t) && sidesOf(o.name) === sidesOf(t.name)
        && t.lines.every((l) => o.lines.some((m) => key(m) === key(l) && low(m.label) === low(l.label)))) : undefined;
      if (home) { home.also = [...new Set([...(home.also || []), t.page])]; t.lines = []; empty.add(t); }
    }
    if (had && !t.lines.length) { empty.add(t); continue; }
    if (!empty.has(t)) for (const l of t.lines) said.set(key(l), [...(said.get(key(l)) || []), { t, l }]);
  }
  // a card of one name on both pages, of which every line stands on the other too: the pages stand at its name
  const cards = new Map(things.filter((t) => t.name).map((t) => [`${t.page}\u0000${sidesOf(t.name)}`, t]));
  for (const t of things) {
    const all = JSON.stringify(t.lines[0]?.also || []);
    if (empty.has(t) || t.also || !t.lines[0]?.also || !t.name || t.lines.some((l) => JSON.stringify(l.also || []) !== all) || !t.lines[0].also.every((page) => cards.has(`${page}\u0000${sidesOf(t.name)}`))) continue;
    t.also = t.lines[0].also;
    t.lines = t.lines.map(({ also: _also, ...l }) => l);
  }
  return things.filter((t) => !empty.has(t));
}

/**
 * Everything that differs, in the pages' own order.
 * @param {Reading} before @param {Reading} after @param {{ renames?: ReadonlyArray<readonly [string, string]> }} [step] what the step itself renamed
 * @returns {{ things: Thing[], missed: string[] }} `missed`: the pages one side of which could not be read
 */
export function compareReadings(before, after, { renames = [] } = {}) {
  const ids = [...new Set([...after.pages, ...before.pages].map((p) => p.id))];
  const at = (/** @type {Reading} */ r, /** @type {string} */ id) => r.pages.find((p) => p.id === id);
  const missed = ids.filter((id) => at(before, id)?.failed || at(after, id)?.failed);
  const things = ids.filter((id) => !missed.includes(id)).flatMap((id) => pageMoved(id, at(before, id), at(after, id), renames));
  return { things: toldOnce(things), missed };
}

/**
 * The lines the maker set themselves, marked: those that say what an own line says, in the card it was set on; and a card that came or went by the
 * maker's own press, whole.
 * @param {Thing[]} things @param {{ lines: ReadonlyArray<ThingLine & { name?: string }>, cards: ReadonlyArray<{ op: 'add' | 'remove', name: string, page: string }> }} own @returns {Thing[]}
 */
export function markOwn(things, { lines, cards }) {
  return things.map((t) => {
    if (t.op !== 'change' && t.name && cards.some((c) => c.op === t.op && c.page === t.page && low(c.name) === low(t.name))) return { ...t, own: true };
    const marked = t.lines.map((l) => (lines.some((o) => (o.was || '') === (l.was || '') && (o.now || '') === (l.now || '') && (!o.name || !t.name || low(o.name) === low(t.name))) ? { ...l, own: /** @type {const} */ (true) } : l));
    return marked.some((l) => l.own) ? { ...t, lines: marked } : t;
  });
}
