/**
 * tests/security/chainEyePressWhole.pglite.test.js: the chain's third file after 226 (228), row S3, the database's half, on
 * the WHOLE chain (CHAIN 3, the twenty-fifth chair's order of 2026-12-21).
 *
 * THE GUARANTEE (S3): one eye press over several addresses lands whole or not at all. A press that is refused leaves the
 * row's hides as they stood, and both reads (the listed read and the players' read) serve what they served before it; a press
 * that lands closes every address it names on both reads.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002280';
const READER = '00000000-0000-0000-0000-000000002281';
const LISTED = '00000000-0000-0000-0000-00000000228a';
const PLAYERS = '00000000-0000-0000-0000-00000000228b';
const TOWN = {
  name: 'Wick Ford', tier: 'town',
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden' },
    { id: 'n2', name: 'Bo', role: 'Toll keeper CHAINBRAVO' },
    { id: 'n3', name: 'Cy', role: 'Ferry hand CHAINCHARLIE' },
  ],
};
const BO = `card:npc:${galleryMemberKey(TOWN.npcs[1])}`;
const CY = `card:npc:${galleryMemberKey(TOWN.npcs[2])}`;
const PRESS = 'select public.press_dossier_eyes($1, $2::text[], $3) as ov';
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));

let w;

beforeAll(async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set tier = 'premium' where id = any($1)`, [[OWNER, READER]]);
  for (const id of [LISTED, PLAYERS]) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
      values ($1, $2, 'Wick Ford', 'town', $3::jsonb, '{}'::jsonb, true)`, [id, OWNER, JSON.stringify(TOWN)]);
  }
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  await owner('select public.publish_settlement($1)', [LISTED]);
  await owner('select public.share_settlement_unlisted($1)', [PLAYERS]);
  const slug = (await q('select public_slug from public.settlements where id = $1', [LISTED]))[0].public_slug;
  const link = (await q('select unlisted_slug from public.settlements where id = $1', [PLAYERS]))[0].unlisted_slug;
  const roads = {
    listed: { id: LISTED, read: async () => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d ?? null },
    players: { id: PLAYERS, read: async () => (await anon('select public.get_unlisted_dossier($1) as d', [link]))[0]?.d ?? null },
  };
  const hides = async (id) => (await q('select gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0].ov;
  for (const r of Object.values(roads)) await owner('select public.update_shared_page($1)', [r.id]);
  w = { q, owner, reader, anon, tryIt, roads, hides };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('S3, the database\'s half: one eye press over several addresses lands whole or not at all', () => {
  it('PRESENCE: the press of several addresses stands, granted to a signed-in user alone', async () => {
    const rows = await w.q(`select has_function_privilege('authenticated', p.oid, 'execute') as authd,
        has_function_privilege('anon', p.oid, 'execute') as anon
      from pg_proc p where p.oid = 'public.press_dossier_eyes(uuid,text[],boolean)'::regprocedure`);
    expect(rows).toEqual([{ authd: true, anon: false }]);
  });

  for (const road of ['listed', 'players']) {
    it(`${road}: a press refused part way through its list writes nothing, and the read serves what it served`, async () => {
      const r = w.roads[road];
      const before = await w.hides(r.id);
      expect(said(await r.read(), ['CHAINBRAVO', 'CHAINCHARLIE']), 'positive control: both cards served').toEqual(['CHAINBRAVO', 'CHAINCHARLIE']);
      for (const list of [[BO, 'not an address'], [BO, CY, 'field:npc:x:name'], [BO, null]]) {
        const e = await w.tryIt(() => w.owner(PRESS, [r.id, list, true]));
        expect(String(e?.message), JSON.stringify(list)).toMatch(/An eye is/);
        expect(await w.hides(r.id), JSON.stringify(list)).toEqual(before);
        expect(said(await r.read(), ['CHAINBRAVO', 'CHAINCHARLIE']), JSON.stringify(list)).toEqual(['CHAINBRAVO', 'CHAINCHARLIE']);
      }
    });

    it(`${road}: a press that lands closes every address it names, on the read, with no press of the page`, async () => {
      const r = w.roads[road];
      const ov = (await w.owner(PRESS, [r.id, [BO, CY], true]))[0].ov;
      expect(ov).toEqual(await w.hides(r.id));
      expect(said(await r.read(), ['CHAINBRAVO', 'CHAINCHARLIE'])).toEqual([]);
      // the same press twice changes nothing (never a toggle)
      expect((await w.owner(PRESS, [r.id, [BO, CY], true]))[0].ov).toEqual(ov);
      // opened whole: both cards the last press sent are sent again, and nothing of the list stays closed
      const open = (await w.owner(PRESS, [r.id, [BO, CY], false]))[0].ov;
      expect(open).toEqual(await w.hides(r.id));
      expect(said(await r.read(), ['CHAINBRAVO', 'CHAINCHARLIE'])).toEqual(['CHAINBRAVO', 'CHAINCHARLIE']);
    });
  }

  it('only the maker presses: another account and a visitor write nothing', async () => {
    const before = await w.hides(LISTED);
    expect(String((await w.tryIt(() => w.reader(PRESS, [LISTED, [BO], true])))?.message)).toMatch(/not owned/);
    expect(String((await w.tryIt(() => w.anon(PRESS, [LISTED, [BO], true])))?.message)).toMatch(/permission denied|not authenticated/);
    expect(await w.hides(LISTED)).toEqual(before);
  });

  it('an empty list and a closed of null are refused', async () => {
    const before = await w.hides(LISTED);
    for (const [list, closed] of [[[], true], [[BO], null], [null, true]]) {
      expect(String((await w.tryIt(() => w.owner(PRESS, [LISTED, list, closed])))?.message), JSON.stringify([list, closed])).toMatch(/An eye is/);
    }
    expect(await w.hides(LISTED)).toEqual(before);
  });
});
