/**
 * THE CONNECTION ROW ON THE READERS' PAGES ((PC), the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, opened at 17:25 UTC):
 * the guarantee's third clause, by label: A THING ADDED IS HELD BACK FROM READERS EXACTLY AS THE SAME THING FORGED IS HELD BACK.
 * Built from the REAL answer of the readers' doors and of the preview (the whole migration chain under PGlite through 225, each
 * read the page's own: `src/lib/gallery.js`, `src/lib/sharedPage.js`), never a hand-made answer: people added through the door
 * to a forged town, the maker's hides laid, the page pressed. HELD on the Gallery page, the players' page and both previews: a
 * person the maker hides is on no row, with no count and no plural; a person added to a veiled institution is on no row; the
 * institution's people eye drops them all; a person shown stands on the row after the face.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { chainDb } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), getSession: async () => ({ data: { session: null } }) } },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { fetchSharedPagePreview } from '../../src/lib/sharedPage.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { cardInstitutionVeilOf } from '../../src/domain/people/cardPowers.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { InstitutionsTab, institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const OWNER = '00000000-0000-0000-0000-00000000c0a1';
const T = '00000000-0000-0000-0000-00000000c0aa';
const SHOWN = 'Ada Connor';
const HIDDEN = ['Bram Holt', 'Dara Vane'];
const VEILED = 'Cora Weir';

/** The rows a page draws: each house's row words (InstitutionsTab drawn from the record the page holds) and the row helper's people. */
function rowsOf(settlement) {
  const html = renderToStaticMarkup(<InstitutionsTab settlement={settlement} publicDossier />);
  const rows = [...html.matchAll(/data-testid="institution-face"[^>]*>(.*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replaceAll('&#x27;', "'")); // the markup writes a name's apostrophe as a sign of its own
  const people = institutionsWithServices(settlement, { audience: 'player' }).flatMap((e) => [e.face, ...(e.connections || [])].filter(Boolean).map((c) => String(c.name)));
  return { rows, people };
}

let w;
let houses;
let town;
beforeAll(async () => {
  // THE TOWN: forged, then people added through the door by the maker: one shown and one hidden on a public house, one hidden
  // alone on a second public house, one on a veiled house where the town has one
  // RE-KEYED 2026-12-23 from connections-readers-1 (d4c98b156a, the cultures: the second house's face there is "Danladi", and six others are "son of
  // Danladi", so a row could not be told by the face's name) to the lowest connections-readers-# whose second face's name stands in no other person's
  const forged = generateSettlementPipeline({ settType: 'city' }, null, { seed: 'connections-readers-0', customContent: {} });
  const faceOf = (s, i) => s.npcs.find((n) => n.institution?.kind === 'house' && n.institution.key === i.name);
  const pub = forged.institutions.filter((i) => faceOf(forged, i) && cardInstitutionVeilOf(faceOf(forged, i)) === 'public');
  const veiled = forged.institutions.find((i) => faceOf(forged, i) && cardInstitutionVeilOf(faceOf(forged, i)) === 'veiled') || null;
  houses = { p: pub[0], q: pub[1], v: veiled };
  const second = String(faceOf(forged, houses.q).name);
  expect(forged.npcs.filter((n) => String(n.name).includes(second)).map((n) => n.name), 'premise: the second house\'s face is told by a name no other person\'s holds').toEqual([second]);
  let s = forged;
  for (const [house, name] of [[houses.p, SHOWN], [houses.p, HIDDEN[0]], [houses.q, HIDDEN[1]], ...(veiled ? [[veiled, VEILED]] : [])]) {
    const r = applyTownChange({ id: 's1', settlement: s }, { kind: 'add-person', role: faceOf(s, house).institution.title, institution: house.name, name });
    expect(r.ok, r.code).toBe(true);
    s = r.town.settlement;
  }
  town = s;

  const { db } = await chainDb({ through: 225 });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, 'city', $4::jsonb, true)`,
    [T, OWNER, town.name, JSON.stringify(town)]);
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
  };
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await anon('select * from public.get_gallery_dossier($1)', [args.dossier_slug]), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await anon('select public.get_unlisted_dossier($1) as d', [args.p_slug]))[0]?.d ?? null, error: null };
    if (fn === 'preview_shared_page') return { data: (await owner('select public.preview_shared_page($1, $2) as v', [args.target_id, args.way]))[0]?.v ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);

/** Every reader's road after a press: the Gallery page, its preview, the players' page, its preview. */
async function readersAfter(ov) {
  await w.lay(ov);
  // the Gallery's way (a listed share), then the players' way (the party link), each pressed
  await w.owner('select public.publish_settlement($1)', [T]);
  await w.press();
  const gallery = await fetchPublicDossier(await w.pub());
  const galleryPreview = await fetchSharedPagePreview(T, 'gallery');
  await w.owner('select public.share_settlement_unlisted($1)', [T]);
  await w.press();
  const players = await fetchPartyLinkDossier(await w.link());
  const playersPreview = await fetchSharedPagePreview(T, 'link');
  return [['the Gallery page', gallery], ['its preview', galleryPreview], ['the players\' page', players], ['its preview (players)', playersPreview]]
    .map(([road, page]) => { expect(page?.settlement?.npcs?.length, `${road}: positive control, the people are drawn`).toBeGreaterThan(0); return [road, page.settlement]; });
}
const hides = (names) => names.map((name) => ({ address: `card:npc:${galleryMemberKey(town.npcs.find((n) => n.name === name))}`, hidden: true }));

describe('(PC) the readers\' side, from the real answer', () => {
  it('positive control: on the maker\'s record every added person stands on a row', () => {
    expect(houses.v, 'the town holds a veiled house with a face').toBeTruthy();
    const { people } = rowsOf(town);
    for (const name of [SHOWN, ...HIDDEN]) expect(people, name).toContain(name);
  });

  it('a person the maker hides is on no row, with no count and no plural; a person shown stands after the face; a veiled house\'s newcomer on no row', async () => {
    for (const [road, settlement] of await readersAfter(writeShareVeil({}, hides(HIDDEN)))) {
      const { rows, people } = rowsOf(settlement);
      expect(rows.length, `${road}: positive control, rows are drawn`).toBeGreaterThan(3);
      for (const name of [...HIDDEN, VEILED]) {
        expectAbsentWithAnchor(people, name, SHOWN, `${road}: ${name} in the rows' people`);
        expect(rows.filter((r) => r.includes(name)), `${road}: ${name} on a row`).toEqual([]);
      }
      const rowP = rows.filter((r) => r.includes(SHOWN));
      expect(rowP, `${road}: the shown person after the face`).toEqual([expect.stringMatching(new RegExp(`^Connections: .+, [^,]*${SHOWN}$`))]);
      // the second house holds its face and a hidden newcomer alone: one person, "Connection:"
      const face = institutionsWithServices(settlement, { audience: 'player' }).find((e) => e.inst.name === houses.q.name);
      expect(face?.connections, `${road}: no count of the hidden person`).toEqual([]);
      expect(rows.filter((r) => r.includes(String(face.face.name))), `${road}: no plural`).toEqual([expect.stringMatching(/^Connection: /)]);
    }
  }, 240_000);

  it('the institution\'s people eye drops them all, the face and every newcomer', async () => {
    const id = CARD_KINDS.institution.idOf(houses.p);
    for (const [road, settlement] of await readersAfter(writeShareVeil({}, [{ address: `field:institution:${id}:people`, hidden: true }]))) {
      const entry = institutionsWithServices(settlement, { audience: 'player' }).find((e) => e.inst.name === houses.p.name);
      expect(entry, `${road}: positive control, the house stands`).toBeTruthy();
      expect([entry.face, ...entry.connections].filter(Boolean), `${road}: nobody on its row`).toEqual([]);
      expect(rowsOf(settlement).rows.filter((r) => r.includes(SHOWN)), road).toEqual([]);
    }
  }, 240_000);
});
