/**
 * domain/display/townVoiceBritish.js: THE SETTLEMENT'S OWN SENTENCES IN THE SITE'S ONE SPELLING, WHERE THEY ARE PRINTED (rows 472 and
 * 480). The record and its tables keep the words they hold, for an older settlement's lines are matched by them. A word turns
 * only where it stands in a phrase the settlement's own tables hold (`townVoiceBritish.data.js`), so what a maker wrote is
 * printed as they wrote it. A pure function of the text.
 */
import { TOWN_VOICE_PHRASES, TOWN_VOICE_WORDS } from './townVoiceBritish.data.js';

/** The settlement's size as a line speaks it: a phrase is found whichever of the six it says. */
const SIZE = '(?:thorp|hamlet|village|town|city|metropolis)';
const STORED = /** @type {Record<string, string>} */ (Object.fromEntries(Object.entries(TOWN_VOICE_WORDS).map(([was, is]) => [is, was])));

/** @type {null | { met: RegExp, by: Map<string, RegExp[]> }} */
let read = null;
function phrases() {
  if (read) return read;
  /** @type {Map<string, RegExp[]>} */
  const by = new Map();
  const spoken = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\b(?:thorp|hamlet|village|town|city|metropolis)\b/g, SIZE)
    // a second word of the phrase may stand in either spelling, turned before this one or after it
    .replace(/\b[a-z]+\b/g, (w) => (Object.hasOwn(STORED, w) ? `(?:${w}|${STORED[w]})` : w));
  for (const phrase of TOWN_VOICE_PHRASES) {
    const [, before, word, after] = /** @type {RegExpExecArray} */ (/^([^*]*)\*(any more|per cent|[a-z]+)(.*)$/.exec(phrase));
    const was = STORED[word];
    if (!by.has(was)) by.set(was, []);
    /** @type {RegExp[]} */ (by.get(was)).push(new RegExp(`(^|[^A-Za-z])(${spoken(before)})(${was})(?=${spoken(after)}(?![A-Za-z]))`, 'gi'));
  }
  read = { met: new RegExp(`\\b(?:${[...by.keys()].join('|')})\\b`, 'gi'), by };
  return read;
}

/** @param {string} found @param {string} british @returns {string} the British form in the case of the word it stands for */
const inCase = (found, british) => (found === found.toUpperCase() ? british.toUpperCase()
  : found[0] === found[0].toUpperCase() ? british[0].toUpperCase() + british.slice(1) : british);

/** @param {string} text @returns {string} */
export function townVoiceBritish(text) {
  if (typeof text !== 'string' || !text) return text;
  const phrased = phrases();
  const { by } = phrased;
  const met = text.match(phrased.met);
  if (!met) return text;
  let out = text;
  for (const was of new Set(met.map((w) => w.toLowerCase()))) {
    for (const re of by.get(was) || []) {
      out = out.replace(re, (_all, edge, before, word) => `${edge}${before}${inCase(word, TOWN_VOICE_WORDS[was])}`);
    }
  }
  return out;
}
