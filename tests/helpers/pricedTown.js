/**
 * tests/helpers/pricedTown.js: a forged settlement with prices laid on it, in the shape at the head of `src/domain/display/priceWords.js`.
 *
 *   pricedTown(town, {
 *     wares:    { bread: 'double', ale: 'quarter_less' },
 *     services: [{ name: 'Fresh bread', institution: 'Bakery', step: 'double' }],   no institution: every row of the name
 *     offers:   [{ name: 'Spell scrolls', institution: 'Scroll scribe', step: 'half' }],
 *     whys:     { bread: 'short:grain' },   the reason of a ware
 *   })
 *
 * Every step but the usual one has a reason beside it, as the core stores it: the `why` a case hands in, else 'short' for a dearer price and 'much' for a cheaper.
 *
 * A copy: the town given stays as it was. A row nobody pays for stores 'none' by the settled table, unless `services` names it.
 * It works no price out: what isn't given is at its usual price.
 */
import { housePaysFor, nobodyPaysFor } from '../../src/data/serviceKinds.js';
import { NO_PRICE, isPriceStep, priceRankOf } from '../../src/domain/display/priceWords.js';
import { PRICE_WARE_WORDS } from '../../src/domain/facts/factVocabulary.js';
import { FORTUNE_LAW_CONFIG_KEY } from '../../src/domain/fortune/fortuneLaw.js';

/** @typedef {{ name: string, institution?: string, step: string, why?: string }} PricedEntry */

/** @param {boolean} ok @param {string} told */
const must = (ok, told) => { if (!ok) throw new Error(`pricedTown: ${told}`); };
const priced = (/** @type {string} */ step) => isPriceStep(step) || step === NO_PRICE;
/** The reason of a laid price that names none. */
const usualWhy = (/** @type {any} */ step) => (priceRankOf(step) > priceRankOf('usual') ? 'short' : 'much');

/**
 * @param {any} town @param {{ wares?: Record<string, string>, services?: PricedEntry[], offers?: PricedEntry[], whys?: Record<string, string> }} [given]
 * @returns {any}
 */
export function pricedTown(town, { wares = {}, services = [], offers = [], whys = {} } = {}) {
  const s = JSON.parse(JSON.stringify(town));
  for (const [ware, step] of Object.entries(wares)) must(PRICE_WARE_WORDS.includes(ware) && isPriceStep(step), `no ware or no step: ${ware}, ${step}`);
  for (const { name, step } of [...services, ...offers]) must(priced(step), `no step: ${name}, ${step}`);

  s.config ??= {};
  for (const bag of [s.config, s._config]) if (bag) bag[FORTUNE_LAW_CONFIG_KEY] = 3;
  s.economicState = {
    ...s.economicState,
    priceSteps: PRICE_WARE_WORDS.filter((ware) => wares[ware] && wares[ware] !== 'usual').map((ware) => ({ ware, step: wares[ware], why: whys[ware] ?? usualWhy(wares[ware]) })),
    offerSteps: offers.filter(({ step }) => step !== 'usual').map(({ name, institution, step, why }) => ({ name, institution, step, ...(step === NO_PRICE ? {} : { why: why ?? usualWhy(step) }) })),
  };
  const unused = new Set(services);
  for (const rows of Object.values(s.availableServices || {})) {
    for (const row of Array.isArray(rows) ? rows : []) {
      const own = services.find((x) => x.name === row.name && (!x.institution || x.institution === row.institution));
      if (own) unused.delete(own);
      const step = own ? own.step : nobodyPaysFor(row.name, row.institution) || housePaysFor(row.name, row.institution) ? NO_PRICE : 'usual';
      delete row.price;
      delete row.why;
      if (step !== 'usual') row.price = step;
      if (step !== 'usual' && step !== NO_PRICE) row.why = own?.why ?? usualWhy(step);
    }
  }
  must(unused.size === 0, `the town has no service ${[...unused].map((x) => `${x.name} (${x.institution || 'any'})`).join(', ')}`);
  return s;
}
