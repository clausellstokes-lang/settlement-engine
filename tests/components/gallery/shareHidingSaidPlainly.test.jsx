/**
 * @vitest-environment jsdom
 *
 * tests/components/gallery/shareHidingSaidPlainly.test.jsx — SAID PLAINLY ON THE SHARE SCREEN (VEIL-CURE 2, unit 2; the
 * share veil's bar, the fourteenth chair's record; the wording adopted by the sixteenth chair). Every screen where a share's
 * eyes are set says what hiding does, once, in the words of the one copy entry (`gallery.hidingIsNotProtection`), as plain
 * text: the dossier's "Curate for visitors" (reached through ShareToGallery's Manage gallery) and the map share editor's
 * details (both kinds, before and after publishing).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { t } from '../../../src/copy/index.js';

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

// RE-AIMED by the chair's order (NEW WORDS 4, row 198): what hiding does, kind by kind
const SENTENCE = 'A person, institution, power, past event or tension you hide keeps its name on the page. Someone who inspects the data may still find the rest.';
const timesPrinted = () => document.body.textContent.replace(/\s+/g, ' ').split(SENTENCE).length - 1;

const town = {
  name: 'Rivermouth', tier: 'town',
  npcs: [{ id: 'npc.a', name: 'Ada Reeve', role: 'the miller', secret: 'Owes the toll-keeper.' }],
  institutions: [{ name: 'Mill', category: 'Economy', desc: 'Grinds the valley grain.' }],
};

describe('the one copy entry', () => {
  test('holds the adopted sentence, word for word', () => {
    expect(t('gallery.hidingIsNotProtection')).toBe(SENTENCE);
  });
});

describe('the dossier\'s share screen: Curate for visitors', () => {
  test('prints the sentence exactly once, as plain text', async () => {
    storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
    const { default: ShareToGallery } = await import('../../../src/components/ShareToGallery.jsx');
    const { writeShareVeil } = await import('../../../src/domain/display/galleryVeil.js');
    render(<ShareToGallery saveId="sb-1" isPublic publicSlug="rivermouth" campaignState={{ phase: 'canon', eventLog: [], locks: {} }}
      settlement={town} galleryTags={['town']} galleryMemberOverrides={writeShareVeil({}, [])} />);
    // SHARE MODEL, S2 (b): a Public share draws "Hidden from readers" at once ("Manage gallery" is gone).
    fireEvent.click(screen.getByRole('button', { name: /^choose what’s hidden$/i }));
    const region = screen.getByRole('region', { name: 'Choose what’s hidden' });
    expect(timesPrinted()).toBe(1);
    const holder = [...region.querySelectorAll('p, span, div')].find((el) => el.textContent === SENTENCE);
    expect(holder, 'the sentence is its own plain text, inside the curate screen').toBeTruthy();
    expect(holder.querySelector('svg')).toBeNull();
  });
});

describe('the map share editor', () => {
  const CAMPAIGN_ID = '11111111-2222-4333-8444-555555555555';
  async function editor(props) {
    storeRef.current = { auth: { tier: 'premium', role: 'user', user: { id: 'user-1' } }, updateSavedCampaign: vi.fn() };
    const { default: MapShareEditor } = await import('../../../src/components/gallery/MapShareEditor.jsx');
    render(<MapShareEditor campaign={{ id: CAMPAIGN_ID, name: 'Coastal Realm', ...props }}
      members={[{ name: 'Rivermouth', tier: 'town', settlement: town }]} bridge={null} ownerId="user-1" />);
  }
  const radio = (text) => screen.getAllByRole('radio').find((r) => r.textContent.trim() === text);

  test('before publishing, both kinds: exactly once', async () => {
    await editor({ isPublic: false, shareKind: 'map_with_campaign' });
    expect(radio('Map and campaign').getAttribute('aria-checked')).toBe('true');
    expect(timesPrinted()).toBe(1);
    fireEvent.click(radio('Map only'));
    expect(radio('Map only').getAttribute('aria-checked')).toBe('true');
    expect(timesPrinted()).toBe(1);
  });

  test('after publishing, in the gallery details: exactly once', async () => {
    await editor({ isPublic: true, publicSlug: 'coastal', shareKind: 'map_with_campaign' });
    expect(timesPrinted()).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: /^gallery details$/i }));
    expect(timesPrinted()).toBe(1);
  });
});
