/** @vitest-environment jsdom */
/** LISTS 3, part 37: the card of what changed prints each part A to Z, the shifts of a day in their own order; a house's entry
 * in the Compendium names what flows from it A to Z (the small page of a house, which this read, left with LINKS 2). */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import RegenerationDeltaCard from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { InstitutionsTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { compareNames } from '../../src/design/organic/lookOrder.js';

afterEach(cleanup);

test('the parts A to Z by the line printed', () => { // RE-AIMED at the join: row 461's card (New, Gone, Changed); the day is one line of it
  const { container } = render(<RegenerationDeltaCard delta={{
    newEntities: [{ id: 'n1', type: 'faction', label: 'Weavers' }, { id: 'n2', type: 'npc', label: 'Bertha Holt' }],
    removedEntities: [{ id: 'g1', type: 'faction', label: 'Tanners' }, { id: 'g2', type: 'npc', label: 'Ada Moss' }],
    rippleEffects: [{ variable: 'labor_capacity', bandBefore: 'a', bandAfter: 'b' }],
    dailyLifeShifts: [{ slot: 'morning', summary: 'x' }, { slot: 'evening', summary: 'y' }],
  }} />);
  const of = (head) => [...[...container.querySelectorAll('section')].find((s) => s.querySelector('h4')?.textContent.startsWith(head)).querySelectorAll('li > span:first-child')].map((n) => n.textContent);
  expect(of('New')).toEqual(['Bertha Holt', 'Weavers']);
  expect(of('Gone')).toEqual(['Ada Moss', 'Tanners']);
  expect(of('Changed')).toEqual(['Daily life', 'Labour capacity']);
});

test('a house: what flows from it, A to Z', () => {
  const { container } = render(<InstitutionsTab search="" />);
  const lines = [...container.querySelectorAll('.cx-facts > div')].filter((d) => d.querySelector('dt')?.textContent === 'Flows into').map((d) => d.querySelector('dd').textContent);
  expect(lines.length).toBeGreaterThan(0);
  for (const line of lines) {
    const names = line.split(', ');
    expect(names).toEqual([...names].sort(compareNames));
  }
});
