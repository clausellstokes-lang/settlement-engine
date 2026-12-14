/** @vitest-environment node */
/**
 * tests/domain/voices/voicesBonds.test.js: THE BONDS OF THE HEART (N-107 point 2, N-108 point 1; START-PEOPLE-VOICES-2 (k)
 * to (o)).
 *
 * Over born towns: the same person in the same town holds the same bonds (a second birth of the same seed); THE OTHER
 * AGREES (a named bond is the other's too, of the same kind and time); every bound of a named pair holds (both grown, no
 * family name in common, no stored family tie, no rival or enemy tie in a present pair); one whose stored secret is of the
 * heart or the family holds none; most people hold none, about one in four any; some hold a spouse and a former spouse;
 * most named pairs are of two genders; nothing is written to the record; the card's line names the other by the record's
 * name and is null for one who holds no bond.
 *
 * @plant the other's half of a named present bond not written (`bonds.js`, the present loop) reds "the other agrees".
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bondLineOf, bondsOf, secretIsOfHeart } from '../../../src/domain/voices/bonds.js';
import { GROWN_AT, ageLowerOf, familyNameOf } from '../../../src/domain/voices/roots.js';

const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const ROUTES = Object.freeze(['road', 'river', 'port', 'isolated', 'crossroads']);
const SET = TIERS.flatMap((tier) => Array.from({ length: 8 }, (_, i) => /** @type {[string, string, string]} */ ([`pv-${tier}-${i}`, tier, ROUTES[i % 5]])));

/** @type {any} */ let pipe; /** @type {any} */ let dens;
/** @type {Array<{ seed: string, tier: string, route: string, s: Record<string, any> }>} */ const born = [];
const birth = (/** @type {string} */ seed, /** @type {string} */ settType, /** @type {string} */ route) =>
  pipe.generateSettlementPipeline(dens.birthConfig({ settType, tradeRouteAccess: route }), null, { seed, customContent: {} });
beforeAll(async () => {
  pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, tier, route] of SET) born.push({ seed, tier, route, s: birth(seed, tier, route) });
}, 300_000);

const byId = (/** @type {Record<string, any>} */ s) => new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));

describe('the bonds of the heart', () => {
  it('the same person in the same town holds the same bonds; nothing is written to the record', () => {
    let held = 0;
    for (const { seed, tier, route, s } of born.filter((_, i) => i % 6 === 3)) {
      const before = JSON.stringify(s);
      const mine = bondsOf(s);
      for (const n of s.npcs) bondLineOf(s, n);
      expect(JSON.stringify(s), `${seed}: the record unchanged`).toBe(before);
      const again = bondsOf(birth(seed, tier, route));
      held += mine.size;
      expect(JSON.stringify([...again].sort()), seed).toBe(JSON.stringify([...mine].sort()));
    }
    expect(held, 'the check met bonds').toBeGreaterThan(0);
  });

  it('the other agrees', () => {
    let named = 0;
    for (const { seed, s } of born) {
      const bonds = bondsOf(s);
      for (const [id, b] of bonds) {
        for (const when of /** @type {const} */ (['present', 'past'])) {
          const mine = b[when];
          if (!mine?.other) continue;
          named += 1;
          const theirs = bonds.get(mine.other)?.[when];
          expect(theirs, `${seed} ${id} ${when} ${mine.kind} with ${mine.other}`).toEqual({ kind: mine.kind, other: id });
        }
      }
    }
    expect(named, 'named bonds met').toBeGreaterThan(20);
  });

  it('every bound of a named pair holds; a secret of the heart or the family holds no bond', () => {
    let pairs = 0; let same = 0; let withPast = 0;
    for (const { seed, s } of born) {
      const npcs = byId(s);
      const ties = /** @type {any[]} */ (s.relationships || []);
      const tiesOf = (/** @type {string} */ a, /** @type {string} */ b) => ties.filter((t) => (t.from === a && t.to === b) || (t.from === b && t.to === a)).map((t) => t.type);
      for (const [id, b] of bondsOf(s)) {
        const n = npcs.get(id);
        const where = `${seed} ${n?.name}`;
        expect(n, where).toBeTruthy();
        expect(/** @type {number} */ (ageLowerOf(n.physical?.age)), `${where}: grown`).toBeGreaterThanOrEqual(GROWN_AT);
        expect(secretIsOfHeart(n), `${where}: a secret of the heart or the family holds no bond`).toBe(false);
        if (b.present && b.past) withPast += 1;
        for (const when of /** @type {const} */ (['present', 'past'])) {
          const bond = b[when];
          if (!bond?.other) continue;
          const o = npcs.get(bond.other);
          expect(o, `${where}: the other is of the roster`).toBeTruthy();
          if (id > bond.other) continue;
          pairs += 1;
          if (n.gender && n.gender === o.gender) same += 1;
          const fam = familyNameOf(n.name);
          expect(fam && fam === familyNameOf(o.name), `${where} and ${o.name}: no family name in common`).toBe(false);
          expect(tiesOf(id, bond.other), `${where} and ${o.name}: no family tie`).not.toContain('family');
          if (when === 'present') {
            expect(tiesOf(id, bond.other), `${where} and ${o.name}: a present pair, no rival`).not.toContain('rival');
            expect(tiesOf(id, bond.other), `${where} and ${o.name}: a present pair, no enemy`).not.toContain('enemy');
          }
          expect(b.present?.other && b.past?.other ? b.present.other !== b.past.other : true, `${where}: two bonds, two people`).toBe(true);
        }
      }
      for (const n of s.npcs) if (secretIsOfHeart(n)) expect(bondsOf(s).has(n.id), `${seed} ${n.name}: secret of the heart`).toBe(false);
    }
    expect(pairs, 'named pairs').toBeGreaterThan(10);
    expect(same / pairs, `${same} of ${pairs} named pairs of one gender`).toBeLessThan(0.25);
    expect(withPast, 'some hold a present bond and a past one').toBeGreaterThan(0);
  });

  it('peppered: most hold none, about one in four any', () => {
    let people = 0; let any = 0;
    for (const { s } of born) { people += s.npcs.length; any += bondsOf(s).size; }
    expect(any / people, `${any} of ${people}`).toBeGreaterThan(0.15);
    expect(any / people, `${any} of ${people}`).toBeLessThan(0.33);
  });

  it('the card\'s line: the other by the record\'s name; null for one who holds no bond', () => {
    const forms = new Set();
    for (const { s } of born) {
      const npcs = byId(s);
      const bonds = bondsOf(s);
      for (const n of s.npcs) {
        const line = bondLineOf(s, n);
        const b = bonds.get(n.id);
        if (!b) { expect(line, n.name).toBeNull(); continue; }
        expect(line, n.name).toMatch(/^[A-Z][^.]*\.( [A-Z][^.]*\.)?$/);
        if (b.present?.other) expect(line, n.name).toContain(npcs.get(b.present.other).name);
        if (b.past?.other) expect(line, n.name).toContain(npcs.get(b.past.other).name);
        forms.add(/** @type {string} */ (line).replace(/ to [^.]+\./g, ' to X.').replace(/Courting [^.]+\./, 'Courting X.'));
      }
    }
    expect(forms.size, [...forms].join(' / ')).toBeGreaterThanOrEqual(5);
  });
});
