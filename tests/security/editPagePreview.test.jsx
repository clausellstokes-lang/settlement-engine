/** @vitest-environment jsdom */
/**
 * editPagePreview.test.jsx: "PREVIEW AS READER" ON THE SETTLEMENT'S OWN PAGE (EDIT PAGE 6, unit (V), SECURITY CLASS BY GUARANTEE;
 * the owner's words of 2026-12-19, ruled by the twenty-third chair as (V1) to (V10)). THE GUARANTEE: the preview is drawn only
 * from what the server would send a reader, for the maker alone, and nothing of the maker's own save is in the document while it
 * stands. The page's switch is mounted as SettlementDetail.jsx mounts it (`./editPagePreviewHost.jsx`).
 *   (a) a thing the maker's save holds and the answer does not is nowhere in the document, on both ways;
 *   (b) a census of the preview's controls: each is a tab, a sub tab, a section link, one of the bookmark's two folds, a row that
 *       opens, a hint, the dossier's search, or "Exit preview"; a new one turns the case red;
 *   (c) no Community group; (d) the bar's one word and the one action, in the box and in the docked row;
 *   (e) the address: entering pushes it, Back leaves, a load with no preview asked, another account;
 *   (f) Exit: the form letter for letter, and the focus; (g) the form stays where no answer comes; (h) no two elements share an id.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The calls the page sends: each row write and each server function, in order. */
const sent = [];
/** The row the maker's own read returns (with its copy). */
let ownRow = null;
/** U2f: the status read, asked apart from the writes, and what it answers. */
const asked = [];
const statusRead = vi.hoisted(() => ({ answer: { data: null, error: null }, preview: { data: null, error: null } }));
/** U2g: the preview read, asked apart. */
const previewAsked = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: ownRow, error: null });
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name, args) => {
        if (name === 'shared_page_status') { asked.push(args); return Promise.resolve(statusRead.answer); }
        if (name === 'preview_shared_page') { previewAsked.push(args); return Promise.resolve(statusRead.preview); }
        sent.push({ rpc: name, args }); return Promise.resolve({ data: name === 'update_shared_page' ? '2026-12-18T00:00:00Z' : 'zq-slug', error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { PreviewHost } from './editPagePreviewHost.jsx';
import { leavePreview, takeForm } from '../../src/components/gallery/readerPreview.js';
import { SHARING, PREVIEW_WORD, EXIT_PREVIEW } from '../../src/copy/sharing.js';
import { resolveLocation, viewToPath } from '../../src/lib/routes.js';
import { InRail, pressOf } from './editTabsInRail.jsx';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

const ME = { user: { id: 'zq-maker' } };
/** THE MAKER'S OWN: words its save holds that no answer below holds. */
const MAKER_ONLY = 'Zqmakeronly';
const RECORD = { name: 'Zq Town', npcs: [{ id: 'zq-a', name: 'Zq Ada', secret: `${MAKER_ONLY} secret words` }] };
const SAVE = { is_public: true, public_slug: 'zq-slug', unlisted_slug: 'zq-link', gallery_share_dm: false,
  gallery_title: `${MAKER_ONLY} title`, gallery_summary: `${MAKER_ONLY} summary`, gallery_description: `<p>${MAKER_ONLY} description</p>`,
  gallery_member_overrides: { $veil: { v: 1, deltas: [{ address: 'field:npc:zq-a:secret', hidden: true }] } } };
/** THE SERVER'S ANSWER: what a reader would be sent (the maker's words above are not in it). */
const ROW = { id: 'zq-save', name: 'Zq Town', tier: 'town', slug: 'zq-slug', public_slug: 'zq-slug', author_name: 'Zq Maker',
  data: { name: 'Zq Town', tier: 'town', population: 900, npcs: [{ id: 'zq-a', name: 'Zq Ada', role: 'Smith' }] },
  gallery_share_dm: false, is_owner: false };
const WAYS = [['gallery', SHARING.public], ['link', SHARING.private]];

beforeEach(() => { sent.length = 0; ownRow = null; asked.length = 0; statusRead.answer = { data: null, error: null };
  previewAsked.length = 0; statusRead.preview = { data: ROW, error: null }; leavePreview(); takeForm('zq-save');
  window.history.replaceState(null, '', '/settlements/zq-save'); });
afterEach(() => { cleanup(); vi.clearAllMocks(); leavePreview(); takeForm('zq-save'); });

async function page() {
  await act(async () => { render(<PreviewHost saveId="zq-save"><InRail><MakerSharing saveId="zq-save" save={SAVE} settlement={RECORD} auth={ME} /></InRail></PreviewHost>); });
}
const previewStands = () => waitFor(() => expect(document.querySelector('[data-reader-preview]')?.textContent || '').toMatch(/Zq Town/), { timeout: 12000 });
async function enter(way) {
  if (way === 'link') await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
  await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
  await previewStands();
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });
}
const back = async () => { await act(async () => { window.history.back(); await new Promise((r) => setTimeout(r, 50)); }); };
/** Everything the document says or holds: its words, every attribute's value, every field's value. */
function everything() {
  const all = [...document.querySelectorAll('*')];
  return [document.body.textContent, ...all.flatMap((n) => [...n.attributes].map((a) => a.value)), ...all.map((n) => ('value' in n ? String(n.value ?? '') : ''))].join(' | ');
}

describe('(a) nothing of the maker\'s own save in the document while the preview stands', () => {
  test.each(WAYS)('on %s', async (way) => {
    await page();
    const before = everything();
    expect(before, 'anchored: the form holds the maker\'s words').toContain(MAKER_ONLY);
    await enter(way);
    expect(document.querySelector(`[data-reader-preview="${way}"]`), 'the way chosen').not.toBeNull();
    expectPresentThenAbsent(before, everything(), MAKER_ONLY);
    expect(document.querySelector('[data-sharing-form], [data-maker-page]'), 'the maker\'s page is not in the document').toBeNull();
  }, 30000);
});

/** THE CENSUS: what each control of the preview is, or null where it is none of the kinds a reader's page offers to read. */
function kindOf(el) {
  if (el.matches('[role="tab"]')) return el.closest('[role="tablist"]')?.getAttribute('aria-label') === 'Dossier pages' ? 'sub tab' : 'tab';
  if ((el.textContent || '').trim() === EXIT_PREVIEW && el.matches('button.lk-act__press')) return 'exit';
  if (el.matches('summary.lk-secfold__summary') && el.closest('aside.lk-dr, .lk-dr-row') && /^(Actions|Jump to)$/.test((el.textContent || '').trim())) return 'bookmark fold';
  if ((el.closest('.lk-sl-list') && el.matches('a[href^="#"], button')) || (el.closest('.lk-sl-jump') && el.matches('select'))) return 'section link';
  if (el.matches('summary') || el.matches('[aria-expanded]')) return 'row that opens';
  // the players' page's own "How it was made", which opens the record of the town's making to read (named for striking)
  if (el.matches('button[title="How it was made"]')) return 'row that opens';
  if (el.matches('button.lk-pill__press') && /^\?$/.test((el.textContent || '').trim())) return 'hint';
  // the dossier's own search, which a reader's page offers to find words in the page (named for striking)
  if (el.matches('input.lk-search')) return 'search';
  return null;
}
const CONTROLS = 'button, a[href], input, select, textarea, summary, [contenteditable], [role="button"], [role="tab"], [role="link"], [role="menuitem"], [role="checkbox"], [role="switch"], [tabindex]:not([role="tabpanel"])';

describe('(b) and (c) the preview\'s controls, and no Community group', () => {
  test.each(WAYS)('on %s: every control is one the census names; nothing else acts', async (way) => {
    await page();
    await enter(way);
    const controls = [...document.querySelectorAll(CONTROLS)];
    expect(controls.length, 'anchored: the controls are read').toBeGreaterThan(3);
    const strays = controls.filter((el) => kindOf(el) === null).map((el) => `${el.tagName} ${(el.textContent || '').trim().slice(0, 40)} ${el.getAttribute('aria-label') || ''}`);
    expect(strays).toEqual([]);
    expect(controls.filter((el) => kindOf(el) === 'exit').length, 'one "Exit preview" in the box and one in the docked row').toBe(2);
    expect(controls.some((el) => kindOf(el) === 'tab'), 'anchored: the tabs stand').toBe(true);
    // (c) NO COMMUNITY
    const tabs = [...document.querySelectorAll('[role="tab"]')].map((t) => (t.textContent || '').trim());
    expect(tabs, 'anchored').toContain('Summary');
    for (const w of ['Community', 'Sharing', 'Comments', 'Description', 'From the maker', 'By this maker']) expect(tabs).not.toContain(w); // anchored: the same tabs are found to hold "Summary" on the line above
  }, 30000);
});

describe('(d) the bar\'s one word and the one action', () => {
  test.each(WAYS)('on %s: "Preview" in the dark bar, a word and no control; "Exit preview" alone under Actions, in the box and the docked row', async (way) => {
    await page();
    await enter(way);
    const bar = document.querySelector('[data-dark-bar]');
    const word = bar.querySelector('.lk-db__word');
    expect(word?.textContent).toBe(PREVIEW_WORD);
    expect(word.matches('span') && !word.hasAttribute('tabindex') && !word.closest('button, a')).toBe(true);
    expect([...bar.querySelectorAll('.lk-db__word')]).toHaveLength(1);
    for (const place of ['aside.lk-dr .lk-dr__actions', '.lk-dr-row__menu']) {
      const lines = [...document.querySelectorAll(`${place} .lk-act__press`)].map((b) => (b.textContent || '').trim());
      expect(lines, place).toEqual([EXIT_PREVIEW]);
    }
    const css = readFileSync(join(process.cwd(), 'src/components/organic/dossierBar.css'), 'utf8');
    const rule = css.match(/\.lk-db__word \{[^}]*\}/)?.[0] || '';
    for (const p of ['overflow-wrap: normal', 'word-break: keep-all', 'hyphens: none', 'flex: none', 'font-size: var(--lk-t3)', 'font-weight: 700', 'font-family: var(--_serif)', 'color: var(--lk-db-ink)']) expect(rule, p).toContain(p);
  }, 30000);
});

describe('(e) the address says preview', () => {
  test('entering pushes it; Back leaves the preview as "Exit preview" does', async () => {
    await page();
    const before = window.history.length;
    await enter('gallery');
    expect(window.location.pathname).toBe('/settlements/zq-save/preview');
    expect(window.history.length, 'pushed, not replaced').toBe(before + 1);
    await back();
    await waitFor(() => expect(document.querySelector('[data-sharing-form]')).not.toBeNull());
    expect(window.location.pathname).toBe('/settlements/zq-save');
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
    await enter('gallery');
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: EXIT_PREVIEW })[0]); });
    await waitFor(() => expect(document.querySelector('[data-sharing-form]')).not.toBeNull());
    expect(window.location.pathname).toBe('/settlements/zq-save');
  }, 30000);

  test('a load of the address with no preview asked: the settlement\'s page, the address replaced with its own, never the maker\'s page under the word', async () => {
    window.history.replaceState(null, '', '/settlements/zq-save/preview');
    let p = null;
    await act(async () => { render(<PreviewHost saveId="zq-save">{(pp) => { p = pp; return <InRail><MakerSharing saveId="zq-save" save={SAVE} settlement={RECORD} auth={ME} /></InRail>; }}</PreviewHost>); });
    await waitFor(() => expect(window.location.pathname).toBe('/settlements/zq-save'));
    expect(document.querySelector('[data-sharing-form]'), 'the form').not.toBeNull();
    expect(p.toSharing, 'the page opens on the Sharing form').toBe(true);
    expect(document.querySelector('[data-reader-preview], .lk-db__word')).toBeNull();
    expectAbsentWithAnchor(document.body.textContent, EXIT_PREVIEW, SHARING.preview);
  });

  test('for anyone else the address gives what the settlement\'s own gives: one view, one id, and only the id handed on', () => {
    const own = resolveLocation('/settlements/zq-save');
    const prev = resolveLocation('/settlements/zq-save/preview');
    expect(prev.view).toBe(own.view);
    expect(prev.params.id).toBe(own.params.id);
    expect(viewToPath('settlements', { id: 'zq-save', preview: true })).toBe('/settlements/zq-save/preview');
    expect(viewToPath('settlements', { id: 'zq-save' })).toBe('/settlements/zq-save');
    const views = readFileSync(join(process.cwd(), 'src/AppViews.jsx'), 'utf8');
    expect(views).toMatch(/<SettlementsPanel onNavigate=\{setView\} routeId=\{params\.id\} \/>/);
    // the preview is drawn only from this visit's memory: no answer is ever read by the address
    const hook = readFileSync(join(process.cwd(), 'src/components/settlementDetail/usePreviewPage.js'), 'utf8');
    expect(hook).toMatch(/export /);
    expect(hook).not.toMatch(/fetchSharedPagePreview|preview_shared_page|supabase/); // anchored: the same source is found to hold an export on the line above
  });
});

describe('(f) "Exit preview": the form as it was left, and the focus', () => {
  test('every field typed or chosen and not yet updated, letter for letter; the focus on "Preview as reader"', async () => {
    await page();
    const typed = { title: 'Zq typed title ’', summary: 'Zq typed summary' };
    await act(async () => { fireEvent.change(screen.getByLabelText(SHARING.galleryTitle), { target: { value: typed.title } }); });
    await act(async () => { fireEvent.change(screen.getByLabelText(SHARING.summary), { target: { value: typed.summary } }); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await previewStands();
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: EXIT_PREVIEW })[0]); });
    await waitFor(() => expect(document.querySelector('[data-sharing-form]')).not.toBeNull());
    expect(screen.getByRole('button', { name: SHARING.private }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByLabelText(SHARING.galleryTitle).value).toBe(typed.title);
    expect(screen.getByLabelText(SHARING.summary).value).toBe(typed.summary);
    expect(document.activeElement).toBe(pressOf(SHARING.preview));
    expect(sent.filter((c) => c.write || c.rpc), 'nothing written by the preview or its exit').toEqual([]);
  }, 30000);
});

describe('(g) where no answer comes the page does not become the preview', () => {
  test.each([[{ data: null, error: null }], [{ data: null, error: { message: 'no' } }]])('answer %j: the form stays, the address stays', async (answer) => {
    statusRead.preview = answer;
    await page();
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(previewAsked.length, 'anchored: the server was asked').toBe(1);
    expect(document.querySelector('[data-sharing-form]')).not.toBeNull();
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
    expect(window.location.pathname).toBe('/settlements/zq-save');
    expect(pressOf(SHARING.preview).disabled, 'the press is free again').toBe(false);
    // (V9) 3: the press's own error, where the form draws its other press errors; cleared at the next press
    expect(SHARING.previewFailed).toBe('The preview did not open. Try again.');
    const failed = document.body.textContent;
    expect(document.querySelector('.ms-error[role="alert"]')?.textContent).toBe(SHARING.previewFailed);
    statusRead.preview = { data: ROW, error: null };
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await previewStands();
    expectPresentThenAbsent(failed, document.body.textContent, SHARING.previewFailed);
  }, 30000);

  // ADDED (FIX 2, THE CHAIR'S NAMED CHANGE under the owner's signing of 19:28:49 UTC on 2026-12-20): the failure line is gone
  // at the second press while that press's answer is still pending, the line found by its role and its class, never its words.
  test('the failure line is gone after a second press, while the second answer is still pending', async () => {
    statusRead.preview = { data: null, error: { message: 'no' } };
    await page();
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(document.querySelector('.ms-error[role="alert"]'), 'anchored: the first press failed and its line stands').not.toBeNull();
    let answer = () => {};
    statusRead.preview = new Promise((r) => { answer = r; });
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(previewAsked.length, 'anchored: the second press asked the server, and its answer has not come').toBe(2);
    expect(document.querySelector('[data-reader-preview]'), 'anchored: the answer is still pending').toBeNull();
    expect(document.querySelector('.ms-error[role="alert"]'), 'the failure line is gone while the answer is pending').toBeNull();
    await act(async () => { answer({ data: ROW, error: null }); });
    await previewStands();
  }, 30000);
});

describe('(V9) "Exit preview" leaves in one press; the preview never stands from an older answer', () => {
  test('after two steps of history inside the preview (as the bookmark\'s section links add), one press of "Exit preview" leaves it', async () => {
    await page();
    await enter('gallery');
    // the section links' fragment navigation, twice
    await act(async () => { window.history.pushState(null, '', '/settlements/zq-save/preview#zq-1'); window.history.pushState(null, '', '/settlements/zq-save/preview#zq-2'); window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(document.querySelector('[data-reader-preview]'), 'anchored: the preview stands after the steps').not.toBeNull();
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: EXIT_PREVIEW })[0]); await new Promise((r) => setTimeout(r, 50)); });
    await waitFor(() => expect(document.querySelector('[data-sharing-form]')).not.toBeNull());
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
    expect(window.location.pathname + window.location.hash).toBe('/settlements/zq-save');
    expect(document.activeElement).toBe(pressOf(SHARING.preview));
  }, 30000);

  test('the settlement\'s page left while the preview stands: coming back to the preview address opens the Sharing form, not the older answer', async () => {
    await page();
    await enter('gallery');
    cleanup(); // the page is left (the top bar, another town)
    expect(window.location.pathname, 'anchored: the address was the preview\'s').toBe('/settlements/zq-save/preview');
    let p = null;
    await act(async () => { render(<PreviewHost saveId="zq-save">{(pp) => { p = pp; return <InRail><MakerSharing saveId="zq-save" save={SAVE} settlement={RECORD} auth={ME} /></InRail>; }}</PreviewHost>); });
    await waitFor(() => expect(window.location.pathname).toBe('/settlements/zq-save'));
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
    expect(document.querySelector('[data-sharing-form]')).not.toBeNull();
    expect(p.toSharing).toBe(true);
  }, 30000);

  test('another town\'s page standing lets the answer go', async () => {
    await page();
    await enter('gallery');
    cleanup();
    window.history.replaceState(null, '', '/settlements/zq-other');
    await act(async () => { render(<PreviewHost saveId="zq-other"><p>other</p></PreviewHost>); });
    cleanup();
    window.history.replaceState(null, '', '/settlements/zq-save/preview');
    await act(async () => { render(<PreviewHost saveId="zq-save"><InRail><MakerSharing saveId="zq-save" save={SAVE} settlement={RECORD} auth={ME} /></InRail></PreviewHost>); });
    await waitFor(() => expect(window.location.pathname).toBe('/settlements/zq-save'));
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
  }, 30000);
});

describe('(h) no two elements share an id while the preview stands', () => {
  test.each(WAYS)('on %s', async (way) => {
    await page();
    await enter(way);
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    expect(ids.length, 'anchored: ids are read').toBeGreaterThan(0);
    expect(ids.filter((x, i) => ids.indexOf(x) !== i)).toEqual([]);
  }, 30000);
});
