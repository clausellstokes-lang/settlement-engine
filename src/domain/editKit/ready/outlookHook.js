/**
 * domain/editKit/ready/outlookHook.js: A HOOK OF THE ECONOMICS PAGE'S OUTLOOK (QUILLS 2): the ready hooks of its category
 * (data/readyLines/outlookHooks.js), those that hold true here. A hook of no category of the forge's has none. The forge files its mild
 * line ("grows less food than it eats, and a merchant has offered ...") under "Survival Crisis" where the place is fed after all
 * (foodBalance.js :: moderateGapGrade knows the two middle bands alone): there nobody starves, and the lines of a place that buys in
 * part of its food are the true ones.
 */
import { OUTLOOK_HOOK_LINES } from '../../../data/readyLines/outlookHooks.js';
import { atomHolds } from '../../facts/factVocabulary.js';
import { factsOf } from '../../facts/factsOf.js';
import { itemAt } from './past.js';
import { asWords, linesHere } from './handful.js';

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, id, field }) {
  const row = itemAt(settlement.economicViability?.plotHooks, id, (/** @type {{ hook?: unknown, category?: unknown }} */ h) => h?.hook);
  const filed = String(row?.category ?? '');
  const facts = /** @type {import('../../facts/factVocabulary.js').FactsLike} */ (/** @type {unknown} */ (factsOf(settlement)));
  const category = filed === 'Survival Crisis' && atomHolds('food: <= deficit', facts) === false ? 'Import-Dependent' : filed;
  if (field[0] !== 'hook' || !Object.hasOwn(OUTLOOK_HOOK_LINES, category)) return [];
  return asWords(field, linesHere(settlement, OUTLOOK_HOOK_LINES[/** @type {keyof typeof OUTLOOK_HOOK_LINES} */ (category)], `outlookHooks:${category}`));
}
