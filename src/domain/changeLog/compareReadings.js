/**
 * domain/changeLog/compareReadings.js: WHAT DIFFERS BETWEEN TWO READINGS OF ONE DOSSIER (CHRONICLE 2; the owner's words of 2026-12-24: "Chronicles
 * should be very detailed on what was changed added or removed. It is the complete documentation of everything that was changed.").
 *
 * A reading is what the pages print, page by page, block by block, line by line (components/changeLog/readPages.jsx takes it from the pages
 * themselves). Two of them are laid side by side here and every line that stands on one side alone is told: nothing is left out because a kind of
 * thing was not thought of, and nothing is said a second time. Pure: no page, no clock, no store.
 *
 * THE RULES (the order's): what only moved is no change; a card on one side alone is told whole; a card that kept its address or was renamed by the
 * step is one card changed; the same label with other words is `was` and `now`; lines without a label are paired by likeness; of a list in one line
 * the single items are told; what several pages print is told at the page it belongs to, with the others named; a bare count is no line.
 *
 * @typedef {{ label?: string, words: string }} ReadLine
 * @typedef {{ head: string, key?: string, name?: string, lines: ReadLine[] }} Block `key`: a card's own address on its page; `name`: its printed name
 * @typedef {{ id: string, failed?: true, blocks: Block[] }} ReadPage
 * @typedef {{ pages: ReadPage[] }} Reading
 * @typedef {{ label?: string, was?: string, now?: string, own?: true }} ThingLine
 * @typedef {{ op: 'add' | 'remove' | 'change', page: string, head?: string, name?: string, id?: string, own?: true, also?: string[], lines: ThingLine[] }} Thing
 */

/** @param {unknown} v @returns {string} the letters as a reader reads them */
export const plainWords = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
/** Words without their bare counts: "Institutions (23)" is "Institutions", "Civic (14) 2 trade dependent, 3 short" is "Civic". @param {unknown} v @returns {string} */
export const headWords = (v) => { const said = plainWords(v); const bare = said.replace(/\s*\(\d[^()]*\)/g, ''); return plainWords(bare === said ? said : bare.replace(/(\S)\s+\d+ \p{L}+(?: \p{L}+)?(?:, \d+ \p{L}+(?: \p{L}+)?)*$/u, '$1')); };
const low = (/** @type {unknown} */ v) => plainWords(v).toLocaleLowerCase('en');
const lineKey = (/** @type {ReadLine} */ l) => `${l.label || ''}\u0000${l.words}`;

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

const SENTENCE = /[.!?](\s|$)/;
const ITEM_MOST = 80;
/** A line with a full stop is a list only where its items are no more than names: of a sentence, never a clause alone is told. */
const NAME_WORDS = 4;
/** The items of a list that stands in one line, or null where the line is no list. @param {string} words @param {ReadonlySet<string>} other the items of the other side, small @returns {string[] | null} */
function itemsOf(words, other) {
  const bare = words.replace(/[.]$/, '');
  if (SENTENCE.test(bare)) return null;
  const parts = bare.split(/\s*(?:,|;|·)\s+/).map(plainWords).filter(Boolean);
  const last = parts[parts.length - 1] || '';
  const at = last.lastIndexOf(' and ');
  // the last "and" parts two items, but not inside a name the other side holds whole
  if (at > 0 && !other.has(low(last)) && (parts.length > 1 || other.has(low(last.slice(0, at))) || other.has(low(last.slice(at + 5))))) parts.splice(-1, 1, last.slice(0, at), last.slice(at + 5));
  const stopped = bare !== words;
  return parts.length && parts.every((p) => p.length <= ITEM_MOST && (!stopped || p.split(' ').length <= NAME_WORDS)) ? parts : null;
}
/** What of a list came and went; null where the two lines are not one list. @param {string} was @param {string} now @returns {{ gone: string[], came: string[] } | null} */
export function listMoved(was, now) {
  const first = new Set((itemsOf(now, new Set()) || []).map(low));
  const a = itemsOf(was, first);
  const b = itemsOf(now, new Set((a || []).map(low)));
  if (!a || !b || a.length + b.length < 3) return null;
  /** @param {string[]} from @param {string[]} others */
  const less = (from, others) => { const left = others.map(low); return from.filter((i) => { const at = left.indexOf(low(i)); if (at < 0) return true; left.splice(at, 1); return false; }); };
  const [gone, came] = [less(a, b), less(b, a)];
  return gone.length === a.length ? null : { gone, came };
}

/** The best pairs of two runs of lines, by likeness; what is left has no partner. @param {Array<{ l: ReadLine, i: number }>} a @param {Array<{ l: ReadLine, i: number }>} b @param {number} least */
function pairs(a, b, least) {
  const all = a.flatMap((x) => b.map((y) => ({ x, y, like: likeness(x.l.words, y.l.words) }))).filter((p) => p.like >= least)
    .sort((p, q) => q.like - p.like || Math.abs(p.x.i - p.y.i) - Math.abs(q.x.i - q.y.i));
  const taken = new Set();
  const out = all.filter(({ x, y }) => !taken.has(x) && !taken.has(y) && !!taken.add(x) && !!taken.add(y));
  return { out, a: a.filter((x) => !taken.has(x)), b: b.filter((y) => !taken.has(y)) };
}

const SHORT = 60;
/** What a short line keeps when its value moves: its letters without its figures, and the words before its colon. @type {ReadonlyArray<(words: string) => string>} */
const SHAPES = Object.freeze([(words) => (/\d/.test(words) ? low(words).replace(/[^\p{L}\d]/gu, '').replace(/\d+/g, '#') : ''), (words) => low(/^([^:]{1,40}): /.exec(words)?.[1])]);
/** One value for another, though they stand in a list: "6 members" and "7 members". @param {{ gone: string[], came: string[] } | null} moved */
const oneValue = (moved) => moved?.gone.length === 1 && moved.came.length === 1 && SHAPES.some((shape) => shape(moved.gone[0]) !== '' && shape(moved.gone[0]) === shape(moved.came[0]));
/** Short lines that share no word are still one line with another value: the same but for its figures, the same before its colon, or the one short line left on each side.
 * @param {ReturnType<typeof pairs>} matched @returns {ReturnType<typeof pairs>} */
function withShort({ out, a, b }) {
  const [left, right] = [a, b].map((side) => side.filter(({ l }) => l.words.length <= SHORT));
  const taken = new Set();
  const more = [...out];
  for (const shape of SHAPES) for (const x of left) {
    const said = shape(x.l.words);
    const y = said && !taken.has(x) ? right.find((r) => !taken.has(r) && shape(r.l.words) === said) : undefined;
    if (y) { taken.add(x).add(y); more.push({ x, y, like: 0 }); }
  }
  const [p, q] = [left, right].map((side) => side.filter((z) => !taken.has(z)));
  if (p.length === 1 && q.length === 1) { taken.add(p[0]).add(q[0]); more.push({ x: p[0], y: q[0], like: 0 }); }
  return { out: more, a: a.filter((x) => !taken.has(x)), b: b.filter((y) => !taken.has(y)) };
}

/** @param {ReadLine} l @param {'was' | 'now'} side @returns {ThingLine} a line that stands on one side; a head with no words is told by its own letters */
const oneSide = (l, side) => (l.words ? { ...(l.label ? { label: l.label } : {}), [side]: l.words } : { [side]: l.label || '' });

/** What differs between the lines of one block. @param {ReadonlyArray<ReadLine>} before @param {ReadonlyArray<ReadLine>} after @returns {ThingLine[]} */
export function linesMoved(before, after) {
  const rest = new Map();
  for (const l of before) rest.set(lineKey(l), (rest.get(lineKey(l)) || 0) + 1);
  const b = after.map((l, i) => ({ l, i })).filter(({ l }) => { const n = rest.get(lineKey(l)) || 0; if (n) rest.set(lineKey(l), n - 1); return !n; });
  // the first of several equal lines is the one that stays
  const a = before.map((l, i) => ({ l, i })).reverse().filter(({ l }) => { const n = rest.get(lineKey(l)) || 0; if (n) rest.set(lineKey(l), n - 1); return n > 0; }).reverse();
  /** @type {Array<{ at: number, lines: ThingLine[] }>} */
  const out = [];
  for (const label of new Set([...b, ...a].map(({ l }) => l.label || ''))) {
    const [x, y] = [a, b].map((side) => side.filter(({ l }) => (l.label || '') === label && (label === '' || l.words)));
    const alone = label !== '' && x.length === 1 && y.length === 1;
    const matched = alone ? { out: [{ x: x[0], y: y[0] }], a: [], b: [] } : withShort(pairs(x, y, label ? 0.3 : 0.45));
    for (const { x: p, y: q } of matched.out) {
      if (headWords(p.l.words) === headWords(q.l.words)) continue; // a count alone
      const moved = listMoved(p.l.words, q.l.words);
      const named = label ? { label } : {};
      const lines = moved && oneValue(moved) ? [{ ...named, was: moved.gone[0], now: moved.came[0] }] : moved ? [...(moved.gone.length ? [{ ...named, was: moved.gone.join(', ') }] : []), ...(moved.came.length ? [{ ...named, now: moved.came.join(', ') }] : [])]
        : [{ ...named, was: p.l.words, now: q.l.words }];
      out.push({ at: q.i, lines });
    }
    for (const { l, i } of matched.a) out.push({ at: i - 0.5, lines: [oneSide(l, 'was')] });
    for (const { l, i } of matched.b) out.push({ at: i, lines: [oneSide(l, 'now')] });
  }
  // a head that has no words of its own
  for (const { l, i } of a) if (l.label && !l.words) out.push({ at: i - 0.5, lines: [oneSide(l, 'was')] });
  for (const { l, i } of b) if (l.label && !l.words) out.push({ at: i, lines: [oneSide(l, 'now')] });
  return out.sort((p, q) => p.at - q.at).flatMap((o) => o.lines);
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

/** @param {string | undefined} name */
const saidWhole = (name) => plainWords(name).split(' ').length > 6;

/** Which block of the one side is which of the other. @param {Block[]} before @param {Block[]} after @param {ReadonlyArray<readonly [string, string]>} renames */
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
  const newName = new Map(renames.map(([was, now]) => [low(was), low(now)]));
  const named = (/** @type {Block} */ x) => (x.name ? low(x.name) : null);
  const followed = (/** @type {Block} */ x) => (x.name ? newName.get(low(x.name)) || null : null);
  pass((x) => (x.key ? `${x.key}\u0000${named(x)}` : null), (y) => (y.key ? `${y.key}\u0000${named(y)}` : null));
  pass((x) => x.key || null, (y) => y.key || null);
  pass((x) => (x.name ? `${low(x.head)}\u0000${named(x)}` : null), (y) => (y.name ? `${low(y.head)}\u0000${named(y)}` : null));
  pass(named, named);
  pass(followed, named);
  // a card that has a whole sentence for its name is known by the likeness of it
  for (const y of [...b]) {
    if (!saidWhole(y.name)) continue;
    const near = [...a].filter((x) => saidWhole(x.name) && low(x.head) === low(y.head)).map((x) => ({ x, like: likeness(String(x.name), String(y.name)) })).sort((p, q) => q.like - p.like)[0];
    if (near && near.like >= 0.5) { a.delete(near.x); b.delete(y); same.push([near.x, y]); }
  }
  const plain = (/** @type {Block} */ x) => (x.name || x.key ? null : `h\u0000${low(x.head)}`);
  pass(plain, plain);
  return { same, gone: before.filter((x) => a.has(x)), came: after.filter((y) => b.has(y)) };
}

/** A run of plain lines that went from under one heading to another only moved. @param {Thing[]} things */
function withoutMoves(things) {
  const plain = things.filter((t) => !t.name);
  const said = (/** @type {'was' | 'now'} */ side) => { const by = new Map(); for (const t of plain) for (const l of t.lines) if (l[side] && !l[side === 'was' ? 'now' : 'was']) { const k = `${l.label || ''}\u0000${l[side]}`; by.set(k, (by.get(k) || 0) + 1); } return by; };
  const [was, now] = [said('was'), said('now')];
  for (const side of /** @type {const} */ (['was', 'now'])) {
    const twin = new Map([...(side === 'was' ? was : now)].map(([k, n]) => [k, Math.min(n, (side === 'was' ? now : was).get(k) || 0)]));
    for (const t of plain) t.lines = t.lines.filter((l) => { if (!l[side] || l[side === 'was' ? 'now' : 'was']) return true; const k = `${l.label || ''}\u0000${l[side]}`; const n = twin.get(k) || 0; if (n) twin.set(k, n - 1); return !n; });
  }
}

/** What differs on one page. @param {string} page @param {ReadPage | undefined} before @param {ReadPage | undefined} after @param {ReadonlyArray<readonly [string, string]>} renames @returns {Thing[]} */
function pageMoved(page, before, after, renames) {
  const [a, b] = [blocksOf(before), blocksOf(after)];
  const { same, gone, came } = matchBlocks(a, b, renames);
  /** @type {Array<{ at: number, thing: Thing }>} */
  const out = [];
  const about = (/** @type {Block} */ x) => ({ page, ...(x.head ? { head: x.head } : {}), ...(x.name ? { name: x.name } : {}), ...(x.key ? { id: x.key } : {}) });
  for (const [x, y] of same) {
    const lines = linesMoved(x.lines, y.lines);
    if ((x.name || '') !== (y.name || '')) lines.unshift({ ...(saidWhole(y.name || x.name) ? {} : { label: 'Name' }), ...(x.name ? { was: x.name } : {}), ...(y.name ? { now: y.name } : {}) });
    out.push({ at: b.indexOf(y), thing: { op: 'change', ...about(y), lines } });
  }
  for (const x of gone) out.push({ at: a.indexOf(x) - 0.5, thing: { op: 'remove', ...about(x), lines: x.lines.map((l) => oneSide(l, 'was')) } });
  for (const y of came) out.push({ at: b.indexOf(y), thing: { op: 'add', ...about(y), lines: y.lines.map((l) => oneSide(l, 'now')) } });
  const things = out.sort((p, q) => p.at - q.at).map((o) => o.thing);
  withoutMoves(things);
  const kept = things.filter((t) => t.lines.length || (t.op !== 'change' && t.name));
  // a heading that came or went, before what stood under it; a plain run is told by its own heading
  const heads = [a, b].map((side) => new Map(side.filter((x) => x.head).map((x) => [low(x.head), x.head])));
  for (const [op, mine, other] of /** @type {const} */ ([['remove', heads[0], heads[1]], ['add', heads[1], heads[0]]])) {
    for (const [key, head] of mine) {
      if (other.has(key) || kept.some((t) => !t.name && t.op === op && low(t.head) === key)) continue;
      const under = kept.findIndex((t) => t.op === op && low(t.head) === key);
      kept.splice(under < 0 ? kept.length : under, 0, { op, page, head, lines: [] });
    }
  }
  return kept;
}

/** The pages that say again what another page says first. */
const LAST = Object.freeze(['overview', 'plot_hooks']);
/** What several pages print alike is told once, at the page of its card. @param {Thing[]} things @returns {Thing[]} */
function toldOnce(things) {
  const rank = (/** @type {Thing} */ t) => (t.id ? 0 : 2) + (LAST.includes(t.page) ? 1 : 0);
  const order = things.map((t, i) => ({ t, i })).sort((p, q) => rank(p.t) - rank(q.t) || q.t.lines.length - p.t.lines.length || p.i - q.i).map((o) => o.t);
  /** @type {Map<string, Array<{ t: Thing, l: ThingLine }>>} */
  const said = new Map();
  const together = (/** @type {string | undefined} */ x, /** @type {string | undefined} */ y) => !x || !y || low(x) === low(y);
  /** @type {Set<Thing>} */
  const empty = new Set();
  for (const t of order) {
    /** @type {Set<Thing>} */
    const homes = new Set();
    const had = t.lines.length;
    const twinOf = (/** @type {ThingLine} */ l) => (said.get(`${l.was || ''}\u0000${l.now || ''}`) || []).find((s) => s.t.page !== t.page && together(s.l.label, l.label) && together(s.t.name, t.name));
    if (t.op === 'change') t.lines = t.lines.filter((l) => { const twin = twinOf(l); if (twin) homes.add(twin.t); return !twin; });
    else {
      // a card that came or went is told whole, once: a second page's telling goes only where the first holds every line of it
      const home = t.name ? order.find((o) => o !== t && !empty.has(o) && o.op === t.op && o.page !== t.page && order.indexOf(o) < order.indexOf(t) && low(o.name) === low(t.name)
        && t.lines.every((l) => o.lines.some((m) => (m.was || '') === (l.was || '') && (m.now || '') === (l.now || '')))) : undefined;
      if (home) { homes.add(home); t.lines = []; }
    }
    for (const home of homes) home.also = [...new Set([...(home.also || []), t.page])];
    if (homes.size && !t.lines.length) { empty.add(t); continue; }
    if (had || !homes.size) for (const l of t.lines) { const k = `${l.was || ''}\u0000${l.now || ''}`; said.set(k, [...(said.get(k) || []), { t, l }]); }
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
