/**
 * tests/security/chainPowerFieldEye.pglite.test.js: the chain's third file after 226 (228), row P2, on the WHOLE chain (CHAIN 3,
 * the twenty-fifth chair's order of 2026-12-21).
 *
 * THE GUARANTEE (P2): a hide at a power's field address is taken by the eye door as a card's is (and by the press of several
 * addresses alike): closed, the field is served by neither read (the listed read and the players' read) while the rest of the
 * power's card is; the same call twice changes nothing; opened, the hide is written away. A field address of any other kind is
 * refused as before.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { CARD_KINDS, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { SET_EYE_FUNCTION } from '../../src/lib/dossierEdits.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002283';
const LISTED = '00000000-0000-0000-0000-00000000228e';
const PLAYERS = '00000000-0000-0000-0000-00000000228f';
const GUILD = { faction: 'Old Guild', power: 30, description: 'GUILDWORDS', goals: ['GUILDGOAL'] };
const TOWN = {
  name: 'Field Ford', tier: 'town',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60, description: 'COUNCILWORDS' }, GUILD] },
  history: { historicalEvents: [{ name: 'The Flood', description: 'FLOODWORDS' }] },
};
const GUILD_ID = CARD_KINDS.faction.idOf(GUILD);
const DESC = `field:faction:${GUILD_ID}:description`;
const GOALS = `field:faction:${GUILD_ID}:goals`;
const ONE = `select public.${SET_EYE_FUNCTION}($1, $2, $3) as ov`;
const MANY = 'select public.press_dossier_eyes($1, $2::text[], $3) as ov';
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));
const hidden = (ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address).sort();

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
      values ($1, $2, 'Field Ford', 'town', $3::jsonb, '{}'::jsonb, true)`, [id, OWNER, JSON.stringify(TOWN)]);
  }
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  await owner('select public.publish_settlement($1)', [LISTED]);
  await owner('select public.share_settlement_unlisted($1)', [PLAYERS]);
  const slug = (await q('select public_slug from public.settlements where id = $1', [LISTED]))[0].public_slug;
  const link = (await q('select unlisted_slug from public.settlements where id = $1', [PLAYERS]))[0].unlisted_slug;
  const roads = {
    listed: { id: LISTED, read: async () => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d?.data ?? null },
    players: { id: PLAYERS, read: async () => (await anon('select public.get_unlisted_dossier($1) as d', [link]))[0]?.d?.dossier ?? null },
  };
  const hides = async (id) => (await q('select gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0].ov;
  for (const r of Object.values(roads)) await owner('select public.update_shared_page($1)', [r.id]);
  w = { owner, tryIt, roads, hides };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('P2: a hide at a power\'s field address is taken by the eye door as a card\'s is', () => {
  for (const road of ['listed', 'players']) {
    it(`${road}: one eye at a power's field: closed, the field leaves the read and the card stays; twice changes nothing; opened, written away`, async () => {
      const r = w.roads[road];
      expect(said(await r.read(), ['GUILDWORDS', 'GUILDGOAL', 'Old Guild']), 'positive control').toEqual(['GUILDWORDS', 'GUILDGOAL', 'Old Guild']);
      const ov = (await w.owner(ONE, [r.id, DESC, true]))[0].ov;
      expect(hidden(ov)).toEqual([DESC]);
      expect(ov).toEqual(await w.hides(r.id));
      expect(said(await r.read(), ['GUILDWORDS', 'GUILDGOAL', 'Old Guild'])).toEqual(['GUILDGOAL', 'Old Guild']);
      expect((await w.owner(ONE, [r.id, DESC, true]))[0].ov).toEqual(ov);
      const open = (await w.owner(ONE, [r.id, DESC, false]))[0].ov;
      expect(hidden(open)).toEqual([]);
    });

    it(`${road}: the press of several addresses takes a power's fields whole`, async () => {
      const r = w.roads[road];
      const ov = (await w.owner(MANY, [r.id, [DESC, GOALS], true]))[0].ov;
      expect(hidden(ov)).toEqual([DESC, GOALS].sort());
      expect(said(await r.read(), ['GUILDWORDS', 'GUILDGOAL', 'Old Guild'])).toEqual(['Old Guild']);
      expect(hidden((await w.owner(MANY, [r.id, [DESC, GOALS], false]))[0].ov)).toEqual([]);
    });
  }

  for (const road of ['listed', 'players']) {
    it(`${road}: S1's late field hide carries: a power's field hidden at its old address after a rename is hidden where it is now`, async () => {
      const r = w.roads[road];
      const next = JSON.parse(JSON.stringify(TOWN));
      applyFactionRenameToSettlement(next, 'Old Guild', 'New Guild', { storeKind: true, keepFormer: true });
      await w.owner('update public.settlements set data = $2::jsonb where id = $1', [r.id, JSON.stringify(next)]);
      const now = `field:faction:${CARD_KINDS.faction.idOf(next.powerStructure.factions[1])}:description`;
      const ov = (await w.owner(ONE, [r.id, DESC, true]))[0].ov;
      expect(hidden(ov)).toEqual(expect.arrayContaining([DESC, now]));
      expect(said(await r.read(), ['GUILDWORDS']), 'before the press').toEqual([]);
      await w.owner('select public.update_shared_page($1)', [r.id]);
      expect(said(await r.read(), ['GUILDWORDS', 'New Guild', 'GUILDGOAL']), 'after the press').toEqual(['New Guild', 'GUILDGOAL']);
    });
  }

  it('a field address of any other kind, and a power field the kind does not list, are refused as before', async () => {
    const before = await w.hides(LISTED);
    const flood = `field:event:${CARD_KINDS.event.idOf(TOWN.history.historicalEvents[0])}:description`;
    for (const a of [flood, `field:faction:${GUILD_ID}:name`, `field:faction:${GUILD_ID}:`]) {
      expect(String((await w.tryIt(() => w.owner(ONE, [LISTED, a, true])))?.message), a).toMatch(/An eye is/);
      expect(String((await w.tryIt(() => w.owner(MANY, [LISTED, [a], true])))?.message), a).toMatch(/An eye is/);
    }
    expect(await w.hides(LISTED)).toEqual(before);
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
