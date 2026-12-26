/** @vitest-environment jsdom */
/**
 * narrationPhone.test.jsx: WHAT A PHONE OFFERS OF THE ENHANCEMENT. At a phone's width (PHONE VIEW 1's own check, useIsMobile(601)) the bookmark
 * draws "Enhance", on the reading rail and in Edit mode's verbs, as at a desk's: the owner's order of 2026-12-26 in place of MEND 2 (F), since the
 * page and its order are made for a phone. "Remove enhancement", which changes the settlement, stays a desk's.
 */
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => H.phone && bp === 601 }));
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
const { useStore } = await import('../../src/store/index.js');
const { default: DossierRail } = await import('../../src/components/organic/DossierRail.jsx');

const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const HANDLERS = Object.fromEntries(['onSessionMode', 'onPolishAi', 'onRegenerateAi'].map((k) => [k, vi.fn()]));

beforeEach(() => {
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  useStore.setState({ phase: 'draft', eventLog: [], aiDailyLife: null, aiLoading: false, aiRegenerating: false,
    auth: { ...(useStore.getState().auth || {}), tier: 'premium' }, isElevated: () => true, canExport: () => true, dossierEntitlements: {} });
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); H.phone = false; });

async function mount(/** @type {boolean} */ editMode, /** @type {boolean} */ narrated) {
  useStore.setState({ aiSettlement: narrated ? /** @type {any} */ (TOWN) : null });
  await act(async () => {
    render(<DossierRail name="Hand" names={null} settlement={TOWN} save={{ id: 'zq', name: 'Dunham', aiData: {} }} handlers={HANDLERS} editMode={editMode} onRemoveNarration={() => {}}
      narrativeEnabled isConfigured getCost={() => 5}><div className="lk-page">The page</div></DossierRail>);
  });
}
const lines = (/** @type {string} */ words) => screen.queryAllByRole('button', { name: new RegExp(`^${words}`) });

describe('a phone offers the enhancement, and does not remove it', () => {
  for (const editMode of [false, true]) {
    for (const narrated of [false, true]) {
      test(`${editMode ? 'Edit mode' : 'the reading rail'}, ${narrated ? 'enhanced' : 'not enhanced'}: "Enhance" at a desk's width and at a phone's`, async () => {
        for (const phone of [false, true]) {
          H.phone = phone;
          await mount(editMode, narrated);
          expect(lines('Enhance').length, phone ? 'a phone' : 'a desk').toBeGreaterThan(0);
          expect(screen.getByText('The page')).toBeTruthy();
          if (!editMode) expect(lines('Remove enhancement')).toHaveLength(narrated && !phone ? 1 : 0);
          cleanup();
        }
      });
    }
  }
});
