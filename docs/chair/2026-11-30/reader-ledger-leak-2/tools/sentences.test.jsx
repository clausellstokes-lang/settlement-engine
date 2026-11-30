/** @vitest-environment jsdom */
import { test, expect, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { render, screen, cleanup } from '@testing-library/react';
const { storeRef } = vi.hoisted(() => ({ storeRef: { current: {} } }));
vi.mock('../../src/store/index.js', () => { function useStore(selector) { return selector(storeRef.current); } useStore.getState = () => storeRef.current; useStore.subscribe = () => () => {}; return { useStore }; });
vi.mock('../../src/lib/gallery.js', () => ({ publishSettlement: vi.fn(), unpublishSettlement: vi.fn(), updateGalleryMetadata: vi.fn(), shareSettlementUnlisted: vi.fn(), rotateSettlementUnlistedSlug: vi.fn(), revokeSettlementUnlisted: vi.fn(), shareMap: vi.fn(), unshareMap: vi.fn(), updateMapGalleryMetadata: vi.fn(), fetchCampaignGalleryFields: vi.fn(async () => null) }));
vi.mock('../../src/lib/mapThumb.js', () => ({ captureMapThumb: vi.fn(async () => null), captureCampaignThumb: vi.fn(async () => null) }));
const town = { name: 'Rivermouth', tier: 'town', npcs: [] };
const italics = () => [...document.querySelectorAll('span')].filter(s => /italic/.test(s.getAttribute('style') || '')).map(s => s.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
test('the sentences as they print', async () => {
  const OUT = {};
  storeRef.current = { auth: { user: { id: 'u1' } }, updateSavedSettlement: vi.fn(), savedSettlements: [], campaigns: [] };
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  render(<ShareToGallery saveId="sb-1" campaignState={{ phase: 'canon', eventLog: [], locks: {} }} settlement={town} galleryTags={['town']} isPublic={false} visibility="unlisted" unlistedSlug="party-slug" />);
  OUT.partyLinkBar = { buttons: screen.getAllByRole('button').map(b => b.textContent.trim()), italic: italics() };
  // (LL-17) the import box's own words, as the same dialog prints them (a share not live: the box is offered)
  const importBox = document.getElementById('share-to-gallery-importable');
  OUT.importSentence = importBox ? { disabled: importBox.disabled, text: (importBox.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim() } : 'the import box is not on this mount';
  cleanup();
  storeRef.current = { auth: { tier: 'premium', role: 'user', user: { id: 'user-1' } }, updateSavedCampaign: vi.fn() };
  const { default: MapShareEditor } = await import('../../src/components/gallery/MapShareEditor.jsx');
  render(<MapShareEditor campaign={{ id: '11111111-2222-4333-8444-555555555555', name: 'Coastal Realm', isPublic: false, shareKind: 'map_with_campaign' }} members={[{ name: 'Rivermouth', tier: 'town', settlement: town }]} bridge={null} ownerId="user-1" />);
  const group = screen.getByRole('radiogroup', { name: /what to share/i });
  OUT.campaignOption = { radios: [...group.querySelectorAll('[role="radio"]')].map(r => `${r.textContent.trim()} (${r.getAttribute('aria-checked')})`), text: [...group.querySelectorAll('span')].map(s => s.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.length > 30) };
  writeFileSync(process.env.READER_OUT, JSON.stringify(OUT, null, 1));
  expect(OUT.partyLinkBar.italic.length).toBeGreaterThan(0);
});
