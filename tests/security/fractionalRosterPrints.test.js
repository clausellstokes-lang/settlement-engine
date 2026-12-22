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
 *       whole shares summing to 100, and no stamped sentence says the seat has no rival while the page's own powers read one.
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

const MEMBERS = ['a', 'b', 'c'];
const MONTHS = 12;
/** The campaigns: sixteen at the store's own size draw, sixteen of metropolises. */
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
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `rc4-camp-${c}-${j}`, customContent: {} });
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

describe('a roster with a fractional figure still prints', () => {
  test('(a) the helper: six powers holding non-whole figures take whole shares summing to 100, by the largest remainder', () => {
    const roster = [54.313649367057714, 46, 18, 0, 34, 54.313649367057714].map((power) => ({ power }));
    expect(sharesOfPrinted(roster, 'power')).toEqual([26, 22, 9, 0, 17, 26]);
    expect(sharesOfPrinted([{ power: 0.5 }, { power: 0.25 }, { power: 0.25 }], 'power')).toEqual([50, 25, 25]);
  });

  test('(b) campaigns advanced twelve months: every member\'s players\' page prints its powers, whole shares summing to 100, and no stamped sentence says the seat has no rival while its page reads one', () => {
    const bad = [];
    let fractional = 0;
    // A campaign moves its figures in whole points today; a record that holds parts of one (an older save) is laid by hand.
    const parted = MEMBER_RECORDS.filter(({ s }) => powersOf(s).length > 2).slice(-6).map(({ key, s }) => {
      const rec = structuredClone(s);
      powersOf(rec).forEach((f, i) => { if (typeof f.power === 'number') f.power += i % 2 ? 0.375 : 0.25; });
      return { key: `${key}, in parts`, s: rec };
    });
    const records = MEMBER_RECORDS.concat(parted);
    for (const { key, s } of records) {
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
});
