/**
 * @vitest-environment jsdom
 *
 * TOWN FIT 1 (F4), the chair's ruling of 20:19 UTC on 2026-12-18: the Institutions page's row "Size" prints each
 * institution's span of sizes (src/copy/townFit.js :: sizeSpan over src/domain/townEdit/institutionSizes.js); the fold's
 * first fact line "People" prints the population a row asks, on those rows alone; the page gains a filter by size
 * ("All sizes", then the six sizes), opening on "All sizes"; the search and the filter narrow together, and the count
 * line and the index's counts say what the page then shows.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent, within } from '@testing-library/react';
import { InstitutionsTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { distinctInstitutions, institutionAnchor } from '../../src/components/compendium/institutionSearchEntries.js';
import { institutionSizes } from '../../src/domain/townEdit/institutionSizes.js';
import { sizeSpan } from '../../src/copy/townFit.js';

afterEach(cleanup);

const rowsOf = (c) => [...c.querySelectorAll('ul.cx-roll > li[id^="inst-"]')];
const countLine = (c) => Number(c.querySelector('.cx-lead strong').textContent);
const indexSum = (c) => [...c.querySelectorAll('nav.sg-jump a')].reduce((sum, el) => sum + (Number((el.textContent.match(/\((\d+)\)$/) || [])[1]) || 0), 0);
const press = (c, word) => fireEvent.click(within(c.querySelector('.cx-filters')).getByRole('button', { name: word }));

describe('the size line and the people line', () => {
  // COMPENDIUM TRUE (2026-12-25): an institution that is Core at one of its sizes alone says at which, beside the span.
  const CORE_IN_ONE = { 'Weekly market': ', Core in a town', 'Access to parish church': ', Core in a hamlet' };
  it('every row prints its span under "Size", as the catalogue gives it', () => {
    const { container } = render(<InstitutionsTab search="" />);
    for (const inst of distinctInstitutions()) {
      const fact = container.querySelector(`#${institutionAnchor(inst.name)} .cx-fact[data-inst-fact="Size"]`);
      expect(fact.textContent, inst.name).toBe(`. Size: ${sizeSpan(institutionSizes(inst.name))}${CORE_IN_ONE[inst.name] || ''}`);
    }
    expect(container.querySelector(`#${institutionAnchor('Mill')} .cx-fact`).textContent).toBe('. Size: Village');
    expect(container.querySelector(`#${institutionAnchor('Wizard\'s tower')} .cx-fact`).textContent).toBe('. Size: Town and larger');
  });
  it('"People" is the fold\'s first fact line on the seven rows that ask a population, and on no other', () => {
    const { container } = render(<InstitutionsTab search="" />);
    const asking = distinctInstitutions().filter((i) => typeof institutionSizes(i.name).population === 'number');
    expect(asking).toHaveLength(7);
    expect(container.querySelectorAll('[data-inst-fact="People"]')).toHaveLength(7);
    for (const inst of asking) {
      const first = container.querySelector(`#${institutionAnchor(inst.name)} .cx-body [data-inst-fact]`);
      expect(first.getAttribute('data-inst-fact'), inst.name).toBe('People');
      expect(first.querySelector('dd').textContent).toBe(`${institutionSizes(inst.name).population.toLocaleString('en-US')} or more`);
    }
  });
});

describe('the filter by size', () => {
  it('opens on "All sizes" with every entry, the seven words in order', () => {
    const { container } = render(<InstitutionsTab search="" />);
    const words = [...container.querySelectorAll('.cx-filters button')].map((b) => b.textContent);
    expect(words).toEqual(['All sizes', 'Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']);
    expect(container.querySelector('.cx-filters [aria-pressed="true"]').textContent).toBe('All sizes');
    expect(rowsOf(container)).toHaveLength(282);
    expect(countLine(container)).toBe(282);
  });
  it.each(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'])('a size keeps each entry listed at it (%s)', (size) => {
    const { container } = render(<InstitutionsTab search="" />);
    const word = { thorp: 'Thorpe', hamlet: 'Hamlet', village: 'Village', town: 'Town', city: 'City', metropolis: 'Metropolis' }[size];
    press(container, word);
    const want = distinctInstitutions().filter((i) => institutionSizes(i.name).sizes.includes(size)).map((i) => institutionAnchor(i.name));
    expect(rowsOf(container).map((li) => li.id).sort()).toEqual(want.sort());
    expect(countLine(container)).toBe(want.length);
    expect(indexSum(container)).toBe(want.length);
    expect(container.querySelector('.cx-filters [aria-pressed="true"]').textContent).toBe(word);
    press(container, 'All sizes');
    expect(rowsOf(container)).toHaveLength(282);
  });
  it('the search and the filter narrow together', () => {
    const { container } = render(<InstitutionsTab search="guild" />);
    const searched = rowsOf(container).map((li) => li.id);
    press(container, 'Metropolis');
    const both = rowsOf(container).map((li) => li.id);
    expect(both.length).toBeGreaterThan(0);
    expect(both.length).toBeLessThan(searched.length);
    const metro = new Set(distinctInstitutions().filter((i) => institutionSizes(i.name).sizes.includes('metropolis')).map((i) => institutionAnchor(i.name)));
    expect(both.every((id) => searched.includes(id) && metro.has(id))).toBe(true);
    expect(countLine(container)).toBe(both.length);
    expect(indexSum(container)).toBe(both.length);
  });
});

// The owner's word of 2026-12-25 on every search of the site: what is found stands "sorted appropriately by relevance".
describe('the classes under a search', () => {
  const jumps = (c) => [...c.querySelectorAll('nav.sg-jump a')].map((a) => a.textContent.replace(/\s*\(\d+\)$/, ''));
  it('the class that holds the best match stands first, on the page and in the row of links; at rest they stand from A to Z', () => {
    const rest = render(<InstitutionsTab search="" />).container;
    expect(jumps(rest)).toEqual([...jumps(rest)].sort((a, b) => a.localeCompare(b, 'en')));
    expect(jumps(rest).length).toBeGreaterThan(5);
    cleanup();
    for (const [typed, first] of [['thieves', 'Criminal'], ['temple', 'Religious'], ['blacksmith', 'Crafts']]) {
      const { container } = render(<InstitutionsTab search={typed} />);
      expect(jumps(container)[0], typed).toBe(first);
      expect(jumps(container).length, `${typed}: more than one class`).toBeGreaterThan(1);
      const found = rowsOf(container);
      const best = found[0].querySelector('.cx-name, strong, b, h3')?.textContent || found[0].textContent;
      expect(best.toLowerCase(), typed).toContain(typed === 'thieves' ? 'thieves' : typed);
      cleanup();
    }
  });
});
