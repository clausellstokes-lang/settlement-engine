/** @vitest-environment jsdom */
/**
 * SAVED ON CREATE (2026-12-25), the previews' two places (settlementDetail/savedPlace.js). In the Library a preview has an address of its own, as
 * before; on Create it is an entry of Create's own address, which "Exit preview" and Back both leave, and which the way back to the form walks past.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { OnCreateProvider, useOpenPreview, usePreviewPlace } from '../../src/components/settlementDetail/savedPlace.js';
import { backToFirstScreen, nextEntry, screenHere, walkingBack } from '../../src/hooks/useScreenSteps.js';
import { setLeaveGuard } from '../../src/hooks/useRoute.js';
import { usePreviewPage } from '../../src/components/settlementDetail/usePreviewPage.js';
import { useVersionPage } from '../../src/components/settlementDetail/useVersionPage.js';
import { enterPreview, takeForm } from '../../src/components/gallery/readerPreview.js';
import { enterVersion } from '../../src/components/settlement/versionPreview.js';

function Place({ kind = 'version', saveId = 's-1' }) {
  const open = useOpenPreview();
  const { asked, leave } = usePreviewPlace(saveId, kind);
  return <><p>{asked ? 'preview' : 'page'}</p><button type="button" onClick={() => open('s-1', kind)}>open</button><button type="button" onClick={leave}>leave</button></>;
}
const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
const stands = (words) => screen.getByText(words);
const DRAFT = { of: 'draft:seed', at: 'versions', n: 2 };

beforeEach(() => { window.scrollTo = () => {}; window.history.pushState({ screens: { create: { of: '', at: '', n: 1 }, dossier: DRAFT } }, '', '/forge'); });
afterEach(cleanup);

describe('on Create', () => {
  const onCreate = (props) => render(<OnCreateProvider value><Place {...props} /></OnCreateProvider>);

  test('the address stays; "Exit preview" puts the page back on the tab it was opened from', () => {
    onCreate();
    stands('page');
    press('open');
    stands('preview');
    expect(window.location.pathname).toBe('/forge');
    expect(screenHere('dossier'), 'the preview\'s own dossier begins with no screen of the page').toBeNull();
    press('leave');
    stands('page');
    expect(window.location.pathname).toBe('/forge');
    expect(screenHere('dossier')).toEqual({ ...DRAFT, n: 3 });
    expect(window.history.state.savedPreview).toBeUndefined();
  });

  test('Back leaves it', async () => {
    onCreate();
    press('open');
    stands('preview');
    act(() => { window.history.back(); });
    await waitFor(() => stands('page'));
    expect(screenHere('dossier')).toEqual(DRAFT);
  });

  test('a tab opened inside the preview keeps it, and its way out counts that tab too', () => {
    onCreate();
    press('open');
    act(() => { window.history.pushState(nextEntry({ screens: { dossier: { of: 'version:1', at: 'power', n: 1 } } }), ''); window.dispatchEvent(new PopStateEvent('popstate')); });
    stands('preview');
    press('leave');
    expect(screenHere('dossier')).toEqual({ ...DRAFT, n: 4 });
  });

  test('another settlement\'s mark, or the other preview\'s, asks for nothing here', () => {
    onCreate();
    press('open');
    stands('preview');
    cleanup();
    onCreate({ saveId: 's-2' });
    stands('page');
    cleanup();
    onCreate({ kind: 'preview' });
    stands('page');
  });

  test('the leave guard is asked first, and holds the press', () => {
    /** @type {null | (() => void)} */ let held = null;
    const clear = setLeaveGuard((go) => { held = go; return false; });
    onCreate();
    press('open');
    stands('page');
    clear();
    act(() => held());
    stands('preview');
  });

  test('from inside a preview, the way back to the form goes to the first screen of all', async () => {
    const steps = [];
    const go = window.history.go.bind(window.history);
    window.history.go = (n) => { steps.push(n); window.dispatchEvent(new PopStateEvent('popstate')); };
    try {
      onCreate();
      press('open');
      let done = false;
      act(() => { backToFirstScreen(['dossier', 'create'], () => { done = true; }); });
      expect(done).toBe(true);
      expect(steps, 'the preview, two tabs of the page, one mode of the form').toEqual([-4]);
    } finally { window.history.go = go; }
  });
});

test.each([[{ editKitPage: true }, -5], [{ editKitPage: true, depth: 2 }, -7]])('from an editing page the way back to the form counts its own entries too: %o', (page, want) => {
  const steps = [];
  const go = window.history.go.bind(window.history);
  /** @type {boolean | null} */ let during = null;
  const hear = () => { during = walkingBack(); };
  window.addEventListener('popstate', hear);
  window.history.go = (n) => { steps.push(n); window.dispatchEvent(new PopStateEvent('popstate')); };
  try {
    window.history.replaceState({ screens: { create: { of: '', at: '', n: 1 }, dossier: { ...DRAFT, n: 3 } }, ...page }, '');
    backToFirstScreen(['dossier', 'create'], () => {});
    expect(steps).toEqual([want]);
    expect(during, 'the page that keeps the entry asks nothing on the way').toBe(true);
    expect(walkingBack()).toBe(false);
  } finally { window.history.go = go; window.removeEventListener('popstate', hear); }
});

describe('the two previews of the settlement\'s own page, on Create', () => {
  function Host() {
    const open = useOpenPreview();
    const reader = usePreviewPage('s-1');
    const version = useVersionPage('s-1');
    return (
      <>
        <p>{reader.preview ? 'as a reader' : version.shown ? 'a version' : 'the page'}</p>
        <button type="button" onClick={() => { enterPreview({ saveId: 's-1', way: 'gallery', dossier: {}, form: { title: 'typed' } }); open('s-1', 'preview'); }}>reader</button>
        <button type="button" onClick={() => { enterVersion({ saveId: 's-1', version: { id: 'v', at: '', kind: 'hand', name: null }, copy: {}, state: /** @type {any} */ ({}) }); open('s-1', 'version'); }}>version</button>
        <button type="button" onClick={() => (reader.preview ? reader : version).exit()}>exit</button>
      </>
    );
  }
  test.each([['reader', 'as a reader'], ['version', 'a version']])('the %s\'s stands and is left in one press, on Create\'s address', (name, words) => {
    render(<OnCreateProvider value><Host /></OnCreateProvider>);
    press(name);
    stands(words);
    press('exit');
    stands('the page');
    expect(window.location.pathname).toBe('/forge');
    if (name === 'reader') expect(takeForm('s-1'), 'the Sharing form waits as it was left').toEqual({ title: 'typed' });
  });
  test('Back leaves a preview, and Forward to one that has gone brings none', async () => {
    render(<OnCreateProvider value><Host /></OnCreateProvider>);
    press('version');
    stands('a version');
    act(() => { window.history.back(); });
    await waitFor(() => stands('the page'));
    act(() => { window.history.forward(); });
    await waitFor(() => expect(window.history.state.savedPreview).toBeUndefined());
    stands('the page');
  });
});

test('in the Library a preview keeps its own address, as before', () => {
  window.history.pushState(null, '', '/settlements/s-1');
  render(<Place />);
  stands('page');
  press('open');
  stands('preview');
  expect(window.location.pathname).toBe('/settlements/s-1/version');
  press('leave');
  stands('page');
  expect(window.location.pathname).toBe('/settlements/s-1');
});
