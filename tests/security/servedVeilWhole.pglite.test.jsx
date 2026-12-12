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
 *   R13  a name the town hides is hidden in a revealed person's fields as in every other text of the served copy, on every
 *        road, a share's frozen copy included; Reveal DM's exclusion reaches a whole share alone, and serves what it
 *        served; every share that reveals no person is read as before (SERVER-VEIL 20).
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
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';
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

/** A town that hides a power, one person of it revealed by the maker, whose own fields name the power. */
const REVEALED = (hidden, p = POWER) => {
  const t = hideOf(STORY(p), hidden ? p : '\u0000');
  t.npcs = [
    { id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: `keep the ${p} close`, secret: `Mara answers to the ${p}.` },
    { name: 'Tob Lark', role: 'Miller', personality: 'slow', goal: 'grind the flour', secret: `Tob owes the ${p} a debt.` },
  ];
  return t;
};
const REVEAL = (snapshot) => writeShareVeil({ npc_1: { revealDm: true } }, [], snapshot ? { mode: 'snapshot', at: AT, snapshot } : undefined);

describe('R13: a name the town hides is hidden in a revealed person\'s fields as in every other text of the served copy, on every road', () => {
  it('the gallery read, the import and both pages carry no form of the hidden name; the link and the map\'s member reveal nothing; the control carries none', async () => {
    const forms = formsOf([POWER]);
    const s = await serve(REVEALED(true), REVEAL());
    const npc = (rec) => (rec?.npcs || []).find((n) => n.name === 'Mara Quell');
    expect(npc(s.gallery.data)?.secret, 'the gallery read reveals the person').toBeTruthy();
    expect(npc(s.imported?.data)?.secret, 'the import reveals the person').toBeTruthy();
    const roads = [['the gallery read', s.gallery], ['the import', s.imported], ['the gallery page', s.pages[0]], ['the link page', s.pages[1]], ['the link', s.link], ['the member', s.member]];
    expect(roads.filter(([, v]) => hitsOf(v, forms).length).map(([label]) => label), 'the roads that carry a form').toEqual([]);
    for (const [label, rec] of [['link', s.link.dossier], ['member', s.member?.settlement]]) {
      expect(JSON.stringify(rec || {}).includes('answers to'), `${label}: reveals nothing`).toBe(false);
    }
    const none = await serve(REVEALED(true), writeShareVeil({}, []));
    expect(hitsOf(roadsOf(none), forms), 'the control: no person revealed').toEqual([]);
  }, 600_000);

  it('a share\'s frozen copy taken while the power was public: its revealed person is served masked on the gallery read and its page; the copy taken after the hide carries none', async () => {
    const forms = formsOf([POWER]);
    const mo = { npc_1: { revealDm: true } };
    for (const [label, copyOf] of [['taken while public', REVEALED(false)], ['taken after the hide', REVEALED(true)]]) {
      const snap = galleryPayloadFor(copyOf, { shareDm: false, memberOverrides: mo });
      const s = await serve(REVEALED(true), REVEAL(snap));
      expect(s.gallery.gallery_member_overrides?.$veil?.snapshot?.npcs?.[0]?.secret, `${label}: the copy reveals the person`).toBeTruthy();
      const roads = [['the overrides', s.gallery.gallery_member_overrides], ['the gallery page', s.pages[0]], ['the link', s.link], ['the link page', s.pages[1]]];
      expect(roads.filter(([, v]) => hitsOf(v, forms).length).map(([l]) => l), label).toEqual([]);
    }
  }, 600_000);

  it('(a) the whole of what the per-member reveal reads is masked; a copy that hides nothing is the DM projection as before', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const forms = formsOf([POWER]);
    const rec = REVEALED(true);
    rec.thesis = `${POWER} holds the salt road.`; rec.institutions[0].description = `Weighed by the ${POWER}.`;
    const masked = await sql('select public._gallery_dm_full_unseen($1::jsonb) as r', [JSON.stringify(rec)]);
    const notId = (v, path = [], out = []) => {
      if (typeof v === 'string') { if (path[path.length - 1] !== 'id') out.push(v); } else if (Array.isArray(v)) v.forEach((x, i) => notId(x, [...path, String(i)], out));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) notId(x, [...path, k], out);
      return out;
    };
    expect(notId(masked).filter((x) => forms.some((f) => x.toLowerCase().includes(f))), 'every string of the source').toEqual([]);
    expect(Object.keys(masked).sort(), 'the same leaves as the DM projection').toEqual(Object.keys(await sql('select public._gallery_dm_full_json($1::jsonb) as r', [JSON.stringify(rec)])).sort());
    for (const plain of [REVEALED(false), STORY(POWER)]) {
      expect(await sql('select public._gallery_dm_full_unseen($1::jsonb) as r', [JSON.stringify(plain)]), 'hides nothing')
        .toEqual(await sql('select public._gallery_dm_full_json($1::jsonb) as r', [JSON.stringify(plain)]));
    }
  }, 600_000);

  it('(b) the helper is closed to every client role, runs with its caller\'s rights and is immutable; the two readers keep their signature, grant and rights', async () => {
    const one = async (text, args) => (await served.q(text, args))[0];
    const h = await one("select p.prosecdef, p.provolatile, pg_get_function_identity_arguments(p.oid) as args from pg_proc p where p.proname = '_gallery_dm_full_unseen'");
    expect(h, 'the helper').toEqual({ prosecdef: false, provolatile: 'i', args: 'j jsonb' });
    for (const role of ['public', 'anon', 'authenticated']) {
      const r = role === 'public' ? 'anon' : role;
      expect((await one(`select has_function_privilege('${r}', 'public._gallery_dm_full_unseen(jsonb)', 'execute') as x`)).x, role).toBe(false);
    }
    for (const [fn, grantee] of [['get_gallery_dossier', 'anon'], ['import_gallery_dossier', 'authenticated']]) {
      const r = await one(`select p.prosecdef, pg_get_function_identity_arguments(p.oid) as args, has_function_privilege('${grantee}', p.oid, 'execute') as x from pg_proc p where p.proname = '${fn}'`);
      expect(r, fn).toEqual({ prosecdef: true, args: 'dossier_slug text', x: true });
    }
  }, 600_000);

  it('(c), (e): a Reveal DM share, and every share that reveals no person, is read as the per-member reveal reads it from the DM projection itself', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const rec = REVEALED(true);
    const asBuilt = (dm, ov, forImport) => sql(`select public._gallery_apply_member_overrides(
        case when $3 then public._gallery_dm_full_json($1::jsonb) else public._gallery_sanitize_public_json($1::jsonb) end,
        public._gallery_dm_full_json($1::jsonb), $2::jsonb, $3, true, $4) as r`, [JSON.stringify(rec), JSON.stringify(ov), dm, forImport]);
    // (c) the whole-share switch, a person revealed beside it and the control (no person revealed)
    for (const ov of [REVEAL(), writeShareVeil({}, [])]) {
      const s = await serve(rec, ov);
      await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [s.slug]);
      const g = await served.anon(async () => (await served.q('select data from public.get_gallery_dossier($1)', [s.slug]))[0].data);
      expect(g, 'Reveal DM: the gallery read').toEqual(await asBuilt(true, ov, false));
      await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
      let imp;
      try { imp = (await served.q('select data from public.import_gallery_dossier($1)', [s.slug]))[0].data; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
      expect(imp, 'Reveal DM: the import').toEqual(await asBuilt(true, ov, true));
    }
    // (e) no person revealed: an entry that reveals nobody, and none
    for (const ov of [writeShareVeil({ npc_1: { revealDm: false } }, []), writeShareVeil({}, []), {}]) {
      const s = await serve(rec, ov);
      expect(s.gallery.data, 'no person revealed: the gallery read').toEqual(await asBuilt(false, ov, false));
      expect(s.imported.data, 'no person revealed: the import').toEqual(await asBuilt(false, ov, true));
    }
  }, 600_000);

  it('the twin: the client\'s projection masks a revealed person as the chain does, and reads every other share as before', async () => {
    const forms = formsOf([POWER]);
    const rec = REVEALED(true);
    const mo = { npc_1: { revealDm: true } };
    const s = await serve(rec, mo);
    const client = toPublicSafe(clone(rec), { memberOverrides: mo });
    const chainNpc = s.gallery.data.npcs.find((n) => n.id === 'npc_1');
    const clientNpc = client.npcs.find((n) => n.id === 'npc_1');
    expect(hitsOf(clientNpc, forms), 'the client').toEqual([]);
    expect({ goal: clientNpc.goal, secret: clientNpc.secret }, 'chain against client').toEqual({ goal: chainNpc.goal, secret: chainNpc.secret });
    expect(toPublicSafe(clone(rec), { full: true, memberOverrides: mo }).npcs[0].secret, 'Reveal DM: the whole share as written').toBe(rec.npcs[0].secret);
    expect(toPublicSafe(clone(REVEALED(false)), { memberOverrides: mo }).npcs[0].secret, 'a town that hides nothing').toBe(REVEALED(false).npcs[0].secret);
  }, 600_000);
});
