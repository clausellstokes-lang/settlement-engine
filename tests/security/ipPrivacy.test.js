/**
 * ipPrivacy.test.js — A+ #5 (pseudonymous ID/IP logging policy regression pin).
 *
 * Locks the IP half of docs/PRIVACY_LOGGING.md: raw IP addresses are TRANSIENT
 * only (rate-limit key, bot-rejection log line, country lookup) and are NEVER
 * persisted to an analytics/telemetry row. The fingerprint half is locked by
 * tests/lib/structuralFingerprint.test.js.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MIGRATIONS = join(ROOT, 'supabase', 'migrations');

// Strip SQL/JS comments so a column NAMED in a comment doesn't false-trip.
function stripSql(s) {
  return s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('#5 — analytics schema never persists a raw IP address', () => {
  // The analytics/telemetry/research migrations (036+). A raw-IP column would be
  // an `inet` type or a column named like an address.
  const analyticsMigrations = readdirSync(MIGRATIONS)
    .filter((f) => /^(0[3-9][0-9]|[1-9][0-9]{2})_.*\.sql$/.test(f) && Number(f.slice(0, 3)) >= 36);

  it('there are analytics migrations to inspect (pin not vacuous)', () => {
    expect(analyticsMigrations.length).toBeGreaterThanOrEqual(4);
  });

  it('no analytics migration declares an inet column or a raw-IP column', () => {
    const offenders = [];
    for (const f of analyticsMigrations) {
      let sql = stripSql(readFileSync(join(MIGRATIONS, f), 'utf8'));
      if (f === '257_small_cures.sql') {
        // bump_public_view reads the edge's address in a variable, to hash it, and writes down two values alone.
        const body = sql.match(/function public\.bump_public_view[\s\S]*?\$\$([\s\S]*?)\$\$/)?.[1] ?? '';
        expect(body.match(/insert into[^;]*?values[^;]*?\)/g)).toEqual([expect.stringMatching(/^insert into public\.gallery_views \(settlement_id, viewer_key\)\s+values \(v_id, v_key\)$/)]);
        expect(body.match(/v_key := [^;]*v_address[^;]*;/g)).toEqual([expect.stringContaining('encode(sha256(')]);
        sql = sql.replace(body, '');
      }
      // `inet`/`cidr` postgres types, or a column named for an address.
      if (/\b(inet|cidr)\b/i.test(sql)) offenders.push(`${f}: inet/cidr type`);
      if (/\b(ip_address|client_ip|raw_ip|remote_ip|user_ip)\b/i.test(sql)) offenders.push(`${f}: raw-ip column`);
    }
    expect(offenders, `analytics migrations persisting raw IP: ${JSON.stringify(offenders)}`).toEqual([]);
  });
});

describe('#5 — ingest-events persists coarse country, not raw IP', () => {
  const src = readFileSync(join(ROOT, 'supabase', 'functions', 'ingest-events', 'index.ts'), 'utf8');

  it('derives and persists a 2-letter country code (coarse geo)', () => {
    expect(src).toMatch(/cf-ipcountry|x-vercel-ip-country/);
    expect(src).toMatch(/\bcountry\b/);
  });

  it('does not bind raw IP into a persisted row (ip is a transient rate-limit key only)', () => {
    // The ONLY legitimate ip use is the rate-limit bucket key `ip:${address}`.
    // A persisted-row binding would look like `ip: address` (object property) or
    // an `ip` column assignment — neither may appear, nor the request's own `meta.ip`.
    expect(src).not.toMatch(/\bip['"]?\s*:\s*(address|meta\.ip)/);
    expect(src).not.toMatch(/meta\.ip/);
    // Sanity: the transient rate-limit key form IS present (so the negative
    // assertions above aren't passing simply because the address vanished).
    expect(src).toMatch(/`ip:\$\{address\}`/);
  });
});

describe('every door counts a caller by one address', () => {
  const FUNCTIONS = join(ROOT, 'supabase', 'functions');
  const sources = readdirSync(FUNCTIONS, { recursive: true })
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== join('_shared', 'requestMeta.ts'))
    .map((f) => [f, readFileSync(join(FUNCTIONS, f), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))]);

  it("the request's own `ip` goes to the human check alone; no count is kept by it", () => {
    const uses = sources.flatMap(([f, lines]) => lines
      .filter((l) => /meta\.ip\b|readRequestMeta\(req\)(\.ip\b|;)/.test(l)).map((l) => `${f}: ${l.trim()}`));
    expect(uses).toEqual([
      'create-checkout/index.ts: const { ip: captchaIp } = readRequestMeta(req);',
      'verify-single-dossier/index.ts: const turnstile = await verifyTurnstile(captchaToken, readRequestMeta(req).ip);',
    ]);
  });

  it('the doors that count by address count by `countedCaller`, or by the two it is made of', () => {
    const counts = sources.filter(([f, lines]) => !f.startsWith('_shared') && lines.some((l) => /countedCaller\(req\)|countedAddress\(/.test(l)))
      .map(([f]) => f.split(/[\\/]/)[0]).sort();
    expect(counts).toEqual(['ai-analyst', 'auth-recovery', 'construct-realm', 'construct-settlement', 'create-checkout', 'create-customer-portal', 'custom-content',
      'engine-generate', 'generate-chronicle', 'generate-narrative', 'ingest-events', 'interpret-session', 'interview', 'log-client-error', 'parley', 'send-email',
      'surveyor-autonomy', 'surveyor-byok', 'verify-checkout-session', 'verify-single-dossier']);
  });
});
