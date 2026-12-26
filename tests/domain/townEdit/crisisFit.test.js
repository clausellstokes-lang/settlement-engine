// TOWN FIT 2, unit F6: THE CRISES A MAKER PICKS FROM (src/domain/townEdit/crisisFit.js, crisisChoices.js).
// H1: nothing here draws or changes the town (a deep-frozen town; a source of chance that fails when asked; Math.random
// made to fail). H2: every crisis the simulator gave a town by its own rules fits that town without it, over the
// fourteen towns of AMEND 1's scripts, one town of each size, and twelve towns that hold crises. H3: nothing is left
// out of the list for not fitting. Each kind of reason, and each thing that brings a held crisis back, on a town built
// for it.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import {
  crisisFit, crisesHeld, CRISIS_REASON_CODES, CRISIS_RETURN_CODES,
} from '../../../src/domain/townEdit/crisisFit.js';
import { crisisChoices } from '../../../src/domain/townEdit/crisisChoices.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { crisisNoteFor } from '../../../src/domain/crisis/crisisHooks.js';

const AMEND_TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));
const ONE_OF_EACH_SIZE = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((settType, i) => ({
  seed: `town-fit-size-${i}`,
  config: { settType, culture: 'germanic', monsterThreat: 'frontier' },
}));
// Twelve towns that hold crises (found by a scratch scan of 300 towns: two with two crises, an isolated thorp's
// famine, the one crisis of the size gate under the grim profile, and eight more kinds).
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ROUTES = ['road', 'isolated', 'river', 'port', 'crossroads', 'mountain_pass'];
const THREATS = ['heartland', 'frontier', 'plagued', 'moderate'];
const CRISIS_TOWNS = [6, 43, 58, 160, 289, 151, 61, 108, 35, 166, 244, 95].map((i) => ({
  seed: `scan-${i}`,
  config: {
    settType: SIZES[i % 6], tradeRouteAccess: ROUTES[Math.floor(i / 6) % 6], monsterThreat: THREATS[Math.floor(i / 36) % 4],
    culture: 'germanic', ...(i % 5 === 0 ? { contentProfile: 'grim' } : {}),
  },
}));
const forge = ({ seed, config }) => generateSettlementPipeline(config, null, { seed, customContent: {} });

/** A town built for a reason: the saved record's shape, with only what the crisis fit reads. */
function town(tier, stress = [], config = {}) {
  return {
    tier,
    population: 900,
    config: { tradeRouteAccess: 'road', contentProfile: 'grounded', ...config },
    stress: stress.map((s) => (typeof s === 'string' ? { type: s } : s)),
  };
}
const codes = (result) => result.reasons.map((r) => r.code);
const stressOf = (record) => (Array.isArray(record.stress) ? record.stress : record.stress ? [record.stress] : []);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('H2: every crisis the simulator gave by its rules fits the town without it', () => {
  let asked = 0;
  it.each([...AMEND_TOWNS, ...ONE_OF_EACH_SIZE, ...CRISIS_TOWNS].map((t) => [t.seed, t]))('%s', (_seed, spec) => {
    const record = forge(spec);
    const drawn = stressOf(record).filter((entry) => entry.source !== 'forced');
    const misfits = drawn
      .map((entry) => crisisFit({ ...record, stress: stressOf(record).filter((e) => e !== entry) }, entry.type))
      .filter((fit) => !fit.fits);
    asked += drawn.length;
    expect(misfits).toEqual([]);
  });
  it('the towns held crises to ask (not an empty proof)', () => {
    expect(asked).toBeGreaterThanOrEqual(14);
  });
});

describe('H1: nothing here draws or changes the town', () => {
  it('asks no source of chance and leaves a deep-frozen town as it was', () => {
    const record = forge(CRISIS_TOWNS[2]);
    const before = JSON.stringify(record);
    deepFreeze(record);
    const rng = { random: () => { throw new Error('asked for chance'); }, chance: () => { throw new Error('asked for chance'); } };
    vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random asked'); });
    for (const type of Object.keys(STRESS_TYPE_MAP)) crisisFit(record, type, { rng });
    crisesHeld(record);
    crisisChoices(record, { search: 'the' });
    expect(JSON.stringify(record)).toBe(before);
  });
});

describe('H3: the list leaves out nothing for not fitting', () => {
  it('offers every crisis the town does not have, in the Compendium\'s order, misfits with their reasons', () => {
    const village = town('village', ['famine', 'indebted']);
    const list = crisisChoices(village);
    const expected = Object.keys(STRESS_TYPE_MAP).filter((t) => t !== 'famine' && t !== 'indebted');
    expect(list.rows.map((r) => r.type)).toEqual(expected);
    expect(list.count).toBe(13);
    const misfits = list.rows.filter((r) => !r.fit.fits);
    expect(misfits.length).toBe(13);
    expect(misfits.every((r) => r.fit.reasons.length > 0)).toBe(true);
  });
  it('each row\'s facts are the Compendium\'s and its fit is crisisFit\'s', () => {
    const record = forge(AMEND_TOWNS[4]);
    for (const row of crisisChoices(record).rows) {
      const data = STRESS_TYPE_MAP[row.type];
      expect(row.label).toBe(data.label);
      // R1 CRISIS, class 16 (2026-12-25): the siege's note names only the ways in that this town has, as its page will
      if (row.type !== 'under_siege') expect(row.note).toBe(data.viabilityNote);
      else expect(row.note).toBe(crisisNoteFor(record, { viabilityNote: data.viabilityNote }));
      expect(row.hook).toBe(data.crisisHook);
      expect(row.fit).toEqual(crisisFit(record, row.type));
    }
  });
  it('the search narrows by the name, the note or the line at the table, as the page does', () => {
    const rows = (search) => crisisChoices(town('town'), { search }).rows.map((r) => r.type);
    expect(rows('famine')).toEqual(['famine']);
    expect(rows('  FAMINE ')).toEqual(['famine']);
    expect(rows('requisition')).toEqual(['wartime']);
    expect(rows('no such words')).toEqual([]);
    expect(rows('').length).toBe(15);
  });
});

describe('each kind of reason, on a town built for it', () => {
  it('not in the catalogue', () => {
    expect(crisisFit(town('town'), 'dragon_tax')).toEqual({ type: 'dragon_tax', fits: false, reasons: [{ code: 'not-in-catalogue' }] });
  });
  it('already held', () => {
    expect(codes(crisisFit(town('town', ['famine']), 'famine'))).toEqual(['already-held']);
  });
  it('the size gate: the one crisis that needs a town or larger', () => {
    const gated = Object.entries(STRESS_TYPE_MAP).filter(([, d]) => d.requiresTier).map(([t]) => t);
    expect(gated.length).toBe(1);
    const fit = crisisFit(town('village', [], { contentProfile: 'grim' }), gated[0]);
    expect(fit.reasons).toEqual([{ code: 'needs-size', townSize: 'village', needs: 'town' }]);
    expect(crisisFit(town('town', [], { contentProfile: 'grim' }), gated[0]).fits).toBe(true);
  });
  it('crises chosen in the settings: the roll is not made, but an isolated hamlet\'s famine still joins', () => {
    const chose = { intendedStressTypes: ['wartime'] };
    expect(crisisFit(town('town', [{ type: 'wartime', source: 'forced' }], chose), 'plague_onset').reasons)
      .toEqual([{ code: 'settings-chose', chosen: ['wartime'] }]);
    expect(codes(crisisFit(town('town', [], { selectedStressesRandom: false, selectedStresses: [] }), 'famine'))).toEqual(['settings-chose']);
    expect(crisisFit(town('hamlet', [{ type: 'wartime', source: 'forced' }], { ...chose, tradeRouteAccess: 'isolated' }), 'famine').fits).toBe(true);
  });
  it('two drawn crises are the most; the maker\'s own are not counted; an isolated hamlet\'s famine joins beyond', () => {
    expect(crisisFit(town('town', ['wartime', 'indebted']), 'famine').reasons).toEqual([{ code: 'count-full', held: 2, most: 2 }]);
    expect(crisisFit(town('town', ['wartime']), 'famine').fits).toBe(true);
    expect(crisisFit(town('town', ['wartime', { type: 'indebted', source: 'forced' }]), 'famine').fits).toBe(true);
    expect(crisisFit(town('hamlet', ['wartime', 'indebted'], { tradeRouteAccess: 'isolated' }), 'famine').fits).toBe(true);
    expect(crisisFit(town('hamlet', ['wartime', 'famine'], { tradeRouteAccess: 'isolated' }), 'indebted').fits).toBe(true);
    expect(codes(crisisFit(town('hamlet', ['wartime', 'indebted'], { tradeRouteAccess: 'isolated' }), 'plague_onset'))).toEqual(['count-full']);
  });
  it('the theme profile: refused where the profile shuts its topic, fitting under grim', () => {
    const gated = Object.entries(STRESS_TYPE_MAP).filter(([, d]) => d.requiresTier).map(([t]) => t)[0];
    const fit = crisisFit(town('town'), gated);
    expect(codes(fit)).toEqual(['theme']);
    expect(fit.reasons[0].profile).toBe('grounded');
    expect(fit.reasons[0].topics.length).toBeGreaterThan(0);
    const themed = Object.keys(STRESS_TYPE_MAP).filter((t) => !crisisFit(town('town'), t).fits);
    expect(themed).toEqual([gated]);
    expect(Object.keys(STRESS_TYPE_MAP).filter((t) => !crisisFit(town('town', [], { contentProfile: 'heroic' }), t).fits)).toEqual([gated]);
    expect(Object.keys(STRESS_TYPE_MAP).every((t) => crisisFit(town('town', [], { contentProfile: 'grim' }), t).fits)).toBe(true);
  });
  it('the codes are listed in order', () => {
    const fit = crisisFit(town('village', ['famine', 'wartime', 'indebted']), Object.entries(STRESS_TYPE_MAP).find(([, d]) => d.requiresTier)[0]);
    expect(codes(fit)).toEqual(CRISIS_REASON_CODES.filter((c) => codes(fit).includes(c)));
    expect(codes(fit)).toEqual(['needs-size', 'count-full', 'theme']);
  });
});

describe('the crises a town holds, and what brings each back', () => {
  it('a drawn crisis of a town on a road: nothing of the town brings it back', () => {
    expect(crisesHeld(town('town', ['wartime']))).toEqual([{ type: 'wartime', inCatalogue: true, forced: false, returns: [] }]);
  });
  it('chosen in the settings; added by an event; an isolated thorp\'s famine', () => {
    const chosen = crisesHeld(town('town', [{ type: 'wartime', source: 'forced' }], { intendedStressTypes: ['wartime'] }));
    expect(chosen).toEqual([{ type: 'wartime', inCatalogue: true, forced: true, returns: [{ code: 'chosen-in-settings' }] }]);
    const authored = crisesHeld(town('town', [{ type: 'occupied' }], { stressorEdits: { added: [{ type: 'occupied' }] } }));
    expect(authored[0].returns).toEqual([{ code: 'authored-event' }]);
    expect(authored[0].forced).toBe(true);
    const isolated = crisesHeld(town('thorp', ['famine'], { tradeRouteAccess: 'isolated' }));
    expect(isolated[0].returns).toEqual([{ code: 'brought-by-isolation', townSize: 'thorp', route: 'isolated', byDraw: true }]);
    expect(crisesHeld(town('village', ['famine'], { tradeRouteAccess: 'isolated' }))[0].returns).toEqual([]);
  });
  it('a crisis not in the catalogue is listed as such; a town with none holds none', () => {
    expect(crisesHeld(town('town', [{ type: 'dragon_tax' }]))[0].inCatalogue).toBe(false);
    expect(crisesHeld({ tier: 'town', config: {}, stress: null })).toEqual([]);
  });
  it('a forged isolated thorp\'s famine is brought by its isolation', () => {
    const record = forge(CRISIS_TOWNS[0]);
    const held = crisesHeld(record);
    expect(held.map((h) => h.type)).toEqual(['famine']);
    expect(held[0].returns.map((r) => r.code)).toEqual(['brought-by-isolation']);
    expect(CRISIS_RETURN_CODES).toContain('brought-by-isolation');
  });
});
