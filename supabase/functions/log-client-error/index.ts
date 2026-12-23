/**
 * log-client-error — production sink for client-side error reports.
 *
 * src/lib/errorReporter.js fire-and-forgets a small JSON payload (sendBeacon →
 * fetch+keepalive) to VITE_ERROR_REPORT_URL on render crashes / unhandled
 * rejections. This is that endpoint: it bounds + stores the report in
 * public.client_error_events (migration 081) so a solo operator can SEE shipped
 * regressions instead of waiting for a user complaint.
 *
 * Trust posture: ANONYMOUS by design (sendBeacon cannot set an Authorization
 * header, and a crash may happen before/after auth). So it is hardened like the
 * other anon endpoints — bot-guarded, its body held to a cap before it is read,
 * payload length-bounded, the address hashed (never stored raw), and each address
 * counted by the minute and by the day on the shared limiter. Deploy with
 * verify_jwt = false (config.toml).
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { botGuard, edgeClientIp } from '../_shared/requestMeta.ts';
import { checkUserIpRate, countedAddress, readBodyWithin } from '../_shared/rateLimit.ts';
import { getCorsHeaders as sharedCorsHeaders } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
// Reuse the analytics IP pepper so a raw IP is never stored or correlatable
// across tables without the secret.
const PEPPER = Deno.env.get('ANALYTICS_HASH_PEPPER') || '';

// The count of one address, on the shared limiter (`ingest_check_rate`): the minute's, then the
// day's. A report over the minute's count does not spend the day's.
const RATE_WINDOWS = [
  { prefix: 'lcem', max: 60, windowSeconds: 60 },
  { prefix: 'lced', max: 300, windowSeconds: 86_400 },
];

const MAX_BODY_BYTES = 64 * 1024;

function corsHeaders(req: Request) {
  return sharedCorsHeaders(req, { methods: 'POST, OPTIONS' });
}

function json(payload: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

async function sha256hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Bound a free-text field: coerce to string, cap length, else null. What is kept is text the
 *  table can hold: no NUL, and no half of a letter written in two units. */
function strBound(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const s = v.replaceAll('\0', '').slice(0, max).replace(/[\uD800-\uDBFF]$/, '').toWellFormed();
  return s.length ? s : null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// The pattern of a page's address ('/settlements/:id'): plain words and marks alone.
const PAGE_RE = /^\/[a-z:/-]{0,79}$/;
// The same closed list as BROWSER_FAMILIES in src/lib/batchFacts.js.
const BROWSERS = new Set(['chrome', 'safari', 'firefox', 'edge', 'samsung', 'other']);

/** The value when it passes, else null. */
function textOrNull(v: unknown, passes: (s: string) => boolean): string | null {
  return typeof v === 'string' && passes(v) ? v : null;
}

// A minted seed (generateSeed of src/kernel/prng.js; the older settlements have shorter ones), or the
// seed of a sample with whatever a copy of it adds after its number.
const MINTED_SEED_RE = /^(?:[0-9a-z]{14}|[0-9a-z]{17}|[0-9a-z]{24}|[0-9a-z]{37})$/;
const SAMPLE_SEED_RE = /^([a-z]{3,20}-[0-9][0-9a-z]{2,3})(?:-[0-9a-z]{4,12})?$/;

/** The seed a report may store: a minted one whole, a sample's without what follows its number, else null. */
export function plainSeed(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  return MINTED_SEED_RE.test(v) ? v : SAMPLE_SEED_RE.exec(v)?.[1] ?? null;
}

function defaultAdminClient() {
  return createClient(SUPABASE_URL!, SERVICE_KEY!);
}

/**
 * Exported handler with an injectable `deps` seam (production passes nothing) so
 * the trust boundary — bot reject, method gate, payload bounding, rate limit,
 * insert shape — is execution-testable without a live Supabase.
 */
export async function handleLogClientError(
  req: Request,
  deps: { adminClient?: () => ReturnType<typeof createClient> } = {},
): Promise<Response> {
  const makeAdminClient = deps.adminClient ?? defaultAdminClient;
  const cors = corsHeaders(req);

  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  // Bot guard: a real browser's sendBeacon/fetch carries a browser UA; obvious
  // automation is rejected at the door (same policy as the other anon sinks).
  const guard = botGuard(req, 'log-client-error');
  if (guard.reject) return guard.reject;

  let body: Record<string, unknown>;
  try {
    const wire = await readBodyWithin(req, MAX_BODY_BYTES);
    if (wire === null) return json({ error: 'payload_too_large', maxBytes: MAX_BODY_BYTES }, 413, cors);
    body = JSON.parse(new TextDecoder().decode(wire));
  } catch {
    return json({ error: 'Invalid JSON' }, 400, cors);
  }
  if (!body || typeof body !== 'object') return json({ error: 'Invalid body' }, 400, cors);

  // The edge-set address as the other doors count it, hashed: the limiter's keys and the row
  // hold the hash alone.
  const ipHash = await sha256hex(`${countedAddress(edgeClientIp(req))}|${PEPPER}`);

  const admin = makeAdminClient();

  // FAIL CLOSED: a report over the count and a limiter error alike get a 202
  // accepted-but-not-stored; the fire-and-forget reporter never sees an error.
  for (const { prefix, max, windowSeconds } of RATE_WINDOWS) {
    const under = await checkUserIpRate(admin, {
      prefix, userId: `ip:${ipHash}`, userMax: max, userWindowSeconds: windowSeconds,
    });
    if (!under) return json({ ok: true, throttled: true }, 202, cors);
  }

  const forensics = (body.forensics && typeof body.forensics === 'object') ? body.forensics as Record<string, unknown> : {};
  const row = {
    kind: strBound(body.kind, 64) ?? 'error',
    message: strBound(body.message, 1000) ?? 'unknown error',
    stack: strBound(body.stack, 4000),
    component_stack: strBound(body.componentStack, 4000),
    url: strBound(body.url, 2000),
    ua: strBound(guard.meta.ua, 500),
    release: strBound(body.release, 100),
    ip_hash: ipHash,
    session_id: textOrNull(body.sessionId, (s) => UUID_RE.test(s)),
    page: textOrNull(body.page, (s) => PAGE_RE.test(s)),
    browser: textOrNull(body.browser, (s) => BROWSERS.has(s)),
    seed: plainSeed(forensics.seed),
  };

  const { error } = await admin.from('client_error_events').insert(row);
  if (error) {
    // The reporter is fire-and-forget; still log server-side for the operator.
    console.error('[log-client-error] insert failed:', error.message);
    return json({ ok: false }, 500, cors);
  }
  return json({ ok: true }, 200, cors);
}

if (import.meta.main) {
  serve((req) => handleLogClientError(req));
}
