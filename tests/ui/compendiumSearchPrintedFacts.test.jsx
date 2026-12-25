/** @vitest-environment jsdom */
// "Search this section" finds a row by the facts printed under it: what a crisis makes dear and cheap, what a resource needs and gives,
// the ways a government rules by. (The join, 2026-12-25: "bread" found nothing among the crises, though four of them print it.)
import { afterEach, beforeAll, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { EconomyTab, PowerTab_, StressTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { CRISES, RESOURCES } from '../../src/domain/compendium/sectionLists.js';
import { loadThemes } from '../../src/domain/search/searchIdeas.js';

beforeAll(loadThemes);
afterEach(cleanup);
const textOf = (el) => { const text = render(el).container.textContent; cleanup(); return text; };
// one crisis prints both of its lists in one line ("Costs more: ... and others. Costs less: ...")
const goodsOf = (row) => row[1].replace(/Costs (?:more|less):\s| and others/g, '').split(/[.,]\s*/).filter(Boolean);

test('every crisis is found by each good and service its row prints', () => {
  const missed = [];
  let asked = 0;
  for (const word of new Set(CRISES.flatMap((c) => (CD.crisisPrices[c.id] || []).flatMap(goodsOf)))) {
    const text = textOf(<StressTab search={word} />);
    for (const c of CRISES.filter((x) => (CD.crisisPrices[x.id] || []).some((row) => goodsOf(row).includes(word)))) {
      asked += 1;
      if (!text.includes(c.note)) missed.push(`${word}: ${c.name}`);
    }
  }
  expect(asked, 'positive control').toBeGreaterThan(40);
  expect(missed).toEqual([]);
}, 60_000);

test('every resource is found by what it gives, and every government by a way it rules', () => {
  const missed = [];
  for (const r of RESOURCES.filter((x) => x.gives)) {
    if (!textOf(<EconomyTab search={r.gives.split(', ')[0]} />).includes(r.desc)) missed.push(`${r.name}: ${r.gives}`);
  }
  for (const g of CD.governments.rows) {
    if (!textOf(<PowerTab_ search={g.ways[0].way} />).includes(g.ways[0].names[0].name)) missed.push(`${g.label}: ${g.ways[0].way}`);
  }
  expect(RESOURCES.filter((x) => x.gives).length, 'positive control').toBeGreaterThan(5);
  expect(missed).toEqual([]);
}, 60_000);
