/**
 * Supabase Edge Function: engine-generate — THE ENGINE SERVICE'S GENERATE CALL (ENGINE-1 unit 3).
 *
 *   POST { seed, config, engineVersion? }  →  200 { settlement, pipelineHistory, engineVersion, generatedAt }
 *   POST { op: 'derive', seed, config, pins?, engineVersion? }
 *                                          →  200 { settlement, engineVersion, generatedAt }
 *   POST { op: 'stepMeta', engineVersion? } →  200 { stepMeta, engineVersion }
 *   POST { op: 'regenSection', section, settlement, config, locks?, seed?, engineVersion? }
 *                                          →  200 { parts, engineVersion, generatedAt }
 *
 * THE SECTION REGENERATION OP (ENGINE-5 unit 1). `regenSection` runs the client's own pass
 * VERBATIM from the bundle — `regenNPCsPipeline(settlement, config, { locks?, seed? })` for
 * 'npcs', `regenHistoryPipeline(settlement, config, { seed? })` for 'history', the calls
 * `src/store/settlementRegenAction.js` makes with a local engine — and answers the pass's
 * return value as `parts` (the section, `_regenSeed`, and `_preservation` when the pass made
 * one; the client destructures it off as it does locally). No `birthConfig`: a regeneration
 * re-rolls one section of an EXISTING world. The body carries the whole settlement, so it is
 * held to the 1 MiB cap `derive` is. `seed` is optional (the pass mints one when absent).
 *
 * THE TWO NON-BIRTH OPS (ENGINE-4 unit 1, the flag-on gaps). `derive` is the client's own
 * main-thread call `generateSettlementPipeline(config, null, { seed, pins? })` VERBATIM: no
 * `birthConfig`, no custom content, because its callers re-run an EXISTING world (the DM
 * layer's re-derivation, `src/store/settlementRederiveAction.js`) or preview a config without
 * minting a law (the surveyor's construction preview). Minting here would re-birth a world the
 * DM only meant to edit. `pins` is the re-derivation's bag (`src/domain/edit/dmLayer.js ::
 * rederive`), handed to the pipeline exactly as the local engine handle hands it.
 * `stepMeta` is the pipeline step registry's `getStepMeta()` — static engine metadata the
 * re-derivation reads to build that bag — so it skips identity and the rate guard, like
 * engine-version: it touches no account and generates nothing.
 *
 * `pipelineHistory` (ENGINE-2 unit 1) is the per-step list the generation reveal plays
 * back, `[{ id, summary }]`: the run goes through `runGenerationRequest`, the ONE core the
 * Web Worker and the in-thread fallback run, so the reply is the worker's result packet
 * and the client's `remote` transport (`src/lib/engineRemote.js`) hands phase B the same
 * shape. With no neighbour, no previous settlement and no locks the core's settlement IS
 * `generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {}, contentProvenance })`
 * with the store's own standalone vanilla provenance (THE STAMP, below).
 *
 * THE STAMP (remote-path R2, 2026-11-10). The store hands every standalone generation the
 * provenance `{ scope: 'standalone', environment, bindingHash: null }`, where `environment` is
 * `VANILLA_CONTENT_ENVIRONMENT` for an account with no content environment
 * (`src/store/settlementContentRuntime.js`), and none at all when the config turned custom
 * content off (`useCustomContent === false`). The client admits only that vanilla stamp to this
 * service (`engineRemote.js :: remoteUnsupportedInputs`), so the birth below hands the pipeline
 * the same provenance by the same rule, and the pipeline's own `buildSettlementContentProvenance`
 * writes `customContentProvenance` on both sides: the service's record is the local record.
 *
 * Runs the app's own generator, bundled: `_shared/engineBundle.js` is esbuild's bundle of
 * `src/engine/serviceEntry.js` (scripts/build-edge-shared.mjs), and
 * `tests/build/engineBundleReplay.test.js` proves it generates, byte for byte, what the
 * in-process pipeline generates. A request is a BIRTH, exactly as the app's Generate is:
 * the create boundary's async half (`loadGenerationLawPayloads`) is awaited, then the
 * config passes through `birthConfig` and the pipeline runs with `customContent: {}`.
 *
 * THE SPINE (the order is the contract):
 *   CORS preflight → method gate (POST) → bot guard (403) → body cap (413: a declared length
 *   past it before any read; any other body read only up to it) + parse (413/400)
 *   → shape (400) → a metered body's rest without its record and toggle bags (413 over 32 KB) → version pin (409 `engine_version_retired`, carrying the served
 *   version) → OPTIONAL identity (a Bearer JWT that resolves to a user; anything else is
 *   anonymous) → for a signed-in caller: single-session gate (401) and account_is_active
 *   (403; the design's spine, docs/DESIGN_ENGINE_SERVICE.md "The contract") → staff read →
 *   rate guard (429; staff skip it) → generate (422 on a generator throw) → 200.
 *
 * Anonymous callers are served (verify_jwt = false in supabase/config.toml): generation
 * spends no credits and touches no account row, so the rate guard is its only ceiling,
 * keyed per account when signed in and otherwise by `ip:` and the keyed hash of the edge-set
 * address (`_shared/requestMeta.ts :: edgeClientIp`) AS COUNTED (`countedAddress`): an IPv4
 * address itself, an IPv6 address its network (the first 64 bits), an IPv4 address written
 * inside an IPv6 one its IPv4 address; a caller with no such address shares the one literal
 * `ip:0.0.0.0` bucket. The guard FAILS CLOSED (a limiter error is a 429), per
 * `_shared/rateLimit.ts`.
 *
 * THE COST LOG (ENGINE-5 unit 4). Every METERED call — generate, derive, regenSection, from
 * the identity step on — writes one `engine_generate` row to `analytics_events` (the registry's
 * own name, `src/lib/analyticsEvents.js`, through the edge bundle): props { op, outcome
 * ('ok' | 'failed' | 'rate_limited' | 'refused'), duration_ms (from the request's arrival),
 * engine_version, caller ('account' | 'ip'), caller_hash, staff }. caller_hash is a keyed
 * HMAC-SHA-256 of the account id or the address as counted, 16 hex: the table's contract is
 * that an IP is never stored, and `actor_id` is the pseudonymous actor spine, not an account,
 * so it stays null. A
 * stepMeta call and a shape refusal are not logged (no account, no generation). A call the rate
 * guard refuses writes at most one row per limiter key per limiter window (`firstRefusalInWindow`).
 * A log failure is
 * logged to logError and never changes the reply. The admin dashboard line reads these rows
 * through `report_engine_generations` (migration 205).
 *
 * Staff (profiles.role 'developer' | 'admin' — `src/lib/staffEntitlements.js ::
 * STAFF_ROLES`, the roles `src/store/authSlice.js :: isElevated` reads, mirrored below)
 * are unlimited. A role read error reads as NOT staff.
 *
 * WHAT ELSE THE FUNCTION KEEPS OR PRINTS (ENGINE-CURE 4, unit D). Beyond the cost log and the
 * limiter's rows, a call may keep or print exactly these, and nothing more:
 *   - A signed-in caller whose account has no current-session row: the single-session gate
 *     (`_shared/sessionGate.ts :: isSessionSuperseded`) adopts the token's session, upserting one
 *     `current_account_session` row { user_id, session_id (from the token), device_label (a
 *     browser and a system read from the user agent, `deviceLabelFromRequest`), signed_in_at,
 *     updated_at }. That row is how one session at a time is held.
 *   - A generator throw (the 422, on generate, derive or regenSection): one `logError` line
 *     { level, fn, user (the account id, or null), error (the message, redacted), ts, stage,
 *     engineVersion }.
 *   - An error of the account_is_active check: one `logError` line { level, fn, user (the
 *     account id), error 'account_is_active errored', ts, stage 'account' }; the reply is the 403.
 *   - The bot guard's 403 (`_shared/requestMeta.ts :: rejectObviousBot`): one warn line
 *     { level, fn, ts, event 'bot_rejected', ip (the request's address, the edge header else the
 *     first `x-forwarded-for` entry else `x-real-ip`, masked by `_shared/log.ts :: maskIp`: an
 *     IPv4 address to its /24, an IPv6 address to its first three written groups), ua_class
 *     (which bot pattern matched), ua_len }.
 *   - No service-role environment: one `logError` line, user null, stage 'config'; the reply 503.
 *   - The single-session gate's read failing, or its adopt throwing: one warn line with the error's
 *     message (no account id); the call is allowed.
 * A failed cost-log insert is the `logError` line named above (stage 'log', the account id or
 * null).
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { botGuard, edgeClientIp, UNKNOWN_CLIENT_IP } from '../_shared/requestMeta.ts';
import { logError } from '../_shared/logError.ts';
import { getCorsHeaders as sharedCorsHeaders } from '../_shared/cors.ts';
import { checkUserIpRate } from '../_shared/rateLimit.ts';
import { isSessionSuperseded, deviceLabelFromRequest } from '../_shared/sessionGate.ts';
import {
  birthConfig,
  generateSettlementPipeline,
  getStepMeta,
  loadGenerationLawPayloads,
  regenHistoryPipeline,
  regenNPCsPipeline,
  runGenerationRequest,
  VANILLA_CONTENT_ENVIRONMENT,
} from '../_shared/engineBundle.js';
import engineMeta from '../_shared/engineBundle.meta.json' with { type: 'json' };
import { EVENTS as ANALYTICS_EVENTS, EVENTS_REV as ANALYTICS_EVENTS_REV } from '../_shared/analyticsEventsBundle.js';

// ── THE OWNER'S DIALS (vetoable; the engine-service design's proposal) ───────────────
// Per account when signed in, per IP when anonymous; staff skip both. Fixed windows on
// the existing `ingest_check_rate` limiter, so a burst can straddle a boundary (~2x).
export const ENGINE_GENERATE_RATE_LIMITS = Object.freeze({
  perMinute: { max: 6, windowSeconds: 60, prefix: 'engm' },
  perDay: { max: 200, windowSeconds: 86_400, prefix: 'engd' },
});

/** profiles.role values that are staff (src/lib/staffEntitlements.js :: STAFF_ROLES). */
const STAFF_ROLES: ReadonlyArray<string> = Object.freeze(['developer', 'admin']);

/** The version this deployment serves: the content hash of the bundle it imports. */
export const ENGINE_VERSION: string = engineMeta.engineVersion;

const FN = 'engine-generate';
/**
 * The `generate` cap (remote-path R4, 2026-11-10). The generate action sends EVERY stored toggle
 * of every bag, and the wizard's own bulk presses fill them: the largest body they can build is
 * DERIVED from the catalogs by `tests/build/engineGenerateBodyCap.test.js` (233,119 bytes at this
 * writing), which holds this cap at least 1.1× that bound and at most the chair's 256 KB
 * ceiling, and reds the day the catalogs outgrow it. It was 32 KB, which refused an account
 * whose grid had been "excluded all" on every generation.
 */
const MAX_BODY_BYTES = 256 * 1024;
/**
 * THE 256 KB ADMITS ONLY WHAT IT WAS RAISED FOR (remote-path FU-1, the review's F1, the chair's
 * ruling 2026-11-10). The function validates nothing inside `config`, so the cap was the only bound
 * on one call's work: a hostile list at 256 KB cost seconds of CPU and megabytes of reply. The four
 * toggle bags the wizard's bulk presses fill may use the whole cap; the REST of a `generate` body,
 * serialised without them, is held to the old 32 KB. Checked on bytes, before any account read or
 * generation. A real shape validator for `config` is the durable cure (the lane's record, the first
 * hardening item after the deploy).
 * THE SAME RULE HOLDS EVERY METERED OP (the sixteenth chair's cure 2, 2026-12-06): a `derive` or
 * `regenSection` body, serialised without its record bags (RECORD_BAGS) and its config's toggle
 * bags, is held to the same 32 KB with the same reply; the record bags keep the 1 MiB cap.
 */
const GENERATE_TOGGLE_BAGS: ReadonlyArray<string> = Object.freeze([
  '_institutionToggles', '_categoryToggles', '_goodsToggles', '_servicesToggles',
]);
const MAX_GENERATE_REST_BYTES = 32 * 1024;
/**
 * `derive` carries a pins bag cut from a whole settlement record (a city's record is ~250 KB);
 * `regenSection` carries the record itself. Both are held to this cap.
 */
const MAX_DERIVE_BODY_BYTES = 1024 * 1024;
const OPS: ReadonlyArray<string> = Object.freeze(['generate', 'derive', 'stepMeta', 'regenSection']);
/** The ops a whole settlement record may ride (the 1 MiB cap). */
const RECORD_OPS: ReadonlyArray<string> = Object.freeze(['derive', 'regenSection']);
/** Each metered op's record bags: outside the 32 KB rule, inside the whole-body cap. */
const RECORD_BAGS: Readonly<Record<string, ReadonlyArray<string>>> = Object.freeze({
  generate: Object.freeze([]),
  derive: Object.freeze(['pins']),
  regenSection: Object.freeze(['settlement', 'locks']),
});
const REGEN_SECTIONS: ReadonlyArray<string> = Object.freeze(['npcs', 'history']);
const MAX_SEED_CHARS = 256;

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

function getCorsHeaders(req?: Request) { return sharedCorsHeaders(req, { methods: 'POST, OPTIONS' }); }
function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function defaultAdminClient() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
}

/** The subset of a service-role client this function touches (stub-friendly). */
type EngineAdmin = {
  auth: { getUser: (jwt: string) => PromiseLike<{ data: { user: { id: string } | null } | null; error: unknown }> };
  // deno-lint-ignore no-explicit-any
  from: (table: string) => any;
  rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>;
};

type Deps = {
  adminClient?: () => EngineAdmin;
  now?: () => Date;
};

/** A Bearer JWT that resolves to a user, or null (anonymous). Never throws. */
async function resolveUserId(admin: EngineAdmin, authHeader: string | null): Promise<string | null> {
  const jwt = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!jwt) return null;
  try {
    const { data, error } = await admin.auth.getUser(jwt);
    if (error) return null;
    return data?.user?.id ?? null;
  } catch {
    return null;
  }
}

/** Staff only on a definite role read; any error reads as not staff (fail closed). */
async function isStaff(admin: EngineAdmin, userId: string): Promise<boolean> {
  try {
    const { data, error } = await admin.from('profiles').select('role').eq('id', userId).maybeSingle();
    if (error) return false;
    return typeof data?.role === 'string' && STAFF_ROLES.includes(data.role);
  } catch {
    return false;
  }
}

type RateDial = { max: number; windowSeconds: number; prefix: string };

/** Both windows, one identity key. Null when both are under rate; else the window that refused. */
async function refusingDial(admin: EngineAdmin, identity: string): Promise<RateDial | null> {
  for (const dial of [ENGINE_GENERATE_RATE_LIMITS.perMinute, ENGINE_GENERATE_RATE_LIMITS.perDay]) {
    const ok = await checkUserIpRate(admin, {
      prefix: dial.prefix,
      userId: identity,
      userMax: dial.max,
      userWindowSeconds: dial.windowSeconds,
    });
    if (!ok) return dial;
  }
  return null;
}

/**
 * THE REFUSAL'S COST-LOG ROW IS BOUNDED (the sixteenth chair's ruling on part B, 2026-12-06): a
 * call the rate guard refuses writes AT MOST ONE cost-log row per limiter key per limiter window.
 * The limiter answers only under/over, so the first refusal of a window is read from the same
 * limiter (`ingest_check_rate`, no migration) under its own key — the refusing window's prefix
 * and `r`, the same identity, a max of one, the same window length — which is under rate exactly
 * once per window. Any error reads as "not the first" (no row): the bound holds when the limiter
 * fails. An allowed call never reaches this and is logged as before.
 */
async function firstRefusalInWindow(admin: EngineAdmin, dial: RateDial, identity: string): Promise<boolean> {
  return await checkUserIpRate(admin, {
    prefix: `${dial.prefix}r`,
    userId: identity,
    userMax: 1,
    userWindowSeconds: dial.windowSeconds,
  });
}

/** The cost log's outcome vocabulary (props.outcome). */
type GenerationOutcome = 'ok' | 'failed' | 'rate_limited' | 'refused';

/** A keyed hash of the caller's identity: 16 hex of HMAC-SHA-256 under the service key. */
async function callerHash(identity: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SERVICE_KEY || FN),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(identity));
  return Array.from(new Uint8Array(mac)).slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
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
 * The rate guard's identity for a caller with no account: `ip:` and the keyed hash of the
 * edge-set address AS COUNTED (`countedAddress`; the same 16 hex the cost log writes as
 * caller_hash), so the limiter's key holds no address. The shared sentinel stays the literal
 * `ip:0.0.0.0`: one bucket.
 */
async function addressIdentity(ip: string): Promise<string> {
  return ip === UNKNOWN_CLIENT_IP ? `ip:${UNKNOWN_CLIENT_IP}` : `ip:${await callerHash(`ip:${ip}`)}`;
}

/** One cost-log row. Never throws and never changes the reply. */
async function logGeneration(admin: EngineAdmin, row: {
  op: string; outcome: GenerationOutcome; startedAt: number; userId: string | null; ip: string; staff: boolean;
}): Promise<void> {
  try {
    const identity = row.userId ? `u:${row.userId}` : `ip:${row.ip}`;
    const { error } = await admin.from('analytics_events').insert({
      event: ANALYTICS_EVENTS.ENGINE_GENERATE,
      actor_id: null, session_id: null, subject_id: null, consent_tier: 'product', events_rev: ANALYTICS_EVENTS_REV,
      props: {
        op: row.op,
        outcome: row.outcome,
        duration_ms: Math.max(0, Date.now() - row.startedAt),
        engine_version: ENGINE_VERSION,
        caller: row.userId ? 'account' : 'ip',
        caller_hash: await callerHash(identity),
        staff: row.staff,
      },
      batch_id: crypto.randomUUID(), seq: 0,
    });
    if (error) logError(FN, row.userId, `engine_generate event failed: ${String((error as { message?: unknown }).message)}`, { stage: 'log' });
  } catch (e) {
    logError(FN, row.userId, e, { stage: 'log' });
  }
}

/**
 * The content runtime the store hands its own standalone vanilla generation, by the store's
 * rule (`settlementContentRuntime.js :: settlementContentRuntimeOptions`): stamped with the
 * vanilla environment unless the config turned custom content off. No homebrew, no tunables.
 */
function storeVanillaContentRuntime(config: Record<string, unknown>) {
  if (config.useCustomContent === false) return { customContent: {} };
  return {
    customContent: {},
    contentProvenance: { scope: 'standalone', environment: VANILLA_CONTENT_ENVIRONMENT, bindingHash: null },
  };
}

/**
 * THE BODY IS HELD TO ITS CAP BEFORE IT IS READ (the sixteenth chair's ruling on part C,
 * 2026-12-06). A request whose `content-length` declares more than `cap` bytes is answered
 * without reading its body (null). Any other request — no `content-length`, or one the body does
 * not match — is read chunk by chunk and abandoned (null) as soon as the bytes read pass `cap`.
 * Otherwise the bytes, exactly as sent. A read error propagates, as `req.text()`'s did.
 */
async function readBodyWithin(req: Request, cap: number): Promise<Uint8Array | null> {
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

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export async function handleEngineGenerate(req: Request, deps: Deps = {}): Promise<Response> {
  const startedAt = Date.now();
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  const guard = botGuard(req, FN);
  if (guard.reject) return guard.reject;
  /** The edge-set address alone (never a caller's own header), AS COUNTED (`countedAddress`), for
   *  the rate guard and the cost log. */
  const callerIp = countedAddress(edgeClientIp(req));

  // ── Body: capped, parsed, shaped ───────────────────────────────────────────────────
  // The larger cap is read first (no body exceeds it); a `generate` body is then held to its
  // own cap (MAX_BODY_BYTES) once the op is known. The whole-body cap is held BEFORE and WHILE
  // the body is read (`readBodyWithin`): a declared length past it is answered without a read,
  // and any other body is read only up to it.
  const tooLarge = () => json({ error: 'payload_too_large', maxBytes: MAX_DERIVE_BODY_BYTES }, 413, cors);
  const wire = await readBodyWithin(req, MAX_DERIVE_BODY_BYTES);
  if (wire === null) return tooLarge();
  const raw = new TextDecoder().decode(wire);
  const rawBytes = new TextEncoder().encode(raw).length;
  if (rawBytes > MAX_DERIVE_BODY_BYTES) return tooLarge();
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'invalid_json' }, 400, cors);
  }
  if (!isPlainObject(body)) return json({ error: 'invalid_body' }, 400, cors);
  const op = body.op === undefined ? 'generate' : body.op;
  if (typeof op !== 'string' || !OPS.includes(op)) return json({ error: 'invalid_op', ops: OPS }, 400, cors);
  if (!RECORD_OPS.includes(op) && rawBytes > MAX_BODY_BYTES) {
    return json({ error: 'payload_too_large', maxBytes: MAX_BODY_BYTES }, 413, cors);
  }
  const { seed, config, engineVersion, pins, section, settlement, locks } = body;
  if (op !== 'stepMeta') {
    // A regeneration's seed is optional (the pass mints one); every other op's is required.
    const seedOptional = op === 'regenSection' && seed === undefined;
    if (!seedOptional && (typeof seed !== 'string' || seed.length === 0 || seed.length > MAX_SEED_CHARS)) {
      return json({ error: 'invalid_seed', maxChars: MAX_SEED_CHARS }, 400, cors);
    }
    if (!isPlainObject(config)) return json({ error: 'invalid_config' }, 400, cors);
  }
  if (op !== 'stepMeta') {
    const rest: Record<string, unknown> = { ...(config as Record<string, unknown>) };
    for (const bag of GENERATE_TOGGLE_BAGS) delete rest[bag];
    const outer: Record<string, unknown> = { ...body, config: rest };
    for (const bag of RECORD_BAGS[op]) delete outer[bag];
    const restBytes = new TextEncoder().encode(JSON.stringify(outer)).length;
    if (restBytes > MAX_GENERATE_REST_BYTES) {
      return json({ error: 'payload_too_large', maxBytes: MAX_GENERATE_REST_BYTES }, 413, cors);
    }
  }
  if (op === 'regenSection') {
    if (typeof section !== 'string' || !REGEN_SECTIONS.includes(section)) {
      return json({ error: 'invalid_section', sections: REGEN_SECTIONS }, 400, cors);
    }
    if (!isPlainObject(settlement)) return json({ error: 'invalid_settlement' }, 400, cors);
    if (locks !== undefined && locks !== null && !isPlainObject(locks)) {
      return json({ error: 'invalid_locks' }, 400, cors);
    }
  }
  if (op === 'derive' && pins !== undefined && !isPlainObject(pins)) {
    return json({ error: 'invalid_pins' }, 400, cors);
  }
  if (engineVersion !== undefined && typeof engineVersion !== 'string') {
    return json({ error: 'invalid_engine_version' }, 400, cors);
  }

  // ── The pin: a version this deployment does not serve is refused, never approximated ─
  if (engineVersion !== undefined && engineVersion !== ENGINE_VERSION) {
    return json({ error: 'engine_version_retired', requested: engineVersion, engineVersion: ENGINE_VERSION }, 409, cors);
  }

  // ── stepMeta: the step registry's static metadata; no account, no generation ────────
  if (op === 'stepMeta') {
    return json({ stepMeta: getStepMeta(), engineVersion: ENGINE_VERSION }, 200, cors);
  }

  // No service-role client means no rate guard; refuse rather than serve unmetered.
  if (!deps.adminClient && (!SUPABASE_URL || !SERVICE_KEY)) {
    logError(FN, null, 'service-role environment missing', { stage: 'config' });
    return json({ error: 'engine_unavailable' }, 503, cors);
  }
  const admin = (deps.adminClient ?? (defaultAdminClient as unknown as () => EngineAdmin))();

  // ── Identity (optional), session gate, staff ────────────────────────────────────────
  const authHeader = req.headers.get('Authorization');
  const userId = await resolveUserId(admin, authHeader);
  let staff = false;
  /** The metered reply, logged once (the cost log). */
  const metered = async (response: Response, outcome: GenerationOutcome): Promise<Response> => {
    await logGeneration(admin, { op, outcome, startedAt, userId, ip: callerIp, staff });
    return response;
  };
  if (userId && await isSessionSuperseded(admin, userId, authHeader, deviceLabelFromRequest(req))) {
    return metered(json({ error: 'session_superseded' }, 401, cors), 'refused');
  }
  if (userId) {
    // Fail closed, as construct-settlement does: only a definite `true` proceeds.
    const { data: isActive, error: activeErr } = await admin.rpc('account_is_active', { p_uid: userId });
    if (activeErr) logError(FN, userId, 'account_is_active errored', { stage: 'account' });
    if (isActive !== true) return metered(json({ error: 'Account is not active' }, 403, cors), 'refused');
  }
  staff = userId ? await isStaff(admin, userId) : false;

  // ── Rate guard (fail closed) ────────────────────────────────────────────────────────
  if (!staff) {
    const identity = userId ? `u:${userId}` : await addressIdentity(callerIp);
    const refusedBy = await refusingDial(admin, identity);
    if (refusedBy) {
      const refused = json({ error: 'rate_limited', limits: ENGINE_GENERATE_RATE_LIMITS }, 429, cors);
      return (await firstRefusalInWindow(admin, refusedBy, identity)) ? metered(refused, 'rate_limited') : refused;
    }
  }

  // ── Derive: the client's own non-birth pipeline call, verbatim ───────────────────────
  if (op === 'derive') {
    try {
      await loadGenerationLawPayloads();
      const settlement = generateSettlementPipeline(config as Record<string, unknown>, null,
        pins === undefined ? { seed } : { seed, pins });
      const generatedAt = (deps.now ?? (() => new Date()))().toISOString();
      return metered(json({ settlement, engineVersion: ENGINE_VERSION, generatedAt }, 200, cors), 'ok');
    } catch (e) {
      logError(FN, userId, e, { stage: 'derive', engineVersion: ENGINE_VERSION });
      return metered(json({ error: 'generation_failed' }, 422, cors), 'failed');
    }
  }

  // ── Section regeneration: the client's own pass, verbatim ─────────────────────────────
  if (op === 'regenSection') {
    try {
      await loadGenerationLawPayloads();
      const seeded = seed === undefined ? {} : { seed };
      const parts = section === 'npcs'
        ? regenNPCsPipeline(settlement as Record<string, unknown>, config as Record<string, unknown>,
          { ...(locks === undefined ? {} : { locks }), ...seeded })
        : regenHistoryPipeline(settlement as Record<string, unknown>, config as Record<string, unknown>, seeded);
      const generatedAt = (deps.now ?? (() => new Date()))().toISOString();
      return metered(json({ parts, engineVersion: ENGINE_VERSION, generatedAt }, 200, cors), 'ok');
    } catch (e) {
      logError(FN, userId, e, { stage: 'regenSection', engineVersion: ENGINE_VERSION });
      return metered(json({ error: 'generation_failed' }, 422, cors), 'failed');
    }
  }

  // ── Generate: the app's birth, unchanged ────────────────────────────────────────────
  try {
    await loadGenerationLawPayloads();
    const { settlement, pipelineHistory } = runGenerationRequest({
      op: 'settlement',
      requestId: null,
      payload: {
        fullConfig: birthConfig(config),
        neighbour: null,
        seed,
        contentRuntime: storeVanillaContentRuntime(config as Record<string, unknown>),
      },
    });
    const generatedAt = (deps.now ?? (() => new Date()))().toISOString();
    return metered(json({ settlement, pipelineHistory, engineVersion: ENGINE_VERSION, generatedAt }, 200, cors), 'ok');
  } catch (e) {
    logError(FN, userId, e, { stage: 'generate', engineVersion: ENGINE_VERSION });
    return metered(json({ error: 'generation_failed' }, 422, cors), 'failed');
  }
}

if (import.meta.main) {
  serve((req) => handleEngineGenerate(req));
}
