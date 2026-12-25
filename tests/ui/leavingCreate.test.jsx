/** @vitest-environment jsdom */
/**
 * LEAVING CREATE, THE ROADS A TEST BROWSER DOES NOT TAKE BY ITSELF (the owner's orders of 2026-12-25; generate/useLeavingCreate.js): the page come
 * back to out of the browser's own memory, the page gone by a road that asked nobody, a move to the page one is on, a stale entry. The real store and
 * the real wizard, the dossier a stand-in. The roads a person takes are read in the browser (e2e/leaving-create.spec.js).
 */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn(), homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/components/OutputContainer.jsx', () => ({ default: ({ draft }) => <div data-testid="draft">{draft.settlement.name}</div> }));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { navigate } from '../../src/hooks/useRoute.js';
import { INTENTS, clearPending, readPending, setPending } from '../../src/lib/authIntents.js';

const INITIAL = useStore.getState();
const TOWN = { id: 'town-1', name: 'Amberfold', tier: 'town', population: 900 };
const create = async () => { const view = render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />); await screen.findByTestId('draft'); return view; };
const town = () => useStore.getState().settlement;
const turn = (ms = 60) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const comesBack = () => act(() => { const e = new Event('pageshow'); Object.defineProperty(e, 'persisted', { value: true }); window.dispatchEvent(e); });

beforeEach(() => {
  window.scrollTo = () => {};
  sessionStorage.clear(); clearPending();
  window.history.pushState(null, '', '/compendium');
  window.history.pushState(null, '', '/forge');
  useStore.setState({ ...INITIAL, settlement: TOWN, draftOrigin: 'anon' }, true);
});
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); clearPending(); });

test('a town that stands is an entry of its own over the screen it was forged from', async () => {
  await create();
  expect(window.history.state).toMatchObject({ town: true, screens: { create: { at: '' } } });
});

test('another site and back, the page held in the browser\'s memory: the town is gone, and the forge page stands on its own entry', async () => {
  await create();
  comesBack();
  await waitFor(() => expect(town()).toBeNull());
  await waitFor(() => expect(window.history.state?.town).toBeUndefined());
  expect(screen.queryByTestId('draft')).toBeNull();
});

test('the same, where its save waits for the sign-in: the town waits too', async () => {
  await create();
  setPending(INTENTS.SAVE_SETTLEMENT, { settlement: TOWN });
  comesBack();
  await turn();
  expect(town()?.name).toBe('Amberfold');
});

test('the page gone by a road that asked nobody: the town goes, and the save that waited with it; redrawn in place, it stays', async () => {
  const view = await create();
  setPending(INTENTS.SAVE_SETTLEMENT, { settlement: TOWN });
  view.unmount();
  expect(town()?.name, 'the page is still Create').toBe('Amberfold');
  const again = await create();
  window.history.pushState(null, '', '/pricing');
  again.unmount();
  expect(town()).toBeNull();
  await waitFor(() => expect(readPending()).toBeNull());
});

test('a move to the page one is on asks nothing; one to another page asks, and a second one asks for the new place', async () => {
  await create();
  act(() => navigate('generate'));
  expect(screen.queryByText('Leave without saving?')).toBeNull();
  act(() => navigate('gallery'));
  expect(screen.getByText('Leave without saving?')).toBeTruthy();
  expect(window.location.pathname).toBe('/forge');
  act(() => navigate('pricing'));
  fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
  await waitFor(() => expect(window.location.pathname).toBe('/pricing'));
  expect(town()).toBeNull();
});

test('a saved settlement asks nothing', async () => {
  useStore.setState({ activeSaveId: 'save-1' });
  await create();
  act(() => navigate('gallery'));
  expect(window.location.pathname).toBe('/gallery');
});
