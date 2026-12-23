/**
 * galleryByMakerName.pglite.test.js: EXECUTION tests for a person's settlements by their public name (MAKERS 1; migration
 * 231; the twenty-fifth chair's seating of MAKERS 1, its (b) and (e)).
 *
 * The hosted chain (tests/security/hostedDefaultHarness.js :: bootHostedChain), read as a visitor (anon) and as a signed-in
 * caller (authenticated). What is guaranteed:
 *   (1) a name answers only when it is the public name of an active account, matched with capitals ignored; a name that
 *       breaks the public name's rule answers nothing; the answer carries the name in its stored form;
 *   (2) settlements are served only when that person has chosen to be shown as a maker; else none, and a count of nought;
 *   (3) only listed settlements: never unlisted, shared only by a players' link, under a moderation ban, taken down by
 *       staff, another person's, nor any while the account is banned, disabled or deleted;
 *   (4) each settlement carries no field 224's read does not serve; nothing served is the account's id, its sign-in
 *       address, or another name of any account;
 *   (5) 224's order, 20 a page by a keyset; the pages neither repeat nor skip;
 *   (6) a plant per road: each guard above, taken out of the read in turn, reds its own check; the plant is then taken out.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { MIGRATIONS_DIR } from './migrationChainPglite.js';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_231 = resolve(MIGRATIONS_DIR, '231_gallery_by_maker_name.sql');

const SHOWN = '00000000-0000-0000-0000-0000002310a1';
const SILENT = '00000000-0000-0000-0000-0000002310a2';
const OTHER = '00000000-0000-0000-0000-0000002310a3';
const BANNED = '00000000-0000-0000-0000-0000002310a4';
const DISABLED = '00000000-0000-0000-0000-0000002310a5';
const DELETED = '00000000-0000-0000-0000-0000002310a6';
const READER = '00000000-0000-0000-0000-0000002310a7';
const VOTER = (i) => `00000000-0000-0000-0000-0000002319${String(i).padStart(2, '0')}`;
const sid = (i) => `00000000-0000-0000-0000-00002311${String(i).padStart(4, '0')}`;
const LISTED = 45; // three pages: 20, 20, 5

/** @type {import('@electric-sql/pglite').PGlite} */
let g;
const gq = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await g.query(sql, args)).rows;
const as = async (/** @type {string | null} */ uid, /** @type {string} */ sql, /** @type {unknown[]} */ args = []) => {
  const role = uid ? 'authenticated' : 'anon';
  await g.exec(`set test.uid = '${uid || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await gq(sql, args); } finally { await g.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
/** The read's one answer, as a caller (null: a visitor). */
const read = async (/** @type {string | null} */ uid, /** @type {any[]} */ args) =>
  (await as(uid, 'select public.list_gallery_by_maker_name($1, $2, $3, $4) as r', args))[0].r;
const first = (/** @type {string} */ name, /** @type {string | null} */ uid = null) => read(uid, [name, null, null, null]);
const cursorAfter = (/** @type {any} */ last) => [Number(last.net_votes) * 20 + Number(last.view_count), last.published_at, last.id];
/** Every page for a name, in order. */
const all = async (/** @type {string} */ name, /** @type {string | null} */ uid = null) => {
  const sizes = []; const rows = [];
  let cur = [name, null, null, null];
  for (let n = 0; n < 20; n += 1) {
    const r = await read(uid, cur);
    const page = r?.settlements || [];
    if (!page.length) break;
    sizes.push(page.length); rows.push(...page);
    cur = [name, ...cursorAfter(page.at(-1))];
  }
  return { sizes, rows };
};

const mk = async (/** @type {number} */ i, /** @type {Record<string, unknown>} */ o = {}) => {
  const row = { owner: SHOWN, isPublic: true, views: 0, published: '2026-10-01T00:00:00Z', ...o };
  await gq(`insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, view_count, published_at, unlisted_slug, visibility)
    values ($1, $2, $3, 'town', '{"name":"T","tier":"town"}'::jsonb, $4, $5, $6, $7, $8, $9)`,
  [sid(i), row.owner, `T${i}`, row.isPublic, row.isPublic ? `bn-${i}` : null, row.views, row.published, row.link || null, row.link ? 'unlisted' : 'public']);
};

/** The Gallery's tile rows as 225 writes them (the listing's second guard), for the listing's plant. */
const MIG_225 = readFileSync(resolve(MIGRATIONS_DIR, '225_edit_mode_shared_copy.sql'), 'utf8');
const TILES_AT = MIG_225.search(/^create or replace function public\._gallery_public_tile_rows\(\)/m);
const TILES = MIG_225.slice(TILES_AT, MIG_225.indexOf('$$;', TILES_AT) + 3);
const TILES_LISTED = 'where s.is_public = true\n    and s0.shared_copy';

/** The read's own text as the last file that writes it has it (263), with one guard taken out: a plant. Run `fn`, then put the read back. */
const READ = /^create or replace function public\.list_gallery_by_maker_name\([\s\S]*?\n\$\$;/m;
const bodyIn = (/** @type {string} */ file) => READ.exec(readFileSync(resolve(MIGRATIONS_DIR, file), 'utf8'))?.[0] ?? '';
const SOURCE = bodyIn('263_private_messages.sql');
const planted = async (/** @type {string} */ from, /** @type {string} */ to, /** @type {() => Promise<void>} */ fn) => {
  expect(SOURCE.includes(from), `the plant's text is in the migration: ${from}`).toBe(true);
  await g.exec(SOURCE.replace(from, to));
  try { await fn(); } finally { await g.exec(SOURCE); }
};

beforeAll(async () => {
  ({ db: g } = await bootHostedChain());
  const people = [SHOWN, SILENT, OTHER, BANNED, DISABLED, DELETED, READER, ...Array.from({ length: 6 }, (_, i) => VOTER(i))];
  for (const id of people) await gq('insert into auth.users (id, email) values ($1, $2) on conflict do nothing', [id, `${id.slice(-6)}@example.test`]);
  const named = [
    [SHOWN, 'Ashen_Quill', true], [SILENT, 'Quiet_Hand', false], [OTHER, 'Other_Maker', true],
    [BANNED, 'Banned_One', true], [DISABLED, 'Disabled_One', true], [DELETED, 'Deleted_One', true],
  ];
  for (const [id, name, shown] of named) {
    await gq("update public.profiles set external_name = $2, display_name = 'Zq Private Person', first_name = 'Zqfirst', last_name = 'Zqlast', preferred_name = 'Zqpreferred', public_identity_opt_in = $3, tier = 'premium' where id = $1", [id, name, shown]);
  }
  // 45 listed, with ties: views cycle 0..4, a few likes, days that repeat
  for (let i = 1; i <= LISTED; i += 1) await mk(i, { views: i % 5, published: `2026-10-${String(1 + (i % 3)).padStart(2, '0')}T00:00:00Z` });
  for (const [i, voters] of [[3, 2], [7, 1], [11, 6], [20, 1]]) for (let v = 0; v < voters; v += 1) await gq('insert into public.gallery_votes (settlement_id, user_id) values ($1, $2)', [sid(i), VOTER(v)]);
  await mk(100, { isPublic: false }); // unlisted
  await mk(101, { isPublic: false, link: 'bn-link-101' }); // a players' link alone
  // in the product's own order: shared first, then taken down or banned by the write the admin's own road makes
  await mk(102); await gq('update public.settlements set admin_deleted_at = now(), is_public = false where id = $1', [sid(102)]); // taken down
  await mk(103); await gq("update public.settlements set moderation_banned_at = now(), is_public = false, is_featured = false, is_curated = false, unlisted_slug = null, visibility = 'public' where id = $1", [sid(103)]); // banned
  await mk(104, { owner: OTHER, views: 999 }); // another person's
  for (const [i, who] of [[110, SILENT], [111, BANNED], [112, DISABLED], [113, DELETED]]) await mk(i, { owner: who });
  // RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE): the person whose switch is off also has an unlisted and a players'-link settlement
  await mk(114, { owner: SILENT, isPublic: false }); await mk(115, { owner: SILENT, isPublic: false, link: 'bn-link-115' });
  await gq('update public.profiles set banned_at = now() where id = $1', [BANNED]);
  await gq('update public.profiles set disabled_at = now() where id = $1', [DISABLED]);
  await gq('update public.profiles set deleted_at = now() where id = $1', [DELETED]);
}, PGLITE_BOOT_TIMEOUT_MS);

describe('(231) a person\'s settlements by their public name', () => {
  it('231_gallery_by_maker_name.sql is present', () => {
    expect(existsSync(MIG_231)).toBe(true);
  });

  it('263 writes the read again letter for letter, but for whether the person takes messages', () => {
    const marked = SOURCE.replace(", p.private_messages_from = 'anyone' and public._mail_open(p.id) as takes_messages -- 263\n", '\n')
      .replace("      'takes_messages', (select person.takes_messages from person), -- 263\n", '');
    expect(marked).not.toBe(SOURCE);
    expect(marked).toBe(bodyIn('231_gallery_by_maker_name.sql'));
  });

  it('(1) anon and signed-in: the name of an active account answers, in its stored form, with capitals ignored', async () => {
    for (const uid of [null, READER]) {
      for (const typed of ['Ashen_Quill', 'ashen_quill', 'ASHEN_QUILL', 'aShEn_qUiLl']) {
        const r = await first(typed, uid);
        expect(r, typed).toBeTruthy();
        expect(r.maker_name).toBe('Ashen_Quill');
      }
    }
  });

  it('(1) nothing for a name that is no one\'s, breaks the rule, or is an account not active', async () => {
    for (const uid of [null, READER]) {
      for (const typed of ['No_Such_Name', 'Ashen_Quil', 'Ashen_Quill_', ' Ashen_Quill', 'Ashen Quill', 'Ashen-Quill', 'Ashen_Quill%', '%', '_', 'As', 'A'.repeat(25), '', 'Banned_One', 'Disabled_One', 'Deleted_One']) {
        expect(await first(typed, uid), JSON.stringify(typed)).toBeNull();
      }
      expect(await read(uid, [null, null, null, null])).toBeNull();
    }
  });

  // RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21: an account's public name and picture show on all
  // it shares; the old switch gates nothing): was "a person who has not chosen to be shown: the name answers, no settlement"
  it('(2) a person whose switch is off: the name answers and its listed settlements are served; never an unlisted or private one', async () => {
    for (const uid of [null, READER]) {
      const r = await first('quiet_hand', uid);
      expect(r.maker_name).toBe('Quiet_Hand');
      expect(r.settlement_count).toBe(1);
      expect(r.settlements.map((t) => t.id)).toEqual([sid(110)]);
      for (const i of [114, 115]) expect(r.settlements.map((t) => t.id), `settlement ${i}`).not.toContain(sid(i)); // anchored: the list is asserted whole above
    }
  });

  it('(3) only the person\'s listed settlements, whole, for anon and signed-in', async () => {
    for (const uid of [null, READER]) {
      const { rows } = await all('Ashen_Quill', uid);
      const ids = rows.map((r) => r.id);
      expect(ids.length).toBe(LISTED);
      expect(new Set(ids)).toEqual(new Set(Array.from({ length: LISTED }, (_, i) => sid(i + 1))));
      for (const i of [100, 101, 102, 103, 104, 110, 111, 112, 113]) expect(ids, `settlement ${i}`).not.toContain(sid(i)); // anchored: the whole set is asserted equal above
      expect((await first('Ashen_Quill', uid)).settlement_count).toBe(LISTED);
    }
  });

  it('(3) an account that stops being active answers nothing, and answers again when it is active', async () => {
    for (const col of ['banned_at', 'disabled_at', 'deleted_at']) {
      await gq(`update public.profiles set ${col} = now() where id = $1`, [SHOWN]);
      expect(await first('Ashen_Quill'), col).toBeNull();
      await gq(`update public.profiles set ${col} = null where id = $1`, [SHOWN]);
      expect((await first('Ashen_Quill')).settlements.length, `anchored: ${col} lifted`).toBe(20);
    }
  });

  it('(4) no field 224\'s read does not serve; no id of the account, no email, no other name', async () => {
    const r = await first('Ashen_Quill');
    expect(Object.keys(r).sort()).toEqual(['maker_name', 'settlement_count', 'settlements', 'takes_messages']);
    expect(r.settlements.length).toBe(20);
    const old = await as(null, 'select * from public.list_gallery_from_maker($1)', ['bn-1']);
    expect(old.length).toBeGreaterThan(0);
    const oldKeys = Object.keys(old[0]).sort();
    for (const row of r.settlements) expect(Object.keys(row).sort()).toEqual(oldKeys);
    const { rows } = await all('Ashen_Quill');
    const s = JSON.stringify([r, rows, await first('Quiet_Hand')]);
    expect(s).toContain('bn-1'); // the rows are the listings
    for (const id of [SHOWN, SILENT, OTHER, READER]) expect(s).not.toContain(id); // anchored: the rows are asserted present on the line above
    expect(s).not.toContain('@example.test'); // anchored: as above
    expect(s).not.toMatch(/Zq|Other_Maker/); // anchored: as above
  });

  it('(5) 224\'s order and pages: 20, 20, 5; neither repeat nor skip', async () => {
    const { sizes, rows } = await all('Ashen_Quill');
    expect(sizes).toEqual([20, 20, 5]);
    const ids = rows.map((r) => r.id);
    expect(ids.length).toBe(new Set(ids).size);
    const key = (r) => [Number(r.net_votes) * 20 + Number(r.view_count), new Date(r.published_at).getTime(), r.id];
    const sorted = [...rows].sort((a, b) => {
      const [x, y] = [key(a), key(b)];
      return y[0] - x[0] || y[1] - x[1] || (y[2] > x[2] ? 1 : y[2] < x[2] ? -1 : 0);
    });
    expect(ids).toEqual(sorted.map((r) => r.id));
    expect(ids[0]).toBe(sid(11)); // six likes: 120 and more
  });
});

describe('(231) a plant per road: each guard taken out reds its check', () => {
  const ids = async (/** @type {string} */ name) => (await all(name)).rows.map((r) => r.id);

  // RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21): the plant puts the old gate back on the by-name
  // read, and case (2) goes red under it (was: the plant took the gate out)
  it('the consent', async () => {
    await planted('      join person on r.owner_id = person.id\n', '      join person on r.owner_id = person.id and exists (select 1 from public.profiles q where q.id = person.id and q.public_identity_opt_in)\n', async () => {
      expect((await first('Quiet_Hand')).settlements).toEqual([]);
    });
    expect((await first('Quiet_Hand')).settlements.map((t) => t.id)).toEqual([sid(110)]);
  });

  /** A raw write with the triggers off: the state a guard stands for, which the product's own writes refuse to make. */
  const raw = async (/** @type {string} */ sql, /** @type {unknown[]} */ args) => {
    await g.exec("set session_replication_role = 'replica'");
    try { await gq(sql, args); } finally { await g.exec("set session_replication_role = 'origin'"); }
  };
  // each road: a settlement in the state the guard stands for is never served; served once its guard is out; never again after
  for (const [label, i, write, undo, guard] of [
    ['listed alone: a settlement no longer listed', 45, 'update public.settlements set is_public = false where id = $1', 'update public.settlements set is_public = true where id = $1', 'where s.is_public = true'],
    ['a moderation ban', 44, 'update public.settlements set moderation_banned_at = now() where id = $1', 'update public.settlements set moderation_banned_at = null where id = $1', 'and s.moderation_banned_at is null'],
    ['taken down by staff', 43, 'update public.settlements set admin_deleted_at = now() where id = $1', 'update public.settlements set admin_deleted_at = null where id = $1', 'and s.admin_deleted_at is null'],
  ]) {
    it(label, async () => {
      const listedFirst = await ids('Ashen_Quill');
      await raw(write, [sid(i)]);
      try {
        expectPresentThenAbsent(listedFirst, await ids('Ashen_Quill'), sid(i));
        await planted(guard, guard.startsWith('where') ? 'where true' : '', async () => {
          if (i === 45) {
            // the listing is held twice: by this read and by the Gallery's tile rows (225); the plant takes out both
            await g.exec(TILES.replace(TILES_LISTED, 'where true\n    and s0.shared_copy'));
            try { expect(await ids('Ashen_Quill')).toContain(sid(i)); } finally { await g.exec(TILES); }
          } else {
            expect(await ids('Ashen_Quill')).toContain(sid(i));
          }
        });
        expect(await ids('Ashen_Quill')).not.toContain(sid(i)); // anchored: the same reading is found to hold this id above
      } finally {
        await raw(undo, [sid(i)]);
      }
      expect(await ids('Ashen_Quill'), 'anchored: put back, served').toContain(sid(i));
    });
  }

  for (const col of ['banned_at', 'disabled_at', 'deleted_at']) {
    it(`an account not active: ${col}`, async () => {
      const who = { banned_at: 'Banned_One', disabled_at: 'Disabled_One', deleted_at: 'Deleted_One' }[col];
      await planted(`and p.${col} is null`, '', async () => {
        expect(await first(who)).not.toBeNull();
      });
      expect(await first(who)).toBeNull();
    });
  }

  it('the public name\'s rule', async () => {
    await gq("update public.profiles set external_name = 'Bad Name' where id = $1", [OTHER]);
    try {
      await planted("where maker_name ~ '^[A-Za-z0-9_]{3,24}$'", 'where true', async () => {
        expect(await first('Bad Name')).not.toBeNull();
      });
      expect(await first('Bad Name')).toBeNull();
    } finally {
      await gq("update public.profiles set external_name = 'Other_Maker' where id = $1", [OTHER]);
    }
  });

  it('capitals ignored', async () => {
    await planted('and lower(p.external_name) = lower(maker_name)', 'and p.external_name = maker_name', async () => {
      expect(await first('ashen_quill')).toBeNull();
    });
    expect((await first('ashen_quill')).maker_name).toBe('Ashen_Quill');
  });

  it('no id of the account', async () => {
    await planted("to_jsonb(g) - 'score' - 'published_key'", "to_jsonb(g) - 'score' - 'published_key' || jsonb_build_object('owner', (select person.id from person))", async () => {
      expect(JSON.stringify(await first('Ashen_Quill'))).toContain(SHOWN);
    });
    expect(JSON.stringify(await first('Ashen_Quill'))).not.toContain(SHOWN); // anchored: the same reading is found to hold the shown word above
  });

  it('the keyset', async () => {
    await planted('limit 20', 'limit 50', async () => {
      expect((await all('Ashen_Quill')).sizes).toEqual([45]);
    });
    expect((await all('Ashen_Quill')).sizes).toEqual([20, 20, 5]);
  });
});
