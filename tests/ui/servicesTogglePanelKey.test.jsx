/**
 * @vitest-environment jsdom
 *
 * tests/ui/servicesTogglePanelKey.test.jsx
 *
 * Regression net for the service force/exclude toggle-key contract.
 *
 * Multiple generated institutions can fuzzy-match the SAME catalog service
 * key (svcKey) and get grouped under one row in ServicesTogglePanel — e.g.
 * both "Grand Market" and "Market" resolve to the INSTITUTION_SERVICES key
 * "Market". The generator (getServicesForInstitution) resolves each
 * institution's override against `${resolvedKey}_service_${name}` (its
 * keyToggleKey, where resolvedKey === svcKey) OR its own instance name.
 *
 * The bug: the panel wrote toggles keyed by the FIRST grouped display name
 * (`catalogNames[0]_service_...`). When catalogNames[0] differed from the
 * svcKey, that key matched neither the other institutions' instToggleKey nor
 * the shared keyToggleKey, so the toggle silently didn't apply to any
 * institution except (coincidentally) one whose instance name equalled
 * catalogNames[0].
 *
 * The fix: write toggles keyed by svcKey (the catalog key), which the
 * generator resolves for EVERY grouped institution via keyToggleKey.
 *
 * This test seeds a catalog whose first-inserted institution name
 * ("Grand Market") differs from its svcKey ("Market"), drives the force-all
 * bulk write, and asserts every written key is prefixed by the svcKey — not
 * the leading display name. Before the fix it would be keyed "Grand Market_*"
 * and fail.
 */

import { describe, test, expect, afterEach, vi, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

// Seed catalog: two institutions that both fuzzy-match the "Market" service
// key, with the NON-svcKey name inserted first so catalogNames[0] ("Grand
// Market") differs from the svcKey ("Market"). This is the exact shape that
// exposed the bug.
const MOCK_CATALOG = {
  Commerce: {
    'Grand Market': {},
    Market: {},
  },
};

vi.mock('../../src/store/selectors.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    selectTierForGrid: () => 'City',
    selectCurrentCatalog: () => MOCK_CATALOG,
  };
});

import { useStore } from '../../src/store/index.js';
import ServicesTogglePanel from '../../src/components/ServicesTogglePanel.jsx';
import { resolveServiceCatalogKey } from '../../src/generators/services/institutionServices.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';

/**
 * RS-20's red-first set: the 29 of 268 live institution names (the 1000-settlement corpus,
 * 2026-10-30) whose menu the panel's old fuzzy-only matcher resolved DIFFERENTLY from the
 * generator (exact key -> LOCALE_SERVICE_OVERRIDES -> fuzzy). Measured, not chosen.
 */
const MISMATCHED_29 = Object.freeze([
  'Alehouse', 'Apothecary', "Assassins' guild", 'Beast trainers', 'Brothel', 'Carpenter',
  'Common grazing land', 'Craft guilds (30-80)', 'District markets (5-10)', 'Dwellings (5-25)',
  'Dwellings (1-8)', 'Dwellings (15-100)', 'Farmland', 'Housing (500-4000 households)',
  'Housing (75-650 households)', 'International trade center', "Mages' district",
  'Massive prison', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)',
  'Multiple courthouses', 'Multiple water sources', 'Parish churches (10-30)',
  'Red light district', 'Sewage system', 'Taverns (5-20)', 'Theaters', 'Water source',
  "Wizard's tower",
]);

afterEach(cleanup);
beforeEach(() => {
  useStore.getState().setServiceToggles({});
});

describe('ServicesTogglePanel toggle-key contract', () => {
  test('force-all writes toggles keyed by svcKey, not the leading display name', () => {
    render(<ServicesTogglePanel />);

    // ControlsStrip exposes a force-all control; click it to drive bulkForce.
    const forceBtn = screen.getByRole('button', { name: /force all/i });
    fireEvent.click(forceBtn);

    const toggles = useStore.getState().servicesToggles;
    const keys = Object.keys(toggles);

    // Something was written.
    expect(keys.length).toBeGreaterThan(0);

    // Every written key is prefixed by the svcKey "Market_service_", which the
    // generator's keyToggleKey (`${resolvedKey}_service_...`) resolves for BOTH
    // "Grand Market" and "Market" institutions.
    for (const k of keys) {
      expect(k.startsWith('Market_service_')).toBe(true);
    }

    // Regression guard: NOT keyed by the leading display name (the old bug),
    // which would have keyed everything under "Grand Market_service_..." and
    // never applied to the "Market" institution.
    expect(keys.some((k) => k.startsWith('Grand Market_service_'))).toBe(false);

    // And every value is the forced object shape.
    for (const v of Object.values(toggles)) {
      expect(v).toMatchObject({ allow: true, force: true, forceExclude: false });
    }

    // RS-20 (chair ruling 2026-10-30): the forced count is said ONCE per row (the duplicate
    // badge beside the name is cut), and each service shows the category it files under.
    const rowHeader = screen.getByRole('button', { name: / services$/ });
    const forcedBadges = [...rowHeader.querySelectorAll('span')]
      .filter((el) => /^\d+ forced$/.test(el.textContent || ''));
    expect(forcedBadges, 'the row header says its forced count more than once').toHaveLength(1);
    fireEvent.click(rowHeader);
    // 'Price discovery' (shown as "Comparing prices") is a Market service registered as information.
    const card = screen.getByText('Comparing prices').closest('.svc-card-row');
    expect(card, 'the Market row did not expand to its services').toBeTruthy();
    expect(card.textContent).toContain('Information');

    // RS-20, THE RESOLVER (chair grant 2026-10-30): the panel keys a toggle by the menu the
    // GENERATOR will read. Over the 29 names the old matcher sent elsewhere, force-all must
    // write exactly the catalog keys resolveServiceCatalogKey returns for them.
    cleanup();
    useStore.getState().setServiceToggles({});
    MOCK_CATALOG.Mixed = Object.fromEntries(MISMATCHED_29.map((name) => [name, {}]));
    try {
      render(<ServicesTogglePanel />);
      fireEvent.click(screen.getByRole('button', { name: /force all/i }));
      const written = new Set(Object.keys(useStore.getState().servicesToggles)
        .map((k) => k.slice(0, k.indexOf('_service_'))));
      const expected = new Set(['Grand Market', 'Market', ...MISMATCHED_29]
        .map((name) => resolveServiceCatalogKey(name))
        // A house with an EMPTY menu (Water source, Sewage system: lane REVIEW-INTAKE unit 2)
        // has nothing to toggle, so the panel writes no key for it.
        .filter((key) => key && Object.keys(INSTITUTION_SERVICES[key] || {}).length > 0));
      expect(expected.size, 'the generator resolves none of the 29, so the arm is vacuous').toBeGreaterThan(10);
      expect([...written].sort(), 'the panel keys toggles by a menu the generator does not read')
        .toEqual([...expected].sort());
    } finally {
      delete MOCK_CATALOG.Mixed;
    }
  });
});
