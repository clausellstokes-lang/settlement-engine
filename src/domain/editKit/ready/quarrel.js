/**
 * domain/editKit/ready/quarrel.js: A QUARREL'S READY TEXTS (QUILLS 2, pools 1 and 4), its two powers kept.
 *   issue, stakes  every other issue open to the pair (power/conflicts.js :: issuesOpenTo) that the final record admits; a pick
 *                  lays the issue, its stakes and one of its own hooks together, for the three are one row
 *   plotHooks      the other hooks of the issue that stands
 */
import { buildConflictPlotHooks, issuesOpenTo, issueTemplatesOf, quarrelFlagsOf, quarrelPowersOf } from '../../../generators/power/conflicts.js';
import { getStressFlags } from '../../../generators/helpers.js';
import { createGenerationWorldLaw } from '../../../generators/generationContext.js';
import { factsOf } from '../../facts/factsOf.js';
import { drawDeclared } from '../../facts/drawDeclared.js';
import { guardPayOf } from '../../facts/guardPay.js';
import { cardAt, inPlaces } from './past.js';
import { asWords, onReadyStream, saidOver, seedOf } from './six.js';

/** @param {import('./index.js').Asked} asked @returns {import('./six.js').Ready[]} */
export function ready({ settlement, houses, address, field }) {
  const quarrel = cardAt(settlement.conflicts, 'conflict', address) ?? cardAt(settlement.powerStructure?.conflicts, 'conflict', address);
  if (!quarrel || !Array.isArray(quarrel.parties)) return [];
  const config = settlement.config || {};
  const seat = settlement.powerStructure?.seat ?? null;
  const powers = quarrelPowersOf(settlement.powerStructure?.factions, seat);
  const [a, b] = quarrel.parties.map((/** @type {unknown} */ name) => powers.find((p) => p.name === name));
  if (!a || !b) return [];
  const facts = factsOf(settlement);
  const stressFlags = getStressFlags(config, houses);
  const issueTemplates = issueTemplatesOf(config.stressTypes || (config.stressType ? [config.stressType] : []));
  const key = `${seedOf(settlement)}::ready::${address}`;
  const instFlags = quarrelFlagsOf(config, houses, seat);
  const pay = guardPayOf({ institutions: houses, defenseProfile: settlement.defenseProfile });
  const hooksOf = (/** @type {any} */ issue) => buildConflictPlotHooks(a, b, issue, /** @type {any} */ (instFlags), stressFlags, /** @type {any} */ (facts), /** @type {any} */ (pay));
  if (field[0] === 'plotHooks') {
    const issue = issueTemplates.find((t) => t.issue === quarrel.issue);
    return issue ? asWords(field, saidOver(key, 40, () => hooksOf(issue))) : [];
  }
  if (field[0] !== 'issue' && field[0] !== 'stakes') return [];
  const worldLaw = createGenerationWorldLaw(config, { tradeRoute: config.tradeRouteAccess, terrainType: config.terrainType });
  const held = new Set([...(settlement.conflicts || []), ...(settlement.powerStructure?.conflicts || [])].map((c) => c.issue));
  return issuesOpenTo(a, b, { issueTemplates, stressFlags, worldLaw }).offered
    .filter((row) => !held.has(row.issue) && drawDeclared([row], { facts, key: `${seedOf(settlement)}::ready::${address}`, poolId: 'conflicts:ISSUES', surface: 'power', draw: () => row, drawKind: 'H' }).line === row)
    .map((row) => ({
      lay: [{ field: ['issue'], words: row.issue }, { field: ['stakes'], words: row.stakes, stands: true },
        ...inPlaces('plotHooks', quarrel.plotHooks, onReadyStream(`${key}::hook`, () => hooksOf(row)))],
      words: `${row.issue}: ${row.stakes}`,
    }));
}
