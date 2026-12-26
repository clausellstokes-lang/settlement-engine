/**
 * W2-FIX-DATA-12 (2026-11-14): the data lane's rows after the bar's first measure, each reproduced false in census towns
 * (`r2r-<size>-<i>` every dial random; `r2s-<crisis>-<size>-<i>` the crisis forced, Random off) and cured at its table.
 *
 * THIS FILE REDS WHEN a town prints one of those lines again where its record makes it false, or when the town it is true
 * in loses it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';
import { textOf } from '../../src/domain/facts/textOf.js';
import { CULTURE_PROFILES } from '../../src/data/cultureProfiles.js';
import { hasInstitution } from '../../src/domain/facts/institutions.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** A census town, as its births script makes it. */
const bornCensus = (/** @type {string} */ seed) => {
  const forced = /^r2s-(.+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const calm = /^r2r-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const tier = forced ? forced[2] : /** @type {RegExpExecArray} */ (calm)[1];
  const cfg = forced ? { ...DEFAULT_CONFIG, ...dials, settType: tier, selectedStressesRandom: false, selectedStresses: [forced[1]] } : { ...DEFAULT_CONFIG, ...dials, settType: tier };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};

/** The timber-chain keys a town's resource analysis files in a bucket. @param {any} town @param {string} bucket */
const timberIn = (town, bucket) => {
  const e = town.resourceAnalysis?.exploitation || {};
  return [bucket].flatMap((k) => (e[k] || [])
    .filter((/** @type {any} */ c) => (c.processingTags || []).includes('timber'))
    .map((/** @type {any} */ c) => `${k}:${c.chainKey}`));
};
/** The Foundry journal's exploitation line for timber, as it prints (a list since row 1598). @param {any} town */
const journalTimberRow = (town) => {
  const pages = buildJournalPages(buildViewModel({ settlement: town }));
  const md = pages.map((/** @type {any} */ p) => String(p.markdown || '')).join('\n');
  return (md.split('\n').find((l) => /^- \*\*Timber\*\* · /.test(l)) || '');
};

/** @react-pdf text leaves, calling each function component (tests/generators/foodwaysOneLine.test.jsx). @param {any} node @param {string[]} [out] @returns {string[]} */
const pdfText = (node, out = []) => {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { node.forEach((child) => pdfText(child, out)); return out; }
  if (typeof node === 'object') return typeof node.type === 'function' ? pdfText(node.type(node.props), out) : pdfText(node.props?.children, out);
  return out;
};
/** The architecture's detail as the PDF's Buildings row prints it after the built form (row 1565), or null. @param {any} town */
const pdfArchitecture = (town) => {
  const text = pdfText(IdentityDailyLife({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }) }));
  const at = text.indexOf('Buildings:'); // the label of its row, with its colon since 2026-12-26
  const detail = String(town.culturalIdentity?.architecturalDetail || '');
  return at > -1 && text[at + 1].toLowerCase().includes(detail.toLowerCase()) ? detail : null;
};

describe('W2-FIX-DATA-12: the measured rows in the data lane\'s files', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('#116: a commercial sawmill works the timber chain (r2r-town-1, r2s-under_siege-city-8, r2r-metropolis-5); r2r-thorp-7, with no timber house, keeps its timber unexploited', () => {
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): r2s-under_siege-city-3 -> -8,
    // the lowest of the family whose commercial sawmill stands
    expectNoSeedFailures(collectSeedFailures(['r2r-town-1', 'r2s-under_siege-city-8', 'r2r-metropolis-5'], (seed) => {
      const town = bornCensus(seed);
      expect((town.institutions || []).some((/** @type {any} */ i) => i.name === 'Sawmill (commercial)'), `${seed} holds a commercial sawmill`).toBe(true);
      expect(timberIn(town, 'unexploited'), seed).toEqual([]);
      expect(timberIn(town, 'partiallyExploited'), seed).toContain('partiallyExploited:timber');
      expect(journalTimberRow(town), `${seed}: the journal prints its Timber row`).toMatch(/^- \*\*Timber\*\* · /);
      // anchored: the same journal row is shown directly above to be printed (not the empty row of a missing one)
      expect(journalTimberRow(town), seed).not.toMatch(/ · Unexploited · /);
    }), 'a commercial sawmill stands: the timber is not told unworked');
    // RE-KEYED 2026-12-25: r2r-town-12 -> r2r-thorp-7: carpenters stand in that town now, and no village, town or city of the first hundreds leaves its timber alone
    const keep = bornCensus('r2r-thorp-7');
    expect(timberIn(keep, 'unexploited')).toContain('unexploited:timber');
    expect(journalTimberRow(keep)).toMatch(/ · Unexploited · /);
  }, 180_000);

  test('the reader\'s C02/C08 (HIGH): the PDF\'s Architecture row holds the detail to its row\'s declaration (r2r-village-4 no market; r2r-city-18 no palisade, no river; r2s-occupied-thorp-3 and r2r-hamlet-20 no landing; r2r-city-0 no mountain); r2r-village-12 names no slope any more; r2r-village-25, with a market, keeps it', () => {
    // THE FORGE'S FIGURES SET FOR THE OPENING (2026-12-23, RUN 24). r2r-village-12 and r2r-city-0 are of another culture now, whose detail names a
    // slope and a mountain their ground does not have: a FINDING on the site (RUN 24's STATE, F1), so both seeds stay and stay red until the
    // line declares its ground. What they were chosen for, a market and a palisade by the river, is asked beside them of the lowest
    // seeds of the same two families that show it: r2r-village-5 and r2r-city-26.
    // RE-AIMED 2026-12-25: a birth's own detail -> the same line laid on the record, as an older saved settlement holds it, by 42af2fc9e: a birth's
    // line gives way to one that is so there, and the slope's line names no ground now (F1 is cured). The seeds are the lowest of their families whose
    // culture holds such a line. Where a culture has no line that is so (a landing where no water is), a birth still keeps it, and the page leaves it out.
    const LACKS = /** @type {Record<string, [RegExp, string[]]>} */ ({
      'r2r-village-4': [/market/, ['market']], 'r2r-city-18': [/palisade.*river/, ['palisade', 'river']], 'r2r-city-0': [/mountain/, ['terrain: mountain']],
    });
    const BORN_LACKING = /** @type {Record<string, [RegExp, string[]]>} */ ({ 'r2s-occupied-thorp-3': [/landing/, ['navigable']], 'r2r-hamlet-20': [/waterfront/, ['navigable']] });
    expectNoSeedFailures(collectSeedFailures([...Object.keys(LACKS), ...Object.keys(BORN_LACKING)], (seed) => {
      const town = bornCensus(seed);
      if (BORN_LACKING[seed]) {
        expect(String(town.culturalIdentity?.architecturalDetail), `premise: ${seed}'s detail names it`).toMatch(BORN_LACKING[seed][0]);
        for (const atom of BORN_LACKING[seed][1]) expect(atomHolds(atom, factsOf(town)), `premise: ${seed} has no ${atom}`).toBe(false);
      }
      if (LACKS[seed]) {
        expect(String(town.culturalIdentity?.architecturalDetail), `${seed}: a birth says nothing the town lacks`).not.toMatch(LACKS[seed][0]); // anchored: `carries a detail` below holds it
        expect(pdfArchitecture(town), `${seed}: and prints it`).toBe(town.culturalIdentity.architecturalDetail);
        const line = CULTURE_PROFILES[town.culturalIdentity.key].architecturalDetails.map((/** @type {any} */ d) => String(textOf(d))).find((/** @type {string} */ d) => LACKS[seed][0].test(d));
        town.culturalIdentity = { ...town.culturalIdentity, architecturalDetail: line };
        expect(String(town.culturalIdentity?.architecturalDetail), `premise: ${seed}'s detail names it`).toMatch(LACKS[seed][0]);
        for (const atom of LACKS[seed][1]) expect(atomHolds(atom, factsOf(town)), `premise: ${seed} has no ${atom}`).toBe(false);
      }
      expect(String(town.culturalIdentity?.architecturalDetail || ''), `${seed} carries a detail`).not.toBe('');
      expect(pdfArchitecture(town), seed).toBeNull();
    }), 'the detail names what the town lacks: the PDF prints no Architecture row');
    const noSlope = bornCensus('r2r-village-12');
    expect(noSlope.culturalIdentity.architecturalDetail).toBe('conical thatched roofs stand close together');
    expect(pdfArchitecture(noSlope)).toBe('conical thatched roofs stand close together');
    const keep = bornCensus('r2r-village-25');
    expect(pdfArchitecture(keep)).toBe('market arcades run round the principal square');
  }, 180_000);

  test('REVIEW-R2-CODE-A (the chair\'s 10:57, HIGH): the wine shop\'s patron stands drinks only where a tavern stands, at a village\'s size or more (r2r-thorp-27, r2s-recently_betrayed-hamlet-1, r2r-village-5 hold none); r2r-town-2 keeps it', () => {
    const WINE = /A patron is standing drinks for the whole room/;
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): r2r-village-55 -> r2r-village-5,
    // the lowest r2r-village with no house to drink in
    expectNoSeedFailures(collectSeedFailures(['r2r-thorp-27', 'r2s-recently_betrayed-hamlet-1', 'r2r-village-5'], (seed) => {
      const town = bornCensus(seed);
      expect(hasInstitution(town, 'tavern'), `premise: ${seed} holds no tavern`).toBe(false);
      const a = String(town.arrivalScene || '');
      expect(a, `${seed}: the arrival scene names its town`).toContain(town.name);
      // anchored: the same arrival scene is shown directly above to name its town (the scene's own hook)
      expect(a, seed).not.toMatch(WINE);
    }), 'no tavern: no wine shop in the arrival');
    // RE-KEYED BY IDENTITY 2026-11-20 (L2, the chair's word of 15:35; the arrival pools APPENDED, so the draw moved): r2r-town-2 -> r2r-city-28, a census city whose tavern stands and whose
    // people line is the patron's (its KEEP town)
    expect(String(bornCensus('r2r-city-28').arrivalScene || '')).toMatch(WINE);
  }, 180_000);

  test('item 3 and the reader\'s A04: the smiths\' dominant pool claims no living by the forges (r2s-infiltrated-metropolis-3, r2r-town-47) and speaks only where a smith stands (r2r-town-92, r2r-city-8: a Smelter alone)', () => {
    const LIVES = /lives by its forges/;
    // RE-AIMED 2026-12-25: "You hear hammering ..." -> "Hammering from the forges carries ...", "... you can hear a smithy at work" -> "A smithy can be heard at work ...", by 6b022ba5f and 9419e8243
    const POOL = /[Hh]ammering|Forge smoke|the anvils ring|new ironwork|smithy can be heard at work|smithies of|outside the workshops are mostly empty/;
    // RE-KEYED BY IDENTITY 2026-11-20 (L2, the chair's word of 15:35; the arrival pools APPENDED, so the draw moved): r2s-infiltrated-metropolis-3 -> r2r-metropolis-20 and r2r-town-47 ->
    // r2r-town-72 (the same tiers; a smith stands, the forge line is drawn), so the forge line's sound is read and its living is not
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): r2r-town-72 -> r2r-town-3, the lowest
    // r2r-town whose arrival draws the forge line
    expectNoSeedFailures(collectSeedFailures(['r2r-metropolis-20', 'r2r-town-3'], (seed) => {
      const town = bornCensus(seed);
      expect((town.institutions || []).some((/** @type {any} */ i) => /smith|forge|metalwork/i.test(i.name)), `premise: ${seed} holds a smith`).toBe(true);
      const a = String(town.arrivalScene || '');
      expect(a, seed).toMatch(/Hammering from the forges carries all over|A smithy can be heard at work down most of the lanes of/);
      // anchored: the same arrival scene is shown directly above to print the forge line's sound
      expect(a, seed).not.toMatch(LIVES);
    }), 'the forge line names the sound, not the living');
    // RE-KEYED 2026-12-25: r2r-town-26 -> r2r-town-92, r2s-mass_migration-town-0 -> r2r-city-8: the lowest town and city with a Smelter and no smith (smiths stand in the two before)
    expectNoSeedFailures(collectSeedFailures(['r2r-town-92', 'r2r-city-8'], (seed) => {
      const town = bornCensus(seed);
      const a = String(town.arrivalScene || '');
      expect((town.institutions || []).map((/** @type {any} */ i) => i.name).filter((/** @type {string} */ n) => /smelter|smith|forge|metalwork/i.test(n)), `premise: ${seed} holds a Smelter alone`).toEqual(['Smelter']);
      expect(a, `${seed}: the arrival scene names its town`).toContain(town.name);
      // anchored: the same arrival scene is shown directly above to name its town (the scene's own hook)
      expect(a, seed).not.toMatch(POOL);
    }), 'no smith: no forge in the arrival');
  }, 180_000);

  test('item 5, the reader\'s A06: the arms racks wait for no carts under a siege, as their twins do (r2s-under_siege-city-3); r2r-town-48 keeps them', () => {
    const RACKS = /Spearheads and helms stand in racks/;
    const siege = bornCensus('r2s-under_siege-city-3');
    const siegeScene = String(siege.arrivalScene || '');
    expect(siegeScene, 'r2s-under_siege-city-3: the arrival scene names its town').toContain(siege.name);
    // anchored: the same arrival scene is shown directly above to name its town (the scene's own hook)
    expect(siegeScene).not.toMatch(RACKS);
    expect(String(bornCensus('r2r-town-48').arrivalScene || '')).toMatch(RACKS);
  }, 180_000);
});
