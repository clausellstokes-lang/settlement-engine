/**
 * tests/security/chainRenameCarry.pglite.test.js: the chain's third file after 226 (228), row S1, the database's half, on the
 * WHOLE chain (CHAIN 3, the twenty-fifth chair's order of 2026-12-21, with its rulings (2) of that day).
 *
 * THE GUARANTEE (S1): a hide the maker sets on a card while a rename is saved holds on the shared page whatever the order of the
 * writes and wherever the maker stops: the record's write carries every hide of a renamed card in its own step (the page need
 * carry nothing); a hide written at a card's old address after the rename closes the card where it is now served, up to the
 * next press; after it, a hide at an address neither the town nor any copy holds is refused, and nothing is written.
 * A card's hide follows the card by the record's own key (a power's earlier names) wherever it has one; where it has none, the
 * hide fails closed onto every card of its kind that is new or whose words changed (hides more, never less).
 * Both reads (the listed read and the players' read) are held to it, before the press and after it.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { CARD_KINDS, writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { SET_EYE_FUNCTION } from '../../src/lib/dossierEdits.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const OWNER = '00000000-0000-0000-0000-000000002284';
const clone = (v) => JSON.parse(JSON.stringify(v));
const TOWN = {
  name: 'Carry Ford', tier: 'town',
  powerStructure: {
    factions: [
      { faction: 'Elder Council', power: 60, description: 'COUNCILWORDS' },
      { faction: 'Old Guild', power: 30, description: 'GUILDWORDS' },
      { faction: 'Salt Wardens', power: 20, description: 'WARDENWORDS' },
    ],
  },
  history: { historicalEvents: [{ name: 'The Flood', description: 'FLOODWORDS' }, { name: 'The Drought', description: 'DROUGHTWORDS' }] },
};
const card = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const GUILD = card('faction', TOWN.powerStructure.factions[1]);
const FLOOD = card('event', TOWN.history.historicalEvents[0]);
const ONE = `select public.${SET_EYE_FUNCTION}($1, $2, true) as ov`;
const MANY = 'select public.press_dossier_eyes($1, $2::text[], true) as ov';
const said = (v, words) => words.filter((w) => JSON.stringify(v ?? null).includes(w));
const hidden = (ov) => readShareVeil(ov).deltas.filter((d) => d.hidden).map((d) => d.address);
/** The town as the maker's rename writes it (the store's own writer, its earlier name kept). */
const renamed = (town, from, to) => { const t = clone(town); applyFactionRenameToSettlement(t, from, to, { storeKind: true, keepFormer: true }); return t; };

let w;
let n = 0;

beforeAll(async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q(`update public.profiles set tier = 'premium' where id = $1`, [OWNER]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  const tryIt = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
  /** A fresh town shared one way and pressed, with its read. */
  const town = async (road, data = TOWN) => {
    n += 1;
    const id = `00000000-0000-0000-0000-0000000228${String(n).padStart(2, '0')}`;
    await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides, gallery_importable)
      values ($1, $2, 'Carry Ford', 'town', $3::jsonb, '{}'::jsonb, true)`, [id, OWNER, JSON.stringify(data)]);
    let read;
    if (road === 'listed') {
      await owner('select public.publish_settlement($1)', [id]);
      const slug = (await q('select public_slug from public.settlements where id = $1', [id]))[0].public_slug;
      read = async () => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0]?.d?.data ?? null;
    } else {
      await owner('select public.share_settlement_unlisted($1)', [id]);
      const link = (await q('select unlisted_slug from public.settlements where id = $1', [id]))[0].unlisted_slug;
      read = async () => (await anon('select public.get_unlisted_dossier($1) as d', [link]))[0]?.d?.dossier ?? null;
    }
    await owner('select public.update_shared_page($1)', [id]);
    return {
      id, read,
      press: () => owner('select public.update_shared_page($1)', [id]),
      save: (rec) => owner('update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(rec)]),
      hide: (list) => owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1',
        [id, JSON.stringify(writeShareVeil({}, list.map((address) => ({ address, hidden: true }))))]),
      hides: async () => hidden((await q('select gallery_member_overrides as ov from public.settlements where id = $1', [id]))[0].ov),
    };
  };
  w = { owner, tryIt, town };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('S1, the database\'s half: a hide set while a rename is saved holds on the shared page', () => {
  for (const road of ['listed', 'players']) {
    it(`${road}: a hide set before the record lands is carried by the record's own write; the page carries nothing`, async () => {
      const t = await w.town(road);
      await t.hide([GUILD]);
      const next = renamed(TOWN, 'Old Guild', 'New Guild');
      await t.save(next); // the maker stops here: no carry of the page's own follows
      const now = card('faction', next.powerStructure.factions[1]);
      expect(await t.hides()).toContain(now);
      expect(said(await t.read(), ['GUILDWORDS']), 'before the press').toEqual([]);
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'COUNCILWORDS']), 'after the press').toEqual(['COUNCILWORDS']);
    });

    it(`${road}: a hide at the old address after the rename, before the press, closes the card where it is now; after the press it is refused`, async () => {
      const t = await w.town(road);
      const next = renamed(TOWN, 'Old Guild', 'New Guild');
      await t.save(next);
      const now = card('faction', next.powerStructure.factions[1]);
      const ov = (await w.owner(ONE, [t.id, GUILD]))[0].ov;
      expect(hidden(ov)).toEqual(expect.arrayContaining([GUILD, now]));
      expect(said(await t.read(), ['GUILDWORDS']), 'before the press').toEqual([]);
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'COUNCILWORDS']), 'after the press').toEqual(['COUNCILWORDS']);
      // after the press no copy holds the old address: a stale device's hide there is refused, nothing written
      const t2 = await w.town(road);
      await t2.save(next);
      await t2.press();
      const before = await t2.hides();
      expect(String((await w.tryIt(() => w.owner(ONE, [t2.id, GUILD])))?.message)).toMatch(/An eye/);
      expect(String((await w.tryIt(() => w.owner(MANY, [t2.id, [GUILD]])))?.message)).toMatch(/An eye/);
      expect(await t2.hides()).toEqual(before);
    });

    it(`${road}: the list door carries an old address as the one door does`, async () => {
      const t = await w.town(road);
      const next = renamed(TOWN, 'Old Guild', 'New Guild');
      await t.save(next);
      const ov = (await w.owner(MANY, [t.id, [GUILD, FLOOD]]))[0].ov;
      expect(hidden(ov)).toEqual(expect.arrayContaining([GUILD, FLOOD, card('faction', next.powerStructure.factions[1])]));
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'FLOODWORDS', 'COUNCILWORDS'])).toEqual(['COUNCILWORDS']);
    });

    it(`${road}: two powers trade names, each keeping its words, one closed: the closed one is withheld (by the key, and with no key)`, async () => {
      // by the maker's writer (the key kept): Old Guild -> Tmp, Salt Wardens -> Old Guild, Tmp -> Salt Wardens
      const t = await w.town(road);
      await t.hide([GUILD]);
      let rec = renamed(TOWN, 'Old Guild', 'Tmp Hall');
      rec = renamed(rec, 'Salt Wardens', 'Old Guild');
      rec = renamed(rec, 'Tmp Hall', 'Salt Wardens');
      expect(rec.powerStructure.factions[1].faction).toBe('Salt Wardens');
      expect(rec.powerStructure.factions[1].description).toBe('GUILDWORDS');
      await t.save(rec);
      expect(said(await t.read(), ['GUILDWORDS']), 'before the press').toEqual([]);
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'COUNCILWORDS']), 'after the press').toEqual(['COUNCILWORDS']);
      // with no key (the names traded in the record alone)
      const u = await w.town(road);
      await u.hide([GUILD]);
      const raw = clone(TOWN);
      raw.powerStructure.factions[1].faction = 'Salt Wardens';
      raw.powerStructure.factions[2].faction = 'Old Guild';
      await u.save(raw);
      await u.press();
      expect(said(await u.read(), ['GUILDWORDS', 'COUNCILWORDS']), 'no key: fails closed').toEqual(['COUNCILWORDS']);
    });

    it(`${road}: a card's own stored id is a key: the hide follows it, and no open card of the kind is withheld for it`, async () => {
      const keyed = clone(TOWN);
      keyed.powerStructure.factions[1].id = 'guild-key';
      const t = await w.town(road, keyed);
      await t.hide([GUILD]);
      const next = clone(keyed);
      next.powerStructure.factions[1].faction = 'New Guild'; // renamed in the record alone: no earlier name kept
      next.powerStructure.factions[2].description = 'WARDENWORDS AGAIN'; // another power's words change in the same write
      await t.save(next);
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'WARDENWORDS AGAIN', 'COUNCILWORDS'])).toEqual(['WARDENWORDS AGAIN', 'COUNCILWORDS']);
    });

    it(`${road}: a power's earlier names are a key: the hide follows it, and another power changed in the same write stays open`, async () => {
      const t = await w.town(road);
      await t.hide([GUILD]);
      const next = renamed(TOWN, 'Old Guild', 'New Guild');
      next.powerStructure.factions[2].description = 'WARDENWORDS ANEW'; // another power's words change in the same write
      await t.save(next);
      await t.press();
      expect(said(await t.read(), ['GUILDWORDS', 'WARDENWORDS ANEW', 'COUNCILWORDS'])).toEqual(['WARDENWORDS ANEW', 'COUNCILWORDS']);
    });

    it(`${road}: a reorder and a swap of same-count cards show no card the maker hid`, async () => {
      const t = await w.town(road);
      await t.hide([FLOOD, GUILD]);
      const re = clone(TOWN);
      re.history.historicalEvents.reverse();
      re.powerStructure.factions.reverse();
      await t.save(re);
      await t.press();
      expect(said(await t.read(), ['FLOODWORDS', 'GUILDWORDS', 'DROUGHTWORDS'])).toEqual(['DROUGHTWORDS']);
      // two events trade names, each keeping its words (no key): the closed one withheld
      const u = await w.town(road);
      await u.hide([FLOOD]);
      const sw = clone(TOWN);
      sw.history.historicalEvents[0].name = 'The Drought';
      sw.history.historicalEvents[1].name = 'The Flood';
      await u.save(sw);
      await u.press();
      expect(said(await u.read(), ['FLOODWORDS'])).toEqual([]);
    });
  }
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
