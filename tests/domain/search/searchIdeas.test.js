/** searchIdeas.test.js: THE TABLE OF THEMES keeps its rules (domain/search/searchThemes.js), and an idea is read by the words it shares. */
import { beforeAll, describe, expect, test } from 'vitest';
import { ideasFor, loadThemes, rootOf, themesVersion, wordsOfIdeas } from '../../../src/domain/search/searchIdeas.js';
import { SEARCH_THEMES } from '../../../src/domain/search/searchThemes.js';
import { compendiumGlobalSearchIndex } from '../../../src/components/compendium/institutionSearchEntries.js';
import { getInstitutionalCatalog } from '../../../src/generators/lookups.js';
import { houseNamePrinted, serviceNamePrinted } from '../../../src/components/generate/formNames.js';
import { instServiceMapOf } from '../../../src/components/ServicesTogglePanel.jsx';
import { goodsOfTier } from '../../../src/components/TradeDynamicsPanel.jsx';
import { SECTION_LABELS } from '../../../src/domain/compendium/sectionLists.js';
import { importChoices } from '../../../src/domain/townEdit/houseGoods.js';
import { goodNamePrinted } from '../../../src/domain/display/goodNamesPrinted.js';

const plain = (s) => String(s).toLowerCase().replace(/[\u2019']/g, "'");
beforeAll(loadThemes);

describe('the table', () => {
  test('is there once it is fetched, and is broad', () => {
    expect(themesVersion()).toBe(1);
    expect(SEARCH_THEMES.length).toBeGreaterThan(1500);
  });
  test('what is said is small plain letters; every row leads somewhere and has its plain words', () => {
    expect(SEARCH_THEMES.flatMap((r) => r.said).filter((s) => !/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(s))).toEqual([]);
    expect(SEARCH_THEMES.filter((r) => !r.said.length || !r.to.length || !r.words.length)).toEqual([]);
  });
  test('no phrase is said in two rows', () => {
    const said = SEARCH_THEMES.flatMap((r) => r.said);
    expect(said.filter((s, i) => said.indexOf(s) !== i)).toEqual([]);
  });
  test('every name it leads to is one the site prints', () => {
    const catalog = getInstitutionalCatalog('all');
    const menus = instServiceMapOf(catalog);
    const known = new Set([
      ...Object.values(SECTION_LABELS), ...compendiumGlobalSearchIndex().map((e) => e.term), ...Object.values(catalog).flatMap((rows) => Object.keys(rows).map(houseNamePrinted)),
      ...Object.entries(menus).flatMap(([k, m]) => [houseNamePrinted(m.catalogNames[0] || k), ...Object.keys(m.services).map(serviceNamePrinted)]),
      ...goodsOfTier('all').map((g) => goodNamePrinted(g.name)), ...importChoices().map((g) => goodNamePrinted(g)),
    ].map(plain));
    expect([...new Set(SEARCH_THEMES.flatMap((r) => r.to))].filter((n) => !known.has(plain(n)))).toEqual([]);
  });
  test('the held rows stand in no row, neither said nor led to nor written', () => {
    expect(SEARCH_THEMES.filter((r) => [...r.said, ...r.to, ...r.words].some((w) => /slave|enslav|traffick|kidnapping ring/i.test(w)))).toEqual([]);
  });
});

describe('the reading', () => {
  test('all forms of a verb are one', () => {
    expect([['mourn', 'mourning'], ['hide', 'hiding'], ['haunt', 'haunted'], ['rob', 'rob'], ['thieves', 'thief']].filter(([a, b]) => rootOf(a) !== rootOf(b))).toEqual([]);
    expect(rootOf('king')).toBe('king');
  });
  test('the closest first; nothing for words it does not know', () => {
    const got = [...ideasFor(['heist'], ['heist'])].map(([n, { worth }]) => /** @type {[string, number]} */ ([n, worth])).sort((a, b) => b[1] - a[1]);
    expect(got.length).toBeGreaterThan(3);
    expect(got[0][1]).toBeLessThan(1);
    expect(ideasFor(['zzqx'], ['zzqx']).size).toBe(0);
    expect(ideasFor([], []).size).toBe(0);
    expect(wordsOfIdeas(['heist'], ['heist'])).toContain('vault');
  });
});
