/** @vitest-environment jsdom */
/**
 * READER LEDGER-LEAK 2, probe frozen-tile (the render half of `b6-frozen-tile.mjs`).
 *
 * COPIED INTO A SCRATCH COPY of a tree as `tests/reader/frozenTile.test.jsx` and run there:
 *   READER_IN=<b6 out.json> READER_OUT=<out.json> npx vitest run tests/reader/frozenTile.test.jsx
 *
 * The database is mocked at `supabase.rpc` to answer EXACTLY what the real functions answered anon in
 * `b6-frozen-tile.mjs` after the live town moved (a share frozen BEFORE the move). The real
 * `fetchPublicGallery` and the real `GalleryCard` give the tile; the real `fetchPublicDossier` gives the
 * page's record. Recorded: what the tile PRINTS, and which name the page is handed beside the frozen town.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanup, render } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ store: {}, rpc: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { rpc: (name, args) => Promise.resolve(mocks.rpc ? mocks.rpc(name, args) : { data: null, error: null }) },
}));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, key) => String(key) }) }));

import { fetchPublicGallery, fetchPublicDossier } from '../../src/lib/gallery.js';
import GalleryCard from '../../src/components/gallery/GalleryCard.jsx';

afterEach(() => cleanup());
test('a share frozen before the live town moved: the tile and the page record', async () => {
  const b6 = JSON.parse(readFileSync(process.env.READER_IN, 'utf8'));
  const after = b6.steps[1]._raw; const before = b6.steps[0]._raw;
  const out = {};
  for (const [label, raw] of [['frozen, the live town not yet moved', before], ['THE LIVE TOWN MOVED AFTER THE FREEZE', after]]) {
    mocks.rpc = (name) => name === 'list_gallery_dossiers' ? { data: [raw.tileRow], error: null }
      : name === 'get_gallery_dossier' ? { data: [raw.dossierRow], error: null } : { data: null, error: null };
    const feed = await fetchPublicGallery({});
    const item = feed.items[0];
    const { container } = render(<GalleryCard item={item} onOpen={() => {}} onVote={() => {}} />);
    const tileText = container.textContent.replace(/\s+/g, ' ').trim();
    cleanup();
    const dossier = await fetchPublicDossier(raw.dossierRow.public_slug);
    out[label] = {
      tilePrints: tileText.slice(0, 420),
      thePageIsHanded: { name: dossier?.name, galleryMode: dossier?.galleryMode, snapshotAt: dossier?.snapshotAt },
      theFrozenTownItRenders: { name: dossier?.settlement?.name, population: dossier?.settlement?.population, government: dossier?.settlement?.powerStructure?.government },
    };
  }
  if (process.env.READER_OUT) writeFileSync(process.env.READER_OUT, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  expect(Object.keys(out).length).toBe(2);
});
