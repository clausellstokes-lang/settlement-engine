/**
 * THE PAST BEFORE THE GOVERNMENT (the governments, TWO 4 and ruling R-11): the great events asked for just before the
 * one roll are the same events the finished town prints; a history reroll keeps what a stored reason names; a siege
 * says whether it held.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline, regenHistoryPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { pastBeforeTheGovernment } from '../../src/generators/history/pastBeforeTheGovernment.js';
import { SIEGE_ENDINGS, siegeEndingOf, withSiegeEndings } from '../../src/generators/history/siegeEnding.js';
import { generateHistory } from '../../src/generators/historyGenerator.js';
import { eventOfReason, eventsTheSeatNames, pastReasonsOf } from '../../src/domain/seat/pastReasons.js';
import { getActiveRng, setActiveRng, clearActiveRng } from '../../src/kernel/rngContext.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ROUTES = ['road', 'river', 'port', 'crossroads', 'isolated'];
const STRESSES = [null, 'under_siege', 'plague_onset', 'occupied', 'wartime'];

const factsOfEvent = (e) => [e.templateType ?? null, e.name, e.severity, e.yearsAgo].join('|');

/** Forge one place; ask for the past right after the last economy, as the deciding pass does. */
function forge(i) {
  const tier = TIERS[i % TIERS.length];
  const stress = STRESSES[Math.floor(i / 6) % STRESSES.length];
  const config = {
    settType: tier, tradeRouteAccess: ROUTES[i % ROUTES.length], magicExists: true, priorityMagic: (i * 37) % 101,
    ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}),
  };
  let past = null; let ctxAt = null;
  const settlement = generateSettlementPipeline(config, null, {
    seed: `past-before-${i}`,
    onStep: (name, ctx) => {
      if (name !== 'powerEconomyReconcilePass') return;
      const before = getActiveRng();
      past = pastBeforeTheGovernment({
        seed: ctx._seed, tier: ctx.tier, config: ctx.effectiveConfig, institutions: ctx.institutions,
        economicState: ctx.economicState, powerStructure: ctx.powerStructure, generationContext: ctx.generationContext,
      });
      expect(getActiveRng()).toBe(before);
      ctxAt = { tier: ctx.tier, config: { ...ctx.effectiveConfig, _seed: ctx._seed }, institutions: [...ctx.institutions], economicState: ctx.economicState, powerStructure: ctx.powerStructure, generationContext: ctx.generationContext };
    },
  });
  return { settlement, past, ctxAt };
}

const PLACES = Array.from({ length: 90 }, (_, i) => forge(i));

describe('the past asked for before the government', () => {
  test('is, event for event, the past the finished town prints', () => {
    let events = 0;
    for (const { settlement, past } of PLACES) {
      const printed = settlement.history.historicalEvents.filter((e) => !e.ancientRuin).map(factsOfEvent);
      expect(past.events.map(factsOfEvent)).toEqual(printed);
      events += printed.length;
    }
    expect(events).toBeGreaterThan(100);
  });

  test('stays the same when a government house changes after it, because both read the houses of that moment', () => {
    let moved = 0;
    for (const { past, ctxAt } of PLACES) {
      const swapped = ctxAt.institutions.filter((h) => h.category !== 'Government');
      if (swapped.length !== ctxAt.institutions.length) moved += 1;
      const previous = setActiveRng(createPRNG(ctxAt.config._seed).fork('generateNarratives'));
      try {
        const history = generateHistory(ctxAt.tier, ctxAt.config, swapped, null, ctxAt.economicState, ctxAt.powerStructure, ctxAt.generationContext, past);
        expect(history.historicalEvents.map(factsOfEvent)).toEqual(past.events.map(factsOfEvent));
      } finally { clearActiveRng(previous); }
    }
    expect(moved).toBeGreaterThan(20);
  });
});

describe('the reasons of the past', () => {
  const events = [
    { templateType: 'tyranny', severity: 'catastrophic', yearsAgo: 180 },
    { templateType: 'tyranny', severity: 'major', yearsAgo: 26 },
    { templateType: 'external_threat', severity: 'catastrophic', yearsAgo: 12 },
    { templateType: 'wild_magic', severity: 'minor', yearsAgo: 9 },
    { templateType: 'magical_controversy', severity: 'major', yearsAgo: 70 },
    { templateType: 'tyranny', severity: 'major', yearsAgo: 1, campaignEra: true },
  ];
  test('the nearest event of each kind; a siege that did not hold and a small disaster say nothing', () => {
    expect(pastReasonsOf(events)).toEqual([
      { key: 'tyranny', years: 26, type: 'tyranny' },
      { key: 'magic_disaster', years: 70, type: 'magical_controversy' },
    ]);
    expect(pastReasonsOf([{ templateType: 'external_threat', severity: 'major', yearsAgo: 30 }]))
      .toEqual([{ key: 'siege_held', years: 30, type: 'external_threat' }]);
    expect(pastReasonsOf(undefined)).toEqual([]);
  });
  test('a reason whose event the town does not print finds none', () => {
    expect(eventOfReason(events, { key: 'tyranny', years: 26 })).toBe(events[1]);
    expect(eventOfReason(events, { key: 'tyranny', years: 27 })).toBeNull();
    expect(eventOfReason(events, { key: 'port' })).toBeNull();
  });
  test('Reroll history keeps the event a stored reason names, and moves nothing where none is named', () => {
    let kept = 0;
    for (const { settlement } of PLACES) {
      const reason = pastReasonsOf(settlement.history.historicalEvents)[0];
      if (!reason) continue;
      const plain = regenHistoryPipeline(settlement, settlement.config, { seed: 'again' }).history;
      const named = { ...settlement, powerStructure: { ...settlement.powerStructure, seat: { why: { seat: null, way: [{ key: reason.key, years: reason.years }] } } } };
      expect(eventsTheSeatNames(named)).toHaveLength(1);
      const { history } = regenHistoryPipeline(named, settlement.config, { seed: 'again' });
      expect(eventOfReason(history.historicalEvents, reason)).toEqual(eventsTheSeatNames(named)[0]);
      expect(history.age).toBeGreaterThanOrEqual(reason.years);
      expect(history.founding.age).toBe(history.age);
      expect(history.eventsTimeline).toHaveLength(history.historicalEvents.length);
      expect(history.historicalEvents.filter((e) => e.templateType === reason.type)).toHaveLength(1);
      expect(regenHistoryPipeline({ ...settlement, powerStructure: { ...settlement.powerStructure, seat: { why: null } } }, settlement.config, { seed: 'again' }).history).toEqual(plain);
      kept += 1;
    }
    expect(kept).toBeGreaterThan(5);
  });
});

describe('a siege says whether it held (R-11)', () => {
  test('by its severity alone', () => {
    const at = (severity) => ({ templateType: 'external_threat', severity });
    expect(siegeEndingOf(at('major'), true)).toBe(SIEGE_ENDINGS.major.walled);
    expect(siegeEndingOf(at('catastrophic'), true)).toBe(SIEGE_ENDINGS.catastrophic.walled);
    expect(siegeEndingOf(at('major'), false)).toBe('The siege came, and the town held');
    expect(siegeEndingOf({ templateType: 'tyranny', severity: 'major' }, true)).toBeNull();
  });
  test('a place of an older law keeps its text, byte for byte', () => {
    const timeline = [{ templateType: 'external_threat', severity: 'major', description: 'Word came', yearsAgo: 3 }];
    expect(withSiegeEndings(timeline, {}, [])).toBe(timeline);
    expect(withSiegeEndings(timeline, { _seatLawVersion: 2 }, [])).toBe(timeline);
    for (const { settlement } of PLACES) expectAbsentWithAnchor(JSON.stringify(settlement.history), 'The siege came, and', '"historicalEvents"');
  });
});
