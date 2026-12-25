/**
 * foodModelSingleWriter.test.js — [generators-domain-4].
 *
 * There were TWO food models: generateFoodSecurity (economicState.foodSecurity —
 * feeds prosperity + the tick foodStockpile) and deriveFoodBalanceAnalysis (the
 * viability foodBalance — paid Viability tab + PDF). They independently recomputed
 * production/need/deficit with a different terrain-agri source, a different magic
 * model, and — in foodSecurity only — seeded crop-fortune variance, so they could
 * DISAGREE on the deficit sign (one surplus, one deficit) for the same settlement.
 *
 * The fix makes deriveFoodBalanceAnalysis a VIEW of the canonical foodSecurity: its
 * production/need/deficit are the single source of truth. This pins the contradiction
 * killer + attribution consistency + the fallback (no-foodSecurity) legacy path.
 */

import { describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveFoodBalanceAnalysis, grownShareOf, hinterlandShareOf } from '../../src/generators/economy/foodBalance.js';
import { deriveFoodBalance } from '../../src/domain/display/dossierViewModel.js';
import { generateEconomicViability } from '../../src/generators/economicGenerator.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// ONE SPELLING OF THE CORPUS (ARCH car 1): the FIX-G1 block at the foot of this file
// addresses its row by the golden's own key function rather than rebuilding a config, so
// a corpus edit moves the row here instead of silently selecting a different settlement.
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';
import { recordInvariants } from '../../src/domain/edit/recordInvariants.js';
import { foodRowShown } from '../../src/domain/display/foodRowShown.js';

const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });

/**
 * The witness whose viability headline over-counted its own dependency list. RE-PINNED 2026-10-01 (the urban band's
 * same-seed shift, ODQ §934.86, when FIX-G1 joined feat/urban-band-institutions-2026-09-30): the golden's convicted row
 * (town|germanic|mountain|mountain_pass|civilized|golden-master-v3) no longer files a DEPENDENCY under `issues`, and no
 * row of the 525 does, so the arm pins the first configuration that meets its own precondition. Measured red-first at
 * b5c28d8e2 WITHOUT the cure: "has 4 operational dependencies" against a list of 3; with it, 3 and 3.
 * RE-PINNED 2026-11-03 (FOOD-2, the food base numbers): a mountain town on a pass is now fed by its hinterland,
 * so the habitat (a DEPENDENCY under `issues`, a gap over 40% on a connected route that is not a road) needs
 * a place whose own harvest has collapsed. The first configuration of a search over the habitat's own
 * precondition: a desert town on the pass with slave revolt, wartime and migration (gap > 40%, still viable).
 */
const CONVICTED_CONFIG = Object.freeze({ settType: 'town', culture: 'germanic', terrainOverride: 'desert', tradeRouteAccess: 'mountain_pass', monsterThreat: 'civilized', magicExists: false, selectedStresses: ['slave_revolt', 'wartime', 'mass_migration'], selectedStressesRandom: false });
const CONVICTED_SEED = 'fix-g1-mountain_pass-desert-town-n-2';

describe('generators-domain-4 — single-writer food model', () => {
  it('CONTRADICTION KILLER — viability foodBalance never disagrees with foodSecurity on deficit sign or magnitude', () => {
    const tiers = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
    const terrains = ['plains', 'mountain', 'coastal', 'desert', 'forest', 'hills', 'riverside'];
    const routes = ['road', 'river', 'port', 'crossroads', 'isolated', 'none'];
    let compared = 0;
    for (const settType of tiers) for (const terrainOverride of terrains) for (const tradeRouteAccess of routes) {
      const s = gen({ settType, terrainOverride, tradeRouteAccess }, 'sw-seed');
      const fs = s.economicState?.foodSecurity;
      const fb = s.economicViability?.metrics?.foodBalance;
      if (!fs || !fb) continue;
      compared++;
      // Sign AND magnitude: RE-KEYED BY IDENTITY (TAIL-DEFECON-5, ruling R3, one food ledger). The view READS the writer's
      // split, so its shortfall is the Economics tab's own remainder (`foodRowShown.js`), pound for pound. It was keyed to
      // the writer's per cent, which the writer itself lets read 0 beside a few pounds of a large need (STOP-1 below).
      const row = foodRowShown(s, true);
      expect(fb.deficit || 0, `${settType}|${terrainOverride}|${tradeRouteAccess} deficit disagreement with the tab's row`)
        .toBe((row?.fb.deficit ?? 0) || (fb.deficit <= fb.dailyNeed * 0.05 ? fb.deficit || 0 : 0)); // SLIPS ECONOMY E2, 2026-12-25: a gap that is rounding stands in the record and in no row (facts/foodGap.js)
      // Magnitude: foodBalance is a view — production & need equal foodSecurity's.
      expect(fb.dailyProduction).toBe(fs.dailyProduction);
      expect(fb.dailyNeed).toBe(fs.dailyNeed);
    }
    expect(compared).toBeGreaterThan(200);
  }, 120_000);

  it('attribution sums exactly to the canonical gap (importCoverage + magicFoodOffset === rawDeficit − deficit)', () => {
    const tiers = ['village', 'town', 'city', 'metropolis'];
    const terrains = ['mountain', 'desert', 'plains', 'coastal'];
    for (const settType of tiers) for (const terrainOverride of terrains) {
      const s = gen({ settType, terrainOverride, tradeRouteAccess: 'road' }, 'attr-seed');
      const fb = s.economicViability?.metrics?.foodBalance;
      if (!fb || fb.rawDeficit == null) continue;
      const covered = (fb.importCoverage || 0) + (fb.magicFoodOffset || 0);
      expect(Math.abs((fb.rawDeficit - covered) - fb.deficit)).toBeLessThanOrEqual(1);
    }
  });

  /**
   * ODQ §934.15 — the owner's order "make sure that the food deficit math and the
   * band visual are correct". Summing to the gap was never enough: the view also
   * has to name the RIGHT carrier and the RIGHT multiplier, and for both it used
   * to re-derive a figure the canonical writer already holds. These three arms pin
   * the reads, not the re-derivations.
   */
  it('the carrier split is the WRITER\'S split, and a route that imports is never credited with zero', () => {
    const routes = ['road', 'river', 'port', 'crossroads'];
    const terrains = ['plains', 'riverside', 'coastal', 'hills', 'desert'];
    let checked = 0;
    let withMagic = 0;
    for (const settType of ['village', 'town', 'city']) for (const terrainOverride of terrains) for (const tradeRouteAccess of routes) {
      const s = gen({ settType, terrainOverride, tradeRouteAccess }, 'carrier-seed');
      const fs = s.economicState?.foodSecurity;
      const fb = s.economicViability?.metrics?.foodBalance;
      // The gap as the CANONICAL writer sees it, spelled in fields that predate this
      // contract, so the arm below measures behaviour rather than the new field set.
      // Ten pounds a day keeps a rounding-scale gap on a ten-soul thorp out of it.
      if (!fs || !fb || !((fs.dailyNeed - fs.dailyProduction) >= 10)) continue;
      checked++;
      // ⛔ THE DEFECT THIS REPLACES: the view gated imports on its OWN superseded
      // local deficit, so a settlement the local model read as fed — which is most
      // of them, since geographyData's agricultureCapacity runs above the writer's
      // TERRAIN_AGRI on five of seven terrains — was credited with zero imports and
      // a magical offset covering the entire gap, and lost its import channel. Every
      // route in this sweep carries food at a nonzero rate in BOTH models, so a gap
      // this size that shows no import coverage is that erasure and nothing else.
      expect(fb.importCoverage, `${settType}|${terrainOverride}|${tradeRouteAccess} lost its imports`)
        .toBeGreaterThan(0);
      expect(typeof fb.importChannel, `${settType}|${terrainOverride}|${tradeRouteAccess} lost its channel`)
        .toBe('string');
      const canonicalCovered = (fs.importCoverage || 0) + (fs.magicOffset || 0);
      const viewCovered = (fb.importCoverage || 0) + (fb.magicFoodOffset || 0);
      if (canonicalCovered > 0 && viewCovered > 0 && (fs.magicOffset || 0) > 0) {
        withMagic++;
        // The two channels' PROPORTIONS follow the writer's; only the total is
        // re-anchored to deficitPct, and integer pounds cost at most a few percent.
        expect(
          Math.abs((fb.importCoverage || 0) / viewCovered - (fs.importCoverage || 0) / canonicalCovered),
          `${settType}|${terrainOverride}|${tradeRouteAccess} split drifted from the writer`,
        ).toBeLessThan(0.05);
      }
    }
    expect(checked).toBeGreaterThan(20);
    expect(withMagic, 'the magic-split arm never exercised a magical offset').toBeGreaterThan(0);
  }, 120_000);

  it('agricultureModifier is the multiplier the production beside it was computed with', () => {
    // The Economics tab prints it as "Agriculture modifier: X%" and the PDF as
    // "Ag mod X", both immediately beside dailyProduction. It carried geographyData's
    // terrain agricultureCapacity (plains 1.5) while the canonical writer produced at
    // TERRAIN_AGRI (plains 1.0), so the printed modifier contradicted the printed
    // production. Reconstructing production from the pair it prints is the proof.
    let checked = 0;
    for (const settType of ['village', 'town', 'city', 'metropolis']) {
      for (const terrainOverride of ['plains', 'riverside', 'hills', 'forest', 'coastal', 'mountain', 'desert']) {
        const s = gen({ settType, terrainOverride, tradeRouteAccess: 'road' }, 'agmod-seed');
        const fb = s.economicViability?.metrics?.foodBalance;
        const fs = s.economicState?.foodSecurity;
        if (!fb || !fs || !(s.population > 0)) continue;
        checked++;
        expect(fb.agricultureModifier).toBe(fs.effectiveAgriculture);
        // dailyProduction = need × (1 − hinterland share) × grownShareOf(agri) × stress ×
        // cropFortune (FOOD-2's base numbers), and cropFortune is the writer's seeded ±8%
        // harvest band — the only term the printed pair does not name, so the
        // reconstruction lands inside it.
        const predicted = s.population * 2 * (1 - hinterlandShareOf(s.tier))
          * grownShareOf(fb.agricultureModifier) * (fb.stressModifier ?? 1);
        const ratio = fb.dailyProduction / predicted;
        expect(ratio, `${settType}|${terrainOverride} predicted ${Math.round(predicted)} vs ${fb.dailyProduction}`)
          .toBeGreaterThan(0.91);
        expect(ratio).toBeLessThan(1.09);
      }
    }
    expect(checked).toBeGreaterThan(20);
  }, 120_000);

  it('one residual percentage reaches every surface — the dossier model prints the record\'s own figure', () => {
    // deriveFoodBalance feeds the Economics tab and the PDF chapter; fb.deficitPercent
    // feeds the Daily Life tab, foodNarrative and the AI brief. Re-deriving the percent
    // from the published integer pounds split them on small settlements: a thorp with a
    // 2.4 lb residual against a 60 lb need is 4% on the record and 3% off the pounds.
    let compared = 0;
    for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      for (const tradeRouteAccess of ['road', 'river', 'port', 'isolated']) {
        // Desert: since FOOD-2 plains rarely leave a residual to compare.
        const s = gen({ settType, terrainOverride: 'desert', tradeRouteAccess }, 'pct-seed');
        const fb = s.economicViability?.metrics?.foodBalance;
        if (!fb || !(fb.deficit > fb.dailyNeed * 0.05)) continue; // SLIPS ECONOMY E2, 2026-12-25: a gap that is rounding is no gap on any surface
        compared++;
        expect(deriveFoodBalance(s).deficitPct, `${settType}|${tradeRouteAccess}`).toBe(fb.deficitPercent);
      }
    }
    expect(compared).toBeGreaterThan(5);
  }, 120_000);

  it('the view FOLLOWS the canonical — a foodSecurity surplus overrides a local deficit', () => {
    // Local model (no imports, low terrain) would compute a deficit; the canonical
    // foodSecurity reports a clear surplus, so the view must report NO deficit.
    const localWouldDeficit = deriveFoodBalanceAnalysis(
      5000, { agricultureCapacity: 0.3 }, [], { tier: 'city', tradeRouteAccess: 'isolated' },
    );
    expect(localWouldDeficit.foodBalance.deficit).toBeGreaterThan(0); // sanity: fallback sees a deficit

    const canonicalSurplus = { dailyProduction: 12000, dailyNeed: 10000, deficitPct: 0, surplusPct: 20 };
    const view = deriveFoodBalanceAnalysis(
      5000, { agricultureCapacity: 0.3 }, [], { tier: 'city', tradeRouteAccess: 'isolated' }, canonicalSurplus,
    );
    expect(view.foodBalance.deficit).toBe(0);
    expect(view.foodBalance.dailyProduction).toBe(12000);
    expect(view.foodBalance.dailyNeed).toBe(10000);
    expect(view.foodBalance.surplus).toBe(2000);
  });

  it('the view FOLLOWS the canonical — a foodSecurity deficit overrides a local surplus', () => {
    const canonicalDeficit = { dailyProduction: 6000, dailyNeed: 10000, deficitPct: 25, surplusPct: 0 };
    const view = deriveFoodBalanceAnalysis(
      5000, { agricultureCapacity: 2.0 }, [], { tier: 'city', tradeRouteAccess: 'port' }, canonicalDeficit,
    );
    expect(view.foodBalance.deficit).toBeGreaterThan(0);
    expect(view.foodBalance.deficitPercent).toBe(25);
    expect(view.foodBalance.dailyProduction).toBe(6000);
  });

  it('never calls an isolated settlement self-sufficient while over a quarter of food need is uncovered', () => {
    const settlement = {
      population: 5000,
      tier: 'city',
      institutions: [],
      config: {
        tier: 'city',
        tradeRouteAccess: 'isolated',
        priorityMagic: 0,
        priorityReligion: 0,
      },
      economicState: {
        foodSecurity: {
          dailyProduction: 7000,
          dailyNeed: 10000,
          deficitPct: 30,
          surplusPct: 0,
        },
      },
    };
    const result = generateSettlementViability(settlement);

    expect(result.viable).toBe(false);
    expect(result.summary).toMatch(/NOT VIABLE: 1 critical issue prevents settlement survival/);
    // A missing or empty summary reds on the positive pin above, never here.
    // anchored: the positive toMatch above pins this same summary string.
    expect(result.summary).not.toMatch(/self-sufficient/i);
    expect(result.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({
        title: 'Uncovered Local Food Deficit',
        severity: 'critical',
      }),
    ]));
  });

  it('keeps the audited isolated-village verdict aligned with its food gap', () => {
    // RE-PINNED 2026-11-03 (FOOD-2): the audited row (48%) is fed by its land now; the same seed
    // on desert, with wartime and migration, is the isolated village a quarter short.
    const settlement = gen({
      settType: 'village',
      culture: 'random_culture',
      terrainOverride: 'desert',
      selectedStresses: ['wartime', 'mass_migration'],
      selectedStressesRandom: false,
      tradeRouteAccess: 'isolated',
      magicExists: true,
      priorityMagic: 57,
      priorityEconomy: 98,
      monsterThreat: 'plagued',
    }, 'food-verdict-audit-140');
    const balance = settlement.economicViability.metrics.foodBalance;

    expect(balance.deficitPercent).toBe(26);
    // RE-KEYED 2026-11-09 (STYLE-2 SW-7, A2): the band's words for 26 (Import-Dependent) in place of the per cent.
    // Was /After imports, 26% of daily need goes uncovered/i.
    expect(settlement.economicState.situationDesc).toMatch(
      /Even with what is brought in, people here go short of part of the food they need each day/i,
    );
    expect(settlement.economicState.situationDesc).toMatch(
      /has to ration and buy from outside/i, // RE-KEYED 2026-11-09 (SW-7, A2): was /rationing and outside supply/i
    );
    // The 26%-uncovered figure and the rationing clause are both pinned on this
    // same string above, so this exclusion measures wording, not absence.
    // anchored: two positive toMatch pins on this same situationDesc above.
    expect(settlement.economicState.situationDesc).not.toMatch(
      /self-sufficient/i,
    );
    expect(
      settlement.generationCoherenceReceipt.checks.find(
        check => check.id === 'food_verdict',
      ),
    ).toMatchObject({
      status: 'pass',
      findings: [],
    });
  });

  it('treats an authored no-route settlement as disconnected in every economy projection', () => {
    const settlement = gen({
      settType: 'thorp',
      culture: 'east_asian',
      terrainOverride: 'desert', // FOOD-2: a forest thorp feeds itself; desert leaves the gap this arm reads
      tradeRouteAccess: 'none',
      monsterThreat: 'heartland',
      contentProfile: 'grounded',
      magicExists: true,
      priorityMagic: 0,
      priorityEconomy: 39,
      priorityMilitary: 95,
      priorityReligion: 27,
      priorityCriminal: 10,
    }, 'intent-84');
    const balance = settlement.economicViability.metrics.foodBalance;

    expect(settlement.economicState.primaryImports).toEqual([]);
    expect(settlement.economicState.primaryExports).toEqual([]);
    expect(settlement.economicState.tradeDependencies).toEqual([]);
    expect(balance.importCoverage).toBeUndefined();
    expect(balance.importChannel).toBeUndefined();
    expect(balance.deficitPercent).toBeGreaterThan(0);
    // Timber is the anchor: a route-less DESERT thorp cannot grow it (salt was the anchor on
    // forest, where the land yields timber and not salt), so the critical list is demonstrably
    // still being computed. Without it, a critical list that stopped being populated would
    // pass the grain exclusion forever.
    expectAbsentWithAnchor(
      settlement.resourceAnalysis.imports.critical, 'grain', 'Timber and building wood',
      'a route-less thorp still names its critical imports',
    );
    // A settlement with tradeRouteAccess:'none' must never render 'via none'.
    // Liveness: `balance` above is read out of this very object and its
    // deficitPercent is pinned above 0, so this payload cannot be empty.
    expect(
      JSON.stringify(settlement.economicViability),
    ).not.toMatch(/\bvia none\b/i); // anchored: `balance` is read out of this object above
    expect(
      settlement.generationCoherenceReceipt.checks.find(
        check => check.id === 'food_verdict',
      ),
    ).toMatchObject({
      status: 'pass',
      findings: [],
    });
  });

  it('fallback (no foodSecurity) keeps the legacy local model — a fixed input is stable', () => {
    const fb = deriveFoodBalanceAnalysis(
      3000, { agricultureCapacity: 1.0 }, [], { tier: 'town', tradeRouteAccess: 'road' },
    ).foodBalance;
    expect(fb).toMatchObject({
      dailyNeed: 6000,
      // FOOD-2: need × (1 − 20% hinterland) × grownShareOf(1.0) = 6000 × 0.8 × 1.1, no /1.3.
      dailyProduction: 5280,
      deficit: 468,
      deficitPercent: 8,
      importCoverage: 252,
      rawDeficit: 720,
      importChannel: 'road trade',
    });
  });
});

/**
 * ── FIX-G1 · THE VIABILITY SUMMARY COUNTS THE LIST IT PUBLISHES (ODQ §934.57) ────────
 *
 * The same defect class as the single-writer arms above, one record over: a fact was
 * DERIVED TWICE from two different populations, and the two spellings disagreed.
 * `buildViabilitySummary` counted DEPENDENCY-severity rows across `[...issues,
 * ...warnings]` while `generateEconomicViability` published `dependencies` from
 * `warnings` ALONE. Two `foodBalance.js` arms (Heavy / Severe Food Import Dependency,
 * on the `deficitPercent > 40` branch of a connected non-road route) file a DEPENDENCY
 * into `issues`, so the headline counted a drawer the list never shows.
 *
 * MEASURED over the 525-row golden corpus at `ad7ddf2c9`, before the cure: 370 rows
 * state the count and exactly ONE disagreed —
 * `town|germanic|mountain|mountain_pass|civilized|golden-master-v3` (Schwarzwalde), whose
 * sentence said SIX beside a list of FIVE. The LIST was right on all 525: the record's
 * own second counter, `metrics.dependencyCount`, agreed with it everywhere. After the
 * cure the same sweep reports ZERO disagreements and the convicted sentence reads FIVE.
 *
 * ⛔ THE HABITAT IS STILL THERE, AND THE FIRST ARM ASSERTS IT. The sixth item was not
 * moved, renamed or dropped — it is still filed under `issues` as "Severe Food Import
 * Dependency", because WHICH collection it belongs in is a separate question the owner
 * has not been asked. So the anchor below is that a DEPENDENCY-severity row is STILL
 * sitting in `issues` on that row. Without it, a future re-filing would empty the defect's
 * habitat and this arm would go green for the wrong reason, proving nothing about the
 * counting rule it exists to hold.
 */
describe('FIX-G1 — the viability summary counts the list the record publishes', () => {
  /** The stated count in the headline, or null where the sentence does not state one. */
  const statedCount = (summary) => {
    const m = String(summary || '').match(/has (\d+) operational dependenc/);
    return m ? Number(m[1]) : null;
  };
  /** The golden's OWN call shape (generatorGoldenMaster hashFor): `_seed` is not config. */
  const genRow = (row) => {
    const { _seed, ...cfg } = row;
    return generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
  };

  it('the convicted row: the sentence says what the list holds, with the defect\'s habitat intact', () => {
    const v = gen(CONVICTED_CONFIG, CONVICTED_SEED).economicViability;

    // THE LIVENESS ANCHOR. A DEPENDENCY-severity row is still filed under `issues`, which
    // is the ONLY reason the two populations could ever differ here. If this reds, the
    // food arms were re-filed and the counting arm below has stopped testing anything.
    const issueDeps = (v.issues || []).filter((i) => i.severity === 'dependency');
    expect(
      issueDeps.map((i) => i.title),
      'no DEPENDENCY sits in `issues` any more, so the over-count is unreachable and this arm is vacuous',
    ).toEqual(['Severe Food Import Dependency']);

    // …and the sentence counts the PUBLISHED list, not that second drawer. Pre-cure this
    // read 4 against a list of 3 (measured at b5c28d8e2).
    // RE-KEYED 4 → 3 BY IDENTITY (LANDING-7 lane D, 2026-11-06): the X-46-3 institution budget
    // (compose 90dc22f18, lane/x46-3-budget at 4bfd2d698) no longer seats this desert town's
    // Brewery, so "Brewery: requires water access" left the PUBLISHED list (Mills, Dyer, the
    // grain import remain) and the sentence followed it, 4 → 3, with the habitat above intact.
    expect(statedCount(v.summary), 'the headline stated no count at all').not.toBeNull();
    expect(statedCount(v.summary)).toBe((v.dependencies || []).length);
    // RE-KEYED 3 → 1 BY IDENTITY (REVIEW-INTAKE-LAND, 2026-11-07, the merge onto rung 1's tip),
    // one cause, "water is read from the record; a mill is not a water dependency" (REVIEW-INTAKE
    // unit 3): the Mills entry is motive water and raises nothing, and the Dyer's process water
    // is met by the town's own water row, so both leave the PUBLISHED list; the grain import
    // remains, and the sentence follows the list, 3 → 1, with the habitat above intact.
    expect(statedCount(v.summary)).toBe(1);
    // The record's three readings of one fact now agree, which is the invariant.
    expect(v.metrics.dependencyCount).toBe((v.dependencies || []).length);
  });

  it('over the whole golden corpus, no row states a count its own list does not hold', () => {
    const offenders = [];
    let stating = 0;
    for (const row of goldenCorpus()) {
      const v = genRow(row).economicViability || {};
      const stated = statedCount(v.summary);
      if (stated == null) continue;
      stating += 1;
      const published = (v.dependencies || []).length;
      if (stated !== published) offenders.push(`${keyOf(row)}: sentence ${stated} vs list ${published}`);
      if (v.metrics?.dependencyCount !== published) {
        offenders.push(`${keyOf(row)}: metric ${v.metrics?.dependencyCount} vs list ${published}`);
      }
    }
    // NON-VACUITY: the corpus really does reach the sentence that states a count. Measured
    // at 370 of 525 before and after the cure; the floor is well under it so an unrelated
    // corpus edit cannot red this, while a corpus that stopped producing the sentence does.
    // RE-KEYED 300 → 250 BY MEASUREMENT (FIX-FOOD-ISOLATION, 2026-11-07), one cause: 305 at the
    // base → 274. An isolated town is fed from outside only as far as its support receipt carries,
    // so 31 golden isolated towns (receipt `untenable`) now carry an uncovered local food deficit
    // and read NOT VIABLE — the "has N operational dependencies" sentence is the VIABLE verdict's.
    // RE-KEYED 250 → 220 BY MEASUREMENT (STYLE-2-MERGE point 47, 2026-11-13; the COHERENCE-AGREE merge 22cc9ef7d, a figure its
    // drafted record names for the merge seat: "272 rows state a count -> 241, the floor > 250; offenders 0"), one cause: 272 on
    // the lane's base -> 241 at the merge (the seventh seat's (c) re-deal re-judges the re-dealt holders' viability). The floor keeps the
    // FIX-FOOD-ISOLATION ratio under the measure (250 of 274; 220 of 241), and the offenders below stay 0: the invariant itself.
    expect(stating, 'no row stated a dependency count — the sweep judged nothing').toBeGreaterThan(220);
    expect(offenders, `\n${offenders.join('\n')}\n`).toEqual([]);
  }, 180_000); // its own budget, carrying the measured figure (CI-FIT point 75, 2026-11-20): 59.9 s in its shard here / 50.6 s in the last close's serial check; about 95.8 s on a CI runner (the measured factor), within three quarters of its 120 s; x 1.5 -> 180 s
});

/**
 * ── STOP-1 · THE WRITER AND ITS VIEW DERIVE THE PER CENT FROM THE POUNDS THEY PUBLISH ─────
 * (LANDING-7 lane H, the chair's ruling R-H5, option C, 2026-11-06.)
 *
 * Both cards publish integer pounds beside an integer per cent, and a per cent carried
 * independently of those pounds splits from them on a small need. The WRITER
 * (`foodGenerator.js :: generateFoodSecurity`) took its share from the UNROUNDED gap: on the
 * 17 golden thorps whose gap is a third of a pound (`dailyNeed` 32) it published `deficit 0`
 * beside `deficitPct 1`, which is the sign broken at the single writer itself. Its VIEW
 * (`foodBalance.js :: deriveFoodBalanceAnalysis`) floored those 0 lb at 1 lb (lane D) and
 * published `deficit 1` beside `deficitPercent 1`, where 1 lb of 32 is 3%: the record's own
 * `V-FOOD-PCT` refuses it. MEASURED at the parent (`ba4366c83`) over the 525: the writer's
 * sign broken on 17 rows, the view's share on 17. A view cannot hold its sign, its share and
 * the writer's sign together over a writer that contradicts itself, so the cure is at the
 * writer (its per cent is the share its rounded pounds are of its rounded need) and the view
 * derives its per cent from the pounds it publishes, by the same rounding. No floor anywhere.
 * The CONTRADICTION KILLER above holds the cross-card sign on its own 252-config sweep.
 */
describe('STOP-1 — the food writer and its view derive the per cent from the pounds they publish', () => {
  it('over the golden corpus, no card publishes a per cent its own pounds do not give', () => {
    const offenders = { writerSign: [], viewSign: [], viewShare: [] };
    let gaps = 0;
    let smallNeed = 0;
    for (const row of goldenCorpus()) {
      const { _seed, ...cfg } = row;
      const s = generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
      const fs = s.economicState?.foodSecurity || {};
      const fb = s.economicViability?.metrics?.foodBalance || {};
      if ((fs.deficitPct || 0) > 0) gaps += 1;
      if (fs.dailyNeed > 0 && fs.dailyNeed < 100) smallNeed += 1;
      // (a) THE WRITER: never 0 lb beside a positive per cent. (The converse, a few pounds
      // beside 0% on a large need, is the share law holding: 15 lb of 3,216 is 0%, measured on
      // `town|germanic|mountain|random_trade|civilized|gm-seed-a`, and `V-FOODSEC-PCT` judges it.)
      if (!((fs.deficit || 0) > 0) && (fs.deficitPct || 0) > 0) {
        offenders.writerSign.push(`${keyOf(row)}: ${fs.deficit} lb beside ${fs.deficitPct}% of ${fs.dailyNeed}`);
      }
      // THE VIEW'S SIGN, the law lane D's floor was laid for, held without the floor.
      if (((fb.deficit || 0) > 0) !== ((fb.deficitPercent || 0) > 0)) {
        offenders.viewSign.push(`${keyOf(row)}: ${fb.deficit} lb beside ${fb.deficitPercent}% of ${fb.dailyNeed}`);
      }
      // (b) THE VIEW'S SHARE: the record's own invariant, read through its own module.
      if (recordInvariants(s).some((v) => v.id === 'V-FOOD-PCT')) {
        offenders.viewShare.push(`${keyOf(row)}: ${fb.deficit} lb beside ${fb.deficitPercent}% of ${fb.dailyNeed}`);
      }
    }
    // NON-VACUITY: the corpus reaches a gap, and the small-need habitat where rounding bites
    // (measured: 286 rows with a gap at the parent and 257 after the cure, 84 with a need under 100 lb).
    expect(gaps, 'no golden row carries a food gap, so the sweep judged nothing').toBeGreaterThan(200);
    expect(smallNeed, 'no golden row has a need under 100 lb, so rounding is never tested').toBeGreaterThan(60);
    expect(offenders).toEqual({ writerSign: [], viewSign: [], viewShare: [] });
  }, 180_000); // its own budget, carrying the measured figure (CI-FIT point 75, 2026-11-20): 57.1 s in its shard here / 48.3 s in the last close's serial check; about 91.3 s on a CI runner (the measured factor), within three quarters of its 120 s; x 1.5 -> 180 s
});

function generateSettlementViability(settlement) {
  return generateEconomicViability(settlement, 'mountain', []);
}
