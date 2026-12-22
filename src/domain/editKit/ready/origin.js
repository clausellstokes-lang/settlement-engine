/**
 * domain/editKit/ready/origin.js: SETTLEMENT ORIGIN, LINE BY LINE (QUILLS 2, pool 2). Its own writer
 * (narrativeGenerator.js :: generateSettlementReason) chooses by the seed it is handed, so it is handed others.
 */
import { generateSettlementReason } from '../../../generators/narrativeGenerator.js';
import { getInstFlags } from '../../../generators/priorityHelpers.js';
import { hasInstitution } from '../../facts/institutions.js';
import { asWords, saidOver, seedOf } from './six.js';

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, field }) {
  const config = settlement.config || {};
  const line = field.length > 1 ? Number(field[1]) : 0;
  const roster = { hasDocks: Boolean(/** @type {any} */ (getInstFlags(config, settlement.institutions || []).inst).hasPort), hasTravellerHouse: hasInstitution({ institutions: settlement.institutions || [] }, 'tavern') };
  const isolationSupport = config._isolationSupport ?? settlement.isolationSupport;
  return asWords(field, saidOver(`${seedOf(settlement)}::ready::${address}`, 60, (key) => generateSettlementReason(
    settlement.tier, config.tradeRouteAccess, /** @type {any} */ (null), { ...config, _isolationSupport: isolationSupport, _seed: key },
    settlement.economicViability?.metrics?.foodBalance || null, roster,
  )[line]));
}
