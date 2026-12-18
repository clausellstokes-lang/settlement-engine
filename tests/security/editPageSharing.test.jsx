/** @vitest-environment jsdom */
/**
 * editPageSharing.test.jsx: THE COMMUNITY TAB'S "Sharing" (EDIT PAGE 1, unit U2; SECURITY CLASS BY GUARANTEE).
 *
 * What is guaranteed:
 *   G-P4  the Sharing form and its presses are offered to the maker alone: never on another person's settlement, never to a
 *         signed-out reader, never on a settlement not saved.
 *   G-P5  the status line is the server's answer (the chair's Z-3 point 3): while it is not known, neither "Your shared page
 *         is up to date." nor "You have changes your shared page doesn't show yet." shows; the page computes no answer of
 *         its own (no read of the shared copy, no second cut). Between presses the form promises nothing the server does
 *         not do: the switch and the fields are kept on the row with no press; only "Share" and "Update shared page"
 *         press; "Stop sharing" stops with no press; the press writes the frozen page's mode away and keeps every hide.
 *   G-P9  no browser storage is read or written by the form, its words, its marks, its reads or its rule.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The calls the page sends: each row write and each server function, in order. */
const sent = [];
/** The row the maker's own read returns (with its copy). */
let ownRow = null;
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
      rpc: (name, args) => { sent.push({ rpc: name, args }); return Promise.resolve({ data: name === 'update_shared_page' ? '2026-12-18T00:00:00Z' : 'zq-slug', error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { makerCommunityPages, makerCommunityStands } from '../../src/components/gallery/MakerCommunity.jsx';
import { SHARING } from '../../src/copy/sharing.js';

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [{ id: 'zq-a', name: 'Zq Ada', secret: 'Zq hidden words' }] };
const HIDES = { $veil: { v: 1, deltas: [{ address: 'field:npc:zq-a:secret', hidden: true }] } };

/** A row shared Public whose copy is exactly what the row holds now. */
function sharedRow(over = {}) {
  const row = {
    data: RECORD, ai_data: null, gallery_share_narrated: false, gallery_share_dm: false, gallery_member_overrides: HIDES,
    campaign_state: null, dossier_edits: [], gallery_title: 'Zq title', gallery_summary: 'Zq summary', gallery_description: '<p>Zq</p>',
    gallery_image_url: null, gallery_image_alt: null, gallery_tags: [], is_public: true, public_slug: 'zq-slug', unlisted_slug: null,
  };
  const copy = {
    data: RECORD, ai_data: null, gallery_share_narrated: false, gallery_share_dm: false, gallery_member_overrides: HIDES,
    campaign_state: null, dossier_edits: [], gallery_title: 'Zq title', gallery_summary: 'Zq summary', gallery_description: '<p>Zq</p>',
    gallery_image_url: null, gallery_image_alt: null, gallery_tags: [],
  };
  return { ...row, shared_copy: copy, shared_at: '2026-12-18T00:00:00Z', ...over };
}

beforeEach(() => { sent.length = 0; ownRow = null; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const status = () => document.querySelector('.ms-status')?.textContent ?? null;
async function mount(save, row = ownRow) {
  ownRow = row;
  await act(async () => { render(<MakerSharing saveId="zq-save" save={save} settlement={RECORD} auth={ME} />); });
}

describe('G-P4: the form and its presses, to the maker alone', () => {
  test('the Community tab\'s Sharing stands on the maker\'s own saved settlement, from its first save', () => {
    const pages = makerCommunityPages({ save: { id: 'zq-save' }, saveId: 'zq-save', auth: ME });
    expect(pages.map((p) => [p.id, p.label])).toEqual([['community_sharing', 'Sharing'], ['community_comments', 'Comments']]);
  });

  test('never on another person\'s settlement, never signed out, never on a settlement not saved', () => {
    const cases = [
      ['another person\'s', { save: { id: 'zq-save', user_id: 'zq-other' }, saveId: 'zq-save', auth: ME }],
      ['signed out', { save: { id: 'zq-save' }, saveId: 'zq-save', auth: { user: null } }],
      ['no auth at all', { save: { id: 'zq-save' }, saveId: 'zq-save', auth: null }],
      ['no save', { save: null, saveId: 'zq-save', auth: ME }],
      ['no save id', { save: { id: 'zq-save' }, saveId: null, auth: ME }],
    ];
    for (const [why, p] of cases) {
      expect(makerCommunityStands(p), why).toBe(false);
      expect(makerCommunityPages(p), why).toBeNull();
    }
    expect(makerCommunityStands({ save: { id: 'zq-save', user_id: 'zq-maker' }, saveId: 'zq-save', auth: ME }), 'anchored').toBe(true);
  });

  test('the form itself draws nothing for a signed-out reader or with no save id', async () => {
    let c;
    await act(async () => { c = render(<MakerSharing saveId="zq-save" save={{}} auth={{ user: null }} />); });
    expect(c.container.innerHTML).toBe('');
    cleanup();
    await act(async () => { c = render(<MakerSharing saveId={null} save={{}} auth={ME} />); });
    expect(c.container.innerHTML).toBe('');
    cleanup();
    await act(async () => { c = render(<MakerSharing saveId="zq-save" save={{}} auth={ME} />); });
    expect(screen.getByRole('button', { name: SHARING.share }), 'anchored: the maker sees the form').toBeTruthy();
  });
});

describe('G-P5: "up to date" only where the shared page shows what the maker\'s page shows', () => {
  test('the answer not known: neither sentence shows, with a copy that agrees, one that differs, or none', async () => {
    for (const row of [sharedRow(), sharedRow({ dossier_edits: [{ path: ['name'], html: 'Zq edited' }] }), null]) {
      await mount(sharedRow(), row);
      expect(screen.getByRole('button', { name: SHARING.update }), 'anchored: the form is drawn').toBeTruthy();
      expect(status()).toBeNull();
      expect(document.body.textContent).not.toContain(SHARING.upToDate);
      expect(document.body.textContent).not.toContain(SHARING.changes);
      cleanup();
    }
  });

  test('the page reads no shared copy to make an answer of its own', () => {
    const files = ['src/components/gallery/MakerSharing.jsx', 'src/lib/sharedPage.js', 'src/components/gallery/MakerCommunity.jsx'];
    for (const f of files) {
      const src = readFileSync(join(process.cwd(), f), 'utf8');
      expect(src.length, `${f} is read`).toBeGreaterThan(200);
      expect(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), f).not.toMatch(/shared_copy|shared_at/);
    }
  });

  test('a town never shared: no line, and the press reads "Share"', async () => {
    await mount({ id: 'zq-save' }, { ...sharedRow(), is_public: false, public_slug: null, shared_copy: null });
    expect(status()).toBeNull();
    expect(screen.getByRole('button', { name: SHARING.share })).toBeTruthy();
    expect(screen.queryByRole('button', { name: SHARING.stop })).toBeNull();
  });

  test('between presses: the switch and the fields are kept with no press', async () => {
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.no })); });
    fireEvent.change(document.getElementById('ms-title'), { target: { value: 'Zq typed' } });
    await act(async () => { fireEvent.blur(document.getElementById('ms-title')); });
    expect(sent.filter((c) => c.rpc)).toEqual([]);
    expect(sent.some((c) => c.write === 'settlements' && c.patch.gallery_share_dm === true), 'the switch kept').toBe(true);
    expect(sent.some((c) => c.write === 'settlements' && c.patch.gallery_title === 'Zq typed'), 'the title kept').toBe(true);
  });

  test('"Update shared page" presses; the first "Share" shares, then presses; "Stop sharing" stops with no press', async () => {
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.update })); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['update_shared_page']);
    cleanup(); sent.length = 0;
    await mount({ id: 'zq-save' }, null);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.share })); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['publish_settlement', 'update_shared_page']);
    const kept = sent.find((c) => c.write === 'settlements');
    expect(kept.patch.gallery_share_dm, 'Hide all secrets starts on Yes').toBe(false);
    cleanup(); sent.length = 0;
    await mount({ id: 'zq-save' }, null);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.share })); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['share_settlement_unlisted', 'update_shared_page']);
    cleanup(); sent.length = 0;
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.stop })); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['stop_sharing_settlement']);
  });

  test('the press writes the frozen page\'s mode away and keeps every hide', async () => {
    const frozen = { $veil: { ...HIDES.$veil, mode: 'snapshot', at: '2026-12-01T00:00:00Z', snapshot: { name: 'Zq old' } }, 'zq-a': { revealDm: false } };
    await mount(sharedRow({ gallery_member_overrides: frozen }), sharedRow());
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.update })); });
    const ov = sent.find((c) => c.write === 'settlements').patch.gallery_member_overrides;
    expect(ov.$veil.mode).toBeUndefined();
    expect(ov.$veil.snapshot).toBeUndefined();
    expect(ov.$veil.deltas).toEqual(HIDES.$veil.deltas);
    expect(ov['zq-a']).toEqual({ revealDm: false });
  });
});

describe('G-P9: no browser storage', () => {
  test('the form, its words, its marks, its reads and its rule read and write no browser storage', () => {
    const files = ['src/components/gallery/MakerSharing.jsx', 'src/components/gallery/MakerCommunity.jsx', 'src/copy/sharing.js',
      'src/components/editMode/marks.jsx', 'src/lib/sharedPage.js'];
    for (const f of files) {
      const src = readFileSync(join(process.cwd(), f), 'utf8');
      expect(src.length, `${f} is read`).toBeGreaterThan(200);
      expect(src, f).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|caches\./);
    }
  });
});
