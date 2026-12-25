/** @vitest-environment jsdom */
/**
 * makerSharingSecondPass.test.jsx: WHAT THE SHARING PAGE SAYS (NEW WORDS 4, the second pass's sheet 3). Each case was red before
 * its row was built. Nothing here changes what is sent, saved or hidden.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
const used = vi.hoisted(() => vi.fn()); // one press, one count
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: used }));

const S = vi.hoisted(() => ({ phone: false, status: null, refuse: {}, hold: null, sent: [] }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => S.phone }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert', 'maybeSingle']) b[m] = () => b;
    b.update = (patch) => { b.patch = patch; S.sent.push(patch); return b; };
    b.then = (resolve) => resolve(b.patch && S.refuse.write ? { data: null, error: { message: S.refuse.write } } : { data: [], error: null, count: 0 });
    return b;
  };
  return { isConfigured: true, supabase: { from: builder,
    rpc: (name) => {
      if (name === 'shared_page_status') return Promise.resolve(S.status?.refused ? { data: null, error: { message: 'no' } } : { data: S.status, error: null });
      if (S.hold) return S.hold;
      return Promise.resolve(S.refuse[name] ? { data: null, error: { message: S.refuse[name] } } : { data: 'zq-slug', error: null });
    },
    auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { useStore } from '../../src/store/index.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

const TOWN = { name: 'Zq Town', tier: 'town', config: { culture: 'east_asian' } };
const NEW = { id: 'zq-save', gallery_share_dm: false };
const LINKED = { ...NEW, is_public: false, unlisted_slug: 'zq-link' };
const PUBLIC = { ...NEW, is_public: true, public_slug: 'zq-slug' };

beforeEach(() => { S.phone = false; S.status = null; S.refuse = {}; S.hold = null; S.sent.length = 0; });
afterEach(() => { cleanup(); useStore.setState({ savedSettlements: [] }); });
const mount = (save) => act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={save} settlement={TOWN} auth={{ user: { id: 'u' } }} /></InRail>); });
const form = () => document.querySelector('[data-sharing-form]');
const press = (el) => act(async () => { fireEvent.click(el); });
const group = (id) => form().querySelector(`#${id}`).parentElement;

describe('what a phone prints', () => {
  test('a settlement never shared: the one line, alone (196)', async () => {
    S.phone = true;
    S.status = { shared: false };
    await mount(NEW);
    expect(form().textContent).toBe('This settlement is not shared. To share it, use a tablet or larger screen.');
  });
  const SAID = 'This settlement is not shared.';
  const REFUSED = { refused: true };
  // the chair's condition (a), both widths: [the record, the server's answer, whether the sentence stands]
  test.each([
    ['no share, no answer yet', NEW, null, true], ['no share, the read failed', NEW, REFUSED, true], ['no share, not shared', NEW, { shared: false }, true],
    ['no share, shared from another device', NEW, { shared: true, way: 'gallery', up_to_date: true }, false],
    ['a share, not shared', PUBLIC, { shared: false }, true], ['a share, shared', PUBLIC, { shared: true, way: 'gallery', up_to_date: true }, false],
    ['a share, the read failed', PUBLIC, REFUSED, false], ['a link, not shared', LINKED, { shared: false }, true],
  ])('%s (196, 207)', async (_name, save, status, stands) => {
    for (const phone of [true, false]) {
      S.phone = phone; S.status = status;
      await mount(save);
      expect(form().textContent.includes(SAID), phone ? 'a phone' : 'a desk').toBe(stands);
      if (phone && stands) expect(form().textContent).toBe(`${SAID} To share it, use a tablet or larger screen.`);
      cleanup();
    }
  });
  test('a phone says the way another device shared it (196)', async () => {
    S.phone = true;
    S.status = { shared: true, way: 'link', up_to_date: true };
    await mount(NEW);
    expect(form().textContent).toBe('Who can see thisPrivateNot listed. Anyone with the link can open it.');
  });
  test('while On stands: no word of an eye a phone does not draw; the desk keeps both sentences (217)', async () => {
    S.phone = true;
    await mount(PUBLIC);
    expect(form().querySelector('[data-sharing-switch-line]').textContent).toBe('Keeps every secret off the shared page.');
    cleanup(); S.phone = false;
    await mount(PUBLIC);
    expect(form().querySelector('[data-sharing-switch-line]').textContent).toBe('Keeps every secret off the shared page. To show one, open its eye.');
  });
  test('a page shared before the rules changed: the two sentences a phone can use (218)', async () => {
    S.phone = true;
    S.status = { shared: true, up_to_date: false, pressed: false };
    await mount(PUBLIC);
    expect(form().querySelector('.ms-status').textContent)
      .toBe('This page was shared before the sharing rules changed. It shows what it showed then, until you update it.');
  });
});

describe('what the desk\'s form says', () => {
  test('a private link set to Public: the link stops working while it is (195)', async () => {
    await mount(LINKED);
    await press(screen.getByRole('button', { name: 'Public' }));
    expect(form().querySelector('[data-sharing-way-note]').textContent).toBe('Your private link stops working while the settlement is public.');
  });
  test('the narrated dossier with nothing withheld: its Guidance is included (219)', async () => {
    useStore.setState({ savedSettlements: [{ id: 'zq-save', aiData: { aiSettlement: { name: 'Zq' } } }] });
    await mount({ ...NEW, gallery_share_dm: true, gallery_share_narrated: true });
    expect(form().querySelector('[data-sharing-narrated-line]').textContent).toBe('The page will show your AI-narrated dossier, its Guidance included.');
  });
  test('Stop sharing says what is lost: the private link for good; a public page, nothing (221)', async () => {
    await mount(LINKED);
    await press(pressOf('Stop sharing'));
    const note = () => form().querySelector('[data-sharing-ask-note]').textContent;
    expect(note()).toBe('Its private link ends for good. Only you can open it until you share it again.');
    cleanup();
    await mount(PUBLIC);
    await press(pressOf('Stop sharing'));
    expect(note()).toBe('Only you can open it until you share it again.');
  });
});

describe('what a press answers', () => {
  const copyMark = () => form().querySelector('.ms-copy');
  const clip = (fn) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: fn && { writeText: fn } });
  test('the copy mark says "Link copied" beside the address (201), and what to do where the browser refuses (208)', async () => {
    clip(async () => {});
    await mount(PUBLIC);
    used.mockClear();
    await press(copyMark());
    expect(form().querySelector('.ms-address [role="status"]').textContent).toBe('Link copied');
    expect(used.mock.calls).toEqual([['shared_page', 'maker_copied']]);
    cleanup();
    for (const refused of [async () => { throw new Error('no'); }, null]) {
      clip(refused);
      await mount(PUBLIC);
      used.mockClear();
      await press(copyMark());
      expect(used.mock.calls).toEqual([['shared_page', 'failed']]);
      expect(form().querySelector('.ms-address [role="alert"]').textContent).toBe('The link was not copied. Select it and copy it.');
      cleanup();
    }
  });
  test.each([[NEW, 'Share', 'Sharing…'], [PUBLIC, 'Update shared page', 'Updating…'], [PUBLIC, 'Preview as reader', 'Opening…']])('%# the line says it works while it does (210)', async (save, words, wait) => {
    await mount(save);
    let done;
    S.hold = new Promise((r) => { done = r; });
    await press(pressOf(words));
    expect(pressOf(wait).disabled).toBe(true);
    await act(async () => { S.hold = null; done({ data: null, error: { message: 'no' } }); await new Promise((r) => setTimeout(r, 0)); });
    expect(pressOf(words)).toBeTruthy();
  });
  test('after a press the page goes back to its head (229)', async () => {
    const went = [];
    Element.prototype.scrollIntoView = function scrollIntoView() { went.push(this); };
    try {
      await mount(PUBLIC);
      await press(pressOf('Update shared page'));
      expect(went).toContain(form());
    } finally { delete Element.prototype.scrollIntoView; }
  });
  test('what was not saved says so under itself, and the line goes once it is saved (229)', async () => {
    S.refuse = { write: 'no' };
    await mount(PUBLIC);
    const title = form().querySelector('#ms-title');
    await act(async () => { fireEvent.change(title, { target: { value: 'New' } }); });
    await act(async () => { fireEvent.blur(title); });
    const said = () => [...form().querySelectorAll('[role="alert"]')];
    expect(said().map((e) => [e.textContent, e.closest('.ms-field').contains(title)])).toEqual([['It was not saved. Try again.', true]]);
    S.refuse = {};
    await act(async () => { fireEvent.blur(title); });
    expect(said()).toEqual([]);
    S.refuse = { write: 'no' };
    await press(within(group('ms-hide')).getByRole('button', { name: 'Off' }));
    expect(said().map((e) => [e.textContent, group('ms-hide').contains(e)])).toEqual([['It was not saved. Try again.', true]]);
  });
});

test('Hide all secrets: On and Off stand under their label, the notes after them (228)', async () => {
  await mount(PUBLIC);
  expect([...group('ms-hide').children].map((e) => e.className)).toEqual(['ms-label', 'ms-picks', 'ms-hint', 'ms-hint']);
});

test('on a phone a part with nothing in it is not drawn, and an empty title is the settlement\'s name (230)', async () => {
  S.phone = true;
  await mount({ ...PUBLIC, gallery_description: '<p><br></p>' });
  const labels = () => [...form().querySelectorAll('.ms-label')].map((e) => e.textContent);
  expect(labels()).toEqual(['Who can see this', 'Hide all secrets', 'Gallery title']);
  expect(form().querySelector('#ms-part-title').nextElementSibling.textContent).toBe('Zq Town');
  cleanup();
  await mount({ ...PUBLIC, gallery_title: 'T', gallery_summary: 'S', gallery_description: '<p>D</p>' });
  expect(labels()).toEqual(['Who can see this', 'Hide all secrets', 'Gallery title', 'Summary', 'Description']);
});

// RE-AIMED (2026-12-24): the row's lines stand beneath it, and its press unfolds them; they were its own, laid over the page
test('the row\'s Actions list shuts when a line of it is pressed (231)', async () => {
  await mount(PUBLIC);
  const [row, list] = ['.lk-dr-row__more[data-part="actions"]', '.lk-dr-row__menu[aria-label="Actions"]'].map((q) => document.querySelector(q));
  await press(row.querySelector('summary'));
  expect([row.open, list.hidden], 'anchored: the press opens them').toEqual([true, false]);
  await press(within(list).getByRole('button', { name: 'Stop sharing' }));
  expect([row.open, list.hidden]).toEqual([false, true]);
  expect(form().querySelector('[data-sharing-ask="stop"]')).toBeTruthy();
});

describe('Hide all secrets: each state prints its own sentence, and the form writes nothing for it (199, 200)', () => {
  const line = () => form().querySelector('[data-sharing-switch-line]').textContent;
  const ON = 'Keeps every secret off the shared page. To show one, open its eye.';
  const OFF = 'Shows the secrets, the plot hooks, what each person wants and what people say. To hide one secret, close its eye.'; // RE-AIMED 2026-12-25 (SAMPLE WORDS I9): "and what people say", for a settlement shared with its secrets shown is heard too
  const EYES = 'Shows the secrets and rumours whose eyes are open, and no others.';
  const open = (address) => ({ gallery_member_overrides: { $veil: { v: 1, deltas: [{ address, hidden: false }] } } });
  const PEOPLE = { ...TOWN, npcs: [{ id: 'zq-a', name: 'Zq Ada', secret: 'words' }] };
  test.each([['On', {}, ON], ['Off pressed', { gallery_share_dm: true }, OFF], ['Off, a secret\'s eye open', open('field:npc:zq-a:secret'), EYES],
    ['Off, a rumour\'s eye open', open('card:rumor:r1'), EYES]])('%s', async (_name, over, words) => {
    await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={{ ...PUBLIC, ...over }} settlement={PEOPLE} auth={{ user: { id: 'u' } }} /></InRail>); });
    expect(line()).toBe(words);
    expect(S.sent, 'drawing a line writes nothing').toEqual([]);
  });
  test('the press writes the switch alone, as before', async () => {
    await mount(PUBLIC);
    await press(within(group('ms-hide')).getByRole('button', { name: 'Off' }));
    expect(S.sent.map((p) => Object.keys(p).sort())).toEqual([['gallery_share_dm', 'gallery_updated_at']]);
    expect(S.sent[0].gallery_share_dm).toBe(true);
  });
});

test('a phone\'s Off line ends after its first sentence, as On\'s does (199)', async () => {
  S.phone = true;
  await mount({ ...PUBLIC, gallery_share_dm: true });
  expect(form().querySelector('[data-sharing-switch-line]').textContent).toBe('Shows the secrets, the plot hooks, what each person wants and what people say.');
});

// RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23, "Chronicles does not show in shared"): no shared page has a chronicle, so the one line
// stands whatever the record holds; it was a longer one, naming the chronicle, where an event stood or could not be ruled out
describe('the line of privacy: one line, whatever events the record holds (202)', () => {
  const SHORT = 'Your email stays private. The Gallery page shows your public name and picture.';
  const E = [{ id: 'e' }];
  const was = useStore.getState().campaigns;
  afterEach(() => { useStore.setState({ campaigns: was }); });
  test.each([
    ['no event on any path', { eventLog: [] }, null, SHORT], ['its own log', { eventLog: E }, null, SHORT],
    ['the pulse', { eventLog: [], worldPulse: { events: E } }, null, SHORT], ['its world\'s log', { eventLog: [], worldState: { eventLog: E } }, null, SHORT],
    ['the owning campaign\'s pulse', { eventLog: [] }, { pulseHistory: E }, SHORT], ['a campaign with none', { eventLog: [] }, { pulseHistory: [] }, SHORT],
    ['no record of its state', undefined, null, SHORT], ['a state with no log', {}, null, SHORT], ['a log that is no list', { eventLog: 'x' }, null, SHORT],
  ])('%s', async (_name, campaignState, worldState, words) => {
    useStore.setState({ campaigns: worldState ? [{ id: 'c', settlementIds: ['zq-save'], worldState }] : [] });
    await mount({ ...PUBLIC, campaignState });
    expect(form().querySelector('[data-sharing-chronicle]').textContent).toBe(words);
  });
});
