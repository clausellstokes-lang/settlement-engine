/**
 * @vitest-environment jsdom
 *
 * tests/lib/partyLinkModeAbsent.test.jsx — LIVE (2026-12-05), the chair's ruling on `$veil.mode`: migration 215
 * no longer serves the gallery share's mode and time (`$veil.mode`, `$veil.at`) on the party link. The link's
 * client projects and renders the same page with them absent as with them present, for snapshot-mode and
 * live-mode shares, veiled or not, on generated towns.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const answer = vi.hoisted(() => ({ row: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn((name) => Promise.resolve({ data: name === 'get_unlisted_dossier' ? answer.row : [], error: null })),
  },
  isConfigured: true,
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => <button type="button">Report</button> }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  default: ({ dossier }) => <pre data-testid="dossier-body">{JSON.stringify(dossier)}</pre>,
}));

import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';

afterEach(() => cleanup());

const SLUG = 'u'.repeat(42);
const TOWNS = ['village', 'town', 'city'].map((settType, i) => JSON.parse(JSON.stringify(
  generateSettlementPipeline({ settType }, null, { seed: `mode-absent-${i}`, customContent: {} }))));
const firstNpc = (t) => (t.npcs || [])[0]?.id || 'none';

/** The overrides as 214 serves them on the link (the frozen copy already stripped), and as 215 does. */
function shapes(town, mode, deltas) {
  const at214 = writeShareVeil({}, deltas, { mode, at: '2026-12-01T10:00:00.000Z', snapshot: { name: 'FROZEN' } });
  delete at214.$veil.snapshot;
  const at215 = JSON.parse(JSON.stringify(at214));
  delete at215.$veil.at;
  delete at215.$veil.mode;
  return [at214, at215];
}
const row = (town, overrides) => ({
  id: 'set-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: 'The Owner',
  is_owner: false, gallery_share_dm: false, live: true, gallery_member_overrides: overrides, dossier: town,
});
async function read(r) { answer.row = r; return fetchPartyLinkDossier(SLUG); }

describe("the party link's page with `$veil.mode` and `$veil.at` absent", () => {
  for (const [i, town] of TOWNS.entries()) {
    for (const mode of ['snapshot', 'live']) {
      for (const veiled of [false, true]) {
        it(`town ${i}, a ${mode}-mode share${veiled ? ' with a hidden card' : ''}: the same projection and the same rendered page`, async () => {
          const deltas = veiled ? [{ address: `card:npc:${firstNpc(town)}`, hidden: true }] : [];
          const [at214, at215] = shapes(town, mode, deltas);
          expect(at214.$veil.mode).toBe(mode); // anchored: the 214 shape carries the mode the 215 shape lacks
          const before = await read(row(town, at214));
          const after = await read(row(town, at215));
          expect(after).toEqual(before);
          expect(after.galleryMode).toBe('live');
          const a = render(<PartyLinkView dossier={before} auth={{ user: null }} />);
          const htmlBefore = (await a.findByTestId('dossier-body')) && a.container.innerHTML;
          cleanup();
          const b = render(<PartyLinkView dossier={after} auth={{ user: null }} />);
          const htmlAfter = (await b.findByTestId('dossier-body')) && b.container.innerHTML;
          expect(htmlAfter).toBe(htmlBefore);
        });
      }
    }
  }
});
