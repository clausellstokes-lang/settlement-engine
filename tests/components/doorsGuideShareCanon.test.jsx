/** @vitest-environment jsdom */
/**
 * doorsGuideShareCanon.test.jsx — the share dialog names the act its gate reads (the census
 * row 20, the chair's ruling on DOORS 7's report).
 *
 * The dialog's gate (ShareToGallery.jsx :: isCampaignCanonized) reads the save's own
 * lifecycle state, the state the store writes for a town (settlementSliceHelpers.js ::
 * pickleCampaignState): a draft until the town is marked canon (settlementSlice.js ::
 * canonize, the "Mark Canon" act, copy key `canon.markCanon`).
 *
 * Guaranteed: for a draft town the private-state line says "Mark Canon before sharing the
 * dossier publicly." and the export control is disabled; once the town is marked canon the
 * control is enabled and the line is the public-dossier line; the publish handler, reached
 * with the town a draft, prints "Mark Canon before sharing this dossier publicly." The line
 * carries no mark, with every door closed and with every door opened by the registry's
 * module double (tests/helpers/openDoors.js).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null, dropDisabled: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
// The export control is disabled while the town is a draft, so a click never reaches the
// handler; the error arm reaches it through a double of the Button primitive that drops
// `disabled` on that one control.
vi.mock('../../src/components/primitives/Button.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  const Real = actual.default;
  const EXPORT_TITLE = 'Make this dossier readable to anyone with the link';
  function ButtonDouble(props) {
    const drop = H.dropDisabled && props.title === EXPORT_TITLE;
    return <Real {...props} disabled={drop ? false : props.disabled} />;
  }
  return { ...actual, default: ButtonDouble };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const storeState = vi.hoisted(() => ({ auth: { user: { id: 'u1' } }, savedSettlements: [], campaigns: [] }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));
const publish = vi.hoisted(() => vi.fn(async () => 'pub-slug'));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: publish,
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (_id, m) => m),
  shareSettlementUnlisted: vi.fn(async () => 'u'.repeat(42)),
  rotateSettlementUnlistedSlug: vi.fn(async () => 'r'.repeat(42)),
  revokeSettlementUnlisted: vi.fn(async () => {}),
}));

import ShareToGallery from '../../src/components/ShareToGallery.jsx';
import { pickleCampaignState } from '../../src/store/settlementSliceHelpers.js';
import { DOOR } from '../../src/lib/underDevelopment.js';

const SETTLEMENT = { name: 'Saltmoor', tier: 'town', npcs: [] };
// The save's lifecycle state as the store writes it: before and after "Mark Canon".
const DRAFT = pickleCampaignState({ phase: 'draft' });
const CANON = pickleCampaignState({ phase: 'canon', canonizedAt: '2026-12-06T00:00:00.000Z' });
const LINE = 'Mark Canon before sharing the dossier publicly.';
const ERROR = 'Mark Canon before sharing this dossier publicly.';
const REST = ' An unlisted link is for your players. It stays the same for as long as this settlement exists, and it always shows your latest changes. Rotate it to get a new link. A settlement can be listed in the gallery and have an unlisted link at the same time.';
const PUBLIC_LINE = "Public dossiers appear in the gallery. Your name and email stay private. Your settlement's event chronicle (event titles and summaries) is publicly visible on the gallery page.";
const note = (c, head) => [...c.querySelectorAll('span')].find((s) => s.textContent.startsWith(head));
const exportButton = () => screen.getByRole('button', { name: /export to gallery/i });
const dialog = (campaignState) => (
  <ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={campaignState} isPublic={false} />
);

beforeEach(() => { H.open = null; H.dropDisabled = false; publish.mockClear(); });
afterEach(cleanup);

describe('the share dialog names Mark Canon, the act its gate reads (doors closed)', () => {
  test('a draft town: the line says Mark Canon, no mark, the export control disabled', () => {
    expect(DRAFT.phase).toBe('draft');
    const { container } = render(dialog(DRAFT));
    expect(note(container, LINE).textContent).toBe(`${LINE}${REST}`);
    expectAbsentWithAnchor(container.textContent, 'World Clock', LINE, 'the draft dialog');
    expect(container.querySelector('[data-under-development-mark]')).toBeNull();
    expect(exportButton().disabled).toBe(true);
  });

  test('the town marked canon: the export control is enabled and the line is the public one', () => {
    const { container, rerender } = render(dialog(DRAFT));
    expect(exportButton().disabled).toBe(true);
    rerender(dialog(CANON));
    expect(exportButton().disabled).toBe(false);
    expect(note(container, PUBLIC_LINE).textContent).toBe(`${PUBLIC_LINE}${REST}`);
    expectAbsentWithAnchor(container.textContent, LINE, PUBLIC_LINE, 'the canon dialog');
  });

  test('the handler reached with the town a draft prints the Mark Canon error and publishes nothing', () => {
    H.dropDisabled = true;
    const { container } = render(dialog(DRAFT));
    fireEvent.click(exportButton());
    expectAbsentWithAnchor(container.textContent, 'World Clock', ERROR, 'the error');
    expect(publish).not.toHaveBeenCalled();
  });
});

describe('the share dialog, every door opened by the double', () => {
  test('the line and the gate read the same; no mark', () => {
    H.open = Object.values(DOOR);
    const { container } = render(dialog(DRAFT));
    expect(note(container, LINE).textContent).toBe(`${LINE}${REST}`);
    expect(container.querySelector('[data-under-development-mark]')).toBeNull();
    expect(exportButton().disabled).toBe(true);
  });
});
