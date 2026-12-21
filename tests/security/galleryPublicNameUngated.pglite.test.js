/**
 * galleryPublicNameUngated.pglite.test.js: A PERSON'S PUBLIC NAME AND PICTURE ARE NO LONGER GATED BY 195'S SWITCH (MAKERS 1, the
 * chair's order (P); the owner's words of about 19:52 to 19:55 UTC on 2026-12-21: "Basically anyone that makes an account can't
 * hide that they have an account. They only hide the settlement builds they make by not sharing them or keeping them private.").
 *
 * The hosted chain (tests/security/hostedDefaultHarness.js :: bootHostedChain), read as a visitor and as a signed-in reader.
 * What is guaranteed, for an account whose switch (profiles.public_identity_opt_in) is OFF:
 *   (1) its listed settlement's page serves its public name and its uploaded picture (migration 231, 2d);
 *   (2) its page by name lists its listed settlement (231, 1);
 *   (3) its comment and its reply on its own listed settlement are marked as the maker's (231, 2b and 2c);
 *   (4) it may be @named on its own listed settlement as the page names it (231, 2a);
 *   (5) a settlement of it that is unlisted (shared only by a players' link) or private is on no list and no page;
 *   (6) a plant per road: each gate put back into the restated read reds its check; the plant is then taken out.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MIGRATIONS_DIR } from './migrationChainPglite.js';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_231 = resolve(MIGRATIONS_DIR, '231_gallery_by_maker_name.sql');
const SOURCE = existsSync(MIG_231) ? readFileSync(MIG_231, 'utf8') : '';

const OFF = '00000000-0000-0000-0000-0000002312a1';
const READER = '00000000-0000-0000-0000-0000002312a2';
const LISTED = '00000000-0000-0000-0000-0000002312b1';
const LINKED = '00000000-0000-0000-0000-0000002312b2';
const PRIVATE = '00000000-0000-0000-0000-0000002312b3';
const QUIET = '00000000-0000-0000-0000-0000002312b4'; // listed, and no comment on it: the maker is nameable as its maker alone
const HASH = '0123456789abcdef';

/** @type {import('@electric-sql/pglite').PGlite} */
let g;
const gq = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await g.query(sql, args)).rows;
const as = async (/** @type {string | null} */ uid, /** @type {string} */ sql, /** @type {unknown[]} */ args = []) => {
  const role = uid ? 'authenticated' : 'anon';
  await g.exec(`set test.uid = '${uid || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await gq(sql, args); } finally { await g.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
let keyOff = '';
let topId = '';
let replyId = '';

const dossier = (uid = null) => as(uid, 'select maker_name, maker_avatar from public.get_gallery_dossier($1)', ['ung-listed']).then((r) => r[0]);
const byName = (uid = null) => as(uid, 'select public.list_gallery_by_maker_name($1) as r', ['ashen_quill']).then((r) => r[0].r);
const comments = (uid = null) => as(uid, "select id, is_maker, author_label from public.list_gallery_comments($1, 'top')", [LISTED]);
const commentsOneArg = (uid = null) => as(uid, 'select id, is_maker from public.list_gallery_comments($1)', [LISTED]);
const replies = (uid = null) => as(uid, 'select id, is_maker from public.list_gallery_comment_replies($1)', [topId]);
const nameable = () => gq('select user_id, name from public._gallery_comment_nameable($1)', [QUIET]);

/** The restated read with one gate put back: a plant. Run `fn`, then restate 231 whole again. */
const planted = async (/** @type {string} */ from, /** @type {string} */ to, /** @type {() => Promise<void>} */ fn) => {
  expect(SOURCE.split(from).length - 1, `the plant's text is in 231 once: ${from}`).toBe(1);
  await g.exec(SOURCE.replace(from, to));
  try { await fn(); } finally { await g.exec(SOURCE); }
};

beforeAll(async () => {
  ({ db: g } = await bootHostedChain());
  for (const id of [OFF, READER]) await gq('insert into auth.users (id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-4)}@example.test`]);
  keyOff = (await gq('select avatar_key::text as k from public.profiles where id = $1', [OFF]))[0].k;
  await gq(`update public.profiles set external_name = 'Ashen_Quill', display_name = 'Zq Private Person', public_identity_opt_in = false, tier = 'premium',
    avatar_url = $2 where id = $1`, [OFF, `https://abcdefghijklmnopqrst.supabase.co/storage/v1/object/public/avatars/${keyOff}/${HASH}.webp`]);
  await gq("update public.profiles set external_name = 'Ben_Reader', public_identity_opt_in = false where id = $1", [READER]);
  const town = (id, publicSlug, isPublic, link) => gq(`insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, gallery_share_dm, unlisted_slug, visibility)
    values ($1, $2, $3, 'town', '{"name":"T","tier":"town"}'::jsonb, $4, $5, false, $6, $7)`,
  [id, OFF, `Town ${publicSlug || link || 'private'}`, isPublic, publicSlug, link, link ? 'unlisted' : 'public']);
  await town(LISTED, 'ung-listed', true, null);
  await town(LINKED, null, false, 'ung-players-link-0000000000000000000000000');
  await town(PRIVATE, null, false, null);
  await town(QUIET, 'ung-quiet', true, null);
  topId = (await gq("insert into public.gallery_comments (settlement_id, user_id, body) values ($1, $2, 'Welcome, readers.') returning id", [LISTED, OFF]))[0].id;
  replyId = (await gq("insert into public.gallery_comments (settlement_id, user_id, body, reply_to_id, thread_id) values ($1, $2, 'Thank you.', $3, $3) returning id", [LISTED, OFF, topId]))[0].id;
}, PGLITE_BOOT_TIMEOUT_MS);

describe('(231, P) an account with 195\'s switch off is shown by its public name and picture', () => {
  it('231 is present and restates the four reads with no gate on the switch', () => {
    expect(existsSync(MIG_231)).toBe(true);
    const section2 = SOURCE.slice(SOURCE.indexOf('-- 2a.'));
    expect(section2.length).toBeGreaterThan(1000);
    expect(section2).not.toMatch(/public_identity_opt_in/); // anchored: the section is read non-empty above
  });

  it('(1) its listed settlement\'s page serves its public name and its uploaded picture, to a visitor and a reader', async () => {
    for (const uid of [null, READER]) {
      expect(await dossier(uid)).toEqual({ maker_name: 'Ashen_Quill', maker_avatar: `${keyOff}/${HASH}.webp` });
    }
  });

  it('(2) its page by name lists its listed settlements, and only those', async () => {
    for (const uid of [null, READER]) {
      const r = await byName(uid);
      expect(r.maker_name).toBe('Ashen_Quill');
      expect(r.settlement_count).toBe(2);
      expect(r.settlements.map((t) => t.id).sort()).toEqual([LISTED, QUIET].sort());
    }
  });

  it('(3) its comment and its reply on its own listed settlement are marked as the maker\'s', async () => {
    for (const uid of [null, READER]) {
      const marks = Object.fromEntries((await comments(uid)).map((c) => [c.id, c.is_maker]));
      expect(marks).toEqual({ [topId]: true, [replyId]: true });
      expect(Object.fromEntries((await commentsOneArg(uid)).map((c) => [c.id, c.is_maker]))).toEqual({ [topId]: true, [replyId]: true });
      expect(await replies(uid)).toEqual([{ id: replyId, is_maker: true }]);
    }
  });

  it('(4) it may be @named on its own listed settlement', async () => {
    expect((await nameable()).filter((r) => r.user_id === OFF)).toEqual([{ user_id: OFF, name: 'Ashen_Quill' }]);
  });

  it('(5) its unlisted and private settlements are on no list and no page', async () => {
    const listed = await gq('select id from public._gallery_public_tile_rows()'); // the Gallery's own listing, read by its owner
    expect(listed.map((r) => r.id)).toContain(LISTED);
    expect(listed.map((r) => r.id)).not.toContain(LINKED); // anchored: the listing is read with LISTED in it above
    expect(listed.map((r) => r.id)).not.toContain(PRIVATE); // anchored: as above
    const ids = (await byName()).settlements.map((t) => t.id).sort();
    expect(ids).toEqual([LISTED, QUIET].sort());
    for (const id of [LINKED, PRIVATE]) {
      expect(await as(null, 'select * from public.list_gallery_comments($1, \'top\')', [id])).toEqual([]);
    }
  });
});

describe('(231, P) a plant per road: each gate put back reds its check', () => {
  it('the page\'s name', async () => {
    await planted("    nullif(btrim(ap.external_name), '') as maker_name,", "    case when ap.public_identity_opt_in is true then nullif(btrim(ap.external_name), '') end as maker_name,", async () => {
      expect((await dossier()).maker_name).toBeNull();
    });
    expect((await dossier()).maker_name).toBe('Ashen_Quill');
  });

  it('the page\'s picture', async () => {
    await planted('    case when ap.avatar_url ~ ', '    case when ap.public_identity_opt_in is true and ap.avatar_url ~ ', async () => {
      expect((await dossier()).maker_avatar).toBeNull();
    });
    expect((await dossier()).maker_avatar).toBe(`${keyOff}/${HASH}.webp`);
  });

  it('the page by name', async () => {
    await planted('      join person on r.owner_id = person.id\n', '      join person on r.owner_id = person.id and exists (select 1 from public.profiles q where q.id = person.id and q.public_identity_opt_in)\n', async () => {
      expect((await byName()).settlements).toEqual([]);
    });
    expect((await byName()).settlements).toHaveLength(2);
  });

  it('the maker mark, on the list and on the replies', async () => {
    const list = "    -- The maker's own live comment (231: whatever 195's switch says); never a tombstone's.\n    (c.hidden_at is null and c.user_id = s.user_id),";
    await planted(list, "    (c.hidden_at is null and c.user_id = s.user_id and coalesce(ap.public_identity_opt_in, false)),", async () => {
      expect((await comments()).every((c) => c.is_maker === false)).toBe(true);
    });
    const s = SOURCE.slice(SOURCE.indexOf('-- 2c.'));
    const at = SOURCE.indexOf('-- 2c.') + s.indexOf('    (c.hidden_at is null and c.user_id = s.user_id),');
    await g.exec(SOURCE.slice(0, at) + '    (c.hidden_at is null and c.user_id = s.user_id and coalesce(ap.public_identity_opt_in, false)),' + SOURCE.slice(at + '    (c.hidden_at is null and c.user_id = s.user_id),'.length));
    try {
      expect(await replies()).toEqual([{ id: replyId, is_maker: false }]);
    } finally { await g.exec(SOURCE); }
    expect(await replies()).toEqual([{ id: replyId, is_maker: true }]);
  });

  it('the @name', async () => {
    await planted("    and s.is_public = true\n    and ap.external_name is not null\n  union", "    and s.is_public = true\n    and ap.public_identity_opt_in is true\n    and ap.external_name is not null\n  union", async () => {
      expect((await nameable()).filter((r) => r.user_id === OFF)).toEqual([]);
    });
    expect((await nameable()).filter((r) => r.user_id === OFF)).toHaveLength(1);
  });
});
