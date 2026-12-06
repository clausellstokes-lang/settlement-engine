/**
 * tests/security/fractionalRosterPrints.test.js — A ROSTER WITH A FRACTIONAL FIGURE STILL PRINTS (FIGURES, the sixteenth chair's
 * AMEND of 2026-12-06, unit 3).
 *
 * After a campaign has run, a power's stored figure can be a non-whole number. A roster whose every printed row carries a
 * finite figure of zero or more is re-taken to whole shares summing to 100 by the lane's one rule (the largest remainder,
 * `domain/display/printedFigures.js :: sharesOfPrinted`), whether its figures are whole or not; the law for a row with NO
 * figure is unchanged (`tests/security/figurelessRosterReadsEmpty.test.js`). Held here:
 *   (a) the helper on a six-power roster holding non-whole figures;
 *   (b) campaigns of three members advanced twelve months (the world state threaded as
 *       `tests/domain/dossier/settlementWorldChronicle.test.js` threads it): every member's players' page prints its powers,
 *       whole shares summing to 100, and no stamped sentence says the seat has no rival while the page's own powers read one;
 *   (c) a roster whose figures are each finite but whose sum, or a figure's share of the whole, is not (FIGURES unit 6d) prints
 *       no figure and no zero, as a roster with a missing figure does: the helper reads it as unreadable, and a born town so
 *       planted gives the players' page of a town whose figure is missing, byte for byte.
 * Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { publicProseOf, withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { powerDeskReadings } from '../../src/components/new/powerDeskRead.js';
import { sharesOfPrinted } from '../../src/domain/display/printedFigures.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { corpusKinds } from '../helpers/figuresCorpusKinds.js';

const MEMBERS = ['a', 'b', 'c'];
const MONTHS = 12;
/**
 * The campaigns: sixteen at the store's own size draw, sixteen of metropolises. The first member of each is born under the
 * infiltrated stress (`selectedStresses` with `selectedStressesRandom: false`), so the corpus holds records that hide a power.
 */
const CAMPAIGNS = [
  ...Array.from({ length: 16 }, (_, c) => ({ c, tier: DEFAULT_CONFIG.settType })),
  ...Array.from({ length: 16 }, (_, c) => ({ c, tier: 'metropolis' })),
];

/** The stamp's "no challenger" sentences (DS-POW-4), each as a pattern: a slot reads as any words. */
const NO_RIVAL = /** @type {any} */ (DOSSIER_STATE_PROSE_POWER)['DS-POW-4'].pools['riskLabel: Stable (no challengers)']
  .map((v) => new RegExp(`^${String(v.text).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]+\}/g, '.+?')}$`));

const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);

/** One campaign of three births, advanced month by month; the members' records at the end. */
function advancedMembers({ c, tier }) {
  let saves = MEMBERS.map((id, j) => {
    const stress = j === 0 ? { selectedStresses: ['infiltrated'], selectedStressesRandom: false } : {};
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...stress }), null, { seed: `rc4-camp-${c}-${j}`, customContent: {} });
    return { id, name: s.name, phase: 'canon', settlement: s, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
  });
  let campaign = {
    id: `figures-camp-${tier}-${c}`, name: 'Figures Region', settlementIds: MEMBERS,
    worldState: { rngSeed: `rc4-camp-${c}`, tick: 0, stressors: [] },
    regionalGraph: ensureRegionalGraph({ channels: [
      { type: 'trade_route', from: 'a', to: 'b', status: 'confirmed' }, { type: 'trade_route', from: 'b', to: 'c', status: 'confirmed' },
    ] }),
    wizardNews: { currentTick: 0, entries: [] },
  };
  for (let m = 0; m < MONTHS; m += 1) {
    const result = advanceCampaignWorld({ campaign, saves, interval: 'one_month', now: `2026-03-01T00:00:${String(m).padStart(2, '0')}.000Z` });
    campaign = { ...campaign, worldState: result.worldState, regionalGraph: result.regionalGraph, wizardNews: result.wizardNews };
    saves = saves.map((s) => {
      const u = result.settlementUpdates.find((x) => String(x.saveId) === String(s.id));
      return u ? { ...s, settlement: u.settlement } : s;
    });
  }
  return saves.map((s) => ({ key: `${tier}-${c}-${s.id}`, s: s.settlement }));
}

/** The members' records, made in beforeAll from the births and the advance (not a literal). @type {Array<{ key: string, s: any }>} */
let MEMBER_RECORDS;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  MEMBER_RECORDS = CAMPAIGNS.flatMap(advancedMembers);
}, 1800000);

/** A born town for (c), at the store's defaults. */
const bornForC = () => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'figures-unit6d-city', customContent: {} });

describe('a roster with a fractional figure still prints', () => {
  test('the corpus holds every kind it guards: records that hide a power, records a campaign has run, rosters with a fractional figure', () => {
    const kinds = corpusKinds(MEMBER_RECORDS.map(({ key, s }) => ({ seed: key, s })));
    expect(kinds.hiddenPower, 'records that hide a power').toBeGreaterThan(0);
    expect(kinds.campaignRun, 'records a campaign has run').toBeGreaterThan(0);
    expect(kinds.fractional, 'rosters with a fractional figure').toBeGreaterThan(0);
  }, 600000);

  test('(a) the helper: six powers holding non-whole figures take whole shares summing to 100, by the largest remainder', () => {
    const roster = [54.313649367057714, 46, 18, 0, 34, 54.313649367057714].map((power) => ({ power }));
    expect(sharesOfPrinted(roster, 'power')).toEqual([26, 22, 9, 0, 17, 26]);
    expect(sharesOfPrinted([{ power: 0.5 }, { power: 0.25 }, { power: 0.25 }], 'power')).toEqual([50, 25, 25]);
  });

  test('(b) campaigns advanced twelve months: every member\'s players\' page prints its powers, whole shares summing to 100, and no stamped sentence says the seat has no rival while its page reads one', () => {
    const bad = [];
    let fractional = 0;
    for (const { key, s } of MEMBER_RECORDS) {
      const held = powersOf(s).filter((f) => f && typeof f === 'object' && typeof f.power === 'number' && Number.isFinite(f.power) && f.power >= 0);
      if (held.some((f) => !Number.isInteger(f.power))) fractional += 1;
      const page = atRestDossier({ id: key, public_slug: key, name: s.name, tier: s.tier, data: withPublicProse(structuredClone(s), composePublicProse(s)), gallery_share_dm: false }).settlement;
      const printed = powersOf(page).map((f) => f?.power);
      if (held.length > 0 && printed.length === 0) bad.push(`${key}: the page prints no power where the roster holds ${held.length}`);
      if (printed.length && (!printed.every(Number.isInteger) || printed.reduce((a, b) => a + b, 0) !== 100)) bad.push(`${key}: printed ${JSON.stringify(printed)}`);
      const risk = /** @type {any} */ (publicProseOf(page, 'power:desk'))?.successionRisk?.sentence;
      if (risk && NO_RIVAL.some((re) => re.test(risk)) && powerDeskReadings(page, { playerView: true }).riskLabel !== 'Stable') {
        bad.push(`${key}: the stamp says no rival while the page's powers read "${powerDeskReadings(page, { playerView: true }).riskLabel}"`);
      }
    }
    expect(MEMBER_RECORDS.length).toBe(CAMPAIGNS.length * MEMBERS.length);
    expect(fractional, 'members whose roster holds a non-whole figure (the arm bites on them)').toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 1800000);

  test('(c) a roster whose figures are finite but whose sum or share is not prints no figure and no zero, as a roster with a missing figure does', () => {
    const big = Number.MAX_VALUE;
    // each figure finite: the sum is not (two), the product by the whole is not (one)
    expect(sharesOfPrinted([{ power: big }, { power: big }], 'power')).toBeNull();
    expect(sharesOfPrinted([{ power: big }, { power: 1 }], 'power')).toBeNull();
    expect(sharesOfPrinted([{ percentage: big / 2 }, { percentage: big / 4 }], 'percentage')).toBeNull();
    // each figure's share of the whole finite, their sum not
    expect(sharesOfPrinted(Array.from({ length: 200 }, () => ({ power: big / 101 })), 'power')).toBeNull();
    // the page: a born town whose every power, and every income row, carries such figures reads as the town with a missing figure
    const pageOf = (/** @type {any} */ s) => JSON.stringify(atRestDossier({ id: 'u6d', public_slug: 'u6d', name: s.name, tier: s.tier, data: s, gallery_share_dm: false }).settlement);
    const planted = bornForC();
    const missing = bornForC();
    expect(powersOf(planted).length, 'the town has a roster (non-vacuity)').toBeGreaterThan(1);
    expect(planted.economicState.incomeSources.length, 'the town has income rows (non-vacuity)').toBeGreaterThan(1);
    for (const f of powersOf(planted)) f.power = big;
    for (const r of planted.economicState.incomeSources) r.percentage = big;
    for (const f of powersOf(missing)) f.power = big; delete powersOf(missing)[0].power;
    for (const r of missing.economicState.incomeSources) r.percentage = big; delete missing.economicState.incomeSources[0].percentage;
    const plantedPage = pageOf(planted);
    expect(JSON.parse(plantedPage).powerStructure.factions, 'no power prints').toEqual([]);
    expect(JSON.parse(plantedPage).economicState.incomeSources, 'no income row prints').toEqual([]);
    expect(plantedPage).toBe(pageOf(missing));
  }, 600000);
});
