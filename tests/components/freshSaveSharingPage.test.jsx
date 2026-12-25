/** @vitest-environment jsdom */
/**
 * CURES AFTER 17, item (31), SECURITY CLASS (the twenty-third chair's ruling): A SETTLEMENT SAVED DURING A VISIT REACHES ITS OWN
 * PAGE, WITH ITS COMMUNITY TAB AND ITS SHARING PAGE, WITHOUT LEAVING THE PAGE.
 *
 * Right after a fresh save's stamp, the three places that stamp one (generate/SaveToLibraryButton.jsx, SettlementsPanel.jsx,
 * BuyThisDossier.jsx) load `src/store/freshSaveListRead.js`, which does the Library's own read and hands the server's rows to
 * the store. The page here reads the store as the settlement's own page does (SettlementDetail.jsx: the listed row of the
 * save's id, handed to `makerCommunityPages`). Where the store's owner of the list is not the reader, the Library's boundary
 * comes first, keeping the fresh id. A failed read changes nothing.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/pendingSaveDraft.js', () => ({ writeDraft: vi.fn(), clearDraft: vi.fn() }));
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import { useStore } from '../../src/store/index.js';
import { saves } from '../../src/lib/saves.js';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import { makerCommunityPages } from '../../src/components/gallery/MakerCommunity.jsx';

const INITIAL = useStore.getState();
afterEach(() => { cleanup(); vi.restoreAllMocks(); useStore.setState(INITIAL, true); });

const READER = 'u-31';
const FRESH = 'save-31';
const ROW = { id: FRESH, user_id: READER, name: 'Eisenmoor', tier: 'town', is_active: true };

/** The settlement's own page, read from the store as SettlementDetail.jsx reads it. */
function OwnPage() {
  const saveId = useStore((s) => s.activeSaveId);
  const auth = useStore((s) => s.auth);
  const listing = useStore((s) => (saveId != null
    ? s.savedSettlements.find((x) => String(x.id) === String(saveId)) || null : null));
  const pages = makerCommunityPages({ save: listing, saveId, auth, settlement: { name: 'Eisenmoor' } }) || [];
  return <nav aria-label="Community">{pages.map((p) => <span key={p.id}>{p.label}</span>)}</nav>;
}

function seat({ listOwner }) {
  useStore.setState({ ...INITIAL, auth: { ...INITIAL.auth, tier: 'premium', role: 'user', user: { id: READER } } }, true);
  useStore.getState().clearSavedSettlements(listOwner);
}

function visit() {
  render(<><SaveToLibraryButton settlement={{ name: 'Eisenmoor', tier: 'town', mapEdits: {} }} canSave isMobile={false} onSignIn={() => {}} /><OwnPage /></>);
  fireEvent.click(screen.getByRole('button', { name: /save to library/i }));
}

describe('(31): a fresh save reaches its own page with its Sharing page, without leaving the page', () => {
  test('the list\'s owner is the reader: the save returns an id and the Sharing page appears', async () => {
    seat({ listOwner: READER });
    vi.spyOn(saves, 'save').mockResolvedValue(FRESH);
    const list = vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    visit();
    await waitFor(() => expect(screen.getByText('Sharing')).toBeTruthy());
    expect(list).toHaveBeenCalledTimes(1);
    const s = useStore.getState();
    expect(s.activeSaveId).toBe(FRESH);
    expect(s.savedSettlements).toEqual([ROW]);
    expect(s.savedSettlementsOwnerId).toBe(READER);
  });

  test('the list\'s owner is not the reader: the Library\'s boundary keeps the fresh id, then the Sharing page appears', async () => {
    seat({ listOwner: null });
    useStore.setState({ savedSettlements: [{ id: 'other', user_id: 'someone-else' }], savedSettlementsLoaded: true });
    vi.spyOn(saves, 'save').mockResolvedValue(FRESH);
    vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    visit();
    await waitFor(() => expect(screen.getByText('Sharing')).toBeTruthy());
    const s = useStore.getState();
    expect(s.activeSaveId).toBe(FRESH);
    expect(s.savedSettlementsOwnerId).toBe(READER);
    expect(s.savedSettlements).toEqual([ROW]);
  });

  test('the read fails: the page draws what it drew before, the fresh id kept', async () => {
    seat({ listOwner: READER });
    vi.spyOn(saves, 'save').mockResolvedValue(FRESH);
    const list = vi.spyOn(saves, 'list').mockRejectedValue(new Error('offline'));
    visit();
    await waitFor(() => expect(list).toHaveBeenCalledTimes(1));
    await screen.findByRole('button', { name: /saved to library/i });
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByText('Sharing')).toBeNull();
    expect(useStore.getState().activeSaveId).toBe(FRESH);
    expect(useStore.getState().savedSettlements).toEqual([]);
  });

  test('two asks in one moment share one read, and a later ask reads afresh', async () => {
    seat({ listOwner: READER });
    const list = vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    const { readListAfterFreshSave } = await import('../../src/store/freshSaveListRead.js');
    expect(await Promise.all([readListAfterFreshSave(FRESH), readListAfterFreshSave(FRESH)])).toEqual([true, true]);
    expect(list).toHaveBeenCalledTimes(1);
    await readListAfterFreshSave(FRESH);
    expect(list).toHaveBeenCalledTimes(2);
  });

  test('each of the three places that stamp a fresh save calls the read right after the stamp', () => {
    const places = [
      ['src/components/generate/SaveToLibraryButton.jsx', 'saveId', '../../store/freshSaveListRead.js'],
      ['src/components/SettlementsPanel.jsx', 'newSaveId', '../store/freshSaveListRead.js'],
      ['src/components/BuyThisDossier.jsx', 'newSaveId', '../store/freshSaveListRead.js'],
    ];
    for (const [file, id, path] of places) {
      const lines = readFileSync(file, 'utf8').split('\n');
      const stamp = lines.findIndex((l) => l.includes(`setActiveSaveId(${id});`));
      expect(stamp, file).toBeGreaterThan(-1);
      const next = lines.slice(stamp + 1, stamp + 4).join('\n');
      expect(next, file).toContain(`import('${path}').then(({ readListAfterFreshSave }) => readListAfterFreshSave(${id}))`);
    }
  });
});
