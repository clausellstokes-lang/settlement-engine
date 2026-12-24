/** @vitest-environment jsdom */
/**
 * makerSharingImport.test.jsx: "LET OTHERS IMPORT A COPY" ON THE SHARING PAGE (MEND 2 (I), HELD: what a share allows).
 * Under Public alone; Off until the maker turns it on; it reaches readers at "Share" or "Update shared page" and never before
 * (the server reads the column as it stands, so the form writes it at the press and not when it is chosen).
 */
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ phone: false, sent: /** @type {any[]} */ ([]), fail: '', refuse: false, hold: /** @type {Promise<any> | null} */ (null) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => H.phone && bp === 601 }));
vi.mock('../../src/lib/supabase.js', () => {
  const from = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { patch: null };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { H.sent.push({ write: table, patch }); if (H.refuse && Object.hasOwn(patch, 'gallery_importable')) b.then = (/** @type {any} */ resolve) => resolve({ data: null, error: { message: 'no' }, count: 0 }); return b; };
    b.then = (/** @type {any} */ resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return { isConfigured: true, supabase: { from,
    rpc: (/** @type {string} */ name) => {
      if (name === 'shared_page_status') return Promise.resolve({ data: { shared: true, way: 'gallery', up_to_date: true }, error: null });
      H.sent.push({ rpc: name });
      return Promise.resolve(H.hold).then(() => name === H.fail ? { data: null, error: { message: 'no' } } : { data: 'zq-slug', error: null }); },
    auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [] };
const LISTED = { id: 'zq-save', gallery_share_dm: false, is_public: true, public_slug: 'zq-slug', visibility: 'public' };
const LINE = 'Anyone with the Cartographer plan can add the version readers see to their Library. A copy once taken stays theirs, even after you stop sharing.';
const mount = async (/** @type {any} */ save) => { await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={save} settlement={RECORD} auth={ME} /></InRail>); }); };
const pair = () => screen.queryAllByRole('button', { name: /^Let others import a copy: / }).map((b) => [b.textContent, b.getAttribute('aria-pressed')]);
const click = async (/** @type {HTMLElement} */ el) => { await act(async () => { fireEvent.click(el); }); };
const pick = (/** @type {string} */ v) => click(screen.getByRole('button', { name: `Let others import a copy: ${v}` }));
/** What the page sent of the import permission, among the server's own presses, in order. */
const story = () => H.sent.map((c) => c.rpc ?? (Object.hasOwn(c.patch, 'gallery_importable') ? `importable ${c.patch.gallery_importable}` : null)).filter(Boolean);

beforeEach(() => { vi.stubEnv('VITE_PURCHASES_OPEN', 'true'); H.phone = false; H.sent = []; H.fail = ''; H.refuse = false; H.hold = null;
  if (!window.matchMedia) window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('"Let others import a copy"', () => {
  test('while purchases are shut nobody can take a copy: the choice is not drawn where the row allows nothing, and a press writes nothing of it', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'false');
    await mount(LISTED);
    // anchored: the form stands, its other switch drawn.
    expect(document.body.textContent).toContain(SHARING.hideAll);
    expect(pair()).toEqual([]);
    expect(document.body.textContent).not.toContain(SHARING.allowImportLine); // anchored: the same body is found to hold "hide all" just above
    await click(pressOf(SHARING.update));
    expect(story().filter((s) => s === 'importable true')).toEqual([]);
  });

  test('while purchases are shut a permission that stands can still be taken back: the choice is drawn, a press leaves it, and Off closes it at once', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'false');
    await mount({ ...LISTED, gallery_importable: true });
    expect(pair()).toEqual([['On', 'true'], ['Off', 'false']]);
    await click(pressOf(SHARING.update));
    expect(story()).toEqual(['update_shared_page']);
    await pick('Off');
    expect(story()).toEqual(['update_shared_page', 'importable false']);
    // it stands for this visit, so the press can be seen
    expect(pair()).toEqual([['On', 'false'], ['Off', 'true']]);
  });

  test('under Public alone, Off until the maker turns it on, with its one line', async () => {
    await mount({ id: 'zq-save' });
    expect(pair()).toEqual([['On', 'false'], ['Off', 'true']]);
    expect(document.body.textContent).toContain(LINE);
    await click(screen.getByRole('button', { name: SHARING.private }));
    expect(pair()).toEqual([]);
    // anchored: the form stands, its other switch drawn.
    expect(document.body.textContent).toContain(SHARING.hideAll);
    expect(document.body.textContent).not.toContain(LINE); // anchored: the same body is found to hold "hide all" on the line above
  });

  test('chosen, it writes nothing and reads as a change; "Update shared page" sends it, after the press', async () => {
    await mount(LISTED);
    expect(document.querySelector('.ms-status')?.textContent).toBe(SHARING.upToDate);
    await pick('On');
    expect(pair()).toEqual([['On', 'true'], ['Off', 'false']]);
    expect(H.sent, 'nothing is written when it is chosen').toEqual([]);
    expect(document.querySelector('.ms-status')?.textContent).toBe(SHARING.changes);
    await click(pressOf(SHARING.update));
    expect(story()).toEqual(['update_shared_page', 'importable true']);
  });

  test('the first "Share" with it on: shared, pressed, then allowed', async () => {
    await mount({ id: 'zq-save', gallery_share_dm: false });
    await pick('On');
    await click(pressOf(SHARING.share));
    expect(story()).toEqual(['publish_settlement', 'update_shared_page', 'importable true']);
  });

  test('a press the server refuses allows nothing', async () => {
    H.fail = 'update_shared_page';
    await mount(LISTED);
    await pick('On');
    await click(pressOf(SHARING.update));
    expect(story()).toEqual(['update_shared_page']);
  });

  // RE-AIMED (F1 and F2, READER 4; the chair's ruling of 23:45 UTC): OLD Off was written by the press alone, and only where this
  // page's copy of the row said On; NEW a protective change acts at once, and every Public press with Off drawn writes it.
  test('F2: turned off where the row allows, it closes at once with no press; left On, the press does not write it', async () => {
    await mount({ ...LISTED, gallery_importable: true });
    expect(pair()).toEqual([['On', 'true'], ['Off', 'false']]);
    await click(pressOf(SHARING.update));
    expect(story(), 'left as it stands').toEqual(['update_shared_page']);
    H.sent = [];
    await pick('Off');
    expect(story()).toEqual(['importable false']);
    expect(pair()).toEqual([['On', 'false'], ['Off', 'true']]);
  });

  test('F2: where that write fails the choice goes back to what the row holds, and the page says so in its own words', async () => {
    H.refuse = true;
    await mount({ ...LISTED, gallery_importable: true });
    await pick('Off');
    expect(story()).toEqual(['importable false']);
    expect(pair()).toEqual([['On', 'true'], ['Off', 'false']]);
    expect(screen.getByRole('alert').textContent).toBe(SHARE_SETTINGS.saveFailed);
  });

  test('F1: turned on from another device, this page still draws Off: its press writes Off, before the page goes out', async () => {
    await mount(LISTED);
    expect(pair()).toEqual([['On', 'false'], ['Off', 'true']]);
    await click(pressOf(SHARING.update));
    expect(story()).toEqual(['importable false', 'update_shared_page']);
  });

  test('chosen On and back Off before any press: nothing was allowed, so nothing is written of it at the choice', async () => {
    await mount(LISTED);
    await pick('On');
    await pick('Off');
    expect(H.sent).toEqual([]);
  });

  test('while the page\'s own press runs neither choice can be pressed: a quick Off is not drawn over a press that writes On', async () => {
    let arrive = () => {};
    H.hold = new Promise((ok) => { arrive = () => ok(null); });
    await mount(LISTED);
    await pick('On');
    await click(pressOf(SHARING.update));
    await pick('Off');
    expect(screen.getAllByRole('button', { name: /^Let others import a copy: / }).map((b) => /** @type {any} */ (b).disabled)).toEqual([true, true]);
    expect(pair()).toEqual([['On', 'true'], ['Off', 'false']]);
    await act(async () => { arrive(); });
    expect(story()).toEqual(['update_shared_page', 'importable true']);
    expect(pair(), 'the page and the row agree').toEqual([['On', 'true'], ['Off', 'false']]);
    expect(screen.getAllByRole('button', { name: /^Let others import a copy: / }).map((b) => /** @type {any} */ (b).disabled)).toEqual([false, false]);
  });

  test('shared as a private link the permission is not written, whatever was chosen under Public', async () => {
    await mount({ id: 'zq-save', gallery_share_dm: false });
    await pick('On');
    await click(screen.getByRole('button', { name: SHARING.private }));
    await click(pressOf(SHARING.share));
    expect(story()).toEqual(['share_settlement_unlisted', 'update_shared_page']);
  });

  test('on a phone it prints as the other choices do: its label, its value, its line, and no press', async () => {
    H.phone = true;
    await mount({ ...LISTED, gallery_importable: true });
    const group = /** @type {HTMLElement} */ (document.getElementById('ms-import')?.closest('.ms-group'));
    expect(group.textContent).toBe(`Let others import a copyOn${LINE}`);
    expect(group.querySelector('button')).toBeNull();
  });
});
