/** @vitest-environment jsdom */
/**
 * removeNarration.test.jsx: "REMOVE ENHANCEMENT" (row 463). The home page and About say of an enhancement "You can remove it.": the
 * bookmark of an enhanced settlement has the line, after "Enhance", on a desk; its question stands in the line's place; and
 * the act deletes what the question's sentence says and nothing else.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const W = vi.hoisted(() => ({ phone: false, update: vi.fn(async () => ({})) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => W.phone }));
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
vi.mock('../../src/lib/saves.js', async (original) => ({ ...(await original()), saves: { update: (...a) => W.update(...a) } }));
import { useStore } from '../../src/store/index.js';
import { createAiSlice } from '../../src/store/aiSlice.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';

beforeAll(() => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  window.HTMLElement.prototype.scrollIntoView = function () {};
});
beforeEach(() => { W.phone = false; W.update.mockClear(); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const TOWN = { name: 'Dunham', tier: 'town', population: 2400, config: {} };
const NARRATED = { id: 'q-save', name: 'Dunham', aiData: { aiSettlement: { thesis: 'x' } } };
async function rail({ save = NARRATED, loading = false } = {}) {
  useStore.setState({ phase: 'draft', eventLog: [], aiSettlement: null, aiDailyLife: null, aiLoading: false, aiRegenerating: false,
    isElevated: () => false, canExport: () => true, dossierEntitlements: {} });
  const onRemove = vi.fn();
  await act(async () => { render(<DossierRail name="Hand" settlement={TOWN} save={save} handlers={{ onRegenerateAi: vi.fn(), onPolishAi: vi.fn() }} canEdit
    aiLoading={loading} aiRegenerating={loading} onRemoveNarration={onRemove}><div className="lk-page" /></DossierRail>); });
  const lines = () => [...document.querySelectorAll('.lk-dr .lk-dr__act .lk-act__words')].map((x) => x.textContent);
  const press = async (text) => act(async () => { fireEvent.click([...document.querySelectorAll('.lk-dr button')].find((b) => b.textContent.trim().startsWith(text))); });
  return { onRemove, lines, press };
}

describe('the line and its question', () => {
  test('it stands after "Enhance" on an enhanced settlement, and on no other', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); // RE-AIMED (2026-12-26): "Enhance" is hidden while purchases are closed, on an enhanced settlement too; the line itself stands either way (below)
    const { lines } = await rail();
    const at = lines().indexOf('Enhance');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(lines()[at + 1]).toBe('Remove enhancement');
    cleanup();
    expect((await rail({ save: { ...NARRATED, aiData: {} } })).lines()).not.toContain('Remove enhancement'); // anchored: the same rail holds it above
  });
  test('not at a phone\'s width, and not while a narration is being written', async () => {
    W.phone = true;
    expect((await rail()).lines()).not.toContain('Remove enhancement'); // anchored: a desk's rail holds it, above
    cleanup(); W.phone = false;
    expect((await rail({ loading: true })).lines()).not.toContain('Remove enhancement'); // anchored: a desk's rail holds it, above
  });
  test('pressed, its question stands in its place, in its words; "Cancel" keeps the narration, the other answer removes it', async () => {
    const { onRemove, lines, press } = await rail();
    await press('Remove enhancement');
    const q = document.querySelector('.lk-dr [data-question]');
    expect(document.querySelector('[role="dialog"], [aria-modal]')).toBeNull();
    for (const w of ['Remove the enhancement?', 'The enhanced text and the Guidance page are deleted; the simulated text stays. This cannot be undone.']) expect(q.textContent).toContain(w);
    expect([...q.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Cancel', 'Remove enhancement']);
    await act(async () => { fireEvent.click(q.querySelector('button')); });
    expect(onRemove).not.toHaveBeenCalled();
    expect(lines()).toContain('Remove enhancement');
    await press('Remove enhancement');
    await act(async () => { fireEvent.click([...document.querySelectorAll('.lk-dr [data-question] button')][1]); });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe('the act: the narrated text and the Guidance page go, nothing else', () => {
  test('the simulated text, the notes, the people, the edits and the shared copy are as they were', async () => {
    const settlement = { ...TOWN, npcs: [{ id: 'n1', name: 'Mara' }], arrivalScene: 'The simulated scene.' };
    const row = {
      id: 'q-save', name: 'Dunham', settlement, dossier_edits: [{ part: 'part:arrivalScene', words: 'x' }], is_public: true, gallery_share_narrated: true,
      aiData: { aiSettlement: { thesis: 'x', arrivalScene: 'The narrated scene.', dmCompass: { hooks: ['h'] } }, aiDailyLife: { dawn: 'd' }, narrativeMode: 'narrated',
        chronicle: [{ id: 'c1' }], pinnedNpcs: ['n1'], dossierNotes: { dm: 'my note' } },
    };
    const updateSavedSettlement = vi.fn();
    const store = create(immer((...a) => ({ ...createAiSlice(...a), activeSaveId: 'q-save', settlement, savedSettlements: [row],
      updateSavedSettlement, _appendChronicleEntry: vi.fn(async () => {}) })));
    store.setState((s) => { s.aiSettlement = row.aiData.aiSettlement; s.showNarrative = true; });

    await store.getState().revertCurrentToRaw('q-save');

    expect(store.getState().aiSettlement).toBeNull();
    expect(store.getState().settlement).toEqual(settlement);
    // what is written, on the page's copy and to the account: the narration's own field and no other
    expect(W.update).toHaveBeenCalledTimes(1);
    for (const [id, patch] of [W.update.mock.calls[0], updateSavedSettlement.mock.calls[0]]) {
      expect(id).toBe('q-save');
      expect(Object.keys(patch)).toEqual(['aiData']);
      const { aiSettlement, aiDailyLife, narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint, ...kept } = patch.aiData;
      expect({ aiSettlement, aiDailyLife, narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint })
        .toEqual({ aiSettlement: null, aiDailyLife: null, narrativeMode: 'raw', narrativeGeneratedAt: null, narrativeSourceFingerprint: null });
      expect(kept).toMatchObject({ chronicle: [{ id: 'c1' }], pinnedNpcs: ['n1'], dossierNotes: { dm: 'my note' } });
    }
  });
});
