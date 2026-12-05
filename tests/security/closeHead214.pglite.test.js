/**
 * tests/security/closeHead214.pglite.test.js — migration 214, THE CLOSE's head (2026-12-02), on the
 * WHOLE chain as anon.
 *
 * Production applied master's 204 (the ledger-leak cure) and the working line's own migrations moved to
 * 205..213; four of them re-create public._gallery_sanitize_public_json without 204's root cure, the
 * last wins. 214 re-lays the cure over the line's body (after its root pass) and re-states 204's
 * _gallery_carry_tie_role to read a directed tie's ends (`from`/`to`, PEOPLE-4 TIES).
 *
 * Each arm is shown twice: on the chain cut at 213 and on the whole chain, so no arm can pass vacuously.
 * CLOSE 2 (the chair's ruling CL-3, 2026-12-04): every head of the pending chain now holds 204's
 * guarantee (tests/security/pendingChainHeads.pglite.test.js), so the chain cut at 213 no longer serves
 * the replaced words: that arm's liveness anchor is the stored record (re-keyed by identity; the old
 * control read the leak at 213). The tie-role arm's control stays the chain cut at 213, where 204's
 * carry, reading npc1Id/npc2Id, withholds the directed tie's roles that 214 carries from the parties.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const HEAD = files.find((f) => f.startsWith('214_'));
const lastDefiner = (fn) => {
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\(`, 'm');
  return files.filter((f) => re.test(readFileSync(join(MIGRATIONS_DIR, f), 'utf8'))).pop();
};
const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

// one town carrying what each side's cure acts on: a DM edit ledger (204), a hidden power named in a
// public sentence and a veiled face with a tie (the line's root pass, 207), and a directed tie (214)
const TOWN = {
  name: 'Close Ford', tier: 'town',
  pressureSentence: 'The Black Hand leans on the ferrymen.',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, { faction: 'Black Hand', power: 20, hidden: true }] },
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', institution: { kind: 'house', key: 'ferry', name: 'Ferry', veiled: false } },
    { id: 'n2', name: 'Bo', role: 'Toll keeper', institution: { kind: 'house', key: 'toll', name: 'Toll', veiled: false } },
    { id: 'n3', name: 'Cass', role: 'Fence', institution: { kind: 'house', key: 'den', name: 'Den', veiled: true } },
  ],
  relationships: [
    { id: 'tie_n1', from: 'n1', to: 'n2', type: 'rivals', npc1Role: 'OLD warden', npc2Role: 'OLD keeper',
      description: 'Ana and the toll keeper argue over the crossing.', tension: 'Each wants the fees.' },
    { id: 'tie_n3', from: 'n3', to: 'n1', type: 'kin', npc1Role: 'Fence', npc2Role: 'Ferry warden',
      description: 'Cass and the ferry warden are cousins; the fence asks favours.', tension: 'The fence owes her.' },
  ],
  prominentRelationship: { npc1: 'Cass', npc2: 'Ana', type: 'Kin', phrasing: 'Cass and Ana are cousins, and the ferry knows it.',
    full: 'Cass and the ferry warden are cousins; the fence asks favours.', tension: 'The fence owes her.' },
  institutions: [{ name: 'Ferry', desc: 'The DM words.', _userEdits: { desc: { value: 'The DM words.', originalValue: 'THE ENGINE WORDS', editedAt: '2026-11-30T00:00:00.000Z' } } }],
};

// D-10b(i): a disguised ruler (criminal by its row, not hidden) carrying the character word, beside an open power with its own
const VEILED_ROW_TOWN = {
  name: 'Close Mere', tier: 'town',
  powerStructure: { factions: [
    { faction: 'Council of Notables', power: 46, category: 'criminal', isGoverning: true, modifier: 'corruption-riddled', modifiers: ['vacant'] },
    { faction: 'Temple Council', power: 30, category: 'religious', modifier: 'theocratic-aligned' },
    { faction: 'The Hidden Hand', power: 12, category: 'criminal', contestsNiche: "Thieves' Guild" },
    { faction: 'Lantern Guild', power: 10, category: 'economic', contestsNiche: 'Temple Council' },
  ] },
  npcs: [],
};

async function bootWithTown(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const born = ['town', 'city'].map((settType, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType }, null, { seed: `close-214-${i}`, customContent: {} }))));
  const rows = [['close-ford', TOWN], ['close-born-0', born[0]], ['close-born-1', born[1]], ['close-mere', VEILED_ROW_TOWN]];
  for (const [i, [slug, data]] of rows.entries()) {
    // one owner per row (the free tier's save limit is a trigger of the real chain)
    const owner = `00000000-0000-0000-0000-00000000021${i}`;
    await q('insert into auth.users(id) values ($1)', [owner]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [owner]);
    await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug)
      values ($1, 'T', 'town', $2::jsonb, true, $3)`, [owner, JSON.stringify(data), slug]);
  }
  const dossier = async (slug) => {
    await db.exec('set role anon');
    try { return (await q('select data from public.get_gallery_dossier($1)', [slug]))[0].data; } finally { await db.exec('reset role'); }
  };
  return { db, dossier, born };
}

it('PRESENCE: 214 exists and is the net-current body of the sanitizer and of the tie-role carry', () => {
  expect(HEAD, '214 on disk').toBeTruthy();
  expect(lastDefiner('_gallery_sanitize_public_json')).toBe(HEAD);
  expect(lastDefiner('_gallery_carry_tie_role')).toBe(HEAD);
  // master's 204 stands byte for byte under its own number
  expect(files.filter((f) => f.startsWith('204_'))).toEqual(['204_bare_user_edit_ledgers_public.sql']);
});

describe('214 on the whole chain, as anon (the chain cut at 213 as the control)', () => {
  let cut;
  let whole;
  beforeAll(async () => { cut = await bootWithTown(213); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeAll(async () => { whole = await bootWithTown(Infinity); }, PGLITE_BOOT_TIMEOUT_MS);

  it("204's cure: the replaced words and the edit's time are not served (on the chain cut at 213 either: CL-3)", async () => {
    const stored = JSON.stringify(TOWN);
    for (const [served, at] of [[await cut.dossier('close-ford'), 'cut at 213'], [await whole.dossier('close-ford'), 'whole']]) {
      expectPresentThenAbsent(stored, JSON.stringify(served), 'THE ENGINE WORDS', `the replaced words, ${at}`);
      expectPresentThenAbsent(stored, JSON.stringify(served), '2026-11-30T00:00:00.000Z', `the edit's time, ${at}`);
      expect(served.institutions[0]._userEdits).toEqual({ desc: {} });
    }
  });

  it("the line's root pass still acts in the same document: the hidden power is masked and leaves the roster", async () => {
    const after = await whole.dossier('close-ford');
    expect(after.pressureSentence).toBe('The an unseen interest leans on the ferrymen.');
    expect(after.powerStructure.factions.map((f) => f.faction)).toEqual(['Elder Council']);
  });

  it("the directed tie's roles come from its parties (at 213, withheld by 204's carry); a veiled face's role stays withheld", async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    // CL-3: at 213 the cure stands with 204's tie carry, which reads npc1Id/npc2Id and so withholds a
    // directed tie's roles (re-keyed by identity: the old control read the stale 'OLD warden' served).
    expect(Object.keys(before.relationships[0]).filter((k) => /^npc[12]Role$/.test(k))).toEqual([]);
    expect(after.relationships[0].npc1Role).toBe('Ferry warden');
    expect(after.relationships[0].npc2Role).toBe('Toll keeper');
    expect('npc1Role' in after.relationships[1]).toBe(false); // the veiled face (the line's pass), not restored by the carry
    expect(after.relationships[1].npc2Role).toBe('Ferry warden');
  });

  it('CL-5: a tie with a withheld end is served without its description and its tension; an open tie keeps both (server and client)', async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    const client = JSON.parse(JSON.stringify(toPublicSafe(TOWN)));
    // the control: the chain cut at 213 serves the withheld end's tie with both fields
    expect(before.relationships[1].description, 'anchored: served at 213').toBe(TOWN.relationships[1].description);
    expect(before.relationships[1].tension, 'anchored: served at 213').toBe(TOWN.relationships[1].tension);
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      expect(served.relationships[1].id, side).toBe('tie_n3');
      expect(Object.keys(served.relationships[1]).filter((k) => k === 'description' || k === 'tension'), side).toEqual([]);
      expect(served.relationships[0].description, side).toBe(TOWN.relationships[0].description);
      expect(served.relationships[0].tension, side).toBe(TOWN.relationships[0].tension);
    }
  });

  it('CL-5b: the relationship the page leads with, where it has a withheld end, is served without its prose (server and client)', async () => {
    const before = await cut.dossier('close-ford');
    const after = await whole.dossier('close-ford');
    const client = JSON.parse(JSON.stringify(toPublicSafe(TOWN)));
    expect(before.prominentRelationship.full, 'anchored: served at 213').toBe(TOWN.prominentRelationship.full);
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      expect(Object.keys(served.prominentRelationship).filter((k) => k === 'full' || k === 'phrasing' || k === 'tension'), side).toEqual([]);
      expect(served.prominentRelationship.npc1, side).toBe('Cass');
    }
    // an open lead keeps both (the client; the born towns below hold the server to the client row for row)
    const open = JSON.parse(JSON.stringify(toPublicSafe({ ...TOWN, prominentRelationship: { ...TOWN.prominentRelationship, npc1: 'Bo' } })));
    expect(open.prominentRelationship.full).toBe(TOWN.prominentRelationship.full);
    expect(open.prominentRelationship.tension).toBe(TOWN.prominentRelationship.tension);
    expect(open.prominentRelationship.phrasing).toBe(TOWN.prominentRelationship.phrasing);
  });

  it('D-10b(i): a disguised power is served without its character word and with its contested niche as presence alone; an open power keeps both (server and client)', async () => {
    const before = await cut.dossier('close-mere');
    const after = await whole.dossier('close-mere');
    const client = JSON.parse(JSON.stringify(toPublicSafe(VEILED_ROW_TOWN)));
    expect(before.powerStructure.factions[0].modifier, 'anchored: served at 213').toBe('corruption-riddled');
    expect(before.powerStructure.factions[2].contestsNiche, 'anchored: served at 213').toBe("Thieves' Guild");
    for (const [served, side] of [[after, 'server'], [client, 'client']]) {
      expect(served.powerStructure.factions[0].faction, side).toBe('Council of Notables');
      expect(Object.keys(served.powerStructure.factions[0]).filter((k) => k === 'modifier'), side).toEqual([]);
      expect(served.powerStructure.factions[0].modifiers, side).toEqual(['vacant']); // the seat's vacancy is still read from it
      expect(served.powerStructure.factions[1].modifier, side).toBe('theocratic-aligned');
      expect(served.powerStructure.factions[2].contestsNiche, side).toBe(true);
      expect(served.powerStructure.factions[3].contestsNiche, side).toBe('Temple Council');
    }
  });

  it('server == client (toPublicSafe) on the town and on born towns of the line', async () => {
    expect(sorted(await whole.dossier('close-ford'))).toBe(sorted(JSON.parse(JSON.stringify(toPublicSafe(TOWN)))));
    expect(sorted(await whole.dossier('close-mere'))).toBe(sorted(JSON.parse(JSON.stringify(toPublicSafe(VEILED_ROW_TOWN)))));
    for (const [i, born] of whole.born.entries()) {
      expect(sorted(await whole.dossier(`close-born-${i}`)), `born ${i}`).toBe(sorted(JSON.parse(JSON.stringify(toPublicSafe(born)))));
    }
  });
});
