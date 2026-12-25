/**
 * domain/supply/settlePrices.js: WHAT A SETTLEMENT STORES OF ITS PRICES AND ITS WANTS (the shape: display/priceWords.js). The account is worked once on
 * the finished economy, and laid on the record: a step on every service that isn't at its usual price, the wares that aren't, and the
 * steps of the entries a page derives (`data/townOffers.js`), which have no stored row. A step is stored for every institution here that
 * may give a derived entry, since a shared page derives from what it shows and may name another one than the maker's page does.
 *
 * From the same account comes what each institution lacks, and what the lines of supply lack for it (supplyMarks.js), so that a mark, a price
 * and a list can't disagree.
 *
 * A maker's own service has no row in any table and stores nothing: its price is the usual one. Nor does an entry a crisis stops
 * (`data/crisisServices.js`). Whether a page marks a service as stopped is the page's to ask: there it prints no price.
 *
 * It writes on the record it is handed and draws nothing.
 * @enforced-by tests/generators/pricesStored.test.js
 */
import { DERIVED_OFFERS } from '../../data/townOffers.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { goodsAccountOf, priceStepsOf } from './goodsAccount.js';
import { goodsTownOf } from './goodsTownInputs.js';
import { goesOnWithout, storedPriceOf } from './servicePrices.js';
import { lacksByHouse, settleLineSupply, supplyMarksOf, waresMadeBy } from './supplyMarks.js';

/** @typedef {import('./goodsAccount.js').GoodsAccount} GoodsAccount */
/** @typedef {Record<string, any>} Row */

/**
 * The steps of the entries a page may derive.
 * @param {GoodsAccount} account @param {any} record @param {(house: string) => string[]} lacking
 * @returns {Array<{ name: string, institution: string, step: string, why?: string }>}
 */
function offerStepsOf(account, record, lacking) {
  const here = new Set(liveInstitutions(record).map(({ name }) => name));
  const magic = record.config?.magicExists !== false;
  return DERIVED_OFFERS.filter((offer) => magic || !offer.needsMagic)
    .flatMap(({ name, bearers, fallback = [] }) => [...bearers, ...fallback].filter((b) => here.has(b)).map((institution) => ({ name, institution })))
    .flatMap((row) => {
      const { price: step, ...why } = storedPriceOf(account, row.name, row.institution, lacking(row.institution)) || {};
      return step ? [{ ...row, step, ...why }] : [];
    });
}

/**
 * Whether anything an institution offers goes on without what it has none of: a service on the page, or one a page may derive for it.
 * @param {GoodsAccount} account @param {import('./goodsTownInputs.js').GoodsTown} town
 * @param {{ availableServices?: Record<string, Row[] | null> | null, config?: { magicExists?: boolean } | null }} record @param {(house: string) => string[]} lacking @returns {(house: string) => boolean}
 */
function goesOnHere(account, town, record, lacking) {
  const rows = [...Object.values(record.availableServices || {}).filter(Array.isArray).flat().filter((row) => row && !row.custom && row.source !== 'custom').map(({ name, institution }) => ({ name, houses: [institution] })),
    ...DERIVED_OFFERS.filter((offer) => record.config?.magicExists !== false || !offer.needsMagic).map(({ name, bearers }) => ({ name, houses: bearers }))];
  return (house) => {
    const made = new Set(town.houses.filter(({ name, shown = name }) => shown === house).flatMap(({ id }) => waresMadeBy(id)));
    return rows.some(({ name, houses }) => houses.includes(house) && goesOnWithout(account, String(name ?? ''), house, made, lacking(house)));
  };
}

/**
 * The place as the finished account reads it: with what its food record says is laid by, which the account asks under a siege alone.
 * @param {any} record @param {any} quietFood as `settlePrices` takes them @returns {import('./goodsTownInputs.js').GoodsTown}
 */
export function finishedGoodsTownOf(record, quietFood) {
  const town = goodsTownOf(record, quietFood);
  const months = Number(record.economicState.foodSecurity?.storageMonths);
  if (months > 0) town.food = { ...town.food, stored: months / 12 };
  return town;
}

/**
 * Lay the prices on a record whose economy, services and roster are final.
 * @param {any} record the settlement, or the parts of one in the making in its shape; its economy and its lists of services are written
 * @param {any} quietFood the food security of the same place in calm times
 * @returns {GoodsAccount}
 */
export function settlePrices(record, quietFood) {
  const town = finishedGoodsTownOf(record, quietFood);
  const account = goodsAccountOf(town);
  const lacks = lacksByHouse(account, town);
  const lacking = (/** @type {string} */ house) => (lacks.get(house) || []).flatMap(({ state, ware }) => (state === 'bought' ? [] : [ware]));
  for (const rows of Object.values(record.availableServices || {})) {
    if (!Array.isArray(rows)) continue;
    rows.forEach((row, i) => {
      if (!row || typeof row !== 'object' || row.custom || row.source === 'custom') return;
      const { price: _was, why: _wasWhy, ...rest } = row;
      const house = String(row.institution ?? '');
      const priced = storedPriceOf(account, String(row.name ?? ''), house, lacking(house));
      if (priced || _was !== undefined) rows[i] = { ...rest, ...priced };
    });
  }
  record.economicState.priceSteps = priceStepsOf(account);
  record.economicState.offerSteps = offerStepsOf(account, record, lacking);
  record.economicState.supplyMarks = supplyMarksOf(lacks, record, goesOnHere(account, town, record, lacking));
  settleLineSupply(lacks, record);
  return account;
}
