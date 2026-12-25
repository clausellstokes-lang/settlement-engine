/** @vitest-environment jsdom */
/**
 * LEAVING CREATE, THE ROADS A TEST BROWSER DOES NOT TAKE BY ITSELF (the owner's orders of 2026-12-25; generate/useLeavingCreate.js): the page come
 * back to out of the browser's own memory, the page gone by a road that asked nobody, a move to the page one is on, a stale entry. The real store and
 * the real wizard, the dossier a stand-in. The roads a person takes are read in the browser (e2e/leaving-create.spec.js).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn(), homepageView: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/components/generate/PipelineReveal.jsx', () => ({ default: () => <div>the film</div> }));
vi.mock('../../src/components/OutputContainer.jsx', () => ({ default: ({ draft }) => <div data-testid="draft">{draft.settlement.name}</div> }));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { navigate, replacePath } from '../../src/hooks/useRoute.js';
import { outWhile } from '../../src/store/saveUnderWay.js';
import { markSignInTrip, signInTripStands } from '../../src/store/tabDraft.js';
import { draftKeyOf, useNotesDraft } from '../../src/store/notesDraft.js';
import { forgetEvictedSave, rememberEvictedSave } from '../../src/store/evictedSaveMemory.js';
import { sendForgeFromBar } from '../../src/lib/forgeFromBar.js';
import { forgetCreateSave, useCreateSave } from '../../src/components/generate/createSave.js';
import { clearDraft, writeDraft } from '../../src/lib/pendingSaveDraft.js';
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
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); clearPending(); forgetCreateSave(); vi.useRealTimers(); forgetEvictedSave(); clearDraft(); useNotesDraft.setState({ drafts: {} }); });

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

describe('what is asked about, and what is not', () => {
  const QUESTION = 'Leave without saving?';

  test('Back while a save is out: should it fail, its copy is offered again, to its owner alone', async () => {
    useStore.setState((s) => ({ draftOrigin: 'account', auth: { ...s.auth, tier: 'free', user: { id: 'u-1' } } }));
    await create();
    writeDraft({ name: TOWN.name, tier: TOWN.tier, settlement: TOWN }, 'u-1');
    /** @type {(v?: unknown) => void} */ let answer = () => {};
    const out = outWhile('save', new Promise((r) => { answer = r; }));
    await act(async () => { window.history.back(); await new Promise((r) => setTimeout(r, 60)); });
    expect(town()).toBeNull();
    expect(screen.queryByText('A save was interrupted'), 'it is still out').toBeNull();
    await act(async () => { answer(); await out; });
    expect(screen.getByText('A save was interrupted')).toBeTruthy();
    act(() => { useStore.setState((s) => ({ auth: { ...s.auth, user: { id: 'u-2' } } })); });
    expect(screen.queryByText('A save was interrupted'), 'never to another account').toBeNull();
  });

  // RE-AIMED 2026-12-25 (SAMPLE WORDS I8): was "a visited sample as its visit forged it goes with no question"; no visit forges on Create any more, so the mark
  // an older visit left in the tab spares nothing, and every settlement here is asked about alike.
  test('a settlement forged here is asked about, untouched, with a word written on it, or a part changed; an old visit\'s mark spares nothing', async () => {
    sessionStorage.setItem('sf:sample-visited', 'an older visit');
    await create();
    act(() => navigate('gallery'));
    expect(screen.getByText(QUESTION)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Discard' }), { key: 'Escape' });
    useNotesDraft.setState({ drafts: { [draftKeyOf(TOWN)]: { dmNotes: 'mine' } } });
    act(() => navigate('gallery'));
    expect(screen.getByText(QUESTION)).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Discard' }), { key: 'Escape' });
    useNotesDraft.setState({ drafts: {} });
    act(() => { useStore.setState({ settlement: { ...TOWN, name: 'Renamed' } }); });
    act(() => navigate('gallery'));
    expect(screen.getByText('Renamed is lost if you leave now.')).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Discard' }), { key: 'Escape' });
    expect(window.location.pathname).not.toBe('/gallery');
    sessionStorage.removeItem('sf:sample-visited');
  });

  test('a saved settlement after a sign-out from another device is not lost, and nothing is asked', async () => {
    rememberEvictedSave({ userId: 'u-1', saveId: 's-1', townId: TOWN.id });
    await create();
    act(() => navigate('gallery'));
    expect(window.location.pathname).toBe('/gallery');
    expect(town()?.name).toBe('Amberfold');
  });

  test('the site bar\'s Forge is answered by the page itself, so the bar moves nothing', async () => {
    await create();
    let through = true;
    act(() => { through = sendForgeFromBar(); });
    expect(through).toBe(false);
    expect(screen.getByText(QUESTION)).toBeTruthy();
  });

  test('while the forging screen plays, the question stands over it on its own paper; once it is over, in the page, the mark still on its answer', async () => {
    useStore.setState({ pipelineRevealActive: true });
    render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
    act(() => navigate('gallery'));
    const box = document.querySelector('.lk-question-leave--film');
    expect(box?.hasAttribute('data-pinned')).toBe(true);
    expect(document.activeElement?.textContent).toBe('Discard');
    act(() => { useStore.setState({ pipelineRevealActive: false }); });
    await screen.findByTestId('draft');
    expect(document.querySelector('.lk-question-leave--film')).toBeNull();
    expect(document.querySelector('.lk-question-leave [data-question]')).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Discard');
  });
});

describe('the way back from a sign-in that led through another site', () => {
  test('the page held in the browser\'s memory: the town waits, and the mark is spent', async () => {
    await create();
    markSignInTrip(true);
    comesBack();
    await turn();
    expect(town()?.name).toBe('Amberfold');
    expect(signInTripStands()).toBe(false);
  });

  test('opened at the site\'s root and led to Create, the town still lies over the forge page', async () => {
    window.history.replaceState(null, '', '/');
    await create();
    expect(window.history.state?.town).toBeUndefined();
    act(() => replacePath('/forge'));
    expect(window.history.state).toMatchObject({ town: true, screens: { create: { at: '' } } });
  });
});

test('a new load that finds the town gone on an entry over the form leads back to the form', async () => {
  useStore.setState((s) => ({ settlement: null, auth: { ...s.auth, tier: 'free', loading: false, user: { id: 'u-1' } } }));
  window.history.replaceState({ screens: { create: { of: '', at: 'basic', n: 1 } } }, '');
  window.history.pushState({ town: true, screens: { create: { of: '', at: 'basic', n: 1 }, dossier: { of: 'x', at: 'overview', n: 0 } } }, '');
  render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
  await waitFor(() => expect(useStore.getState().wizardMode).toBe('basic'));
  expect(window.history.state?.town).toBeUndefined();
});

describe('a press while a save is out (the save mostly lands, so nothing is said to be lost)', () => {
  const QUESTION = 'Leave without saving?';
  /** A save that is out, a press that leads away. */
  async function pressed() {
    await create();
    /** @type {(ok: boolean) => void} */ let answer = () => {};
    const out = outWhile('save', new Promise((r) => { answer = (ok) => { if (ok) useStore.setState({ activeSaveId: 'save-1' }); r(undefined); }; }));
    const control = document.createElement('button');
    control.addEventListener('click', () => navigate('gallery'));
    document.body.append(control);
    act(() => control.click());
    expect(control.getAttribute('aria-busy'), 'the press is seen to be taken').toBe('true');
    expect(screen.queryByText(QUESTION)).toBeNull();
    expect(window.location.pathname).toBe('/forge');
    return { control, answers: (ok) => act(async () => { answer(ok); await out; await new Promise((r) => setTimeout(r, 30)); }) };
  }

  test('landed: it goes where it led, with no question, and the settlement is known when one comes back', async () => {
    useStore.setState((s) => ({ auth: { ...s.auth, tier: 'free', user: { id: 'u-1' } } }));
    const { control, answers } = await pressed();
    await answers(true);
    await waitFor(() => expect(window.location.pathname).toBe('/gallery'));
    expect(screen.queryByText(QUESTION)).toBeNull();
    expect(town()?.name).toBe('Amberfold');
    expect(useCreateSave.getState().id).toBe('save-1');
    expect(control.hasAttribute('aria-busy')).toBe(false);
  });

  test('failed: the question stands, and "Discard" goes there', async () => {
    const { control, answers } = await pressed();
    await answers(false);
    expect(screen.getByText(QUESTION)).toBeTruthy();
    expect(control.hasAttribute('aria-busy')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(window.location.pathname).toBe('/gallery'));
    expect(town()).toBeNull();
  });

  test('ten seconds with no answer: the question stands; landed after that, it goes and the person stays', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
    const { answers } = await pressed();
    act(() => { vi.advanceTimersByTime(9_000); });
    expect(screen.queryByText(QUESTION)).toBeNull();
    act(() => { vi.advanceTimersByTime(1_500); });
    expect(screen.getByText(QUESTION)).toBeTruthy();
    await answers(true);
    expect(screen.queryByText(QUESTION)).toBeNull();
    expect(window.location.pathname).toBe('/forge');
  });

  test('Back meanwhile: the town is left, and the press that waited leads nowhere', async () => {
    const { answers } = await pressed();
    await act(async () => { window.history.back(); await new Promise((r) => setTimeout(r, 60)); });
    expect(town()).toBeNull();
    await answers(false);
    expect(window.location.pathname).toBe('/forge');
    expect(screen.queryByText(QUESTION)).toBeNull();
  });
});
