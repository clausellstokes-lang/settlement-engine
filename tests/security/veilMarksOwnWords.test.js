/**
 * QUILLS 1: A CLOSED EYE CLOSES ON EVERY ROAD, a served copy that holds the maker's own words included: what the veil hid by mark is
 * still hidden by mark on the record a readers' page draws.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

const H = vi.hoisted(() => ({ rpc: /** @type {Record<string, unknown>} */ ({}) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: async (name) => ({ data: Object.hasOwn(H.rpc, name) ? H.rpc[name] : null, error: null }) },
}));

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, veilGroupingsOf, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { atRestDossier, fetchPublicDossier } from '../../src/lib/gallery.js';

const SEED = 'veil-guard-3';
let town;
let line;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', priorityCriminal: 80 }), null, { seed: SEED, customContent: {} });
  const shown = new Set((projectShareVeil(toPublicSafe(town), writeShareVeil({}, [])).institutions || []).map((h) => h.name));
  const hidden = town.institutions.find((h) => !shown.has(h.name));
  line = `The ${hidden?.name} was damaged.`;
  expect(hidden, 'NON-VACUITY: the veil hides a house').toBeTruthy();
  town.history.founding.reason = '\uE000<b>Mine alone</b>'; // the served copy's one mark before a maker's words
}, 600000);

const row = () => ({ id: SEED, public_slug: SEED, name: town.name, tier: town.tier, data: town,
  chronicle: [{ id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: line }, { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: 'The fair was held.' }] });

describe('a served copy that holds the maker\'s words', () => {
  const ROADS = {
    'the page at rest': async () => atRestDossier(row()),
    'a gallery share': async () => {
      H.rpc = { get_gallery_dossier: [{ ...row(), gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, []) }] };
      return fetchPublicDossier(SEED);
    },
  };
  for (const [road, build] of Object.entries(ROADS)) {
    it(`${road}: the words are opened, and every mark of the veil stands`, async () => {
      const page = await build();
      expect(page.ownWords.map((w) => w.part), 'NON-VACUITY: the maker\'s words were opened').toContain('part:history.founding');
      const marks = veilGroupingsOf(projectShareVeil(toPublicSafe(town), writeShareVeil({}, [])));
      expect(marks.length).toBeGreaterThan(0);
      expect(veilGroupingsOf(page.settlement)).toEqual(marks);
      const told = JSON.stringify(page.chronicle);
      // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): a gallery share serves no chronicle; the page at rest, a shared map's member's, does
      if (road === 'a gallery share') { expect(page.chronicle).toEqual([]); return; }
      expect(told).toContain('The fair was held.');
      expect(told).not.toContain(line); // anchored: the same chronicle text is found to hold the fair's line on the line above
    });
  }
});
