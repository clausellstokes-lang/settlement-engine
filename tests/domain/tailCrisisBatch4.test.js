/**
 * TAIL-CRISIS batch 4 (READ-ALL, 2026-11-14; the seat TAIL-CRISIS-3; the chair's ruling K12): THE CRISIS PAGE'S STAKES SAY
 * ONLY WHAT THE RECORD BEARS, WITH A VERB (`domain/crisis/crisisPage.js :: stakeShown`), AND A SUPPRESSED FAITH HAS NO VOICE
 * (`domain/dossier/faithReading.js :: factionLine`). One collected test on births of the census's own seeds (CENSUS-3
 * seedcfg.mjs, the r2r-/r2s- arms, copied): each FALSE pair is a (seed, words) the town printed at the base and must not
 * print now, with what prints in its place; each KEEP pair a true sibling that prints at both.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { composeCrisisPage, CRISIS_PAGE_COPY, stakeWordOf } from '../../src/domain/crisis/crisisPage.js';
import { powerNameInSentence } from '../../src/domain/display/powerSentenceName.js';
import { faithLinesOf, faithReadingOf } from '../../src/domain/dossier/faithReading.js';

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
    if (m) cfg = { ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), _seatLawVersion: 2 }; // its rule belongs to the seat law before the grid's
    else {
      m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
      if (!m) throw new Error(`no configuration for ${seed}`);
      cfg = { ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }), _seatLawVersion: 2 };
    }
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    born.set(seed, s);
    return s;
  };
}, 120000);

/** The stakes rows as the PDF prints them, and the faith lines, joined. @param {any} s */
// RE-AIMED 2026-12-21 (the chair's ruling): the row's name and verb through the PDF's own door (pdf/sections/CrisisSections.jsx:
// `powerNameInSentence`, `stakeWordOf`), so a simpler base name prints its sentence form and its verb its number
const page = (s) => [
  ...composeCrisisPage(s).flatMap((sec) => sec.stakes.map((k) => `${powerNameInSentence(k.factionId, true)} ${CRISIS_PAGE_COPY.stake[stakeWordOf(k.factionId, k.stake)]} · ${k.reason}`)),
  ...faithLinesOf(faithReadingOf(s), { tierNoun: s.tier }),
].join('\n');

/** [seed, words that must NOT print, what prints in their place] (READ-ALL row ids) */
const FALSE = [
  // RE-AIMED 2026-12-23 (how a place is ruled, set for the opening, 3d544685b9), each the lowest of its family that prints the same standing: r2s-famine-town-1 -> -5,
  // r2s-famine-city-0 -> -8 (its quarrel is with Religion), r2s-famine-metropolis-2 -> -61 (with the Arcane), r2s-mass_migration-city-1 -> -27,
  // r2s-religious_conversion-metropolis-1 -> -12
  // RE-KEYED 2026-12-25 (three rows): town-5 -> town-1 and city-8 stays with another rival, why: quarrels are chosen from people at odds since 8dc9096ffd; metropolis-61 -> -34,
  // why: 61's bloc is The Old Houses since befb22eda6 and has no quarrel; each the lowest of its family where such a power is in a quarrel of its own
  ['r2s-famine-town-1', 'Merchants no stake yet', 'The Merchants are already at odds · in their own quarrel with the Military'], // B12521
  ['r2s-famine-city-8', 'Nobility no stake yet', 'The Nobility is already at odds · in its own quarrel with the Merchant oligarchy'], // B13860
  ['r2s-famine-metropolis-34', 'The Commercial Circle no stake yet', 'The Commercial Circle is already at odds · in its own quarrel with the Grand Merchant Senate'], // B18039
  ['r2s-mass_migration-city-27', 'Merchant Guild Council no stake yet', 'The Merchant Guild Council must answer for it · it governs here'], // 13199
  ['r2s-mass_migration-city-3', 'Democratic assembly no stake yet', 'The Democratic assembly must answer for it · it governs here'], // 06464
  ['r2s-mass_migration-city-2', 'Merchant oligarchy no stake yet', 'The Merchant oligarchy must answer for it · it governs here'], // 13370
  ['r2r-hamlet-32', "Creditor's Representative no stake yet", "The Creditor's Representative has a hand in it · it speaks for the creditor the hamlet owes"], // R1 CRISIS, class 8: the reason tells of no split; K12: the verb; re-keyed by identity, TAIL-CRISIS-6 (K25 (a)): the debt's own party has its stake
  ['r2r-village-57', 'Artisans no stake yet', 'The Merchants gain · a rival claim to govern gains by it'], // K12: the verb, agreeing; re-keyed by identity, TAIL-CRISIS-6 (K25 (c)): the untouched row is silent by design, the section's other rows print
  ['r2s-religious_conversion-metropolis-12', 'People listen now and then to the New Faith Community in the metropolis’s affairs.', 'The New Faith Community is suppressed in the metropolis.'], // 03046
  ['r2r-town-21', 'People listen now and then to Religion in the town’s affairs.', 'Religion is suppressed in the town.'], // 03046's shape (RE-AIMED 2026-12-21: "Religion" takes no article)
];

/** [seed, a true sibling that must still print] */
const KEEP = [
  ['r2s-famine-town-1', 'The Merchant oligarchy loses · its own people feel the crisis first'], // a stake the record holds keeps its words
  ['r2s-famine-city-0', 'The Military gains · the people no longer follow the seat'],
  ['r2r-town-1', 'People listen to Religion in the town’s affairs.'], // a Minor faith keeps its voice (RE-AIMED 2026-12-21: "Religion" takes no article)
];

describe('TAIL-CRISIS batch 4: the stakes say what the record bears; a suppressed faith has no voice', () => {
  it('no FALSE words print, and the line the record bears prints in their place', () => {
    expectNoSeedFailures(collectSeedFailures(FALSE, ([seed, gone, instead]) => {
      expectAbsentWithAnchor(page(birth(seed)), gone, instead, seed);
    }), 'every FALSE row: the old words are gone and the line the record bears prints');
  }, 300000);
  it('every KEEP sibling still prints', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP, ([seed, kept]) => {
      expect(page(birth(seed)), seed).toContain(kept);
    }), 'every KEEP sibling still prints');
  }, 300000);
});
