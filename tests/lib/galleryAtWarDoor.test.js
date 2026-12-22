/**
 * Row 1045 of the second pass: the collection of settlements at war comes back with the Realm, by the Realm's own door and by
 * nothing else. The closed state is pinned in tests/lib/galleryHubs.test.js and tests/build/sitemap.test.js.
 */
import { describe, expect, test, vi } from 'vitest';

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));

import { GALLERY_HUBS, resolveHub } from '../../src/lib/galleryHubs.js';
import { galleryHubUrls } from '../../scripts/generate-sitemap.mjs';

describe('the collection at war, with the Realm open', () => {
  test('it stands, its address names it, and it is in the list for search engines', () => {
    expect(GALLERY_HUBS).toHaveLength(14);
    expect(resolveHub({ facet: 'at-war' })).toMatchObject({ title: 'Settlements at war', query: { filters: { atWar: true } } });
    expect(galleryHubUrls().filter((u) => u.loc.endsWith('/gallery/at-war'))).toHaveLength(1);
  });
});
