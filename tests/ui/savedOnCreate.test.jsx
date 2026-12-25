/** @vitest-environment jsdom */
/**
 * SAVED ON CREATE (the owner's words of 2026-12-25): from the save on, Create draws the saved settlement's own page, the component the Library opens.
 * The real store and the real wizard; the two dossiers are stand-ins that say which of them is drawn and what it was handed. The page itself, its
 * place on the screen and the roads to the Library and back are read in the browser (e2e/saved-on-create.spec.js).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn(), homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/store/saveMoments.js', () => ({ recordSaveMomentForActiveSave: vi.fn() }));
vi.mock('../../src/store/joinChosenCampaign.js', () => ({ joinChosenCampaign: vi.fn(() => Promise.resolve()) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/components/OutputContainer.jsx', async () => {
  const { SaveToLibraryButton } = await import('../../src/components/generate/SaveToLibraryButton.jsx');
  return { default: ({ draft }) => <div data-testid="draft">{draft.settlement.name}<SaveToLibraryButton {...draft} /></div> };
});
vi.mock('../../src/components/SettlementDetail.jsx', async () => {
  const { useEffect } = await import('react');
  const { useStore: store } = await import('../../src/store/index.js');
  function SettlementDetail({ detail }) {
    useEffect(() => { store.getState().hydrateFromSave(detail.saveData); }, [detail.saveData]);
    return <div data-testid="page" data-row={detail.saveData.id}>{detail.settlement.name}</div>;
  }
  return { default: SettlementDetail };
});

import { useStore } from '../../src/store/index.js';
import { saves } from '../../src/lib/saves.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { forgetCreateSave } from '../../src/components/generate/createSave.js';
import { sendForgeFromBar } from '../../src/lib/forgeFromBar.js';
import { setLeaveGuard } from '../../src/hooks/useRoute.js';
import { t } from '../../src/copy/index.js';

const INITIAL = useStore.getState();
const READER = 'u-1';
const TOWN = { id: 'town-1', name: 'Amberfold', tier: 'town', population: 900, mapEdits: {} };
const ROW = { id: 'save-1', user_id: READER, name: 'Amberfold', tier: 'town', accessState: 'active', settlement: TOWN };

function seat(more = {}) {
  useStore.setState({ ...INITIAL, auth: { ...INITIAL.auth, tier: 'free', role: 'user', user: { id: READER } }, settlement: TOWN, savedSettlementsOwnerId: READER, savedSettlementsLoaded: true, savedSettlements: [], ...more }, true);
}
const create = () => render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save to Library' }));
const turn = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });

beforeEach(() => { window.scrollTo = () => {}; window.history.replaceState(null, '', '/forge'); localStorage.clear(); forgetCreateSave(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); forgetCreateSave(); useStore.setState(INITIAL, true); });

describe('the save on Create', () => {
  test('once saved and read, the saved page stands in the draft\'s place, handed the Library\'s row, by one read', async () => {
    seat();
    vi.spyOn(saves, 'save').mockResolvedValue('save-1');
    const list = vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    create();
    await screen.findByTestId('draft');
    save();
    const page = await screen.findByTestId('page');
    expect(page.dataset.row).toBe('save-1');
    expect(screen.queryByTestId('draft')).toBeNull();
    expect(list, 'the line and the page share one read').toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe('/forge');
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Saved to Library'));
  });

  test('the draft stays drawn until the row has been read', async () => {
    seat();
    vi.spyOn(saves, 'save').mockResolvedValue('save-1');
    /** @type {(rows: any[]) => void} */ let answer = () => {};
    vi.spyOn(saves, 'list').mockReturnValue(new Promise((r) => { answer = r; }));
    create();
    await screen.findByTestId('draft');
    save();
    await waitFor(() => expect(useStore.getState().activeSaveId).toBe('save-1'));
    await turn();
    expect(screen.getByTestId('draft').textContent).toContain('Amberfold');
    expect(screen.queryByText(/Opening the settlement/)).toBeNull();
    await act(async () => { answer([ROW]); });
    await screen.findByTestId('page');
  });

  test('a save that fails, and one a full library refuses, leave the draft with today\'s sentence', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    seat();
    const asked = vi.spyOn(saves, 'save').mockRejectedValue(new Error('offline'));
    create();
    await screen.findByTestId('draft');
    save();
    expect((await screen.findByRole('alert')).textContent).toBe(t('errors.saveFailed'));
    asked.mockRejectedValue(new Error('save limit reached'));
    save();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(t('errors.libraryFull')));
    await turn();
    expect(screen.getByTestId('draft')).toBeTruthy();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  test('a list that cannot be read leaves the saved draft as it was', async () => {
    seat();
    vi.spyOn(saves, 'save').mockResolvedValue('save-1');
    vi.spyOn(saves, 'list').mockRejectedValue(new Error('offline'));
    create();
    await screen.findByTestId('draft');
    save();
    await screen.findByRole('button', { name: 'Saved to Library' });
    await turn();
    expect(screen.getByTestId('draft')).toBeTruthy();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  test('the save promised before a sign-in (the id stamped by its own road) opens the page too', async () => {
    seat();
    vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    create();
    await screen.findByTestId('draft');
    act(() => { useStore.getState().setActiveSaveId('save-1'); });
    expect((await screen.findByTestId('page')).dataset.row).toBe('save-1');
  });

  test('signed out, an id that stands opens nothing; a sign-out puts the draft back', async () => {
    seat({ activeSaveId: 'save-1', savedSettlements: [ROW] });
    create();
    await screen.findByTestId('page');
    await turn();
    act(() => { useStore.setState((s) => { s.auth = { ...s.auth, tier: 'anon', user: null }; s.activeSaveId = null; s.savedSettlements = []; s.savedSettlementsOwnerId = null; }); });
    expect((await screen.findByTestId('draft')).textContent).toContain('Amberfold');
    expect(screen.queryByTestId('page')).toBeNull();
  });
});

describe('a slow save: its answer comes to what stands there then', () => {
  const B = { id: 'town-2', name: 'Briar', tier: 'town', population: 400, mapEdits: {} };
  const forged = (town, at) => act(() => { useStore.setState({ settlement: town, activeSaveId: null, generatedAt: at }); });
  /** Presses the save and holds its answer. */
  async function pressed() {
    seat({ generatedAt: '2026-12-25T01:00:00Z' });
    /** @type {(id: string) => void} */ let answer = () => {};
    vi.spyOn(saves, 'save').mockReturnValue(new Promise((r) => { answer = r; }));
    vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    create();
    await screen.findByTestId('draft');
    save();
    await waitFor(() => expect(saves.save).toHaveBeenCalledTimes(1));
    return () => act(async () => { answer('save-1'); await new Promise((r) => setTimeout(r, 30)); });
  }

  test('the answer first: its page, as ever', async () => {
    const answers = await pressed();
    await answers();
    expect((await screen.findByTestId('page')).dataset.row).toBe('save-1');
  });

  test('after a discard: the form stays, and the settlement is in the Library', async () => {
    const answers = await pressed();
    act(() => { useStore.getState().clearSettlement(); });
    await answers();
    await turn();
    expect(useStore.getState().activeSaveId).toBeNull();
    expect(useStore.getState().settlement).toBeNull();
    expect(screen.queryByTestId('page')).toBeNull();
    expect(screen.getByRole('button', { name: /^Forge a/ })).toBeTruthy();
    await waitFor(() => expect(useStore.getState().savedSettlements).toEqual([ROW]));
  });

  test('after a new forge: the new settlement stands, unsaved, and offers its own save', async () => {
    const answers = await pressed();
    act(() => { useStore.getState().clearSettlement(); });
    forged(B, '2026-12-25T01:01:00Z');
    await answers();
    await turn();
    expect(useStore.getState().settlement.name).toBe('Briar');
    expect(useStore.getState().activeSaveId).toBeNull();
    expect((await screen.findByTestId('draft')).textContent).toContain('Briar');
    expect(screen.queryByTestId('page')).toBeNull();
    expect(screen.getByRole('button', { name: 'Save to Library' }).disabled).toBe(false);
  });

  test('while another is being forged: the forge lands on the page, not the old settlement', async () => {
    const answers = await pressed();
    act(() => { useStore.getState().clearSettlement(); });
    await answers();
    expect(useStore.getState().activeSaveId, 'the answer binds nothing').toBeNull();
    forged(B, '2026-12-25T01:01:00Z');
    await turn();
    expect((await screen.findByTestId('draft')).textContent).toContain('Briar');
    expect(useStore.getState().activeSaveId).toBeNull();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  test('the same sample visited again is another settlement', async () => {
    const answers = await pressed();
    forged({ ...TOWN }, '2026-12-25T01:01:00Z');
    await answers();
    await turn();
    expect(useStore.getState().activeSaveId).toBeNull();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  test('an id that stands for another settlement than the one in the editor opens nothing over it', async () => {
    seat({ settlement: B, activeSaveId: 'save-1', savedSettlements: [ROW] });
    vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    create();
    await screen.findByTestId('draft');
    await turn();
    expect(screen.queryByTestId('page')).toBeNull();
    expect(useStore.getState().settlement.name).toBe('Briar');
  });
});

describe('leaving Create and coming back', () => {
  async function savedAndLeft() {
    seat({ activeSaveId: 'save-1', savedSettlements: [ROW] });
    create();
    await screen.findByTestId('page');
    await turn();
    cleanup();
  }

  test('the settlement as it now is, though the Library emptied the store\'s id', async () => {
    await savedAndLeft();
    const now = { ...ROW, name: 'Harrowmere', settlement: { ...TOWN, name: 'Harrowmere' } };
    useStore.getState().clearSavedSettlements(READER);
    useStore.setState({ savedSettlements: [now], savedSettlementsLoaded: true });
    create();
    expect(screen.getByTestId('page').textContent, 'at once').toBe('Harrowmere');
    expect(screen.queryByTestId('draft')).toBeNull();
  });

  test('with the Library\'s list not read yet: no old draft is drawn, then the page', async () => {
    await savedAndLeft();
    useStore.getState().clearSavedSettlements(READER);
    vi.spyOn(saves, 'list').mockResolvedValue([ROW]);
    create();
    expect(screen.getByText(/Opening the settlement/)).toBeTruthy();
    expect(screen.queryByTestId('draft')).toBeNull();
    await screen.findByTestId('page');
  });

  test('deleted in the Library: the form', async () => {
    await savedAndLeft();
    useStore.setState({ savedSettlements: [], savedSettlementsLoaded: true, activeSaveId: null });
    create();
    await waitFor(() => expect(useStore.getState().settlement).toBeNull());
    expect(screen.queryByTestId('page')).toBeNull();
    expect(screen.queryByTestId('draft')).toBeNull();
    expect(screen.getByRole('button', { name: /^Forge a/ })).toBeTruthy();
  });

  test('a new settlement forged meanwhile is a new draft', async () => {
    await savedAndLeft();
    useStore.setState({ settlement: { ...TOWN, id: 'town-2', name: 'Briar' }, activeSaveId: null });
    create();
    expect((await screen.findByTestId('draft')).textContent).toContain('Briar');
    expect(screen.getByRole('button', { name: 'Save to Library' })).toBeTruthy();
  });
});

describe('the site bar\'s Forge on the saved page', () => {
  test('leaves at once, with no question', async () => {
    seat({ activeSaveId: 'save-1', savedSettlements: [ROW] });
    create();
    await screen.findByTestId('page');
    /** @type {boolean} */ let through = false;
    act(() => { through = sendForgeFromBar(); });
    expect(through).toBe(true);
    await waitFor(() => expect(useStore.getState().settlement).toBeNull());
    expect(screen.queryByText('Leave without saving?')).toBeNull();
    expect(screen.queryByTestId('page')).toBeNull();
  });

  test('is held where that page has a question of its own, and goes on once it is answered', async () => {
    seat({ activeSaveId: 'save-1', savedSettlements: [ROW] });
    create();
    await screen.findByTestId('page');
    /** @type {() => void} */ let go = () => {};
    const clear = setLeaveGuard((move) => { go = move; return false; });
    /** @type {boolean} */ let through = true;
    act(() => { through = sendForgeFromBar(); });
    expect(through, 'the press is held').toBe(false);
    expect(screen.getByTestId('page')).toBeTruthy();
    clear();
    act(() => go());
    await waitFor(() => expect(useStore.getState().settlement).toBeNull());
  });
});
