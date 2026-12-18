/** @vitest-environment jsdom */
/**
 * makerSharingLive.test.jsx: THE OLD PANEL'S GUARANTEES, ON THE LIVE FORM (EDIT PAGE 1, unit U2d; the chair's ruling of
 * 18:03 UTC). The old share panel (ShareToGallery.jsx) is no longer mounted; each guarantee its tests held that still applies
 * is proved here on the live path (gallery/MakerSharing.jsx), each with a plant.
 *
 *   THE PUBLISH GATE (was publishGateWiring): a town whose facts contradict is never listed: before the press lists it, the
 *     consistency check runs, and with a blocking issue nothing is written, shared or pressed, and the page says why.
 *   POSTING IS FREE (was galleryPostingFree, exportGalleryException): Share and Update are offered enabled, with no launch
 *     mark, to a free account in a closed build exactly as to a paid one.
 *   THE FIELDS FOLD AWAY ON PRIVATE, NOTHING LOST (was shareSettingsPanel 2): the Summary, Description and cover are not
 *     drawn on Private; what was typed is there again on Public; the title reads "Title" on Private.
 *   THE SUMMARY HOLDS 160 CHARACTERS (was shareSettingsPanel 4).
 *   A PRIVATE LINK IS NOT MADE AGAIN BY AN UPDATE (was shareToGalleryReloadSeed 2): on a town shared by link, Update presses
 *     alone; and Stop sharing writes no row and clears no other choice (was shareSettingsPanel 6).
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';

const sent = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert', 'maybeSingle']) b[m] = () => b;
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name) => { sent.push({ rpc: name }); return Promise.resolve({ data: 'zq-slug', error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
const gate = vi.hoisted(() => ({ blocking: [] }));
vi.mock('../../src/domain/validation/consistency.js', async (orig) => {
  const real = await orig();
  return { ...real, validateDossier: vi.fn((s) => (gate.blocking.length ? { blocking: gate.blocking, warnings: [] } : real.validateDossier(s))) };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import * as consistency from '../../src/domain/validation/consistency.js';

const TOWN = { name: 'Zq Town', tier: 'town', config: { culture: 'east_asian' } };
const NEW = { id: 'zq-save', gallery_share_dm: false };
const LINKED = { id: 'zq-save', gallery_share_dm: false, is_public: false, unlisted_slug: 'zq-link' };
const PUBLIC = { id: 'zq-save', gallery_share_dm: false, is_public: true, public_slug: 'zq-slug' };

beforeEach(() => { sent.length = 0; gate.blocking = []; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

async function mount(save, auth = { user: { id: 'zq-maker' }, tier: 'premium' }) {
  await act(async () => { render(<MakerSharing saveId="zq-save" save={save} settlement={TOWN} auth={auth} />); });
}
const press = async (name) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name })); }); };

describe('the publish gate, before the press lists a town', () => {
  test('a blocking issue: nothing written, shared or pressed, and the page says why; either road to Public', async () => {
    gate.blocking = [{ description: 'Zq contradiction' }];
    for (const save of [NEW, LINKED]) {
      await mount(save);
      await press(SHARING.public);
      await press(save === NEW ? SHARING.share : SHARING.update);
      expect(consistency.validateDossier, 'anchored: the check ran').toHaveBeenCalled();
      expect(sent).toEqual([]);
      expect(screen.getByRole('alert').textContent).toContain('Zq contradiction');
      cleanup(); sent.length = 0; vi.clearAllMocks();
    }
  });

  test('no blocking issue: the town is listed and pressed (the control)', async () => {
    await mount(NEW);
    await press(SHARING.share);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['publish_settlement', 'update_shared_page']);
  });

  test('a private link is not held by the gate (it lists nothing)', async () => {
    gate.blocking = [{ description: 'Zq contradiction' }];
    await mount(NEW);
    await press(SHARING.private);
    await press(SHARING.share);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['share_settlement_unlisted', 'update_shared_page']);
  });
});

describe('posting is free', () => {
  test('a free account in a closed build: Share enabled, no launch mark, and it shares, as a paid account', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'false');
    for (const tier of ['free', 'premium']) {
      await mount(NEW, { user: { id: 'zq-maker' }, tier });
      const share = screen.getByRole('button', { name: SHARING.share });
      expect(share.disabled, tier).toBe(false);
      expect(share.getAttribute('data-skin'), tier).not.toBe('launch');
      expect(document.body.textContent, tier).not.toMatch(/at launch|available at launch|cartographer/i);
      await press(SHARING.share);
      expect(sent.filter((c) => c.rpc).map((c) => c.rpc), tier).toEqual(['publish_settlement', 'update_shared_page']);
      cleanup(); sent.length = 0;
    }
  });
});

describe('the fields', () => {
  test('on Private the Summary, Description and cover fold away, nothing typed lost; the title reads "Title"', async () => {
    await mount(NEW);
    fireEvent.change(document.getElementById('ms-summary'), { target: { value: 'Zq summary typed' } });
    expect(screen.getByText(SHARING.galleryTitle)).toBeTruthy();
    await press(SHARING.private);
    expect(document.querySelector('.ms-public').hidden).toBe(true);
    expect(screen.getByText(SHARING.title)).toBeTruthy();
    expect(screen.queryByText(SHARING.galleryTitle)).toBeNull();
    await press(SHARING.public);
    expect(document.querySelector('.ms-public').hidden).toBe(false);
    expect(document.getElementById('ms-summary').value).toBe('Zq summary typed');
  });

  test('the Summary holds 160 characters', async () => {
    await mount(NEW);
    fireEvent.change(document.getElementById('ms-summary'), { target: { value: 'z'.repeat(200) } });
    expect(Array.from(document.getElementById('ms-summary').value)).toHaveLength(160);
  });
});

describe('the private link and Stop sharing', () => {
  test('on a town shared by link, Update presses alone: the link is not made again', async () => {
    await mount(LINKED);
    await press(SHARING.private);
    await press(SHARING.update);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['update_shared_page']);
  });

  test('Stop sharing writes no row and clears no other choice', async () => {
    for (const save of [PUBLIC, LINKED]) {
      await mount(save);
      await press(SHARING.stop);
      expect(sent).toEqual([{ rpc: 'stop_sharing_settlement' }]);
      cleanup(); sent.length = 0;
    }
  });
});
