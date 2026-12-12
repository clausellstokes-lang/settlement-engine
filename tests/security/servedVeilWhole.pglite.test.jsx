/** @vitest-environment jsdom */
/**
 * tests/security/servedVeilWhole.pglite.test.jsx : THE LANE'S OWN GUARANTEE, WHOLE, ON EVERY ROAD (migration 217;
 * SERVER-VEIL 19).
 *
 * WHAT IS GUARANTEED, by label:
 *   R1   a key is an address: no served key spells a hidden name; a key the page draws stands; a key whose person the page
 *        draws under another key takes that key; a key of a person no road serves leaves the served copy, as a delta
 *        does. The maker's row is what was written; a town that hides no power is served as written.
 *   R2   FROZEN, with FORMER (i): a share's frozen copy taken while the power was public is served as a copy taken after
 *        the hide would be: no form of any hidden name of the stored town, its earlier names included, on any road.
 *   R3   NARRATED, with FORMER (i): a narrated copy taken while the power was public is served so on every road, the
 *        import (a premium signed-in reader) included.
 *
 * The arms run the real writers (the export's own veil writer) through the LOCAL PGlite chain as anon, on the gallery
 * road and the party link's road, and through the production door (fetchPublicDossier, fetchPartyLinkDossier). THE
 * TWIN: the chain against the client module on every case.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { unseenVeilAddresses } from '../../src/domain/display/unseenCaptureIds.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const snake = (s) => String(s).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
const POWER = 'Thornwood Compact';

/** A made town; its powers, the people the cases need. */
const TOWN = (hidden) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: POWER, category: 'criminal', power: 20, desc: `${POWER} keeps its counsel.`, goals: ['reach'], ...(hidden ? { hidden: true } : {}) },
  ] },
  conflicts: [],
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [
    { id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' },
    { name: 'Tob Lark', role: 'Miller', personality: 'slow', goal: 'grind the flour' },
    { name: `${POWER} Runner`, role: 'courier', personality: 'quick', goal: 'carry letters' },
    { name: 'Hob Tanner', role: 'fence', personality: 'sly', goal: 'stay unseen', covert: true },
  ],
  history: { historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.' }] },
});
/** The maker's entries for every person of the town, marked and unmarked. */
const ENTRIES = (marked) => {
  const entries = Object.fromEntries(TOWN(false).npcs.map((n) => [galleryMemberKey(n), { revealDm: false }]));
  return marked ? writeShareVeil(entries, []) : entries;
};
const FORMS = [POWER.toLowerCase(), snake(POWER), slugifyEntity(POWER), stablePart(POWER)];
const spells = (k) => FORMS.some((f) => k.toLowerCase().includes(f));
const keysOf = (o) => Object.keys(o || {}).filter((k) => k !== '$veil');
const drawnKeys = (rec) => new Set((rec?.npcs || []).map((n) => galleryMemberKey(n)));

const READER = '00000000-0000-0000-0000-0000000219b1';
let served;
let chain;
beforeAll(async () => {
  const { db } = await chainDb();
  chain = db;
  served = await servedRoads(db);
  await served.q('insert into auth.users(id) values ($1) on conflict do nothing', [READER]);
  await served.q('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
  await served.q("update public.profiles set tier = 'premium' where id = $1", [READER]);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug])))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);

/** The town written with the maker's overrides, read on both roads as anon, and the maker's row. */
async function serve(rec, overrides, { narrated } = {}) {
  const r = await served.roads(rec, [], narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d);
  const row = (await served.q('select gallery_member_overrides as o from public.settlements where public_slug = $1', [slug]))[0].o;
  const pages = [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
  await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
  let imported;
  try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
  return { slug, gallery, link, row, pages, imported, member: r.member };
}

describe('R1: a key is an address, by the one rule', () => {
  it('no served key spells a hidden name; every served key names a person the page draws; a key drawn under another takes it; the maker\'s row as written', async () => {
    let taken = 0;
    for (const marked of [true, false]) {
      const ov = ENTRIES(marked);
      const s = await serve(TOWN(true), ov);
      expect(s.row, 'the maker\'s overrides').toEqual(ov);
      for (const [road, o, rec] of [['gallery', s.gallery.gallery_member_overrides, s.gallery.data], ['link', s.link.gallery_member_overrides, s.link.dossier]]) {
        const label = `${marked ? 'marked' : 'unmarked'} ${road}`;
        expect(keysOf(o).filter(spells), `${label}: no key spells a hidden name`).toEqual([]);
        const drawn = drawnKeys(rec);
        expect(keysOf(o).filter((k) => !drawn.has(k)), `${label}: every key names a person the page draws`).toEqual([]);
        // each person the page draws under a key the maker did not write carries the entry the maker wrote for it
        for (const k of [...drawn].filter((d) => !(d in ov))) {
          expect(o[k], `${label}: ${k} takes its entry`).toEqual({ revealDm: false });
          taken += 1;
        }
      }
      for (const page of s.pages) expect(JSON.stringify(page).toLowerCase().includes(FORMS[0]), 'the door').toBe(false);
    }
    expect(taken, 'the case set holds a key taken').toBeGreaterThan(0);
  }, 600_000);

  it('the control: a town that hides no power serves its keys as the maker wrote them, on both roads', async () => {
    for (const marked of [true, false]) {
      const ov = ENTRIES(marked);
      const s = await serve(TOWN(false), ov);
      expect(s.gallery.gallery_member_overrides, 'gallery').toEqual(ov);
      expect(keysOf(s.link.gallery_member_overrides).sort(), 'link').toEqual(keysOf(ov).sort());
    }
  }, 600_000);

  it('the twin: the client module answers as the chain, marked and unmarked, a town that hides a power and one that hides none', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const hidden of [true, false]) {
      const rec = TOWN(hidden);
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
      for (const ov of [ENTRIES(true), ENTRIES(false), { ...ENTRIES(false), 'npc.an_unseen_interest_runner': { revealDm: true } }]) {
        expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(rec), JSON.stringify(pub)]), `${hidden}`)
          .toEqual(unseenVeilAddresses(clone(ov), rec, pub));
      }
    }
  }, 600_000);
});

/** The library's rename, each step in turn (the maker's own writer). */
const libraryRenames = (rec, steps) => {
  let save = { id: 'lib-19', name: rec.name, settlement: clone(rec) };
  for (const [from, to] of steps) save = withFactionRenamed(save, true, rec.name, from, to);
  return clone(save.settlement);
};
const AT = '2026-01-01T00:00:00.000Z';
const frozen = (copyOf) => writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(copyOf, { shareDm: false }) });
const formsOf = (names) => [...new Set(names.flatMap((n) => [n.toLowerCase(), snake(n), slugifyEntity(n), stablePart(n)]))].filter((f) => f.length >= 4);
const leaves = (v, out = []) => {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => leaves(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); leaves(x, out); }
  return out;
};
const hitsOf = (v, forms) => leaves(v).filter((x) => forms.some((f) => x.toLowerCase().includes(f)));
const OTHER = 'Grey Lantern Society';
/** A town whose recorded history names its power (a rename leaves recorded history as it is). */
const STORY = (p) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: p, category: 'criminal', power: 20, desc: `${p} keeps its counsel.`, goals: ['reach'] },
  ] },
  conflicts: [], institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
  history: { historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: `${p} rose after the granary burned.` }] },
});
const hideOf = (rec, name) => { for (const f of rec.powerStructure.factions) if ((f.faction || f.name) === name) f.hidden = true; return rec; };
const roadsOf = (s) => [s.gallery, s.link, s.member, s.pages, s.imported];

describe('R2 FROZEN: a share\'s frozen copy is served as a copy taken after the hide would be, earlier names included', () => {
  it('no road and no page carries a form of any hidden name of the stored town; the controls carry none', async () => {
    // the maker's own writers, in turn; the copy is frozen between them
    const renamed = libraryRenames(STORY(POWER), [[POWER, OTHER]]);
    const copy = frozen(renamed);
    const edited = clone(renamed); edited.history.historicalEvents[0].description = 'It rose after the granary burned.';
    const back = hideOf(libraryRenames(edited, [[OTHER, POWER]]), POWER);
    expect(back.powerStructure.factions[1].formerNames, 'the stored town carries an earlier name').toEqual([OTHER]);
    const forms = formsOf([POWER, OTHER]);
    expect(hitsOf(copy, forms).length, 'the copy as frozen names the power').toBeGreaterThan(0);
    const s = await serve(back, copy);
    expect(hitsOf(roadsOf(s), forms), 'the frozen copy served').toEqual([]);
    for (const [label, ov] of [['frozen after the hide', frozen(back)], ['no copy', writeShareVeil({}, [])]]) {
      const c = await serve(back, ov);
      expect(hitsOf(roadsOf(c), forms), label).toEqual([]);
    }
  }, 600_000);
});

describe('R3 NARRATED: a narrated copy taken while the power was public is served as the town is, on every road', () => {
  it('the import as a premium signed-in reader carries no form of any hidden name, earlier names included; the controls carry none', async () => {
    const forms = formsOf([POWER, OTHER]);
    const cases = [
      ['hidden', hideOf(STORY(POWER), POWER), STORY(POWER)],
      ['renamed, then hidden', hideOf(libraryRenames(STORY(POWER), [[POWER, OTHER]]), OTHER), STORY(POWER)],
    ];
    for (const [label, rec, narrated] of cases) {
      const s = await serve(rec, writeShareVeil({}, []), { narrated: clone(narrated) });
      expect(s.imported, `${label}: the import serves the row`).toBeTruthy();
      expect(hitsOf(roadsOf(s), forms), label).toEqual([]);
      const after = await serve(rec, writeShareVeil({}, []), { narrated: clone(rec) });
      expect(hitsOf(roadsOf(after), forms), `${label}: the copy taken after the hide`).toEqual([]);
      const none = await serve(rec, writeShareVeil({}, []));
      expect(hitsOf(roadsOf(none), forms), `${label}: no narrated copy`).toEqual([]);
    }
  }, 600_000);
});
