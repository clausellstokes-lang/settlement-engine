/**
 * A MAKER'S NAMES ARE NO OBSTACLE TO A LATER STEP (SAMPLE CURES S1, 2026-12-23): whatever power the maker renamed and let rule, and whatever they
 * called its government, one step of every kind of the change pages works, and every name of theirs stays. Each power of three settlements.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { backingRowFor } from '../../../src/data/institutionBacking.js';
import { ALL_CATALOG_NAMES } from '../../../src/domain/institutions/institutionCategory.js';
import { sizesFromTown } from '../../../src/domain/townEdit/weightSizes.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';
import { oneStepOfEach } from './oneStepOfEach.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: ['under_siege'] }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
/** One step through the one door: what it did, or why it could not. */
const step = (s, c) => applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, c);
const must = (s, c) => {
  const done = step(s, c);
  expect(done.ok, `${c.kind}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true);
  return done.town.settlement;
};
const HERS = 'The Lantern Company';
const RULE = 'The Open Hall';
beforeAll(loadGenerationLawPayloads);

/** The powers of a settlement by name. */
const rowsOf = (s) => s.powerStructure.factions.map((f) => f.faction);
/** What one step of every kind does to the two names the maker gave: nothing, or the lines that say what. `was` is the power's own name. */
function stepsLosing(named, plain, was) {
  const lost = [];
  const rules = named.powerStructure.governingName === HERS;
  for (const change of oneStepOfEach(named)) {
    const done = step(named, change);
    if (!done.ok) { lost.push(`${was}: ${change.kind}: ${done.code} ${JSON.stringify(done.detail ?? null)}`); continue; }
    const after = done.town.settlement; const { seat, government, governingName } = after.powerStructure;
    const choosesAnother = change.kind === 'choose-ruler' || change.kind === 'choose-government';
    // a power may leave with the step as it leaves where nobody renamed it: the Elders and the Officials with the seat, another with what it stood on
    const leaves = () => (rules && choosesAnother) || !rowsOf(must(plain, JSON.parse(JSON.stringify(change).replaceAll(HERS, was)))).includes(was);
    if (!rowsOf(after).includes(HERS) && !leaves()) lost.push(`${was}: ${change.kind}: the name is gone`);
    if (rowsOf(after).includes(was)) lost.push(`${was}: ${change.kind}: the old name is back`);
    if (rules && change.kind !== 'choose-ruler' && governingName !== HERS) lost.push(`${was}: ${change.kind}: ${governingName} rules`);
    // a council of a crisis leaves with its crisis, and the government that stood before it stands again
    if (!choosesAnother && change.kind !== 'rename-government' && government !== RULE && !(change.kind === 'remove-crisis' && !seat.crisis)) lost.push(`${was}: ${change.kind}: the government is ${government}`);
  }
  return lost;
}

describe.each([['hamlet', 'renamed-a'], ['town', 'renamed-b'], ['city', 'renamed-c']])('a %s', (size, seed) => {
  test('each power, renamed and let rule under a government renamed: every step works, and both names stay', () => {
    const s = forge(size, seed);
    const powers = rowsOf(s);
    expect(powers.length).toBeGreaterThan(2);
    const lost = [];
    let ruled = 0;
    for (const power of [...powers, ...rulerChoicesOf(s).map((r) => r.id).filter((id) => !powers.includes(id))]) {
      const seated = rulerChoicesOf(s).some((r) => r.id === power && !r.on) ? must(s, { kind: 'choose-ruler', power }) : s;
      const named = must(must(seated, { kind: 'rename-powers', renames: [[power, HERS]] }), { kind: 'rename-government', to: RULE });
      ruled += Number(named.powerStructure.governingName === HERS);
      lost.push(...stepsLosing(named, seated, power));
      // renamed first and seated then, as a maker may do it the other way about
      const before = powers.includes(power) ? must(s, { kind: 'rename-powers', renames: [[power, HERS]] }) : null;
      if (before && rulerChoicesOf(before).some((r) => r.id === HERS && !r.on)) {
        const after = step(must(before, { kind: 'choose-ruler', power: HERS }), oneStepOfEach(s)[0]);
        if (!after.ok || after.town.settlement.powerStructure.governingName !== HERS) lost.push(`${power}: renamed first: ${after.code}`);
      }
    }
    expect(ruled).toBeGreaterThan(2);
    expect(lost).toEqual([]);
  }, 240_000);
});

describe('a power that stands on something', () => {
  test('an institution\'s own, too big for the place, keeps its name through the next step', () => {
    const bare = copy(generateSettlementPipeline({ settType: 'village', terrainOverride: 'plains', tradeRouteAccess: 'road', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'weight-seam-1', customContent: {} })); // born before the grid's law
    const big = ALL_CATALOG_NAMES.filter((name) => Number(sizesFromTown(name, bare.tier)?.above) >= 2 && Number(backingRowFor(name)?.weight) > 0);
    const s = big.slice(0, 12).map((name) => step(bare, { kind: 'add-institution', name, keepApart: true })).find((done) => done.ok && done.town.settlement.powerStructure.factions.some((f) => f.own))?.town.settlement;
    expect(s, 'an institution with a power of its own').toBeTruthy();
    const own = s.powerStructure.factions.find((f) => f.own);
    const named = must(s, { kind: 'rename-powers', renames: [[own.faction, HERS]] });
    for (const change of [{ kind: 'add-institution', name: 'Glassblower' }, { kind: 'add-crisis', type: 'famine' }, { kind: 'remove-person', id: s.npcs[0].id }]) {
      expect([change.kind, rowsOf(must(named, change)).filter((n) => [HERS, own.faction].includes(n))]).toEqual([change.kind, [HERS]]);
    }
    expect(rowsOf(must(named, { kind: 'remove-institution', name: own.institution })).filter((n) => [HERS, own.faction].includes(n))).toEqual([]);
  }, 120_000);

  test('one the sliders alone raised keeps its name through the next step', () => {
    let s = null; let raised = '';
    for (let n = 0; n < 6 && !s; n += 1) {
      const t = forge('village', `renamed-slid-${n}`);
      for (const { name: house } of t.institutions) {
        const at = offeredPointsOf(t, house); const target = at?.listed.find((name) => !rowsOf(t).includes(name));
        if (!target) continue;
        const now = must(t, { kind: 'set-backs', house, split: at.listed.map((name) => [name, name === target ? 100 : 0]) });
        if (rowsOf(now).includes(target)) { s = now; raised = target; break; }
      }
    }
    expect(raised).toBeTruthy();
    const named = must(must(s, { kind: 'rename-powers', renames: [[raised, HERS]] }), { kind: 'rename-government', to: RULE });
    expect(stepsLosing(named, s, raised)).toEqual([]);
  }, 120_000);
});

describe('a power a crisis raised', () => {
  test('keeps the name its maker gave when an institution is added, taken out, or another crisis leaves', () => {
    const lost = []; let asked = 0;
    for (const [size, crises] of [['thorp', ['mass_migration', 'indebted']], ['village', ['indebted', 'religious_conversion', 'famine']]]) {
      const s = copy(generateSettlementPipeline({ ...birthConfig({ settType: size, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3 }, null, { seed: 'crisis-renamed', customContent: {} }));
      const house = s.institutions[0].name;
      for (const power of rowsOf(s)) {
        const named = must(s, { kind: 'rename-powers', renames: [[power, HERS]] });
        for (const change of [{ kind: 'add-institution', name: 'Market square' }, { kind: 'remove-institution', name: house }, ...crises.map((type) => ({ kind: 'remove-crisis', type }))]) {
          const plain = rowsOf(must(s, change)); const now = rowsOf(must(named, change));
          asked += Number(plain.includes(power));
          if (now.includes(power) || now.includes(HERS) !== plain.includes(power)) lost.push(`${size}: ${power}: ${change.kind} ${change.type ?? change.name}: ${now.join(', ')}`);
        }
      }
    }
    expect(asked).toBeGreaterThan(10);
    expect(lost).toEqual([]);
  }, 120_000);
});

describe('a government a maker chose', () => {
  test.each(['thorp', 'hamlet', 'village', 'town'])('%s: an institution that would give the seat to another power is added, and the seat stays', (size) => {
    const s = forge(size, 'house-of-another');
    const { id } = governmentChoicesOf(s).filter((g) => !g.on).at(-1);
    const chosen = must(s, { kind: 'choose-government', name: id });
    for (const name of ['Noble governor', 'Royal seat', 'Merchant oligarchy']) {
      const done = step(chosen, { kind: 'add-institution', name });
      expect([name, done.ok, done.detail ?? done.code ?? null]).toEqual([name, true, null]);
      expect(done.town.settlement.powerStructure.seat.name).toBe(chosen.powerStructure.seat.name);
    }
  }, 120_000);
});
