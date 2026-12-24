/** @vitest-environment jsdom */
/**
 * powerPageMakersChoice.test.jsx: THE POWER PAGE TELLS NO READER WHAT THE MAKER CHOSE BY HAND (row 517, HELD; its other half is
 * sharedPageMakersHand.test.jsx). Where the maker named the powers a house backs, the maker's own page says so over the houses;
 * a shared page and a private link print the same houses under the same power, and not that line.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { SUPPORT_BASIS } from '../../src/domain/dossier/powerSupport.js';

beforeAll(() => { if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); });
afterEach(cleanup);

const TOWN = {
  id: 'settlement.orderby', name: 'Orderby', tier: 'town', population: 2400, npcs: [],
  institutions: [
    { name: 'Granary', category: 'Economy', _userEdits: { backs: { value: 'Town Council', original: '', editedAt: 1 } } },
    { name: 'Docks/port facilities' },
    { name: 'Counting house', category: 'Economy', factionSource: 'Merchant Council' },
  ],
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'government', power: 55, isGoverning: true, desc: 'The seat.' },
    { faction: 'Merchant Council', category: 'economy', power: 45, desc: 'The traders.' },
  ] },
};
const page = (/** @type {object} */ viewer) => String(render(<PowerTab powerStructure={TOWN.powerStructure} settlement={TOWN} narrativeNote={null} {...viewer} />).container.textContent);

describe('the reason a house stands under a power, where the maker named it', () => {
  test('the maker\'s own page says that it is their choice', () => {
    const text = page({});
    expect(text).toContain('Granary');
    expect(text).toContain(SUPPORT_BASIS.authored);
  });
  for (const [who, viewer] of Object.entries({ 'a shared page': { publicDossier: true }, 'a private link': { publicDossier: true, playerView: true } })) {
    test(`${who} prints the house and not the reason; every other reason stands`, () => {
      const text = page(viewer);
      expect(text).toContain('Granary');
      expect(text).not.toContain(SUPPORT_BASIS.authored); // anchored: the house it stands over on the maker's page is printed above
      // RE-AIMED 2026-12-22 (RUN 2, row 1081): the reasons by a power's kind left the page ("A commercial house of this power" among them);
      // "Founded by this power" stays, and stands on every page over the house the power raised
      expect(text).toContain('Counting house');
      expect(text).toContain(SUPPORT_BASIS.founded);
    });
  }
});
