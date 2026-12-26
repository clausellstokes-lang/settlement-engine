/**
 * hostedDefaultGrants.pglite.test.js — what a visitor and a signed-in user may EXECUTE,
 * on the chain as the hosted platform runs it (GRANTS-1, ruling G1 §6(i); migration 212
 * part A).
 *
 * THE HOLE IT CLOSES: a hosted project grants every new function in `public` to `anon`
 * and `authenticated` BY NAME (default privileges), and `revoke ... from public` leaves
 * those grants standing. 113 and 135 closed it for one function each; 205's amendment
 * for one more. Before 212, 135 functions the migrations meant for the server alone (or
 * for no role) could be called by any visitor, 87 of them SECURITY DEFINER with no check
 * of the caller: a user's stored provider key, the key passphrase, another user's tier,
 * the admin RPCs that trust the actor id they are handed.
 *
 * THE REGISTER (tests/security/functionGrantClasses.js) classes EVERY function in schema
 * `public`. A function with no row reds; a row with no function reds; then each class is
 * held to its grants under the hosted default.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import {
  bootHostedChain, ENVIRONMENTAL_FAILURE, HOSTED_DEFAULTS_SQL, MIGRATIONS_DIR, migrationFiles, OWNER_DEFAULT_READ_SQL, splitSql, standingCheckSql,
} from './hostedDefaultHarness.js';
import { FUNCTION_CLASSES, KEPT_OPEN_REASONS, SIGNED_IN_ONLY } from './functionGrantClasses.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

let chain;
let fns;

beforeAll(async () => {
  chain = await bootHostedChain();
  fns = (await chain.db.query(`
    select p.oid::regprocedure::text as sig, p.prosecdef as definer,
           has_function_privilege('anon', p.oid, 'execute') as anon,
           has_function_privilege('authenticated', p.oid, 'execute') as authd,
           has_function_privilege('service_role', p.oid, 'execute') as svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')`)).rows;
}, PGLITE_BOOT_TIMEOUT_MS);

const bad = (pred) => fns.filter(pred).map((f) => f.sig).sort();

describe('the chain under the hosted default privileges', () => {
  it('replays every migration; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.length).toBeGreaterThan(200);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
    expect(fns.length).toBeGreaterThan(350);
  });
});

describe('the register classes every public function (a function with no row reds)', () => {
  it('every function in public has a row', () => {
    expect(bad((f) => !(f.sig in FUNCTION_CLASSES))).toEqual([]);
  });
  it('every row names a function that exists', () => {
    const live = new Set(fns.map((f) => f.sig));
    expect(Object.keys(FUNCTION_CLASSES).filter((k) => !live.has(k))).toEqual([]);
  });
  it('every KEPT_OPEN row carries its reason, and only those rows', () => {
    const kept = Object.keys(FUNCTION_CLASSES).filter((k) => FUNCTION_CLASSES[k] === 'KEPT_OPEN').sort();
    expect(kept).toEqual(Object.keys(KEPT_OPEN_REASONS).sort());
    // SERVER-VEIL 4: 3 -> 2, _gallery_world_snapshot_is_safe moved to USER (217 (8) grants it to authenticated by name)
    // SERVER-VEIL 7: 2 -> 1, _gallery_sanitize_public_json moved to NOBODY (217 revokes it from anon and authenticated by name)
    expect(kept.length).toBe(1);
  });
});

describe('each class holds under the hosted default (migration 212 part A)', () => {
  const cls = (f) => FUNCTION_CLASSES[f.sig];
  it('no SERVER or NOBODY function is executable by anon', () => {
    expect(bad((f) => ['SERVER', 'NOBODY'].includes(cls(f)) && f.anon)).toEqual([]);
  });
  it('no SERVER or NOBODY function is executable by authenticated', () => {
    expect(bad((f) => ['SERVER', 'NOBODY'].includes(cls(f)) && f.authd)).toEqual([]);
  });
  it('every SERVER function stays executable by service_role', () => {
    expect(bad((f) => cls(f) === 'SERVER' && !f.svc)).toEqual([]);
  });
  it('every USER function is executable by authenticated', () => {
    expect(bad((f) => cls(f) === 'USER' && !f.authd)).toEqual([]);
  });
  it('every ANYONE function is executable by anon', () => {
    expect(bad((f) => cls(f) === 'ANYONE' && !f.anon)).toEqual([]);
  });
  it('every SIGNED_IN_ONLY function is a USER row that a signed-in user can execute and a visitor cannot (213)', () => {
    const listed = Object.keys(SIGNED_IN_ONLY).sort();
    // SERVER-VEIL 7: the save's checker joins the staff three (217 revokes it from anon and public; the guard calls it as the writing user)
    // EDIT MODE 10 (225): the five functions of Edit mode's maker join, each revoked from anon and public by 225
    // CHAIN 3 (228, the chair's ruling of 2026-12-21): the press of several eyes joins, revoked from anon and public by 228
    // 263 (2026-12-23): the thirteen calls of a person's private messages and the staff's reading of a reported one
    // 265 (2026-12-24): the one way into a maker's Chronicle
    // 266 (2026-12-24): the maker's three calls on a settlement's versions
    // 268 (2026-12-25): a message to Support with pictures: the call, its half, the list and the storage rule's question
    // 270 (2026-12-25): the address of one of the site's own examples, for the staff
    // 271 (2026-12-26): the spend at a named price, the players' copy, a text laid
    expect(listed).toEqual(['_gallery_world_snapshot_is_safe(jsonb)', '_support_picture_may_be_added(text)', 'add_settlement_change(uuid,jsonb)', 'block_person_in_mail(uuid)', 'enhancement_players_copy(uuid)', 'find_person_to_write(text)', 'get_my_mail_counts()', 'get_my_mail_export()', 'get_my_mail_settings()', 'get_my_mail_thread(uuid)', 'keep_my_support_pictures(uuid,text[])', 'list_my_mail(text,text,integer,timestamp with time zone,text)', 'list_my_mail_blocks()', 'list_support_pictures(uuid)', 'mark_enhancement_laid(uuid)', 'name_settlement_version(uuid,text)', 'press_dossier_eyes(uuid,text[],boolean)', 'preview_shared_page(uuid,text)', 'read_reported_message(uuid)', 'report_private_message(uuid,text,text)', 'restore_settlement_state(uuid,timestamp with time zone,jsonb)', 'save_dossier_part(uuid,text,jsonb)', 'send_private_message(uuid,text,text,uuid,text,text,uuid)', 'send_support_message(text,text,text,text,text,text[])', 'set_curated(uuid,boolean,integer)', 'set_dossier_eye(uuid,text,boolean)', 'set_example_address(uuid,text)', 'set_featured(uuid,boolean,integer)', 'set_featured_map(uuid,boolean,integer)', 'set_founder_chair_bio(text)', 'set_my_mail_from(text)', 'set_my_mail_state(text,uuid[],text)', 'shared_page_status(uuid)', 'spend_credits_at(text,integer,uuid)', 'take_settlement_snapshot(uuid)', 'unblock_person_in_mail(uuid)', 'update_shared_page(uuid)']);
    expect(listed.filter((k) => FUNCTION_CLASSES[k] !== 'USER')).toEqual([]);
    expect(fns.filter((f) => f.sig in SIGNED_IN_ONLY && !(f.authd && !f.anon)).map((f) => f.sig)).toEqual([]);
    expect(fns.filter((f) => f.sig in SIGNED_IN_ONLY).length).toBe(37);
  });
  it('the classes are populated (no vacuous pass)', () => {
    const n = (c) => fns.filter((f) => cls(f) === c).length;
    expect(n('SERVER')).toBeGreaterThan(150);
    expect(n('NOBODY')).toBeGreaterThan(40);
    expect(n('USER')).toBeGreaterThan(50);
    expect(n('ANYONE')).toBeGreaterThan(30);
  });
});

// ADDED (FIX 3, the twenty-fifth chair's order of 2026-12-21: THE REGISTER GUARD; no case above changed). The cases above
// hold a class to one role each; these hold EVERY class to BOTH client roles, on the real grants under the hosted default,
// as the register's own header means each class, and refuse a class the register does not know.
/** The six classes the register knows, and what each means for a visitor (anon) and a signed-in user (authenticated). */
const CLASS_MEANS = Object.freeze({
  SERVER: { anon: false, authd: false }, // granted to service_role alone
  NOBODY: { anon: false, authd: false }, // granted to no role; runs only inside SECURITY DEFINER functions
  USER: { anon: null, authd: true }, // granted to authenticated by name; a visitor: the pinned set below (the chair's ruling on (7))
  ANYONE: { anon: true, authd: true }, // granted to anon or left to PUBLIC: a visitor, and so a signed-in user
  TRIGGER: { anon: null, authd: null }, // a trigger function: never called directly (held by its return type and a call, below)
  KEPT_OPEN: { anon: false, authd: false }, // server-only by grant (a user path needs it by another road: KEPT_OPEN_REASONS)
});

describe('the register guard: every class known, and both client roles held to it (FIX 3)', () => {
  it('every register row names one of the six known classes', () => {
    expect(Object.entries(FUNCTION_CLASSES).filter(([, c]) => !(c in CLASS_MEANS)).map(([k, c]) => `${k}: ${c}`)).toEqual([]);
  });
  // A role the class does not decide (null) is held by its own case below, never left unheld.
  const say = (v) => (v === null ? 'held below' : v ? 'may' : 'may not');
  for (const [klass, means] of Object.entries(CLASS_MEANS)) {
    it(`every ${klass} function: anon ${say(means.anon)}, authenticated ${say(means.authd)}`, () => {
      const rows = fns.filter((f) => FUNCTION_CLASSES[f.sig] === klass);
      expect(rows.length, `the ${klass} class is populated on the chain (no vacuous pass)`).toBeGreaterThan(0);
      expect(rows.filter((f) => (means.anon !== null && f.anon !== means.anon) || (means.authd !== null && f.authd !== means.authd))
        .map((f) => `${f.sig}: anon ${f.anon}, authenticated ${f.authd}`).sort()).toEqual([]);
    });
  }
  // THE CHAIR'S RULING ON (7), point 1: the register's header keeps SIGNED_IN_ONLY rows closed to a visitor (the case above,
  // 213) and lets the other USER rows stay permitted to one. Those a visitor may execute today are a PINNED SET that may shrink
  // and never grow, held by its count and a digest (sha256 of the sorted signatures joined by a newline). A NEW USER ROW MUST BE
  // CLOSED TO A VISITOR, or this case reds; a row that closes is re-pinned lower, in a commit of its own.
  it('the USER rows a visitor may execute are the pinned set: it may shrink, never grow', () => {
    const open = fns.filter((f) => FUNCTION_CLASSES[f.sig] === 'USER' && f.anon).map((f) => f.sig).sort();
    expect(open.filter((sig) => sig in SIGNED_IN_ONLY)).toEqual([]);
    const digest = createHash('sha256').update(open.join('\n')).digest('hex');
    expect({ count: open.length, digest }).toEqual({ count: 53, digest: '00d084a9ef11f5ba982a24884ae79e450d9dbc8cc50324c5d04d0543ef28c355' });
    // The other side of the same line: a row moved from USER to ANYONE, or added there, moves this count.
    expect(Object.values(FUNCTION_CLASSES).filter((c) => c === 'ANYONE').length).toBe(56); // 244 and 256: two fewer; 253: three to SERVER; 255: one more
  });
  // POINT 2: a trigger function is never called directly whatever its grant: every TRIGGER row returns type trigger, and a
  // direct call raises as anon and as authenticated.
  it('every TRIGGER row returns type trigger, and a direct call raises as anon and as authenticated', async () => {
    const triggers = Object.keys(FUNCTION_CLASSES).filter((k) => FUNCTION_CLASSES[k] === 'TRIGGER');
    const rows = (await chain.db.query(`select p.oid::regprocedure::text as sig, p.prorettype = 'trigger'::regtype as is_trigger
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.filter((r) => triggers.includes(r.sig));
    expect(rows.length).toBe(triggers.length);
    expect(rows.filter((r) => !r.is_trigger).map((r) => r.sig)).toEqual([]);
    const callAs = async (role, sig) => {
      try {
        await chain.db.exec(`set request.jwt.claim.role = '${role}'; set role ${role};`);
        await chain.db.query(`select public.${sig}`);
        return 'executed';
      } catch (e) {
        return String(e?.message || e);
      } finally {
        await chain.db.exec('reset role; reset request.jwt.claim.role;');
      }
    };
    expect(FUNCTION_CLASSES['update_updated_at()']).toBe('TRIGGER');
    expect(await callAs('anon', 'update_updated_at()')).toMatch(/trigger functions can only be called as triggers/);
    expect(await callAs('authenticated', 'update_updated_at()')).toMatch(/trigger functions can only be called as triggers/);
    // EVERY row of the class, by both roles: raised by the trigger rule itself, or by a grant that is closed.
    const refused = /^trigger functions can only be called as triggers$|^permission denied for function /;
    const answers = [];
    for (const sig of triggers) for (const role of ['anon', 'authenticated']) answers.push([sig, role, await callAs(role, sig)]);
    expect(answers.length).toBe(2 * triggers.length);
    expect(answers.filter(([, , said]) => !refused.test(said)).map((a) => a.join(': '))).toEqual([]);
  });
});

describe('the three executed holes stay closed (CONFIRMED before 212 as anon / authenticated)', () => {
  const callAs = async (role, sql) => {
    try {
      await chain.db.exec(`set request.jwt.claim.role = '${role}'; set role ${role};`);
      await chain.db.query(sql);
      return 'executed';
    } catch (e) {
      return String(e?.message || e);
    } finally {
      await chain.db.exec('reset role; reset request.jwt.claim.role;');
    }
  };
  it('anon cannot read the BYOK passphrase', async () => {
    expect(await callAs('anon', 'select public._surveyor_byok_secret()')).toMatch(/permission denied/);
  });
  it("anon cannot downgrade another user", async () => {
    expect(await callAs('anon', "select public.handle_premium_downgrade('22222222-2222-2222-2222-222222222222')")).toMatch(/permission denied/);
  });
  it('a signed-in user cannot release a free narrative', async () => {
    expect(await callAs('authenticated', "select public.release_free_narrative('11111111-1111-1111-1111-111111111111')")).toMatch(/permission denied/);
  });
});

describe('part B: the default for functions created AFTER the chain (ruling G1 §3, amendment G1b)', () => {
  const priv = async (sig) => (await chain.db.query(`
    select has_function_privilege('anon', '${sig}'::regprocedure, 'execute') as anon,
           has_function_privilege('authenticated', '${sig}'::regprocedure, 'execute') as authd,
           has_function_privilege('service_role', '${sig}'::regprocedure, 'execute') as svc`)).rows[0];
  it("a function written with the repository's two lines (revoke from public; grant to service_role) is closed to anon and authenticated", async () => {
    await chain.db.exec(`create function public.zz_part_b_convention() returns int language sql as 'select 1';
      revoke all on function public.zz_part_b_convention() from public;
      grant execute on function public.zz_part_b_convention() to service_role;`);
    try {
      expect(await priv('public.zz_part_b_convention()')).toEqual({ anon: false, authd: false, svc: true });
    } finally {
      await chain.db.exec('drop function public.zz_part_b_convention();');
    }
  });
  it('a function written with NO grant statement stays executable through PUBLIC, as in plain Postgres (intended)', async () => {
    await chain.db.exec(`create function public.zz_part_b_bare() returns int language sql as 'select 1';`);
    try {
      expect(await priv('public.zz_part_b_bare()')).toEqual({ anon: true, authd: true, svc: true });
    } finally {
      await chain.db.exec('drop function public.zz_part_b_bare();');
    }
  });
  it("the migrating role's default in schema public grants execute to neither anon nor authenticated", async () => {
    const rows = (await chain.db.query(`select defaclacl::text as acl from pg_default_acl
      where defaclrole = current_user::regrole and defaclnamespace = 'public'::regnamespace and defaclobjtype = 'f'`)).rows;
    expect(rows.length).toBe(1);
    expect(rows.filter((r) => /(^|[{,])(anon|authenticated)=/.test(r.acl))).toEqual([]);
  });
});

// 212's PART B statement itself (the last `alter default privileges` of the migration), never a copy.
const PART_B_SQL = (() => {
  const f = migrationFiles().find((x) => x.startsWith('212_'));
  return splitSql(readFileSync(join(MIGRATIONS_DIR, f), 'utf8')).filter((x) => /^\s*(--[^\n]*\n\s*)*alter default privileges/i.test(x)).pop();
})();

describe("the owner's read for part B: one row, counting the role's schema row and its GLOBAL row", () => {
  /** A bare database: the three roles and the hosted default, as postgres. */
  const fresh = async () => {
    const db = new PGlite();
    await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; ${HOSTED_DEFAULTS_SQL}`);
    return db;
  };
  /** The read, beside the truth: a real function made now, as postgres, with the convention's two lines. */
  const readAndTruth = async (db) => {
    await db.exec(`create function public.zz_owner_read() returns int language sql as 'select 1';
      revoke all on function public.zz_owner_read() from public;
      grant execute on function public.zz_owner_read() to service_role;`);
    const [truth] = (await db.query(`select has_function_privilege('anon', 'public.zz_owner_read()', 'execute') as visitor,
      has_function_privilege('authenticated', 'public.zz_owner_read()', 'execute') as signed_in`)).rows;
    const [read] = (await db.query(OWNER_DEFAULT_READ_SQL)).rows;
    await db.close();
    return { truth, read: { visitor: read.new_function_handed_to_visitor, signed_in: read.new_function_handed_to_signed_in_user, as: read.running_as } };
  };
  it('212 carries the part B statement this block runs', () => {
    expect(PART_B_SQL).toMatch(/alter default privileges in schema public revoke execute on functions from anon, authenticated/i);
  });
  it('before part B: the read says yes, yes, and a new function is open to both', async () => {
    const { truth, read } = await readAndTruth(await fresh());
    expect(read).toEqual({ visitor: true, signed_in: true, as: 'postgres' });
    expect(truth).toEqual({ visitor: true, signed_in: true });
  });
  it('after part B (run as the migrating role): the read says no, no, and the new function is closed to both', async () => {
    const db = await fresh();
    await db.exec(PART_B_SQL);
    const { truth, read } = await readAndTruth(db);
    expect(read).toEqual({ visitor: false, signed_in: false, as: 'postgres' });
    expect(truth).toEqual({ visitor: false, signed_in: false });
  });
  it('part B run as ANOTHER role changes nothing for the migrating role, and the read says so (yes, yes)', async () => {
    const db = await fresh();
    await db.exec(`create role other_role nologin; grant usage, create on schema public to other_role;
      set role other_role; ${PART_B_SQL}; reset role;`);
    const { truth, read } = await readAndTruth(db);
    expect(read).toEqual({ visitor: true, signed_in: true, as: 'postgres' });
    expect(truth).toEqual({ visitor: true, signed_in: true });
  });
  it('a GLOBAL default grant (no schema) keeps a new function open after part B, and the read sees it (yes, yes)', async () => {
    const db = await fresh();
    await db.exec(`${PART_B_SQL}; alter default privileges grant execute on functions to anon, authenticated;`);
    const { truth, read } = await readAndTruth(db);
    expect(read).toEqual({ visitor: true, signed_in: true, as: 'postgres' });
    expect(truth).toEqual({ visitor: true, signed_in: true });
  });
});

describe('the standing check (the owner runs it after every deploy): EXPECT NO ROW', () => {
  it('on the chain to 212 (before 213), the check returns the three signed-in-only functions and every rule 213 closes as rows', async () => {
    const before212 = await bootHostedChain({ upTo: 212 });
    try {
      const rows = (await before212.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows.map((r) => r.function);
      expect(rows).toEqual([
        // SERVER-VEIL 7 (K): before 217 the hosted default hands a client the sanitizer and the per-member reveal (NOBODY
        // since 217) and a visitor the save's checker (SIGNED_IN_ONLY since 217)
        '_gallery_apply_member_overrides(jsonb,jsonb,jsonb,boolean,boolean,boolean)',
        '_gallery_sanitize_public_json(jsonb,text[])',
        '_gallery_world_snapshot_is_safe(jsonb)',
        // FIX 8: before 244 and 256 a client is handed these three (NOBODY since 256; SERVER since 244)
        'admin_grant_credits(uuid,integer,text)', 'admin_set_role(uuid,text)', 'bump_map_import(text)',
        // before 271 a signed-in person may ask whether the free one stands (NOBODY since 271)
        'free_narrative_available(uuid)',
        // FIX 4: before 232 the hosted default hands a client these two (NOBODY since 232)
        'has_role(uuid,text[])',
        // FIX 6: before 253 the hosted default hands a client these two (SERVER since 253)
        'list_curated_dossiers()',
        'list_founder_seats_public()',
        'profile_has_premium_access(uuid)',
        'rule public.founder_seats [UPDATE]: Holder updates own founder seat',
        'rule public.gallery_comment_reports [INSERT]: Users can report gallery comments',
        'rule public.gallery_comments [INSERT]: Users can comment on public settlements',
        'rule public.gallery_comments [UPDATE]: Users can soft delete their own gallery comments',
        'rule public.gallery_map_reports [INSERT]: Users can report public maps',
        'rule public.gallery_reactions [DELETE]: Users can remove their own gallery reactions',
        'rule public.gallery_reactions [INSERT]: Users can react to public settlements',
        'rule public.gallery_reports [INSERT]: Users can report public gallery dossiers',
        'rule public.gallery_votes [DELETE]: Users can remove their own gallery votes',
        'rule public.gallery_votes [INSERT]: Users can upvote public settlements',
        'rule public.support_messages [INSERT]: Users create support messages',
        'rule public.support_messages [UPDATE]: Users update own support ticket',
        'rule storage.objects [SELECT]: Avatar images are publicly readable',
        'rule storage.objects [SELECT]: gallery images are publicly readable',
        'rule storage.objects [SELECT]: map backdrops are publicly readable',
        // EDIT MODE 10: 225's five are not on the chain to 212; the three staff functions of 213, by name, as this list's own subject
        'set_curated(uuid,boolean,integer)', 'set_featured(uuid,boolean,integer)', 'set_featured_map(uuid,boolean,integer)',
        'trigger public.support_messages: trg_support_ticket_number is not in its 213 form',
      ]);
    } finally {
      await before212.db.close();
    }
  }, PGLITE_BOOT_TIMEOUT_MS);

  // Each door 213 closes, re-opened on the whole chain (as the rule or grant stood before 212, or under another
  // name, or written FOR ALL): the check returns its row, and only its row.
  /** Re-open one door on the whole chain; the check must return its row and only its row; then close it again. */
  const reopened = async (open, close, row) => {
    await chain.db.exec(open);
    try {
      expect((await chain.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows.map((r) => r.function)).toEqual([row]);
    } finally {
      await chain.db.exec(close);
    }
  };
  it("re-opened, U1 a staff function granted to visitors again: the check returns its row", () => reopened('grant execute on function public.set_featured(uuid,boolean,integer) to anon', 'revoke execute on function public.set_featured(uuid,boolean,integer) from anon', 'set_featured(uuid,boolean,integer)'));
  it("re-opened, U2 the comment update rule: the check returns its row", () => reopened('create policy zz_u2 on public.gallery_comments for update using (auth.uid() = user_id)', 'drop policy zz_u2 on public.gallery_comments', 'rule public.gallery_comments [UPDATE]: zz_u2'));
  it("re-opened, U3 the seat update rule: the check returns its row", () => reopened('create policy zz_u3 on public.founder_seats for update using (auth.uid() = holder_user_id)', 'drop policy zz_u3 on public.founder_seats', 'rule public.founder_seats [UPDATE]: zz_u3'));
  it("re-opened, U4 a bucket read rule by the bucket alone: the check returns its row", () => reopened("create policy zz_u4 on storage.objects for select using (bucket_id = 'avatars')", 'drop policy zz_u4 on storage.objects', 'rule storage.objects [SELECT]: zz_u4'));
  it("re-opened, U4 a bucket rule written FOR ALL: the check returns its row", () => reopened("create policy zz_u4all on storage.objects for all using (bucket_id = 'gallery-images')", 'drop policy zz_u4all on storage.objects', 'rule storage.objects [ALL]: zz_u4all'));
  it("re-opened, S3 the comment insert rule: the check returns its row", () => reopened('create policy zz_s3 on public.gallery_comments for insert with check (auth.uid() = user_id)', 'drop policy zz_s3 on public.gallery_comments', 'rule public.gallery_comments [INSERT]: zz_s3'));
  it("re-opened, S4 a ticket insert rule without its pins: the check returns its row", () => reopened('create policy zz_s4 on public.support_messages for insert with check (auth.uid() = user_id)', 'drop policy zz_s4 on public.support_messages', 'rule public.support_messages [INSERT]: zz_s4'));
  it("re-opened, S5 a vote rule: the check returns its row", () => reopened('create policy zz_s5v on public.gallery_votes for insert with check (auth.uid() = user_id)', 'drop policy zz_s5v on public.gallery_votes', 'rule public.gallery_votes [INSERT]: zz_s5v'));
  it("re-opened, S5 a reaction rule: the check returns its row", () => reopened('create policy zz_s5r on public.gallery_reactions for delete using (auth.uid() = user_id)', 'drop policy zz_s5r on public.gallery_reactions', 'rule public.gallery_reactions [DELETE]: zz_s5r'));
  it("re-opened, S5 a dossier report rule: the check returns its row", () => reopened('create policy zz_s5d on public.gallery_reports for insert with check (auth.uid() = user_id)', 'drop policy zz_s5d on public.gallery_reports', 'rule public.gallery_reports [INSERT]: zz_s5d'));
  it("re-opened, S5 a map report rule: the check returns its row", () => reopened('create policy zz_s5m on public.gallery_map_reports for insert with check (auth.uid() = user_id)', 'drop policy zz_s5m on public.gallery_map_reports', 'rule public.gallery_map_reports [INSERT]: zz_s5m'));
  it("re-opened, S5 a comment report rule: the check returns its row", () => reopened('create policy zz_s5c on public.gallery_comment_reports for insert with check (auth.uid() = user_id)', 'drop policy zz_s5c on public.gallery_comment_reports', 'rule public.gallery_comment_reports [INSERT]: zz_s5c'));
  it("re-opened, S8 a vote rule written FOR ALL: the check returns its row", () => reopened('create policy zz_s8 on public.gallery_votes for all using (auth.uid() = user_id)', 'drop policy zz_s8 on public.gallery_votes', 'rule public.gallery_votes [ALL]: zz_s8'));
  it("re-opened, S9 the ticket owner update rule: the check returns its row", () => reopened('create policy zz_s9 on public.support_messages for update using (auth.uid() = user_id)', 'drop policy zz_s9 on public.support_messages', 'rule public.support_messages [UPDATE]: zz_s9'));
  it("re-opened, S9 a ticket rule written FOR ALL: the check returns its row", () => reopened('create policy zz_s9all on public.support_messages for all using (auth.uid() = user_id)', 'drop policy zz_s9all on public.support_messages', 'rule public.support_messages [ALL]: zz_s9all'));
  it("re-opened, S9 a ticket rule written FOR ALL that carries the four insert pins (it still lets the owner update): the check returns its row", () => reopened("create policy zz_s9pinned on public.support_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id and status = 'new' and priority = 'normal' and assignee is null and linked_faq is null)", 'drop policy zz_s9pinned on public.support_messages', 'rule public.support_messages [ALL]: zz_s9pinned'));

  it('re-opened, S10 a ticket insert rule without its owner test: the check returns its row', () => reopened(
    "create policy zz_s10o on public.support_messages for insert with check (status = 'new' and priority = 'normal' and assignee is null and linked_faq is null)",
    'drop policy zz_s10o on public.support_messages', 'rule public.support_messages [INSERT]: zz_s10o'));
  it('re-opened, S10 a ticket insert rule holding its terms inside an OR: the check returns its row', () => reopened(
    "create policy zz_s10or on public.support_messages for insert with check ((auth.uid() = user_id and status = 'new' and priority = 'normal' and assignee is null and linked_faq is null) or category = 'billing')",
    'drop policy zz_s10or on public.support_messages', 'rule public.support_messages [INSERT]: zz_s10or'));
  it('re-opened, S10 a staff-only ticket rule written FOR ALL without the insert terms: the check returns its row', () => reopened(
    'create policy zz_s10all on public.support_messages for all using (public.current_user_is_support_or_higher()) with check (public.current_user_is_support_or_higher())',
    'drop policy zz_s10all on public.support_messages', 'rule public.support_messages [ALL]: zz_s10all'));
  it('re-opened, S10 the ticket number trigger function made a definer: the check returns its row', () => reopened(
    'alter function public.support_ticket_assign_number() security definer',
    'alter function public.support_ticket_assign_number() security invoker',
    'trigger public.support_messages: trg_support_ticket_number is not in its 213 form'));
  it('re-opened, S10 the ticket number trigger disabled: the check returns its row', () => reopened(
    'alter table public.support_messages disable trigger trg_support_ticket_number',
    'alter table public.support_messages enable trigger trg_support_ticket_number',
    'trigger public.support_messages: trg_support_ticket_number is not in its 213 form'));
  it("re-opened, S10 the ticket number trigger function put back to 055's body: the check returns its row", async () => {
    const [{ def }] = (await chain.db.query("select pg_get_functiondef('public.support_ticket_assign_number()'::regprocedure) as def")).rows;
    await reopened(`create or replace function public.support_ticket_assign_number() returns trigger language plpgsql set search_path = public as $f$
      begin
        if new.ticket_number is null then new.ticket_number := public.format_ticket_number(nextval('public.support_ticket_seq')); end if;
        new.updated_at := now();
        return new;
      end $f$`, def, 'trigger public.support_messages: trg_support_ticket_number is not in its 213 form');
  });
  it('re-opened, S11 a rule whose USING calls a staff test but whose CHECK does not: the check returns its row', () => reopened(
    'create policy zz_s11half on public.gallery_reports for update using (public.current_user_is_support_or_higher()) with check (true)',
    'drop policy zz_s11half on public.gallery_reports', 'rule public.gallery_reports [UPDATE]: zz_s11half'));
  it('re-opened, S12 a rule that ORs a staff call with an end-user branch: the check returns its row', () => reopened(
    'create policy zz_s12or on public.gallery_comments for update using (public.current_user_is_support_or_higher() or auth.uid() = user_id)',
    'drop policy zz_s12or on public.gallery_comments', 'rule public.gallery_comments [UPDATE]: zz_s12or'));
  it('re-opened, S12 a rule written with has_role: the check returns its row', () => reopened(
    "create policy zz_s12hr on public.gallery_votes for delete using (public.has_role(auth.uid(), array['admin']))",
    'drop policy zz_s12hr on public.gallery_votes', 'rule public.gallery_votes [DELETE]: zz_s12hr'));
  it('re-opened, a bucket read rule holding the own-folder test inside an OR: the check returns its row', () => reopened(
    "create policy zz_or_folder on storage.objects for select using ((bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text) or true)",
    'drop policy zz_or_folder on storage.objects', 'rule storage.objects [SELECT]: zz_or_folder'));
  it('re-opened, the staff status rule on tickets re-opened to every caller under its own name: the check returns its row', () => reopened(
    'create policy "Elevated update support message status" on public.support_messages for update using (true) with check (true)',
    'drop policy "Elevated update support message status" on public.support_messages',
    'rule public.support_messages [UPDATE]: Elevated update support message status'));
  it('a staff-only rule on one of those tables is not a row (every expression calls a staff test)', async () => {
    await chain.db.exec('create policy zz_staff on public.gallery_comments for update using (public.current_user_is_support_or_higher()) with check (public.current_user_is_support_or_higher())');
    try {
      expect((await chain.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows).toEqual([]);
    } finally {
      await chain.db.exec('drop policy zz_staff on public.gallery_comments');
    }
  });
  it('after 212: no function a visitor or a signed-in user can execute is outside the register\'s USER, ANYONE or KEPT_OPEN rows', async () => {
    expect((await chain.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows).toEqual([]);
  });
  it('a server-only function written with the two convention lines under the OLD default shows as a row', async () => {
    await chain.db.exec(`alter default privileges in schema public grant execute on functions to anon, authenticated;
      create function public.zz_standing_plant() returns int language sql as 'select 1';
      revoke all on function public.zz_standing_plant() from public;
      grant execute on function public.zz_standing_plant() to service_role;`);
    try {
      const rows = (await chain.db.query(standingCheckSql(FUNCTION_CLASSES, SIGNED_IN_ONLY))).rows.map((r) => r.function);
      expect(rows).toEqual(['zz_standing_plant()']);
    } finally {
      await chain.db.exec(`drop function public.zz_standing_plant(); ${PART_B_SQL};`);
    }
  });
});
