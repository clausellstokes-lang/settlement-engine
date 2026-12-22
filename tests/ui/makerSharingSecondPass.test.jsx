/** @vitest-environment jsdom */
/**
 * makerSharingSecondPass.test.jsx: WHAT THE SHARING PAGE SAYS (NEW WORDS 4, the second pass's sheet 3). Each case was red before
 * its row was built. Nothing here changes what is sent, saved or hidden.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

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
      if (name === 'shared_page_status') return Promise.resolve({ data: S.status, error: null });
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
    await mount(NEW);
    expect(form().textContent).toBe('This settlement is not shared.');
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
