/**
 * tests/generators/rulerPlaceTail.test.js: THE TAIL OF THE RULER'S PLACE (POWER LAW; the chair's ruling of 15:34 UTC on
 * 2026-12-20, point 4 (b)). Where, and only where, the cut moves the word, the making's draw-free, idempotent
 * word-writers are re-run through the seams of `generators/power/placeSeams.js`. One case a seam: a town the pass moves
 * into that writer's band carries that writer's line for the new band (the seat-criminal rows and the seat's line on
 * corpus towns the pass moves; the stability, the standing sentences and the tension's twins, which no corpus town
 * holds stale, on a record built by hand); and a record the pass does not move is the pass's own, equal to the byte.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { PLACE_SEAMS } from '../../src/generators/power/placeSeams.js';
import { legitimacyBandAt, settleRulerPlace, withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { LEGITIMACY_HELD_TWINS } from '../../src/data/historyData.js';
import { withCaptureRelations } from '../../src/generators/factionDynamics.js';
import { withSeatUnderCrisis } from '../../src/generators/power/claimStanding.js';

const made = (tier, seed) => generateSettlementPipeline({ settType: tier }, null, { seed, customContent: {} });
const json = (v) => JSON.stringify(v);

/** A record built by hand: a ruler with three open powers above it, so it stands fourth (cut 10). */
const handRecord = (score, extra = {}) => ({
  powerStructure: {
    factions: [
      { faction: 'Town Council', isGoverning: true, power: 10, category: 'government', desc: 'The council.' },
      { faction: 'Merchant Guilds', power: 30, category: 'economy', desc: 'The guilds.' },
      { faction: 'Religious Authorities', power: 30, category: 'religious', desc: 'The faith.' },
      { faction: 'Military/Guard', power: 30, category: 'military', desc: 'The guard.' },
    ],
    publicLegitimacy: { score, ...legitimacyBandAt(score), breakdown: { prosperity: score - 50 } },
    factionRelationships: [],
    stability: 'Stable; the council sits each month',
    ...extra,
  },
});

describe('the tail re-runs the draw-free word-writers where the word moved', () => {
  test('the seat-criminal and criminal-military rows: a town carried from Tolerated to Contested reads its new band', () => {
    const s = made('city', 'c24-city-124');
    expect(s.powerStructure.publicLegitimacy.label).toBe('Contested');
    expect(json(withCaptureRelations(s.powerStructure, s.powerStructure.criminalCaptureState))).toBe(json(s.powerStructure));
  });

  test('the hall\'s row stays the hall\'s where another power has the seat since: the criminals are the hunted ones, whoever rules', () => {
    const row = (/** @type {string} */ faction, /** @type {string} */ category, /** @type {any} */ more = {}) => ({ faction, category, power: 20, ...more });
    const factions = [row('Officials', 'government'), row('Merchant Guild Council', 'economy', { isGoverning: true }), row("Thieves' Guild", 'criminal'), row('Military/Guard', 'military')];
    const pairs = [['Officials', "Thieves' Guild"], ["Thieves' Guild", 'Military/Guard']];
    const { factionRelationships } = withCaptureRelations({ factions, factionRelationships: pairs.map((pair) => ({ pair, captureState: 'adversarial' })) }, 'adversarial');
    expect(factionRelationships.map((/** @type {any} */ r) => r.pair)).toEqual(pairs);
    expect(factionRelationships[0].narrative).toMatch(/^The Officials (?:is|are) hunting .*Thieves/);
    expect(factionRelationships[1].narrative).toMatch(/^The (?:Military|Guard|Military\/Guard) (?:is|are) making real arrests in the hunt for .*Thieves/);
  });

  test('the seat\'s line under a crisis: a village carried from Contested to Legitimacy Crisis takes its twin', () => {
    const s = made('village', 'c24-village-4');
    expect(s.powerStructure.publicLegitimacy.label).toBe('Legitimacy Crisis');
    expect(withSeatUnderCrisis(s.powerStructure)).toBe(s.powerStructure);
    expect(s.powerStructure.factions.find((f) => f.isGoverning).desc).toMatch(/fewer and fewer people accept their word/);
  });

  test('the stability under a crisis: a record carried from Contested (32) to Legitimacy Crisis is no longer "Stable"', () => {
    const out = settleRulerPlace(handRecord(32), PLACE_SEAMS);
    expect(out.powerStructure.publicLegitimacy.label).toBe('Legitimacy Crisis');
    expect(out.powerStructure.stability).toBe("Tense (the seat has lost the people's trust); the council sits each month");
  });

  // SLIPS POWER 2026-12-25: a rule that people put up with is accepted, so Tolerated keeps the twin; the tension's own form is Contested's
  test('the legitimacy tension: a record carried from Approved (62) to Tolerated keeps the twin, one that is Contested takes the tension\'s own form', () => {
    const [form, twin] = Object.entries(LEGITIMACY_HELD_TWINS)[1];
    const record = { ...handRecord(62), history: { currentTensions: [{ type: 'legitimacy_crisis', description: twin }] } };
    const out = settleRulerPlace(record, PLACE_SEAMS);
    expect(out.powerStructure.publicLegitimacy.label).toBe('Tolerated');
    expect(out.history.currentTensions[0].description).toBe(twin);
    const contested = settleRulerPlace({ ...handRecord(50), history: { currentTensions: [{ type: 'legitimacy_crisis', description: twin }] } }, PLACE_SEAMS);
    expect(contested.powerStructure.publicLegitimacy.label).toBe('Contested');
    expect(contested.history.currentTensions[0].description).toBe(form);
  });

  test('the standing sentences: every seam leaves a moved record a fixed point (a second run moves nothing)', () => {
    const once = settleRulerPlace(handRecord(32), PLACE_SEAMS);
    expect(json(settleRulerPlace(once, PLACE_SEAMS))).toBe(json(once));
    expect(PLACE_SEAMS.restand(once.powerStructure, once.powerStructure.publicLegitimacy, once)).toBe(once.powerStructure);
  });

  test('a record the pass does not move is the pass\'s own, equal to the byte', () => {
    const record = handRecord(42); // Contested, cut 10 to 32: still Contested
    const out = settleRulerPlace(record, PLACE_SEAMS);
    expect(out.powerStructure.publicLegitimacy.label).toBe('Contested');
    expect(json(out)).toBe(json(withRulerPlaceCut(record)));
    const first = { ...handRecord(42), powerStructure: { ...handRecord(42).powerStructure, factions: [{ faction: 'Town Council', isGoverning: true, power: 60 }] } };
    expect(settleRulerPlace(first, PLACE_SEAMS)).toBe(first);
  });
});
