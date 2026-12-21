/**
 * servedReadCost.pglite.test.js — THE SERVED VEIL'S WORK IS THE ROWS A READ SERVES (SERVER-VEIL 6, unit L; migration 217).
 *
 * THE GUARANTEE, held by STRUCTURE (counts read from the chain itself, never a stopwatch): a read of one record masks that
 * record alone, however many public records hide a power; a record that hides nothing pays for no mask; the record's hidden
 * names are read once per row a read computes, never once per masked column; a reader that keeps one row of a creator's
 * works masks that row; the owner's own list masks the rows it returns. The listing (list_gallery_dossiers) counts every row
 * its filters keep before it pages, so it masks each filtered row that hides a power, and only those: that bound is held here.
 * And no answer moves: the hidden name in a cut column still reads masked on every road, as a visitor and as a signed-in reader.
 *
 * HOW: the whole chain under the hosted defaults (hostedDefaultHarness.js :: bootHostedChain); `track_functions = 'all'`; each
 * read in its own transaction, as anon or authenticated, the calls of `_gallery_mask_text` and `_gallery_hidden_power_names`
 * read from `pg_stat_xact_user_functions` before and after it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const OWNER = '6c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e01';
const OTHER = '6c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e02';
const MASKED = 'an unseen interest hills';
const COLUMNS = 9; // the columns the tile rows cut from the record and mask

/** A record: one public power, and (when it hides) one hidden power named, in another case, in a cut column. */
const record = (k, hides) => ({
  name: `Town ${k}`, tier: 'town', thesis: hides ? 'The Veiled Hand keeps the ledgers.' : 'A quiet town.',
  config: { terrainType: hides ? 'VEILED HAND hills' : 'hills' },
  powerStructure: { factions: [{ faction: 'Open Guild' }, ...(hides ? [{ faction: 'Veiled Hand', hidden: true }] : [])] },
});

let db;
let k = 0;
async function publish(owner, hides, slug) {
  const id = `00000000-0000-0000-0000-${String(910_000_000_000 + k).padStart(12, '0')}`;
  // 222 (one way at a time): stored shared in the Gallery; its players' link `${slug}-link` is taken for each link read (onLink)
  await db.query(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, unlisted_slug, visibility, published_at)
    values ($1, $2, $3, 'town', $4::jsonb, true, $5, null, 'public', $6)`,
  [id, owner, `Town ${k}`, JSON.stringify(record(k, hides)), slug, new Date(Date.UTC(2026, 0, 1, 0, k)).toISOString()]);
  k += 1;
}

const CALLS = `select coalesce(sum(calls) filter (where funcname = '_gallery_mask_text'), 0)::int as mask,
  coalesce(sum(calls) filter (where funcname = '_gallery_hidden_power_names'), 0)::int as names
  from pg_stat_xact_user_functions`;

/**
 * The same stored row on its players' link for `fn` (222: a row is shared one way at a time), then back in the Gallery. The
 * moves stand outside each measured read's own transaction, so no count of a read includes them.
 * @param {string} link `${slug}-link` @param {() => Promise<any>} fn
 */
async function onLink(link, fn) {
  const slug = link.replace(/-link$/, '');
  await db.query(`update public.settlements set is_public = false, unlisted_slug = $2, visibility = 'unlisted' where public_slug = $1`, [slug, link]);
  try { return await fn(); } finally {
    await db.query(`update public.settlements set unlisted_slug = null, visibility = 'public', is_public = true where public_slug = $1`, [slug]);
  }
}

/** One read in its own transaction as `role`: its rows, and the mask's and the names helper's calls during it. */
async function read(role, sql, args = [], uid = OWNER) {
  await db.exec('begin');
  try {
    await db.exec(`select set_config('test.uid', '${role === 'authenticated' ? uid : ''}', true)`);
    const before = (await db.query(CALLS)).rows[0];
    await db.exec(`set local role ${role}`);
    const rows = (await db.query(sql, args)).rows;
    await db.exec('reset role');
    const after = (await db.query(CALLS)).rows[0];
    return { rows, mask: after.mask - before.mask, names: after.names - before.names };
  } finally {
    await db.exec('commit');
  }
}

const ROLES = ['anon', 'authenticated'];

beforeAll(async () => {
  ({ db } = await bootHostedChain({ hostedDefaults: true }));
  for (const u of [OWNER, OTHER]) {
    await db.exec(`insert into auth.users (id) values ('${u}') on conflict do nothing`);
    await db.exec(`insert into public.profiles (id) values ('${u}') on conflict do nothing`);
    await db.exec(`update public.profiles set tier = 'premium' where id = '${u}'`);
  }
  for (let i = 0; i < 4; i++) await publish(OWNER, false, `plain-${i}`);
  for (let i = 0; i < 4; i++) await publish(OWNER, true, `hiding-${i}`);
  await db.exec("set track_functions = 'all'");
}, PGLITE_BOOT_TIMEOUT_MS);

describe('servedReadCost — the served veil masks the rows a read serves (217, unit L)', () => {
  it('a read of a record that hides nothing calls no mask, and its answer is the record\'s own', async () => {
    for (const role of ROLES) {
      const dossier = await read(role, 'select terrain from public.get_gallery_dossier($1)', ['plain-0']);
      expect(dossier.rows).toEqual([{ terrain: 'hills' }]);
      expect({ role, mask: dossier.mask }).toEqual({ role, mask: 0 });
      expect(dossier.names, role).toBeLessThanOrEqual(1); // the record's own root pass reads its names once
      const link = await onLink('plain-0-link', () => read(role, 'select public.get_unlisted_dossier($1) as d', ['plain-0-link']));
      expect(link.rows[0].d.dossier.config.terrainType).toBe('hills');
      expect({ role, mask: link.mask }).toEqual({ role, mask: 0 });
    }
  });

  it('F8: the link computes its served record once a read: a record that hides nothing, and one that hides a power', async () => {
    for (const role of ROLES) {
      const plain = await onLink('plain-0-link', () => read(role, 'select public.get_unlisted_dossier($1) as d', ['plain-0-link']));
      const hiding = await onLink('hiding-0-link', () => read(role, 'select public.get_unlisted_dossier($1) as d', ['hiding-0-link']));
      expect(hiding.rows[0].d.dossier.config.terrainType).toBe(MASKED);
      expect({ role, mask: plain.mask }).toEqual({ role, mask: 0 });
      expect(plain.names, `${role}: the plain record's names`).toBeLessThanOrEqual(4);
      expect(hiding.mask, `${role}: the hiding record's mask`).toBeLessThanOrEqual(16);
      expect(hiding.names, `${role}: the hiding record's names`).toBeLessThanOrEqual(4);
    }
  });

  it('a read of a record that hides a power masks that record alone, however many public records hide one', async () => {
    const first = {};
    for (const role of ROLES) {
      const r = await read(role, 'select terrain from public.get_gallery_dossier($1)', ['hiding-0']);
      expect(r.rows).toEqual([{ terrain: MASKED }]);
      expect(r.names, role).toBeLessThanOrEqual(3); // its tile row once, its record's root pass once, its chronicle once
      first[role] = r.mask;
    }
    for (let i = 4; i < 8; i++) await publish(OTHER, true, `hiding-${i}`);
    for (const role of ROLES) {
      const r = await read(role, 'select terrain from public.get_gallery_dossier($1)', ['hiding-0']);
      expect(r.rows).toEqual([{ terrain: MASKED }]);
      expect({ role, mask: r.mask }).toEqual({ role, mask: first[role] });
    }
  });

  it('a creator\'s other works, one kept, mask that one row; the owner\'s own list masks the rows it returns', async () => {
    for (const role of ROLES) {
      const more = await read(role, 'select terrain from public.list_gallery_more_by_creator($1, 1)', ['plain-0']);
      expect(more.rows).toHaveLength(1);
      expect(more.mask, role).toBeLessThanOrEqual(COLUMNS);
    }
    const mine = await read('authenticated', 'select public_slug, terrain from public.list_my_gallery_dossiers()');
    const hidingReturned = mine.rows.filter((r) => r.public_slug.startsWith('hiding-'));
    expect(hidingReturned.length).toBeGreaterThan(0);
    expect(hidingReturned.every((r) => r.terrain === MASKED)).toBe(true);
    expect(mine.mask).toBeLessThanOrEqual(COLUMNS * hidingReturned.length);
    expect(mine.names).toBeLessThanOrEqual(hidingReturned.length);
  });

  it('the listing masks only the filtered rows that hide a power, and reads their names once each', async () => {
    const hidingPublic = (await db.query("select count(*)::int as n from public.settlements where is_public and public_slug like 'hiding-%'")).rows[0].n;
    for (const role of ROLES) {
      const r = await read(role, "select public_slug, terrain from public.list_gallery_dossiers(0, 60, 'newest')");
      expect(r.rows.filter((x) => x.public_slug.startsWith('hiding-')).every((x) => x.terrain === MASKED)).toBe(true);
      expect(r.rows.filter((x) => x.public_slug.startsWith('plain-')).every((x) => x.terrain === 'hills')).toBe(true);
      expect(r.mask, role).toBeLessThanOrEqual(COLUMNS * hidingPublic);
      expect(r.names, role).toBeLessThanOrEqual(hidingPublic);
    }
  });

  it('G3: the link does the veil\'s own work once a read, as the gallery read does: a record whose maker hid fields', async () => {
    const VEIL = `select coalesce(sum(calls) filter (where funcname in ('_gallery_veil_fields', '_gallery_veil_drawn')), 0)::int as veil
      from pg_stat_xact_user_functions`;
    const ov = { $veil: { v: 1, deltas: [{ address: 'class:npc:personality', hidden: true }] } };
    const slugs = ['plain-0', 'hiding-0'];
    const was = (await db.query('select public_slug, gallery_member_overrides as o from public.settlements where public_slug = any($1)', [slugs])).rows;
    try {
      await db.query('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = any($1)', [slugs, JSON.stringify(ov)]);
      for (const role of ROLES) {
        for (const slug of slugs) await onLink(`${slug}-link`, async () => {
          await db.exec('begin');
          try {
            await db.exec(`select set_config('test.uid', '${role === 'authenticated' ? OWNER : ''}', true)`);
            const before = (await db.query(VEIL)).rows[0].veil;
            await db.exec(`set local role ${role}`);
            await db.query('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]);
            await db.exec('reset role');
            expect({ role, slug, veil: (await db.query(VEIL)).rows[0].veil - before }).toEqual({ role, slug, veil: 2 });
          } finally {
            await db.exec('commit');
          }
        });
      }
    } finally {
      for (const r of was) await db.query('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [r.public_slug, r.o === null ? null : JSON.stringify(r.o)]);
    }
  });
});
