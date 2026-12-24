/**
 * Supabase Edge Function: engine-generate — THE ENGINE SERVICE'S GENERATE CALL (ENGINE-1 unit 3).
 *
 *   POST { seed, config, engineVersion? }  →  200 { settlement, pipelineHistory, engineVersion, generatedAt }
 *   POST { op: 'derive', seed, config, pins?, engineVersion? }
 *                                          →  200 { settlement, engineVersion, generatedAt }
 *   POST { op: 'stepMeta', engineVersion? } →  200 { stepMeta, engineVersion }
 *   POST { op: 'regenSection', section, settlement, config, locks?, seed?, engineVersion? }
 *                                          →  200 { parts, engineVersion, generatedAt }
 *   POST { op: 'townChange', save, change, workings?, engineVersion? }
 *                                          →  200 { ok: true, settlement, delta, left, engineVersion }
 *                                           | 200 { ok: false, code, detail?, engineVersion }
 *                                           | 200 { more, engineVersion }
 *
 * THE TOWN CHANGE OP (EDIT SERVICE, 2026-12-23). `townChange` runs the whole of the town editor's one door
 * VERBATIM from the bundle — `applyTownChange(save, change)`, the call `src/store/townEditSession.js` makes
 * with a local engine — for a change whose kind works the town over (`WORKING_KINDS`: an institution, a
 * crisis, an export and an import, added or removed; the settlement's place; a resource; who rules and by what government) and for no other kind.
 * A place's and a resource's values are held to their closed lists and limits before any work (`placeChangeFault`). `save` is the saved row's own
 * fields that the door reads (the settlement; what `isCanonSave` reads; `dossier_edits`;
 * `gallery_member_overrides`), and it answers the changed settlement, the difference and what is left, or the
 * door's own refusal. No seed and no config: the door works from the record. It keeps nothing of the settlement.
 * NO REQUEST COSTS MORE THAN A FORGING. One change works the town over up to six times, and three more for each
 * smaller institution an added one takes in. The first working of
 * a request is always made; another is begun only while the time since the request's work began plus the time of
 * the last working stays within WORK_BUDGET_MS. A request that stops there answers `more`, the workings made
 * so far (`src/domain/townEdit/houseWorking.js :: withWorkings`), and the client sends the same body with them as
 * `workings` until the door has its answer.
 *
 * THE SECTION REGENERATION OP (ENGINE-5 unit 1). `regenSection` runs the client's own pass
 * VERBATIM from the bundle — `regenNPCsPipeline(settlement, config, { locks?, seed? })` for
 * 'npcs', `regenHistoryPipeline(settlement, config, { seed? })` for 'history', the calls
 * `src/store/settlementRegenAction.js` makes with a local engine — and answers the pass's
 * return value as `parts` (the section, `_regenSeed`, and `_preservation` when the pass made
 * one; the client destructures it off as it does locally). No `birthConfig`: a regeneration
 * re-rolls one section of an EXISTING world. The body carries the whole settlement, so it is
 * held to the 2 MiB cap `derive` is. `seed` is optional (the pass mints one when absent).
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
 *   CORS preflight → method gate (POST) → bot guard (403) → the signed-out door's own short
 *   closing (429 `signed_out_busy`; a caller with no Bearer token only) → body cap (413: a declared length
 *   past it before any read; any other body read only up to it) + parse (413/400)
 *   → for derive, regenSection and townChange, an account (401 `sign_in_required`: no Bearer token, or one that
 *   resolves to nobody; not logged in the cost log) → shape (400) → a metered body's rest without its record and toggle bags (413 over 32 KB) → the
 *   length of every list and name a metered body carries (413) → version pin (409 `engine_version_retired`, carrying the served
 *   version) → OPTIONAL identity for a generate (a Bearer JWT that resolves to a user; anything else is
 *   anonymous) → for a signed-in caller: single-session gate (401) and account_is_active
 *   (403; the design's spine, docs/DESIGN_ENGINE_SERVICE.md "The contract") → staff read →
 *   rate guard (429 `rate_limited`, and `signed_out_busy` past the day's number of an address with no
 *   account; staff skip it; a townChange has a count of its own, TOWN_CHANGE_RATE_LIMITS, and never touches the
 *   count of forgings) → for a caller with no account, the count of all of them
 *   together (429 `signed_out_busy`) → generate (422 on a generator throw) → 200.
 *
 * Anonymous callers are served a generate and stepMeta (verify_jwt = false in supabase/config.toml): generation
 * spends no credits and touches no account row, so the rate guard is its only ceiling,
 * keyed per account when signed in and otherwise by `ip:` and the keyed hash of the edge-set
 * address (`_shared/requestMeta.ts :: edgeClientIp`) AS COUNTED (`countedAddress`): an IPv4
 * address itself, an IPv6 address its network (the first 64 bits), an IPv4 address written
 * inside an IPv6 one its IPv4 address; a caller with no such address shares the one literal
 * `ip:0.0.0.0` bucket. The guard FAILS CLOSED (a limiter error is a 429), per
 * `_shared/rateLimit.ts`.
 *
 * FORGING WITHOUT AN ACCOUNT HAS ONE COUNT FOR EVERYBODY TOGETHER, and says so. After the
 * per-caller guard, a caller with no account takes one token from a single shared bucket
 * (`_shared/rateLimit.ts :: takeFromSharedBucket`); its numbers stand in `system_config` under
 * `engine_signed_out_rate_limit` { capacity, refill_per_sec }, are kept in memory for a minute, and
 * are SIGNED_OUT_BUCKET when the row can't be read. A capacity of 0 closes the signed-out door
 * within that minute, without a deploy. A signed-in caller never touches the bucket. When it is
 * empty or closed, this running copy answers callers without a Bearer token at once for
 * SIGNED_OUT_PAUSE_MS. A bucket that does not answer refuses, as the per-caller guard does.
 *
 * THE COST LOG (ENGINE-5 unit 4). Every METERED call — generate, derive, regenSection, townChange, from
 * the identity step on — writes one `engine_generate` row to `analytics_events` (the registry's
 * own name, `src/lib/analyticsEvents.js`, through the edge bundle): props { op, outcome
 * ('ok' | 'failed' | 'rate_limited' | 'refused'), duration_ms (from the request's arrival),
 * engine_version, caller ('account' | 'ip'), caller_hash, staff }. caller_hash is a keyed
 * HMAC-SHA-256 of the account id or the address as counted, 16 hex: the table's contract is
 * that an IP is never stored, and `actor_id` is the pseudonymous actor spine, not an account,
 * so it stays null. A
 * stepMeta call and a shape refusal are not logged (no account, no generation). A call the rate
 * guard refuses writes at most one row per limiter key per limiter window (`firstRefusalInWindow`);
 * the refusals of the shared count write at most one row a minute for everybody together.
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
 *   - A generator throw (the 422, on generate, derive or regenSection; on townChange a throw of the door, the 422,
 *     or a kind of change that threw inside it, the door's own refusal `kind_failed`): one `logError` line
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
import { checkUserIpRate, countedAddress, readBodyWithin, takeFromSharedBucket } from '../_shared/rateLimit.ts';
import { isSessionSuperseded, deviceLabelFromRequest } from '../_shared/sessionGate.ts';
import {
  applyTownChange,
  birthConfig,
  generateSettlementPipeline,
  getStepMeta,
  loadGenerationLawPayloads,
  placeChangeFault,
  regenHistoryPipeline,
  regenNPCsPipeline,
  runGenerationRequest,
  VANILLA_CONTENT_ENVIRONMENT,
  withWorkings,
  WORKING_KINDS,
} from '../_shared/engineBundle.js';
import engineMeta from '../_shared/engineBundle.meta.json' with { type: 'json' };
import { EVENTS as ANALYTICS_EVENTS, EVENTS_REV as ANALYTICS_EVENTS_REV } from '../_shared/analyticsEventsBundle.js';

// ── THE OWNER'S DIALS (vetoable; the engine-service design's proposal) ───────────────
// Per account when signed in, per IP when anonymous; staff skip both. Fixed windows on
// the existing `ingest_check_rate` limiter, so a burst can straddle a boundary (~2x).
export const ENGINE_GENERATE_RATE_LIMITS = Object.freeze({
  // A person who forges one draft after another, or presses the dice again and again, is not held; the day's number holds a program.
  perMinute: { max: 20, windowSeconds: 60, prefix: 'engm' },
  perDay: { max: 200, windowSeconds: 86_400, prefix: 'engd' },
  // With no account the page gives one forge a day (src/lib/anonGenCounter.js), and forks of its samples. An address is not a
  // person: a household, a table of players or a school shares one. Past this number signing in cures it, and the reply says so.
  perDaySignedOut: { max: 40, windowSeconds: 86_400, prefix: 'engd' },
});

/**
 * The changes of a saved settlement have a count of their own, for one account: a maker presses one name after another, and one
 * press may take more than one request. It never touches the count of forgings.
 */
export const TOWN_CHANGE_RATE_LIMITS = Object.freeze({
  perMinute: { max: 90, windowSeconds: 60, prefix: 'engtm' },
  perDay: { max: 1000, windowSeconds: 86_400, prefix: 'engtd' },
});

/**
 * How long a townChange may go on working the town over, in milliseconds: another working is begun only while the time since the
 * request's work began plus the time of the last working stays within it. The first working of a request is always made. At 1,000 the
 * heaviest request of a fresh worker, its module's loading in it, was measured at 1,209 ms of processor time (2026-12-23); the host allows 2,000.
 */
export const WORK_BUDGET_MS = 1000;
/**
 * The most workings a townChange may bring. The door makes up to five for one change, three more for each smaller institution an added one
 * takes in, and one at the end while a crisis stands: twenty-one for the longest ladder of the catalogue (tests/domain/townEdit/bookOfWorkings.test.js).
 */
export const MAX_WORKINGS = 24;

/** The one bucket of every caller with no account, when its `system_config` row can't be read. */
export const SIGNED_OUT_BUCKET = Object.freeze({ capacity: 1200, refillPerSec: 20 });
const SIGNED_OUT_CONFIG_KEY = 'engine_signed_out_rate_limit';
const SIGNED_OUT_CONFIG_MS = 60_000;
const SIGNED_OUT_PAUSE_MS = 5_000;
/** The shared count's refusals, for the cost log: one row a minute for everybody together. */
const SIGNED_OUT_DIAL: RateDial = Object.freeze({ max: 1, windowSeconds: 60, prefix: 'engs' });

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
 * bags, is held to the same 32 KB with the same reply; the record bags keep the 2 MiB cap.
 */
const GENERATE_TOGGLE_BAGS: ReadonlyArray<string> = Object.freeze([
  '_institutionToggles', '_categoryToggles', '_goodsToggles', '_servicesToggles',
]);
const MAX_GENERATE_REST_BYTES = 32 * 1024;
/**
 * `derive` carries a pins bag cut from a whole settlement record (a city's record is ~250 KB, a
 * town's forged with everything on ~1.5 MB);
 * `regenSection` carries the record itself, and `townChange` the record and the workings made so far. All are held to this cap.
 */
const MAX_DERIVE_BODY_BYTES = 2 * 1024 * 1024;
const OPS: ReadonlyArray<string> = Object.freeze(['generate', 'derive', 'stepMeta', 'regenSection', 'townChange']);
/** The ops a whole settlement record may ride (the 2 MiB cap). */
const RECORD_OPS: ReadonlyArray<string> = Object.freeze(['derive', 'regenSection', 'townChange']);
/** Each metered op's record bags: outside the 32 KB rule, inside the whole-body cap. */
const RECORD_BAGS: Readonly<Record<string, ReadonlyArray<string>>> = Object.freeze({
  generate: Object.freeze([]),
  derive: Object.freeze(['pins']),
  regenSection: Object.freeze(['settlement', 'locks']),
  townChange: Object.freeze(['save', 'workings']),
});
/**
 * A POSTED TOWN IS MEASURED BEFORE IT IS READ: the most entries a list of a metered body may hold.
 * A named list holds its own number, any other list of words `words`, a list with a row in it
 * `rows`. The longest list of a town the site forges is at most two thirds of each
 * (tests/security/enginePostedLists.test.js).
 */
const NAMED_LISTS: Readonly<Record<string, number>> = Object.freeze({
  critical: 60, primaryImports: 60, primaryExports: 120, stressTypes: 60,
  tradeDependencies: 80, activeChains: 75,
});
const MAX_LIST_ENTRIES = Object.freeze({ words: 600, rows: 700 });
const SHORT_WORD_KEYS: ReadonlyArray<string> = Object.freeze(['faction', 'resource', 'pair', 'parties']);
const MAX_WORD_CHARS = 200;
/** What a pins bag never carries: the run's own seed, clock, config and neighbour. */
const NOT_PINS: ReadonlyArray<string> = Object.freeze(['config', 'importedNeighbour', '_seed', '_traceClock']);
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

/** What a running copy keeps of the signed-out door: its numbers, and until when it stays shut. */
type SignedOutDoor = {
  bucket: { capacity: number; refillPerSec: number } | null;
  readAt: number;
  shutUntil: number;
};
export const newSignedOutDoor = (): SignedOutDoor => ({ bucket: null, readAt: 0, shutUntil: 0 });
const signedOutDoor = newSignedOutDoor();

type Deps = {
  adminClient?: () => EngineAdmin;
  now?: () => Date;
  /** The clock of a townChange's budget, in milliseconds. */
  clock?: () => number;
  signedOutDoor?: SignedOutDoor;
};

/** The token of a Bearer header, or ''. */
function bearerToken(authHeader: string | null): string {
  return authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

/** A Bearer JWT that resolves to a user, or null (anonymous). Never throws. */
async function resolveUserId(admin: EngineAdmin, authHeader: string | null): Promise<string | null> {
  const jwt = bearerToken(authHeader);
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
async function refusingDial(admin: EngineAdmin, identity: string, dials: ReadonlyArray<RateDial>): Promise<RateDial | null> {
  for (const dial of dials) {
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

/**
 * The shared bucket's numbers, read at most once a minute. A row that can't be read leaves the
 * numbers last read, else the code's own; a missing or malformed number is the code's own.
 */
async function signedOutBucket(admin: EngineAdmin, door: SignedOutDoor): Promise<{ capacity: number; refillPerSec: number }> {
  if (door.bucket && Date.now() - door.readAt < SIGNED_OUT_CONFIG_MS) return door.bucket;
  try {
    const { data, error } = await admin.from('system_config').select('value').eq('key', SIGNED_OUT_CONFIG_KEY).maybeSingle();
    if (!error) {
      const held = (v: unknown, own: number) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : own);
      door.bucket = {
        capacity: held(data?.value?.capacity, SIGNED_OUT_BUCKET.capacity),
        refillPerSec: held(data?.value?.refill_per_sec, SIGNED_OUT_BUCKET.refillPerSec),
      };
    }
  } catch { /* the numbers last read, else the code's own */ }
  door.bucket ??= { ...SIGNED_OUT_BUCKET };
  door.readAt = Date.now();
  return door.bucket;
}

/** One token for a caller with no account. An empty or closed bucket shuts this copy's door for a moment. */
async function signedOutMayForge(admin: EngineAdmin, door: SignedOutDoor): Promise<boolean> {
  const bucket = await signedOutBucket(admin, door);
  // consume_token_bucket lifts a capacity under 1 to 1, so a closed door is read here.
  const answer = bucket.capacity < 1
    ? 'empty'
    : await takeFromSharedBucket(admin, { key: 'engine:signed-out', ...bucket });
  if (answer === 'empty') door.shutUntil = Date.now() + SIGNED_OUT_PAUSE_MS;
  return answer === 'taken';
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

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * The refusal of the first list or word of `body` past its limit, or null when all hold. A list
 * inside a named list is held as the named list is; a word inside a named list, or under one of
 * SHORT_WORD_KEYS, holds MAX_WORD_CHARS. The walk keeps its own stack, so a body of any depth is
 * measured.
 */
function pastItsLength(body: unknown): { maxEntries: number } | { maxChars: number } | null {
  const stack: Array<{ value: unknown; named: number; short: boolean }> = [{ value: body, named: 0, short: false }];
  for (let at = stack.pop(); at; at = stack.pop()) {
    const { value, named, short } = at;
    if (typeof value === 'string') {
      if (short && value.length > MAX_WORD_CHARS) return { maxChars: MAX_WORD_CHARS };
    } else if (Array.isArray(value)) {
      const isRow = (v: unknown) => typeof v === 'object' && v !== null;
      const max = named || (value.some(isRow) ? MAX_LIST_ENTRIES.rows : MAX_LIST_ENTRIES.words);
      if (value.length > max) return { maxEntries: max };
      for (const v of value) stack.push({ value: v, named, short });
    } else if (isPlainObject(value)) {
      // An object that says it has a length is held as a list of that length.
      const said = value.length;
      if ((typeof said === 'object' && said !== null) || Number(said) > MAX_LIST_ENTRIES.words) return { maxEntries: MAX_LIST_ENTRIES.words };
      for (const [k, v] of Object.entries(value)) {
        const own = Object.hasOwn(NAMED_LISTS, k) ? NAMED_LISTS[k] : 0;
        stack.push({ value: v, named: own, short: own > 0 || SHORT_WORD_KEYS.includes(k) });
      }
    }
  }
  return null;
}

/**
 * May one more working be begun? Asked before each. The time of the last working is read from ask to ask, so it holds what the
 * door did between the two as well.
 */
function workingBudget(clock: () => number): () => boolean {
  const began = clock();
  let lastBegan: number | null = null;
  return () => {
    const now = clock();
    const may = lastBegan === null || (now - began) + (now - lastBegan) <= WORK_BUDGET_MS;
    lastBegan = now;
    return may;
  };
}

export async function handleEngineGenerate(req: Request, deps: Deps = {}): Promise<Response> {
  const startedAt = Date.now();
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  const guard = botGuard(req, FN);
  if (guard.reject) return guard.reject;
  const signedOutBusy = () => json({ error: 'signed_out_busy' }, 429, cors);
  const door = deps.signedOutDoor ?? signedOutDoor;
  if (Date.now() < door.shutUntil && !bearerToken(req.headers.get('Authorization'))) return signedOutBusy();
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

  // ── The ops on a settlement that stands are an account's own: asked before anything the body carries is measured ─
  const authHeader = req.headers.get('Authorization');
  // No service-role client means no identity and no rate guard; refuse rather than serve unmetered.
  const unserved = () => {
    if (deps.adminClient || (SUPABASE_URL && SERVICE_KEY)) return null;
    logError(FN, null, 'service-role environment missing', { stage: 'config' });
    return json({ error: 'engine_unavailable' }, 503, cors);
  };
  const makeAdmin = deps.adminClient ?? (defaultAdminClient as unknown as () => EngineAdmin);
  let known: { admin: EngineAdmin; userId: string } | null = null;
  if (RECORD_OPS.includes(op)) {
    const signIn = () => json({ error: 'sign_in_required' }, 401, cors);
    if (!bearerToken(authHeader)) return signIn();
    const down = unserved();
    if (down) return down;
    const admin = makeAdmin();
    const userId = await resolveUserId(admin, authHeader);
    if (!userId) return signIn();
    known = { admin, userId };
  }
  const { seed, config, engineVersion, pins, section, settlement, locks, save, change, workings } = body;
  if (op !== 'stepMeta' && op !== 'townChange') {
    // A regeneration's seed is optional (the pass mints one); every other op's is required.
    const seedOptional = op === 'regenSection' && seed === undefined;
    if (!seedOptional && (typeof seed !== 'string' || seed.length === 0 || seed.length > MAX_SEED_CHARS)) {
      return json({ error: 'invalid_seed', maxChars: MAX_SEED_CHARS }, 400, cors);
    }
    if (!isPlainObject(config)) return json({ error: 'invalid_config' }, 400, cors);
  }
  if (op !== 'stepMeta') {
    // A townChange has no config: whatever it calls one is measured whole.
    const outer: Record<string, unknown> = { ...body };
    if (op !== 'townChange') {
      const rest: Record<string, unknown> = { ...(config as Record<string, unknown>) };
      for (const bag of GENERATE_TOGGLE_BAGS) delete rest[bag];
      outer.config = rest;
    }
    for (const bag of RECORD_BAGS[op]) delete outer[bag];
    const restBytes = new TextEncoder().encode(JSON.stringify(outer)).length;
    if (restBytes > MAX_GENERATE_REST_BYTES) {
      return json({ error: 'payload_too_large', maxBytes: MAX_GENERATE_REST_BYTES }, 413, cors);
    }
    const past = pastItsLength(body);
    if (past) return json({ error: 'payload_too_large', ...past }, 413, cors);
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
  if (op === 'townChange') {
    if (!isPlainObject(save) || !isPlainObject(save.settlement)) return json({ error: 'invalid_settlement' }, 400, cors);
    if (!isPlainObject(change) || typeof change.kind !== 'string' || !WORKING_KINDS.has(change.kind)) {
      return json({ error: 'invalid_change', kinds: [...WORKING_KINDS] }, 400, cors);
    }
    // A value outside the closed lists or the limits of a place or a resource: refused here, before the account is read or anything is worked.
    const fault = placeChangeFault(change);
    if (fault) return json({ error: 'invalid_change', code: fault }, 400, cors);
    if (workings !== undefined && (!Array.isArray(workings) || workings.length > MAX_WORKINGS || !workings.every(isPlainObject))) {
      return json({ error: 'invalid_workings' }, 400, cors);
    }
  }
  if (op === 'derive' && pins !== undefined
    && (!isPlainObject(pins) || NOT_PINS.some((k) => Object.hasOwn(pins, k)))) {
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

  const down = unserved();
  if (down) return down;
  const admin = known?.admin ?? makeAdmin();

  // ── Identity (optional for a generate), session gate, staff ─────────────────────────
  const userId = known?.userId ?? await resolveUserId(admin, authHeader);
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
    const limits = op === 'townChange' ? TOWN_CHANGE_RATE_LIMITS : ENGINE_GENERATE_RATE_LIMITS;
    const refusedBy = await refusingDial(admin, identity,
      [limits.perMinute, userId ? limits.perDay : ENGINE_GENERATE_RATE_LIMITS.perDaySignedOut]);
    if (refusedBy) {
      const refused = refusedBy === ENGINE_GENERATE_RATE_LIMITS.perDaySignedOut
        ? signedOutBusy()
        : json({ error: 'rate_limited', limits }, 429, cors);
      return (await firstRefusalInWindow(admin, refusedBy, identity)) ? metered(refused, 'rate_limited') : refused;
    }
    if (!userId && !(await signedOutMayForge(admin, door))) {
      return (await firstRefusalInWindow(admin, SIGNED_OUT_DIAL, 'signed-out'))
        ? metered(signedOutBusy(), 'rate_limited')
        : signedOutBusy();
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

  // ── A change of a saved settlement: the town editor's one door, verbatim, within the budget ──
  if (op === 'townChange') {
    try {
      await loadGenerationLawPayloads();
      const mayWork = workingBudget(deps.clock ?? (() => performance.now()));
      const { answer, short, workings: made } = withWorkings(
        (workings ?? []) as Array<Record<string, unknown>>, mayWork, () => applyTownChange(save, change));
      if (short) return metered(json({ more: made, engineVersion: ENGINE_VERSION }, 200, cors), 'ok');
      if (!answer.ok) {
        const { code, detail } = answer;
        const threw = code === 'kind_failed';
        if (threw) logError(FN, userId, detail, { stage: 'townChange', engineVersion: ENGINE_VERSION });
        return metered(json({ ok: false, code, ...(detail === undefined ? {} : { detail }), engineVersion: ENGINE_VERSION }, 200, cors), threw ? 'failed' : 'ok');
      }
      const { town, delta, left } = answer;
      return metered(json({ ok: true, settlement: town.settlement, delta, left, engineVersion: ENGINE_VERSION }, 200, cors), 'ok');
    } catch (e) {
      logError(FN, userId, e, { stage: 'townChange', engineVersion: ENGINE_VERSION });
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
