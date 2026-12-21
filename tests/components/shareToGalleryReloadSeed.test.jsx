/**
 * @vitest-environment jsdom
 *
 * ShareToGallery reload-seed round-trip — the user-visible flow behind the
 * gallery opt-in data loss.
 *
 * The flow this reproduces: the owner opts a published dossier into importing
 * and sets per-member visibility overrides; the page reloads (the store
 * rehydrates from saves.list()); the owner edits an unrelated gallery detail
 * and clicks "Save gallery details". ShareToGallery's metadata bag ALWAYS
 * carries `importable` and `memberOverrides` (galleryMetadataPatch's
 * merge-patch semantics never engage), so whatever the component seeded from
 * the loaded entry is what gets persisted. Before the saves.js fix the entry
 * carried neither column and the save silently cleared both opt-ins.
 *
 * This test drives the REAL saves.list() mapping (supabase mocked at the
 * client seam) into ShareToGallery wired exactly as DossierActionBand wires
 * it, clicks through the save-details flow, and asserts the persisted bag
 * still says importable: true with the overrides intact.
 *
 * Also pins the mount contract: every JSX mount of ShareToGallery must wire
 * galleryImportable + galleryMemberOverrides — an unwired mount seeds
 * false / {} and re-creates the wipe (SettlementDetail shipped that way).
 * CANNOT-CATCH: a mount passing the props from an object that never carried
 * the fields, spread-prop mounts ({...props}), or mounts outside
 * src/components — covered only by the seeding test above and review.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { applyButton, choose } from '../helpers/shareChoice.js';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef, galleryRef } = vi.hoisted(() => ({
  storeRef: { current: {} },
  galleryRef: { updateCalls: [], publishCalls: [], unpublishCalls: [], stopCalls: [] },
}));

vi.mock('../../src/store/index.js', () => ({
  useStore: (selector) => selector(storeRef.current),
}));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async (id, metadata) => { galleryRef.publishCalls.push({ id, metadata }); return 'slug'; }),
  unpublishSettlement: vi.fn(async (id) => { galleryRef.unpublishCalls.push(id); }),
  stopSharingSettlement: vi.fn(async (id) => { galleryRef.stopCalls.push(id); }),
  updateGalleryMetadata: vi.fn(async (id, metadata) => {
    galleryRef.updateCalls.push({ id, metadata });
    return metadata;
  }),
}));

const OVERRIDES = { 'npc-1': { revealDm: true }, 'npc-2': { allowImport: false } };

describe('ShareToGallery — reload round-trip preserves the gallery opt-ins', () => {
  test('save-details after a simulated reload keeps importable + member overrides', async () => {
    // The "reload": hydrate a save entry through the REAL list mapping.
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      const chain = {
        select: () => chain,
        // L1e: the row read before a write of the overrides; no row seen here, nothing to keep
        eq: () => chain, limit: () => Promise.resolve({ data: [], error: null }),
        order: () => Promise.resolve({
          data: [{
            id: 'sb-1', name: 'Rivermouth', tier: 'town',
            data: { name: 'Rivermouth', tier: 'town', npcs: [] },
            config: { settType: 'town' },
            access_state: 'active',
            is_public: true, public_slug: 'rivermouth',
            gallery_importable: true,
            gallery_member_overrides: OVERRIDES,
            campaign_state: { phase: 'canon', eventLog: [], locks: {} },
            updated_at: new Date().toISOString(),
          }],
          error: null,
        }),
      };
      return { supabase: { from: () => chain }, isConfigured: true };
    });
    const { saves } = await import('../../src/lib/saves.js');
    const [entry] = await saves.list();
    const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');

    storeRef.current = {
      auth: { user: { id: 'u1' } },
      updateSavedSettlement: vi.fn(),
      savedSettlements: [entry],
      campaigns: [],
    };

    // Wired exactly as DossierActionBand wires the live save entry.
    render(
      <ShareToGallery
        saveId={entry.id}
        isPublic={entry.is_public}
        publicSlug={entry.public_slug}
        campaignState={entry.campaignState}
        settlement={entry.settlement}
        galleryDescription={entry.gallery_description}
        galleryImageUrl={entry.gallery_image_url}
        galleryImageAlt={entry.gallery_image_alt}
        galleryTags={entry.gallery_tags}
        galleryShareNarrated={entry.gallery_share_narrated}
        galleryShareDm={entry.gallery_share_dm}
        galleryImportable={entry.gallery_importable}
        galleryMemberOverrides={entry.gallery_member_overrides}
      />
    );

    // SHARE MODEL, S2 (b): a Public share draws its details at once ("Manage gallery" is gone); save the
    // details WITHOUT touching the opt-ins.
    fireEvent.click(screen.getByRole('button', { name: /^save$/i }));

    await waitFor(() => expect(galleryRef.updateCalls).toHaveLength(1));
    const { metadata } = galleryRef.updateCalls[0];
    expect(metadata.importable).toBe(true);
    expect(metadata.memberOverrides).toEqual(OVERRIDES);
  });
});

describe('ShareToGallery — reload preserves UNLISTED (party-link) state', () => {
  test('a reloaded unlisted save shows the rotate/stop bar, NOT the re-mint button', async () => {
    // The bug: saves.list() dropped visibility + unlisted_slug, so a reload
    // re-seeded ShareToGallery in the NON-unlisted UI whose "Unlisted link"
    // button calls share_settlement_unlisted — which ALWAYS mints a fresh slug
    // (migration 168), killing the party link already shared. This pins that the
    // reloaded entry carries the unlisted columns AND that the component seeds
    // the copy/rotate/stop bar instead of the re-mint affordance.
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => {
      const chain = {
        select: () => chain,
        // L1e: the row read before a write of the overrides; no row seen here, nothing to keep
        eq: () => chain, limit: () => Promise.resolve({ data: [], error: null }),
        order: () => Promise.resolve({
          data: [{
            id: 'sb-u', name: 'Hollowmere', tier: 'village',
            data: { name: 'Hollowmere', tier: 'village', npcs: [] },
            config: { settType: 'village' },
            access_state: 'active',
            is_public: false, public_slug: null,
            visibility: 'unlisted', unlisted_slug: 'party-abc',
            campaign_state: { phase: 'canon', eventLog: [], locks: {} },
            updated_at: new Date().toISOString(),
          }],
          error: null,
        }),
      };
      return { supabase: { from: () => chain }, isConfigured: true };
    });
    const { saves } = await import('../../src/lib/saves.js');
    const [entry] = await saves.list();
    // The ghost-column fix: the reload envelope carries the unlisted columns.
    expect(entry.visibility).toBe('unlisted');
    expect(entry.unlisted_slug).toBe('party-abc');

    const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
    storeRef.current = {
      auth: { user: { id: 'u1' } },
      updateSavedSettlement: vi.fn(),
      savedSettlements: [entry],
      campaigns: [],
    };

    // Wired exactly as DossierActionBand / SettlementDetail wire the live entry.
    render(
      <ShareToGallery
        saveId={entry.id}
        isPublic={entry.is_public}
        publicSlug={entry.public_slug}
        visibility={entry.visibility}
        unlistedSlug={entry.unlisted_slug}
        campaignState={entry.campaignState}
        settlement={entry.settlement}
        galleryImportable={entry.gallery_importable}
        galleryMemberOverrides={entry.gallery_member_overrides}
      />
    );

    // The active party-link bar is shown …
    expect(screen.getByRole('button', { name: /^make new link$/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Private link' }).checked).toBe(true);
    expect(screen.getByRole('radio', { name: 'Stop sharing' })).toBeTruthy(); // SHARE MODEL: stopping is a choice
    // … and the re-mint affordance (which would rotate the slug) is absent.
    expect(screen.queryByRole('button', { name: /^unlisted link$/i })).toBeNull();
  });
});

// ── Mount-wiring pin ─────────────────────────────────────────────────────────
describe('ShareToGallery — every mount wires the opt-in props', () => {
  function jsxFilesUnder(dir) {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && entry.name.endsWith('.jsx'))
      .map(entry => join(entry.parentPath ?? entry.path, entry.name));
  }

  test('all <ShareToGallery mounts pass galleryImportable + galleryMemberOverrides', () => {
    const componentsDir = resolve(process.cwd(), 'src/components');
    const mounts = jsxFilesUnder(componentsDir)
      .filter(file => !file.endsWith('ShareToGallery.jsx'))
      .filter(file => readFileSync(file, 'utf-8').includes('<ShareToGallery'));
    // The mount census as of this pin — a NEW mount extends this list AND wires
    // the props below (seeding them from a saves.list()-shaped entry).
    // RE-AIMED (FIX 1): the old share panel is mounted nowhere (EDIT PAGE 1, U2b, 0fbd21caef: Sharing moved to the
    // Community tab, the owner's design); no file of src/components imports it. A mount that comes back reds here and must
    // wire the props below. Was: at least 3 mounts.
    expect(mounts.length).toBe(0);
    for (const file of mounts) {
      const content = readFileSync(file, 'utf-8');
      for (const prop of ['galleryImportable=', 'galleryMemberOverrides=']) {
        expect(content.includes(prop), `${file} mounts ShareToGallery without wiring ${prop} — an unwired mount seeds false/{} and silently wipes the owner's opt-ins on save`).toBe(true);
      }
      // V-20 unlisted round-trip: an unwired mount re-seeds the NON-unlisted UI
      // after reload, whose "Unlisted link" button re-mints (rotates) the slug
      // and kills the party link already shared.
      for (const prop of ['visibility=', 'unlistedSlug=']) {
        expect(content.includes(prop), `${file} mounts ShareToGallery without wiring ${prop} — an unwired mount loses the unlisted party-link state on reload and offers a re-mint that rotates (kills) the shared link`).toBe(true);
      }
    }
  });
});

// ── W2-VEIL-B U4: EXPORT TO GALLERY / MANAGE GALLERY (X-21 (e), X-21d, X-24, X-24b) ──────────
describe('ShareToGallery — Export to gallery, then Manage gallery (W2-VEIL-B)', () => {
  const SETTLEMENT = {
    name: 'Rivermouth', tier: 'town', population: 2400, config: { culture: 'generic' },
    institutions: [
      { name: "Thieves' guild chapter", category: 'Criminal', priorityCategory: 'criminal', desc: 'Organised crime.', tags: ['criminal'] },
      { name: 'Parish church', category: 'Religious', priorityCategory: 'religion', desc: 'One for the parish.', tags: ['religious'] },
    ],
    npcs: [{ id: 'n1', name: 'Aldric', role: 'Reeve', personality: { flaw: 'vain' } }],
  };
  async function mount(props) {
    galleryRef.updateCalls.length = 0; galleryRef.publishCalls.length = 0; galleryRef.unpublishCalls.length = 0; galleryRef.stopCalls.length = 0;
    const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
    storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
    render(
      <ShareToGallery saveId="sb-1" campaignState={{ phase: 'canon' }} settlement={SETTLEMENT}
        visibility="public" unlistedSlug={null} galleryImportable={false} galleryMemberOverrides={null} {...props} />
    );
  }

  test('the first export writes the veil marker with no deltas (the one default set), snapshot by default, import off', async () => {
    await mount({ isPublic: false, publicSlug: null });
    expect(screen.queryByRole('button', { name: /share to gallery/i })).toBeNull();
    choose('Public'); // SHARE MODEL, S2 (b): the first Public share is the choice "Public" and its "Share"
    expect(screen.getByRole('button', { name: 'Snapshot' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(galleryRef.publishCalls).toHaveLength(1));
    const { metadata } = galleryRef.publishCalls[0];
    expect(metadata.importable).toBe(false);
    expect(metadata.memberOverrides.$veil).toMatchObject({ v: 1, deltas: [], mode: 'snapshot', at: expect.any(String) });
    // The frozen copy is the visitor's projection: the criminal house is still in it (the veil
    // hides it at view time, so un-hiding needs no refresh).
    expect(metadata.memberOverrides.$veil.snapshot.institutions.map(i => i.name)).toContain('Parish church');
    // Shared: Public is the way it is shared, and the apply button now reads Save.
    expect(await screen.findByRole('button', { name: /^save$/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Public' }).checked).toBe(true);
    expect(screen.queryByRole('button', { name: /^share$/i })).toBeNull();
  });

  test('a live export keeps no copy and is view only: import off even when it was ticked', async () => {
    await mount({ isPublic: false, publicSlug: null, galleryImportable: true });
    choose('Public');
    fireEvent.click(screen.getByRole('button', { name: 'Live' }));
    expect(screen.getByRole('checkbox', { name: /allow others to import/i }).disabled).toBe(true);
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(galleryRef.publishCalls).toHaveLength(1));
    const { metadata } = galleryRef.publishCalls[0];
    expect(metadata.importable).toBe(false);
    expect(metadata.memberOverrides.$veil.mode).toBe('live');
    expect(metadata.memberOverrides.$veil.snapshot).toBeUndefined();
  });

  test('a Public share lists what is hidden from readers; curate flips an eye in place and Done saves the delta', async () => {
    await mount({ isPublic: true, publicSlug: 'rivermouth', galleryMemberOverrides: { $veil: { v: 1, deltas: [], mode: 'live', at: '2026-10-31T10:00:00.000Z' } } });
    // SHARE MODEL, S2 (b): "Hidden from readers" is drawn at once under the way it is shared ("Manage gallery" is gone).
    const manage = document.body;
    expect(manage.textContent).toContain('The Plot Hooks tab (by default)');
    expect(manage.textContent).toContain("Thieves' guild chapter: hidden whole (by default)");
    const before = Number(/Hidden from readers \((\d+)\)/.exec(manage.textContent)[1]);
    fireEvent.click(screen.getByRole('button', { name: /^choose what’s hidden$/i }));
    const curate = screen.getByRole('region', { name: 'Choose what’s hidden' });
    expect(curate.textContent).toContain(`${before} items hidden`);
    const eye = screen.getByRole('button', { name: 'Show The Plot Hooks tab' });
    expect(eye.getAttribute('data-affordance-slot')).toBe('eye');
    fireEvent.click(eye);
    expect(curate.textContent).toContain(`${before - 1} items hidden`);
    expect(screen.getByRole('button', { name: 'Hide The Plot Hooks tab' }).getAttribute('aria-pressed')).toBe('false');
    // Preview as visitor drops the hidden rows (the criminal house's row is gone, the church stays).
    fireEvent.click(screen.getByRole('button', { name: /open the 2 boxes/i }));
    expect(curate.textContent).toContain("Thieves' guild chapter");
    fireEvent.click(screen.getByRole('button', { name: /preview as visitor/i }));
    // anchored: the same text was proved present two lines above, before the preview removed it
    expect(curate.textContent).not.toContain("Thieves' guild chapter");
    expect(curate.textContent).toContain('Parish church');
    fireEvent.click(screen.getByRole('button', { name: /^done$/i }));
    await waitFor(() => expect(galleryRef.updateCalls).toHaveLength(1));
    expect(galleryRef.updateCalls[0].metadata.memberOverrides.$veil).toMatchObject({
      deltas: [{ address: 'tab:plot_hooks', hidden: false }], mode: 'live',
    });
  });

  // SHARE MODEL, S2 (b), REPLACING X-24b's "Remove from gallery" (which unpublished, then cleared the veil, the
  // import switch and the mode): "Stop sharing" ends the share by stop_sharing_settlement and clears no other
  // choice (migration 222, G8 and G9), so a later share starts from the choices the DM made.
  test('Stop sharing ends the share by stop_sharing_settlement and clears neither the veil, the import switch nor the mode', async () => {
    await mount({ isPublic: true, publicSlug: 'rivermouth', galleryImportable: true,
      galleryMemberOverrides: { n1: { revealDm: false }, $veil: { v: 1, deltas: [{ address: 'tab:plot_hooks', hidden: false }], mode: 'live' } } });
    choose('Stop sharing');
    fireEvent.click(applyButton('Stop sharing'));
    await waitFor(() => expect(galleryRef.stopCalls).toEqual(['sb-1']));
    expect(galleryRef.unpublishCalls).toEqual([]);
    expect(galleryRef.updateCalls).toEqual([]);
    expect(await screen.findByRole('radio', { name: 'Public' })).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'Stop sharing' })).toBeNull();
    expect(screen.getByRole('radio', { name: 'Public' }).checked).toBe(false);
    choose('Public');
    expect(screen.getByRole('button', { name: 'Live' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('checkbox', { name: /allow others to import/i }).disabled).toBe(true);
  });
});
