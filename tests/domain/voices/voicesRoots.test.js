/** @vitest-environment node */
/**
 * tests/domain/voices/voicesRoots.test.js: A PERSON'S ROOTS (N-95 point 2, N-96 point 2; PEOPLE VOICES 1).
 *
 * Over born towns of every tier and route: the same person in the same town always has the same roots (a second call on
 * a copy of the record agrees); kin (one family name) agree; no old family in a place younger than fifty years; the years
 * are honest (at least one, never more than the town has stood, a "came grown" never more than the person has been grown);
 * those who came together carry the same years; one whose stored secret is their past has no roots told and no line; an
 * isolated place has nearly none who came; nothing is written to the record.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CHILD_AT_MOST, GROWN_AT, OLD_FAMILY_MIN_YEARS, ageLowerOf, ageUpperOf, familyNameOf, rootsLineOf, rootsOf, secretIsPast, whenWords } from '../../../src/domain/voices/roots.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';

const TOWNS = Object.freeze([
  ['pv-thorp-1', 'thorp', 'road'], ['pv-hamlet-2', 'hamlet', 'port'], ['pv-village-3', 'village', 'isolated'],
  ['pv-town-1', 'town', 'river'], ['pv-city-2', 'city', 'port'], ['pv-city-4', 'city', 'crossroads'],
]);
/** @type {Array<{ seed: string, route: string, s: Record<string, any> }>} */ const born = [];

beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType, route] of TOWNS) {
    born.push({ seed, route, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType, tradeRouteAccess: route }), null, { seed, customContent: {} }) });
  }
}, 120_000);

// a byname is no family (the Gaelic "Dhonn", brown-haired, of two who share no kin): the one reader of a name's parts says so
// nor is the mark after a name (the Gaelic "Óg", the younger): pv-city-4 has two of two families since 2026-12-23 (81215189b0, one NPC more in most places)
// nor is the last word of a father's name of two words a family (d4c98b156a, the cultures: pv-town-1 has a son of Samra Krestos and a son of Gabra
// Krestos, two fathers): a father's form is kin by the father's whole name
const family = (/** @type {string} */ name) => { const { mark, reads, second } = readNameParts(name); if (reads === 'father') return second || ''; const w = name.split(/\s+/).filter((x) => x !== mark); return w.length > 1 && familyNameOf(name) ? w[w.length - 1] : ''; };

describe('a person\'s roots (way A: view time, keyed on the town)', () => {
  it('the age band reads its lower year', () => {
    expect([ageLowerOf('early twenties'), ageLowerOf('mid-thirties'), ageLowerOf('late fifties'), ageLowerOf('seventies'), ageLowerOf('old')])
      .toEqual([20, 34, 57, 70, null]);
    expect([ageUpperOf('early twenties'), ageUpperOf('mid-thirties'), ageUpperOf('late fifties'), ageUpperOf('seventies')]).toEqual([23, 36, 59, 79]);
    // re-aimed (RANKS A, 2026-12-24: a count of the years of a person's own life tells their age): no count is said
    expect([whenWords(1), whenWords(2), whenWords(11), whenWords(120)]).toEqual(['not long ago', 'not long ago', 'years ago', 'years ago']);
  });

  it('the same person in the same town always has the same roots; nothing is written', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const before = JSON.stringify(s);
      const a = rootsOf(s);
      const b = rootsOf(structuredClone(s));
      expect([...a], seed).toEqual([...b]);
      expect(a.size, seed).toBeGreaterThan(0);
      expect(JSON.stringify(s), seed).toBe(before);
    }), 'the same person has the same roots and nothing is written');
  });

  it('kin agree, the years are honest, no old family in a young place', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const roots = rootsOf(s);
      const townYears = Number(s.history.age);
      /** @type {Map<string, Set<string>>} */ const byFamily = new Map();
      for (const n of s.npcs) {
        const r = roots.get(n.id);
        if (!r) continue;
        const lower = /** @type {number} */ (ageLowerOf(n.physical?.age));
        if (r.kind === 'old-family') expect(townYears, `${seed} ${n.name}`).toBeGreaterThanOrEqual(OLD_FAMILY_MIN_YEARS);
        if (r.years !== null) {
          expect(r.years, `${seed} ${n.name}`).toBeGreaterThanOrEqual(1);
          expect(r.years, `${seed} ${n.name}`).toBeLessThanOrEqual(townYears);
        }
        if (r.kind === 'came-grown') expect(lower - /** @type {number} */ (r.years), `${seed} ${n.name}`).toBeGreaterThanOrEqual(GROWN_AT);
        if (r.kind === 'came-child') expect(lower - /** @type {number} */ (r.years), `${seed} ${n.name}`).toBeGreaterThanOrEqual(0);
        // the chair's bound (N-100 point 4 (b)): "as a child" only of one who came at twelve or under
        // where only a band is stored, its UPPER end is read for "a child"
        const upper = /** @type {number} */ (ageUpperOf(n.physical?.age));
        if (r.kind === 'came-child') expect(upper - /** @type {number} */ (r.years), `${seed} ${n.name}`).toBeLessThanOrEqual(CHILD_AT_MOST);
        if (r.kind === 'came-young') expect(upper - /** @type {number} */ (r.years), `${seed} ${n.name}`).toBeGreaterThan(CHILD_AT_MOST);
        const f = family(n.name);
        if (f && r.kind !== 'withheld') {
          // one family's story: came (grown, as a child or born after) with ONE years, or stayed (old or born here, founders)
          const story = r.kind === 'came-grown' || r.kind === 'came-child' || r.kind === 'came-young' ? `came ${r.years}` : r.kind === 'old-family' ? 'old' : 'here';
          if (!byFamily.has(f)) byFamily.set(f, new Set());
          /** @type {Set<string>} */ (byFamily.get(f)).add(story);
        }
      }
      for (const [f, stories] of byFamily) {
        const came = [...stories].filter((x) => x.startsWith('came'));
        expect(came.length, `${seed} ${f}: ${[...stories]}`).toBeLessThanOrEqual(1);
        if (came.length) expect([...stories].every((x) => x.startsWith('came') || x === 'here'), `${seed} ${f}: ${[...stories]}`).toBe(true);
        if (stories.has('old')) expect(stories.size, `${seed} ${f}: ${[...stories]}`).toBe(1);
      }
    }), 'kin agree and the years are honest');
  });

  it('one whose stored secret is their past has no roots told and no line', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const n of s.npcs) {
        if (!secretIsPast(n)) continue;
        expect(rootsOf(s).get(n.id)?.kind, `${seed} ${n.name}`).toBe('withheld');
        expect(rootsLineOf(s, n), `${seed} ${n.name}`).toBeNull();
      }
    }), 'a secret past has no roots told and no line');
    // the reading's positive anchor: a fabricated identity is the person's past
    expect(secretIsPast({ secret: { what: 'Ran from a former life, and made up the name they go by', stakes: '' } })).toBe(true);
    expect(secretIsPast({ secret: { what: 'Hides a deserter in the lodge\'s back rooms', stakes: 'both will hang' } })).toBe(false);
  });

  it('every told kind has a line; a line that tells when one came agrees with the stored years and counts none', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const n of s.npcs) {
        const r = rootsOf(s).get(n.id);
        if (!r || r.kind === 'withheld') continue;
        const line = rootsLineOf(s, n);
        expect(line, `${seed} ${n.name} ${r.kind}`).toMatch(/^[A-Z].*\.$/);
        if (r.kind === 'came-grown' || r.kind === 'came-young') expect(line).toContain(whenWords(/** @type {number} */ (r.years)));
        expect(line, `${seed} ${n.name}`).not.toMatch(/\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+ty(?:-\w+)?) years\b/); // anchored: the line is read a line above
      }
    }), 'every told kind has a line that agrees with the stored years');
  });

  it('an isolated place has nearly none who came grown', () => {
    // 2026-12-25 (R1 PEOPLE 7): one whose own name tells of another place ("Asmund of Vik") came from there, however hard the road; the law is of the others
    const iso = born.filter((b) => b.route === 'isolated').flatMap(({ s }) => s.npcs.filter((n) => readNameParts(n.name).reads !== 'place').map((n) => rootsOf(s).get(n.id)).filter(Boolean));
    expect(iso.length).toBeGreaterThan(0);
    expect(iso.filter((r) => r.kind === 'came-grown').length / iso.length).toBeLessThan(0.15);
  });
});
