/**
 * sampleWordsGuard.js: what a sample's words file may hold (src/data/samples/<name>.words.json). Read by tests/data/sampleWords.test.js
 * and by scripts/sample-words.mjs.
 *
 * NO LIST IS KEPT BY HAND HERE. The fields that may carry a new text, the page notes' keys, the daily life hours, the shapes of the
 * lists and the short fields' cap are each read out of the narration service's own prompts module, by running its own `extract`, `apply`
 * and `summarizeSettlement` over the record with marked texts and looking at what moved.
 *
 * WHAT IT CANNOT SEE, said plainly: a lone unknown name that opens a sentence ("Ferrick holds the gate.") looks
 * like any other first word. It is refused as soon as it carries a possessive, a second name or a title, or
 * stands anywhere else in a sentence.
 */
import {
  DAILY_LIFE_FIELDS, REFINEMENT_PASSES, summarizeSettlement,
} from '../../supabase/functions/generate-narrative/prompts.ts';
import { collectFullCanon, scanProseForInvention } from '../../supabase/functions/generate-narrative/inventionSignal.ts';
import { textAt, textsOf } from '../../src/lib/sampleWords.js';
import { saysOf } from '../../src/lib/powerSaysRead.js';
import { spokenOf } from '../../src/domain/display/writtenWords.js';
import { mayBeSaidIn } from '../../src/domain/display/powerSaysNeeds.js';
import { POWER_LINES } from '../../src/data/powerSays/index.js';

/** The service's own caps, in signs: a short field and a prose field. */
export const SHORT_CAP = 280;
export const PROSE_CAP = 900;

/** @param {any} node @param {(path: string, text: string) => void} visit @param {string} [path] */
function eachText(node, visit, path = '') {
  if (typeof node === 'string') visit(path, node);
  else if (node && typeof node === 'object') {
    for (const key of Object.keys(node)) eachText(node[key], visit, path ? `${path}.${key}` : key);
  }
}

/** Every string of an extracted payload marked, its paragraphs kept apart. @param {any} node @returns {any} */
function marked(node) {
  if (typeof node === 'string') return node.split('\n\n').map(() => '\u0001').join('\n\n');
  if (Array.isArray(node)) return node.map(marked);
  if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, marked(v)]));
  return node;
}

/** The payload in the shape a pass's `apply` reads: its rows also under `items`. @param {any} payload @returns {any} */
function asAnswer(payload) {
  if (Array.isArray(payload)) return { items: payload };
  if (!payload || typeof payload !== 'object') return {};
  return { items: Object.values(payload).find(Array.isArray) ?? [], ...payload };
}

/**
 * Every place in this record whose text the service rewrites.
 * @param {any} record @returns {Set<string>}
 */
export function rewrittenPaths(record) {
  const paths = new Set();
  for (const pass of Object.values(REFINEMENT_PASSES)) {
    const clone = structuredClone(record);
    pass.apply(clone, asAnswer(marked(pass.extract(structuredClone(record), { pinnedNpcIds: [] }))));
    eachText(record, (path, text) => {
      const now = textAt(clone, path)?.text;
      if (now !== undefined && now !== text && now.includes('\u0001')) paths.add(path);
    });
  }
  return paths;
}

/** The page notes' keys, as the service's notes pass writes them. @returns {Set<string>} */
export function noteKeys() {
  const clone = {};
  REFINEMENT_PASSES.tabNotes.apply(clone, new Proxy({}, { get: () => 'x' }));
  return new Set(Object.keys(clone.narrativeNotes || {}));
}

/** The hours of a daily life account. @returns {Set<string>} */
export const dailyLifeKeys = () => new Set(Object.keys(DAILY_LIFE_FIELDS));

/**
 * The most signs a field may hold: 280 where the service cuts that KIND of field at 280, else 900. The kind is
 * the path without its row's number, because the service cuts only the first rows and the page draws them all.
 * @param {any} record @param {string} path @returns {number}
 */
export function capFor(record, path) {
  const kind = (/** @type {string} */ p) => p.replace(/\.\d+(?=\.|$)/g, '.*');
  const clone = structuredClone(record);
  eachText(record, (each) => {
    if (kind(each) !== kind(path)) return;
    const at = textAt(clone, each);
    if (at) at.holder[at.key] = '\u0001'.repeat(4000);
  });
  let longest = 0;
  eachText(summarizeSettlement(clone), (_, text) => {
    longest = Math.max(longest, text.split('\u0001').length - 1);
  });
  return longest > 0 && longest <= SHORT_CAP ? SHORT_CAP : PROSE_CAP;
}

const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const UNITS = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const NUMBER_WORDS = new RegExp(
  `\\b(?:(?:one|${[...Object.keys(TENS), ...Object.keys(UNITS), 'hundred', 'thousand', 'dozen'].join('|')})(?:-|\\s+and\\s+|\\s+|\\b))+`, 'gi',
);

/** @param {string} words @returns {number} */
function valueOf(words) {
  let total = 0;
  let run = 0;
  for (const word of words.toLowerCase().split(/[\s-]+/)) {
    if (word === 'thousand') { total += (run || 1) * 1000; run = 0; }
    else if (word === 'hundred') run = (run || 1) * 100;
    else if (word === 'dozen') run = (run || 1) * 12;
    else run += word === 'one' ? 1 : (TENS[word] ?? UNITS[word] ?? 0);
  }
  return total + run;
}

/** Every figure of a text, written in numerals or in words; a lone "one" is a word and no figure. @param {string} text @returns {Set<number>} */
export function figuresIn(text) {
  const out = new Set();
  for (const [numeral] of text.matchAll(/\d+(?:,\d{3})*(?:\.\d+)?/g)) out.add(Number(numeral.replaceAll(',', '')));
  for (const [words] of text.matchAll(NUMBER_WORDS)) if (valueOf(words) > 1) out.add(valueOf(words));
  return out;
}

const WORD = /[\p{L}][\p{L}'\u2019-]*/gu;
/** The curly mark a file is written with, as the record writes it. @param {string} text */
const straight = (text) => text.replaceAll('\u2019', "'").replaceAll('\u2018', "'");
const bare = (/** @type {string} */ word) => straight(word).replace(/'s?$/u, '').toLowerCase();

/**
 * The capitalized words of a text, each with whether it opens a sentence.
 * @param {string} text @returns {{ word: string, opens: boolean, owns: boolean }[]}
 */
function capitals(text) {
  const out = [];
  for (const m of text.matchAll(WORD)) {
    const word = m[0];
    if (!/^\p{Lu}/u.test(word) || /^I(?:['\u2019]|$)/u.test(word)) continue;
    const before = text.slice(0, m.index).replace(/[\s"'\u2018\u2019\u201c\u201d(\u2026-]+$/u, '');
    out.push({ word, opens: !before || /[.!?:]$/.test(before), owns: /['\u2019]s$/u.test(word) });
  }
  return out;
}

/** What a record says: every name and every figure that stands anywhere in it. @param {any} record */
export function standingIn(record) {
  const texts = [];
  const figures = new Set();
  const walk = (/** @type {any} */ node) => {
    if (typeof node === 'string') { texts.push(node); for (const f of figuresIn(node)) figures.add(f); }
    else if (typeof node === 'number') { figures.add(node); figures.add(Math.abs(Math.round(node))); }
    else if (node && typeof node === 'object') Object.values(node).forEach(walk);
  };
  walk(record);
  const names = new Set();
  const inner = new Set();
  const small = new Set();
  for (const text of texts) {
    for (const { word, opens } of capitals(text)) {
      names.add(bare(word));
      if (!opens) inner.add(bare(word));
    }
    for (const [word] of text.matchAll(WORD)) if (!/^\p{Lu}/u.test(word)) small.add(bare(word));
  }
  const canon = collectFullCanon(record);
  for (const name of canon) for (const [word] of name.matchAll(WORD)) if (!small.has(bare(word))) inner.add(bare(word));
  return { names, inner, small, figures, canon, said: texts.join('\n') };
}

/** The names a sentence of the record speaks: its capitals inside a sentence, and an opening word that is a name elsewhere. */
function namesSpoken(/** @type {string} */ text, /** @type {any} */ standing) {
  return new Set(capitals(text)
    .filter(({ word, opens }) => !opens || (standing.inner.has(bare(word)) && !standing.small.has(bare(word))))
    .map(({ word }) => bare(word)));
}

/** The plain words of the site's own spoken lines: "Somebody's" opens a sentence there and names nobody. */
const SPOKEN = new Set([...JSON.stringify(POWER_LINES).matchAll(WORD)].map(([word]) => word).filter((word) => !/^\p{Lu}/u.test(word)).map(bare));

/** @param {string} text @param {any} standing @returns {string[]} What the text says that stands nowhere in the record. */
function invented(text, standing) {
  const words = capitals(text)
    .filter(({ word, opens, owns }) => (!opens || (owns && !standing.small.has(bare(word)) && !SPOKEN.has(bare(word)))) && !standing.names.has(bare(word)))
    .map(({ word }) => `the name "${word}" stands nowhere in the record`);
  const figures = [...figuresIn(text)].filter((f) => !standing.figures.has(f))
    .map((f) => `the figure ${f} stands nowhere in the record`);
  const scanned = scanProseForInvention([straight(text)], standing.canon, standing.said).samples
    .map((name) => `the service's own scan calls "${name}" invented`);
  return [...words, ...figures, ...scanned];
}

/** How a text is set: no long dash, no exclamation mark, no straight quotes. @param {string} text @returns {string[]} */
function setWrong(text) {
  return [
    /[\u2013\u2014\u2015]/.test(text) && 'a long dash',
    /!/.test(text) && 'an exclamation mark',
    /['"]/.test(text) && 'a straight quote',
  ].filter(Boolean).map((what) => `it holds ${what}`);
}

/** How many words a power says of one, at the fewest and the most: a line or two, as the site's own. */
export const SAYS_WORDS = Object.freeze([4, 40]);

/** The rows of the powers of a record, each with who speaks and whom of, as a words file names them. @param {any} record @returns {{ speaker: string, of: string, was: string, kind: string, ofKind: string | null }[]} */
export const saidRowsOf = (record) => [...saysOf(record)].flatMap(([speaker, rows]) => rows
  .map((row) => ({ speaker, of: spokenOf(row), was: row.text, kind: row.from[0].speaker, ofKind: row.from[0].of })));

/** The faults of what is written for the powers' lines, but for the names and the figures, which every text answers for alike. @param {any} record @param {any} powers @returns {string[]} */
function saysWrong(record, powers) {
  if (!powers || typeof powers !== 'object' || Array.isArray(powers)) return ['powers: not a table of who speaks'];
  if (!Object.keys(powers).length) return [];
  const rows = saidRowsOf(record);
  const mayBeSaid = mayBeSaidIn(record, ['thorp', 'thorpe', 'hamlet', 'village'].includes(record.tier));
  return Object.entries(powers).flatMap(([speaker, said]) => {
    if (!rows.some((row) => row.speaker === speaker)) return [`powers.${speaker}: no such power speaks here`];
    return Object.entries(said ?? {}).flatMap(([of, entry]) => {
      const { was, text, ...rest } = entry ?? {};
      const row = rows.find((r) => r.speaker === speaker && r.of === of);
      if (!row) return [`powers.${speaker}.${of}: it says nothing of that`];
      const count = typeof text === 'string' ? text.split(/\s+/).filter(Boolean).length : 0;
      return [
        Object.keys(rest).length && `an entry holds was and text alone, not ${Object.keys(rest).join(', ')}`,
        was !== row.was && '`was` is not, letter for letter, what the row says',
        !count && 'no text',
        count > 0 && (count < SAYS_WORDS[0] || count > SAYS_WORDS[1]) && `${count} words, and a power says ${SAYS_WORDS.join(' to ')}`,
        count > 0 && /[\u201c\u201d]/.test(text) && 'it holds a quotation mark, and the page sets those itself',
        count > 0 && !mayBeSaid(row.kind, row.ofKind, text) && 'it names streets, or the door, the step, the roof, the bell, the altar or the floor of a house of worship, and there are none here',
      ].filter(Boolean).map((fault) => `powers.${speaker}.${of}: ${fault}`);
    });
  });
}

/** The parts of a words file, in their order. */
export const PARTS = Object.freeze(['words', 'thesis', 'notes', 'dailyLife', 'identityMarkers', 'frictionPoints', 'connectionsMap', 'dmCompass', 'powers', 'needs']);
/** An empty file. */
export const emptyFile = () => ({ words: [], thesis: '', notes: {}, dailyLife: {}, identityMarkers: [], frictionPoints: [], connectionsMap: [], dmCompass: {}, powers: {}, needs: {} });
/** The parts whose shape the service's own pass answers for, each with the short lines it is made of. */
const BY_PASS = Object.freeze(['identityMarkers', 'frictionPoints', 'connectionsMap', 'dmCompass']);
const SHORT_PARTS = new Set(BY_PASS);

/** Whether the service's own pass would hand this part on exactly as it is written. @param {string} part @param {any} value @returns {boolean} */
function asTheServiceWrites(part, value) {
  const clone = /** @type {Record<string, any>} */ ({});
  REFINEMENT_PASSES[/** @type {keyof typeof REFINEMENT_PASSES} */ (part)].apply(clone, Array.isArray(value) ? { items: value } : value);
  return JSON.stringify(sorted(clone[part])) === JSON.stringify(sorted(value));
}
/** With its keys in one order, and an empty `via` or `twist` as none. @param {any} v @returns {any} */
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object'
  ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && !(Array.isArray(x) && x.length === 0)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v);
const isEmpty = (/** @type {any} */ v) => v == null || Object.keys(sorted(v)).length === 0;

/**
 * Every fault of one words file against its record, but for its `needs`, which scripts/sample-words.mjs answers for; an empty list is a
 * file that may ship.
 * @param {any} record @param {any} file @returns {string[]}
 */
export function faultsOf(record, file) {
  const faults = [];
  const allowed = rewrittenPaths(record);
  const standing = standingIn(record);
  const seen = new Set();
  for (const key of Object.keys(file)) if (!PARTS.includes(key)) faults.push(`${key}: no such part of a words file`);
  for (const key of PARTS) if (!Object.hasOwn(file, key)) faults.push(`${key}: the part is missing`);
  if (!Array.isArray(file.words)) return [...faults, 'words: not a list'];
  faults.push(...saysWrong(record, file.powers));
  for (const entry of file.words) {
    const { path, was, text, ...rest } = entry;
    const say = (/** @type {string} */ fault) => faults.push(`${path}: ${fault}`);
    if (Object.keys(rest).length) say(`an entry holds path, was and text alone, not ${Object.keys(rest).join(', ')}`);
    if (seen.has(path)) say('written twice');
    seen.add(path);
    if (!allowed.has(path)) say('not a field the narration service rewrites');
    if (textAt(record, path)?.text !== was) say('`was` is not, letter for letter, what stands in the record');
    if (typeof text !== 'string' || !text.trim()) { say('no text'); continue; }
    const cap = capFor(record, path);
    if (text.length > cap) say(`${text.length} signs, and the field holds ${cap}`);
    [...setWrong(text), ...invented(text, standing)].forEach(say);
    const kept = new Set([...text.matchAll(WORD)].map(([word]) => bare(word)));
    for (const name of namesSpoken(String(was), standing)) if (!kept.has(name)) say(`the name "${name}" of the forge's text is gone`);
    const figures = figuresIn(text);
    for (const figure of figuresIn(String(was))) if (!figures.has(figure)) say(`the figure ${figure} of the forge's text is gone`);
  }
  if (typeof file.thesis !== 'string') faults.push('thesis: not a text');
  for (const [part, keys] of /** @type {[string, Set<string>][]} */ ([['notes', noteKeys()], ['dailyLife', dailyLifeKeys()]])) {
    for (const [key, text] of Object.entries(file[part] ?? {})) {
      if (!keys.has(key)) faults.push(`${part}.${key}: the narration service writes no such part`);
      if (typeof text !== 'string' || !text.trim()) faults.push(`${part}.${key}: no text`);
    }
  }
  for (const part of BY_PASS) if (!isEmpty(file[part]) && !asTheServiceWrites(part, file[part])) faults.push(`${part}: not as the narration service writes it`);
  for (const { key, text } of textsOf(file)) {
    if (key.startsWith('words.')) continue;
    const cap = SHORT_PARTS.has(key.split('.')[0]) ? SHORT_CAP : PROSE_CAP;
    for (const line of cap === SHORT_CAP ? text.split('\n') : [text]) if (line.length > cap) faults.push(`${key}: ${line.length} signs, and the field holds ${cap}`);
    [...setWrong(text), ...text.split('\n').flatMap((line) => invented(line, standing))].forEach((fault) => faults.push(`${key}: ${fault}`));
  }
  return faults;
}
