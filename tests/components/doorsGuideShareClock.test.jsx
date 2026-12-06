/** @vitest-environment jsdom */
/**
 * doorsGuideShareClock.test.jsx — the share dialog's World Clock sentence while the Realm is
 * closed (src/lib/underDevelopment.js, the owner's order of 2026-12-06; the census row 20).
 *
 * Guaranteed, door closed: for a town whose campaign is not canon, the mark stands after
 * "Start the World Clock before sharing the dossier publicly." inside the same note, and the
 * note's other words and the export button's gate are as before. Door opened by the
 * registry's module double (tests/helpers/openDoors.js): the note reads as before, no mark.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const storeState = vi.hoisted(() => ({ auth: { user: { id: 'u1' } }, savedSettlements: [], campaigns: [] }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async () => 'pub-slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (_id, m) => m),
  shareSettlementUnlisted: vi.fn(async () => 'u'.repeat(42)),
  rotateSettlementUnlistedSlug: vi.fn(async () => 'r'.repeat(42)),
  revokeSettlementUnlisted: vi.fn(async () => {}),
}));

import ShareToGallery from '../../src/components/ShareToGallery.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { t } from '../../src/copy/index.js';

const SETTLEMENT = { name: 'Saltmoor', tier: 'town', npcs: [] };
const DRAFT = { phase: 'draft', eventLog: [], locks: {} };
const CLOCK = `${t('canon.startWorldClock')} before sharing the dossier publicly.`;
const REST = ' An unlisted link is for your players. It stays the same for as long as this settlement exists, and it always shows your latest changes. Rotate it to get a new link. A town can be listed in the gallery and have an unlisted link at the same time.';
const note = (c) => [...c.querySelectorAll('span')].find((s) => s.textContent.startsWith(CLOCK));

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the share dialog, the Realm closed', () => {
  test('the mark ends the World Clock sentence; the note and the gate are otherwise unchanged', () => {
    const { container } = render(<ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={DRAFT} isPublic={false} />);
    const n = note(container);
    expect(n.textContent).toBe(`${CLOCK}Under development${REST}`);
    const m = n.querySelector('[data-under-development-mark]');
    expect(m.previousSibling.textContent).toBe(CLOCK);
    expect(screen.getByRole('button', { name: /export to gallery/i }).disabled).toBe(true);
  });
});

describe('the share dialog, the Realm opened by the double', () => {
  test('the note reads as before and carries no mark', () => {
    H.open = [DOOR.REALM];
    const { container } = render(<ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={DRAFT} isPublic={false} />);
    expect(note(container).textContent).toBe(`${CLOCK}${REST}`);
    expect(container.querySelector('[data-under-development-mark]')).toBeNull();
  });
});
