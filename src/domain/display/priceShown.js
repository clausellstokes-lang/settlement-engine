/**
 * domain/display/priceShown.js: WHAT AN ENTRY OF SERVICES COSTS, AS A PAGE STATES IT. The one reader of the page, the PDF, the Foundry
 * journal and "What changes"; the words are `priceWords.js`'s.
 *
 * An entry has a price only in a settlement whose law keeps an account of goods. It has none where nobody pays or the institution pays,
 * where the page marks it "Stopped", and where its institution is an abandoned venture, which sells nothing.
 *
 * Pure: it reads the record it is handed and writes nothing.
 * @enforced-by tests/domain/display/priceShown.test.js
 */
import { VENTURE_MARKS } from '../facts/supplyStory.js';
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
import { STOPPED_WORD, crisisMarkText, rowStoppedBy, rowVentureMark, stoppingCrisesOf } from './crisisStoppedRow.js';
import { PRICE_WORDS, priceStepOf } from './priceWords.js';

/** @typedef {import('./priceWords.js').PriceStep} PriceStep */
/** @typedef {Record<string, unknown>} Rec */
/** @typedef {(row: unknown) => PriceStep | null} PriceOf the step of a row that `townOffers.js :: servicesShownOf` hands a page */

/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** @param {unknown} name @param {unknown} house */
const entryKey = (name, house) => `${String(name ?? '')}\u0000${String(house ?? '')}`;
/** @param {unknown} record @returns {Rec[]} */
const offerStepsOf = (record) => {
  const steps = isRec(record) && isRec(record.economicState) ? record.economicState.offerSteps : null;
  return Array.isArray(steps) ? steps.filter(isRec) : [];
};

/** The line an entry ends with. */
export const priceLine = (/** @type {PriceStep} */ step) => `Price: ${PRICE_WORDS[step]}`;
/** What the prints say once, under the title of Services: there a price stands only where it is not the usual one. */
export const USUAL_UNLESS_GIVEN = 'Everything costs its usual price unless a price is given.';

/**
 * The reader of one settlement's prices; null where the settlement states none.
 * @param {unknown} settlement @returns {PriceOf | null}
 */
export function pricesShownOf(settlement) {
  if (!isRec(settlement) || !hasGoodsAccount(settlement)) return null;
  const derived = new Map(offerStepsOf(settlement).map((o) => [entryKey(o.name, o.institution), o.step]));
  const crises = stoppingCrisesOf(settlement);
  return (row) => {
    if (!isRec(row)) return priceStepOf(undefined);
    const stop = rowStoppedBy(settlement, 'service', row, crises);
    if (stop && STOPPED_WORD[/** @type {keyof typeof STOPPED_WORD} */ (stop)] === 'stopped' && crisisMarkText(settlement, stop)) return null;
    if (rowVentureMark(settlement, 'service', row) === VENTURE_MARKS.abandoned) return null;
    // a page may hand the entry in the words of the settlement's culture; the steps are kept by the stored name
    return priceStepOf(row.derived === true ? derived.get(entryKey(row.storedName ?? row.name, row.institution)) : row.price);
  };
}

/**
 * The word that follows a name in the prints, where the price is not the usual one; else null.
 * @param {PriceOf | null} priceOf @param {unknown} row @returns {string | null}
 */
export function unusualPriceWord(priceOf, row) {
  const step = priceOf?.(row) ?? null;
  return step && step !== 'usual' ? PRICE_WORDS[step] : null;
}
