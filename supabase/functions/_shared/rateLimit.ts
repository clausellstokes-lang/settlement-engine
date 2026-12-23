/**
 * supabase/functions/_shared/rateLimit.ts — per-user + per-IP fixed-window rate
 * gate built on the EXISTING `ingest_check_rate` RPC (migration 036 — the generic
 * keyed limiter already deployed and used by ingest-events / account-actions).
 *
 * Purpose: give a function that today has NO server-side limit a per-user +
 * per-IP ceiling WITHOUT a new migration. This reuses the existing limiter idiom
 * rather than inventing a second one (see the Wave-D rate-limit audit). A true
 * cross-instance token bucket (smooth refill, one table) would be stronger but is
 * a schema change — owner-gated; see docs/PERIMETER_RUNBOOK.md.
 *
 * FAIL CLOSED (mirrors ingest-events / account-actions / log-client-error): any
 * RPC error or thrown transport error, or either dimension at/over its limit,
 * returns false → the caller returns 429. Only a definite `data === true`
 * (under rate) on every CHECKED dimension returns true.
 *
 * Keys are FUNCTION-SCOPED via `prefix` so a function's buckets never collide
 * with another's — ingest-events already uses BARE `u:`/`d:`/`ip:` keys, so a
 * bare key here would share its bucket and cross-meter unrelated traffic. Use a
 * short, stable prefix per function (e.g. 'ccp' for create-customer-portal).
 *
 * HONEST LIMIT: `ingest_check_rate` is a fixed-WINDOW counter, not a smooth token
 * bucket — it resets on the window boundary, so a burst can straddle two windows
 * (up to ~2x the nominal rate across a boundary). It is the right migration-free
 * reuse for metering RARE, expensive, authed actions; it is not a precise burst
 * control. `x-forwarded-for` is client-spoofable (see requestMeta.ts) so the IP
 * dimension is advisory; `cf-connecting-ip` is the trustworthy edge value.
 *
 * Beside the gate stand the two measures an open door takes before it counts or reads:
 * `countedAddress` (the address a caller with no account is counted by) and `readBodyWithin`
 * (a body held to its cap).
 */

import { edgeClientIp, UNKNOWN_CLIENT_IP } from './requestMeta.ts';

/** The subset of a supabase-js client this module needs (keeps it stub-friendly). */
type RateAdmin = {
  rpc: (
    fn: string,
    args?: Record<string, unknown>,
  ) => PromiseLike<{ data: unknown; error: unknown }>;
  from?: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => PromiseLike<{
          data: { value?: unknown } | null;
          error: unknown;
        }>;
      };
    };
  };
};

/**
 * Shallow public boundary for generated Supabase clients. Expanding their full
 * recursive return types at each edge-function call site can exceed Deno's type
 * instantiation limit; callable rpc/from members retain the useful contract
 * without importing that recursive graph.
 */
type RateAdminBoundary = {
  rpc: (...args: never[]) => unknown;
  from?: (...args: never[]) => unknown;
};

/** One dimension: true only when the RPC returns a definite under-rate. */
async function underKey(
  admin: RateAdmin,
  key: string,
  max: number,
  windowSeconds: number,
): Promise<boolean> {
  try {
    const { data, error } = await admin.rpc('ingest_check_rate', {
      p_key: key,
      p_max: max,
      p_window_seconds: windowSeconds,
    });
    // Fail closed: only a definite `true` (under rate) proceeds; false OR a
    // non-null error OR a null/undefined result is treated as over-rate.
    return !error && data === true;
  } catch {
    return false; // fail closed on a thrown transport error
  }
}

/**
 * Check a per-user and a per-IP dimension against `ingest_check_rate`. Returns
 * true only when BOTH checked dimensions are under rate. The user dimension is
 * skipped when no userId is given; the IP dimension is skipped for a missing /
 * sentinel IP ('0.0.0.0') so unrelated callers do not share one bucket.
 *
 * @param admin a service-role client (ingest_check_rate is granted to service_role)
 */
export async function checkUserIpRate(
  admin: RateAdminBoundary,
  opts: {
    prefix: string;
    userId?: string | null;
    ip?: string | null;
    userMax: number;
    userWindowSeconds: number;
    ipMax?: number;
    ipWindowSeconds?: number;
  },
): Promise<boolean> {
  const rateAdmin = admin as RateAdmin;
  if (opts.userId) {
    if (!(await underKey(rateAdmin, `${opts.prefix}:u:${opts.userId}`, opts.userMax, opts.userWindowSeconds))) {
      return false;
    }
  }
  if (opts.ip && opts.ip !== '0.0.0.0') {
    const ipMax = opts.ipMax ?? opts.userMax * 3;
    const ipWindow = opts.ipWindowSeconds ?? opts.userWindowSeconds;
    if (!(await underKey(rateAdmin, `${opts.prefix}:ip:${opts.ip}`, ipMax, ipWindow))) {
      return false;
    }
  }
  return true;
}

/**
 * THE ADDRESS A CALLER WITH NO ACCOUNT IS COUNTED BY (ENGINE-CURE 4, unit C): counted once.
 * An IPv4 address is itself, as before. An IPv6 address is its network, the first 64 bits,
 * written one way whatever way the edge wrote it (`<g0>:<g1>:<g2>:<g3>::/64`, lower-case hex,
 * no leading zeros). An IPv4 address written inside an IPv6 one (`::ffff:0:0/96`, dotted or in
 * hex) is its IPv4 address. The shared sentinel stays itself. `edgeClientIp` has already held
 * the value to an address's shape, so anything else is the sentinel.
 */
export function countedAddress(ip: string): string {
  if (ip === UNKNOWN_CLIENT_IP || !ip.includes(':')) return ip;
  const groups = ipv6Groups(ip);
  if (!groups) return UNKNOWN_CLIENT_IP;
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 0xff, groups[7] >> 8, groups[7] & 0xff].join('.');
  }
  return `${groups.slice(0, 4).map((g) => g.toString(16)).join(':')}::/64`;
}

/** The address a request is counted by: the one the edge sets, never a header the caller can write, as counted above. */
export function countedCaller(req: Request): string {
  return countedAddress(edgeClientIp(req));
}

/** The eight 16-bit groups of an IPv6 address of `edgeClientIp`'s shape (an IPv4 tail allowed), or null. */
function ipv6Groups(ip: string): number[] | null {
  let text = ip;
  const tail: number[] = [];
  const last = text.slice(text.lastIndexOf(':') + 1);
  if (last.includes('.')) {
    const o = last.split('.').map(Number);
    if (o.length !== 4 || o.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    tail.push((o[0] << 8) | o[1], (o[2] << 8) | o[3]);
    const head = text.slice(0, text.lastIndexOf(':') + 1); // ends '::' or one ':' to drop
    text = head.endsWith('::') ? head : head.slice(0, -1);
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const part = (h: string) => (h === '' ? [] : h.split(':').map((g) => parseInt(g, 16)));
  const head = part(halves[0]);
  const rest = halves.length === 2 ? part(halves[1]) : [];
  const want = 8 - tail.length;
  const fill = halves.length === 2 ? want - head.length - rest.length : 0;
  const groups = [...head, ...new Array(Math.max(0, fill)).fill(0), ...rest, ...tail];
  if (groups.length !== 8 || groups.some((g) => !Number.isInteger(g) || g < 0 || g > 0xffff)) return null;
  return groups;
}

/**
 * THE BODY IS HELD TO ITS CAP BEFORE IT IS READ (the sixteenth chair's ruling on part C,
 * 2026-12-06). A request whose `content-length` declares more than `cap` bytes is answered
 * without reading its body (null). Any other request — no `content-length`, or one the body does
 * not match — is read chunk by chunk and abandoned (null) as soon as the bytes read pass `cap`.
 * Otherwise the bytes, exactly as sent. A read error propagates, as `req.text()`'s did.
 */
export async function readBodyWithin(req: Request, cap: number): Promise<Uint8Array | null> {
  const declared = (req.headers.get('content-length') ?? '').trim();
  if (/^\d+$/.test(declared) && Number(declared) > cap) return null;
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > cap) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.byteLength;
  }
  return out;
}

/**
 * ONE BUCKET FOR EVERYBODY TOGETHER, on the cross-instance token bucket (migration 156): `cost`
 * tokens (one, unless said) from the bucket `key`. 'taken' only on a definite allowance, 'empty' on
 * a definite refusal, 'error' for anything else; the caller decides what an error means at its door.
 *
 * @param admin a service-role client (consume_token_bucket is service_role-only)
 */
export async function takeFromSharedBucket(
  admin: RateAdminBoundary,
  bucket: { key: string; capacity: number; refillPerSec: number; cost?: number },
): Promise<'taken' | 'empty' | 'error'> {
  try {
    const { data, error } = await (admin as RateAdmin).rpc('consume_token_bucket', {
      p_key: bucket.key,
      p_capacity: bucket.capacity,
      p_refill_per_sec: bucket.refillPerSec,
      p_cost: bucket.cost ?? 1,
    });
    const allowed = error ? undefined : (data as { allowed?: unknown } | null)?.allowed;
    return allowed === true ? 'taken' : allowed === false ? 'empty' : 'error';
  } catch {
    return 'error';
  }
}

// ── AI per-IP burst gate (Wave-D item 2) ─────────────────────────────────────
// The CREDITED AI edge functions meter spend with the per-USER daily limiter
// (consume_ai_generate_rate_limit, 079) which is deliberately FAIL-OPEN there — a
// limiter outage still runs into the spend reservation and the hard cap. The ONE
// exception is surveyor-byok, whose verify/probe spend no credits: with no cap
// behind it the per-user limiter is that surface's only ceiling, so it fails CLOSED
// (see its consumeRate). This adds the missing PER-IP dimension on the
// cross-instance token bucket (migration 156, consume_token_bucket), and it is
// FAIL-CLOSED — the same posture as the hard spend cap, because it guards provider
// COGS: a definite over-limit is 429, and a limiter-INFRASTRUCTURE error is a 503
// DENY, never a silent open.

/** Server-side fallbacks for migration 156's private ai_ip_rate_limit config:
 *  a 40-request burst refilling ~40/hour. Never client-overridable. */
const AI_IP_CAPACITY = 40;
const AI_IP_REFILL_PER_SEC = 40 / 3600; // ≈ 0.0111 tokens/sec → 40/hour sustained

export type AiIpRateResult = { ok: boolean; reason: 'under' | 'over' | 'error' | 'skipped' };

type AiIpRateConfig = { capacity: number; refillPerSec: number };

/**
 * Read the private operator-tunable row installed by migration 156. A missing
 * query seam (unit stubs), missing row, read error, or malformed value falls back
 * to the same conservative server defaults; it never disables the limiter.
 */
async function loadAiIpRateConfig(admin: RateAdmin): Promise<AiIpRateConfig> {
  const fallback = { capacity: AI_IP_CAPACITY, refillPerSec: AI_IP_REFILL_PER_SEC };
  if (typeof admin.from !== 'function') return fallback;

  try {
    const { data, error } = await admin
      .from('system_config')
      .select('value')
      .eq('key', 'ai_ip_rate_limit')
      .maybeSingle();
    if (error || !data?.value || typeof data.value !== 'object') return fallback;

    const value = data.value as Record<string, unknown>;
    const capacity = value.capacity;
    const refillPerSec = value.refill_per_sec;
    return {
      capacity: typeof capacity === 'number' && Number.isFinite(capacity) && capacity >= 1
        ? capacity
        : fallback.capacity,
      refillPerSec: typeof refillPerSec === 'number' && Number.isFinite(refillPerSec) && refillPerSec >= 0
        ? refillPerSec
        : fallback.refillPerSec,
    };
  } catch {
    return fallback;
  }
}

/**
 * Consume one token from the caller's per-IP AI bucket. FAIL-CLOSED on a limiter
 * infra error ('error' → the caller returns 503). SKIPS (ok:true, 'skipped')
 * when there is no real client IP: production edge traffic always carries
 * cf-connecting-ip, so the '0.0.0.0' sentinel only appears locally / in tests,
 * where the gate must be inert (no RPC call at all).
 *
 * @param admin a service-role client (consume_token_bucket is service_role-only)
 */
export async function checkAiIpRate(
  admin: RateAdmin,
  ip: string | null | undefined,
  opts?: { capacity?: number; refillPerSec?: number },
): Promise<AiIpRateResult> {
  if (!ip || ip === '0.0.0.0') return { ok: true, reason: 'skipped' };
  const config = await loadAiIpRateConfig(admin);
  const capacity = opts?.capacity ?? config.capacity;
  const refillPerSec = opts?.refillPerSec ?? config.refillPerSec;
  try {
    const { data, error } = await admin.rpc('consume_token_bucket', {
      p_key: `aiip:${ip}`,
      p_capacity: capacity,
      p_refill_per_sec: refillPerSec,
      p_cost: 1,
    });
    if (error) return { ok: false, reason: 'error' };            // fail-CLOSED: infra error → 503
    const allowed = (data as { allowed?: boolean } | null)?.allowed;
    if (allowed === true) return { ok: true, reason: 'under' };
    if (allowed === false) return { ok: false, reason: 'over' }; // definite over-limit → 429
    return { ok: false, reason: 'error' };                        // unexpected shape → fail-closed
  } catch {
    return { ok: false, reason: 'error' };                        // thrown transport error → fail-closed
  }
}

/**
 * Convenience wrapper for the 11 AI call sites: runs checkAiIpRate and returns a
 * ready-to-return 429 (over) / 503 (infra error) Response, or null to proceed.
 * The 503 copy mirrors the AI spend-cap idiom ("temporarily unavailable, no
 * credits charged"). Keeps each call site to two lines.
 */
export async function aiIpRateGuard(
  // checkAiIpRate itself stays typed against the exact result shapes; this
  // boundary only prevents call-site expansion of Supabase's recursive client.
  admin: RateAdminBoundary,
  ip: string | null | undefined,
  corsHeaders: Record<string, string>,
): Promise<Response | null> {
  const r = await checkAiIpRate(admin as RateAdmin, ip);
  if (r.ok) return null;
  const status = r.reason === 'over' ? 429 : 503;
  const error = r.reason === 'over'
    ? 'Too many AI requests from your network. Try again later.'
    : 'AI answers are unavailable. Try again later. No credits were charged.';
  return new Response(
    JSON.stringify({ error }),
    { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
}
