/** @vitest-environment jsdom */
/**
 * tests/security/peopleLinesHides.pglite.test.jsx : THE LINES' HIDES AT SERVE TIME (PLAYERS GAIN BUILD 2, unit 1; N-126
 * point 3 (f); migration 217, its (22)).
 *
 * WHAT IS GUARANTEED, by label:
 *   L1  A LINE THE SHARE HIDES REACHES NO READER'S RECORD: an entry of the stamp's site `people:lines` is served without its
 *       roots' line where that card's `roots` part is hidden (its own eye, or the class switch without the card's
 *       exception), and without its bond's line where that card's `bond` part is hidden; an entry left with neither line
 *       is not served. On every road and in every form, on the chain and on its client twin alike.
 *   L2  D-PAIR: A CARD'S BOND'S LINE IS WITHHELD WHERE ITS OWN EYE IS CLOSED OR THE EYE OF ANY CARD IT NAMES IS CLOSED; a
 *       card's whole hide (the maker's per-person entry) closes both its eyes.
 *   L3  SHOWN BY DEFAULT, and A SHARE STORED BEFORE THE BUILD READS AS BEFORE: with no hide of a line, every entry is served
 *       as stored.
 *
 * The arms run the real writers (the export's own veil writer) through the LOCAL PGlite chain as anon, on the gallery
 * road, the party link's road, the map's member and the import, and through the production door (fetchPublicDossier,
 * fetchPartyLinkDossier). THE TWIN: the chain against the client module and the page on every case.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { galleryPayloadFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { veilFieldsOf } from '../../src/domain/display/unseenCaptureIds.js';
import { PUBLIC_PROSE_LAW, PUBLIC_PROSE_VERSION } from '../../src/domain/display/publicProse.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const AT = '2026-01-01T00:00:00.000Z';
const SITE = 'people:lines';
const LINES = [
  { id: 'npc_1', roots: 'Born and raised here.', bond: 'Married to Tob Lark.', with: ['npc_2'] },
  { id: 'npc_2', roots: 'Local born.', bond: 'Married to Mara Quell.', with: ['npc_1'] },
  { id: 'npc_3', roots: 'Came here young, forty-two years ago.', bond: 'Courting.' },
  { id: 'npc_4', roots: 'Of an old family here.' },
];
/** a town whose stamp carries the lines' site */
const LTOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' }] },
  conflicts: [], institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve' }, { id: 'npc_2', name: 'Tob Lark', role: 'Miller' },
    { id: 'npc_3', name: 'Vel Cray', role: 'Weaver' }, { id: 'npc_4', name: 'Hob Tanner', role: 'Tanner' }],
  publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: { [SITE]: clone(LINES) } },
});

const READER = '00000000-0000-0000-0000-0000000219c2';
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

/** The town written with the maker's overrides, read on every road as anon. */
async function serve(rec, overrides, { narrated } = {}) {
  const r = await served.roads(rec, [], narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d);
  const pages = [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
  await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
  let imported;
  try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  const member = (map?.members || []).find((m) => m.public_slug === slug) || r.member;
  return [['the gallery read', gallery.data], ['the link', link.dossier], ['the map\'s member', member?.settlement], ['the import', imported?.data],
    ['the gallery page', pages[0]], ['the link page', pages[1]]];
}

const recOf = (v) => (v && !v.publicProse && v.settlement ? v.settlement : v);
/** what a record serves of the site: each entry's id and the keys it keeps */
const linesOf = (v) => (recOf(v)?.publicProse?.blocks?.[SITE] || []).map((e) => `${e.id}:${['roots', 'bond', 'with'].filter((k) => k in e).join(',')}`);
const FORMS = (rec, deltas, members = {}) => [
  ['a marked share', writeShareVeil(members, deltas)],
  ['a share\'s frozen copy', writeShareVeil(members, deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) })],
  ['a narrated copy', writeShareVeil(members, deltas), { narrated: rec }],
  ['a person revealed', writeShareVeil({ ...members, npc_3: { revealDm: true } }, deltas)],
];
/** each form on every road, against what it must serve */
const expectServed = async (deltas, want, members = {}) => {
  const found = [];
  const rec = LTOWN();
  for (const [label, ov, opts] of FORMS(rec, deltas, members)) {
    for (const [road, v] of await serve(rec, ov, opts)) {
      const got = linesOf(v);
      if (JSON.stringify(got) !== JSON.stringify(want)) found.push(`${label}: ${road}: ${JSON.stringify(got)}`);
    }
  }
  return found;
};
const WHOLE = ['npc_1:roots,bond,with', 'npc_2:roots,bond,with', 'npc_3:roots,bond', 'npc_4:roots'];
const hide = (address, hidden = true) => ({ address, hidden });
/** the delta sets of L1 and L2, each with what every road must serve */
const CASES = [
  [[hide('field:npc:npc_4:roots'), hide('field:npc:npc_3:bond')], [], ['npc_1:roots,bond,with', 'npc_2:roots,bond,with', 'npc_3:roots']],
  [[hide('class:npc:roots'), hide('field:npc:npc_2:roots', false)], [], ['npc_1:bond,with', 'npc_2:roots,bond,with', 'npc_3:bond']],
  [[hide('field:npc:npc_1:bond')], [], ['npc_1:roots', 'npc_2:roots', 'npc_3:roots,bond', 'npc_4:roots']],
  [[], [['npc_2', { revealDm: false }]], ['npc_1:roots', 'npc_3:roots,bond', 'npc_4:roots']],
];

describe('THE LINES\' HIDES AT SERVE TIME: a line the share hides reaches no reader, on the chain and on its client twin alike', () => {
  it('L3: shown by default, and a share stored before the build reads as before: every entry served as stored, on every road and in every form', async () => {
    const found = [
      ...await expectServed([], WHOLE),
      ...await expectServed([hide('class:npc:secret', false), hide('field:npc:npc_1:personality')], WHOLE, { npc_4: { revealDm: true } }),
    ];
    expect(found, 'by form and road').toEqual([]);
  }, 600_000);

  it('L1: the roots\' line and the bond\'s line each leave by their card\'s own eye or by the class switch, the card\'s exception kept; an entry with neither leaves', async () => {
    const found = [];
    for (const [deltas, members, want] of CASES.slice(0, 2)) found.push(...await expectServed(deltas, want, Object.fromEntries(members)));
    expect(found, 'by form and road').toEqual([]);
  }, 600_000);

  it('L2, D-PAIR: a bond\'s line leaves where its own eye or the eye of any card it names is closed; a card\'s whole hide closes both its eyes', async () => {
    const found = [];
    for (const [deltas, members, want] of CASES.slice(2)) found.push(...await expectServed(deltas, want, Object.fromEntries(members)));
    expect(found, 'by form and road').toEqual([]);
  }, 600_000);

  it('the twin: the client module and the page answer as the chain on every case; the maker\'s own record keeps every line', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const [deltas, members, want] of [[[], [], WHOLE], ...CASES]) {
      const rec = LTOWN(); const ov = writeShareVeil(Object.fromEntries(members), deltas);
      const chainOut = await sql('select public._gallery_veil_fields(public._gallery_sanitize_public_json($1::jsonb), $1::jsonb, $2::jsonb, false) as r', [JSON.stringify(rec), JSON.stringify(ov)]);
      expect(linesOf(chainOut), `${JSON.stringify(deltas)}: the chain`).toEqual(want);
      expect(linesOf(veilFieldsOf(toPublicSafe(clone(rec)), clone(rec), ov)), `${JSON.stringify(deltas)}: the twin`).toEqual(want);
      expect(linesOf(projectShareVeil(toPublicSafe(clone(rec)), ov)), `${JSON.stringify(deltas)}: the page`).toEqual(want);
    }
    expect(linesOf(LTOWN()), 'the maker\'s own record').toEqual(WHOLE);
  }, 600_000);
});
