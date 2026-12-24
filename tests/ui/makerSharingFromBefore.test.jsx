/** @vitest-environment jsdom */
/**
 * makerSharingFromBefore.test.jsx: U5-C (EDIT PAGE 5; the chair's words, held, approved under the owner's deferral): THE LINE FOR
 * A SHARE FROM BEFORE. Where the town is shared and the server's status answers `pressed` exactly false (the copy readers are
 * served was taken before the new rules), the form's status line reads the line for a share from before, on the way chosen; any
 * other answer draws the form as it stands; after the first press the form's own line returns. The words are pinned here letter
 * for letter.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';

const S = vi.hoisted(() => ({ status: null, afterPress: null, sent: [] }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (patch) => { S.sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: S.status, error: null });
        S.sent.push({ rpc: name });
        if (name === 'update_shared_page' && S.afterPress) S.status = S.afterPress;
        return Promise.resolve({ data: name === 'update_shared_page' ? '2026-12-19T04:30:00Z' : 'zq-slug', error: null });
      },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { useStore } from '../../src/store/index.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

const PUBLIC_LINE = 'This page was shared before the sharing rules changed. It shows what it showed then, until you update it. Your next update hides every secret. To keep one showing, open its eye first. To keep them all, set “Hide all secrets” to “Off”.';
const PRIVATE_LINE = 'This page was shared before the sharing rules changed. It shows what it showed then, until you update it.';
// RE-AIMED to the ruled line (row 59 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
const CHANGES = 'Your shared page does not show your latest changes.';
const UP_TO_DATE = 'Your shared page is up to date.';

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [] };
const LISTED = { id: 'zq-save', is_public: true, public_slug: 'zq-slug', unlisted_slug: null, gallery_share_dm: false, gallery_member_overrides: null, gallery_share_narrated: false };
const LINKED = { ...LISTED, is_public: false, public_slug: null, unlisted_slug: 'zq-link' };
const NOT_SHARED = { ...LISTED, is_public: false, public_slug: null };
const answer = (pressed, upToDate = false) => ({ shared: true, way: 'gallery', up_to_date: upToDate, unsent_edits: [], switch_differs: false, pressed });

beforeEach(() => { S.status = null; S.afterPress = null; S.sent.length = 0; window.scrollTo = () => {}; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

async function mount(row) {
  useStore.setState({ savedSettlements: [{ ...row, aiData: null }] });
  await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={row} settlement={RECORD} auth={ME} /></InRail>); });
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
}
const status = () => document.querySelector('[data-sharing-form] .ms-status')?.textContent ?? null;

describe('U5-C: the line for a share from before', () => {
  test('pressed false on Public: the Public line, in the status line\'s place and look, and not the old line', async () => {
    S.status = answer(false);
    await mount(LISTED);
    expect(status()).toBe(PUBLIC_LINE);
    expect(document.querySelector('.ms-status').getAttribute('role')).toBe('status');
    expect(document.body.textContent).not.toContain(CHANGES); // anchored: the same body holds the status line found above
    expect(document.querySelectorAll('.ms-status')).toHaveLength(1);
  });

  test('pressed false on Private: the Private line', async () => {
    S.status = { ...answer(false), way: 'link' };
    await mount(LINKED);
    expect(status()).toBe(PRIVATE_LINE);
    expect(document.body.textContent).not.toContain(CHANGES); // anchored: the same body holds the status line found above
  });

  test('pressed false, Private chosen on a listed town: the Private line; Public again: the Public line', async () => {
    S.status = answer(false);
    await mount(LISTED);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Private' })); });
    expect(status()).toBe(PRIVATE_LINE);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Public' })); });
    expect(status()).toBe(PUBLIC_LINE);
  });

  test('pressed true, null, absent, or anything but false; and a town not shared: the form as it stands', async () => {
    const seen = [];
    for (const [label, a, row] of [
      ['true, changes', answer(true, false), LISTED],
      ['true, up to date', answer(true, true), LISTED],
      ['null', answer(null, false), LISTED],
      ['absent', { shared: true, up_to_date: false }, LISTED],
      ['"false"', answer('false', false), LISTED],
      ['0', answer(0, false), LISTED],
      ['not shared', { shared: false, way: null, up_to_date: null, pressed: null }, NOT_SHARED],
    ]) {
      S.status = a;
      await mount(row);
      expectAbsentWithAnchor(document.body.textContent, PRIVATE_LINE, status(), label);
      seen.push([label, status()]);
      cleanup();
    }
    expect(seen).toEqual([
      ['true, changes', CHANGES], ['true, up to date', UP_TO_DATE], ['null', CHANGES], ['absent', CHANGES],
      ['"false"', CHANGES], ['0', CHANGES], ['not shared', 'This settlement is not shared.'], // RE-AIMED (NEW WORDS 4, row 207)
    ]);
    // each mounted case is held free of the Private line in the walk above, before its page goes
  });

  test('after the first press the line is gone and the form\'s own line returns', async () => {
    S.status = answer(false);
    S.afterPress = answer(true, false); // pressed under the new rules; a change since (the form's own line)
    await mount(LISTED);
    expect(status()).toBe(PUBLIC_LINE);
    await act(async () => { fireEvent.click(pressOf('Update shared page')); });
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    expect(S.sent.some((x) => x.rpc === 'update_shared_page'), 'positive control: pressed').toBe(true);
    expect(status()).toBe(CHANGES);
    expect(document.body.textContent).not.toContain(PRIVATE_LINE); // anchored: the same body holds the status line found on the line above
  });
});
