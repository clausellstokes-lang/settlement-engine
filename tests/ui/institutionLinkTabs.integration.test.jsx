/**
 * @vitest-environment jsdom
 *
 * tests/ui/institutionLinkTabs.integration.test.jsx: the REAL wired surfaces: a generated city is fed into the Power tab and the
 * Services tab, and a house's name inside each is the one link to the house's entry (LINKS 2, point B; before it, the press
 * opened the small page of the house, and these cases read that page).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

const city = generateSettlementPipeline(
  { settType: 'city', terrain: 'river', tradeRouteAccess: 'road' },
  null,
  { seed: 'e2-tabs-integration', customContent: {} },
);
const index = buildDossierEntityIndex(city);
const onPage = (/** @type {any} */ node) => {
  const navigateToEntity = vi.fn();
  render(<DossierEntityContext.Provider value={/** @type {any} */ ({ index, navigateToEntity, scope: null })}>{node}</DossierEntityContext.Provider>);
  return navigateToEntity;
};

test('PowerTab: a guild power goes to the guild\'s entry', () => {
  const go = onPage(<PowerTab powerStructure={city.powerStructure} settlement={city} />);
  // "Merchants" (a born town's name for the old "Merchant Guilds", POWER LAW 5) resolves to the "Merchant guilds (...)" house.
  const row = /** @type {Element} */ ([...document.querySelectorAll('.lk-power-row .lk-entry__name [role="link"]')].find((a) => a.textContent === 'Merchants'));
  expect(row.getAttribute('data-entity-type')).toBe('institution');
  fireEvent.click(row);
  expect(index.resolve(go.mock.calls[0][0]).currentName).toMatch(/Merchant guilds/i);
});

describe('ServicesTab', () => {
  test('every provider named under a service goes to that house\'s entry', () => {
    const go = onPage(<ServicesTab services={city.availableServices} settlement={city} narrativeNote={null} />);
    const links = screen.getAllByRole('link').filter((a) => a.closest('.lk-services-provider'));
    expect(links.length).toBeGreaterThan(20);
    for (const a of links) fireEvent.click(a);
    expect(go.mock.calls.length).toBe(links.length);
    expect(go.mock.calls.filter(([id]) => index.resolve(id)?.type !== 'institution')).toEqual([]);
    expect(go.mock.calls.length, 'and no provider with a house stands as plain words')
      .toBe([...document.querySelectorAll('.lk-services-provider')].filter((el) => city.institutions.some((i) => i.name && el.textContent && index.institutions.some((e) => e.printedNames.includes(el.textContent)))).length);
  });
});
