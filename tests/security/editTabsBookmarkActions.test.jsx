/** @vitest-environment jsdom */
/**
 * editTabsBookmarkActions.test.jsx: THE BOOKMARK HOLDS THE PAGE'S ACTIONS (EDIT TABS 6, unit (a); the owner's orders of 2026-12-19
 * by the chair's word of 11:44 UTC: (i) the page holds the choices, the bookmark the page's actions; (iv) one order, the action that
 * commits first, the one that leaves last; (v) every action drawn alike, no gold blot; (vi) questions and failure lines on the page,
 * at its head).
 *
 * HELD: (1) THE SHARING PAGE, drawn inside the bookmark as the dossier draws a Community tab's page: the bookmark's "Actions" are
 * exactly "Share" then "Preview as reader" on a settlement never shared, and "Update shared page", "Stop sharing", "Preview as
 * reader" on a shared one; none of them is a press of the form; each a line like every other, no blot. (2) The form's failure line
 * and the stop question stand at the form's head, before its first choice; the question's Cancel calls nothing and gives the focus
 * back to the bookmark's "Stop sharing". (3) THE QUILL'S EDITING PAGE, drawn inside the bookmark: its actions are exactly "Save"
 * then "Cancel", and the page draws neither; "Saving" while Save runs. (1b) Signed out or with no save id, the bookmark holds
 * none of the Sharing page's presses.
 */
import React, { act } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';

const sent = [];
const answers = vi.hoisted(() => ({ preview: { data: null, error: null }, status: { data: null, error: null } }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name, args) => {
        if (name === 'shared_page_status') return Promise.resolve(answers.status);
        if (name === 'preview_shared_page') return Promise.resolve(answers.preview);
        sent.push({ rpc: name, args });
        return Promise.resolve({ data: null, error: null });
      },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import DossierRail from '../../src/components/organic/DossierRail.jsx';
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { useStore } from '../../src/store/index.js';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage, { PAGE_WORDS } from '../../src/components/editKit/EditingPage.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [] };
const SHARED = { id: 'zq-save', is_public: true, public_slug: 'zq-slug', unlisted_slug: null, visibility: 'public', gallery_share_dm: false, gallery_member_overrides: null, gallery_share_narrated: false };
const NEVER = { ...SHARED, is_public: false, public_slug: null };

beforeEach(() => { sent.length = 0; answers.preview = { data: null, error: null }; answers.status = { data: null, error: null }; useStore.setState({ savedSettlements: [{ ...SHARED, aiData: null }] }); window.scrollTo = () => {}; });
afterEach(() => { cleanup(); vi.clearAllMocks(); window.history.replaceState(null, '', '/'); });

/** The bookmark's actions, in order: the words of each line of the rail's own list. */
const railWords = () => [...document.querySelectorAll('.lk-dr .lk-dr__actions .lk-dr__verbs > li')].map((li) => li.textContent.trim());
const railLine = (words) => [...document.querySelectorAll('.lk-dr .lk-dr__actions .lk-act__press')].find((b) => b.textContent.trim() === words);
const press = async (el) => { await act(async () => { fireEvent.click(el); }); };

async function mountSharing(row) {
  await act(async () => {
    render(<DossierRail name="Community" settlement={RECORD} visit={{ acts: [], few: true }}><MakerSharing saveId="zq-save" save={row} settlement={RECORD} auth={ME} /></DossierRail>);
  });
}

describe('(1) the Sharing page: its actions are the bookmark\'s', () => {
  test.each([
    ['never shared', NEVER, [SHARING.share, SHARING.preview]],
    ['shared', SHARED, [SHARING.update, SHARING.stop, SHARING.preview]],
  ])('%s: the bookmark\'s actions are exactly the page\'s, in one order; the form draws none of them; no blot', async (_n, row, words) => {
    await mountSharing(row);
    expect(railWords()).toEqual(words);
    const form = document.querySelector('[data-sharing-form]');
    expect(form, 'anchored: the form stands').not.toBeNull();
    const onForm = [...form.querySelectorAll('button')].map((b) => b.textContent.trim());
    for (const w of [SHARING.share, SHARING.update, SHARING.stop, SHARING.preview]) expectAbsentWithAnchor(onForm, w, SHARING.public, `no "${w}" on the form`);
    expect(form.querySelector('.ms-presses')).toBeNull();
    for (const li of document.querySelectorAll('.lk-dr .lk-dr__actions .lk-dr__verbs > li')) expect(li.querySelector('.lk-act__press'), 'drawn by the kit\'s line').toBeTruthy();
    expect(document.querySelector('.lk-dr__actions .sf-blot'), 'no blot in the bookmark\'s actions').toBeNull();
  });
});

describe('(1c) the share line pressable when nothing changed (EDIT TABS 6, unit (c); the owner\'s standard (viii))', () => {
  test('the server answers up to date: "Update shared page" stands in the bookmark and can be pressed', async () => {
    answers.status = { data: { shared: true, up_to_date: true, pressed: true }, error: null };
    await mountSharing(SHARED);
    await act(async () => { await new Promise((r) => { setTimeout(r, 30); }); });
    expect(document.querySelector('.ms-status')?.textContent, 'anchored: the answer is up to date').toBe(SHARING.upToDate);
    expect(railLine(SHARING.update).disabled).toBe(false);
  });
});

describe('(1b) the presses to the maker alone (G-P4)', () => {
  test.each([['signed out', 'zq-save', { user: null }], ['no save id', null, ME]])('%s: the bookmark holds none of the page\'s presses', async (_n, saveId, auth) => {
    await act(async () => {
      render(<DossierRail name="Community" settlement={RECORD} visit={{ acts: [], few: true }}><MakerSharing saveId={saveId} save={SHARED} settlement={RECORD} auth={auth} /></DossierRail>);
    });
    expect(document.querySelector('[data-sharing-form]')).toBeNull();
    for (const w of [SHARING.share, SHARING.update, SHARING.stop, SHARING.preview]) expect(screen.queryAllByRole('button', { name: w }), w).toHaveLength(0);
  });
});

describe('(2) failure lines and the question at the form\'s head', () => {
  test('a failed preview: its line stands before the form\'s first choice', async () => {
    await mountSharing(SHARED);
    await press(railLine(SHARING.preview));
    await act(async () => { await new Promise((r) => { setTimeout(r, 30); }); });
    const form = document.querySelector('[data-sharing-form]');
    const line = form.querySelector('.ms-error[role="alert"]');
    expect(line?.textContent).toBe(SHARING.previewFailed);
    const first = form.querySelector('.ms-group');
    expect(line.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING, 'the line before the first choice').toBeTruthy();
  });
  test('"Stop sharing" asks at the form\'s head and calls nothing; Cancel gives the focus back to the bookmark\'s "Stop sharing"', async () => {
    await mountSharing(SHARED);
    await press(railLine(SHARING.stop));
    const form = document.querySelector('[data-sharing-form]');
    const ask = form.querySelector('[data-sharing-ask="stop"]');
    expect(ask, 'the question on the page').not.toBeNull();
    expect(ask.compareDocumentPosition(form.querySelector('.ms-group')) & Node.DOCUMENT_POSITION_FOLLOWING, 'the question before the first choice').toBeTruthy();
    expect(sent.filter((c) => c.rpc)).toEqual([]);
    await press(screen.getByRole('button', { name: SHARING.cancel }));
    expect(sent.filter((c) => c.rpc)).toEqual([]);
    expect(form.querySelector('[data-sharing-ask]')).toBeNull();
    expect(document.activeElement).toBe(railLine(SHARING.stop));
  });
});

function EditingHarness({ saveEdits }) {
  const record = editKitTown();
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record, saveEdits, updateSavedSettlement: vi.fn() });
  React.useEffect(() => { if (!kit.editing) kit.toggleEditing(); if (!kit.openAddress) kit.openPart('card:event:event.the-long-flood'); }, [kit]);
  return (
    <EditKitContext.Provider value={kit}>
      <DossierRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <p>the tab</p>}</DossierRail>
    </EditKitContext.Provider>
  );
}

describe('(3) the quill\'s editing page: Save and Cancel are the bookmark\'s', () => {
  test('the bookmark\'s actions are exactly Save then Cancel; the page draws neither; Saving while Save runs', async () => {
    let release = () => {};
    const saveEdits = vi.fn(() => new Promise((r) => { release = () => r([]); }));
    await act(async () => { render(<EditingHarness saveEdits={saveEdits} />); });
    const page = document.querySelector('[data-edit-kit-page]');
    expect(page, 'anchored: the editing page stands').not.toBeNull();
    expect(railWords()).toEqual([PAGE_WORDS.save, PAGE_WORDS.cancel]);
    const onPage = [...page.querySelectorAll('button')].map((b) => b.textContent.trim());
    expectAbsentWithAnchor(onPage, PAGE_WORDS.save, 'B');
    expectAbsentWithAnchor(onPage, PAGE_WORDS.cancel, 'B');
    expect(document.querySelector('.lk-dr__actions .sf-blot'), 'no blot in the bookmark\'s actions').toBeNull();
    const desc = screen.getByRole('textbox', { name: 'Description' });
    await act(async () => { desc.innerHTML = 'Zq changed.'; fireEvent.input(desc); });
    await press(railLine(PAGE_WORDS.save));
    expect(railWords()).toEqual([PAGE_WORDS.saving, PAGE_WORDS.cancel]);
    await act(async () => { release(); });
  });
});
