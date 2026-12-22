/** @vitest-environment jsdom */
/**
 * tests/security/servedPageDoorParity.pglite.test.jsx : THE HOSTED SIDE SERVES NO MORE THAN THE READERS' PAGE KEEPS
 * (migration 226).
 *
 * WHAT IS GUARANTEED, on the Gallery, the players' link and a shared map's member alike:
 *   P1  a power's row is served with no figure but what the readers' page prints.
 *   P2  a person is served a standing in the powers only where the readers' page shows that person one, whatever eye
 *       the maker closes.
 *   P3  the stamped prose of a grouping a share holds back to start with is not served, and an income row is served
 *       with no figure but what the readers' page prints.
 *   P4  THE END STATE: by leaf, the served record holds nothing the readers' page drops from it, at rest and under the
 *       eyes that take a house from a person.
 *
 * The towns are made by the generator itself and stamped as a save stamps them; each is written to the LOCAL PGlite
 * chain, read as anon on each road, and set beside the client twin (the page's own door over the served row).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, atRestOfRoad } from './servedRecordPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { CARD_KINDS, VEILED_PUBLIC_PROSE, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { foldSeat } from '../../src/domain/openSettlement.js';

const PGLITE_BOOT_TIMEOUT_MS = 720_000; // the boot and the towns' making; a deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** One town a tier, born with the criminal priority raised, stamped as a save stamps it. */
const townOf = (tier) => {
  const rec = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal: 80 }), null, { seed: `pdp-${tier}`, customContent: {} });
  return JSON.parse(JSON.stringify(withPublicProse(rec, composePublicProse(rec))));
};

/** Every leaf of a record, counted by its path with each list position read as one. */
function leafCounts(v, path = '', out = new Map()) {
  if (v === null || typeof v !== 'object') { out.set(path, (out.get(path) || 0) + 1); return out; }
  if (Array.isArray(v)) { for (const x of v) leafCounts(x, `${path}[]`, out); return out; }
  for (const [k, x] of Object.entries(v)) leafCounts(x, `${path}.${k}`, out);
  return out;
}
/**
 * The paths at which the served record holds more leaves than the page's record keeps.
 * RE-AIMED (254, the second chair's named change of 2026-12-22): the page folds an old place's council beside the power that holds the seat, so what that fold
 * takes off the record, or moves to the seat, is no drop of the page's; every other served leaf is asked as before (was: no fold between the two).
 */
function servedMore(servedRec, pageRec) {
  const page = leafCounts(pageRec);
  const folded = leafCounts(foldSeat(servedRec, { audience: 'reader' }));
  return [...leafCounts(servedRec)].filter(([p, n]) => Math.min(n, folded.get(p) || 0) > (page.get(p) || 0)).map(([p]) => p).sort();
}
const rows = (v) => (Array.isArray(v) ? v.filter((r) => r && typeof r === 'object') : []);
const nameOf = (f) => f.faction || f.name;

/** @type {{ tier: string, owner: any, rest: any[], eyes: Record<string, any[]> }[]} each town's stored record and its reads: [road, served record, page record] */
const READS = [];
let served;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const { db } = await chainDb();
  served = await servedRoads(db);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
  for (const tier of TIERS) {
    const owner = townOf(tier);
    const r = await served.roads(owner, []);
    const slug = r.gallery.public_slug;
    const rest = [
      ['gallery', r.gallery.data, atRestOfRoad('gallery', r.gallery).settlement],
      ['link', r.link.dossier, atRestOfRoad('link', r.link).settlement],
      ['member', r.member.settlement, atRestOfRoad('member', r.member).settlement],
    ];
    /** @type {Record<string, any[]>} */
    const eyes = {};
    const closings = {
      'the ties of people': [{ address: 'class:npc:ties', hidden: true }],
      'every house': rows(owner.institutions).map((h) => ({ address: `card:institution:${CARD_KINDS.institution.idOf(h)}`, hidden: true })),
    };
    for (const [eye, deltas] of Object.entries(closings)) {
      await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(writeShareVeil({}, deltas))]);
      const g = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
      const l = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
      const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
      const m = (map?.members || []).find((x) => x.public_slug === slug);
      eyes[eye] = [
        ['gallery', g.data, (await fetchPublicDossier(slug)).settlement],
        ['link', l.dossier, (await fetchPartyLinkDossier(`${slug}-link`)).settlement],
        ['member', m.settlement, atRestOfRoad('member', m).settlement],
      ];
    }
    READS.push({ tier, owner, rest, eyes });
  }
}, PGLITE_BOOT_TIMEOUT_MS);

describe('226: the hosted side serves no more than the readers\' page keeps', () => {
  it('P1: a power\'s row is served with no figure but what the readers\' page prints', () => {
    let seen = 0;
    for (const { tier, rest } of READS) for (const [road, rec, page] of rest) {
      const printed = new Map(rows(page?.powerStructure?.factions).map((f) => [nameOf(f), f]));
      for (const f of rows(rec?.powerStructure?.factions)) {
        const p = printed.get(nameOf(f));
        if (!p) continue;
        seen += 1;
        expect(Object.keys(f).filter((k) => !(k in p)), `${tier} ${road}: ${nameOf(f)}`).toEqual([]);
      }
      expect(seen, `${tier} ${road}: the read holds a power the page prints`).toBeGreaterThan(0);
      seen = 0;
    }
    for (const { tier, owner } of READS) expect(rows(owner.powerStructure?.factions).some((f) => 'rawPower' in f), `${tier}: the stored town holds the born figure`).toBe(true);
  });

  it('P2: a person is served a standing in the powers only where the readers\' page shows one, whatever eye is closed', () => {
    let seen = 0;
    for (const { tier, rest, eyes } of READS) for (const [eye, reads] of [['at rest', rest], ...Object.entries(eyes)]) for (const [road, rec, page] of reads) {
      const shown = new Set(rows(page?.npcs).filter((n) => n.memberships != null).map((n) => galleryMemberKey(n)));
      const standing = rows(rec?.npcs).filter((n) => n.memberships != null);
      if (eye === 'at rest') seen += standing.length;
      expect(standing.filter((n) => !shown.has(galleryMemberKey(n))).map((n) => n.name), `${tier} ${road}, ${eye}`).toEqual([]);
    }
    expect(seen, 'at rest the towns\' people stand in powers').toBeGreaterThan(0);
  });

  it('P3: no stamped prose of a grouping held back to start with is served, grouping by grouping', () => {
    for (const [grouping, sites] of Object.entries(VEILED_PUBLIC_PROSE)) for (const [site, keys] of Object.entries(sites)) {
      // the stored towns carry this grouping's stamped prose, so its absence below is the cut's work
      const carriers = READS.filter(({ owner }) => { const b = owner.publicProse?.blocks?.[site]; return b && (keys === null || keys.some((k) => k in b)); });
      expect(carriers.length, `${grouping}: a stored town carries ${site}`).toBeGreaterThan(0);
      for (const { tier, rest } of carriers) for (const [road, rec] of rest) {
        const blocks = rec?.publicProse?.blocks;
        expect(blocks && typeof blocks === 'object', `${tier} ${road}: stamped prose is served`).toBe(true);
        if (keys === null) expect(site in blocks, `${tier} ${road}: ${site}`).toBe(false);
        else expect(Object.keys(blocks[site] || {}).filter((k) => keys.includes(k)), `${tier} ${road}: ${site}`).toEqual([]);
      }
    }
  });

  it('P3: an income row carries no figure but what the page prints', () => {
    for (const { tier, owner, rest } of READS) {
      expect(rows(owner.economicState?.incomeSources).some((r) => 'weight' in r), `${tier}: the stored town holds the born figure`).toBe(true);
      for (const [road, rec, page] of rest) {
        const keysPrinted = new Set(rows(page?.economicState?.incomeSources).flatMap((r) => Object.keys(r)));
        const sent = rows(rec?.economicState?.incomeSources);
        expect(sent.length, `${tier} ${road}: income rows are served`).toBeGreaterThan(0);
        for (const r of sent) expect(Object.keys(r).filter((k) => !keysPrinted.has(k)), `${tier} ${road}: an income row`).toEqual([]);
      }
    }
  });

  it('P4: by leaf, the served record holds nothing the readers\' page drops from it, at rest and under each closed eye', () => {
    for (const { tier, rest, eyes } of READS) for (const [eye, reads] of [['at rest', rest], ...Object.entries(eyes)]) for (const [road, rec, page] of reads) {
      expect(servedMore(rec, page), `${tier} ${road}, ${eye}`).toEqual([]);
    }
  });
});
