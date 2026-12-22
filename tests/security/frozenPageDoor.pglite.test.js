/**
 * tests/security/frozenPageDoor.pglite.test.js : THE SECOND RECORD THE LISTED READ SENDS PASSES THE PAGE'S DOOR (226, R226-3).
 *
 * WHAT IS GUARANTEED, on the Gallery as anon: the frozen page a share's hides may carry is served no wider than the served
 * record is: a power's row carries no figure but the printed share, and an income row carries no figure but the printed share.
 *
 * The towns are written to the LOCAL PGlite chain and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { writeShareVeil, readShareMode } from '../../src/domain/display/galleryVeil.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const FROZEN = {
  name: 'Saltford', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 61, rawPower: 61.4, isGoverning: true },
    { faction: 'Rope Guild', category: 'economic', power: 39, rawPower: 38.6 },
  ] },
  economicState: { incomeSources: [
    { label: 'Salt trade', percentage: 73, weight: 0.73 },
    { label: 'Rope', percentage: 27, weight: 0.27 },
  ] },
};

let db;
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const asAnon = async (fn) => { await db.exec('set role anon'); try { return await fn(); } finally { await db.exec('reset role'); } };
let rows = 0;
const veil = (deltas) => JSON.stringify(writeShareVeil({}, deltas, { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: FROZEN }));
const SHOWN = [{ address: 'block:defense.criminalStructure', hidden: false }];
const SHOWN_THEN_HID = [...SHOWN, { address: 'card:institution:salt-exchange', hidden: true }];
async function insertRow(slug, shareDm, deltas = []) {
  rows += 1;
  const uid = `00000000-0000-0000-0000-${String(rows).padStart(9, '0')}226`;
  await q('insert into auth.users(id) values ($1)', [uid]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [uid]);
  await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_share_dm, gallery_member_overrides)
    values ($1, 'T', 'town', $2::jsonb, true, $3, $4, $5::jsonb)`,
  [uid, JSON.stringify({ name: 'Saltford', tier: 'town' }), slug, shareDm,
    veil(deltas)]);
}
const frozenServed = (slug) => asAnon(async () => readShareMode((await q('select gallery_member_overrides from public.get_gallery_dossier($1)', [slug]))[0].gallery_member_overrides).snapshot);

beforeAll(async () => { ({ db } = await chainDb()); }, PGLITE_BOOT_TIMEOUT_MS);

describe('the frozen page the listed read sends carries no figure the page does not print', () => {
  // the third: a share that shows what the default set holds back, with a hide written since the press (the frozen page then read
  // by the copy's own hides once more)
  for (const [share, dm, back] of [['a share', false, false], ['the Reveal DM share', true, false], ['a share that shows a held block, hid since the press', false, true]]) {
    it(`${share}: a power's row and an income row carry their printed share alone`, async () => {
      const slug = `frozen-door-${dm ? 'dm' : 'public'}${back ? '-back' : ''}`;
      await insertRow(slug, dm, back ? SHOWN : []);
      if (back) await q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, veil(SHOWN_THEN_HID)]);
      const snap = await frozenServed(slug);
      expect(snap, 'a frozen page is served').toBeTruthy();
      const stored = JSON.stringify(FROZEN);
      const got = JSON.stringify(snap);
      for (const key of ['"rawPower"', '"weight"']) expectPresentThenAbsent(stored, got, key, `${share}: ${key}`);
      expect(snap.powerStructure.factions.map((f) => f.power)).toEqual([61, 39]);
      expect(snap.economicState.incomeSources.map((r) => r.percentage)).toEqual([73, 27]);
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
});
