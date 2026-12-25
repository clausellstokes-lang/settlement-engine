/**
 * domain/display/descWordsBritish.js: THE PRINT STEP OF A CATALOGUE LINE, WITHOUT THE TABLES (lifted whole out of
 * institutionDescBritish.js, 2026-12-22): plain words, then the one spelling. That file knows which lines are the tables' own and carries them;
 * this one carries none, so the PDF worker, which prints what it is handed, may read it (`servicesLineBritish.js`).
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/copy/houseDescBritish.test.js, tests/lint/finalLinesPrintGate.walker.test.js
 */
import { thorpePrinted } from './thorpePrinted.js';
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
  [/Servants made, not born, if magic permits it\./g, 'Servants that somebody built.'],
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
