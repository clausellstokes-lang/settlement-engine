/**
 * @vitest-environment jsdom
 *
 * tests/components/gallery/shareHiddenHousesNotice.test.jsx — 6h, THE SHARE SCREENS SAY SO (the
 * thirteenth chair, on the cure's reader's judgment). After 6h the party link and a shared
 * campaign map's member pages print the DEFAULT veil at rest, and no setting opens a house hidden
 * by default there. The DM is told where he makes each share: one sentence at the unlisted link
 * bar (ShareToGallery's unlisted state), two in the map share editor when "Map and campaign" is
 * chosen (the second: every member town's public page opens, published or not). None shows in any
 * other state.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const { storeRef } = vi.hoisted(() => ({ storeRef: { current: {} } }));
vi.mock('../../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeRef.current); }
  useStore.getState = () => storeRef.current;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async () => 'slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (id, metadata) => metadata),
  shareSettlementUnlisted: vi.fn(async () => 'party-slug'),
  rotateSettlementUnlistedSlug: vi.fn(async () => 'party-slug-2'),
  revokeSettlementUnlisted: vi.fn(async () => {}),
  shareMap: vi.fn(async () => 'map-slug'),
  unshareMap: vi.fn(async () => {}),
  updateMapGalleryMetadata: vi.fn(async () => {}),
  fetchCampaignGalleryFields: vi.fn(async () => null),
}));
vi.mock('../../../src/lib/mapThumb.js', () => ({
  captureMapThumb: vi.fn(async () => null),
  captureCampaignThumb: vi.fn(async () => null),
}));

const PARTY = 'Players who open this link do not see what the settlement hides by default, such as criminal institutions.';
const CAMPAIGN = 'Visitors who open a settlement on the shared map do not see the houses it hides by default, such as criminal houses.';
const UNPUBLISHED = 'Anyone who opens the shared map can open the public page of every settlement on it, including ones you have not published.';
const has = (sentence) => document.body.textContent.replace(/\s+/g, ' ').includes(sentence);

const town = { name: 'Rivermouth', tier: 'town', npcs: [] };
async function share(props) {
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  const { default: ShareToGallery } = await import('../../../src/components/ShareToGallery.jsx');
  render(<ShareToGallery saveId="sb-1" campaignState={{ phase: 'canon', eventLog: [], locks: {} }} settlement={town} galleryTags={['town']} {...props} />);
}

describe('the party link bar', () => {
  test('the unlisted state says the houses hidden by default are not shown', async () => {
    await share({ isPublic: false, visibility: 'unlisted', unlistedSlug: 'party-slug' });
    expect(screen.getByRole('button', { name: /^copy link$/i })).toBeTruthy();
    expect(has(PARTY)).toBe(true);
  });

  test('the public state and the unshared state do not', async () => {
    await share({ isPublic: true, publicSlug: 'rivermouth' });
    expect(screen.getByRole('radio', { name: 'Public' }).checked).toBe(true); // SHARE MODEL: the chosen way is the state
    expect(has(PARTY)).toBe(false);
    cleanup();
    await share({ isPublic: false });
    expect(document.body.textContent.length).toBeGreaterThan(0);
    expect(has(PARTY)).toBe(false);
  });
});

describe('the campaign share editor', () => {
  const CAMPAIGN_ID = '11111111-2222-4333-8444-555555555555';
  async function editor(shareKind) {
    storeRef.current = { auth: { tier: 'premium', role: 'user', user: { id: 'user-1' } }, updateSavedCampaign: vi.fn() };
    const { default: MapShareEditor } = await import('../../../src/components/gallery/MapShareEditor.jsx');
    render(<MapShareEditor campaign={{ id: CAMPAIGN_ID, name: 'Coastal Realm', isPublic: false, shareKind }}
      members={[{ name: 'Rivermouth', tier: 'town', settlement: town }]} bridge={null} ownerId="user-1" />);
  }

  // the radios are named by their Field's label; each is found by its own text
  const radio = (text) => screen.getAllByRole('radio').find(r => r.textContent.trim() === text);

  test('"Map and campaign" says it; "Map only" does not', async () => {
    await editor('map_with_campaign');
    expect(radio('Map and campaign').getAttribute('aria-checked')).toBe('true');
    expect(has(CAMPAIGN)).toBe(true);
    expect(has(UNPUBLISHED)).toBe(true);
    fireEvent.click(radio('Map only'));
    expect(radio('Map only').getAttribute('aria-checked')).toBe('true');
    expect(has(CAMPAIGN)).toBe(false);
    expect(has(UNPUBLISHED)).toBe(false);
  });
});
