/**
 * domain/display/servicesLineBritish.js: THE LINE UNDER A SERVICE OR A GOOD, PRINTED IN THE ONE SPELLING (second pass, row
 * 335; the owner's word of 2026-12-19, "Do British spelling everywhere", the -ize ending kept). The reader of an
 * institution's line (`institutionDescBritish.js`) with the words only a service's or a good's line holds. A PRINT STEP for
 * the catalogue's own lines: what is stored, keyed and compared stays. Pure.
 * @enforced-by tests/copy/serviceLinesBritish.test.js
 */
import { descPrintedBritish } from './institutionDescBritish.js';

/** @type {Readonly<Record<string, string>>} */
const WORDS = Object.freeze({
  judgment: 'judgement', honored: 'honoured', flavored: 'flavoured', channeled: 'channelled', laborers: 'labourers',
  rumors: 'rumours', offenses: 'offences', neutralise: 'neutralize', authorised: 'authorized', centralised: 'centralized',
  woolens: 'woollens', colored: 'coloured', armor: 'armour',
});
const WORD_RE = new RegExp(`\\b(${Object.keys(WORDS).join('|')})\\b`, 'gi');

/** @param {unknown} line a catalogue line @returns {string} the line as printed */
export function lineBritish(line) {
  if (typeof line !== 'string' || !line) return '';
  return descPrintedBritish(line).replace(WORD_RE, (found) => {
    const british = WORDS[found.toLowerCase()];
    return found[0] === found[0].toUpperCase() ? british[0].toUpperCase() + british.slice(1) : british;
  });
}
