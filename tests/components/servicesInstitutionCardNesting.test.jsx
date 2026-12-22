/** @vitest-environment jsdom */
/**
 * servicesInstitutionCardNesting.test.jsx: THE SERVICES TAB PRINTS ITS HOUSES' NAMES WITH NO NESTING ERROR, and names the house
 * that really offers a service.
 *
 * THE DEFECT IT PINNED (reported 2026-09-18 as twelve React errors on the Services tab): the press on a provider's name drew the
 * house's card inside the paragraph the name stood in. The card is gone (LINKS 2, point B): the name is the one inline link to
 * the house's entry, so the press draws nothing here. The pin stays on the console, where the defect speaks.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';

/** React's own wording for the defect, in every version that has shipped it. */
const NESTING_ERROR = /cannot be a descendant of|validateDOMNesting/i;

// A REAL pipeline settlement: the institution trigger only appears where a
// service resolves to an institution that yields a derived contribution (the
// link's own honesty gate), which a hand fixture does not reproduce.
// Fixture re-seated by identity 'services-institution-card-nesting' -> '…-1' (LANDING-7 lane G,
// 2026-11-06): X-46 car 2 (175320e56) renamed the city's Housing rows to the owner's household
// column ("Housing (500-4000 households)"), which PROXY_SERVICE_HOSTS no longer keys, so the old
// seed surfaced no proxied row (green at 175320e56^, red at 175320e56). Scanned in the order
// '<seed>', '<seed>-0', '<seed>-1', …: 12 of the first 31 cities surface proxied rows (all through
// "Sewage system"); '-1' is the first. The assertions are unchanged.
let town;
beforeAll(() => {
  town = generateSettlementPipeline(
    { settType: 'city', terrain: 'grassland', tradeRouteAccess: 'road' },
    null,
    { seed: 'services-institution-card-nesting-1', customContent: {} },
  );
}, 120_000);

let errors;
beforeEach(() => {
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...args) => { errors.push(args.join(' ')); });
  window.matchMedia = vi.fn((query) => ({
    media: query,
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));
});
afterEach(() => { vi.restoreAllMocks(); cleanup(); });

const FORMER_PROXY_HOSTS = new Set(['dwellings (1-8)', 'dwellings (5-25)', 'dwellings (15-100)', 'housing (75-650 households)', 'housing (500-4000 households)', 'water source', 'multiple water sources', 'sewage system', 'farmland', 'common grazing land', 'access to external mill', 'massive prison']);

describe('a house\'s name on the Services tab', () => {
  test('is a link that draws nothing on the tab and nests nothing', () => {
    const { container } = render(
      <DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(town), navigateToEntity: () => {}, scope: null }}>
        <ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />
      </DossierEntityContext.Provider>,
    );

    // ── ANTI-VACUITY, asserted before the console is judged ──────────────────
    // RE-AIMED (LINKS 2): a house's name is the one link to its entry.
    const triggers = [...container.querySelectorAll('.lk-services-provider [role="link"][data-entity-type="institution"]')];
    expect(triggers.length, 'the Services tab offered no institution to expand')
      .toBeGreaterThan(0);

    // RS-19, kept in the RECORD since lane REVIEW-INTAKE unit 2 (2026-11-06): a row naming a
    // former proxy host (this city's Housing rows) is that house's OWN service, so the tab may
    // name it. Anchored: the city really has such rows, and their names render.
    const hosted = Object.values(town.availableServices).flat()
      .filter((svc) => FORMER_PROXY_HOSTS.has(String(svc.institution || '').toLowerCase()));
    expect(hosted.length, 'the fixture city has no row naming a former proxy house').toBeGreaterThan(0);
    for (const svc of hosted) {
      expect(container.textContent, `the row "${svc.name}" did not render`).toContain(svc.name);
      // anchored: the line above proves this row's name renders on the same page.
      expect(Object.keys(INSTITUTION_SERVICES[svc.institution] || {}), `${svc.institution} credited with ${svc.name}`).toContain(svc.name);
    }

    const before = container.innerHTML;
    fireEvent.click(triggers[0]);
    expect(container.innerHTML, 'the press drew something on the tab').toBe(before);
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    const nesting = errors.filter(line => NESTING_ERROR.test(line));
    expect(
      nesting,
      `\n${nesting.length} DOM-nesting error(s) on the Services tab:\n${nesting.join('\n')}\n`,
    ).toEqual([]);
  }, 60_000);
});
