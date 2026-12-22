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
 *   R4   an event without an id or a name: no served address is minted from a hidden name, and none confirms a guess at
 *        one; the field the maker hid is not served on any road that carries the maker's hides and not drawn by the page,
 *        nor any composed field that holds its words; no address of a thing the copy does not serve. A hide of an event
 *        changed after it is stale (SERVER-VEIL 20).
 *
 * The arms run the real writers (the export's own veil writer) through the LOCAL PGlite chain as anon, on the gallery
 * road and the party link's road, and through the production door (fetchPublicDossier, fetchPartyLinkDossier). THE
 * TWIN: the chain against the client module on every case.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, SERVED_OWNER, opensAny } from './servedRecordPglite.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { CARD_KINDS, curateModelFor, galleryPayloadFor, isHideableTie, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { foldCase, galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { lowerGaps, unseenCaptureIds, unseenVeilAddresses, veilDrawnOf, veilFieldsOf } from '../../src/domain/display/unseenCaptureIds.js';
import { eventIdFor } from '../../src/domain/dossier/entityLinks.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { sharesOfPrinted } from '../../src/domain/display/wholeShares.js';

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
    if (fn === 'get_unlisted_dossier') return { data: (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);

/** The town written with the maker's overrides, read on both roads as anon, and the maker's row. */
async function serve(rec, overrides, { narrated, raw, dm, before225 } = {}) {
  const r = await served.roads(rec, [], narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  // D5: a record stored as JSON text
  if (raw !== undefined) await served.q('update public.settlements set data = $2::jsonb where public_slug = $1', [slug, raw]);
  if (dm) await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]); // the maker's Reveal DM switch
  await served.q('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  // 225 (Y-4 point 4): a change of the record, Reveal DM and an opening reach readers at the press; a hide acts at once
  if (raw !== undefined || dm || opensAny(overrides)) await served.press(slug);
  // S3 (i), the chair's word of 00:19 UTC (A4): a copy 225's section 10 took for a town shared before it carries its mark, and is served as before 225
  if (before225) await served.q(`update public.settlements set shared_copy = shared_copy || '{"before_225": true}'::jsonb where public_slug = $1`, [slug]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  const row = (await served.q('select gallery_member_overrides as o from public.settlements where public_slug = $1', [slug]))[0].o;
  const pages = [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
  await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
  let imported;
  try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  const member = (map?.members || []).find((m) => m.public_slug === slug) || r.member;
  return { slug, gallery, link, row, pages, imported, member };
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
        // RE-AIMED (E1 card by card, the chair's ruling by message, D.3): but a closed person sent without its own id, whose
        // entry is no longer sent
        const unkeyed = TOWN(true).npcs.filter((n) => n.id).map((n) => galleryMemberKey({ name: n.name }));
        for (const k of [...drawn].filter((d) => !(d in ov))) {
          if (unkeyed.includes(k)) { expect(o[k], `${label}: ${k} is sent without its entry`).toBeUndefined(); continue; }
          expect(o[k], `${label}: ${k} takes its entry`).toEqual({ revealDm: false });
          taken += 1;
        }
      }
      for (const page of s.pages) expect(JSON.stringify(page).toLowerCase().includes(FORMS[0]), 'the door').toBe(false);
    }
    expect(taken, 'the case set holds a key taken').toBeGreaterThan(0);
  }, 600_000);

  // RE-AIMED (E1 card by card, the chair's ruling by message, D.3): as written, less the key of each closed person no read
  // holds: one sent without its own id, and one never sent (covert)
  it('the control: a town that hides no power serves its keys as the maker wrote them, on both roads', async () => {
    const gone = TOWN(false).npcs.filter((n) => n.id || n.covert).map((n) => galleryMemberKey(n));
    expect(gone.sort(), 'the closed people no read holds').toEqual(['npc.hob_tanner', 'npc_1']);
    for (const marked of [true, false]) {
      const ov = ENTRIES(marked);
      const want = Object.fromEntries(Object.entries(ov).filter(([k]) => !gone.includes(k)));
      const s = await serve(TOWN(false), ov);
      expect(s.gallery.gallery_member_overrides, 'gallery').toEqual(want);
      expect(keysOf(s.link.gallery_member_overrides).sort(), 'link').toEqual(keysOf(want).sort());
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
/** A served record less what the closed people (by key) no longer send (E1 card by card): a closed person is sent by its
 * name alone in every home, and not at all where it has no name. */
// F2-B (EDIT MODE 11): on a copy pressed under the new rules, in every other list a card sent by its name alone stands after the others
const lessClosed = (rec, keys) => {
  if (!keys.length) return rec;
  const cut = (l) => (Array.isArray(l) ? [...l.filter((c) => !(c && typeof c === 'object' && keys.includes(galleryMemberKey(c)))),
    ...orderByName(l.flatMap((c) => (c && typeof c === 'object' && keys.includes(galleryMemberKey(c))
      && typeof c.name === 'string' && c.name.trim() ? [{ name: c.name }] : [])), (c) => c.name)] : l);
  const out = clone(rec);
  if (Array.isArray(out.npcs)) out.npcs = cut(out.npcs);
  for (const f of out.powerStructure?.factions || []) if (f && Array.isArray(f.members)) f.members = cut(f.members);
  return out;
};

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
    // RE-POINTED TO BOTH HALVES (the chair's word of 00:19 UTC, A4, on S3): (i) on a copy that carries the mark of before 225, the
    // old assertion letter for letter; (ii) under a copy a press took, S3's guarantee: the secret alone, in its own field, and no
    // other withheld word
    for (const [label, copyOf] of [['taken while public', REVEALED(false)], ['taken after the hide', REVEALED(true)]]) {
      const snap = galleryPayloadFor(copyOf, { shareDm: false, memberOverrides: mo });
      const s = await serve(REVEALED(true), REVEAL(snap), { before225: true });
      expect(s.gallery.gallery_member_overrides?.$veil?.snapshot?.npcs?.[0]?.secret, `${label}: the copy reveals the person`).toBeTruthy();
      const roads = [['the overrides', s.gallery.gallery_member_overrides], ['the gallery page', s.pages[0]], ['the link', s.link], ['the link page', s.pages[1]]];
      expect(roads.filter(([, v]) => hitsOf(v, forms).length).map(([l]) => l), label).toEqual([]);
      const p = await serve(REVEALED(true), REVEAL(snap));
      const mara = p.gallery.data.npcs.find((n) => n.id === 'npc_1');
      expect(mara?.secret, `${label}, pressed: the secret, in its own field`).toBeTruthy();
      expect(mara?.goal, `${label}, pressed: no other withheld word`).toBeUndefined();
      expect(p.gallery.gallery_member_overrides?.$veil?.snapshot?.npcs?.[0]?.goal, `${label}, pressed: the frozen copy restores no person whole`).toBeUndefined();
      const proads = [['the overrides', p.gallery.gallery_member_overrides], ['the gallery page', p.pages[0]], ['the link', p.link], ['the link page', p.pages[1]]];
      expect(proads.filter(([, v]) => hitsOf(v, forms).length).map(([l]) => l), `${label}, pressed`).toEqual([]);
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
    // RE-AIMED (250, the second chair's word of 2026-12-22): shares are dealt over the rows a served record carries, by the page's own rule
    const dealt = (v) => {
      for (const [rows, figure] of [[v?.powerStructure?.factions, 'power'], [v?.economicState?.incomeSources, 'percentage']]) sharesOfPrinted(rows, figure)?.forEach((share, i) => { rows[i][figure] = share; });
      return v;
    };
    // (c) the whole-share switch, a person revealed beside it and the control (no person revealed)
    for (const ov of [REVEAL(), writeShareVeil({}, [])]) {
      const s = await serve(rec, ov);
      // 217 (17), part B: the default set's rows leave every share, a Reveal DM share included, as the page withholds them
      const veiled = async (v) => sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(v), JSON.stringify(rec), JSON.stringify(ov)]);
      await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [s.slug]);
      await served.press(s.slug); // 225 (Y-4 point 4): Reveal DM reaches readers at the press
      const g = await served.anon(async () => (await served.q('select data from public.get_gallery_dossier($1)', [s.slug]))[0].data);
      expect(g, 'Reveal DM: the gallery read').toEqual(dealt(await veiled(await asBuilt(true, ov, false))));
      await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
      let imp;
      try { imp = (await served.q('select data from public.import_gallery_dossier($1)', [s.slug]))[0].data; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
      expect(imp, 'Reveal DM: the import').toEqual(dealt(await veiled(await asBuilt(true, ov, true))));
    }
    // (e) no person revealed: an entry that reveals nobody, and none
    // RE-AIMED by the chair's ruling by message (E1 card by card): read as before, less what a closed card no longer sends
    for (const [ov, closed] of [[writeShareVeil({ npc_1: { revealDm: false } }, []), ['npc_1']], [writeShareVeil({}, []), []], [{}, []]]) {
      const s = await serve(rec, ov);
      const veiled = async (v) => sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(v), JSON.stringify(rec), JSON.stringify(ov)]);
      expect(s.gallery.data, 'no person revealed: the gallery read').toEqual(dealt(lessClosed(await veiled(await asBuilt(false, ov, false)), closed)));
      expect(s.imported.data, 'no person revealed: the import').toEqual(dealt(lessClosed(await veiled(await asBuilt(false, ov, true)), closed)));
    }
  }, 600_000);

  it('the twin: the client\'s projection masks a revealed person as the chain does, and reads every other share as before', async () => {
    const forms = formsOf([POWER]);
    const rec = REVEALED(true);
    const mo = { npc_1: { revealDm: true } };
    // RE-POINTED TO BOTH HALVES (the chair's word of 03:25 UTC, B5): (i) on a copy that carries the mark of before 225, the old call and
    // its two assertions letter for letter; (ii) under a copy a press took, the same two assertions, the client reading the read's own
    // signal that its copy was pressed under the new rules (B1, B2)
    for (const [label, opts, pressed] of [['a copy from before', { before225: true }, false], ['a pressed copy', {}, true]]) {
      const s = await serve(rec, mo, opts);
      const client = pressed ? toPublicSafe(clone(rec), { memberOverrides: mo, pressed: true }) : toPublicSafe(clone(rec), { memberOverrides: mo });
      const chainNpc = s.gallery.data.npcs.find((n) => n.id === 'npc_1');
      const clientNpc = client.npcs.find((n) => n.id === 'npc_1');
      expect(hitsOf(clientNpc, forms), `${label}: the client`).toEqual([]);
      expect({ goal: clientNpc.goal, secret: clientNpc.secret }, `${label}: chain against client`).toEqual({ goal: chainNpc.goal, secret: chainNpc.secret });
    }
    expect(toPublicSafe(clone(rec), { full: true, memberOverrides: mo }).npcs[0].secret, 'Reveal DM: the whole share as written').toBe(rec.npcs[0].secret);
    expect(toPublicSafe(clone(REVEALED(false)), { memberOverrides: mo }).npcs[0].secret, 'a town that hides nothing').toBe(REVEALED(false).npcs[0].secret);
  }, 600_000);
});

/** A town that hides a power; two events without an id or a name, one whose words name the power; composed fields that quote them. */
const R4TOWN = (p = POWER) => {
  const t = hideOf(STORY(p), p);
  t.history.historicalEvents.push(
    { type: 'intrigue', yearsAgo: 3, description: `${p} bought the mill.`, lastingEffects: ['The mill grinds for a new master.'], plotHooks: ['Who paid the miller?'] },
    { type: 'omen', yearsAgo: 2, description: 'A comet was seen over the salt flats.' },
  );
  t.pressureSentence = `Talk in the square: ${p} bought the mill.`;
  t.history.siegeNarrative = 'They say: A comet was seen over the salt flats. The gates shut.';
  return t;
};
const KEY = (rec, i) => eventIdFor(rec.history.historicalEvents[i]);
const HIDE = (rec, deltas, mode) => writeShareVeil({}, deltas.map(([i, f, hidden = true]) => ({ address: f === 'card' ? `card:event:${KEY(rec, i)}` : `field:event:${KEY(rec, i)}:${f}`, hidden })), mode);
const WORDS = ['bought the mill', 'comet was seen', 'grinds for a new master', 'paid the miller'];
const said = (v, words = WORDS) => words.filter((w) => JSON.stringify(v ?? null).toLowerCase().includes(w));
const addressesOf = (o) => [...(o?.$veil?.deltas || []).map((d) => d.address)];
const hideRoads = (s) => [['the gallery read', s.gallery], ['the link', s.link], ['the gallery page', s.pages[0]], ['the link page', s.pages[1]]];

describe('R4: an event without an id or a name', () => {
  it('the field the maker hid is not served on the roads that carry the hides and not drawn by the page, nor a composed field holding its words', async () => {
    const rec = R4TOWN();
    const s = await serve(rec, HIDE(rec, [[1, 'description'], [2, 'description']]));
    expect(hideRoads(s).map(([l, v]) => [l, said(v, WORDS.slice(0, 2))]).filter(([, w]) => w.length), 'the words of the hidden fields').toEqual([]);
    for (const [label, d] of [['gallery', s.gallery.data], ['link', s.link.dossier]]) {
      expect(d.history.historicalEvents.map((e) => e.yearsAgo), `${label}: every event served`).toEqual([5, 3, 2]);
      expect(d.history.historicalEvents[1].lastingEffects, `${label}: a field not hidden is served`).toBeTruthy();
    }
  }, 600_000);

  it('no served address is minted from a hidden name, and none confirms a guess at one', async () => {
    const rec = R4TOWN();
    const s = await serve(rec, HIDE(rec, [[1, 'description']]));
    const served = [...addressesOf(s.gallery.gallery_member_overrides), ...addressesOf(s.link.gallery_member_overrides)];
    const ev = { ...s.gallery.data.history.historicalEvents[1] };
    const guesses = [POWER, OTHER, 'Town Council', 'Iron Hand Guild', 'Salt Exchange', 'an unseen interest'];
    const confirmed = guesses.filter((g) => served.some((a) => a.includes(eventIdFor({ ...ev, description: `${g} bought the mill.` }))));
    expect(confirmed, 'a guess the served copy confirms').toEqual([]);
    expect(served.filter((a) => a.includes(KEY(rec, 1))), 'the key of the stored event').toEqual([]);
  }, 600_000);

  it('no address of a thing the copy does not serve: every served event address names an event the page draws', async () => {
    const rec = R4TOWN();
    for (const ov of [HIDE(rec, [[1, 'description'], [2, 'description'], [0, 'lastingEffects']]), HIDE(rec, [[1, 'card']])]) {
      const s = await serve(rec, ov);
      for (const [label, o, d] of [['gallery', s.gallery.gallery_member_overrides, s.gallery.data], ['link', s.link.gallery_member_overrides, s.link.dossier]]) {
        const drawn = new Set(d.history.historicalEvents.map((e) => eventIdFor(e)));
        const ids = addressesOf(o).filter((a) => a.startsWith('field:event:') || a.startsWith('card:event:')).map((a) => a.split(':')[2]);
        expect(ids.filter((id) => !drawn.has(id)), label).toEqual([]);
      }
    }
  }, 600_000);

  it('(2) a hide of the card itself withholds its depth fields, on both roads', async () => {
    const rec = R4TOWN();
    const s = await serve(rec, HIDE(rec, [[1, 'card']]));
    for (const d of [s.gallery.data, s.link.dossier]) {
      const e = d.history.historicalEvents[1];
      expect([e.description, e.lastingEffects, e.plotHooks], 'the depth fields').toEqual([undefined, undefined, undefined]);
      expect([e.type, e.yearsAgo], 'the floor').toEqual(['intrigue', 3]);
    }
  }, 600_000);

  it('(1) a hide taken back on one event (hidden false under a class switch) errs toward hiding: the class switch withholds it', async () => {
    const rec = R4TOWN();
    const ov = writeShareVeil({}, [{ address: 'class:event:description', hidden: true }, { address: `field:event:${KEY(rec, 2)}:description`, hidden: false }]);
    const s = await serve(rec, ov);
    expect(said(s.pages, ['comet was seen']), 'both pages').toEqual([]);
    expect(addressesOf(s.gallery.gallery_member_overrides), 'the class switch served').toContain('class:event:description');
  }, 600_000);

  it('a share\'s frozen copy: the hidden fields leave it too', async () => {
    const rec = R4TOWN();
    for (const copyOf of [R4TOWN(), hideOf(clone(R4TOWN()), POWER)]) {
      const deltas = [[1, 'description'], [2, 'description']];
      const s = await serve(rec, HIDE(rec, deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(copyOf, { shareDm: false }) }));
      expect(said([s.gallery.gallery_member_overrides, s.pages[0]], WORDS.slice(0, 2)), 'the frozen copy and its page').toEqual([]);
    }
  }, 600_000);

  it('a lapsed hide (an event changed after the maker hid its field) fails closed: the address leaves, and the field leaves every event without an id or a name', async () => {
    const rec = R4TOWN();
    const ov = HIDE(rec, [[2, 'description']]);
    const changed = clone(rec); changed.history.historicalEvents[2].description = 'A comet was seen again, brighter.';
    const s = await serve(changed, ov);
    expect(said([s.gallery.data, s.link.dossier, s.pages], ['comet was seen again', 'bought the mill']), 'the fields served').toEqual([]);
    expect(addressesOf(s.gallery.gallery_member_overrides).filter((a) => a.startsWith('field:event:event.legacy-')), 'the address').toEqual([]);
    expect(said([s.gallery.data, s.link.dossier], ['granary burned']).length, 'a named event\'s field served').toBe(1);
  }, 600_000);

  it('(e) two events whose values are equal share a key: a hide of one hides both', async () => {
    const rec = R4TOWN();
    rec.history.historicalEvents.push(clone(rec.history.historicalEvents[2]));
    const s = await serve(rec, HIDE(rec, [[2, 'description']]));
    expect(s.gallery.data.history.historicalEvents.slice(2).map((e) => e.description), 'both').toEqual([undefined, undefined]);
  }, 600_000);

  it('the twin: the client answers as the chain (the addresses, and the served copy with the hidden fields gone)', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const rec of [R4TOWN(), C17TOWN(true), C17TOWN(false)]) {
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
      const short = clone(pub); short.history.historicalEvents.splice(0, 1);
      const ovs = rec.history.historicalEvents.length > 2
        ? [HIDE(rec, [[1, 'description'], [2, 'description']]), HIDE(rec, [[1, 'card'], [2, 'description', false]]), HIDE(rec, [[1, 'type'], [1, 'x:y'], [2, 'lastingEffects']]),
          writeShareVeil({}, [{ address: 'class:event:description', hidden: true }, { address: `field:event:${KEY(rec, 2)}:description`, hidden: false }]),
          writeShareVeil({}, [{ address: 'field:event:event.legacy-zzzz:description', hidden: true }])]
        : [EYES(rec), HOUSEHIDE(rec)];
      for (const ov of ovs) {
        for (const [label, srv, frozen] of [['served', pub, false], ['the lists part', short, false], ['a frozen copy', short, true]]) {
          expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, $4) as r', [JSON.stringify(srv), JSON.stringify(rec), JSON.stringify(ov), frozen]), label)
            .toEqual(veilFieldsOf(srv, rec, ov, frozen));
        }
        expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(rec), JSON.stringify(pub)]), 'the addresses')
          .toEqual(unseenVeilAddresses(clone(ov), rec, pub));
      }
      expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify({ npc_9: { revealDm: true } })]), 'a share with no veil: the default set alone')
        .toEqual((pub.powerStructure?.factions || []).some((f) => String(f.category).toLowerCase() === 'criminal')
          || (pub.relationships || []).some((r) => r && (r.tension != null || isHideableTie(r))) ? veilFieldsOf(pub, rec, { npc_9: { revealDm: true } }) : pub); // UNIT 2: the ties' two rows are of the default set
    }
  }, 600_000);
});

/** Values built to part the page's key and the chain's: text beyond the basic plane, marks, number forms, nesting, key order, empty and long. */
const HASH_CASES = [
  '{}', '{"a":1}', '{"b":"x","a":[1,2.5,null,true,false]}', '{"t":"\\ud801\\udc00 \\ud83d\\ude00 \\uffff \\ue000"}', '{"t":"e\\u0301 \\u00e9 \\u0130 \\u03a3"}',
  '{"n":1.0}', '{"n":-0}', '{"n":1e21}', '{"n":1e-7}', '{"n":0.1}', '{"n":123456789012345678901234567890}', '{"n":1e400}', '{"n":-1e400}', '{"n":1e-400}', '{"n":5e-324}',
  '{"n":0.30000000000000004}', '{"n":100}', '{"n":-12.5e3}', '{"o":{"z":{"y":[{"x":[[]]}]}},"a":{}}',
  '{"10":1,"2":2,"a":3,"B":4,"\\u00e9":5,"\\ud83d\\ude00":6,"\\uffff":7,"4294967295":8,"4294967294":9,"01":10,"":11,"-1":12}',
  '{"t":""}', `{"t":"${'long '.repeat(4000)}"}`, '{"t":"\\u0001\\b\\t\\n\\f\\r\\u001f\\"\\\\/ \\u2028\\u2029 \\u007f"}', '{"t":"<>&\\u0027"}',
];

describe('R4: the page\'s key of an event, on the chain (the twin of entityLinks.js :: eventIdFor)', () => {
  it('equal over values built to part them', async () => {
    const out = [];
    for (const text of HASH_CASES) {
      const r = (await served.q('select public._gallery_event_legacy_id($1::jsonb) as id', [text]))[0].id;
      if (r !== eventIdFor(JSON.parse(text))) out.push(text.slice(0, 60));
    }
    expect(out, 'the values the two keys part on').toEqual([]);
  }, 600_000);
});

/** C17: one card of every kind the veil names, each field its own words; the town hides a power or none. */
const C17TOWN = (hidden) => ({
  name: 'Brinemoor', tier: 'town', thesis: 'Brinemoor lives by the tide.',
  powerStructure: { factions: [
    { faction: 'Harbour Board', category: 'civic', power: 50, isGoverning: true, desc: 'Board words alpha one here.', goals: ['Board goal words bravo two'] },
    { faction: POWER, category: 'criminal', power: 20, desc: `${POWER} keeps its counsel.`, goals: ['reach'], ...(hidden ? { hidden: true } : {}) },
  ] },
  npcs: [{ id: 'npc_9', name: 'Vel Orrin', role: 'Harbourmaster', personality: 'Personality words echo five', physical: 'Physical words foxtrot six' }],
  institutions: [{ name: 'Tide Hall', category: 'civic', description: 'House words golf seven here.' }],
  history: {
    historicalEvents: [{ name: 'The Flood', type: 'disaster', yearsAgo: 4, description: 'Event words hotel eight here.', lastingEffects: ['Event effect words india nine'] }],
    currentTensions: [{ name: 'Dock Strike', type: 'labor', description: 'Tension words juliet ten here.', lastingEffects: ['Tension effect words kilo eleven'] }],
  },
  conflicts: [{ parties: ['Harbour Board', 'Dockers'], issue: 'wages', intensity: 'high', stakes: 'Conflict stakes words lima twelve', desc: 'Conflict words mike thirteen here.' }],
  relationships: [{ from: 'Vel Orrin', to: 'Mara Quell', type: 'rival', tension: 'Tie tension words november fourteen', description: 'Tie words oscar fifteen here.' }],
});
const C17WORDS = ['alpha one', 'bravo two', 'echo five', 'foxtrot six', 'golf seven', 'hotel eight', 'india nine', 'juliet ten', 'kilo eleven', 'lima twelve',
  'mike thirteen', 'november fourteen', 'oscar fifteen'];
/** Every field eye of the maker's own curate screen, as that screen writes it (hidden), or those an address test keeps. */
const EYES = (rec, keep = () => true, mode) => {
  const model = curateModelFor(galleryPayloadFor(rec, { shareDm: false, memberOverrides: writeShareVeil({}, []) }), []);
  const eyes = [...new Set((JSON.stringify(model).match(/"address":"field:[^"]+"/g) || []).map((m) => m.slice(11, -1)))].filter(keep);
  return writeShareVeil({}, eyes.map((address) => ({ address, hidden: true })), mode);
};
/** A person's entry that reveals nothing, the house's card hidden (its id as the page keys it) and a class switch. */
const HOUSEHIDE = (rec) => writeShareVeil({ npc_9: { revealDm: false } }, [
  { address: `card:institution:${CARD_KINDS.institution.idOf(galleryPayloadFor(rec, { shareDm: false }).institutions[0])}`, hidden: true },
  { address: 'class:faction:goals', hidden: true }]);
const allRoads = (s) => [['the gallery read', s.gallery.data], ['the link', s.link.dossier], ['the map\'s member', s.member?.settlement], ['the import', s.imported?.data]];

describe('C17: a field the maker hid on a card is not served, whatever road the maker took to hide it', () => {
  it('every card kind, every field eye of the maker\'s screen: no road serves its words, a frozen copy included; the control serves them all', async () => {
    for (const hidden of [true, false]) {
      const rec = C17TOWN(hidden);
      const s = await serve(rec, EYES(rec));
      expect(allRoads(s).map(([l, v]) => [l, said(v, C17WORDS)]).filter(([, w]) => w.length), `the hidden words (a power hidden: ${hidden})`).toEqual([]);
      const f = await serve(rec, EYES(rec, () => true, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) }));
      expect(said(f.gallery.gallery_member_overrides?.$veil?.snapshot, C17WORDS), 'the frozen copy').toEqual([]);
      const c = await serve(rec, writeShareVeil({}, []));
      const byDefault = ['november fourteen']; // a tie's line of tension: UNIT 2's default
      expect(allRoads(c).map(([l, v]) => [l, said(v, C17WORDS.filter((w) => !byDefault.includes(w))).length]), 'the control').toEqual(allRoads(c).map(([l]) => [l, C17WORDS.length - byDefault.length]));
      expect(allRoads(c).map(([l, v]) => [l, said(v, byDefault)]).filter(([, w]) => w.length), 'the control: by default').toEqual([]);
    }
  }, 600_000);

  it('a person\'s card hidden by its entry, a house\'s card hidden, and a class switch: each withheld on every road as the page withholds it', async () => {
    const rec = C17TOWN(false);
    const s = await serve(rec, HOUSEHIDE(rec));
    expect(allRoads(s).map(([l, v]) => [l, said(v, ['echo five', 'foxtrot six', 'golf seven', 'bravo two'])]).filter(([, w]) => w.length), 'withheld').toEqual([]);
    expect(allRoads(s).map(([l, v]) => [l, said(v, ['alpha one', 'hotel eight']).length]), 'a field not hidden').toEqual(allRoads(s).map(([l]) => [l, 2]));
  }, 600_000);

  it('the chain\'s card table is the page\'s (each kind\'s floor and its fields\' keys)', async () => {
    const t = (await served.q('select public._gallery_veil_kinds() as r'))[0].r;
    expect(t).toEqual(Object.fromEntries(Object.entries(CARD_KINDS).map(([k, v]) => [k, { floor: [...v.floor], fields: Object.fromEntries(Object.entries(v.fields).map(([f, keys]) => [f, [...keys]])) }])));
  }, 600_000);
});

describe('C6: a hide of an event without an id or a name, written by the maker\'s own screen, resolves', () => {
  it('its words are not served on the gallery read or the link and not drawn by either page; the plain event\'s control holds', async () => {
    const rec = R4TOWN();
    const s = await serve(rec, EYES(rec, (a) => a.startsWith('field:event:event.legacy-') && a.endsWith(':description')));
    expect(hideRoads(s).map(([l, v]) => [l, said(v, WORDS.slice(0, 2))]).filter(([, w]) => w.length), 'the hidden words').toEqual([]);
    expect(said([s.gallery.data, s.link.dossier], ['granary burned']).length, 'a field not hidden').toBe(1);
  }, 600_000);
});

describe('C15: a frozen copy is read by its own keys, never by a list\'s position', () => {
  it('a copy frozen before the events were reordered and one edited: the hidden field leaves the copy and its page', async () => {
    const e = (y, d) => ({ type: 'omen', yearsAgo: y, description: d });
    const base = C17TOWN(true);
    base.history.historicalEvents = [e(9, 'A heron words papa sixteen.'), e(8, 'A fox words quebec seventeen.'), { name: 'The Flood', type: 'disaster', yearsAgo: 4, description: 'Event words hotel eight here.' }, e(6, 'A gull words romeo eighteen.')];
    const copy = galleryPayloadFor(base, { shareDm: false });
    const town = clone(base);
    const [h0, h1, h2, h3] = town.history.historicalEvents;
    town.history.historicalEvents = [h1, { ...h0, yearsAgo: 10 }, h2, h3];
    const ov = EYES(town, (a) => a === `field:event:${eventIdFor(galleryPayloadFor(town, { shareDm: false }).history.historicalEvents[1])}:description`, { mode: 'snapshot', at: AT, snapshot: copy });
    const s = await serve(town, ov);
    expect(said([s.gallery.gallery_member_overrides?.$veil?.snapshot, s.pages[0]], ['papa sixteen']), 'the frozen copy and its page').toEqual([]);
  }, 600_000);
});

describe('THE FAIL-CLOSED FORM: a hide of an event without an id or a name that resolves by neither key', () => {
  it('a hide that resolves by neither key (written against a value the town does not hold): its field leaves every such event; the resolved control withholds its own alone', async () => {
    const rec = R4TOWN();
    const heron = { type: 'omen', yearsAgo: 7, description: 'A heron nested on the chapel roof.' };
    rec.history.historicalEvents.push(heron);
    const s = await serve(rec, writeShareVeil({}, [{ address: `field:event:${eventIdFor({ ...heron, yearsAgo: 70 })}:description`, hidden: true }]));
    expect(said([s.gallery.data, s.link.dossier, s.pages], ['heron nested', 'comet was seen']), 'the fields served').toEqual([]);
    const c = await serve(R4TOWN(), HIDE(R4TOWN(), [[2, 'description']]));
    expect(said([c.gallery.data, c.link.dossier], ['comet was seen', 'bought the mill']), 'the resolved control').toEqual(['bought the mill']);
  }, 600_000);
});

/** C17's default rows, part B: a criminal power's depth, and a public power and house beside it; a composed field quoting it. */
const BTOWN = () => ({
  name: 'Kettlewick', tier: 'town', thesis: 'Kettlewick lives by the kiln.',
  pressureSentence: 'Rumour has it: Hand words uniform twentyone here. Nobody says more.',
  powerStructure: { factions: [
    { faction: 'Kiln Guild', category: 'civic', power: 50, isGoverning: true, desc: 'Guild words sierra nineteen here.', goals: ['Guild goal tango twenty'] },
    { faction: 'Ashen Hand', category: 'Criminal', power: 20, desc: 'Hand words uniform twentyone here.', goals: ['Hand goal victor twentytwo'],
      agenda: 'Hand agenda whiskey twentythree', conflicts: ['Hand conflict xray twentyfour'] },
  ] },
  institutions: [{ name: 'Kiln Hall', category: 'civic', description: 'House words yankee twentyfive here.' }],
  npcs: [{ id: 'npc_7', name: 'Ora Pell', role: 'Kilnmaster', personality: 'steady' }],
  history: { historicalEvents: [{ name: 'The Cracking', type: 'disaster', yearsAgo: 3, description: 'The great kiln cracked.' }] },
  conflicts: [],
});
const HAND = ['uniform twentyone', 'victor twentytwo', 'whiskey twentythree', 'xray twentyfour'];
const PUBLIC = ['sierra nineteen', 'tango twenty', 'yankee twentyfive'];
const handId = (rec) => CARD_KINDS.faction.idOf(galleryPayloadFor(rec, { shareDm: false }).powerStructure.factions[1]);

describe('C17\'s default rows, part B: a default row the maker leaves standing is a hide the maker took', () => {
  it('a criminal power\'s depth is not served on any road, a share with no veil mark and a frozen copy included; a public power and house are served', async () => {
    const rec = BTOWN();
    for (const [label, ov] of [['no veil mark', {}], ['marked, no delta', writeShareVeil({}, [])]]) {
      const s = await serve(rec, ov);
      expect([...allRoads(s), ['the pages', s.pages]].map(([l, v]) => [l, said(v, HAND)]).filter(([, w]) => w.length), `withheld (${label})`).toEqual([]);
      expect(allRoads(s).map(([l, v]) => [l, said(v, PUBLIC).length]), `served (${label})`).toEqual(allRoads(s).map(([l]) => [l, PUBLIC.length]));
    }
    const f = await serve(rec, writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) }));
    expect(said([f.gallery.gallery_member_overrides?.$veil?.snapshot, f.pages[0]], HAND), 'the frozen copy and its page').toEqual([]);
    expect(said(f.gallery.gallery_member_overrides?.$veil?.snapshot, PUBLIC), 'the frozen copy serves the public cards').toEqual(PUBLIC);
  }, 600_000);

  it('a default the maker took back (hidden false) is served on every road; the rest of the power\'s depth is not', async () => {
    const rec = BTOWN();
    const s = await serve(rec, writeShareVeil({}, [{ address: `field:faction:${handId(rec)}:description`, hidden: false }]));
    expect(allRoads(s).map(([l, v]) => [l, said(v, HAND)]), 'served').toEqual(allRoads(s).map(([l]) => [l, ['uniform twentyone']]));
  }, 600_000);

  it('the twin: the client answers as the chain over the default rows, marked or not, taken back, and as a frozen copy', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const rec = BTOWN();
    const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
    for (const ov of [{}, null, { npc_7: { revealDm: false } }, writeShareVeil({}, []), writeShareVeil({}, [{ address: `field:faction:${handId(rec)}:goals`, hidden: false }])]) {
      for (const frozen of [false, true]) {
        const got = await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, $4) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(ov), frozen]);
        expect(got, JSON.stringify(ov)).toEqual(veilFieldsOf(pub, rec, ov, frozen));
        expect(said(got, HAND).length, 'the chain withholds').toBeLessThan(HAND.length);
      }
    }
  }, 600_000);
});

/** C16: the third reader's four pairs, built from their code points; each way. */
const C16PAIRS = [
  ['The İron Gate guild seized the ford.', 'The i̇ron Gate guild seized the ford.'],
  ['The King’s men seized the ford.', 'The king’s men seized the ford.'],
  ['The Ωmega Hall burned to the ground.', 'The ωmega Hall burned to the ground.'],
  ['The Åsgard Hall burned to the ground.', 'The åsgard Hall burned to the ground.'],
];
/** The fold table's documented lower-casing gaps, as a class (each beside its lower case). */
const C16GAPS = [0x0130, 0x03F4, ...[0x1F88, 0x1F98, 0x1FA8].flatMap((b) => Array.from({ length: 8 }, (_, i) => b + i)), 0x1FBC, 0x1FCC, 0x1FFC, 0x2126, 0x212A, 0x212B]
  .map((c) => String.fromCodePoint(c));
const C16TOWN = (hiddenText, quoted) => ({
  name: 'Fennick', tier: 'town', thesis: 'Fennick keeps the ford.',
  pressureSentence: `Rumour has it: ${quoted} Nobody says more.`,
  powerStructure: { factions: [{ faction: 'Ford Wardens', category: 'civic', power: 50, isGoverning: true, desc: 'The wardens keep the ford.' }] },
  history: { historicalEvents: [{ name: 'The Seizure', type: 'conflict', yearsAgo: 2, description: hiddenText }] },
});
const C16HIDE = (rec) => EYES(rec, (a) => a.startsWith('field:event:') && a.endsWith(':description'));

describe('C16: a composed field that holds a hidden text is withheld wherever the page\'s lower-case rule would withhold it', () => {
  it('the four pairs, each way: no road serves the composed field, nor either page; the control is served', async () => {
    for (const [a, b] of C16PAIRS) {
      for (const [hiddenText, quoted] of [[a, b], [b, a]]) {
        expect([...hiddenText].map((ch) => ch.codePointAt(0)).every((cp) => cp < 0x80 || [0x130, 0x307, 0x212A, 0x2019, 0x2126, 0x3C9, 0x212B, 0xE5].includes(cp)), 'the code points').toBe(true);
        const rec = C16TOWN(hiddenText, quoted);
        const s = await serve(rec, C16HIDE(rec));
        expect([...allRoads(s), ['the pages', s.pages]].map(([l, v]) => [l, said(v, ['nobody says more'])]).filter(([, w]) => w.length), JSON.stringify(quoted)).toEqual([]);
      }
    }
    const rec = C16TOWN(C16PAIRS[0][0], 'The mill wheel turned all night long.');
    const c = await serve(rec, C16HIDE(rec));
    expect(allRoads(c).map(([l, v]) => [l, said(v, ['nobody says more']).length]), 'the control').toEqual(allRoads(c).map(([l]) => [l, 1]));
  }, 600_000);

  it('the fold table\'s documented gaps as a class, each way: the chain withholds the composed field, and answers as the client; the fold of the page\'s lower case is the fold of the gaps lowered, on every code point', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const g of C16GAPS) {
      for (const [x, y] of [[g, g.toLowerCase()], [g.toLowerCase(), g]]) {
        const rec = C16TOWN(`Gap words ${x}zed beyond the hill.`, `Gap words ${y}zed beyond the hill.`);
        const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
        const ov = C16HIDE(rec);
        const got = await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(ov)]);
        expect(got.pressureSentence, `U+${g.codePointAt(0).toString(16)}`).toBeUndefined();
        expect(got).toEqual(veilFieldsOf(pub, rec, ov, false));
      }
    }
    const bad = [];
    for (let cp = 1; cp <= 0x10FFFF; cp += 1) {
      if (cp >= 0xD800 && cp <= 0xDFFF) continue;
      const ch = String.fromCodePoint(cp);
      if (foldCase(ch.toLowerCase()) !== foldCase(lowerGaps(ch))) bad.push(cp);
    }
    expect(bad).toEqual([]);
  }, 600_000);
});

/** C8: the third reader's values (a `__proto__` key; numbers past a double's precision), each beside its sign and nesting. */
const C8NUMS = ['9007199254740993', '9007199254740995', '0.30000000000000001665334536937734810635447502136230468750',
  '1.0000000000000003330669073875469621270895004272460937', '2.4703282292062328e-324'];
const C8RAW = ['{"__proto__":{"a":1},"b":2}', '{"__proto__":5}', '{"type":"omen","b":{"__proto__":{"a":1},"c":[{"__proto__":2}]}}',
  ...C8NUMS.flatMap((n) => [`{"yearsAgo":${n}}`, `{"yearsAgo":-${n}}`, `{"type":"omen","marks":[${n},{"at":${n}}]}`])];
/** More numbers past a double's precision, made by a fixed rule (a seeded draw), each printed with 17 to 25 digits. */
const C8MORE = (() => {
  let z = 2166136261;
  const next = () => { z = (Math.imul(z ^ (z >>> 15), 2246822519) + 3266489917) >>> 0; return z; };
  const out = [];
  for (let i = 0; i < 120; i += 1) {
    const digits = String(next()) + String(next()) + String(next());
    const k = 17 + (next() % 9);
    const e = (next() % 600) - 300;
    out.push(`${digits[0] === '0' ? '1' : digits[0]}.${digits.slice(1, k)}e${e}`);
  }
  return out;
})();

describe('C8: the page\'s key of an event, on the chain, equal on a `__proto__` key and on numbers past a double\'s precision', () => {
  it('the chain\'s key and number text against the page\'s, over the third reader\'s values and a seeded draw', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const raw of C8RAW) {
      expect(await sql('select public._gallery_event_legacy_id($1::jsonb) as r', [raw]), raw).toBe(eventIdFor(JSON.parse(raw)));
    }
    for (const n of [...C8NUMS, ...C8NUMS.map((x) => `-${x}`), ...C8MORE]) {
      expect(await sql('select public._gallery_js_number_text($1::numeric) as r', [n]), n).toBe(String(JSON.parse(n)));
    }
  }, 600_000);

  it('a hide the maker\'s screen wrote on an event that carries a `__proto__` key resolves: its field leaves, every other event\'s field is served', async () => {
    const rec = R4TOWN();
    rec.history.historicalEvents.push(JSON.parse('{"type":"omen","yearsAgo":7,"description":"A heron nested on the chapel roof.","__proto__":{"a":1}}'));
    const s = await serve(rec, EYES(rec, (a) => a === `field:event:${eventIdFor(galleryPayloadFor(rec, { shareDm: false }).history.historicalEvents[3])}:description`));
    expect(said([s.gallery.data, s.link.dossier, s.pages], ['heron nested']), 'the field the maker hid').toEqual([]);
    expect(said([s.gallery.data, s.link.dossier], ['comet was seen']), 'another event\'s field').toEqual(['comet was seen']);
  }, 600_000);
});

/** D2: the class's town, each depth field its own words. */
const D2TOWN = (hidden) => ({
  name: 'Brinemoor', tier: 'town', thesis: 'Brinemoor lives by the tide.',
  powerStructure: { factions: [
    { faction: 'Harbour Board', category: 'civic', power: 50, isGoverning: true, desc: 'Board words papa sixteen here.', goals: ['order'] },
    { faction: POWER, category: 'guild', power: 20, desc: 'Keeps counsel.', goals: ['reach'], ...(hidden ? { hidden: true } : {}) },
    { faction: `${POWER} Splinter`, category: 'guild', power: 10, desc: 'Splinter words quebec seventeen here.', goals: ['Splinter goal words romeo eighteen'] },
  ] },
  npcs: [{ id: 'npc_9', name: 'Vel Orrin', role: 'Harbourmaster', personality: 'Personality words sierra nineteen' },
    { name: `${POWER} Runner`, role: 'courier', personality: 'Personality words tango twenty', physical: 'Physical words uniform twentyone' }],
  institutions: [{ name: 'Tide Hall', category: 'civic', description: 'A hall.' }, { name: `${POWER} Counting House`, category: 'economic', description: 'House words victor twentytwo here.' }],
  history: {
    historicalEvents: [{ name: `The ${POWER} Raid`, type: 'crime', yearsAgo: 4, description: 'Event words whiskey twentythree here.', lastingEffects: ['Event effect words xray twentyfour'] }],
    currentTensions: [{ name: `${POWER} Dispute`, type: 'labor', description: 'Tension words yankee twentyfive here.' }],
  },
  conflicts: [{ parties: ['Harbour Board', `${POWER} Splinter`], issue: `${POWER} tolls`, intensity: 'high', stakes: 'Conflict stakes words zulu twentysix', desc: 'Conflict words alpha twentyseven here.' }],
  relationships: [{ from: `${POWER} Runner`, to: 'Vel Orrin', type: 'rival', tension: 'Tie tension words bravo twentyeight', description: 'Tie words charlie twentynine here.' }],
});
const D2NAMED = { npc: ['tango twenty', 'uniform twentyone'], institution: ['victor twentytwo'], faction: ['quebec seventeen', 'romeo eighteen'],
  event: ['whiskey twentythree', 'xray twentyfour'], tension: ['yankee twentyfive'], conflict: ['zulu twentysix', 'alpha twentyseven'],
  relationship: ['bravo twentyeight', 'charlie twentynine'] };
const D2ALL = Object.values(D2NAMED).flat();
/** Each card of the class's town as the page draws it from `rec`. */
const D2CARDS = (rec) => {
  const pay = galleryPayloadFor(rec, { shareDm: false });
  return { npc: pay.npcs[1], institution: pay.institutions[1], faction: pay.powerStructure.factions.find((f) => String(f.faction).endsWith('Splinter')),
    event: pay.history.historicalEvents[0], tension: pay.history.currentTensions[0], conflict: pay.conflicts[0], relationship: pay.relationships[0] };
};
/** The maker's writers of the class, each written against `rec` as the maker's screen draws it. */
const D2WRITERS = {
  'the curate screen\'s eyes': { words: D2ALL, write: (rec, mode) => EYES(rec, () => true, mode) },
  'a person\'s entry that reveals nothing': { words: D2NAMED.npc,
    write: (rec, mode) => writeShareVeil({ [galleryMemberKey(D2CARDS(rec).npc)]: { revealDm: false } }, [], mode) },
  'a card hide': { words: D2ALL,
    write: (rec, mode) => writeShareVeil({}, Object.entries(D2CARDS(rec)).map(([k, c]) => ({ address: `card:${k}:${CARD_KINDS[k].idOf(c)}`, hidden: true })), mode) },
};
const d2Roads = (s) => [...allRoads(s), ['the gallery page', s.pages[0]], ['the link page', s.pages[1]]];

describe('D2: a field the maker hid on a card is not served, whatever road the maker took to hide it', () => {
  it('D2, the class: no road serves the hidden words, a frozen copy included, nor either page; the words not hidden are served', async () => {
    const pub = D2TOWN(false);
    for (const [writer, { words, write }] of Object.entries(D2WRITERS)) {
      const byDefault = ['bravo twentyeight']; // a tie's line of tension: UNIT 2's default
      const rest = D2ALL.filter((w) => !words.includes(w) && !byDefault.includes(w));
      const s = await serve(D2TOWN(true), write(pub));
      expect(d2Roads(s).map(([l, v]) => [l, said(v, [...words, ...byDefault])]).filter(([, w]) => w.length), `${writer}: the hidden words`).toEqual([]);
      expect(d2Roads(s).map(([l, v]) => [l, said(v, rest).length]), `${writer}: the words not hidden`).toEqual(d2Roads(s).map(([l]) => [l, rest.length]));
      const f = await serve(D2TOWN(true), write(pub, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(pub, { shareDm: false }) }));
      expect(said([f.gallery.gallery_member_overrides?.$veil?.snapshot, f.pages[0]], words), `${writer}: the frozen copy and its page`).toEqual([]);
    }
  }, 600_000);

  it('D2, the controls: withheld on every road', async () => {
    for (const [writer, { words, write }] of Object.entries(D2WRITERS)) {
      for (const [label, rec, at] of [['control 1', D2TOWN(true), D2TOWN(true)], ['control 2', D2TOWN(false), D2TOWN(false)]]) {
        const s = await serve(rec, write(at));
        expect(d2Roads(s).map(([l, v]) => [l, said(v, words)]).filter(([, w]) => w.length), `${writer}, ${label}`).toEqual([]);
      }
    }
  }, 600_000);

  it('D2, the twin: the client answers as the chain, and as the page reads the overrides it is served', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const rec = D2TOWN(true);
    const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
    for (const [writer, { write }] of Object.entries(D2WRITERS)) {
      for (const [label, ov, snap] of [['live', write(D2TOWN(false)), null], ['a frozen copy', write(D2TOWN(false), { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(D2TOWN(false), { shareDm: false }) }), pub],
        ['control 1', write(rec), null]]) {
        const drawn = await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as r', [JSON.stringify(ov), JSON.stringify(rec), JSON.stringify(pub), JSON.stringify(snap)]);
        expect(drawn, `${writer}, ${label}: the addresses`).toEqual(veilDrawnOf(clone(ov), rec, pub, snap));
        const veiled = await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(drawn)]);
        expect(veiled, `${writer}, ${label}: the served copy`).toEqual(veilFieldsOf(pub, rec, veilDrawnOf(clone(ov), rec, pub, snap)));
        // the overrides the page is served carry the served frozen copy, not the stored one
        const page = snap ? { ...clone(ov), $veil: { ...ov.$veil, snapshot: snap } } : clone(ov);
        expect(veiled, `${writer}, ${label}: as the page reads the served overrides`).toEqual(veilFieldsOf(pub, rec, unseenVeilAddresses(page, rec, pub)));
      }
    }
    expect(await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, null) as r', [JSON.stringify(D2WRITERS['a card hide'].write(D2TOWN(false))), JSON.stringify(D2TOWN(false)), JSON.stringify(pub)]), 'control 2: the hides as written')
      .toEqual(D2WRITERS['a card hide'].write(D2TOWN(false)));
  }, 600_000);
});

/** D5: the class, as JSON text. */
const D5VALS = ['1e-400', '-1e-400', '1e-324', '2e-324', '2.4703282292062327e-324', '3e-324', '-3e-324', '2.5e-324', '4e-320', '1e-310', '1e400', '-1e400', '1.8e308'];
/** Each kind and the keys its id reads, beside the words the page falls back to. */
const D5CARDS = [['npc', ['id', 'name'], { role: 'smith' }], ['institution', ['id', 'refId', 'name', 'label'], {}], ['faction', ['name'], { category: 'civic' }],
  ['event', ['name', 'title', 'label'], { type: 'omen', yearsAgo: 3 }], ['tension', ['name', 'title', 'type'], {}], ['conflict', ['parties', 'issue'], { intensity: 'low' }],
  ['relationship', ['from', 'npc1Name', 'to', 'npc2Name', 'type'], { npc1Name: 'Ann Vey', npc2Name: 'Bo Hale' }]];
/** The class's town as JSON text, each description its own words. */
const D5RAW = () => {
  const events = D5VALS.flatMap((v, i) => ['name', 'title', 'label'].map((k, j) => `{"${k}":${v},"type":"omen","yearsAgo":${10 + i},"description":"D5 words ${i} ${j} here."}`));
  return `{"name":"Fenmarch","tier":"town","powerStructure":{"factions":[{"faction":"Fen Council","category":"civic","power":40}]},"history":{"historicalEvents":[${
    events.join(',')},{"name":"The Thaw","type":"season","yearsAgo":2,"description":"D5 control words here."}]}}`;
};

describe('D5: the chain\'s key of a card is the page\'s, a hide written by the maker\'s screen resolves (with D7 and D8)', () => {
  it('D5, the class: every kind\'s card id on the chain is the page\'s, at each key it reads, over every value of the class', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const [kind, keys, rest] of D5CARDS) {
      for (const k of keys) {
        for (const v of D5VALS) {
          for (const form of [v, `[${v}]`, `["Ash",${v}]`]) {
            const raw = JSON.stringify(rest).replace(/}$/, `${Object.keys(rest).length ? ',' : ''}"${k}":${form}}`);
            expect(await sql('select public._gallery_veil_card_id($1, $2::jsonb) as r', [kind, raw]), `${kind} ${raw}`).toBe(CARD_KINDS[kind].idOf(JSON.parse(raw)));
          }
        }
      }
    }
  }, 600_000);

  it('D5, the number: its text, its String and its truth on the chain are the page\'s, over every value of the class', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const v of [...D5VALS, ...D5VALS.map((x) => `-${x}`.replace('--', '')), '0', '-0', '0.0', '0e9']) {
      const n = JSON.parse(v);
      expect(await sql('select public._gallery_js_number_text($1::numeric) as r', [v]), `text ${v}`).toBe(Number.isFinite(n) ? String(n) : '');
      expect(await sql('select public._gallery_js_text($1::jsonb) as r', [v]), `String ${v}`).toBe(String(n));
      expect(await sql('select public._gallery_js_text($1::jsonb, \'-\') as r', [`["a",${v}]`]), `join ${v}`).toBe(['a', n].join('-'));
      const c = JSON.parse(`{"a":${v},"b":"Bee"}`);
      expect(await sql('select public._gallery_js_or($1::jsonb, array[\'a\', \'b\']) as r', [`{"a":${v},"b":"Bee"}`]), `truth ${v}`).toEqual(c.a || c.b);
    }
  }, 600_000);

  it('D5 with D7 and D8: a hide the maker\'s screen wrote resolves on every road and both pages; every other field is served', async () => {
    const raw = D5RAW();
    const rec = JSON.parse(raw);
    const n = rec.history.historicalEvents.length - 1;
    const words = Array.from({ length: n }, (_, x) => `d5 words ${Math.floor(x / 3)} ${x % 3} here`);
    const s = await serve(rec, EYES(rec, (a) => a.endsWith(':description') && !a.includes('the-thaw')), { raw });
    expect(d2Roads(s).map(([l, v]) => [l, said(v, words)]).filter(([, w]) => w.length), 'the hidden words').toEqual([]);
    expect(d2Roads(s).map(([l, v]) => [l, said(v, ['d5 control words']).length]), 'a field not hidden').toEqual(d2Roads(s).map(([l]) => [l, 1]));
    const c = await serve(rec, writeShareVeil({}, []), { raw });
    expect(d2Roads(c).map(([l, v]) => [l, said(v, words).length]), 'the control: no hide').toEqual(d2Roads(c).map(([l]) => [l, n]));
  }, 600_000);
});

/** F1: the town, two of its powers hidden, each person its own words. */
const F1TOWN = (hidden) => ({
  name: 'Gullhaven', tier: 'town', thesis: 'Gullhaven mends nets.',
  powerStructure: { factions: [
    { faction: 'Net Wardens', category: 'civic', power: 50, isGoverning: true, desc: 'The wardens meet at dawn.', goals: ['order'] },
    { faction: POWER, category: 'guild', power: 20, desc: 'Keeps counsel.', goals: ['reach'], ...(hidden ? { hidden: true } : {}) },
    { faction: 'Salt Ring', category: 'guild', power: 15, desc: 'Keeps its own.', goals: ['salt'], ...(hidden ? { hidden: true } : {}) },
  ] },
  npcs: [{ id: 'npc_9', name: 'Vel Orrin', role: 'Harbourmaster', personality: 'Personality words golf thirtytwo' },
    { name: `${POWER} Runner`, role: 'courier', personality: 'Personality words echo thirty' },
    { name: 'Salt Ring Runner', role: 'courier', personality: 'Personality words foxtrot thirtyone' }],
});
/** The town written with the maker's overrides, read on every road, the map's import (a premium reader) included. */
const f1Serve = async (rec, ov) => {
  const s = await serve(rec, ov);
  await served.q('update public.saved_maps set gallery_importable = true where public_slug = $1', [`${s.slug}-map`]);
  await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
  let map;
  try { map = (await served.q('select public.import_gallery_map($1) as out', [`${s.slug}-map`]))[0].out; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
  return [...d2Roads(s), ['the map\'s import', (map?.members || []).find((m) => m.public_slug === s.slug)?.settlement]];
};

describe('F1: a field the maker hid on a card is not served, whatever road the maker took to hide it', () => {
  it('F1, the first case: no road serves the hidden words, nor either page; the control serves the words not hidden', async () => {
    const ov = writeShareVeil({}, [{ address: 'class:npc:personality', hidden: true }, { address: 'field:npc:npc.salt_ring_runner:personality', hidden: false }]);
    const roads = await f1Serve(F1TOWN(true), ov);
    expect(roads.map(([l, v]) => [l, v === undefined]), 'every road served').toEqual(roads.map(([l]) => [l, false]));
    expect(roads.map(([l, v]) => [l, said(v, ['echo thirty'])]).filter(([, w]) => w.length), 'the hidden words').toEqual([]);
    const c = await f1Serve(F1TOWN(false), ov);
    expect(c.map(([l, v]) => [l, said(v, ['echo thirty', 'foxtrot thirtyone'])]), 'the control').toEqual(c.map(([l]) => [l, ['foxtrot thirtyone']]));
  }, 600_000);

  it('F1, the twin: the client answers as the chain', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const ov = writeShareVeil({}, [{ address: 'class:npc:personality', hidden: true }, { address: 'field:npc:npc.salt_ring_runner:personality', hidden: false }]);
    for (const rec of [F1TOWN(true), F1TOWN(false)]) {
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
      const drawn = await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, null) as r', [JSON.stringify(ov), JSON.stringify(rec), JSON.stringify(pub)]);
      expect(drawn, 'the hides').toEqual(veilDrawnOf(clone(ov), rec, pub, null));
      expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(drawn)]), 'the served copy')
        .toEqual(veilFieldsOf(pub, rec, veilDrawnOf(clone(ov), rec, pub, null)));
    }
  }, 600_000);
});

/** F1: the row's town, one power hidden or two, each card's field its own words. */
const F1W = { npc: ['personality', 'india thirtythree', 'juliet thirtyfour'], institution: ['description', 'kilo thirtyfive', 'lima thirtysix'],
  faction: ['description', 'mike thirtyseven', 'november thirtyeight'], event: ['description', 'oscar thirtynine', 'papa forty'],
  tension: ['description', 'quebec fortyone', 'romeo fortytwo'], conflict: ['stakes', 'sierra fortythree', 'tango fortyfour'],
  relationship: ['description', 'uniform fortyfive', 'victor fortysix'] };
const F1MASK = 'An Unseen Interest';
/** Each kind's card named for `p`, its field holding `w`. */
const F1CARD = {
  npc: (p, w) => ({ name: `${p} Runner`, role: 'courier', personality: `Words ${w} here` }),
  institution: (p, w) => ({ name: `${p} Counting House`, category: 'economic', description: `Words ${w} here` }),
  faction: (p, w) => ({ faction: `${p} Splinter`, category: 'guild', power: 5, desc: 'Splinters.', description: `Words ${w} here` }),
  event: (p, w) => ({ name: `The ${p} Fire`, type: 'disaster', yearsAgo: 3, description: `Words ${w} here` }),
  tension: (p, w) => ({ name: `${p} Dispute`, type: 'labor', description: `Words ${w} here` }),
  conflict: (p, w) => ({ parties: ['Net Wardens', `${p} Splinter`], issue: `${p} tolls`, intensity: 'low', stakes: `Words ${w} here` }),
  relationship: (p, w) => ({ from: `${p} Runner`, to: 'Vel Orrin', type: 'rival', description: `Words ${w} here` }),
};
/** `two`: two powers hidden, a card of each; else one power hidden and a card whose own name is the mask's. */
const F1ROWTOWN = (hidden, two = true) => {
  const b = two ? 'Salt Ring' : F1MASK;
  const at = (k, p, i) => F1CARD[k](p, F1W[k][i]);
  return {
    name: 'Gullhaven', tier: 'town', thesis: 'Gullhaven mends nets.',
    powerStructure: { factions: [
      { faction: 'Net Wardens', category: 'civic', power: 50, isGoverning: true, desc: 'The wardens meet at dawn.', goals: ['order'] },
      { faction: POWER, category: 'guild', power: 20, desc: 'Keeps counsel.', goals: ['reach'], ...(hidden ? { hidden: true } : {}) },
      ...(two ? [{ faction: 'Salt Ring', category: 'guild', power: 15, desc: 'Keeps its own.', goals: ['salt'], ...(hidden ? { hidden: true } : {}) }] : []),
      at('faction', POWER, 1), at('faction', b, 2)] },
    npcs: [{ id: 'npc_9', name: 'Vel Orrin', role: 'Harbourmaster', personality: 'Personality words golf thirtytwo' }, at('npc', POWER, 1), at('npc', b, 2)],
    institutions: [at('institution', POWER, 1), at('institution', b, 2)],
    history: { historicalEvents: [at('event', POWER, 1), at('event', b, 2)], currentTensions: [at('tension', POWER, 1), at('tension', b, 2)] },
    conflicts: [at('conflict', POWER, 1), at('conflict', b, 2)],
    relationships: [at('relationship', POWER, 1), at('relationship', b, 2)],
  };
};
/** The page's id of each kind's two cards, as the maker's screen keyed them while the powers were public. */
const F1IDS = (two) => {
  const pay = galleryPayloadFor(F1ROWTOWN(false, two), { shareDm: false });
  const lists = { npc: pay.npcs, institution: pay.institutions, faction: pay.powerStructure.factions, event: pay.history.historicalEvents,
    tension: pay.history.currentTensions, conflict: pay.conflicts, relationship: pay.relationships };
  return Object.fromEntries(Object.entries(lists).map(([k, l]) => [k, l.slice(-2).map((c) => CARD_KINDS[k].idOf(c))]));
};
/** The rows, each kind: [label, two powers hidden?, the maker's overrides]. A is the first card, B the second. */
const F1ROWS = (k) => {
  const [f] = F1W[k];
  const two = F1IDS(true)[k];
  const one = F1IDS(false)[k];
  const rows = [
    ['a card hide, the other card\'s taken back', true, writeShareVeil({}, [{ address: `card:${k}:${two[0]}`, hidden: true }, { address: `card:${k}:${two[1]}`, hidden: false }])],
    ['a field hide, the other card\'s taken back', true, writeShareVeil({}, [{ address: `field:${k}:${two[0]}:${f}`, hidden: true }, { address: `field:${k}:${two[1]}:${f}`, hidden: false }])],
    ['a field hide, beside a card of the drawn name', false, writeShareVeil({}, [{ address: `field:${k}:${one[0]}:${f}`, hidden: true }])],
    ['a card hide, beside a card of the drawn name', false, writeShareVeil({}, [{ address: `card:${k}:${one[0]}`, hidden: true }])],
    ['a class switch, the other card excepted', true, writeShareVeil({}, [{ address: `class:${k}:${f}`, hidden: true }, { address: `field:${k}:${two[1]}:${f}`, hidden: false }])],
    ['a class switch, the card of the drawn name excepted', false, writeShareVeil({}, [{ address: `class:${k}:${f}`, hidden: true }, { address: `field:${k}:${one[1]}:${f}`, hidden: false }])],
  ];
  if (k === 'npc') {
    rows.push(['an entry that reveals nothing, beside another card\'s entry', true, writeShareVeil({ [two[0]]: { revealDm: false }, [two[1]]: { allowImport: true } }, [])]);
    rows.push(['an entry that reveals nothing, beside a card of the drawn name', false, writeShareVeil({ [one[0]]: { revealDm: false } }, [])]);
  }
  return rows;
};

describe('F1, the row whole: a field the maker hid on a card is not served, whatever road the maker took to hide it', () => {
  it('F1, every kind: no road serves the hidden words, nor either page; the control withholds them and serves the words not hidden', async () => {
    for (const k of Object.keys(F1W)) {
      const [, a, b] = F1W[k];
      for (const [label, two, ov] of F1ROWS(k)) {
        const roads = await f1Serve(F1ROWTOWN(true, two), ov);
        expect(roads.map(([l, v]) => [l, v === undefined]), `${k}, ${label}: every road served`).toEqual(roads.map(([l]) => [l, false]));
        expect(roads.map(([l, v]) => [l, said(v, [a])]).filter(([, w]) => w.length), `${k}, ${label}: the hidden words`).toEqual([]);
        const c = await f1Serve(F1ROWTOWN(false, two), ov);
        expect(c.map(([l, v]) => [l, said(v, [a, b])]), `${k}, ${label}: the control`).toEqual(c.map(([l]) => [l, [b]]));
      }
    }
  }, 600_000);

  it('F1, every kind: the twin answers as the chain', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const k of Object.keys(F1W)) {
      for (const [label, two, ov] of F1ROWS(k)) {
        for (const rec of [F1ROWTOWN(true, two), F1ROWTOWN(false, two)]) {
          const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
          for (const [mode, o, snap] of [['live', ov, null], ['a frozen copy', writeShareVeil(Object.fromEntries(Object.entries(ov).filter(([key]) => key !== '$veil')), ov.$veil.deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(F1ROWTOWN(false, two), { shareDm: false }) }), pub]]) {
            const drawn = await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as r', [JSON.stringify(o), JSON.stringify(rec), JSON.stringify(pub), JSON.stringify(snap)]);
            expect(drawn, `${k}, ${label}, ${mode}: the hides`).toEqual(veilDrawnOf(clone(o), rec, pub, snap));
            expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(drawn)]), `${k}, ${label}, ${mode}: the served copy`)
              .toEqual(veilFieldsOf(pub, rec, veilDrawnOf(clone(o), rec, pub, snap)));
          }
        }
      }
    }
  }, 600_000);
});

describe('F2: the chain\'s key of a card is the page\'s (D5\'s arm owed)', () => {
  it('F2, the arm owed: a key that reads as zero, then a word: every kind\'s card id on the chain is the page\'s', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    let n = 0;
    for (const [kind, keys, rest] of D5CARDS) {
      for (let i = 0; i + 1 < keys.length; i += 1) {
        for (const zero of ['0', '-0', '0.0', '0e9', '1e-400', '-1e-400']) {
          const base = Object.fromEntries(Object.entries(rest).filter(([k]) => !keys.includes(k)));
          const raw = JSON.stringify(base).replace(/}$/, `${Object.keys(base).length ? ',' : ''}"${keys[i]}":${zero},"${keys[i + 1]}":"Ember"}`);
          expect(await sql('select public._gallery_veil_card_id($1, $2::jsonb) as r', [kind, raw]), `${kind} ${raw}`).toBe(CARD_KINDS[kind].idOf(JSON.parse(raw)));
          n += 1;
        }
      }
    }
    expect(n, 'the cases').toBe(78);
  }, 600_000);
});

describe('D8: the two sides agree', () => {
  it('D8, the twin: the client\'s served copy is the chain\'s, each copy read as the page parses it', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const cases = [
      ['{"name":"Saltmere","tier":"town","npcs":[{"id":1e400,"name":"Quill","role":"scribe","personality":"Words whiskey fortyseven here"}]}',
        'field:npc:Infinity:personality', 'whiskey fortyseven'],
      ['{"name":"Saltmere","tier":"town","history":{"historicalEvents":[{"name":0.0,"title":1e400,"type":"omen","yearsAgo":2,"description":"Words xray fortyeight here"}]}}',
        'field:event:event.infinity:description', 'xray fortyeight'],
    ];
    for (const [raw, address, words] of cases) {
      for (const [label, ov] of [['hidden', writeShareVeil({}, [{ address, hidden: true }])], ['the control', writeShareVeil({}, [])]]) {
        const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb)::text as r', [raw]);
        const chainOut = JSON.parse(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false)::text as r', [pub, raw, JSON.stringify(ov)]));
        expect(said(chainOut, [words]), `${address}, ${label}: the chain`).toEqual(label === 'hidden' ? [] : [words]);
        expect(veilFieldsOf(JSON.parse(pub), JSON.parse(raw), ov), `${address}, ${label}: the twin`).toEqual(chainOut);
      }
    }
  }, 600_000);
});

/** G1: each kind's second card, drawn at the first card's id: by its own id, or by words the mask leaves as they are. */
const G1W = { npc: 'personality', institution: 'description', faction: 'description', event: 'description', tension: 'description', conflict: 'stakes', relationship: 'description' };
const G1B = {
  npc: (id, w) => ({ id, name: 'Wen Pell', role: 'clerk', personality: `Words ${w} here` }),
  institution: (id, w) => ({ id, name: 'Rope Walk', category: 'economic', description: `Words ${w} here` }),
  faction: (id, w) => ({ id, category: 'guild', power: 4, desc: 'Others.', description: `Words ${w} here` }),
  event: (id, w) => ({ id, name: 'The Long Frost', type: 'disaster', yearsAgo: 9, description: `Words ${w} here` }),
  tension: (id, w) => ({ id, name: 'Net Quarrel', type: 'labor', description: `Words ${w} here` }),
  conflict: (id, w) => ({ id, parties: ['Net Wardens', 'Vel Orrin'], issue: 'nets', intensity: 'low', stakes: `Words ${w} here` }),
  relationship: (id, w) => ({ id, from: 'Vel Orrin', to: 'Wen Pell', type: 'ally', description: `Words ${w} here` }),
};
const G1LIST = (rec, k) => ({ npc: rec.npcs, institution: rec.institutions, faction: rec.powerStructure.factions, event: rec.history.historicalEvents,
  tension: rec.history.currentTensions, conflict: rec.conflicts, relationship: rec.relationships })[k];
/** The town, its power hidden or public; `b`: the second card's form (its own id `id`, or 'words'), or none. */
const G1TOWN = (hidden, k, b, id) => {
  const rec = {
    name: 'Gullhaven', tier: 'town', thesis: 'Gullhaven mends nets.',
    powerStructure: { factions: [
      { faction: 'Net Wardens', category: 'civic', power: 50, isGoverning: true, desc: 'The wardens meet at dawn.', goals: ['order'] },
      { faction: POWER, category: 'guild', power: 20, desc: 'Keeps counsel.', goals: ['reach'], ...(hidden ? { hidden: true } : {}) }] },
    npcs: [{ id: 'npc_9', name: 'Vel Orrin', role: 'Harbourmaster', personality: 'Personality words golf thirtytwo' }],
    institutions: [], history: { historicalEvents: [], currentTensions: [] }, conflicts: [], relationships: [],
  };
  G1LIST(rec, k).push(F1CARD[k](POWER, 'whiskey fortyseven'));
  if (b === 'words') G1LIST(rec, k).push(F1CARD[k](POWER.replace(' ', '-'), 'xray fortyeight'));
  else if (b) G1LIST(rec, k).push(G1B[k](id, 'xray fortyeight'));
  return rec;
};
/** The first card's id, as the maker's screen keyed it while the power was public. */
const G1ID = (k) => CARD_KINDS[k].idOf(G1LIST(galleryPayloadFor(G1TOWN(false, k), { shareDm: false }), k).at(-1));
/** The rows, each kind: [label, the town (power hidden or public), the maker's overrides]; live and a frozen copy. */
const G1ROWS = function* () {
  for (const k of Object.keys(G1W)) {
    const id = G1ID(k);
    const hides = [['a field hide', [{ address: `field:${k}:${id}:${G1W[k]}`, hidden: true }], {}], ['a card hide', [{ address: `card:${k}:${id}`, hidden: true }], {}]];
    if (k === 'npc') hides.push(['an entry that reveals nothing', [], { [id]: { revealDm: false } }]);
    for (const b of ['id', 'words']) {
      for (const [label, deltas, entries] of hides) {
        for (const mode of ['live', 'a frozen copy']) {
          const opt = mode === 'live' ? undefined : { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(G1TOWN(false, k, b, id), { shareDm: false }) };
          yield [`${k}, ${b}, ${label}, ${mode}`, (hidden) => G1TOWN(hidden, k, b, id), () => writeShareVeil(clone(entries), deltas, opt), opt ? 'frozen' : null];
        }
      }
    }
  }
};

describe('G1: a field the maker hid on a card is not served, whatever road the maker took to hide it', () => {
  it('G1, the class: no road serves the hidden words, nor either page; the control withholds them; the words not hidden are served', async () => {
    for (const [label, town, ov] of G1ROWS()) {
      const roads = await f1Serve(town(true), ov());
      expect(roads.map(([l, v]) => [l, v === undefined]), `${label}: every road served`).toEqual(roads.map(([l]) => [l, false]));
      expect(roads.map(([l, v]) => [l, said(v, ['whiskey fortyseven', 'xray fortyeight'])]).filter(([, w]) => w.length), `${label}: the hidden words`).toEqual([]);
      expect(roads.map(([l, v]) => [l, said(v, ['golf thirtytwo']).length]), `${label}: the words not hidden`).toEqual(roads.map(([l]) => [l, 1]));
      const c = await f1Serve(town(false), ov());
      expect(c.map(([l, v]) => [l, said(v, ['whiskey fortyseven', 'xray fortyeight', 'golf thirtytwo'])]), `${label}: the control`).toEqual(c.map(([l]) => [l, ['golf thirtytwo']]));
    }
  }, 600_000);

  it('G1, the twin: the client answers as the chain', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const [label, town, ov, frozenMode] of G1ROWS()) {
      for (const rec of [town(true), town(false)]) {
        const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
        const o = ov();
        const snap = frozenMode ? pub : null;
        const drawn = await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as r', [JSON.stringify(o), JSON.stringify(rec), JSON.stringify(pub), JSON.stringify(snap)]);
        expect(drawn, `${label}: the hides`).toEqual(veilDrawnOf(clone(o), rec, pub, snap));
        expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(drawn)]), `${label}: the served copy`)
          .toEqual(veilFieldsOf(pub, rec, veilDrawnOf(clone(o), rec, pub, snap)));
      }
    }
  }, 600_000);
});

/** G6: each kind's two cards, one power hidden; a delta at each card's id, its `hidden` each value of the class. */
const G6HIDDEN = [['absent', {}], ['null', { hidden: null }], ['text', { hidden: 'false' }], ['false', { hidden: false }], ['true', { hidden: true }]];
/** The maker's overrides: the class switch as the screen writes it, then the delta as stored, its `hidden` as it is. */
const g6Write = ([sw, d], mode) => { const w = writeShareVeil({}, [sw], mode); return { ...w, $veil: { ...w.$veil, deltas: [...w.$veil.deltas, d] } }; };

describe('G6: the two sides agree', () => {
  it('G6, the twin: the client\'s hides and served copy are the chain\'s, whatever a delta\'s `hidden` holds', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const k of Object.keys(F1W)) {
      const [f] = F1W[k];
      const ids = F1IDS(false)[k];
      for (const rec of [F1ROWTOWN(true, false), F1ROWTOWN(false, false)]) {
        const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
        for (const [which, id] of [['own', ids[1]], ['not own', ids[0]]]) {
          for (const [label, h] of G6HIDDEN) {
            const deltas = [{ address: `class:${k}:${f}`, hidden: true }, { address: `field:${k}:${id}:${f}`, ...h }];
            for (const [mode, o, snap] of [['live', g6Write(deltas), null],
              ['a frozen copy', g6Write(deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(F1ROWTOWN(false, false), { shareDm: false }) }), pub]]) {
              const row = `${k}, ${which}, ${label}, ${rec.powerStructure.factions[1].hidden ? 'hidden' : 'public'}, ${mode}`;
              const drawn = await sql('select public._gallery_veil_drawn($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as r', [JSON.stringify(o), JSON.stringify(rec), JSON.stringify(pub), JSON.stringify(snap)]);
              expect(drawn, `${row}: the hides`).toEqual(veilDrawnOf(clone(o), rec, pub, snap));
              expect(await sql('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, false) as r', [JSON.stringify(pub), JSON.stringify(rec), JSON.stringify(drawn)]), `${row}: the served copy`)
                .toEqual(veilFieldsOf(pub, rec, veilDrawnOf(clone(o), rec, pub, snap)));
            }
          }
        }
      }
    }
  }, 600_000);
});

describe('G2: the chain\'s key of a card is the page\'s (F2\'s arm, the seventh kind)', () => {
  it('G2, the arm owed: a key that reads as zero, then a word: the power kind\'s card id on the chain is the page\'s, at each ordered pair of the keys it reads', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    // the power kind's keys, as the page's id reads them (galleryVeil.js :: CARD_KINDS.faction.idOf)
    const keys = ['faction', 'name', 'id'];
    let n = 0;
    for (const first of keys) {
      for (const then of keys.filter((k) => k !== first)) {
        for (const zero of ['0', '-0', '0.0', '0e9', '1e-400', '-1e-400']) {
          const raw = `{"category":"civic","${first}":${zero},"${then}":"Ember"}`;
          expect(await sql('select public._gallery_veil_card_id($1, $2::jsonb) as r', ['faction', raw]), `faction ${raw}`).toBe(CARD_KINDS.faction.idOf(JSON.parse(raw)));
          n += 1;
        }
      }
    }
    expect(n, 'the cases').toBe(36);
  }, 600_000);
});

/** H5b: a made town and the product's own town, each person added by a writer of the maker's screen, a power hidden after. */
const H5BTOWN = () => ({
  name: 'Saltford', tier: 'town',
  powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 60, isGoverning: true }, { faction: 'Ashen Lattice', category: 'criminal', power: 20 }] },
  institutions: [{ name: 'Salt Exchange', category: 'economic' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve' }],
});
const h5bProductTown = async () => {
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  return clone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'hamlet', priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed: 'rc16-1', customContent: {} }));
};
/** The product's town with a second power, which does not rule (254, by the chair's word of 2026-12-22: the hidden power these two cases meant was that
 * town's ruler, whose reader's face bears the same name; a ruler is held by readersFace.pglite and readersFaceWhole1 to 3). */
const h5bProductPair = async () => {
  const t = await h5bProductTown();
  return { ...t, powerStructure: { ...t.powerStructure, factions: [...t.powerStructure.factions, { faction: 'Ashen Lattice', category: 'criminal', power: 20 }] } };
};
/** The town after the maker's lines (the product's event door), with the named powers hidden or not. */
const h5bMade = async (base, lines, hide) => {
  const { applyEvent } = await import('../../src/domain/events/applyEvent.js');
  let live = clone(base);
  lines.forEach(([type, targetId, payload], i) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${i}`, type, targetId, payload: payload || {}, cause: 'world_event' }, now: '2026-01-01T00:00:00.000Z' });
    expect(r.veto, `${type} ${targetId}`).toBeNull();
    live = clone(r.nextSettlement);
  });
  const factions = live.powerStructure.factions.map((f) => (hide.includes(f.faction) ? { ...f, hidden: true } : f));
  return { ...live, powerStructure: { ...live.powerStructure, factions } };
};
const h5bForms = (name) => [...new Set([name.toLowerCase(), snake(name), slugifyEntity(name), stablePart(name)])];

describe('H5b: no field of a served record carries a form of a name the page withholds; a person\'s own id is such a field', () => {
  it('H5b, the class: each writer of a person on the maker\'s screen, a power hidden after: no road serves a form of its name; the controls as they stand', async () => {
    const { DENSITY_LAW_CONFIG_KEY, REGISTER_VII_DENSITY_LAW_VERSION } = await import('../../src/domain/density/densityLaw.js');
    const law = { ...H5BTOWN(), config: { [DENSITY_LAW_CONFIG_KEY]: REGISTER_VII_DENSITY_LAW_VERSION } };
    const cases = [
      ['a made town', H5BTOWN(), 'Ashen Lattice', [['ADD_NPC', 'npc.Ashen Lattice Envoy', { role: 'envoy' }], ['ADD_NPC', 'npc.Tob Lark', { role: 'miller' }]]],
      ['the product\'s town', await h5bProductPair(), 'Ashen Lattice', [['ADD_NPC', 'npc.Ashen Lattice Envoy', { role: 'envoy' }], ['ADD_NPC', 'npc.Tob Lark', { role: 'miller' }]]],
      ['a made town, the role\'s writer', H5BTOWN(), 'Ashen Lattice', [['ASSIGN_NPC_TO_ROLE', 'npc.Ashen Lattice Agent', { role: 'agent' }]]],
      ['a made town under the law, the founder', law, 'Cinder Vow', [['ADD_FACTION', 'faction.Cinder Vow', {}]]],
    ];
    const found = [];
    const controls = [];
    for (const [label, base, power, lines] of cases) {
      const rec = await h5bMade(base, lines, [power]);
      expect(rec.npcs.filter((n) => !base.npcs.some((b) => b.id === n.id)).length, `${label}: the people added`).toBeGreaterThan(0);
      const s = await serve(rec, {});
      expect(allRoads(s).map(([l, v]) => [l, v === undefined]), `${label}: every road served`).toEqual(allRoads(s).map(([l]) => [l, false]));
      for (const [l, v] of allRoads(s)) if (said(v, h5bForms(power)).length) found.push(`${label}: ${l}`);
      // the control: the power public serves its name, as it may
      const pub = await serve(await h5bMade(base, lines, []), {});
      for (const [l, v] of allRoads(pub)) if (!said(v, [power.toLowerCase()]).length) controls.push(`${label}: ${l}`);
    }
    expect(found, 'a form of the hidden name, by case and road').toEqual([]);
    expect(controls, 'the control, the power public: a road that does not serve the name').toEqual([]);
    const plain = await serve(await h5bMade(H5BTOWN(), [['ADD_NPC', 'npc.Tob Lark', { role: 'miller' }]], ['Ashen Lattice']), {});
    expect(allRoads(plain).map(([l, v]) => [l, said(v, h5bForms('Ashen Lattice'))]).filter(([, w]) => w.length), 'the control, a plain name').toEqual([]);
  }, 600_000);
});

describe('H5b, the house and the power: no field of a served record carries a form of a name the page withholds', () => {
  const H5BHP = (power) => [['ADD_INSTITUTION', `institution.${power} Hall`, { category: 'civic' }], ['ADD_FACTION', `faction.${power} Remnant`, {}]];
  it('H5b, the house and the power, the class: each writer of the maker\'s screen, a power hidden after: no road and neither page serves a form of its name; a hide at the true id resolves; the controls as they stand', async () => {
    const found = [];
    const controls = [];
    for (const [label, base, power] of [['a made town', H5BTOWN(), 'Ashen Lattice'], ['the product\'s town', await h5bProductPair(), 'Ashen Lattice']]) {
      const lines = H5BHP(power);
      const rec = await h5bMade(base, lines, [power]);
      const house = rec.institutions.find((i) => i.name === `${power} Hall`);
      const remnant = rec.powerStructure.factions.find((f) => f.faction === `${power} Remnant`);
      // the maker's hides at the true ids the writers minted: each card's description
      const words = [`${label} kilo forty`, `${label} lima fortyone`].map((w) => w.toLowerCase());
      house.description = words[0];
      remnant.description = words[1];
      const ov = writeShareVeil({}, [{ address: `field:institution:${house.id}:description`, hidden: true }, { address: `field:faction:${remnant.id}:description`, hidden: true }]);
      const s = await serve(rec, ov);
      expect(d2Roads(s).map(([l, v]) => [l, v === undefined]), `${label}: every road served`).toEqual(d2Roads(s).map(([l]) => [l, false]));
      for (const [l, v] of d2Roads(s)) {
        if (said(v, h5bForms(power)).length) found.push(`${label}: ${l}: a form`);
        if (said(v, words).length) found.push(`${label}: ${l}: the hidden words`);
      }
      // each card is served once, under one id, on every road
      for (const [l, v] of allRoads(s)) {
        const d = v?.settlement || v;
        if ((d?.institutions || []).filter((i) => i.name === 'an unseen interest Hall').length !== 1) found.push(`${label}: ${l}: the house`);
        if ((d?.powerStructure?.factions || []).filter((f) => f.faction === 'an unseen interest Remnant').length !== 1) found.push(`${label}: ${l}: the power`);
      }
      // the control: the power public serves its name, as it may
      const pub = await serve(await h5bMade(base, lines, []), {});
      for (const [l, v] of allRoads(pub)) if (!said(v, [power.toLowerCase()]).length) controls.push(`${label}: ${l}`);
    }
    expect(found, 'by case and road').toEqual([]);
    expect(controls, 'the control, the power public: a road that does not serve the name').toEqual([]);
  }, 600_000);

  it('H5b, the house and the power, the twin: the client answers as the chain, a pointer by the whole id meeting its card', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const rec = await h5bMade(H5BTOWN(), H5BHP('Ashen Lattice'), ['Ashen Lattice']);
    const house = rec.institutions.find((i) => i.name === 'Ashen Lattice Hall');
    const value = { ...rec, pointers: { a: house.id, b: [house.id, `${house.id} `], id: house.id } };
    for (const hidden of [['Ashen Lattice'], ['Ashen Lattice', 'Hall'], ['Lattice'], []]) {
      expect(await sql('select public._gallery_unseen_capture_ids($1::jsonb, $2::text[]) as r', [JSON.stringify(value), hidden]), hidden.join('|'))
        .toEqual(unseenCaptureIds(clone(value), hidden));
    }
    const out = unseenCaptureIds(clone(value), ['Ashen Lattice']);
    const id = out.institutions.find((i) => i.name === 'Ashen Lattice Hall').id;
    expect(said(id, h5bForms('Ashen Lattice')), 'the house\'s served id').toEqual([]);
    expect([out.pointers.a, out.pointers.b[0], out.pointers.id], 'each pointer by the whole id meets its card').toEqual([id, id, id]);
    expect(out.pointers.b[1], 'a string that is not the whole id stands').toBe(`${house.id} `);
  }, 600_000);
});

describe('H3: the chain\'s key of a card is the page\'s (G2\'s arm, widened)', () => {
  it('H3, the arm widened: a key the page reads as no text, then a word, and an empty id alone: the power kind\'s card id on the chain is the page\'s, at each ordered pair of the keys it reads', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    // the power kind's keys, as the page's id reads them (galleryVeil.js :: CARD_KINDS.faction.idOf)
    const keys = ['faction', 'name', 'id'];
    const raws = ['{"category":"civic","id":""}'];
    for (const first of keys) {
      for (const then of keys.filter((k) => k !== first)) {
        for (const none of ['""', 'true', 'false', '["A","B"]']) raws.push(`{"category":"civic","${first}":${none},"${then}":"Ember"}`);
      }
    }
    for (const raw of raws) {
      expect(await sql('select public._gallery_veil_card_id($1, $2::jsonb) as r', ['faction', raw]), `faction ${raw}`).toBe(CARD_KINDS.faction.idOf(JSON.parse(raw)));
    }
    expect(raws.length, 'the cases').toBe(25);
  }, 600_000);
});

describe('S5: a record\'s name is masked exactly where its id is', () => {
  const S5LONG = 'Old Grand Concord of the Most Ancient and Honorable Free Traders of the Western Marches';
  // [row, the hidden power, the door, the name the maker types, the hidden name as that name spells it (rows the mask reaches)]
  const S5ROWS = [
    ['1', 'Vesper Cartel', 'institution', 'Vesper-Cartel Hall', null],
    ['2', 'Vesper Cartel', 'faction', 'Vesper  Cartel Exiles', null],
    ['3', 'Кровавый Круг', 'institution', 'Unknown Soldier Shrine', null],
    ['4', 'Iron Hand', 'institution', 'İRON HAND HALL', 'İRON HAND'],
    ['5', 'Iron Hand', 'institution', 'ıron hand mill', 'ıron hand'],
    ['6', S5LONG, 'institution', `${S5LONG} Hall`, S5LONG],
  ];
  const s5Town = (power) => ({ ...H5BTOWN(), powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 60, isGoverning: true }, { faction: power, category: 'criminal', power: 20 }] } });
  const s5Made = (power, kind, name) => h5bMade(s5Town(power), [[kind === 'institution' ? 'ADD_INSTITUTION' : 'ADD_FACTION', `${kind}.${name}`, kind === 'institution' ? { category: 'civic' } : {}]], [power]);
  /** the record the door added, as a road serves it */
  const s5Card = (v, kind, power) => {
    const d = v?.settlement || v;
    return kind === 'institution' ? (d?.institutions || []).find((i) => i?.name !== 'Salt Exchange')
      : [...(d?.powerStructure?.factions || []), ...(d?.factions || [])].find((f) => f?.faction !== 'Town Council' && f?.faction !== power);
  };
  const MASK = 'an unseen interest';
  const MARK = 'an_unseen_interest';

  it('S5, the class: each record the maker\'s door adds, a power hidden after: on every road, both pages and the twin, its name is masked exactly where its id is, no form of the hidden name stays in its id, and the page\'s key of its served name is its served id', async () => {
    const { slugify } = await import('../../src/kernel/slugify.js');
    const { idOf, factionIdFromName } = await import('../../src/lib/entities.js');
    const found = [];
    for (const [row, power, kind, name, spelt] of S5ROWS) {
      const rec = await s5Made(power, kind, name);
      const s = await serve(rec, {});
      const roads = [...d2Roads(s), ['the twin', toPublicSafe(clone(rec))]];
      // the words of the hidden name as the stored id spells them
      const words = spelt === null ? [] : slugify(spelt, { sep: '_' }).split('_').filter((w) => w.length > 3);
      for (const [l, v] of roads) {
        const c = s5Card(v, kind, power);
        // a page that draws no power of the town serves none of its records: no form of the hidden name, then
        const none = kind === 'faction' && /page/.test(l) && !(v?.settlement?.powerStructure?.factions || []).length;
        if (none) { if (said(v, h5bForms(power)).length) found.push(`row ${row}: ${l}: a form`); continue; }
        if (!c || typeof c.id !== 'string') { found.push(`row ${row}: ${l}: the record`); continue; }
        const label = kind === 'institution' ? c.name : (c.faction || c.name);
        const masked = label.includes(MASK);
        const marked = c.id.includes(MARK);
        if (masked !== marked) found.push(`row ${row}: ${l}: name masked ${masked}, id marked ${marked}`);
        if (masked !== (spelt !== null)) found.push(`row ${row}: ${l}: name masked ${masked}`);
        const left = words.filter((w) => c.id.includes(w));
        if (left.length) found.push(`row ${row}: ${l}: the id holds ${left.join(',')}`);
        const key = kind === 'institution' ? idOf({ name: label }, 'institution') : factionIdFromName(label);
        if (key !== c.id) found.push(`row ${row}: ${l}: the page's key ${key}, the served id ${c.id}`);
      }
    }
    expect(found, 'by row and road').toEqual([]);
  }, 600_000);

  it('S5, the pointers: on a record the rule touches, a hide at its true id resolves on every road and a pointer by the whole id meets its card, chain and twin alike', async () => {
    const found = [];
    for (const [row, power, kind, name] of S5ROWS) {
      const rec = await s5Made(power, kind, name);
      const card = kind === 'institution' ? rec.institutions.find((i) => i.name === name) : rec.powerStructure.factions.find((f) => f.faction === name);
      const words = `s5 row ${row} kilo`;
      card.description = words;
      const s = await serve(rec, writeShareVeil({}, [{ address: `field:${kind}:${card.id}:description`, hidden: true }]));
      for (const [l, v] of d2Roads(s)) if (said(v, [words]).length) found.push(`row ${row}: ${l}: the hidden words`);
      // a pointer by the whole id, through the one rule on the chain (the value before the mask beside it) and the twin
      const value = { ...rec, pointers: { a: card.id, b: [card.id, `${card.id} `] } };
      const hidden = [power];
      const masked = await served.q('select public._gallery_mask_strings($1::jsonb, $2::text[]) as r', [JSON.stringify(value), hidden]);
      const chainOut = (await served.q('select public._gallery_unseen_capture_ids($1::jsonb, $2::text[], $3::jsonb) as r', [JSON.stringify(masked[0].r), hidden, JSON.stringify(value)]))[0].r;
      const twinOut = unseenCaptureIds(clone(masked[0].r), hidden, clone(value));
      if (JSON.stringify(chainOut) !== JSON.stringify(twinOut)) found.push(`row ${row}: the twin differs`);
      const out = kind === 'institution' ? chainOut.institutions.find((i) => i.name !== 'Salt Exchange') : chainOut.powerStructure.factions.find((f) => f.faction !== 'Town Council' && f.hidden !== true);
      if (chainOut.pointers.a !== out.id || chainOut.pointers.b[0] !== out.id) found.push(`row ${row}: a pointer`);
      if (chainOut.pointers.b[1] !== `${card.id} `) found.push(`row ${row}: a string not the whole id`);
    }
    expect(found, 'by row and road').toEqual([]);
  }, 600_000);

  it('S5, the door\'s key on the chain: equal to the door\'s own key on every input', async () => {
    const { slugify } = await import('../../src/kernel/slugify.js');
    const door = (t) => slugify(t, { sep: '_' }); // events/mutateHelpers.js :: slugify, the door's own
    const lands = [];
    for (let c = 0; c <= 0x10ffff; c++) {
      if (c >= 0xd800 && c <= 0xdfff) continue;
      const ch = String.fromCodePoint(c);
      if (/[a-z0-9]/.test(ch.toLowerCase())) lands.push(ch);
    }
    expect(lands.filter((ch) => !/^[A-Za-z0-9]$/.test(ch)).map((ch) => ch.codePointAt(0).toString(16)), 'beyond Basic Latin').toEqual(['130', '212a']);
    const names = [
      ...lands, ...lands.map((ch) => `a${ch}b`), ...lands.map((ch) => `${ch} ${ch}`),
      ' ', '_', '-', '.', '\t', ' ', '  a  b  ', '__a__', '-a-', 'a.b', 'a　b', 'Ab\u2014Cd', 'x'.repeat(200), `${S5LONG} Hall`,
      '', 'Кровавый Круг', '中文', 'ıı', 'İİ', 'K K',
    ];
    const chain = (await served.q('select coalesce(array_agg(public._gallery_minted_key(t) order by o), \'{}\') as r from unnest($1::text[]) with ordinality as u(t, o)', [names]))[0].r;
    const off = names.map((t, i) => [t, chain[i], door(t)]).filter(([, a, b]) => a !== b);
    expect(off, 'the chain against the door').toEqual([]);
    expect(names.length).toBeGreaterThan(180);
  }, 600_000);
});

// ── THE POWERS' WANTS (SERVER-VEIL 29): NO READER'S RECORD CARRIES THE POWERS' WANTS ──────────────────────────────────────
/** A made town whose economy carries the powers' wants; a power hidden or none. */
const WANTS = ['grain', 'iron', 'salt'];
const WTOWN = (hidden, wants = true) => ({ ...TOWN(hidden), economicState: { prosperity: 'Moderate', ...(wants ? { factionWants: [...WANTS] } : {}) } });
/** Every path at which a value carries the field, at any depth. */
const wantsAt = (v, p = '', out = []) => {
  if (Array.isArray(v)) v.forEach((x, i) => wantsAt(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'factionWants') out.push(`${p}.${k}`); wantsAt(x, `${p}.${k}`, out); }
  return out;
};
/** A frozen copy as the maker's own writer takes it, and one held from a writer that kept the field. */
const WFROZEN = (rec, dm) => writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: dm }) });
const WHELD = (rec, dm) => { const snapshot = galleryPayloadFor(rec, { shareDm: dm }); snapshot.economicState = clone(rec.economicState); return writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot }); };
/** Every form a record is served in: [label, record, overrides, options]; the held copy is read where the chain reads it. */
const WFORMS = (dm, wants = true) => [
  ['no power hidden', WTOWN(false, wants), {}],
  ['a power hidden', WTOWN(true, wants), {}],
  ['a marked share', WTOWN(true, wants), writeShareVeil({}, [])],
  ['a share\'s frozen copy', WTOWN(true, wants), WFROZEN(WTOWN(true, wants), dm)],
  ['a narrated copy', WTOWN(true, wants), {}, { narrated: WTOWN(false, wants) }],
  ['a person revealed', WTOWN(true, wants), writeShareVeil({ npc_1: { revealDm: true } }, [])],
  ...(dm ? [] : [['a frozen copy held with the field', WTOWN(true, wants), WHELD(WTOWN(true, wants), false)]]),
];
/** Every road and both pages, the frozen copy as served. */
const wRoads = (s) => [...allRoads(s), ['the frozen copy served', s.gallery.gallery_member_overrides?.$veil?.snapshot ?? null],
  ['the link\'s overrides', s.link.gallery_member_overrides], ['the gallery page', s.pages[0]], ['the link page', s.pages[1]]];

describe('THE POWERS\' WANTS: no reader\'s record carries the powers\' wants', () => {
  it('the class: every road and both pages, in every form, Reveal DM off and on: no served record carries the field', async () => {
    const found = [];
    for (const dm of [false, true]) {
      for (const [label, rec, ov, opts] of WFORMS(dm)) {
        const s = await serve(rec, ov, { ...opts, dm });
        expect(s.imported, `${label}: the import serves the row`).toBeTruthy();
        for (const [road, v] of wRoads(s)) for (const at of wantsAt(v)) found.push(`Reveal DM ${dm}: ${label}: ${road}: ${at}`);
      }
    }
    expect(found, 'by form and road').toEqual([]);
  }, 600_000);

  it('what is served is what a town without the field is served, on every road, in every form, Reveal DM off and on', async () => {
    const differ = [];
    let compared = 0;
    for (const dm of [false, true]) {
      const without = WFORMS(dm, false);
      for (const [i, [label, rec, ov, opts]] of WFORMS(dm).entries()) {
        if (label === 'a frozen copy held with the field') continue; // its control is the copy frozen by the maker's writer
        const [a, b] = [await serve(rec, ov, { ...opts, dm }), await serve(without[i][1], without[i][2], { ...without[i][3], dm })];
        const ra = wRoads(a).slice(0, 6); const rb = wRoads(b).slice(0, 6);
        for (const [j, [road, v]] of ra.entries()) { compared += 1; if (JSON.stringify(v) !== JSON.stringify(rb[j][1])) differ.push(`Reveal DM ${dm}: ${label}: ${road}`); }
      }
    }
    expect(differ, 'by form and road').toEqual([]);
    expect(compared).toBe(72);
  }, 600_000);

  it('the control: the maker\'s own read of their own record keeps the field, and the stored row is untouched', async () => {
    const rec = WTOWN(true);
    const s = await serve(rec, WFROZEN(rec, false));
    // the maker's read under the row's own policy, with the hosted project's table grant (rolled back: the chain is shared)
    await chain.exec('begin'); await chain.exec('grant select on public.settlements to authenticated');
    await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${SERVED_OWNER}'`);
    let own;
    try { own = (await served.q('select data from public.settlements where public_slug = $1', [s.slug]))[0]?.data; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); await chain.exec('rollback'); }
    expect(own?.economicState?.factionWants, 'the maker\'s own read').toEqual(WANTS);
    expect(rec.economicState.factionWants, 'the record given').toEqual(WANTS);
  }, 600_000);

  it('the twin: the client\'s projection carries no field in either mode, a person revealed or none, and answers as the chain', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const found = [];
    for (const rec of [WTOWN(false), WTOWN(true)]) {
      for (const full of [false, true]) {
        for (const mo of [null, { npc_1: { revealDm: true } }]) {
          const twin = toPublicSafe(clone(rec), { full, memberOverrides: mo });
          for (const at of wantsAt(twin)) found.push(`full ${full}: ${JSON.stringify(mo)}: ${at}`);
          const chainOf = await sql(full ? 'select public._gallery_dm_full_json($1::jsonb) as r' : 'select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
          expect(twin.economicState, `full ${full}: the twin against the chain`).toEqual(chainOf.economicState);
        }
        for (const at of wantsAt(galleryPayloadFor(clone(rec), { shareDm: full }))) found.push(`the writer of a frozen copy, Reveal DM ${full}: ${at}`);
      }
    }
    expect(found, 'by mode').toEqual([]);
  }, 600_000);
});

// ── THE DOOR'S SPELLING (SERVER-VEIL 29, S5's reading): THE RECORD'S MASK MEETS A WITHHELD NAME IN THE SPELLING THE DOOR'S LABEL
// WRITES IT ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('THE DOOR\'S SPELLING: the record\'s mask meets a withheld name in the spelling the door\'s label writes it', () => {
  const DPOWER = 'Vesper_Cartel';
  const DFORMS = ['vesper cartel', 'vesper_cartel', 'vesper-cartel'];
  /** a town that withholds a power whose name holds the letter; a house and a person added by the maker's door; a person's field and a line of prose */
  const dMade = async (power = DPOWER) => {
    const town = { ...H5BTOWN(), thesis: `Saltford fears the ${power.replace(/_/g, ' ')}.`,
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 60, isGoverning: true }, { faction: power, category: 'criminal', power: 20 }] } };
    const rec = await h5bMade(town, [['ADD_INSTITUTION', `institution.${power} Hall`, { category: 'civic' }], ['ADD_NPC', `npc.${power} Envoy`, { role: 'envoy' }]], [power]);
    rec.npcs = rec.npcs.map((n) => (n.id === 'npc_1' ? { ...n, personality: `Owes the ${power.replace(/_/g, ' ')} a debt.`, goal: `Pay the ${power.replace(/_/g, ' ')}.` } : n));
    return rec;
  };
  const dHouse = (rec) => rec.institutions.find((i) => i.name !== 'Salt Exchange');
  /** a person revealed and a hide of the house's field, both written by the maker's screen */
  const dOv = (rec) => writeShareVeil({ npc_1: { revealDm: true } }, [{ address: `field:institution:${dHouse(rec).id}:description`, hidden: true }]);
  const dRoads = (s) => [...d2Roads(s), ['the gallery read\'s overrides', s.gallery.gallery_member_overrides], ['the link\'s overrides', s.link.gallery_member_overrides]];

  it('the class: a house\'s name, a person\'s field, a line of prose, a revealed person and a hide: no road, no page and no twin serves a form of the withheld name', async () => {
    const rec = await dMade();
    expect(dHouse(rec).name, 'the door\'s label respells the name').toBe('Vesper Cartel Hall');
    const ov = dOv(rec);
    // RE-POINTED TO BOTH HALVES (the chair's word of 00:19 UTC, A4, on S3): (i) a copy marked before 225, the old assertions letter
    // for letter; (ii) a copy a press took, the secret alone, in its own field, and no other withheld word
    const s = await serve(rec, ov, { before225: true });
    const twin = toPublicSafe(clone(rec), { memberOverrides: ov });
    const roads = [...dRoads(s), ['the twin', twin], ['the twin\'s overrides', unseenVeilAddresses(clone(ov), rec, toPublicSafe(clone(rec))).out]];
    expect(roads.map(([l, v]) => [l, said(v, DFORMS)]).filter(([, w]) => w.length), 'by road').toEqual([]);
    expect(s.gallery.data.npcs.find((n) => n.id === 'npc_1')?.goal, 'the person revealed').toBeTruthy();
    const p = await serve(rec, ov);
    expect([...dRoads(p)].map(([l, v]) => [l, said(v, DFORMS)]).filter(([, w]) => w.length), 'pressed, by road').toEqual([]);
    const one = p.gallery.data.npcs.find((n) => n.id === 'npc_1');
    expect(one?.secret, 'pressed: the secret alone, as the record holds it (this record holds none)').toEqual(rec.npcs.find((n) => n.id === 'npc_1')?.secret);
    expect(one?.name, 'pressed: the person stays').toBe('Mara Quell');
    expect(one?.goal, 'pressed: no other withheld word').toBeUndefined();
  }, 600_000);

  it('S5 holds for the row: the house\'s name is masked exactly where its id is, and the page\'s key of its served name is its served id', async () => {
    const { idOf } = await import('../../src/lib/entities.js');
    const rec = await dMade();
    const s = await serve(rec, {});
    const found = [];
    for (const [l, v] of [...d2Roads(s), ['the twin', toPublicSafe(clone(rec))]]) {
      const d = v?.settlement || v;
      const c = (d?.institutions || []).find((i) => i?.name !== 'Salt Exchange');
      if (!c) { found.push(`${l}: the record`); continue; }
      if (!c.name.includes('an unseen interest') || !c.id.includes('an_unseen_interest')) found.push(`${l}: ${c.name} / ${c.id}`);
      if (idOf({ name: c.name }, 'institution') !== c.id) found.push(`${l}: the page's key`);
    }
    expect(found, 'by road').toEqual([]);
  }, 600_000);

  it('the list: one on each side, the names and each name as the door writes it, equal chain and twin; a name without the letter hands the names as they are', async () => {
    const { doorSpeltNames } = await import('../../src/domain/display/publicSafe.js');
    for (const names of [[], ['Iron Hand'], ['Vesper_Cartel'], ['a_b_c', 'a b c'], ['Vesper_Cartel', 'Iron Hand', '_x_']]) {
      const chainOut = (await served.q('select public._gallery_door_spelt_names($1::text[]) as r', [names]))[0].r;
      expect(chainOut, JSON.stringify(names)).toEqual(doorSpeltNames(names));
      expect(doorSpeltNames(names).slice(0, names.length), 'the names first, as they are').toEqual(names);
    }
    expect(doorSpeltNames(['Iron Hand'])).toEqual(['Iron Hand']);
    expect(doorSpeltNames(['Vesper_Cartel'])).toEqual(['Vesper_Cartel', 'Vesper Cartel']);
  }, 600_000);
});

// ── ROW T (SERVER-VEIL 30): A TIE WITH A WITHHELD END IS WITHHELD WHOLE, ON THE CHAIN AND ON ITS CLIENT TWIN ALIKE, AND IT COMES
// BACK WHOLE WHEN THE MAKER LIFTS WHAT WITHHELD ITS END ─────────────────────────────────────────────────────────────────────
describe('ROW T: a tie with a withheld end is withheld whole, on the chain and on its client twin alike', () => {
  /** a made town: two withheld faces (a house's and a power's), two open people; a tie of every kind with a withheld end */
  const face = (id, name, kind, key) => ({ id, name, role: 'agent', title: 'the agent', institution: { kind, key, veiled: true } });
  const tie = (id, from, to, type, extra = {}) => ({ id, from, to, type, strength: 2, npc1Name: from, npc2Name: to, npc1Role: 'r1', npc2Role: 'r2',
    description: `${id} said`, tension: `${id} strain`, ...extra });
  const TTOWN = (lead = 'withheld') => ({
    ...TOWN(false),
    npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', institution: { kind: 'house', key: 'Salt Exchange', veiled: false } },
      { id: 'npc_2', name: 'Tob Lark', role: 'Miller' }, face('npc_3', 'Vel Cray', 'house', 'Black market'), face('npc_4', 'Ona Pike', 'power', POWER)],
    relationships: [tie('t1', 'npc_1', 'npc_2', 'ally'), tie('t2', 'npc_3', 'npc_1', 'rival'), tie('t3', 'npc_2', 'npc_3', 'enemy'),
      tie('t4', 'npc_3', 'npc_4', 'political'), tie('t5', 'npc_1', 'npc_4', 'respect'), tie('t6', 'npc_3', 'npc_1', 'patron_client', { covert: true, handler: true }),
      tie('t7', 'npc_2', 'npc_1', 'family')],
    prominentRelationship: { npc1: lead === 'withheld' ? 'Vel Cray' : 'Mara Quell', npc2: lead === 'withheld' ? 'Mara Quell' : 'Tob Lark', type: 'rival',
      full: 'the lead said', phrasing: 'the lead phrased', tension: 'the lead strain' },
  });
  const WITHHELD = new Set(['npc_3', 'npc_4']); const NAMES = new Set(['Vel Cray', 'Ona Pike']);
  const OPEN = ['t1', 't7'];
  /** the ties with a withheld end a value serves, at any depth, and a lead that names a withheld face */
  const withheldAt = (v, p = '', out = []) => {
    if (Array.isArray(v)) v.forEach((x, i) => withheldAt(x, `${p}[${i}]`, out));
    else if (v && typeof v === 'object') {
      if (WITHHELD.has(v.from) || WITHHELD.has(v.to)) out.push(`${p}: tie ${v.id}`);
      if (NAMES.has(v.npc1) || NAMES.has(v.npc2)) out.push(`${p}: the lead`);
      for (const [k, x] of Object.entries(v)) withheldAt(x, `${p}.${k}`, out);
    }
    return out;
  };
  const recOf = (v) => (v && !Array.isArray(v.relationships) && v.settlement ? v.settlement : v);
  /** a frozen copy as the maker's own writer takes it */
  const TFROZEN = (rec) => writeShareVeil({}, [], { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) });
  /** every form a record is served in, Reveal DM off */
  const TFORMS = (rec) => [
    ['plain', rec, {}], ['a marked share', rec, writeShareVeil({}, [])], ['a share\'s frozen copy', rec, TFROZEN(rec)],
    ['a narrated copy', rec, {}, { narrated: rec }],
    ['a withheld face revealed', rec, writeShareVeil({ npc_3: { revealDm: true }, npc_4: { revealDm: true } }, [])],
  ];
  const tRoads = (s) => [...allRoads(s), ['the frozen copy served', s.gallery.gallery_member_overrides?.$veil?.snapshot ?? null],
    ['the link\'s overrides', s.link.gallery_member_overrides], ['the gallery page', s.pages[0]], ['the link page', s.pages[1]]];

  it('the class: every road and both pages, in every form: no tie with a withheld end is served, nor a lead that names a withheld face', async () => {
    const found = [];
    for (const [label, rec, ov, opts] of TFORMS(TTOWN())) {
      const s = await serve(rec, ov, opts);
      expect(s.imported, `${label}: the import serves the row`).toBeTruthy();
      for (const [road, v] of tRoads(s)) for (const at of withheldAt(v)) found.push(`${label}: ${road}${at}`);
    }
    expect(found, 'by form and road').toEqual([]);
  }, 600_000);

  it('what is served is the open ties alone, each as before, so a count of ties agrees with the ties served; an open lead is served as before', async () => {
    const differ = [];
    for (const lead of ['withheld', 'open']) {
      for (const [label, rec, ov, opts] of TFORMS(TTOWN(lead))) {
        const s = await serve(rec, ov, opts);
        for (const [road, v] of tRoads(s).filter(([r]) => !/overrides/.test(r))) {
          const d = recOf(v);
          if (!d) continue;
          const ids = (d.relationships || []).map((r) => r.id);
          if (JSON.stringify(ids) !== JSON.stringify(OPEN)) differ.push(`${lead}: ${label}: ${road}: ${JSON.stringify(ids)}`);
          for (const r of d.relationships || []) if (r.description !== `${r.id} said` || 'tension' in r) differ.push(`${lead}: ${label}: ${road}: ${r.id} as served`); // its tension by UNIT 2's default
          const pr = d.prominentRelationship;
          if (lead === 'open' && !(pr && pr.full === 'the lead said' && pr.type === 'rival')) differ.push(`${lead}: ${label}: ${road}: the lead`);
        }
      }
    }
    expect(differ, 'by lead, form and road').toEqual([]);
  }, 600_000);

  it('the lift: the maker\'s Reveal DM serves every tie whole, a withheld end\'s included, with the lead, on the roads it serves', async () => {
    const rec = TTOWN();
    // UNIT 2's defaults are the veil's own, on every share: lifted here by the maker's curation, so the lift read is ROW T's
    const s = await serve(rec, writeShareVeil({}, [{ address: 'class:relationship:tension', hidden: false }, { address: 'card:relationship:t4', hidden: false }]), { dm: true });
    for (const [road, v] of [['the gallery read', s.gallery.data], ['the import', s.imported?.data], ['the gallery page', s.pages[0]]]) {
      const d = recOf(v);
      expect((d.relationships || []).map((r) => r.id), road).toEqual(['t1', 't2', 't3', 't4', 't5', 't6', 't7']);
      expect(d.relationships.find((r) => r.id === 't2'), road).toEqual(rec.relationships[1]);
      expect(d.prominentRelationship, road).toEqual(rec.prominentRelationship);
    }
  }, 600_000);

  it('the twin: the client answers as the chain in both modes, and the records the players\' page and its readers are cut from carry no such tie', async () => {
    const { playersRecordAtRest } = await import('../../src/domain/display/playersRecordAtRest.js');
    const { publicVeiledRecordOf } = await import('../../src/domain/display/publicSafe.js');
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    const found = [];
    for (const lead of ['withheld', 'open']) {
      const rec = TTOWN(lead);
      for (const full of [false, true]) {
        const twin = toPublicSafe(clone(rec), { full });
        const chainOf = await sql(full ? 'select public._gallery_dm_full_json($1::jsonb) as r' : 'select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
        expect(twin.relationships, `${lead}: full ${full}: the ties, twin against chain`).toEqual(chainOf.relationships);
        expect(twin.prominentRelationship, `${lead}: full ${full}: the lead, twin against chain`).toEqual(chainOf.prominentRelationship);
        if (!full) for (const at of withheldAt(twin)) found.push(`${lead}: the twin${at}`);
      }
      for (const [l, v] of [['the players\' record at rest', playersRecordAtRest(clone(rec))], ['the readers\' record', publicVeiledRecordOf(clone(rec))],
        ['the writer of a frozen copy', galleryPayloadFor(clone(rec), { shareDm: false })], ['a withheld face revealed', toPublicSafe(clone(rec), { memberOverrides: { npc_3: { revealDm: true } } })]]) {
        for (const at of withheldAt(v)) found.push(`${lead}: ${l}${at}`);
      }
    }
    expect(found, 'by lead and record').toEqual([]);
  }, 600_000);
});

// ── UNIT 2 (SERVER-VEIL 30; the owner's word of 2026-12-14, N-121 point 1 (a)): A TIE OF DEBT OR OF LEVERAGE, AND EVERY TIE'S LINE
// OF TENSION, REACH NO READER BY DEFAULT, ON THE CHAIN AND ON ITS CLIENT TWIN ALIKE, BY ANY ROAD; EACH COMES BACK WHOLE WHEN THE
// MAKER LIFTS IT ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('UNIT 2: a tie of debt or of leverage, and every tie\'s line of tension, reach no reader by default', () => {
  const words = (id) => ({ description: `${id} is what passes between them at the market`, tension: `${id} strains every market day of the year` });
  const tie = (id, from, to, type, typeName, extra = {}) => ({ id, from, to, type, typeName, strength: 2,
    npc1Name: from === 'npc_1' ? 'Mara Quell' : 'Tob Lark', npc2Name: to === 'npc_1' ? 'Mara Quell' : 'Tob Lark', ...words(id), ...extra });
  /** an open town: a tie of debt, of leverage, of rivalry and of mentoring; one of debt with a withheld end; the lead and the pressure sentence */
  const UTOWN = (lead = 'u1') => ({
    ...TOWN(false),
    npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve' }, { id: 'npc_2', name: 'Tob Lark', role: 'Miller' },
      { id: 'npc_3', name: 'Vel Cray', role: 'agent', institution: { kind: 'house', key: 'Black market', veiled: true } }],
    relationships: [tie('u1', 'npc_1', 'npc_2', 'debtor_creditor', 'Outstanding Debt'), tie('u2', 'npc_2', 'npc_1', 'political', 'Mutual Leverage'),
      tie('u3', 'npc_1', 'npc_2', 'rival', 'Professional Rivalry'), tie('u4', 'npc_2', 'npc_1', 'mentor_student', 'Mentor and Successor'),
      { ...tie('u5', 'npc_3', 'npc_1', 'debtor_creditor', 'Outstanding Debt'), npc1Name: 'Vel Cray' }],
    prominentRelationship: lead === 'u1'
      ? { npc1: 'Mara Quell', npc2: 'Tob Lark', type: 'Outstanding Debt', full: words('u1').description, phrasing: words('u1').tension, tension: words('u1').tension }
      : { npc1: 'Mara Quell', npc2: 'Tob Lark', type: 'Professional Rivalry', full: words('u3').description, phrasing: words('u3').tension, tension: words('u3').tension },
    pressureSentence: words('u3').tension,
  });
  const UFORMS = (rec, deltas = []) => [
    ['plain', rec, {}], ['a marked share', rec, writeShareVeil({}, deltas)],
    ['a share\'s frozen copy', rec, writeShareVeil({}, deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) })],
    ['a narrated copy', rec, writeShareVeil({}, deltas), { narrated: rec }],
    ['a person revealed', rec, writeShareVeil({ npc_1: { revealDm: true } }, deltas)],
  ].filter(([label]) => !deltas.length || label !== 'plain');
  const recOf = (v) => (v && !Array.isArray(v.relationships) && v.settlement ? v.settlement : v);
  const uRoads = (s) => [...allRoads(s), ['the gallery page', s.pages[0]], ['the link page', s.pages[1]]];
  /** what a road serves of the ties: each tie's id and whether it carries its tension; the lead's keys; the pressure sentence */
  const tiesOf = (v) => { const d = recOf(v); return d && { ties: (d.relationships || []).map((r) => `${r.id}${r.tension ? '+tension' : ''}`),
    lead: d.prominentRelationship ? Object.keys(d.prominentRelationship).sort().join(',') : null, pressure: 'pressureSentence' in d }; };
  /** each form on every road, against what it must serve */
  const expectServed = async (rec, deltas, want, dm) => {
    const found = [];
    for (const [label, r, ov, opts] of UFORMS(rec, deltas)) {
      const s = await serve(r, ov, { ...opts, dm });
      for (const [road, v] of uRoads(s)) { const got = tiesOf(v); if (JSON.stringify(got) !== JSON.stringify(want)) found.push(`${label}: ${road}: ${JSON.stringify(got)}`); }
    }
    return found;
  };

  it('the class: every road and both pages, in every form: no tie of debt or of leverage, no tie\'s line of tension, nor a lead or a pressure sentence that holds them; every other tie served', async () => {
    expect(await expectServed(UTOWN(), [], { ties: ['u3', 'u4'], lead: null, pressure: false }), 'the lead a tie of debt').toEqual([]);
    expect(await expectServed(UTOWN('u3'), [], { ties: ['u3', 'u4'], lead: 'full,npc1,npc2,type', pressure: false }), 'the lead a rivalry').toEqual([]);
  }, 600_000);

  it('the lift, tie by tie: a tie of debt comes back without its tension; its tension by its own eye; the master switch lifts every served tie\'s tension and brings back no hidden tie', async () => {
    const found = [
      ...await expectServed(UTOWN('u3'), [{ address: 'card:relationship:u1', hidden: false }], { ties: ['u1', 'u3', 'u4'], lead: 'full,npc1,npc2,type', pressure: false }),
      ...await expectServed(UTOWN('u3'), [{ address: 'card:relationship:u1', hidden: false }, { address: 'field:relationship:u1:tension', hidden: false }],
        { ties: ['u1+tension', 'u3', 'u4'], lead: 'full,npc1,npc2,type', pressure: false }),
      ...await expectServed(UTOWN('u3'), [{ address: 'class:relationship:tension', hidden: false }],
        { ties: ['u3+tension', 'u4+tension'], lead: 'full,npc1,npc2,phrasing,tension,type', pressure: true }),
    ];
    expect(found, 'by lift, form and road').toEqual([]);
  }, 600_000);

  it('ROW T outranks the eye: a tie with a withheld end stays withheld whatever its own eye says', async () => {
    const lifts = [{ address: 'card:relationship:u5', hidden: false }, { address: 'field:relationship:u5:tension', hidden: false }, { address: 'class:relationship:tension', hidden: false }];
    expect(await expectServed(UTOWN('u3'), lifts, { ties: ['u3+tension', 'u4+tension'], lead: 'full,npc1,npc2,phrasing,tension,type', pressure: true })).toEqual([]);
  }, 600_000);

  // RE-AIMED by the chair's ruling by message (E1 card by card): a card's hide wins over any opening inside it, and a tie
  // has no name, so a closed tie is not sent; every other tie reads as before
  it('a hide stored before on such a tie withholds more, never less: the tie leaves whole; on any other tie a card hide wins over the opening inside it', async () => {
    const found = [
      ...await expectServed(UTOWN('u3'), [{ address: 'class:relationship:tension', hidden: false }, { address: 'card:relationship:u1', hidden: true }],
        { ties: ['u3+tension', 'u4+tension'], lead: 'full,npc1,npc2,phrasing,tension,type', pressure: true }),
      ...await expectServed(UTOWN('u3'), [{ address: 'class:relationship:tension', hidden: false }, { address: 'card:relationship:u4', hidden: true }],
        { ties: ['u3+tension'], lead: 'full,npc1,npc2,phrasing,tension,type', pressure: true }),
    ];
    expect(found).toEqual([]);
  }, 600_000);

  it('the twin: the client\'s served copy is the chain\'s, by default and on each lift; the curate page draws the whole eye; Reveal DM and the maker\'s own record keep every tie', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const deltas of [[], [{ address: 'card:relationship:u1', hidden: false }], [{ address: 'class:relationship:tension', hidden: false }, { address: 'field:relationship:u3:tension', hidden: true }]]) {
      for (const lead of ['u1', 'u3']) {
        const rec = UTOWN(lead); const ov = writeShareVeil({}, deltas);
        const chainOut = await sql('select public._gallery_veil_fields(public._gallery_sanitize_public_json($1::jsonb), $1::jsonb, $2::jsonb, false) as r', [JSON.stringify(rec), JSON.stringify(ov)]);
        const twinOut = veilFieldsOf(toPublicSafe(clone(rec)), clone(rec), ov);
        const page = projectShareVeil(toPublicSafe(clone(rec)), ov);
        expect(tiesOf(twinOut), `${lead} ${JSON.stringify(deltas)}: the twin`).toEqual(tiesOf(chainOut));
        expect(tiesOf(page), `${lead} ${JSON.stringify(deltas)}: the page`).toEqual(tiesOf(chainOut));
      }
    }
    const model = curateModelFor(toPublicSafe(clone(UTOWN())), []);
    const ties = model.sections.find((x) => x.id === 'relationships').cards;
    expect(ties.filter((c) => c.whole).map((c) => [c.id, c.whole.hidden, c.whole.defaultHidden]), 'the whole eye').toEqual([['u1', true, true], ['u2', true, true]]);
    const dm = await serve(UTOWN(), writeShareVeil({}, []), { dm: true });
    expect(tiesOf(dm.gallery.data).ties, 'Reveal DM: the veil\'s defaults hold, as on every share').toEqual(['u3', 'u4']);
    const lifted = await serve(UTOWN(), writeShareVeil({}, ['u1', 'u2', 'u5'].map((id) => ({ address: `card:relationship:${id}`, hidden: false }))
      .concat([{ address: 'class:relationship:tension', hidden: false }])), { dm: true });
    for (const v of [lifted.gallery.data, lifted.pages[0]]) expect(tiesOf(v).ties, 'Reveal DM, each lifted by the maker').toEqual(['u1+tension', 'u2+tension', 'u3+tension', 'u4+tension', 'u5+tension']);
    expect(UTOWN().relationships.map((r) => r.id), 'the maker\'s own record').toEqual(['u1', 'u2', 'u3', 'u4', 'u5']);
  }, 600_000);
});
