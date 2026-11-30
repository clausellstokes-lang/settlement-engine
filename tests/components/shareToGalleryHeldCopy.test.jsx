/**
 * @vitest-environment jsdom
 *
 * tests/components/shareToGalleryHeldCopy.test.jsx — LL-6 as amended, THROUGH THE SCREEN.
 *
 * A snapshot share frozen while "Reveal DM-private content" was on holds the whole DM view.
 * The product's own road off: Manage gallery, Save gallery details with the switch off. The
 * copy sent must be the HELD copy clamped to its own public projection (no secret, the frozen
 * time kept, never re-taken from the town of today); with the switch on it is sent as held.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { galleryPayloadFor, writeShareVeil, readShareMode } from '../../src/domain/display/galleryVeil.js';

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
