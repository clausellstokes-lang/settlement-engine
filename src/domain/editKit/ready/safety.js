/**
 * domain/editKit/ready/safety.js: PUBLIC ORDER, THE GUARD ASSESSMENT AND A HOOK OF DEFENCE (QUILLS 2, pools 1 and 5). The safety
 * profile's own writer (safetyProfile.js :: generateSafetyProfile) is asked again, and its words settled against the record as the
 * forge settles them. Where it no longer says the same of the place's safety, the record has moved on and nothing is offered.
 */
import { generateSafetyProfile, settleCrimeLinesToSignal } from '../../../generators/safetyProfile.js';
import { withGuardPaidFromDefence } from '../../../generators/economy/guardPaidFromDefence.js';
import { itemAt } from './past.js';
import { asWords, saidOver, seedOf } from './six.js';

/** @param {import('./index.js').Asked} asked */
export function ready({ settlement, address, id, field }) {
  const stands = settlement.economicState?.safetyProfile;
  if (!stands) return [];
  const hooks = Array.isArray(stands.plotHooks) ? stands.plotHooks : [];
  const place = id ? hooks.indexOf(itemAt(hooks, id, (/** @type {any} */ line) => line)) : -1;
  if (id && place < 0) return [];
  const lists = { seats: settlement.powerStructure?.factions, estate: settlement.institutions, tensions: settlement.history?.currentTensions, services: settlement.availableServices };
  return asWords(field, saidOver(`${seedOf(settlement)}::ready::${address}`, id ? 24 : 40, () => {
    const fresh = /** @type {any} */ (generateSafetyProfile(settlement.config || {}, settlement.tier, settlement.institutions || []));
    if (fresh.safetyLabel !== stands.safetyLabel) return null;
    if (id) return fresh.plotHooks.length === hooks.length ? fresh.plotHooks[place] : null;
    const { safetyProfile } = settleCrimeLinesToSignal(withGuardPaidFromDefence({ ...settlement, economicState: { ...settlement.economicState, safetyProfile: fresh } }), lists);
    return address === 'part:defense.guard' ? safetyProfile.guardEffectivenessDesc : safetyProfile.safetyDesc;
  }));
}
