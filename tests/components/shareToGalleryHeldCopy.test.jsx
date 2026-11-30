/**
 * @vitest-environment jsdom
 *
 * tests/components/shareToGalleryHeldCopy.test.jsx — LL-6 as amended, THROUGH THE SCREEN.
 *
 * A snapshot share frozen while "Reveal DM-private content" was on holds the whole DM view.
 * The product's own road off: Manage gallery, Save gallery details with the switch off. The
 * copy sent must be the HELD copy clamped to its own public projection (no secret, the frozen
 * time kept, never re-taken from the town of today); with the switch on it is sent as held.
 *
 * 6e (the cure's reader, 2026-11-30): THE SWITCH TICKED AND NOT SAVED, THEN "Refresh snapshot now".
 * The refresh writes only the share's overrides, never the switch, so the row keeps its SAVED
 * switch; the copy it freezes is never built wider than that saved switch allows. A first export
 * saves the switch in the same write, so it freezes by the switch it saves (as master).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { galleryPayloadFor, writeShareVeil, readShareMode } from '../../src/domain/display/galleryVeil.js';
import { publishSettlement } from '../../src/lib/gallery.js';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef, galleryRef } = vi.hoisted(() => ({
  storeRef: { current: {} },
  galleryRef: { updateCalls: [] },
}));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeRef.current) }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async () => 'slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (id, metadata) => { galleryRef.updateCalls.push({ id, metadata }); return metadata; }),
}));

const FROZEN_AT = '2026-01-01T00:00:00.000Z';
const town = () => ({
  name: 'Rivermouth', tier: 'town',
  npcs: [{ id: 'n1', name: 'Ana', role: 'Smith', secret: { what: 'She forged the seal.' }, goal: { short: 'Leave' } }],
});
/** The town of TODAY differs from the frozen one: a copy re-taken from it would show "Today". */
const today = () => ({ ...town(), name: 'Rivermouth Today' });

async function saveDetails({ shareDm, overrides }) {
  galleryRef.updateCalls.length = 0;
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  render(
    <ShareToGallery
      saveId="sb-1" isPublic publicSlug="rivermouth" campaignState={{ phase: 'canon', eventLog: [], locks: {} }}
      settlement={today()} galleryTags={['town']} galleryShareDm={shareDm} galleryImportable={false}
      galleryMemberOverrides={overrides}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /^manage gallery$/i }));
  fireEvent.click(screen.getByRole('button', { name: /save gallery details/i }));
  await waitFor(() => expect(galleryRef.updateCalls).toHaveLength(1));
  return galleryRef.updateCalls[0].metadata.memberOverrides;
}

describe('ShareToGallery — the held frozen copy follows the switch (LL-6)', () => {
  test('switch off: the DM-wide held copy is sent clamped, frozen moment and time kept', async () => {
    const held = writeShareVeil({}, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), { shareDm: true }) });
    expect(JSON.stringify(held)).toMatch(/forged the seal/);
    const sent = await saveDetails({ shareDm: false, overrides: held });
    const { snapshot, at, mode } = readShareMode(sent);
    // anchored: the held copy is shown above to carry the secret (`toMatch(/forged the seal/)`)
    expect(JSON.stringify(snapshot)).not.toMatch(/forged the seal|"goal"/);
    expect(snapshot).toEqual(galleryPayloadFor(town(), {}));
    expect(snapshot.name).toBe('Rivermouth');
    expect([at, mode]).toEqual([FROZEN_AT, 'snapshot']);
  });

  test('switch on: the held copy is sent as held (as master writes it)', async () => {
    const held = writeShareVeil({}, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), { shareDm: true }) });
    const sent = await saveDetails({ shareDm: true, overrides: held });
    expect(sent).toEqual(held);
  });

  test('switch off, a public held copy: sent unchanged', async () => {
    const held = writeShareVeil({}, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), {}) });
    const sent = await saveDetails({ shareDm: false, overrides: held });
    expect(sent).toEqual(held);
  });
});

/** The share mounted with its SAVED switch; the DM ticks "Reveal DM-private content" or not, saves nothing, refreshes. */
async function refreshAfterTick({ savedShareDm, tick }) {
  galleryRef.updateCalls.length = 0;
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  const held = writeShareVeil({}, [], { mode: 'snapshot', at: FROZEN_AT, snapshot: galleryPayloadFor(town(), { shareDm: savedShareDm }) });
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  render(
    <ShareToGallery
      saveId="sb-1" isPublic publicSlug="rivermouth" campaignState={{ phase: 'canon', eventLog: [], locks: {} }}
      settlement={today()} galleryTags={['town']} galleryShareDm={savedShareDm} galleryImportable={false}
      galleryMemberOverrides={held}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /^manage gallery$/i }));
  const box = screen.getByRole('checkbox', { name: /reveal dm-private content/i });
  if (tick !== undefined && box.checked !== tick) fireEvent.click(box);
  fireEvent.click(screen.getByRole('button', { name: /refresh snapshot now/i }));
  await waitFor(() => expect(galleryRef.updateCalls).toHaveLength(1));
  return galleryRef.updateCalls[0].metadata;
}

describe('ShareToGallery — 6e: a refresh freezes by the SAVED switch, not an unsaved tick', () => {
  test('saved off, ticked on and not saved, refreshed: the copy is the public freeze of today\'s town', async () => {
    const sent = await refreshAfterTick({ savedShareDm: false, tick: true });
    expect(Object.keys(sent).sort()).toEqual(['importable', 'memberOverrides']); // the refresh does not save the switch
    const { snapshot, mode } = readShareMode(sent.memberOverrides);
    expect(JSON.stringify(galleryPayloadFor(today(), { shareDm: true }))).toMatch(/forged the seal/);
    // anchored: the line above shows the DM-wide freeze of the same town carrying the secret
    expect(JSON.stringify(snapshot)).not.toMatch(/forged the seal|"goal"/);
    expect(snapshot).toEqual(galleryPayloadFor(today(), {}));
    expect(mode).toBe('snapshot');
  });

  test('saved on, refreshed: the DM-wide freeze of today\'s town (as master); saved on and unticked: still the saved switch', async () => {
    const on = readShareMode((await refreshAfterTick({ savedShareDm: true })).memberOverrides).snapshot;
    expect(on).toEqual(galleryPayloadFor(today(), { shareDm: true }));
    cleanup();
    const unticked = readShareMode((await refreshAfterTick({ savedShareDm: true, tick: false })).memberOverrides).snapshot;
    expect(unticked).toEqual(galleryPayloadFor(today(), { shareDm: true }));
  });

  test('saved off, nothing ticked: the public freeze (unchanged from master)', async () => {
    const sent = await refreshAfterTick({ savedShareDm: false });
    expect(readShareMode(sent.memberOverrides).snapshot).toEqual(galleryPayloadFor(today(), {}));
  });

  test('the first export saves the switch in the same write, so it freezes by the switch it saves (as master)', async () => {
    storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
    const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
    render(
      <ShareToGallery
        saveId="sb-1" isPublic={false} campaignState={{ phase: 'canon', eventLog: [], locks: {} }}
        settlement={today()} galleryTags={['town']} galleryShareDm={false} galleryImportable={false}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: /reveal dm-private content/i }));
    fireEvent.click(screen.getByRole('button', { name: /export to gallery/i }));
    await waitFor(() => expect(publishSettlement).toHaveBeenCalledTimes(1));
    const [, sentMeta] = publishSettlement.mock.calls[0];
    expect(sentMeta.shareDm).toBe(true);
    expect(readShareMode(sentMeta.memberOverrides).snapshot).toEqual(galleryPayloadFor(today(), { shareDm: true }));
  });
});
