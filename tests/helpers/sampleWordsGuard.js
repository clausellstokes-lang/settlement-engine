/**
 * sampleWordsGuard.js: what a finished example's words file may hold (src/data/samples/<slug>.words.json).
 *
 * NO LIST IS KEPT BY HAND HERE. The fields that may carry a new text, the page notes' keys, the daily life
 * hours and the short fields' cap are each read out of the narration service's own prompts module, by running
 * its own `extract`, `apply` and `summarizeSettlement` over the record with marked texts and looking at what moved.
 *
 * WHAT IT CANNOT SEE, said plainly: a lone unknown name that opens a sentence ("Ferrick holds the gate.") looks
 * like any other first word. It is refused as soon as it carries a possessive, a second name or a title, or
 * stands anywhere else in a sentence.
 */
import {
  DAILY_LIFE_FIELDS, REFINEMENT_PASSES, summarizeSettlement,
} from '../../supabase/functions/generate-narrative/prompts.ts';
import { collectFullCanon, scanProseForInvention } from '../../supabase/functions/generate-narrative/inventionSignal.ts';
import { textAt } from '../../src/lib/sampleWords.js';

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
const bare = (/** @type {string} */ word) => word.replace(/['\u2019]s?$/u, '').toLowerCase();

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

/** @param {string} text @param {any} standing @returns {string[]} What the text says that stands nowhere in the record. */
function invented(text, standing) {
  const words = capitals(text)
    .filter(({ word, opens, owns }) => (!opens || (owns && !standing.small.has(bare(word)))) && !standing.names.has(bare(word)))
    .map(({ word }) => `the name "${word}" stands nowhere in the record`);
  const figures = [...figuresIn(text)].filter((f) => !standing.figures.has(f))
    .map((f) => `the figure ${f} stands nowhere in the record`);
  const scanned = scanProseForInvention([text], standing.canon, standing.said).samples
    .map((name) => `the service's own scan calls "${name}" invented`);
  return [...words, ...figures, ...scanned];
}

/**
 * Every fault of one words file against its record; an empty list is a file that may ship.
 * @param {any} record @param {any} file @returns {string[]}
 */
export function faultsOf(record, file) {
  const faults = [];
  const allowed = rewrittenPaths(record);
  const standing = standingIn(record);
  const seen = new Set();
  for (const key of Object.keys(file)) {
    if (!['words', 'thesis', 'notes', 'dailyLife'].includes(key)) faults.push(`${key}: no such part of a words file`);
  }
  for (const { path, was, text, ...rest } of file.words) {
    const say = (/** @type {string} */ fault) => faults.push(`${path}: ${fault}`);
    if (Object.keys(rest).length) say(`an entry holds path, was and text alone, not ${Object.keys(rest).join(', ')}`);
    if (seen.has(path)) say('written twice');
    seen.add(path);
    if (!allowed.has(path)) say('not a field the narration service rewrites');
    if (textAt(record, path)?.text !== was) say('`was` is not, letter for letter, what stands in the record');
    if (typeof text !== 'string' || !text.trim()) { say('no text'); continue; }
    const cap = capFor(record, path);
    if (text.length > cap) say(`${text.length} signs, and the field holds ${cap}`);
    invented(text, standing).forEach(say);
    const kept = new Set([...text.matchAll(WORD)].map(([word]) => bare(word)));
    for (const name of namesSpoken(String(was), standing)) if (!kept.has(name)) say(`the name "${name}" of the forge's text is gone`);
    const figures = figuresIn(text);
    for (const figure of figuresIn(String(was))) if (!figures.has(figure)) say(`the figure ${figure} of the forge's text is gone`);
  }
  const loose = [
    ['thesis', file.thesis ? { thesis: file.thesis } : {}, new Set(['thesis'])],
    ['notes', file.notes ?? {}, noteKeys()],
    ['dailyLife', file.dailyLife ?? {}, dailyLifeKeys()],
  ];
  for (const [part, texts, keys] of loose) {
    for (const [key, text] of Object.entries(texts)) {
      const where = part === key ? part : `${part}.${key}`;
      if (!keys.has(key)) faults.push(`${where}: the narration service writes no such part`);
      if (typeof text !== 'string' || !text.trim()) { faults.push(`${where}: no text`); continue; }
      if (text.length > PROSE_CAP) faults.push(`${where}: ${text.length} signs, and the field holds ${PROSE_CAP}`);
      invented(text, standing).forEach((fault) => faults.push(`${where}: ${fault}`));
    }
  }
  return faults;
}
