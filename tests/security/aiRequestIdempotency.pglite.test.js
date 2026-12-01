/**
 * aiRequestIdempotency.pglite.test.js — pins the AI-spend idempotency wall,
 * public.claim_ai_request + attach_ai_spend_to_claim over public.ai_request_claims
 * (migration 119_ai_request_idempotency.sql).
 *
 * This is what stops a retried generate-narrative request (same idempotency key
 * within the TTL) from double-charging: the first caller wins the claim, a retry
 * is told it's a duplicate and handed the prior spend_id instead of spending
 * again. It was REAL BUT UNPINNED (the migration header even names this exact
 * test path). Runs the real PL/pgSQL against pglite and asserts:
 *   - the first claim wins ({duplicate:false});
 *   - a retry within TTL is a duplicate and returns the prior spend_id;
 *   - once the TTL has lapsed, a fresh claim wins again;
 *   - a null/empty user or key is a no-op ({duplicate:false}, never a false dup).
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const MIG = resolve(process.cwd(), 'supabase', 'migrations', '119_ai_request_idempotency.sql');
const have = existsSync(MIG);
const SRC = have ? readFileSync(MIG, 'utf-8') : '';

function extractFn(src, name) {
  const m = src.match(new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'im'));
  if (!m) throw new Error(`could not extract ${name}`);
  return m[0];
}

const UID = '11111111-1111-1111-1111-111111111111';
const SPEND = '99999999-9999-9999-9999-999999999999';

let db;
const claim = async (user, key, ttl = 180) =>
  (await db.query('select public.claim_ai_request($1, $2, $3) as r', [user, key, ttl])).rows[0].r;
const attach = (user, key, spendId) =>
  db.query('select public.attach_ai_spend_to_claim($1, $2, $3)', [user, key, spendId]);

it('migration 119 is present (suite is not vacuous)', () => {
  expect(have).toBe(true);
});

describe.runIf(have)('claim_ai_request idempotency (pglite, 119)', () => {
  beforeAll(async () => {
    db = await new PGlite();
    // Self-contained: just the claims table the RPCs read/write.
    await db.exec(`
      create table public.ai_request_claims (
        user_id     uuid        not null,
        request_key text        not null,
        spend_id    uuid,
        created_at  timestamptz not null default now(),
        primary key (user_id, request_key)
      );
    `);
    await db.exec(extractFn(SRC, 'claim_ai_request'));
    await db.exec(extractFn(SRC, 'attach_ai_spend_to_claim'));
  }, 60000);

  beforeEach(async () => {
    await db.exec('truncate public.ai_request_claims;');
  });

  it('the FIRST claim wins (duplicate:false)', async () => {
    expect(await claim(UID, 'k1')).toEqual({ duplicate: false });
  });

  it('a RETRY within TTL is a duplicate and returns the prior spend_id', async () => {
    expect((await claim(UID, 'k2')).duplicate).toBe(false); // winner
    await attach(UID, 'k2', SPEND);                          // the winner captured a spend
    const retry = await claim(UID, 'k2');                    // retry within TTL
    expect(retry.duplicate).toBe(true);
    expect(retry.spend_id).toBe(SPEND);                      // hands back the original charge
  });

  it('once the TTL has lapsed, a fresh claim WINS again (not a false duplicate)', async () => {
    expect((await claim(UID, 'k3')).duplicate).toBe(false);
    // Backdate the real claim beyond a positive TTL. Passing ttl <= 0 is not a
    // clock control: the function clamps it to 0, and its strict created_at < now()
    // sweep can compare equal at pglite's timestamp precision.
    await db.query(`
      update public.ai_request_claims
      set created_at = now() - interval '181 seconds'
      where user_id = $1 and request_key = $2
    `, [UID, 'k3']);
    expect((await claim(UID, 'k3', 180)).duplicate).toBe(false);
  });

  it('distinct keys never collide (independent claims)', async () => {
    expect((await claim(UID, 'a')).duplicate).toBe(false);
    expect((await claim(UID, 'b')).duplicate).toBe(false);
  });

  it('a null/empty user or key is a no-op (duplicate:false, never a false dup)', async () => {
    expect(await claim(null, 'k')).toEqual({ duplicate: false });
    expect(await claim(UID, '')).toEqual({ duplicate: false });
    // The no-op guard must not have written a row that a later real claim trips on.
    expect((await db.query('select count(*)::int c from public.ai_request_claims')).rows[0].c).toBe(0);
  });
});

// ── 212: the claim stores a fingerprint of the request and reports whether a repeat matches it ──
const MIG_212 = resolve(process.cwd(), 'supabase', 'migrations', '212_close_staff_comment_seat_bucket_paths.sql');
const SRC_212 = existsSync(MIG_212) ? readFileSync(MIG_212, 'utf-8') : '';

it('migration 212 is present (its suite is not vacuous)', () => {
  expect(existsSync(MIG_212)).toBe(true);
});

describe.runIf(have && SRC_212)('claim_ai_request with a request fingerprint (pglite, 212)', () => {
  let db212;
  const claim4 = async (user, key, fingerprint, ttl = 180) =>
    (await db212.query('select public.claim_ai_request($1, $2, $3, $4) as r', [user, key, ttl, fingerprint])).rows[0].r;

  beforeAll(async () => {
    db212 = await new PGlite();
    await db212.exec(`
      create table public.ai_request_claims (
        user_id     uuid        not null,
        request_key text        not null,
        spend_id    uuid,
        created_at  timestamptz not null default now(),
        primary key (user_id, request_key)
      );
    `);
    await db212.exec(extractFn(SRC, 'claim_ai_request'));
    await db212.exec(extractFn(SRC, 'attach_ai_spend_to_claim'));
    // 212's own statements: the column, the drop of the three-argument form, the four-argument form.
    const alter = SRC_212.match(/^alter table public\.ai_request_claims add column if not exists request_fingerprint text;/m);
    const drop = SRC_212.match(/^drop function if exists public\.claim_ai_request\(uuid, text, integer\);/m);
    expect(alter && drop).toBeTruthy();
    await db212.exec(alter[0]);
    await db212.exec(drop[0]);
    await db212.exec(extractFn(SRC_212, 'claim_ai_request'));
  }, 60000);

  beforeEach(async () => {
    await db212.exec('truncate public.ai_request_claims;');
  });

  it('only the four-argument form remains (one form: a named-argument call is never ambiguous)', async () => {
    const forms = (await db212.query(`select p.oid::regprocedure::text as sig from pg_proc p
      where p.proname = 'claim_ai_request' order by 1`)).rows.map((r) => r.sig);
    expect(forms).toEqual(['claim_ai_request(uuid,text,integer,text)']);
    // The edge function's named call (p_user, p_key, p_fingerprint) resolves to it.
    expect((await db212.query(`select public.claim_ai_request(p_user => $1, p_key => 'named', p_fingerprint => 'f') as r`, [UID])).rows[0].r)
      .toEqual({ duplicate: false });
  });

  it('the first claim wins and stores its fingerprint', async () => {
    expect(await claim4(UID, 'f1', 'fp-a')).toEqual({ duplicate: false });
    expect((await db212.query('select request_fingerprint from public.ai_request_claims where request_key = $1', ['f1'])).rows)
      .toEqual([{ request_fingerprint: 'fp-a' }]);
  });

  it('a repeat with the same fingerprint is a duplicate of the same request, with the prior spend_id', async () => {
    await claim4(UID, 'f2', 'fp-a');
    await db212.query('select public.attach_ai_spend_to_claim($1, $2, $3)', [UID, 'f2', SPEND]);
    expect(await claim4(UID, 'f2', 'fp-a')).toEqual({ duplicate: true, spend_id: SPEND, same_request: true });
  });

  it('a repeat with a different fingerprint is a duplicate of a DIFFERENT request', async () => {
    await claim4(UID, 'f3', 'fp-a');
    expect(await claim4(UID, 'f3', 'fp-b')).toEqual({ duplicate: true, spend_id: null, same_request: false });
  });

  it('a missing fingerprint on either side is never the same request', async () => {
    await claim4(UID, 'f4', null);
    expect((await claim4(UID, 'f4', null)).same_request).toBe(false);
    expect((await claim4(UID, 'f4', 'fp-a')).same_request).toBe(false);
    await claim4(UID, 'f5', 'fp-a');
    expect((await claim4(UID, 'f5', null)).same_request).toBe(false);
  });

  it('after the TTL the key is a fresh claim, and it stores the new fingerprint', async () => {
    await claim4(UID, 'f6', 'fp-a');
    await db212.query(`update public.ai_request_claims set created_at = now() - interval '181 seconds' where request_key = 'f6'`);
    expect(await claim4(UID, 'f6', 'fp-b')).toEqual({ duplicate: false });
    expect((await claim4(UID, 'f6', 'fp-b')).same_request).toBe(true);
  });
});
