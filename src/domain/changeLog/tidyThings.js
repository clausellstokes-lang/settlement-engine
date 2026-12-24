/**
 * domain/changeLog/tidyThings.js: WHAT DIFFERS, PUT IN ORDER FOR A READER (CHRONICLE 2). compareReadings.js finds every line that stands on one side
 * alone; here what is said of one name on one page comes together in one block, at the place of the first; a heading that came or went stands before the
 * first name under it; and the names one card lists under one label stand in one line. Nothing is left out, and what is in order stays as it is, so an
 * entry kept from before is read the same way. Pure.
 *
 * @typedef {import('./compareReadings.js').Thing} Thing
 * @typedef {import('./compareReadings.js').ThingLine} ThingLine
 * @typedef {import('./compareReadings.js').Reading} Reading
 */
import { isSentence, namesInLine, sidesOf } from './compareReadings.js';

/** Longer than this it is no name. */
const NAME_MOST = 120;
/** The names that stand under one label on one side, in one line, at the place of the first.
 * @template {ThingLine & { name?: string, op?: string }} L @param {ReadonlyArray<L>} lines @returns {L[]} */
export function linesJoined(lines) {
  /** @type {Map<string, L[]>} */
  const by = new Map();
  /** @param {L} l */
  const keyOf = (l) => {
    const words = l.was && l.now ? '' : l.was || l.now || '';
    return l.label && words && words.length <= NAME_MOST && !isSentence(words) ? JSON.stringify([l.label, l.now ? 'now' : 'was', l.own || false, l.name || '', l.op || '']) : '';
  };
  for (const l of lines) { const key = keyOf(l); if (key) by.set(key, [...(by.get(key) || []), l]); }
  return lines.flatMap((l) => {
    const run = by.get(keyOf(l)) || [l];
    if (run[0] !== l) return [];
    const side = l.now ? 'now' : 'was';
    return run.length === 1 ? [l] : [{ ...l, [side]: namesInLine(run.map((x) => String(x[side]))) }];
  });
}

const lineKey = (/** @type {ThingLine} */ l) => JSON.stringify([l.label || '', l.was || '', l.now || '']);
/** Every name a page prints, as a card. @param {Reading | undefined} reading @param {string} page */
const namesOn = (reading, page) => new Set((reading?.pages.find((p) => p.id === page)?.blocks || []).flatMap((b) => (b.name ? [sidesOf(b.name)] : [])));

/**
 * @param {ReadonlyArray<Thing>} things @param {{ was?: Reading, now?: Reading }} [read] the two readings, where they are at hand: a name that still stands on
 *   the page has not gone from it, though one of its cards has
 * @returns {Thing[]}
 */
export function tidied(things, { was, now } = {}) {
  /** @type {Map<string, Thing[]>} */
  const by = new Map();
  /** @type {Thing[][]} */
  const blocks = [];
  for (const t of things) {
    const key = t.name && !t.own ? `${t.page}\u0000${sidesOf(t.name)}` : '';
    const held = key ? by.get(key) : undefined;
    if (held) { held.push(t); continue; }
    const block = [t];
    blocks.push(block);
    if (key) by.set(key, block);
  }
  const whole = blocks.map(([first, ...rest]) => {
    const other = first.op === 'remove' ? now : was;
    const stands = !!first.name && !first.own && first.op !== 'change' && (rest.some((t) => t.op !== first.op) || namesOn(other, first.page).has(sidesOf(first.name)));
    const op = stands ? 'change' : first.op;
    if (!rest.length) return op === first.op ? first : { ...first, op };
    const also = [...new Set([first, ...rest].flatMap((t) => t.also || []))];
    const told = new Set();
    const lines = [first, ...rest].flatMap((t) => t.lines).filter((l) => { const key = lineKey(l); const seen = told.has(key); told.add(key); return !seen; });
    return { ...first, op, ...(also.length ? { also } : {}), lines };
  });
  /** @type {Map<Thing, string>} */
  const over = new Map();
  const alone = whole.filter((t, i) => {
    if (t.op === 'change' || t.name || t.lines.length || !t.head) return true;
    const under = whole.slice(i + 1).find((x) => x.page === t.page && x.op === t.op && x.name && x.head === t.head && !over.has(x));
    if (under) over.set(under, t.head);
    return !under;
  });
  return alone.map((t) => ({ ...t, ...(over.has(t) ? { over: over.get(t) } : {}), lines: linesJoined(t.lines) }));
}
