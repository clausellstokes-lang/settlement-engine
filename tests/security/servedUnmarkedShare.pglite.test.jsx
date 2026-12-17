/** @vitest-environment jsdom */
/**
 * tests/security/servedUnmarkedShare.pglite.test.jsx : A SHARE THAT CARRIES NO VEIL MARK IS SHOWN, ON EVERY ROAD, AS A
 * SHARE MARKED WITH THE DEFAULT SET (SERVER-VEIL 18, unit 2; the chair's E-69 point 2 (d)).
 *
 * The cure is at the page's own door (`src/lib/gallery.js`): no migration, nothing stored, no writer changed. What the
 * served copy itself carries of the default set is the product as built and outside this lane's guarantee.
 * The arm serves each town through the LOCAL PGlite chain as anon and reads it through the production door
 * (fetchPublicDossier, fetchPartyLinkDossier): an unmarked share's page equals the page of the same row marked with the
 * default set (the export's own writer, `writeShareVeil` with no deltas), on each road; the control shows that the default
 * set changes the page of each town.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, opensAny } from './servedRecordPglite.js';
import { defaultVeilFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
let served;
let TOWNS;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
  await loadGenerationLawPayloads();
  TOWNS = ['town', 'city', 'village'].map((settType, i) => clone(generateSettlementPipeline(birthConfig({ settType }), null, { seed: `veil-18-u${i}`, customContent: {} })));
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The page of a row on each road, its overrides as given (null: none written). */
async function pages(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  if (overrides) await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  if (opensAny(overrides)) await served.press(slug); // 225 (Y-4 point 4): an opening reaches readers at the press; a hide acts at once
  const page = (p) => JSON.stringify({ settlement: p.settlement, chronicle: p.chronicle, galleryMode: p.galleryMode, shareDm: p.shareDm });
  return { gallery: page(await fetchPublicDossier(slug)), link: page(await fetchPartyLinkDossier(`${slug}-link`)) };
}

describe('(u) an unmarked share is shown as a share marked with the default set', () => {
  it('on the gallery road and the party link\'s road, each unmarked page equals the default-marked page; the default set moves each page', async () => {
    for (const [i, rec] of TOWNS.entries()) {
      const members = { [rec.npcs?.[0]?.id || 'npc_x']: { allowImport: true } };
      const marked = await pages(rec, writeShareVeil({}, []));
      // the control: the same row marked with every default revealed; the default set moves each road's page
      const open = await pages(rec, writeShareVeil({}, defaultVeilFor(rec).map((d) => ({ address: d.address, hidden: false }))));
      expect(marked.gallery, `town ${i}: the default set moves the gallery page`).not.toBe(open.gallery);
      expect(marked.link, `town ${i}: the default set moves the link's page`).not.toBe(open.link);
      const bare = await pages(rec, null);
      for (const [label, unmarked, want] of [
        ['no overrides', bare, marked],
        ['a member entry and no mark', await pages(rec, members), await pages(rec, writeShareVeil(members, []))],
      ]) {
        expect(unmarked.gallery, `town ${i}, ${label}: the gallery road`).toBe(want.gallery);
        expect(unmarked.link, `town ${i}, ${label}: the party link's road`).toBe(want.link);
      }
    }
  }, 900_000);
});
