/**
 * TAIL-CRISIS batch 1 (READ-ALL, 2026-11-14; the chair's rulings K2 and K3): THE CRISIS TEXTS SAY ONLY WHAT THE TOWN BEARS.
 * One collected test on births of the census's own seeds (CENSUS-3 seedcfg.mjs, the r2r-/r2s- arms, copied): each FALSE
 * pair is a (seed, sentence) the town printed at the joined line bcad1a358 and must not print now, with what prints in its
 * place; each KEEP pair is a true sibling that must still print.
 *   faith       domain/dossier/faithReading.js :: observanceOf, faithLinesOf (K2: a quarantine, a siege that cuts off a
 *               neighbour's church)
 *   summary     generators/stressNarrative.js :: RENDERERS (K3: a strong power, caravans, defences; work gangs; contracts)
 *   vantages    domain/crisis/crisisSummaryVantage.js :: CRISIS_SUMMARY_POOLS (officials, offices, lookouts, carts, a power)
 *   starving    generators/economy/outlookHookSiblings.js :: OUTLOOK_HOOK_SIBLINGS (banditry under a siege)
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { faithLinesOf, faithReadingOf } from '../../src/domain/dossier/faithReading.js';
import { crisisSummaryForSurface } from '../../src/domain/crisis/crisisSummaryVantage.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js'; // point 124: the vantage's column keys on the town's pick key

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** @type {Map<string, any>} */
const born = new Map();
/** @type {(seed: string) => any} */
let birth;

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  birth = (seed) => {
    if (born.has(seed)) return born.get(seed);
    let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
    let cfg;
    if (m) cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
    else {
      m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
      if (!m) throw new Error(`no configuration for ${seed}`);
      cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
    }
    if (OLDER_LAW.has(seed)) cfg = { ...cfg, _seatLawVersion: 2 };
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    born.set(seed, s);
    return s;
  };
}, 120000);

/** @param {any} s */
const faith = (s) => faithLinesOf(faithReadingOf(s), { tierNoun: s.tier }).join(' ');
/** @param {any} s */
const summary = (s) => [].concat(s.stress || []).map((e) => e?.summary || '').join(' ');
/** @param {any} s */
const vantages = (s) => [].concat(s.stress || []).flatMap((e) => ['cover', 'overview', 'defence', 'tonight'].map((k) => crisisSummaryForSurface(e, s.name, /** @type {any} */ (k), undefined, pickKeyOf(s, s.name)) || '')).join(' ');
/** @param {any} s */
const hooks = (s) => (s.economicViability?.plotHooks || []).map((/** @type {any} */ h) => (typeof h === 'string' ? h : h.hook)).join(' ');

/** [seed, surface, sentence that must NOT print, what prints in its place] */
// RE-AIMED 2026-12-23 (59e25f41d9: a crisis raises a power of its own) and 81215189b0 (every major power stands): a rival power stands in every small place under an insurgency today
// (r2s-insurgency-thorp, -hamlet and -village 0..149), so the plain twin, for a place with none, is read under the seat law before
const OLDER_LAW = new Set(['r2s-insurgency-hamlet-0']);
const FALSE = [
  // RE-AIMED 2026-12-25: old "Devotion runs deep, ... the rites are kept at home, not together.", new the words below, by 6b022ba5f5 (crises, history and places, said plainly)
  ['r2s-plague_onset-hamlet-1', faith, 'People here are devout, and go to the rites every week.', 'People here are devout, but while the quarantine holds they keep the rites at home.'],
  // CULTURE-TRUE 127 (the chair's 127-2, B1/C1; re-pointed by meaning: the Faith tab says 'house of worship', the facts pinned are unchanged)
  ['r2s-plague_onset-hamlet-0', faith, 'its people walk to the one in the next village for the rites', 'The people of the hamlet walk to the next village for the rites, but the quarantine has stopped that.'], // RE-AIMED 2026-12-25: old "In better times the hamlet’s people walk ...; while the quarantine holds, they do not.", by 6b022ba5f5
  ['r2r-thorp-58', faith, 'Most people go to the rites all through the year.', 'Most people go to the rites all through the year, but while the road is barred they keep them at home.'],
  ['r2r-thorp-41', faith, 'Faith is part of everything people do here, and few miss a rite.', 'while the quarantine holds the rites are kept at home, and few miss one.'],
  ['r2s-insurgency-hamlet-0', summary, 'has stopped obeying the government. Its taxes go unpaid, and its people stall and wait.', 'have stopped obeying the government. They pay no taxes and stall over every order.'],
  // RE-KEYED 2026-12-25: thorp-1 -> thorp-8, why: thorp-1 buys salt and cloth in since ea2fd379b6 (what a place sells and buys), so the caravans are true there; the lowest of its family that brings nothing in
  ['r2s-monster_pressure-thorp-8', summary, 'caravans go missing', 'beasts go missing from the fields'],
  ['r2s-monster_pressure-thorp-1', summary, 'The defences here were built for quieter times.', 'Nothing is built or kept here to hold such things off.'],
  ['r2s-slave_revolt-thorp-2', summary, 'Whole work gangs have downed tools', 'Those set to work have downed tools and will not take them up again.'],
  ['r2s-wartime-thorp-2', summary, 'certain families make money from contracts', 'The governing authority asks every household for sacrifices, and some give less than others.'],
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-thorp-58 lit is under its siege with a deficit, not starving
  // (its outlook draws no starving hook); the lowest r2r-thorp under a siege whose outlook draws the starving hook is
  // thorp-84 (of 200; the others draw it under a famine), the row's own pair restored
  ['r2r-thorp-84', hooks, 'The settlement is starving, and its hungriest are turning to banditry.', 'The settlement is starving, and its hungriest steal what food they can find.'],
  ['r2r-thorp-75', vantages, 'officials who will not act', 'orders go unheeded and dues unpaid'], // TAIL-CRISIS-4 (K18): re-keyed by identity (the line now says the quarrel has turned to violence) // point 124 (the vantage keys on the town's id): re-keyed by identity from r2r-thorp-52, probed
  ['r2r-thorp-75', vantages, 'one of its strongest powers is defying them', 'some of its people are defying them'], // point 124 (the vantage keys on the town's id): re-keyed by identity from r2r-thorp-52, probed
  ['r2s-monster_pressure-thorp-2', vantages, 'the lookouts count the days between attacks', 'and people count the days between attacks'], // point 124 (the vantage keys on the town's id): re-keyed by identity from r2s-monster_pressure-thorp-0, probed
  ['r2s-monster_pressure-thorp-3', vantages, 'Every cart that fails to reach', 'goes without more of what it needs, and the shortfall grows'],
  ['r2r-thorp-52', vantages, 'offices no longer send their revenue on', 'no longer reaches it, and the government runs on less each season'], // point 124 (the vantage keys on the town's id): re-keyed by identity from r2r-thorp-22, probed
  ['r2s-indebted-thorp-6', vantages, 'before you meet its own officials', 'before you meet anyone who speaks for the place'], // point 124 (the vantage keys on the town's id): re-keyed by identity from r2s-indebted-thorp-2, probed
];

/** [seed, surface, true sibling that must still print] */
const KEEP = [
  ['r2r-thorp-0', faith, 'The thorp has no house of worship of its own, so its people walk to the one in the next village for the rites.'],
  ['r2r-thorp-58', faith, 'the siege keeps its people from the one in the next village'],
  ['r2s-monster_pressure-city-0', summary, 'caravans go missing, and a farmstead was lost to fire last week. The defences here were built for quieter times.'],
  ['r2s-slave_revolt-town-0', summary, 'Whole work gangs have downed tools and will not take them up again.'],
  ['r2r-thorp-16', summary, 'The governing authority is demanding sacrifice while certain families make money from contracts.'],
  ['r2r-thorp-17', hooks, 'The settlement is starving, and its hungriest are turning to banditry.'],
];

describe('TAIL-CRISIS batch 1: no false crisis line where the town makes it false', () => {
  // plain loops over the rows (the sovereignty walker's park debt: no new `each` call)
  it('each FALSE pair does not print the false line, and prints its twin', () => {
    const failures = collectSeedFailures(FALSE, ([seed, surface, wrong, instead]) => {
      const text = /** @type {(s: any) => string} */ (surface)(birth(/** @type {string} */ (seed)));
      expectAbsentWithAnchor(text, wrong, instead, String(seed));
    });
    expectNoSeedFailures(failures, 'a FALSE line printed, or its twin did not');
  }, 120000);
  it('each KEEP pair keeps its true line', () => {
    const failures = collectSeedFailures(KEEP, ([seed, surface, line]) => {
      expect(/** @type {(s: any) => string} */ (surface)(birth(/** @type {string} */ (seed))), `${seed}: ${line}`).toContain(line);
    });
    expectNoSeedFailures(failures, 'a KEEP line no longer prints');
  }, 120000);
});
