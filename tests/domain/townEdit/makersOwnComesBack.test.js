/**
 * WHAT WAS GIVEN OR STOOD COMES BACK WITH WHAT IT BELONGED TO (coherence, 2026-12-24): the name and the words its maker gave a power, the words and
 * the push of an institution, the ties and the goals of two whose institutions left together, the person who ruled. And nothing names a power that
 * has just left. Each case is a settlement on which it once went wrong.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { houseBackPointsOf } from '../../../src/domain/dossier/powerSupport.js';
import { itemMark, partAt } from '../../../src/domain/editKit/partFields.js';
import { peopleOfSize } from '../../../src/domain/townEdit/placeFit.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, config = {}) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3, ...config,
}, null, { seed, customContent: {} }));
/** The kinds whose own tests prove their lists another way. */
const LISTED_ELSEWHERE = ['rename-powers', 'choose-ruler', 'set-backs'];
/** Steps through the one door, one after another; none leaves a difference it does not list. */
const steps = (settlement, ...changes) => changes.reduce((s, change) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, change);
  expect(done.ok, `${change.kind}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  if (!LISTED_ELSEWHERE.includes(change.kind)) expect(unlistedDifferences(s, done.town.settlement, done.delta), change.kind).toEqual([]);
  return copy(done.town.settlement);
}, copy(settlement));
const out = (name) => ({ kind: 'remove-institution', name });
const back = (name) => ({ kind: 'add-institution', name });
const crisis = (what, type) => ({ kind: `${what}-crisis`, type });
const rules = (power) => ({ kind: 'choose-ruler', power });
const called = (from, to) => ({ kind: 'rename-powers', renames: [[from, to]] });
const grown = (size) => ({ kind: 'change-place', size, population: peopleOfSize(size).min + 7 });
const rowOf = (s, name) => s.powerStructure.factions.find((f) => f.faction === name);
const houseOf = (s, name) => s.institutions.find((i) => i.name === name);
const rulerOf = (s) => { const { faction } = s.powerStructure.factions.find((f) => f.isGoverning); return s.npcs.find((p) => (p.memberships ?? []).some((m) => m.power === faction && m.rank === 1))?.name; };
const WORDS = 'They meet on the third day, whatever the weather.';
const write = (row) => applyUserEdit(row, 'desc', WORDS, { editedAt: '2026-01-01T00:00:00.000Z' });
beforeAll(loadGenerationLawPayloads);

describe('a power that is away', () => {
  test('stands again by the name and with the words its maker gave it, when its institution comes back', () => {
    const s = forge('thorp', 'door-0');
    const plain = steps(s, out('Shepherd collective'));
    expect(rowOf(s, 'Merchants')).toBeTruthy();
    expect(rowOf(plain, 'Merchants'), 'the merchants leave with it').toBeUndefined();
    const named = steps(s, called('Merchants', 'The Red Table'));
    write(rowOf(named, 'The Red Table'));
    const away = steps(named, out('Shepherd collective'));
    expect(rowOf(away, 'The Red Table')).toBeUndefined();
    const again = steps(away, back('Shepherd collective'));
    expect(rowOf(again, 'Merchants')).toBeUndefined();
    expect(rowOf(again, 'The Red Table')).toEqual(rowOf(named, 'The Red Table'));
    expect(again.townPlaces?.powers, 'nothing is remembered of one that stands').toBeUndefined();
    // with no name of its maker's, their words alone
    write(rowOf(s, 'Merchants'));
    expect(rowOf(steps(s, out('Shepherd collective'), back('Shepherd collective')), 'Merchants').desc).toBe(WORDS);
  });

  test('is offered as the ruler under its maker\'s name, and rules again as they left it', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures([['town', 'leave-1'], ['town', 'leave-4'], ['village', 'leave-3'], ['city', 'leave-2']], ([size, seed]) => {
      const s = forge(size, seed);
      const first = s.powerStructure.governingName;
      const other = rulerChoicesOf(s).find((r) => !r.on).id;
      if (rowOf(steps(s, rules(other)), first)) return; // they stay without the seat
      seen += 1;
      const named = steps(s, called(first, 'The Red Table'));
      write(rowOf(named, 'The Red Table'));
      const away = steps(named, rules(other));
      const offered = rulerChoicesOf(away).map((r) => r.id);
      expect(offered, seed).toContain('The Red Table');
      expect(offered, seed).not.toContain(first);
      const again = steps(away, rules('The Red Table'));
      expect(rowOf(again, first), seed).toBeUndefined();
      expect(rowOf(again, 'The Red Table'), seed).toMatchObject({ desc: WORDS, formerNames: [first], isGoverning: true });
      expect(rulerOf(again), seed).toBe(rulerOf(named));
      // with no name of its maker's, their words alone
      const written = copy(s);
      write(rowOf(written, first));
      expect(rowOf(steps(written, rules(other), rules(first)), first), seed).toMatchObject({ desc: WORDS, isGoverning: true });
    }), 'a renamed power is offered as the ruler and rules again as its maker left it');
    expect(seen).toBeGreaterThan(0);
  });
});

describe('an institution that is out while something else changes', () => {
  test('has its maker\'s words again, at whatever size', () => {
    const s = forge('village', 'inst-2');
    write(houseOf(s, 'Mine'));
    const small = { kind: 'change-place', size: 'village', population: s.population };
    for (const changes of [[out('Mine'), back('Mine')], [grown('town'), out('Mine'), small, back('Mine')], [out('Mine'), grown('town'), back('Mine'), small]]) {
      expect(houseOf(steps(s, ...changes), 'Mine')?.desc, JSON.stringify(changes.map((c) => c.kind))).toBe(WORDS);
    }
  });

  test('gives to a power what its maker had it give, by the name that power bears now', () => {
    const s = forge('thorp', 'mk-0');
    const house = 'Shepherd collective';
    const [first, second] = houseBackPointsOf(s, house).listed;
    const pushed = steps(s, { kind: 'set-backs', house, split: houseBackPointsOf(s, house).listed.map((x) => [x, x === first ? 60 : x === second ? 40 : 0]) });
    const renamed = called(first, 'The Red Table');
    const stood = steps(pushed, renamed);
    const was = steps(pushed, out(house), renamed, back(house));
    expect(houseOf(was, house)._userEdits.backs).toEqual(houseOf(stood, house)._userEdits.backs);
    expect(houseBackPointsOf(was, house)).toEqual(houseBackPointsOf(stood, house));
    // and through a size
    expect(houseOf(steps(pushed, out(house), grown('hamlet'), back(house)), house)._userEdits.backs).toEqual(houseOf(pushed, house)._userEdits.backs);
  });

  test('two out: the ties, the goals and the secrets are as they were, whichever comes back first', () => {
    const s = forge('village', 'two-2');
    const [a, b] = ['Parish church', 'Ale house'];
    const people = (x) => x.npcs.map((p) => [p.id, p.goal, p.secret]).sort(([p], [q]) => (p < q ? -1 : 1));
    const ties = (x) => x.relationships.map((t) => [t.id, t.from, t.to, t.type]).sort(([p], [q]) => (p < q ? -1 : 1));
    for (const order of [[out(a), out(b), back(a), back(b)], [out(b), out(a), back(b), back(a)], [out(a), out(b), back(b), back(a)]]) {
      const again = steps(s, ...order);
      expect(ties(again)).toEqual(ties(s));
      expect(people(again)).toEqual(people(s));
    }
  });

  test('the person who ruled rules again, though an occupation or another ruler came and went meanwhile', () => {
    const s = forge('town', 'rul-4');
    const house = 'Town hall';
    const first = s.powerStructure.governingName;
    const other = rulerChoicesOf(s).find((r) => !r.on).id;
    for (const order of [
      [crisis('add', 'occupied'), out(house), crisis('remove', 'occupied'), back(house)],
      [out(house), crisis('add', 'occupied'), back(house), crisis('remove', 'occupied')],
      [out(house), rules(other), back(house), rules(first)],
      [rules(other), out(house), rules(first), back(house)],
    ]) expect(rulerOf(steps(s, ...order)), JSON.stringify(order.map((c) => c.kind))).toBe(rulerOf(s));
  });
});

test('no goal is made about a power that has just left', () => {
  let left = 0;
  expectNoSeedFailures(collectSeedFailures([['town', 'leave-16'], ['city', 'leave-11'], ['town', 'leave-1'], ['town', 'leave-4']], ([size, seed]) => {
    const s = forge(size, seed);
    const first = s.powerStructure.governingName;
    const after = steps(s, rules(rulerChoicesOf(s).find((r) => !r.on).id));
    if (rowOf(after, first)) return;
    left += 1;
    const standing = new Set(after.powerStructure.factions.map((f) => f.faction));
    const about = after.npcs.flatMap((p) => ['short', 'long'].map((k) => p.goal?.intent?.[k]?.target).filter((t) => t?.kind === 'power' && !standing.has(t.id)).map((t) => `${p.id}: ${t.id}`));
    expect(about, seed).toEqual([]);
  }), 'no goal is about a power that has left');
  expect(left).toBeGreaterThan(1);
});

test('the tie of two powers that both still stand keeps the words its maker wrote on it', () => {
  const s = forge('thorp', 'pw-0');
  const part = (t) => `item:powerStructure.factionRelationships:${itemMark(t.pair.join('|'))}`;
  let held = 0;
  expectNoSeedFailures(collectSeedFailures(['pw-0', 'pw-14', 'pw-60'], (seed) => {
    const town = seed === 'pw-0' ? s : forge(seed === 'pw-14' ? 'village' : 'thorp', seed);
    const ties = town.powerStructure.factionRelationships;
    for (const change of [crisis('add', 'famine'), crisis('add', 'under_siege'), ...(houseOf(town, 'Citizen militia') ? [] : [back('Citizen militia')])]) {
      const done = applyTownChange({ id: 'r', name: town.name, settlement: copy(town), dossier_edits: ties.map((t) => ({ part: part(t), field: ['narrative'], html: '<p>mine</p>' })) }, change);
      if (!done.ok) continue;
      const standing = new Set(done.town.settlement.powerStructure.factions.map((f) => f.faction));
      for (const t of ties.filter(({ pair }) => pair.every((p) => standing.has(p)))) { held += 1; expect(partAt(done.town.settlement, part(t)), `${seed} ${change.type ?? change.name}: ${t.pair}`).toBeTruthy(); }
    }
  }), 'the tie keeps the words its maker wrote');
  expect(held).toBeGreaterThan(3);
});

describe('a settlement forged before today\'s seat law', () => {
  test.each([['none', undefined], ['the second', 2]])('law %s: a crisis that comes and goes leaves it as it was, and another change between costs nobody', (_name, law) => {
    for (const [size, type] of [['town', 'famine'], ['village', 'occupied'], ['town', 'under_siege'], ['thorp', 'slave_revolt']]) {
      const s = forge(size, `before-${size}-${type}`, { _seatLawVersion: law });
      if (law === undefined) for (const home of [s.config, s._config]) if (home) delete home._seatLawVersion;
      expect(steps(s, crisis('add', type), crisis('remove', type)), `${size} ${type}`).toEqual(s);
      const name = ['Mint', 'Chandler', 'Barber'].find((x) => !houseOf(s, x) && applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, back(x)).ok);
      const between = steps(s, crisis('add', type), back(name), crisis('remove', type));
      expect(s.npcs.filter((p) => !between.npcs.some((q) => q.id === p.id)).map((p) => p.role), `${size} ${type}`).toEqual([]);
      expect(between._config.crisisWas, 'nothing is remembered of a crisis that is over').toBeUndefined();
      for (const p of between.npcs) expect((p.memberships ?? []).reduce((n, m) => n + (m.share ?? 0), 0), `${size} ${type} ${p.id}`).toBeLessThan(1.01);
    }
  });
});

test('a lord who rules a village rules the town it grows to, as the Gentry, and rules the village again as the Manor', () => {
  const s = forge('village', 'pw-2');
  expect(s.powerStructure.governingName).toBe('Manor');
  const town = steps(s, { kind: 'change-place', size: 'town', population: 2000 });
  expect(town.powerStructure.governingName).toBe('Gentry');
  expect(rowOf(town, 'Manor')).toBeUndefined();
  expect(rulerOf(town)).toBe(rulerOf(s));
  expect(town.npcs.flatMap((p) => p.memberships ?? []).filter((m) => m.power === 'Manor')).toEqual([]);
  expect(steps(town, { kind: 'change-place', size: 'village', population: s.population })).toEqual(s);
});
