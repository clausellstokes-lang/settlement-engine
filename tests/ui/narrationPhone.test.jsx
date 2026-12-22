/** @vitest-environment jsdom */
/**
 * narrationPhone.test.jsx: A PHONE READS AND DOES NOT CHANGE (MEND 2 (F)).
 * At a phone's width (PHONE VIEW 1's own check, useIsMobile(601)) the bookmark draws neither "Narrate with AI" nor "Narrate
 * again", on the reading rail or in Edit mode's verbs; at a desk's width both are drawn as before. What is drawn alone.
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
    render(<DossierRail name="Hand" names={null} settlement={TOWN} save={{ id: 'zq', name: 'Dunham', aiData: {} }} handlers={HANDLERS} editMode={editMode}
      narrativeEnabled isConfigured getCost={() => 5}><div className="lk-page">The page</div></DossierRail>);
  });
}
const lines = (/** @type {string} */ words) => screen.queryAllByRole('button', { name: new RegExp(`^${words}`) });

describe('a phone asks for no narration', () => {
  for (const editMode of [false, true]) {
    for (const [narrated, words] of /** @type {[boolean, string][]} */ ([[false, 'Narrate with AI'], [true, 'Narrate again']])) {
      test(`${editMode ? 'Edit mode' : 'the reading rail'}: "${words}" at a desk's width, not at a phone's`, async () => {
        await mount(editMode, narrated);
        expect(lines(words).length).toBeGreaterThan(0);
        cleanup();
        H.phone = true;
        await mount(editMode, narrated);
        expect(lines(words)).toEqual([]);
        // anchored: the page itself is drawn, and its other lines stand.
        expect(screen.getByText('The page')).toBeTruthy();
        if (!editMode) expect(lines('Session mode').length).toBeGreaterThan(0);
      });
    }
  }
});
