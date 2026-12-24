/**
 * A CRISIS IS IN WHAT ITS PEOPLE WANT (crisisWants.js; the owner's yes of 2026-12-23): at a birth, after a crisis is added, and beside
 * another. The want leaves with its crisis, a want the maker wrote stays, and nobody whose secret betrays the place wants to save it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { STRESS_INSTITUTION_EFFECTS } from '../../../src/data/stressInstitutionEffects.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { CAST_WANTS, CRISIS_CAST_WANTS, castWantFactsOf, castWantOf } from '../../../src/domain/crisis/castWants.js';
import { isVoiceableWant } from '../../../src/domain/summary/tonightSheet.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { crisisSecretTestOf } from '../../../src/generators/people/goals.js';
import { layCrisisWants } from '../../../src/generators/people/crisisWants.js';

beforeAll(loadGenerationLawPayloads);

const CRISES = ['famine', 'plague_onset', 'mass_migration', 'monster_pressure', 'politically_fractured', 'succession_void', 'insurgency', 'slave_revolt',
  'religious_conversion', 'recently_betrayed', 'infiltrated', 'under_siege', 'occupied', 'wartime', 'indebted'];
const born = (settType, crises, seed) => JSON.parse(JSON.stringify(generateSettlementPipeline(
  { ...birthConfig({ settType, selectedStresses: crises, selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed, customContent: {} },
)));
const wantOf = (p) => p?.goal?.intent?.short;
const ofACrisis = (s) => s.npcs.filter((p) => wantOf(p)?.family === 'CRISIS');
const laidFor = (s, crisis) => ofACrisis(s).filter((p) => String(wantOf(p).kind).startsWith(`${crisis}:`));
const change = (s, step) => {
  const done = applyTownChange({ id: 'w', settlement: s }, step);
  expect(done.ok, JSON.stringify(step)).toBe(true);
  return done.town.settlement;
};

describe('the lines', () => {
  const rows = [CAST_WANTS, CRISIS_CAST_WANTS].flatMap((table) => Object.values(table).flat());
  test('each can be said after "Wants to", and no id stands twice', () => {
    expect(rows.length).toBeGreaterThan(80);
    expect(rows.filter((r) => !isVoiceableWant(r.text)).map((r) => r.id)).toEqual([]);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
  test('a line that says somebody holds the seat is no line of a place without a ruler, nor of the one who holds it', () => {
    const facts = { seatEmpty: false, forceStands: true, ofTheSeat: false };
    const asked = (over) => new Set(Array.from({ length: 60 }, (_, i) => castWantOf('leader', `p${i}`, 'insurgency', '', 'Reform Movement', { ...facts, ...over })));
    expect(asked({}).size).toBe(4);
    expect([...asked({ seatEmpty: true })]).toEqual(['win a say for people who have never had one.']);
    expect([...asked({ ofTheSeat: true })]).toEqual(['win a say for people who have never had one.']);
  });
  test('people who leave are not newcomers, and nothing is scarce where they go', () => {
    const leaving = castWantFactsOf({ stress: { type: 'mass_migration', migrationDirection: 'departures' }, institutions: [] });
    const said = Array.from({ length: 30 }, (_, i) => castWantOf('voice', `p${i}`, 'mass_migration', '', '', { ...leaving, leaving: true }));
    expect(new Set(said)).toEqual(new Set(CRISIS_CAST_WANTS['leaving.voice'].map((r) => r.text)));
    expect(castWantOf('lever', 'p1', 'mass_migration', '', '', { leaving: true })).toBe('');
  });
});

describe('at a birth', () => {
  test.each(CRISES)('%s: one to three people of a town want something because of it, no two the same', (crisis) => {
    const s = born('town', [crisis], `crisis-wants-${crisis}`);
    const who = ofACrisis(s);
    expect(who.length).toBeGreaterThan(0);
    expect(laidFor(s, crisis).length).toBeLessThanOrEqual(3);
    expect(new Set(who.map((p) => p.goal.short)).size).toBe(who.length);
    for (const p of laidFor(s, crisis)) {
      expect(isVoiceableWant(p.goal.short), p.goal.short).toBe(true);
      expect(p.goal.short, p.goal.short).toMatch(/^[A-Z][^{}]*\.$/);
    }
    // no roll: asked again, nobody's want moves
    expect(layCrisisWants(s)).toEqual([]);
  }, 60_000);

  test('nobody wants something because of a crisis that is not there', () => {
    const s = born('city', [], 'crisis-wants-calm');
    expect([s.stress].flat().filter(Boolean)).toEqual([]);
    expect(ofACrisis(s)).toEqual([]);
  }, 60_000);

  test('whoever should help the place through it, and betrays it in secret, wants not to be found out', () => {
    const s = born('town', ['famine'], 'crisis-wants-famine');
    const cast = [s.stress].flat().find((e) => e.type === 'famine').cast.roles.find((r) => ['brunt', 'lever'].includes(r.role) && r.kind === 'npc');
    const card = s.npcs.find((p) => p.id === cast.id);
    const alone = (secret) => {
      const one = structuredClone(s);
      one.npcs = one.npcs.map((p) => (p.id === card.id ? { ...p, secret, goal: { short: 'Learn a trade.', intent: { short: { family: 'PERSONALITY', kind: 'mastery', key: 'x', target: null } } } } : p));
      layCrisisWants(one);
      return wantOf(one.npcs.find((p) => p.id === card.id)).kind;
    };
    const row = STRESS_INSTITUTION_EFFECTS.famine.find((e) => e.secret && !/[{}]/.test(e.secret));
    const betrays = { what: row.secret, stakes: row.stakes };
    expect(crisisSecretTestOf(s)({ ...card, secret: betrays })).toBe(true);
    expect(alone(betrays)).toBe('famine:guilty');
    expect(alone({ what: 'Writes poems and shows them to nobody', stakes: 'A little pride.' })).toBe(`famine:${cast.role}`);
  }, 60_000);
});

describe('when the maker changes the settlement', () => {
  test('an added crisis is in what its people want and leaves with it; the wants of one that stands stay', () => {
    const calm = born('town', [], 'crisis-wants-change');
    const one = change(calm, { kind: 'add-crisis', type: 'indebted' });
    expect(laidFor(one, 'indebted').length).toBeGreaterThan(0);
    const both = change(one, { kind: 'add-crisis', type: 'famine' });
    const kept = laidFor(both, 'famine').map((p) => [p.id, p.goal.short]);
    expect(kept.length).toBeGreaterThan(0);
    const after = change(both, { kind: 'remove-crisis', type: 'indebted' });
    expect(laidFor(after, 'indebted')).toEqual([]);
    for (const [id, short] of kept) if (after.npcs.some((p) => p.id === id)) expect(after.npcs.find((p) => p.id === id).goal.short).toBe(short);
    expect(ofACrisis(change(after, { kind: 'remove-crisis', type: 'famine' }))).toEqual([]);
  }, 90_000);

  test('a want the maker wrote stays as it is', () => {
    const calm = born('town', [], 'crisis-wants-change');
    const first = laidFor(change(calm, { kind: 'add-crisis', type: 'famine' }), 'famine').find((p) => calm.npcs.some((q) => q.id === p.id));
    const written = structuredClone(calm);
    const card = written.npcs.find((p) => p.id === first.id);
    const { short: _dealt, ...intent } = card.goal.intent;
    card.goal = { ...card.goal, short: 'Find the cat.', intent };
    expect(change(written, { kind: 'add-crisis', type: 'famine' }).npcs.find((p) => p.id === first.id).goal.short).toBe('Find the cat.');
  }, 60_000);
});
