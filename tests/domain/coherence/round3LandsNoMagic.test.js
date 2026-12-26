/**
 * round3LandsNoMagic.test.js: WHERE NO MAGIC EXISTS NO PAGE NAMES A MAGICAL GOOD (docs/chair/2026-12-26/round-3/lands.md, class 15). Births as the Forge
 * button sends them with "no magic" pressed, and each of them after one change, read by the words Economics, Outlook, Resources and Institutions print.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { asPagesSay } from '../../../src/components/townPages/saidOnPages.js';
import { GOOD_NAMES_WITHOUT_MAGIC, goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { landBirths } from './round3LandsBirths.js';

const MAGICAL = /potion|elixir|ritual component|arcane reagent|enchant|spell(?!ed)|transmut/i;
/** @param {any} s */
const saidBy = (s) => {
  const p = asPagesSay(s);
  return [p.economicState, p.economicViability, p.resourceAnalysis].flatMap((/** @type {any} */ x) => (Array.isArray(x?.said) ? x.said : ['UNREAD spell']))
    .concat(s.institutions.map((/** @type {any} */ i) => institutionDescShown(i, s, { audience: 'owner' })));
};
/** @param {any} s @returns {string[]} */
const magicalOn = (s) => saidBy(s).filter((/** @type {string} */ line) => MAGICAL.test(line));

const CHANGES = [{ kind: 'change-place', route: 'isolated' }, { kind: 'change-place', route: 'road' }, { kind: 'add-crisis', type: 'under_siege' }, { kind: 'add-crisis', type: 'famine' }, { kind: 'add-institution', name: 'Alchemist shop' }];

/** @type {Array<{ key: string, s: any }>} */
let ALL;
beforeAll(async () => {
  const births = (await Promise.all(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'].map((w) => landBirths(w, ['noMagic'])))).flat();
  ALL = births.flatMap(({ key, s }, i) => {
    const r = /** @type {any} */ (applyTownChange({ id: key, settlement: s }, /** @type {any} */ (CHANGES[i % CHANGES.length])));
    return [{ key, s }, ...(r.ok ? [{ key: `${key} changed`, s: { ...r.town.settlement, id: key } }] : [])];
  });
}, 180000);

describe('a world without magic (15)', () => {
  test('no page names a magical good, at a birth and after a change', () => {
    expect(ALL.length).toBeGreaterThan(90);
    expect(ALL.map((x) => [x.key, magicalOn(x.s)]).filter(([, lines]) => lines.length)).toEqual([]);
    expect(ALL.filter((x) => saidBy(x.s).includes('Sacred herbs')).length).toBeGreaterThan(5);
  });
  test('the stored names stand, and a world with magic prints them', () => {
    const magic = { config: { magicExists: true } };
    for (const name of Object.keys(GOOD_NAMES_WITHOUT_MAGIC)) {
      expect(goodNamePrinted(name, magic)).toBe(name);
      expect(goodNamePrinted(name)).toBe(name);
      expect(goodNamePrinted(name, { config: { magicExists: false } })).not.toMatch(MAGICAL);
    }
  });
});
