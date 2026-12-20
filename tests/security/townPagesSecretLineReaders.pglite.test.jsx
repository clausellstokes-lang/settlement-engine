/**
 * THE SECRET'S LINE ON THE READERS' PAGES (THE CHAIR's yes of 17:47 UTC on 2026-12-19, SECURITY CLASS): the guarantee's third clause,
 * by label: A THING ADDED IS HELD BACK FROM READERS EXACTLY AS THE SAME THING FORGED IS HELD BACK. The person's editing page shows a
 * person's present secret on the maker's own page alone; the readers' pages and the preview draw no word of a secret, typed or
 * drawn. Built from the REAL answer (the migration chain through 225 under PGlite; the Gallery page, the players' page and both
 * previews, each read by the page's own function): a forged town, a secret typed through the door on an added person and one
 * typed over a born person's drawn secret, a born person's drawn secret left as it is, the page pressed with no hide written.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { fetchSharedPagePreview } from '../../src/lib/sharedPage.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';

const OWNER = '00000000-0000-0000-0000-00000000c5e1';
const T = '00000000-0000-0000-0000-00000000c5ea';
const TYPED_ON_ADDED = 'Keeps a second ledger of every debt the council forgave';
const TYPED_OVER_DRAWN = 'Buried a stranger under the smokehouse floor last winter';

let w;
let words;
beforeAll(async () => {
  let s = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'secret-line-readers-1', customContent: {} });
  const [over, kept] = s.npcs.filter((n) => typeof n.secret?.what === 'string' && n.secret.what.length > 20);
  const step = (change) => { const r = applyTownChange({ id: 's1', settlement: s }, change); expect(r.ok, r.code).toBe(true); s = r.town.settlement; return r; };
  const added = step({ kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' }).delta[0].thing.id;
  step({ kind: 'set-person-attribute', id: added, attribute: 'secret', typed: TYPED_ON_ADDED });
  step({ kind: 'set-person-attribute', id: over.id, attribute: 'secret', typed: TYPED_OVER_DRAWN });
  words = [TYPED_ON_ADDED, TYPED_OVER_DRAWN, kept.secret.what, over.secret.what];

  const { db } = await chainDb({ through: 225 });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, 'town', $4::jsonb, true)`, [T, OWNER, s.name, JSON.stringify(s)]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  w = {
    owner,
    press: () => owner('select public.update_shared_page($1)', [T]),
    pub: async () => (await q('select public_slug from public.settlements where id = $1', [T]))[0].public_slug,
    link: async () => (await q('select unlisted_slug from public.settlements where id = $1', [T]))[0].unlisted_slug,
    lay: async (ov) => owner('update public.settlements set gallery_member_overrides = $2::jsonb, gallery_share_dm = false where id = $1', [T, JSON.stringify(ov)]),
    record: async () => (await q('select data from public.settlements where id = $1', [T]))[0].data,
  };
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await anon('select * from public.get_gallery_dossier($1)', [args.dossier_slug]), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await anon('select public.get_unlisted_dossier($1) as d', [args.p_slug]))[0]?.d ?? null, error: null };
    if (fn === 'preview_shared_page') return { data: (await owner('select public.preview_shared_page($1, $2) as v', [args.target_id, args.way]))[0]?.v ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('the secret\'s line: no reader is sent a word of a secret, typed or drawn', () => {
  it('positive control: the maker\'s stored record holds every secret, typed and drawn', async () => {
    const stored = JSON.stringify(await w.record());
    for (const line of words.slice(0, 3)) expect(stored.includes(line), line).toBe(true);
  });

  it('the Gallery page, the players\' page and both previews carry no word of any of them', async () => {
    await w.lay(writeShareVeil({}, []));
    await w.owner('select public.publish_settlement($1)', [T]);
    await w.press();
    const roads = [['the Gallery page', await fetchPublicDossier(await w.pub())], ['its preview', await fetchSharedPagePreview(T, 'gallery')]];
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    await w.press();
    roads.push(['the players\' page', await fetchPartyLinkDossier(await w.link())], ['its preview (players)', await fetchSharedPagePreview(T, 'link')]);
    for (const [road, page] of roads) {
      expect(page?.settlement?.npcs?.length, `${road}: positive control, the people are drawn`).toBeGreaterThan(0);
      const sent = JSON.stringify(page);
      expect(words.filter((line) => sent.includes(line)), `${road}: a secret's words`).toEqual([]);
    }
  }, 240_000);
});
