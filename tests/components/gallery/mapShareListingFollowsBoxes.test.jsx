/**
 * @vitest-environment jsdom
 *
 * WHAT A SHARED CAMPAIGN'S LISTING TELLS FOLLOWS THE MAKER'S BOXES (NEW WORDS 3, the second pass's row 160): the share form's own press,
 * and what it hands the gallery. "At war" is told only while "War and network" is ticked, by the listing's mark and by the tag the form
 * fills in alike; the world's age only while "World clock" is. A tag the maker types is the maker's own and stands.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const shareMap = vi.fn().mockResolvedValue('slug-1');
const updateMapGalleryMetadata = vi.fn().mockResolvedValue(undefined);
const fetchCampaignGalleryFields = vi.fn().mockResolvedValue(null);
vi.mock('../../../src/lib/gallery.js', () => ({
  shareMap: (...a) => shareMap(...a),
  unshareMap: vi.fn(),
  updateMapGalleryMetadata: (...a) => updateMapGalleryMetadata(...a),
  fetchCampaignGalleryFields: (...a) => fetchCampaignGalleryFields(...a),
}));
vi.mock('../../../src/lib/mapThumb.js', () => ({ captureMapThumb: vi.fn().mockResolvedValue(null), captureCampaignThumb: vi.fn().mockResolvedValue(null) }));
const storeState = { auth: { tier: 'premium', role: 'user', user: { id: 'user-1' } }, updateSavedCampaign: vi.fn() };
vi.mock('../../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeState);
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
const { default: MapShareEditor } = await import('../../../src/components/gallery/MapShareEditor.jsx');

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const worldState = { tick: 29 };
const regionalGraph = { channels: [{ id: 'w', type: 'war_front', status: 'confirmed', visibility: 'public', from: 'a', to: 'b' }] };
const members = [{ id: 'a', name: 'Ashford', tier: 'town', settlement: { name: 'Ashford' } }, { id: 'b', name: 'Bram', tier: 'town', settlement: { name: 'Bram' } }];
const mount = (over = {}) => render(<MapShareEditor ownerId="user-1" worldState={worldState} regionalGraph={regionalGraph} members={members}
  campaign={{ id: '11111111-2222-4333-8444-555555555555', name: 'Realm', isPublic: false, shareKind: 'map_with_campaign', worldState, regionalGraph, ...over }} />);
const box = (name) => fireEvent.click(screen.getByRole('checkbox', { name }));
const tagsField = () => /** @type {HTMLInputElement} */ (screen.getByRole('textbox', { name: 'Gallery tags' }));
const share = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Share' }));
  await waitFor(() => expect(shareMap).toHaveBeenCalledTimes(1));
  return shareMap.mock.calls[0][1];
};

describe('a listing tells of a war and of the world\'s age only what is ticked', () => {
  test('the marks: each box alone takes its own, and every box ticked tells both', async () => {
    const told = [];
    for (const unticked of [null, 'Share War and network', 'Share World clock']) {
      mount();
      if (unticked) box(unticked);
      const { facets } = await share();
      told.push([facets.atWar, facets.worldAge]);
      cleanup(); shareMap.mockClear();
    }
    expect(told).toEqual([[true, 'this-year'], [false, 'this-year'], [true, null]]);
  });

  test('the tag the form fills in goes with the box and comes back with it, and the field shows what is sent', async () => {
    mount();
    expect(tagsField().value).toBe('at war');
    box('Share War and network');
    expect(tagsField().value).toBe('');
    box('Share War and network');
    expect(tagsField().value).toBe('at war');
    box('Share War and network');
    expect((await share()).tags).toEqual([]);
  });

  test('a field the maker has written in loses the filled-in tag alone; a tag typed after the box is unticked stands', async () => {
    mount();
    fireEvent.change(tagsField(), { target: { value: 'at war, my own' } });
    box('Share War and network');
    expect(tagsField().value).toBe('my own');
    fireEvent.change(tagsField(), { target: { value: 'my own, at war' } });
    expect((await share()).tags).toEqual(['my own', 'at war']);
  });

  test('a map shared alone tells of no war', async () => {
    mount();
    fireEvent.click(screen.getAllByRole('radio').find((r) => r.textContent.trim() === 'Map only'));
    const sent = await share();
    expect([sent.kind, sent.facets, sent.tags]).toEqual(['map', undefined, []]);
  });

  test('a campaign already shared keeps its stored tag while its settlements are not read yet', async () => {
    mount({ isPublic: true, publicSlug: 'slug-1', galleryTags: ['at war', 'coastal'] });
    fireEvent.click(screen.getByRole('button', { name: /Gallery details/i }));
    expect(tagsField().value).toBe('at war, coastal');
    cleanup();
    render(<MapShareEditor ownerId="user-1" members={[]} campaign={{ id: '11111111-2222-4333-8444-555555555555', name: 'Realm', isPublic: true, publicSlug: 'slug-1', shareKind: 'map_with_campaign', galleryTags: ['at war', 'coastal'] }} />);
    fireEvent.click(screen.getByRole('button', { name: /Gallery details/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save details' }));
    await waitFor(() => expect(updateMapGalleryMetadata).toHaveBeenCalledTimes(1));
    expect(updateMapGalleryMetadata.mock.calls[0][1].tags).toEqual(['at war', 'coastal']);
  });
});
