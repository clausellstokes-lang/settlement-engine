/** @vitest-environment jsdom */
/**
 * forcedHouseNotes.test.jsx — FORCED-A (2), MOVED TO THE CONFIGURATION (the owner's veto of the dossier lines, the chair's
 * ruling of 2026-12-05): the institution picker says, from the configuration alone and before any birth, what a required
 * house's settings decide; the dossier says none of it.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import InstitutionalGrid from '../../src/components/InstitutionalGrid.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { forcedHouseNotesOf } from '../../src/components/forcedHouseNotes.js';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const WIZ = "Wizard's tower";
const REQUIRE = { [`city::Magic::${WIZ}`]: { allow: true, require: true, forceExclude: false } };
const EXCLUDE_ALL = { [`all::Magic::${WIZ}`]: { allow: false, require: false, forceExclude: true } };
const MAGIC_ON = { ...DEFAULT_CONFIG, settType: 'city', magicExists: true, priorityMagic: 50 };
const MAGIC_OFF = { ...MAGIC_ON, magicExists: false };

beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  }
  await loadGenerationLawPayloads();
});
afterEach(() => cleanup());

describe('FORCED-A (2) in the configuration: what a required house\'s settings decide', () => {
  it('(i) REQUIRED AND EXCLUDED, by the toggle reader\'s own precedence: said; the conflict removed, not said', () => {
    expect(forcedHouseNotesOf({ toggles: { ...REQUIRE, ...EXCLUDE_ALL }, tier: 'city', config: MAGIC_ON }))
      .toEqual([{ name: WIZ, kind: 'requiredAndExcluded', line: "Wizard’s tower: forced and excluded. Force wins, so it will be placed." }]);
    expect(forcedHouseNotesOf({ toggles: REQUIRE, tier: 'city', config: MAGIC_ON })).toEqual([]);
    // the reader resolves the EXCLUSION first (the tier key excludes, `all::` requires): no promise is made
    expect(forcedHouseNotesOf({ toggles: { [`city::Magic::${WIZ}`]: { allow: false, require: false, forceExclude: true }, [`all::Magic::${WIZ}`]: { require: true } }, tier: 'city', config: MAGIC_ON })).toEqual([]);
  });

  it('(ii) MAGIC OFF decides a magic house: said; magic on, not said; a Shipyard whose sea access is left to chance, not said', () => {
    expect(forcedHouseNotesOf({ toggles: REQUIRE, tier: 'city', config: MAGIC_OFF }))
      .toEqual([{ name: WIZ, kind: 'noMagic', line: "Wizard’s tower: magic does not work here, so it will not be placed." }]);
    expect(forcedHouseNotesOf({ toggles: REQUIRE, tier: 'city', config: MAGIC_ON })).toEqual([]);
    const shipyard = { 'city::Economy::Shipyard': { allow: true, require: true, forceExclude: false } };
    expect(forcedHouseNotesOf({ toggles: shipyard, tier: 'city', config: { ...MAGIC_OFF, tradeRouteAccess: 'random_trade' } })).toEqual([]);
    expect(forcedHouseNotesOf({ toggles: shipyard, tier: 'city', config: { ...MAGIC_ON, tradeRouteAccess: 'random_trade' } })).toEqual([]);
  });

  it('THE PICKER prints the note under its help line; the conflict removed, it prints none', () => {
    useStore.setState({ config: { ...useStore.getState().config, ...MAGIC_OFF }, institutionToggles: { ...REQUIRE }, categoryToggles: {} });
    const a = render(<InstitutionalGrid />);
    expect(a.getByTestId('institutions-force-notes').textContent).toBe("Wizard’s tower: magic does not work here, so it will not be placed.");
    cleanup();
    useStore.setState({ config: { ...useStore.getState().config, ...MAGIC_ON }, institutionToggles: { ...REQUIRE, ...EXCLUDE_ALL } });
    const b = render(<InstitutionalGrid />);
    expect(b.getByTestId('institutions-force-notes').textContent).toBe("Wizard’s tower: forced and excluded. Force wins, so it will be placed.");
    cleanup();
    useStore.setState({ institutionToggles: { ...REQUIRE } });
    const c = render(<InstitutionalGrid />);
    // RE-AIMED 2026-12-22 (RUN 2, the nineteenth chair's row D13, N-96 point 6 ruling (n)): the help line stands in the Guide, so
    // the render is proved by the row of the forced house itself.
    for (const b of c.container.querySelectorAll('button[aria-expanded="false"]')) fireEvent.click(b);
    expect([...c.container.querySelectorAll('.cr-good-name')].map((n) => n.textContent), 'anti-vacuity: the picker rendered').toContain('Wizard\u2019s tower');
    expect(c.queryByTestId('institutions-force-notes')).toBeNull(); // anchored: the house's row above is the same render
  }, 120000);

  it('THE DOSSIER says none of it: a P2-shaped record\'s Institutions tab prints neither "Not placed" nor "Kept although excluded", on either audience', () => {
    const town = generateSettlementPipeline(birthConfig({ ...MAGIC_ON, _institutionToggles: { ...REQUIRE, ...EXCLUDE_ALL } }), null, { seed: 'forced-a-kept-0', customContent: {} });
    expect(town.institutions.some((/** @type {any} */ i) => i.name === WIZ), 'anti-vacuity: the require kept the excluded house').toBe(true);
    for (const publicDossier of [false, true]) {
      const r = render(<InstitutionsTab settlement={town} publicDossier={publicDossier} />);
      expect(r.getAllByTestId('institution-card').length, 'anti-vacuity: the tab rendered its houses').toBeGreaterThan(0); // re-aimed (TABS SWITCH D 1, T-19 point 2 (c)): the roll's houses
      expect(/Not placed:|Kept although excluded:/.test(r.container.textContent)).toBe(false); // anchored: the houses above are the same render
      cleanup();
    }
  }, 120000);
});
