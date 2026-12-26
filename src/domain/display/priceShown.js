/**
 * domain/display/priceShown.js: WHAT AN ENTRY OF SERVICES COSTS, AS A PAGE STATES IT. The one reader of the page, the PDF, the Foundry
 * journal and "What changes"; the words are `priceWords.js`'s, and those of the reason after a price are `priceReasons.js`'s.
 *
 * A price that is not the usual one has one reason after it, in the same line; the usual one has none, whatever the record stores.
 * An entry says a thing once: where its own mark says that it lacks the ware the reason names, the mark goes and its words stand
 * with the price ("Price: double. Short of iron and charcoal.").
 *
 * An entry has a price only in a settlement whose law keeps an account of goods. It has none where nobody pays or the institution pays,
 * where the page marks it "Stopped", and where its institution is an abandoned venture, which sells nothing.
 *
 * Pure: it reads the record it is handed and writes nothing.
 * @enforced-by tests/domain/display/priceShown.test.js
 */
import { VENTURE_MARKS } from '../facts/supplyStory.js';
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
import { rowVentureMark, serviceStopped, stoppingCrisesOf, supplyOfRow } from './crisisStoppedRow.js';
import { priceReasonInPrint, priceReasonLine, reasonOnPage, wareCalledShort } from './priceReasons.js';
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

/** What the prints say once, under the title of Services: there a price stands only where it is not the usual one. */
export const USUAL_UNLESS_GIVEN = 'A price is given only where it is not the usual one.';

/**
 * What an entry says of its price.
 * @typedef {object} PriceSaid
 * @property {PriceStep} step
 * @property {string} line the line an entry ends with: "Price: usual", "Price: double. Short of iron."
 * @property {string | null} words what the prints put in brackets after the name: "double, short of iron"; null at the usual price
 * @property {boolean} saysLack the reason says what the entry's mark says of its supplies, so the mark is not printed beside it
 */

/**
 * The reader of what one settlement's entries say of their prices; null where the settlement states none.
 * @param {unknown} settlement @returns {((row: unknown) => PriceSaid | null) | null} null for an entry without a price
 */
export function pricesSaidOf(settlement) {
  if (!isRec(settlement) || !hasGoodsAccount(settlement)) return null;
  const drawn = drawnForReader(settlement, 'reader:prices'); if (drawn !== undefined) return readersPricesOf(drawn);
  const derived = new Map(offerStepsOf(settlement).map((o) => [entryKey(o.name, o.institution), o]));
  const crises = stoppingCrisesOf(settlement);
  return (row) => {
    if (!isRec(row)) return said(priceStepOf(undefined), undefined, null);
    if (serviceStopped(settlement, row, crises)) return null;
    if (rowVentureMark(settlement, 'service', row) === VENTURE_MARKS.abandoned) return null;
    const lack = supplyOfRow(settlement, 'service', row, crises);
    if (lack?.state === 'stopped') return null;
    // a page may hand the entry in the words of the settlement's culture; the steps are kept by the stored name
    const own = row.derived === true ? derived.get(entryKey(row.storedName ?? row.name, row.institution)) : row;
    return said(priceStepOf(row.derived === true ? own?.step : row.price), reasonOnPage(own?.why, settlement, { name: row.storedName ?? row.name, institution: row.institution }), lack);
  };
}

/** @param {PriceStep | null} step @param {unknown} why @param {import('./supplyLack.js').Supply | null} lack @returns {PriceSaid | null} */
function said(step, why, lack) {
  if (!step) return null;
  const word = PRICE_WORDS[step];
  if (step === 'usual') return { step, line: `Price: ${word}`, words: null, saysLack: false };
  const ware = lack?.state === 'short' ? wareCalledShort(why) : null;
  const saysLack = !!ware && !!lack && lack.nouns.includes(ware);
  const line = saysLack ? lack.mark : priceReasonLine(why);
  const print = saysLack ? lack.words.charAt(0).toLowerCase() + lack.words.slice(1) : priceReasonInPrint(why);
  return { step, line: line ? `Price: ${word}. ${line}` : `Price: ${word}`, words: print ? `${word}, ${print}` : word, saysLack };
}

/**
 * The reader of one settlement's prices; null where the settlement states none.
 * @param {unknown} settlement @returns {PriceOf | null}
 */
export function pricesShownOf(settlement) {
  const saidOf = pricesSaidOf(settlement);
  return saidOf && ((row) => saidOf(row)?.step ?? null);
}
import { drawnForReader } from './readersCopyMark.js'; // a reader's copy says what was drawn for it; at the end of the file, so no cited line moves
/** What a reader is told of a price: its word, and no reason. @param {any} drawn @returns {(row: any) => PriceSaid | null} */
function readersPricesOf(drawn) {
  const steps = new Map((Array.isArray(drawn) ? drawn : []).filter(isRec).map((row) => [entryKey(row.name, row.institution), row.step]));
  return (row) => { const step = isRec(row) ? steps.get(entryKey(row.storedName ?? row.name, row.institution)) : null; return typeof step === 'string' ? said(priceStepOf(step), undefined, null) : null; };
}
