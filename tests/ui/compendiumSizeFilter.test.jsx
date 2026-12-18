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
import CompendiumBookmark from '../../src/components/compendium/CompendiumBookmark.jsx'; // TOWN FIT 3, unit B: the page's bookmark, which the index's items reach
import { distinctInstitutions, institutionAnchor } from '../../src/components/compendium/institutionSearchEntries.js';
import { institutionSizes } from '../../src/domain/townEdit/institutionSizes.js';
import { sizeSpan } from '../../src/copy/townFit.js';

afterEach(cleanup);

const rowsOf = (c) => [...c.querySelectorAll('ul.cx-roll > li[id^="inst-"]')];
const countLine = (c) => Number(c.querySelector('.cx-lead strong').textContent);
// TOWN FIT 3, unit B: the index's counts are no longer printed (the owner's word); re-pointed to the rows displayed under the
// classes the page's bookmark lists (was: the sum of the counts beside the index's classes).
const shownEl = (el) => { for (let e = el; e; e = e.parentElement) if (e.style?.display === 'none') return false; return true; };
const indexSum = (c) => [...c.querySelectorAll('nav.cx-bm__list a')].reduce((sum, a) => sum + [...c.querySelector(`h2[id="${a.getAttribute('href').slice(1)}"]`).parentElement.querySelectorAll('ul.cx-roll > li[data-filter-entry]')].filter(shownEl).length, 0);
const press = (c, word) => fireEvent.click(within(c.querySelector('.cx-filters')).getByRole('button', { name: word }));

describe('the size line and the people line', () => {
  it('every row prints its span under "Size", as the catalogue gives it', () => {
    const { container } = render(<InstitutionsTab search="" />);
    for (const inst of distinctInstitutions()) {
      const fact = container.querySelector(`#${institutionAnchor(inst.name)} .cx-fact[data-inst-fact="Size"]`);
      expect(fact.textContent, inst.name).toBe(`Size ${sizeSpan(institutionSizes(inst.name))}`);
    }
    expect(container.querySelector(`#${institutionAnchor('Mill')} .cx-fact`).textContent).toBe('Size Village');
    expect(container.querySelector(`#${institutionAnchor('Wizard\'s tower')} .cx-fact`).textContent).toBe('Size Town and larger');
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
    const { container } = render(<CompendiumBookmark><InstitutionsTab search="" /></CompendiumBookmark>);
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
    const { container } = render(<CompendiumBookmark><InstitutionsTab search="guild" /></CompendiumBookmark>);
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
