/**
 * tests/security/chainPressRetiresStale.pglite.test.js: the chain's third file after 226 (228), row S7, the database's half,
 * on the WHOLE chain (CHAIN 3, the twenty-fifth chair's order of 2026-12-21).
 *
 * THE GUARANTEE (S7): at the press, a hide at an address that no copy holds any longer is taken away; never one that a copy
 * still holds, whether the copy holds the card under its true id or under the id the page draws it by. Both reads (the listed
 * read and the players' read) serve no card the maker hid, before the press and after it.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { CARD_KINDS, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002282';
const LISTED = '00000000-0000-0000-0000-00000000228c';
const PLAYERS = '00000000-0000-0000-0000-00000000228d';
const RISING = { name: 'The Black Hand Squeeze', description: 'RISINGWORDS' };
const TOWN = {
  name: 'Stale Ford', tier: 'town',
  powerStructure: {
    factions: [
      { faction: 'Elder Council', power: 60, description: 'COUNCILWORDS' },
      { faction: 'Old Guild', power: 30, description: 'GUILDWORDS' },
      { faction: 'Black Hand', power: 20, hidden: true },
    ],
  },
  history: { currentTensions: [RISING] },
};
const RENAMED = JSON.parse(JSON.stringify(TOWN));
RENAMED.powerStructure.factions[1].faction = 'New Guild';
const OLD = `card:faction:${CARD_KINDS.faction.idOf(TOWN.powerStructure.factions[1])}`;
const NEW = `card:faction:${CARD_KINDS.faction.idOf(RENAMED.powerStructure.factions[1])}`;
const RISING_TRUE = `card:tension:${CARD_KINDS.tension.idOf(RISING)}`;
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));
const addresses = (ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address).sort();

let w;

beforeAll(async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  for (const id of [LISTED, PLAYERS]) {
    await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
      values ($1, $2, 'Stale Ford', 'town', $3::jsonb, '{}'::jsonb, true)`, [id, OWNER, JSON.stringify(TOWN)]);
  }
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  await owner('select public.publish_settlement($1)', [LISTED]);
  await owner('select public.share_settlement_unlisted($1)', [PLAYERS]);
  const slug = (await q('select public_slug from public.settlements where id = $1', [LISTED]))[0].public_slug;
  const link = (await q('select unlisted_slug from public.settlements where id = $1', [PLAYERS]))[0].unlisted_slug;
  const roads = {
    listed: { id: LISTED, read: async () => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d?.data ?? null },
    players: { id: PLAYERS, read: async () => (await anon('select public.get_unlisted_dossier($1) as d', [link]))[0]?.d?.dossier ?? null },
  };
  const press = (id) => owner('select public.update_shared_page($1)', [id]);
  const hides = async (id) => (await q('select gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0].ov;
  const setHides = (id, list) => q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
    [id, JSON.stringify(writeShareVeil({}, list.map((address) => ({ address, hidden: true }))))]);
  for (const r of Object.values(roads)) await press(r.id);
  w = { q, owner, roads, press, hides, setHides };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('S7, the database\'s half: at the press a hide no copy holds is taken away, and never one a copy holds', () => {
  for (const road of ['listed', 'players']) {
    it(`${road}: a tension named for a hidden power is drawn under an id that is not its true id (the measure the next cases stand on)`, async () => {
      const served = await w.roads[road].read();
      const events = served?.history?.currentTensions ?? [];
      expect(events.length, 'positive control: the tension is served').toBe(1);
      expect(said(served, ['RISINGWORDS', 'GUILDWORDS'])).toEqual(['RISINGWORDS', 'GUILDWORDS']);
      const drawn = `card:tension:${CARD_KINDS.tension.idOf(events[0])}`;
      expect(drawn).not.toBe(RISING_TRUE);
      w.roads[road].drawn = drawn;
    });

    it(`${road}: a power renamed and pressed: the hide at its old address is taken away, the new one stays, and every held hide stays`, async () => {
      const r = w.roads[road];
      await w.setHides(r.id, [OLD, r.drawn, RISING_TRUE]);
      await w.press(r.id);
      expect(said(await r.read(), ['GUILDWORDS', 'RISINGWORDS']), 'hidden before the rename').toEqual([]);
      // the rename, its hide carried to the new address as the page carries it
      await w.owner('update public.settlements set data = $2::jsonb where id = $1', [r.id, JSON.stringify(RENAMED)]);
      await w.setHides(r.id, [OLD, r.drawn, RISING_TRUE, NEW]);
      expect(said(await r.read(), ['GUILDWORDS', 'RISINGWORDS']), 'between the save and the press').toEqual([]);
      await w.press(r.id);
      expect(addresses(await w.hides(r.id))).toEqual([NEW, r.drawn, RISING_TRUE].sort());
      // the copy keeps the hides as they stand after the press
      expect(addresses((await w.q("select shared_copy -> 'gallery_member_overrides' as ov from public.settlements where id = $1", [r.id]))[0].ov))
        .toEqual([NEW, r.drawn, RISING_TRUE].sort());
      expect(said(await r.read(), ['GUILDWORDS', 'RISINGWORDS']), 'after the press').toEqual([]);
    });

    it(`${road}: narration off at the press that retires, then on at the next: the narrated card is not served`, async () => {
      const r = w.roads[road];
      // the narrated copy still names the power by its old name, with words of its own; the record alone is renamed
      const told = JSON.parse(JSON.stringify(TOWN));
      told.powerStructure.factions[1].description = 'NARRATEDGUILD';
      await w.q(`update public.settlements set data = $2::jsonb, ai_data = jsonb_build_object('aiSettlement', $3::jsonb),
        gallery_share_narrated = false where id = $1`, [r.id, JSON.stringify(RENAMED), JSON.stringify(told)]);
      await w.setHides(r.id, [OLD, NEW]);
      await w.press(r.id);
      await w.q('update public.settlements set gallery_share_narrated = true where id = $1', [r.id]);
      await w.press(r.id);
      expect(said(await r.read(), ['NARRATEDGUILD', 'GUILDWORDS'])).toEqual([]);
      expect(addresses(await w.hides(r.id))).toEqual(expect.arrayContaining([OLD, NEW]));
      // put back as it stood for the cases after
      await w.q('update public.settlements set ai_data = null, gallery_share_narrated = false where id = $1', [r.id]);
      await w.setHides(r.id, [NEW, r.drawn, RISING_TRUE]);
      await w.press(r.id);
    });

    it(`${road}: a press with no rename takes no hide away`, async () => {
      const r = w.roads[road];
      const before = addresses(await w.hides(r.id));
      await w.press(r.id);
      expect(addresses(await w.hides(r.id))).toEqual(before);
    });
  }
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
