/**
 * galleryMakerIdentity.pglite.test.js: EXECUTION tests for the maker's public identity on a LISTED Gallery settlement's
 * page (GALLERY VISITOR 1, units (52) and (53); the twenty-first chair's orders of 07:34 and 08:11 UTC on 2026-12-16).
 *
 * The whole migration chain under PGlite (`migrationChainPglite.js :: chainDb`), read AS ANON, as a visitor's browser reads.
 * What is guaranteed:
 *   • THE NAME: the listed read serves `maker_name`, the maker's public name, ONLY when the maker has opted in to a public
 *     identity, and only from that public name; never a name the account has not chosen to show.
 *   • NOTHING THAT IDENTIFIES THE ACCOUNT: no value the read serves is the account's id.
 *   • THE MAKER'S OTHER LISTED SETTLEMENTS: the existing read the Community tab's "From the maker" uses serves nothing that
 *     is the account's id or its sign-in address, and never the account's display name.
 *
 * LIMITATION: pglite runs single-connection; the grant posture of each function is held by the default-grants register
 * (tests/security/functionGrantClasses.js) through tests/security/hostedDefaultGrants.pglite.test.js.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_220 = resolve(MIGRATIONS_DIR, '220_gallery_maker_identity.sql');

const OPTED = '00000000-0000-0000-0000-0000000220a1';
const SILENT = '00000000-0000-0000-0000-0000000220a2';
const NO_PUBLIC_NAME = '00000000-0000-0000-0000-0000000220a3';
const ACCOUNTS = [OPTED, SILENT, NO_PUBLIC_NAME];

/** @type {import('@electric-sql/pglite').PGlite} */
let db;
const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
const anon = async (/** @type {() => Promise<any>} */ fn) => {
  await db.exec("set test.uid = ''");
  await db.exec('set role anon');
  try { return await fn(); } finally { await db.exec('reset role'); }
};
/** Every string the row carries, at any depth. */
const stringsOf = (/** @type {any} */ v) => JSON.stringify(v ?? null);

let n = 0;
async function listed(/** @type {string} */ owner) {
  n += 1;
  const id = `00000000-0000-0000-0000-${String(220_000_000_000 + n).padStart(12, '0')}`;
  const slug = `maker-${n}`;
  await q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, gallery_share_dm, visibility)
    values ($1, $2, $3, 'town', $4::jsonb, true, $5, false, 'public')`,
  [id, owner, `Town ${n}`, JSON.stringify({ name: `Town ${n}`, tier: 'town' }), slug]);
  return slug;
}
const dossier = (/** @type {string} */ slug) => anon(async () => (await q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
const moreBy = (/** @type {string} */ slug) => anon(async () => q('select * from public.list_gallery_more_by_creator($1, 6)', [slug]));

describe('the maker identity migration is present (guards against a silent vacuous skip)', () => {
  it('220_gallery_maker_identity.sql is present', () => {
    expect(existsSync(MIG_220)).toBe(true);
  });
});

describe('the maker on a listed Gallery settlement, as a visitor reads it', () => {
  /** @type {Record<string, string[]>} */
  const slugs = {};
  beforeAll(async () => {
    ({ db } = await chainDb());
    for (const id of ACCOUNTS) {
      await q('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-4)}@example.test`]);
      await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
      await q("update public.profiles set tier = 'premium' where id = $1", [id]);
    }
    await q("update public.profiles set external_name = 'Ashen Quill', display_name = 'Private Person', public_identity_opt_in = true where id = $1", [OPTED]);
    await q("update public.profiles set external_name = 'Quiet Hand', display_name = 'Another Person', public_identity_opt_in = false where id = $1", [SILENT]);
    await q("update public.profiles set external_name = null, display_name = 'From The Provider', public_identity_opt_in = true where id = $1", [NO_PUBLIC_NAME]);
    for (const id of ACCOUNTS) slugs[id] = [await listed(id), await listed(id), await listed(id)];
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the read serves the maker\'s public name when the maker opted in', async () => {
    const row = await dossier(slugs[OPTED][0]);
    expect(row).toBeTruthy();
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBe('Ashen Quill');
  });

  it('no name for a maker who has not opted in', async () => {
    const row = await dossier(slugs[SILENT][0]);
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBeNull();
  });

  it('only the public name: an opted-in maker with no public name gets none, and never another name of the account', async () => {
    const row = await dossier(slugs[NO_PUBLIC_NAME][0]);
    expect(Object.keys(row)).toContain('maker_name');
    expect(row.maker_name).toBeNull();
    for (const id of ACCOUNTS) expect(stringsOf((await dossier(slugs[id][0])).maker_name)).not.toMatch(/Person|Provider/); // anchored: each row is read and its maker_name key asserted present by the cases above
  });

  it('the read serves nothing that is the account\'s id or its sign-in address', async () => {
    for (const id of ACCOUNTS) {
      const s = stringsOf(await dossier(slugs[id][0]));
      expect(s).toContain(`"${slugs[id][0]}"`);
      expect(s).not.toContain(id); // anchored: s is the served row, asserted to carry its own slug on the line above
      expect(s).not.toContain('@example.test'); // anchored: s is the served row, asserted to carry its own slug on the line above
    }
  });

  it('"From the maker": the maker\'s other listed settlements carry nothing that is the account\'s id or its sign-in address', async () => {
    for (const id of ACCOUNTS) {
      const rows = await moreBy(slugs[id][0]);
      const s = stringsOf(rows);
      expect(rows.length).toBe(2);
      expect(s).not.toContain(id); // anchored: rows is the served list, its length asserted 2 on the line above
      expect(s).not.toContain('@example.test'); // anchored: rows is the served list, its length asserted 2 on the line above
    }
  });

  it('"From the maker": never the account\'s display name', async () => {
    for (const id of ACCOUNTS) expect(stringsOf(await moreBy(slugs[id][0]))).not.toMatch(/Person|Provider/); // anchored: the same read serves two rows per maker (asserted in the case above)
  });
});
