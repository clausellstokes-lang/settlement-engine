/**
 * history/tensionHasCause.js: A TROUBLE OF TODAY STANDS ONLY WHERE SOMETHING BRINGS IT. For eight kinds of trouble the causes are
 * known (`data/tensionCauses.js`, read by `domain/display/tensionCauseHolds.js`): one of them must hold in the place as it is born.
 * A kind without a table is not asked, nor is a crisis of legitimacy, which the ruler's own standing settles later. Pure: no draw.
 */
import { TENSION_CAUSES } from '../../data/tensionCauses.js';
import { TENSION_CAUSE_HOLDS } from '../../domain/display/tensionCauseHolds.js';
import { factsOf } from '../../domain/facts/factsOf.js';

/**
 * The question asked of one place, its facts read once.
 * @param {{ tier: any, institutions: any, config: any, economicState: any, factions: any, publicLegitimacy: any, timeline: any }} place
 * @returns {(kind: string) => boolean}
 */
export function tensionCausesOf({ tier, institutions, config, economicState, factions, publicLegitimacy, timeline }) {
  const record = {
    tier, institutions, config, economicState, powerStructure: { factions, publicLegitimacy },
    stress: (config?.stressTypes || []).map((/** @type {string} */ type) => ({ type })), history: { historicalEvents: timeline },
  };
  const facts = factsOf(record);
  return (kind) => {
    if (kind === 'legitimacy_crisis' || !Object.hasOwn(TENSION_CAUSES, kind)) return true;
    return TENSION_CAUSES[kind].causes.some((cause) => TENSION_CAUSE_HOLDS[cause.holds](record, facts));
  };
}
