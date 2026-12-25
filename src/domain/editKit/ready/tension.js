/**
 * domain/editKit/ready/tension.js: A TENSION'S READY TEXTS (QUILLS 2, pools 1 and 3), its kind kept.
 *   description  the kind's own sentence and its spares; where the timeline makes the kind's memory words the true ones
 *                (tensionByMemory), those alone; a legitimacy tension's spares only where the seat is not approved (they have no twin)
 *   plotHooks    the kind's pool (troubleHookPool), or its template's list, each line where its needs hold on the final record;
 *                where the timeline's memory gives the kind hooks of its own (no fire on the timeline: no arsonist), those in the list's stead
 * After each of them the house's own lines of the kind (data/readyLines/tensions.js), true whatever the timeline remembers.
 */
import { HISTORICAL_EVENTS_DATA, historyDescVariantsOf, legitimacyHeldTensions, placedTensionTokens, ruleIsAccepted, tensionDescription } from '../../../data/historyData.js';
import { sizedHistoryText } from '../../../generators/historyGenerator.js';
import { buildCurrentTensionTokens, renderHistoryTemplate } from '../../../generators/historyTemplate.js';
import { tensionByMemory } from '../../../generators/history/tensionByMemory.js';
import { troubleHookPool } from '../../../generators/history/troubleHooksOf.js';
import { filterDeclared, lineText } from '../../facts/drawDeclared.js';
import { tensionDescriptionShown } from '../../display/tensionDescriptionShown.js';
import { cardAt, pastOf } from './past.js';
import { asWords, linesHere } from './handful.js';
import { TENSION_HOOK_LINES, TENSION_LINES } from '../../../data/readyLines/tensions.js';

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, houses, address, field }) {
  const tension = cardAt(settlement.history?.currentTensions, 'tension', address);
  const template = tension && HISTORICAL_EVENTS_DATA.find((/** @type {any} */ t) => t.type === tension.type);
  if (!template) return [];
  const { context, config, facts } = pastOf(settlement, houses, 'events');
  const timeline = settlement.history.historicalEvents || [];
  const seated = (/** @type {any} */ t) => /** @type {any} */ (legitimacyHeldTensions([{ type: template.type, ...t }], settlement.powerStructure)[0]);
  const memory = tensionByMemory(template, timeline);
  if (field[0] === 'plotHooks') {
    const pool = troubleHookPool(template.type) ?? memory.plotHooks ?? [];
    return asWords(field, [
      ...filterDeclared(/** @type {any} */ (pool), { facts, poolId: `ready:${template.type}`, surface: 'history', drawKind: 'A' })
        .map((line) => seated({ plotHooks: [String(lineText(line))] }).plotHooks[0]),
      ...linesHere(settlement, TENSION_HOOK_LINES[template.type], `tensionHook:${template.type}`),
    ]);
  }
  if (field[0] !== 'description') return [];
  const remembered = memory.description;
  const canonical = tensionDescription(/** @type {any} */ (template), config);
  const only = remembered !== template.description || Boolean(template.descriptionByDirection)
    || (template.type === 'legitimacy_crisis' && ruleIsAccepted(settlement.powerStructure?.publicLegitimacy));
  const said = remembered !== template.description ? [remembered] : [canonical, ...(only ? [] : historyDescVariantsOf(template.type))];
  const tokens = placedTensionTokens(buildCurrentTensionTokens(context), template.type, timeline);
  // the shortage's stock sentence names the good the record holds short, as the page prints it
  return asWords(field, [
    ...said.map((text) => seated({ description: renderHistoryTemplate(sizedHistoryText(text, facts), tokens) })),
    ...linesHere(settlement, TENSION_LINES[template.type], `tension:${template.type}`).map((description) => ({ description })),
  ].map((t) => String(tensionDescriptionShown(settlement, t))));
}
