/**
 * domain/display/offerStepsServed.js: THE PRICES OF THE ENTRIES NO ROW STORES, AS A READER IS SERVED THEM. `economicState.offerSteps` names
 * the institution of each entry (`priceWords.js`), so a reader's record holds a step only where it serves the institution's services.
 *
 * A step stands only beside a service of the same institution that the record serves, and a criminal one only beside a criminal one: the rule
 * by which a reader's page derives the entry itself (`townOffers.js :: mayBear`). `economicState.priceSteps` names goods alone and is served
 * as it stands. Apart from the page's own reader, so that a projection loads no more than this table.
 *
 * Pure: the record handed in isn't changed; the same object comes back where nothing leaves.
 * @enforced-by tests/domain/display/offerStepsServed.test.js
 */
import { DERIVED_OFFERS } from '../../data/townOffers.js';

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** The entries `townOffers.js` derives that a page prints among the criminal services. */
const CRIMINAL_OFFERS = new Set(DERIVED_OFFERS.filter((d) => d.category === 'criminal').map((d) => d.name));

/** @template T @param {T} record a reader's record @returns {T} */
export function withOfferStepsAsServed(record) {
  const economy = isRec(record) ? record.economicState : null;
  if (!isRec(record) || !isRec(economy) || !Object.hasOwn(economy, 'offerSteps')) return record;
  const services = isRec(record.availableServices) ? record.availableServices : {};
  const housesOf = (/** @type {unknown[]} */ lists) => new Set(lists.flat().filter(isRec).map((r) => r.institution).filter((h) => typeof h === 'string' && h));
  const [all, criminal] = [housesOf(Object.values(services)), housesOf([services.criminal])];
  const steps = Array.isArray(economy.offerSteps) ? economy.offerSteps : [];
  const kept = steps.filter((o) => isRec(o) && (CRIMINAL_OFFERS.has(String(o.name)) ? criminal : all).has(o.institution));
  if (kept.length === steps.length && Array.isArray(economy.offerSteps)) return record;
  return { ...record, economicState: { ...economy, offerSteps: kept } };
}
