/**
 * authRecoveryCounts.pglite.test.js: the counts of `auth-recovery`, driven on the real handler
 * (bundled from supabase/functions/auth-recovery/index.ts) and on the real counting function
 * (`consume_recovery_rate_limit`, migration 066) in a scratch database whose clock the case sets.
 */
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const MIG_066 = resolve(ROOT, 'supabase/migrations/066_security_questions_and_recovery.sql');
const ENTRY = resolve(ROOT, 'supabase/functions/auth-recovery/index.ts');
const ORDINARY_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36';
const PERSON = 'person@example.com';

/** @type {PGlite} */ let db;
/** @type {(req: Request, deps?: object) => Promise<Response>} */ let handle;
/** The compares the handler asked for, in order. */
let compares = 0;

beforeAll(async () => {
  globalThis.Deno ??= /** @type {any} */ ({ env: { get: () => '' } });
  const dir = mkdtempSync(join(tmpdir(), 'auth-recovery-'));
  try {
    const outfile = join(dir, 'authRecovery.mjs');
    await build({
      entryPoints: [ENTRY], outfile, bundle: true, format: 'esm', platform: 'node', target: 'node20', logLevel: 'silent',
      plugins: [{
        name: 'deno-url-stubs',
        setup(b) {
          b.onResolve({ filter: /^https:\/\// }, (args) => ({ path: args.path, namespace: 'stub' }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
            contents: 'export function serve() {} export function createClient() { throw new Error("the case passes its own client"); }',
            loader: 'js',
          }));
        },
      }],
    });
    ({ handleAuthRecovery: handle } = await import(pathToFileURL(outfile).href));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  db = await new PGlite();
  const fn = readFileSync(MIG_066, 'utf8')
    .match(/^create or replace function public\.consume_recovery_rate_limit\b[\s\S]*?\$\$;/im)[0];
  expect(fn).toContain('from now()');
  await db.exec(`
    create table public.recovery_rate_limits (
      scope_type text not null, scope_key text not null, window_start timestamptz not null,
      count integer not null default 0, primary key (scope_type, scope_key, window_start));
    ${fn.replace('from now()', "from current_setting('case.now')::timestamptz")}
  `);
}, 60_000);
afterAll(async () => { await db?.close(); });
beforeEach(async () => {
  compares = 0;
  await db.exec('truncate public.recovery_rate_limits;');
  await at('2026-01-05T10:01:00Z');
});

const at = (iso) => db.query("select set_config('case.now', $1, false)", [iso]);

/** The service-role client: the count is the database's; the answer "rover" is the right one. */
const client = {
  rpc: async (name, args) => {
    if (name === 'consume_recovery_rate_limit') {
      const { rows } = await db.query('select public.consume_recovery_rate_limit($1,$2,$3,$4,$5) as r',
        [args.p_ip, args.p_email, args.p_window_seconds, args.p_ip_limit, args.p_email_limit]);
      return { data: rows[0].r, error: null };
    }
    if (name === 'pick_recovery_question') return { data: [{ account_exists: true, slot: 1, question_id: 'first_pet' }], error: null };
    if (name === 'verify_recovery_answer') { compares += 1; return { data: args.p_answer === 'rover', error: null }; }
    return { data: false, error: null };
  },
  auth: { admin: { generateLink: async () => ({ data: null, error: null }) } },
};

async function send(address, body) {
  const res = await handle(new Request('https://edge.test/auth-recovery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'user-agent': ORDINARY_UA, 'cf-connecting-ip': address },
    body: JSON.stringify(body),
  }), { adminClient: () => client });
  return { status: res.status, body: await res.json() };
}
const ask = (address, email = PERSON) => send(address, { action: 'lookup', email });
const answer = (address, text, email = PERSON) => send(address, { action: 'verify', email, slot: 1, answer: text });

describe('auth-recovery: its counts', () => {
  it('each window keeps a count of its own', async () => {
    for (let i = 0; i < 3; i++) expect((await ask('203.0.113.7')).status).toBe(200);
    expect(await answer('203.0.113.7', 'rover')).toEqual({ status: 200, body: { ok: true } });
    // The answers given do not count as questions asked.
    expect((await ask('203.0.113.7')).status).toBe(200);
  });

  it('the address is counted first, then the account', async () => {
    for (let i = 0; i < 10; i++) expect((await ask('203.0.113.7', `other-${i}@example.com`)).status).toBe(200);
    for (let i = 0; i < 6; i++) expect((await ask('203.0.113.7')).status).toBe(429);
    expect((await ask('198.51.100.4')).status).toBe(200);
    for (let i = 0; i < 10; i++) await answer('203.0.113.7', 'wrong', `other-${i}@example.com`);
    for (let i = 0; i < 4; i++) expect((await answer('203.0.113.7', 'wrong')).status).toBe(429);
    expect(await answer('198.51.100.4', 'rover')).toEqual({ status: 200, body: { ok: true } });
  }, 30_000);

  it('an address is counted as the other doors count it', async () => {
    for (let i = 0; i < 10; i++) expect((await ask(`2001:db8:1:2::${i + 1}`, `other-${i}@example.com`)).status).toBe(200);
    expect((await ask('2001:db8:1:2::ff')).status).toBe(429);
    expect((await ask('2001:db8:1:3::1')).status).toBe(200);
  });

  it('an account admits three answers an hour and five questions a quarter of an hour, from any address', async () => {
    const statuses = [];
    for (const minute of ['01', '16', '31', '46']) {
      await at(`2026-01-05T10:${minute}:00Z`);
      for (let i = 0; i < 2; i++) statuses.push((await answer(`198.51.100.${minute}`, 'wrong')).status);
    }
    expect(statuses).toEqual([200, 200, 200, 429, 429, 429, 429, 429]);
    expect(compares).toBe(3);
    const asked = [];
    for (let i = 0; i < 6; i++) asked.push((await ask(`198.51.100.${i}`)).status);
    expect(asked).toEqual([200, 200, 200, 200, 200, 429]);
  }, 30_000);

  it('the case of the letters and the spaces about an address do not make a second account', async () => {
    const written = [PERSON, 'Person@Example.com', ` ${PERSON} `, PERSON.toUpperCase()];
    const statuses = [];
    for (const [i, email] of written.entries()) statuses.push((await answer(`198.51.100.${i}`, 'wrong', email)).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
  });
});
