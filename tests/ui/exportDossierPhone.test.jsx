/** @vitest-environment jsdom */
/**
 * tests/ui/exportDossierPhone.test.jsx: AT A PHONE'S WIDTH NO "Export dossier" ON A SETTLEMENT'S PAGE (the owner's order of
 * 2026-12-21, "Hide expose dossier from phone").
 *
 * At a phone's width (PHONE VIEW 1's own check, useIsMobile(601)) the bookmark's Actions draw no "Export dossier", in the
 * reading rail or in Edit mode's verbs; at a desk's width it is drawn as before. What is drawn alone: no gate, price or
 * purchase word moves.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => H.phone && bp === 601 }));
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
const { useStore } = await import('../../src/store/index.js');
const { default: DossierRail } = await import('../../src/components/organic/DossierRail.jsx');

const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const SAVE = { id: 'zq-save', name: 'Dunham', aiData: {} };
const HANDLERS = Object.fromEntries(['onCanonize', 'onApplyEvent', 'onSessionMode', 'onEdit', 'onPolishAi', 'onRegenerateAi', 'onExport', 'onShare', 'onPlaceOnMap'].map((k) => [k, vi.fn()]));
const VERBS = { canEdit: true, toggleEditMode: vi.fn(), exportAllowed: true, exporting: false, onOpenExportSheet: vi.fn(), settlement: TOWN, saveId: SAVE.id };

beforeEach(() => {
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  window.HTMLElement.prototype.scrollIntoView = function () {};
  useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false,
    auth: { ...(useStore.getState().auth || {}), tier: 'premium' }, isElevated: () => true, canExport: () => true, dossierEntitlements: {}, isSettlementClockBound: () => false });
  vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); H.phone = false; });

/** @param {boolean} editMode */
async function mount(editMode) {
  await act(async () => {
    render(<DossierRail name="Hand" names={null} settlement={TOWN} save={SAVE} handlers={HANDLERS} canEdit editMode={editMode}
      editVerbs={editMode ? VERBS : null}><div className="lk-page" /></DossierRail>);
  });
}
const exportLines = () => screen.queryAllByRole('button', { name: /^Export dossier/ });

describe('"Export dossier" at a phone\'s width', () => {
  for (const editMode of [false, true]) {
    test(`${editMode ? 'Edit mode' : 'the reading rail'}: drawn at a desk's width`, async () => {
      await mount(editMode);
      expect(exportLines().length).toBeGreaterThan(0);
    });
    test(`${editMode ? 'Edit mode' : 'the reading rail'}: not drawn at a phone's width`, async () => {
      H.phone = true;
      await mount(editMode);
      expect(exportLines()).toEqual([]);
    });
  }
});
