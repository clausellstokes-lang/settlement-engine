/**
 * tests/helpers/linesUntold.js: EVERY LINE THAT DIFFERS, HELD BY WHERE IT STANDS (CHRONICLE 3). textsBeyond.js asks whether a text stands anywhere in an
 * entry; here a line has to be told for its own page, its own card and its own label: a share, a rank or a price that moved like another one is no
 * telling of it. Figures and single words are held as sentences are. Not a test file.
 */
import { plainWords, sidesOf } from '../../src/domain/changeLog/compareReadings.js';
import { bare } from './textsBeyond.js';

const DOT = ' \u00b7 ';
/** Letters alone, as one text beside another; a mark that means something stays. @param {unknown} v */
const text = (v) => bare(String(v ?? ''));
/** Labels over names written out with commas: each name is a piece. "Connection" and "Connections" are one label. */
const COMMAS = ['via', 'connection', 'defence'];
const labelOf = (/** @type {unknown} */ v) => text(v).replace(/s$/, '');
/** So many words are a text, which another page may tell for this one without its name or label. */
const TEXT_WORDS = 6;
/** The pieces of a line: the items of a list, or the parts of a row. @param {any} l @returns {string[]} */
const pieces = (l) => (l.items || (COMMAS.includes(labelOf(l.label)) ? plainWords(l.words).replace(/\.$/, '').split(/, /) : plainWords(l.words).split(DOT))).filter(Boolean);
/** The pieces of a page by card and label; under which heading a line without a card stands is not asked. @param {any} page @returns {Map<string, string[]>} */
function byPlace(page) {
  const by = new Map();
  for (const b of page?.blocks || []) for (const l of b.lines) {
    const key = JSON.stringify([sidesOf(b.name), labelOf(l.label)]);
    by.set(key, [...(by.get(key) || []), ...pieces(l)]);
  }
  return by;
}
/** What of the one run the other lacks, each as often as it does. @param {string[]} a @param {string[]} b */
const beyond = (a, b) => { const left = [...b]; return a.filter((w) => { const at = left.indexOf(w); if (at >= 0) left.splice(at, 1); return at < 0; }); };
const holds = (/** @type {string} */ words, /** @type {string} */ piece) => ` ${words} `.includes(` ${text(piece)} `);

/**
 * The lines that stand on one side alone and are not told where they stand.
 * @param {any[]} was the pages before, as they are read (pageRead.js) @param {any[]} now @param {any[]} things the entry's @returns {string[]}
 */
export function linesUntold(was, now, things) {
  const out = [];
  for (const id of new Set([...was, ...now].map((p) => p.id))) {
    const [a, b] = [was, now].map((side) => byPlace(side.find((p) => p.id === id)));
    // what the entry tells of this page: by its own block, or by another page's that names this one
    const told = things.flatMap((t) => t.lines.flatMap((/** @type {any} */ l) => (t.page === id || [...(t.also || []), ...(l.also || [])].includes(id) ? [{ t, l, here: t.page === id }] : [])));
    /** A card, and a label of it, that has another name now, each with both. */
    const cards = told.flatMap(({ t, l }) => (l.was && l.now && t.name && sidesOf(l.now) === sidesOf(t.name) ? [[sidesOf(l.was), sidesOf(l.now)]] : []));
    const labels = told.flatMap(({ l }) => (l.was && l.now && l.said ? [[labelOf(l.was), labelOf(l.now)]] : []));
    const both = (/** @type {string[][]} */ pairs, /** @type {string} */ said) => [said, ...pairs.filter((p) => p.includes(said)).flat()];
    for (const [side, mine, theirs] of /** @type {const} */ ([['was', a, b], ['now', b, a]])) {
      for (const [key, all] of mine) {
        const [name, label] = JSON.parse(key);
        const [names, said] = [both(cards, name), both(labels, label)];
        const others = [...new Set(names.flatMap((n) => said.map((l) => JSON.stringify([n, l]))))].flatMap((k) => theirs.get(k) || []);
        for (const piece of beyond(all, others)) {
          const held = told.some(({ t, l, here }) => {
            const long = !here && text(piece).split(' ').length >= TEXT_WORDS;
            const card = sidesOf(t.name);
            if (!names.includes(card) && !(long && (!card || !name))) return false;
            const own = [l[side], l.said].map(text).filter(Boolean).join(' ');
            const whole = `${text(l.label)} ${own}`.trim();
            if (!label || (long && !l.label)) return holds(whole, piece);
            return (said.includes(labelOf(l.label)) && holds(own, piece)) || (own.startsWith(label) && holds(own, piece));
          });
          if (!held) out.push(`${id}, ${name || 'no card'}, ${label || 'no label'}, ${side}: ${piece}`);
        }
      }
    }
  }
  return out;
}
