// @vitest-environment node
/**
 * CL-2 (the chair's ruling of 2026-12-05 on the owner's word, M1-CULTURE-LEAKS.md S2): THE CHAIN-NEED LABEL FOLLOWS THE
 * TOWN'S CULTURE. "Cathedral repairs here depend on stone brought in." printed on the Economics tab (the owner's page and the
 * players' page alike, `EconomicsTab.jsx` over `chainNeedShown.js :: chainNeedLine`) in Mesoamerican, Arabic, East Asian,
 * South Asian and steppe towns (28 of 250 such towns of M1's 550 births). The label is the stored chain dependency's
 * service (`economicData.js :: CATHEDRAL_REPAIRS`); it is read at print: in a town of one of the five cultures outside the six
 * European ones it prints "temple repairs" (the house-name seam's own word for that house, "Great temple"); the six European
 * cultures, and a record that names no culture, print it as stored. Nothing stored moves.
 */
import { describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { chainNeedLine, chainServiceShown } from '../../../src/domain/display/chainNeedShown.js';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../../src/domain/worldPulse/latentPantheon.js';

/** A town born as the product births it (the create action's config, the locked-roster carry, the latent pantheon, the public prose). */
async function born(culture, seed) {
  const pre = { ...DEFAULT_CONFIG, culture };
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: pre, configExplicitFields: {} };
  const config = birthConfig({ _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true, ...pre });
  let b = generateSettlementPipeline(config, null, { seed, ...(await loadSettlementContentRuntimeOptions(st)) });
  b = carryLockedRosterThroughGenerate(null, b, null).settlement;
  try { b = activateLatentPantheon(b); } catch { /* as the reader */ }
  return withPublicProse(b, composePublicProse(b));
}
/** @param {any} town */
const needLines = (town) => (town.economicState?.activeChains || []).map((/** @type {any} */ c) => chainNeedLine(c, town)).filter(Boolean);

describe('CL-2: the chain-need label follows the town\'s culture', () => {
  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to the line the tip prints: the Norse-inspired left the church's list
  // (signed, N-41 point 6 (b)) and prints the temple, as the five do.
  it('the label is read at print: the five cultures outside Europe, and the European ones that left the church\'s words, print the temple; the rest, and no culture, as stored', () => {
    for (const culture of ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'norse', 'latin']) { // 'latin' PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
      expect(chainServiceShown('cathedral repairs', { config: { culture } }), culture).toBe('temple repairs');
    }
    for (const culture of ['germanic', 'celtic', 'slavic', 'greek']) {
      expect(chainServiceShown('cathedral repairs', { config: { culture } }), culture).toBe('cathedral repairs');
    }
    expect(chainServiceShown('cathedral repairs', {}), 'a record that names no culture').toBe('cathedral repairs');
    expect(chainServiceShown('cathedral repairs', { culturalIdentity: { key: 'steppe' } }), 'a config-stripped save').toBe('temple repairs');
    // negative beside it: another service is not touched
    expect(chainServiceShown('stonework', { config: { culture: 'arabic' } })).toBe('stonework');
  });

  it('real births (M1\'s seeds): a Mesoamerican and an Arabic metropolis print "Temple repairs"; a Germanic one "Cathedral repairs"', async () => {
    await loadGenerationLawPayloads();
    // the births first (async), then EVERY town judged and the failures collected (seedLoopTotality: the true count)
    /** @type {Array<[string, any]>} */ const towns = [];
    for (const [culture, seed] of [['mesoamerican', 'm1-mesoamerican-0'], ['arabic', 'm1-arabic-9']]) towns.push([seed, await born(culture, seed)]);
    const failures = collectSeedFailures(towns, ([seed, town]) => {
      const lines = needLines(town);
      expect(lines.some((l) => /^Temple repairs here depend on stone/.test(l)), `${seed}: ${lines.join(' | ')}`).toBe(true);
      expect(lines.some((l) => /cathedral/i.test(l)), seed).toBe(false);
    });
    expectNoSeedFailures(failures, 'each non-European town prints "Temple repairs" and no cathedral');
    const eu = needLines(await born('germanic', 'm1-germanic-3'));
    expect(eu.some((l) => /^Cathedral repairs here depend on stone/.test(l)), eu.join(' | ')).toBe(true);
  }, 120000);
});
