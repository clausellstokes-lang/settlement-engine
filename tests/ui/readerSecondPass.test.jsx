/** @vitest-environment jsdom */
/** readerSecondPass.test.jsx: WHAT A READER SEES (NEW WORDS 4, the second pass's sheet 3). Each case was red before its row. */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const S = vi.hoisted(() => ({ page: null, reads: [], post: null }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: (p) => { S.page = p; return null; } }));
vi.mock('../../src/lib/galleryCommentReplies.js', async (real) => ({ ...(await real()),
  fetchGalleryCommentPage: vi.fn(async () => { const r = S.reads.shift(); if (r instanceof Error) throw r; return { comments: r || [] }; }) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  rpc: (name) => Promise.resolve(name === 'add_gallery_comment' && S.post ? { data: null, error: { message: S.post } } : { data: [], error: null }),
  auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import GalleryComments from '../../src/components/gallery/GalleryComments.jsx';
import { makerCommunityPages } from '../../src/components/gallery/MakerCommunity.jsx';
import { useStore } from '../../src/store/index.js';
import { applyDocumentHead } from '../../src/lib/seo.js';

const TOWN = { id: 'd1', slug: 'mill', name: 'Millbrook', tier: 'village', viewCount: 1, settlement: { name: 'Millbrook', tier: 'village', population: 141 } };
const ME = { user: { id: 'u' } };
const none = () => {};
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const open = async (dossier = TOWN) => {
  render(<GalleryDetail dossier={dossier} auth={ME} onBack={none} onCommentCountChange={none} />);
  await settle(); await settle();
};
const line = (id) => S.page.rail.visit.acts.find((a) => a.id === id);
const row = (id) => ({ id, body: `words ${id}`, authorLabel: 'Ashen_Quill', createdAt: `2026-12-0${(Number(id.slice(1)) % 9) + 1}T00:00:00Z`, replyCount: 0 });

beforeEach(() => { S.page = null; S.reads = []; S.post = null; });
afterEach(() => { cleanup(); delete navigator.share; delete navigator.clipboard; });

test('one view is one view (236)', async () => {
  await open();
  expect(S.page.barVisit.end).toContain('1 view');
  cleanup();
  await open({ ...TOWN, viewCount: 2 });
  expect(S.page.barVisit.end).toContain('2 views');
});

test('the tab keeps the settlement\'s name when the route\'s head is set after it, a private link\'s too (259)', async () => {
  for (const d of [TOWN, { ...TOWN, unlisted: true }]) {
    applyDocumentHead('gallery', {});
    await open(d);
    applyDocumentHead('gallery', {});
    expect(document.title).toBe('Millbrook · SettlementForge');
    cleanup();
    expect(document.title).not.toContain('Millbrook'); // anchored: the same title is found to name the town above, before the page goes
  }
});

describe('Share says what the press did', () => {
  const give = (key, value) => Object.defineProperty(navigator, key, { configurable: true, value });
  const share = async () => { await act(async () => { await line('gv-copy').onAction(); }); return line('gv-copy'); };
  test('the device\'s sheet, a copy, or neither (237, 243); a sheet closed says nothing', async () => {
    await open();
    give('share', async () => {});
    expect((await share()).state).toBe('Shared');
    give('share', async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); });
    expect((await share()).reason).toBeNull();
    give('share', undefined); give('clipboard', { writeText: async () => {} });
    expect((await share()).state).toBe('Link copied');
    give('clipboard', { writeText: async () => { throw new Error('no'); } });
    const said = render((await share()).reason);
    expect(said.getByRole('alert').textContent).toBe('The link was not copied. Copy it from the address bar.');
  });
});

describe('the comments say what failed', () => {
  const comments = async () => { render(<GalleryComments dossier={{ id: 'd1' }} auth={ME} />); await settle(); };
  test('a read that fails is not an empty list (240)', async () => {
    S.reads = [new Error('down')];
    await comments();
    expect(screen.getByRole('alert').textContent).toBe('Comments did not load. Reload the page.');
    expect(document.body.textContent).not.toContain('No comments yet.'); // anchored: the same body holds the alert's sentence found on the line above
  });
  test('more that do not come: the press stays, its line beside it, and the next press brings them (239)', async () => {
    S.reads = [Array.from({ length: 20 }, (_, i) => row(`c${i}`)), new Error('down'), [row('c99')]];
    await comments();
    const more = () => screen.queryByRole('button', { name: 'Show more comments' });
    await act(async () => { fireEvent.click(more()); });
    expect(screen.getByRole('alert').textContent).toBe('More comments did not load. Try again.');
    await act(async () => { fireEvent.click(more()); });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.body.textContent).toContain('words c99');
  });
  test.each([['You are commenting too quickly, please slow down', 'The comment was not posted: too many this hour. Try again later.'],
    ["You can't comment until your ticket SF-000123 is resolved. It's in your account, under “Support”.", "You can't comment until your ticket SF-000123 is resolved. It's in your account, under “Support”."],
    ['anything', 'The comment was not posted. Try again.']])('%s (241)', async (server, words) => {
    S.post = server;
    await comments();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A fine mill' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Post comment' })); });
    expect(screen.getByRole('alert').textContent).toBe(words);
  });
});

test('the maker\'s Comments, until the settlement is in the Gallery: one sentence and nothing to write on (234)', async () => {
  const page = (save) => makerCommunityPages({ save, saveId: 's1', auth: ME })[1].node;
  for (const save of [{ id: 's1' }, { id: 's1', unlisted_slug: 'x' }]) {
    render(page(save)); await settle();
    expect(document.body.textContent).toBe('Once this settlement is in the Gallery, readers can comment here.');
    expect(screen.queryByRole('textbox')).toBeNull();
    cleanup();
  }
  render(page({ id: 's1', is_public: true, public_slug: 'mill' })); await settle();
  expect(screen.getByRole('textbox')).toBeTruthy();
  expect(document.body.textContent).toContain('Readers say');
});

test('a private link\'s page, signed out: Report opens the sign-in and prints nothing in red (260)', async () => {
  const report = vi.fn(async () => false);
  const was = useStore.getState().setAuthModalOpen;
  const signIn = vi.fn();
  useStore.setState({ setAuthModalOpen: signIn });
  try {
    render(<GalleryDetail dossier={{ ...TOWN, unlisted: true }} auth={{ user: null }} onReport={report} onBack={none} />);
    await settle(); await settle();
    const node = S.page.rail?.visit?.acts?.find((a) => a.id === 'gv-report')?.node;
    if (node) render(node);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Report' })); });
    expect(signIn).toHaveBeenCalledWith(true);
    expect(report).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).toBeNull();
  } finally { useStore.setState({ setAuthModalOpen: was }); }
});
