/** @vitest-environment jsdom */
/**
 * tests/ui/partyLiveInPlace.test.jsx — LIVE (2026-12-05): a new copy arriving on the players' page
 * is taken IN PLACE. The dossier view is not remounted, so what the player had open (a tab, a card,
 * a search) stays as it was, and the notice is a polite status that takes no focus.
 */
import React, { useEffect, useState } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

const mounts = vi.hoisted(() => ({ count: 0 }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
// A stand-in for the dossier view that holds its own state, as OutputContainer holds the open tab.
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  default: function Body({ dossier, barVisit }) {
    const [tab, setTab] = useState('overview');
    useEffect(() => { mounts.count += 1; }, []);
    return (
      <div data-testid="dossier-body" data-tab={tab} data-name={dossier?.settlement?.npcs?.[0]?.name || ''}>
        <button type="button" onClick={() => setTab('people')}>People</button>
        {barVisit?.line}
      </div>
    );
  },
}));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => <button type="button">Report</button> }));

const state = { savedSettlements: [] };
vi.mock('../../src/store/index.js', () => {
  function useStore(sel) { return sel(state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => state;
  return { useStore };
});

const copy = (name) => ({
  id: 'd1', slug: 'u'.repeat(42), name: 'Saltmoor', unlisted: true, authorName: 'The Owner', liveUpdates: true,
  settlement: { name: 'Saltmoor', npcs: [{ id: 'n1', name }] },
});

afterEach(() => { cleanup(); mounts.count = 0; });

describe("a new copy on the players' page", () => {
  test('is taken in place: no remount, the open tab kept, the new words shown, a polite notice', async () => {
    const GalleryDetail = (await import('../../src/components/gallery/GalleryDetail.jsx')).default;
    const props = { auth: { user: null }, onNavigate: vi.fn(), onVote: vi.fn(), onOpen: vi.fn(), onReport: vi.fn() };
    const { rerender } = render(<GalleryDetail dossier={copy('Ada')} {...props} />);
    const body = await screen.findByTestId('dossier-body');
    fireEvent.click(screen.getByRole('button', { name: 'People' }));
    expect(body.getAttribute('data-tab')).toBe('people');
    const focused = document.activeElement;

    rerender(<GalleryDetail dossier={copy('Ada the Bold')} actionNotice="Updated just now." {...props} />);
    const after = await screen.findByTestId('dossier-body');
    expect(after).toBe(body);
    expect(mounts.count).toBe(1);
    expect(after.getAttribute('data-tab')).toBe('people');
    expect(after.getAttribute('data-name')).toBe('Ada the Bold');
    const notice = screen.getByText('Updated just now.');
    expect(notice.getAttribute('role')).toBe('status');
    expect(notice.getAttribute('aria-live')).toBe('polite');
    expect(document.activeElement).toBe(focused);
  });
});
