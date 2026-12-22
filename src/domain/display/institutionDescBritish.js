/**
 * domain/display/institutionDescBritish.js — THE ONE SPELLING, PRINTED, AT THE ONE READER OF A HOUSE's DESCRIPTION
 * (SPELLING 3, group (B) of the chair's ruling on the count, 01:49 UTC on 2026-12-20; rule (b) of Z-32 point 4; the
 * owner's word of 2026-12-19, "Do British spelling everywhere", the -ize ending kept).
 *
 * A PRINT STEP: it changes what a person reads and nothing that is stored, keyed, compared or sent. The variant tables
 * keep their keys letter for letter, a saved house keeps its `desc`, and every lookup reads the stored line first
 * (`institutionDescShown.js` calls this last, on its own return). It turns a line British only where the line is one the
 * catalogue's tables know (`isKnownDescLine`); a DM's own words, a custom house's words and the fail-closed road (no
 * audience) never reach it and print as stored.
 *
 * BY MEANING (the chair's ruling (B)): "License" the verb stays (met in no description); a tale's "story" stays and a
 * floor's turns "storey"; a draught animal's and a boat's draught turn "draught" (choice (f)); a noun "practice" and a verb
 * "checks" stay; "toward" turns "towards" (choice (f)); an -ise form turns -ize (rule (e)); "appraise" and "practised" are
 * left (-ise in every spelling, and the British verb). Only the words the tables hold are listed: the case walks every
 * line the tables know against the one spelling's table (`tests/lint/oneSpelling.table.json`) and goes red on one left.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/copy/houseDescBritish.test.js
 */
import { DESC_LATE_SIBLINGS, DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../data/institutionDescVariants.js';
import { institutionalCatalog } from '../../data/institutionalCatalog.js';
import { lineText } from '../facts/drawDeclared.js';
import { thorpePrinted } from './thorpePrinted.js';
import { speakTierNoun } from './stateProse/stateProseKernel.js';
import { twinIdentityOf } from './institutionDescChurchTwins.js';
import { descPlain } from './institutionDescPlain.js';

/**
 * THE LINES IN PLAIN WORDS (NEW WORDS 6, rows 520, 525, 538, 539 and 540): what the table wrote, and what the page prints. Each is
 * found inside the line as it is spoken, so the town's own noun and a culture's own words around it stay.
 * @type {ReadonlyArray<readonly [RegExp, string]>}
 */
const PLAIN_LINES = Object.freeze([
  [/\band the crippled who\b/g, 'and the infirm who'],
  [/\b(told|done) by Deception\b/g, '$1 by guile'],
  [/Must travel to manor\/\w+ mill\. Home grinding often illegal\./g, 'The grain goes to the manor\'s mill or the next village\'s. Grinding at home is often against the law.'],
  [/Performs sacraments, collects tithes\. Often only literate person\./g, 'Performs the sacraments and collects the tithes. Often the only person here who can read.'],
  [/Performs the rites, collects offerings\. Often only literate person\./g, 'Performs the rites and collects the offerings. Often the only person here who can read.'],
  [/Servants made, not born, if magic permits it\./g, 'Servants made, not born.'],
]);

/** An American form (lower case, a whole word) to the British form printed in its place. */
/** @type {Readonly<Record<string, string>>} */
export const DESC_BRITISH_WORDS = Object.freeze({
  defense: 'defence', specialty: 'speciality', specialties: 'specialities',
  traveler: 'traveller', travelers: 'travellers', traveling: 'travelling',
  theater: 'theatre', theaters: 'theatres', center: 'centre', centers: 'centres',
  labor: 'labour', parlor: 'parlour', parlors: 'parlours', armorers: 'armourers', jewelers: 'jewellers',
  fueled: 'fuelled', neighborhood: 'neighbourhood', toward: 'towards',
  organised: 'organized', organises: 'organizes', organisation: 'organization', organisations: 'organizations',
  monopolise: 'monopolize', standardises: 'standardizes', standardised: 'standardized',
  recognise: 'recognize', recognised: 'recognized', specialise: 'specialize', specialised: 'specialized',
  specialisation: 'specialization', specialisations: 'specializations',
  amphitheater: 'amphitheatre', gynecological: 'gynaecological', thorp: 'thorpe', honored: 'honoured', laborers: 'labourers', offenses: 'offences',
  neutralise: 'neutralize', centralised: 'centralized',
});

/** The by-meaning phrases: a floor's storey and a beast's or a hull's draught. The tale's story and a written draft stay. */
/** @type {ReadonlyArray<readonly [RegExp, string]>} */
const BY_MEANING = Object.freeze([
  [/\b(multi|one|two|three|four|five|six)-story\b/gi, '$1-storey'],
  [/\bdraft (horses|animals|oxen|work)\b/gi, 'draught $1'],
  [/\b(shallow|in the) draft\b/gi, '$1 draught'],
]);

const WORD_RE = new RegExp(`\\b(${Object.keys(DESC_BRITISH_WORDS).join('|')})\\b`, 'gi');

/** @param {string} found the word as printed @param {string} british @returns {string} the British form in its case */
const inCase = (found, british) => (found === found.toUpperCase() ? british.toUpperCase()
  : found[0] === found[0].toUpperCase() ? british[0].toUpperCase() + british.slice(1) : british);

/**
 * The line as printed: in plain words where the table of them holds it (`institutionDescPlain.js`), then in the one spelling.
 * Never called on a line the tables do not know.
 * @param {string} line @param {string} [noun] the settlement's size noun the line is spoken in @returns {string}
 */
export function descPrintedBritish(line, noun = '') {
  if (typeof line !== 'string' || !line) return line;
  let out = descPlain(line, noun);
  for (const [re, to] of PLAIN_LINES) out = out.replace(re, to);
  for (const [re, to] of BY_MEANING) out = out.replace(re, (m, ...g) => {
    const british = to.replace(/\$(\d)/g, (_, i) => g[Number(i) - 1]);
    return m[0] === m[0].toUpperCase() ? british[0].toUpperCase() + british.slice(1) : british;
  });
  return thorpePrinted(out).replace(WORD_RE, (m) => inCase(m, DESC_BRITISH_WORDS[m.toLowerCase()]));
}

/** Every line the catalogue's tables hold: the catalogue's own descriptions, the variants' lines and both sibling tables. */
function tableLines() {
  /** @type {string[]} */ const lines = [];
  for (const tier of Object.values(institutionalCatalog || {})) for (const cat of Object.values(tier || {})) for (const row of Object.values(cat || {})) {
    const d = row && typeof row === 'object' ? /** @type {{ desc?: unknown }} */ (row).desc : null;
    if (typeof d === 'string') lines.push(d);
  }
  for (const table of [INSTITUTION_DESC_VARIANTS, DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS]) for (const set of Object.values(table)) for (const l of Array.isArray(set) ? set : []) lines.push(lineText(l));
  return lines.filter((l) => typeof l === 'string');
}

/** @type {Map<string, Set<string>>} tier noun → every table line, spoken in that noun */
const KNOWN = new Map();

/**
 * Whether a stored description is a line the catalogue's tables know (spoken in the town's tier noun), or a line of the
 * church twins' pools. A custom house's words and a DM's are not. @param {string} own @param {string} noun @returns {boolean}
 */
export function isKnownDescLine(own, noun) {
  if (typeof own !== 'string' || !own.trim()) return false;
  let known = KNOWN.get(noun);
  if (!known) { known = new Set(tableLines().map((l) => speakTierNoun(l, noun).trim())); KNOWN.set(noun, known); }
  return known.has(own.trim()) || twinIdentityOf(own) !== null;
}

/** @returns {ReadonlyArray<string>} every line the tables hold (for the case's walk) */
export const descTableLines = () => Object.freeze(tableLines());
