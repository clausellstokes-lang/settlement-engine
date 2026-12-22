/** @vitest-environment jsdom */
/**
 * institutionWorkLines.test.jsx: THE ENTRY SAYS WHAT THE SMALL PAGE OF A HOUSE ALONE SAID (LINKS 2, point B; the chair's ruling
 * of 04:06 UTC on 2026-12-22): "Needed to make" and, for a house outside the Defence group, "Defence", on the maker's page
 * alone. The players' page, and the maker's own look at it, gain nothing.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

afterEach(cleanup);
/** @type {any} */ let city;
beforeAll(() => { city = generateSettlementPipeline({ settType: 'city', terrain: 'river', tradeRouteAccess: 'road' }, null, { seed: 'inst-profile-city', customContent: {} }); }, 120000);
/** Every line of the two labels: [the house's printed name, the label, the words]. @param {Element} c */
const lines = (c) => [...c.querySelectorAll('[data-testid="institution-goods"], [data-testid="institution-defence"]')].map((v) => {
  const line = /** @type {Element} */ (v.closest('.lk-entry__line'));
  return [v.closest('[data-testid="institution-card"]')?.querySelector('.lk-entry__name')?.textContent, line.textContent?.replace(v.textContent || '', '').trim(), v.textContent];
});

describe('the two lines of a house\'s entry', () => {
  test('on the maker\'s page', () => {
    const { container } = render(<InstitutionsTab settlement={city} />);
    const found = lines(container);
    expect(found).toContainEqual(['Specialized metalworkers', 'Needed to make:', 'Advanced weapons and armour, Fine metalwork and jewellery']);
    const defence = found.filter(([, label]) => label === 'Defence:');
    expect(defence.length).toBeGreaterThan(0);
    const inDefence = new Set(city.institutions.filter((i) => i.category === 'Defense').map((i) => i.name));
    expect(defence.filter(([name]) => inDefence.has(name))).toEqual([]);
    expect(new Set(found.map(([, label]) => label))).toEqual(new Set(['Needed to make:', 'Defence:']));
  });
  test('and on no other', () => {
    expect(lines(render(<InstitutionsTab settlement={toPublicSafe(city)} publicDossier />).container)).toEqual([]);
    cleanup();
    expect(lines(render(<InstitutionsTab settlement={toPublicSafe(city)} playerView />).container)).toEqual([]);
  });
});
