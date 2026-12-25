/** @vitest-environment jsdom */
/**
 * draftPhoneNoShare.test.jsx: A PHONE IS OFFERED NO SHARE AFTER SAVING (row 457, HELD). A phone reads a settlement and does not
 * share it, on a new settlement's page as on the saved one: once the settlement is saved, a desk's bookmark has "Share" and
 * "Export dossier", a phone's has neither. RE-AIMED 2026-12-25 (the owner: "the export dossier needs to be hidden from all bookmarks"): the export stands on
 * a desk's from launch on; before it, for nobody.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const W = vi.hoisted(() => ({ phone: false, store: { auth: { tier: 'free' }, activeSaveId: 's-1', savedSettlements: [{ id: 's-1', name: 'Lyssoka' }] } }));
vi.mock('../../src/store/index.js', () => { const useStore = (selector) => selector(W.store); useStore.getState = () => W.store; return { useStore }; });
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => W.phone, getIsMobile: () => W.phone }));
vi.mock('../../src/components/generate/SaveToLibraryButton.jsx', () => ({ SaveToLibraryButton: () => <span>Saved to Library</span> }));
vi.mock('../../src/components/BuyThisDossier.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/generate/ExportDraftButton.jsx', () => ({ default: () => <span>Export dossier</span> }));

const { default: DraftActions } = await import('../../src/components/organic/DraftActions.jsx');
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });
const acts = () => {
  const { container } = render(<DraftActions draft={{ settlement: { name: 'Lyssoka', tier: 'town' }, canSave: true }} reveal={() => {}} />);
  return [...container.querySelectorAll('[data-draft-action]')].map((li) => li.getAttribute('data-draft-action'));
};

describe('a new settlement\'s Actions once it is saved', () => {
  it('on a desk: the save and the share; with purchases open the export too', () => {
    W.phone = false;
    expect(acts()).toEqual(['save', 'share']);
    cleanup(); vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    expect(acts()).toEqual(['save', 'share', 'export']);
  });
  it('on a phone: the save alone, also with purchases open', () => {
    W.phone = true;
    expect(acts()).toEqual(['save']);
    cleanup(); vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    expect(acts()).toEqual(['save']);
  });
});
