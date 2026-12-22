/**
 * finalRecordCensusPlanted.test.js — the S-A census's person's-hook claim, on a PLANTED town (the chair's ruling to HOOKS 3,
 * 2026-12-21, on finalRecordCensus's NOT VACUOUS arm: the census stays as it is; this file adds a witness beside it).
 *
 * WHY A PLANT. Since the hook stores grew, no town of the census's fixed sample stores a person's hook the final record
 * refuses, so the census's fourth anchor finds nothing. The plant is the shape a stale stored line takes: one person of a
 * sample town (V:dp-town-107) given, as their stored hook, a line of a loyalty store whose declaration the town's final
 * record refuses (the dead settler of every quarrel, `needs: ['crisis: succession']`, on a town with no succession crisis).
 * A line no store holds is not refused by any door (it prints as written: `storedHookShown.js`), so the planted line is a
 * store's own.
 *
 * THE CLAIM, as the census's: over the STORED lines the replay finds the planted person's hook refused; over the lines the
 * owner's page prints (the gated collector) it finds none. NOT VACUOUS: the same town without the plant stores the person's
 * own hook, which the record admits and the page prints as stored.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { NPC_FACTION_LOYALTY } from '../../../src/data/npcData.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { collectPlotHooksShown } from '../../../src/domain/dossier/storedHookShown.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { lineText } from '../../../src/domain/facts/drawDeclared.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';

const PLANT = 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.';
const LOYALTY = Object.values(NPC_FACTION_LOYALTY).filter(Array.isArray).flat();

/** The census's hook replay (finalRecordCensus.test.js :: findings, its hook half): a loyalty line the final record refuses. */
const refusedHooks = (/** @type {any} */ town, /** @type {string[]} */ hooks) => {
  const f = factsOf(town);
  return hooks.filter((text) => {
    const line = LOYALTY.find((l) => lineText(l) === text);
    return line && !declarationAdmits(declarationOf(line), /** @type {any} */ (f)).admitted;
  });
};

describe('S-A census, a planted stored person\'s hook: the final record refuses it and the owner\'s page does not print it', () => {
  /** @type {any} */ let town;
  /** @type {any} */ let planted;
  /** @type {number} */ let k;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const row = /** @type {any} */ (TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-town-107'));
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(born, composePublicProse(born));
    k = town.npcs.findIndex((/** @type {any} */ n) => (n.plotHooks || []).length === 1);
    planted = structuredClone(town);
    planted.npcs[k].plotHooks = [PLANT];
  }, 240000);

  it('the plant is a store\'s line, and the town\'s final record refuses it', () => {
    expect(LOYALTY.some((l) => lineText(l) === PLANT)).toBe(true);
    expect(refusedHooks(planted, [PLANT])).toEqual([PLANT]);
  });

  it('NOT VACUOUS: without the plant, the person\'s own stored hook is admitted and prints as stored', () => {
    const own = town.npcs[k].plotHooks[0];
    expect(own).not.toBe(PLANT);
    expect(refusedHooks(town, [own])).toEqual([]);
    expect(collectPlotHooksShown(town).map((h) => h.text)).toContain(own);
  });

  it('over the STORED lines the replay finds the planted person\'s hook refused', () => {
    expect(refusedHooks(planted, collectPlotHooks(planted).map((h) => h.text))).toContain(PLANT);
  });

  it('THE TARGET: over the lines the owner\'s page prints, the replay finds none, and the planted line is not printed', () => {
    const printed = collectPlotHooksShown(planted).map((h) => h.text);
    expect(printed.length).toBeGreaterThan(0);
    expect(printed).not.toContain(PLANT); // anchored: the same lines are found to hold the town's other hooks on the line above
    expect(refusedHooks(planted, printed)).toEqual([]);
  });
});
