/**
 * A POWER THAT LEFT THE LIST IS NAMED NO MORE (SAMPLE CURES S2, 2026-12-23). Whatever step made it leave, at the step's end nobody is a member
 * of it, a person's other shares close up to one, and no line of the record names it as a power of the place; a conflict with it ends, or
 * passes to the new holder of the seat (the chair's word on R82, 2026-12-25).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises = []) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (s, c) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, c); expect(done.ok, `${c.kind}: ${done.code}`).toBe(true); return done; };
const rowsOf = (s) => s.powerStructure.factions.map((f) => f.faction);
/** Every place of a value that says the name as whole words. */
const saying = (value, re, at = '') => (typeof value === 'string' ? (re.test(value) ? [`${at}: ${value}`] : [])
  : value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => saying(v, re, `${at}.${k}`)) : []);
/** What of the record still holds a power as one of the place: the history, the receipts, the settings and the conflicts have their own rules, and `townPlaces` is what the
 * settlement remembers, so that the same people and words return with a power that comes back; no page and no shared copy is given it (`publicSafe.js`). */
const held = (s, power) => {
  const { history: _h, generationCoherenceReceipt: _g, simulationTrace: _t, config: _c, _config, conflicts: _q, townPlaces: _m, ...rest } = s;
  const { conflicts: _p, seat: _s, ...powers } = rest.powerStructure;
  return saying({ ...rest, powerStructure: powers }, new RegExp(`(?<![\\p{L}\\p{N}])${power.replace(/^The /, '')}(?![\\p{L}\\p{N}])`, 'u'));
};
const sharesOf = (p) => Math.round(p.memberships.reduce((n, m) => n + m.share, 0) * 1000) / 1000;
/** The people of `was` who had a share in the power hold one whole again, or nothing. */
const closedUp = (was, now, power) => {
  const theirs = was.npcs.filter((p) => p.memberships?.some((m) => m.power === power && m.share > 0)).map((p) => now.npcs.find((n) => n.id === p.id)).filter(Boolean);
  expect(theirs.filter((p) => p.memberships.length && sharesOf(p) !== 1).map((p) => [p.name, p.memberships])).toEqual([]);
};
beforeAll(loadGenerationLawPayloads);

/** A settlement where the plain holder rules, of these seeds the first where `also` is so. */
function plainRuled(size, plain, crises, also = () => true) {
  for (let n = 0; n < 40; n += 1) {
    let s = forge(size, `gone-lines-${n}`, crises);
    if (s.powerStructure.governingName !== plain) {
      if (!rulerChoicesOf(s).some((r) => r.id === plain && !r.on)) continue;
      s = change(s, { kind: 'choose-ruler', power: plain }).town.settlement;
    }
    if (also(s)) return s;
  }
  throw new Error(`no ${size} under the ${plain}`);
}

describe('the Elders and the Officials leave with the seat', () => {
  test.each([['hamlet', 'Elders', []], ['village', 'Elders', ['famine']], ['town', 'Officials', ['under_siege']], ['city', 'Officials', []]])('a %s: the %s, whoever is chosen after them', (size, plain, crises) => {
    const s = plainRuled(size, plain, crises, (t) => t.npcs.some((p) => p.memberships?.some((m) => m.power === plain)));
    const others = rulerChoicesOf(s).filter((r) => !r.on);
    expect(others.length).toBeGreaterThan(1);
    for (const { id: power } of others) {
      const after = change(s, { kind: 'choose-ruler', power }).town.settlement;
      expectPresentThenAbsent(rowsOf(s), rowsOf(after), plain);
      expect([power, held(after, plain)]).toEqual([power, []]);
      expect(after.npcs.map((p) => p.id)).toEqual(s.npcs.map((p) => p.id));
      expect(after.powerStructure.factions.filter((f) => !f.desc).map((f) => f.faction)).toEqual(s.powerStructure.factions.filter((f) => !f.desc).map((f) => f.faction));
      closedUp(s, after, plain);
      // SET TO THE CHAIR'S WORD ON R82 (2026-12-25; it held "a conflict keeps the power, by its name alone"): a conflict ends when one of its
      // parties is no longer a power of the place (the plain holder, or a power of the working that left with it), or passes to the new
      // holder of the seat with its matter; every conflict between two powers that are still listed stands as it stood
      const listed = new Set(after.powerStructure.factions.map((f) => f.faction));
      expect(after.conflicts.filter((c) => !c.parties.every((name) => listed.has(name))), power).toEqual([]);
      expect(after.conflicts.filter((c) => !c.parties.includes(power) || s.conflicts.some((x) => JSON.stringify(x) === JSON.stringify(c))), power).toEqual(s.conflicts.filter((c) => c.parties.every((name) => listed.has(name))));
      for (const c of after.conflicts.filter((x) => !s.conflicts.some((y) => JSON.stringify(y) === JSON.stringify(x)))) {
        const old = s.conflicts.find((x) => x.issue === c.issue);
        expect([old?.parties.map((name) => (name === plain ? power : name)), old?.stakes, old?.intensity], `${power}: ${c.issue}`).toEqual([c.parties, c.stakes, c.intensity]);
      }
      expect(after.powerStructure.conflicts, power).toEqual(after.conflicts);
    }
  }, 120_000);

  test('a person of several powers keeps the others, their shares closed up to one', () => {
    const s = plainRuled('town', 'Officials', [], (t) => ['Merchants', 'Artisans'].every((power) => rowsOf(t).includes(power)));
    const at = s.npcs.findIndex((p) => p.memberships?.length);
    s.npcs[at].memberships = [['Officials', 0.4], ['Merchants', 0.36], ['Artisans', 0.24]].map(([power, share]) => ({ power, rank: null, share, veiled: false }));
    const after = change(s, { kind: 'choose-ruler', power: rulerChoicesOf(s).find((r) => !r.on && !['Merchants', 'Artisans'].includes(r.id)).id }).town.settlement;
    expect(after.npcs[at].memberships.map((m) => [m.power, m.share])).toEqual([['Merchants', 0.6], ['Artisans', 0.4]]);
  });

  test('seated again, they have a first person', () => {
    const s = plainRuled('village', 'Elders', []);
    const power = rulerChoicesOf(s).find((r) => !r.on).id;
    const back = change(change(s, { kind: 'choose-ruler', power }).town.settlement, { kind: 'choose-ruler', power: 'Elders' }).town.settlement;
    expect(back.npcs.filter((p) => p.memberships?.some((m) => m.power === 'Elders' && m.rank === 1)).length).toBe(1);
  });

  test('the Occupiers take the seat of the Elders, and give it back: a first person speaks for them again', () => {
    const s = plainRuled('hamlet', 'Elders', []);
    const taken = change(s, { kind: 'add-crisis', type: 'occupied' });
    const under = taken.town.settlement;
    expectPresentThenAbsent(rowsOf(s), rowsOf(under), 'Elders');
    expect(held(under, 'Elders')).toEqual([]);
    expect(unlistedDifferences(s, under, taken.delta)).toEqual([]);
    expect(under.powerStructure.seat.standing.power).toBe('Elders');
    const free = change(under, { kind: 'remove-crisis', type: 'occupied' }).town.settlement;
    expect(free.powerStructure.governingName).toBe('Elders');
    expect(free.npcs.filter((p) => p.memberships?.some((m) => m.power === 'Elders' && m.rank === 1)).length).toBe(1);
  });
});

describe('a power whose weight has gone', () => {
  test('with an institution, and back with it: gone from every line, and with a first person again', () => {
    let found = 0; let returned = 0;
    for (let n = 0; n < 30 && (found < 2 || returned < 1); n += 1) {
      const s = forge(['village', 'town'][n % 2], `gone-weight-${n}`);
      for (const { name } of s.institutions.filter((i) => !i.required)) {
        if (found > 1 && returned) break;
        const done = change(s, { kind: 'remove-institution', name });
        const after = done.town.settlement;
        const left = rowsOf(s).filter((power) => !rowsOf(after).includes(power));
        if (!left.length) continue;
        found += 1;
        for (const power of left) { expect([name, power, held(after, power)]).toEqual([name, power, []]); closedUp(s, after, power); }
        expect(unlistedDifferences(s, after, done.delta)).toEqual([]);
        expect(done.left.filter((l) => l.cause === 'membership_power_gone')).toEqual([]);
        const back = change(after, { kind: 'add-institution', name }).town.settlement;
        for (const power of left.filter((p) => rowsOf(back).includes(p))) {
          // the face of its heaviest house, where that house has one (`rulerChoose.js :: seatAFirst`)
          const firsts = back.npcs.filter((p) => p.memberships?.some((m) => m.power === power && m.rank === 1));
          expect(firsts.length).toBeLessThan(2);
          returned += firsts.length;
        }
      }
    }
    expect([found > 0, returned > 0]).toEqual([true, true]);
  }, 180_000);
});
