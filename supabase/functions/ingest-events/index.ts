import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.108.2';
import { botGuard } from '../_shared/requestMeta.ts';
import { logError } from '../_shared/logError.ts';
import { countedCaller, takeFromSharedBucket } from '../_shared/rateLimit.ts';
import { EVENTS, EVENT_CLASS, EVENT_NAME_RE, EDIT_KINDS } from '../_shared/analyticsEventsBundle.js';
import { fieldsRefused } from './enhancementEvents.ts';
// The ONE writer of the two actor mapping tables — first-contact claiming that
// yields to the stored row instead of discarding a losing insert. Import-free so
// tests/edgeFunctions/ingestActorLinks.test.js can execute the race for real.
import { resolveDeviceActor, resolveUserActor } from './actorLinks.ts';
// One CORS allowlist for every edge function (incl. Cloudflare Pages preview).
import { getCorsHeaders as sharedCorsHeaders } from '../_shared/cors.ts';

/**
 * ingest-events — first-party analytics sink (docs/simulation-intelligence-layer.md §5).
 *
 * Deploy with `--no-verify-jwt` (anonymous traffic is the point). The JWT, when
 * present, is verified here to resolve a stable actor and to gate research-tier.
 * Validates against the SAME frozen event contract the client uses (bundled from
 * src/lib/analyticsEvents.js), clamps consent server-side, peppers the device
 * token, rate-limits, and inserts idempotently (on conflict batch_id,seq).
 */

const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const PEPPER = Deno.env.get('ANALYTICS_HASH_PEPPER') || '';

// Test seam: production always uses the real createClient. A test may swap in a
// recording admin stub so the branch-level behaviour (e.g. the fail-closed rate
// limiter) can be exercised without network. Inert unless explicitly set.
// deno-lint-ignore no-explicit-any
type AdminFactory = (url: string, key: string) => any;
let adminFactory: AdminFactory = createClient;
export function __setSupabaseFactory(fn: AdminFactory | null): void {
  adminFactory = fn ?? createClient;
}

const KNOWN_EVENTS = new Set(Object.values(EVENTS));
const RESEARCH_NAMES = new Set(
  Object.entries(EVENTS).filter(([k]) => EVENT_CLASS[k] === 'research').map(([, v]) => v),
);
const KNOWN_EDIT_KINDS = new Set(EDIT_KINDS);

// CORS: fail-closed via the shared allowlist (_shared/cors.ts). Previously this
// emitted '*' on a missing Origin; the shared helper pins to the first allowed
// host instead and accepts the Cloudflare Pages preview origin. POST/OPTIONS.
function corsHeaders(req: Request) {
  return sharedCorsHeaders(req, { methods: 'POST, OPTIONS' });
}

function json(payload: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(payload), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}

async function sha256hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const uuidOrNull = (v: unknown) => (typeof v === 'string' && UUID_RE.test(v) ? v : null);
const strShort = (v: unknown) => (typeof v === 'string' && v.length <= 64 ? v : null);
const tsOrNull = (v: unknown) => (typeof v === 'number' && isFinite(v) ? new Date(v).toISOString() : null);
// numOrNull preserves 0 (defense scores / counts can legitimately be 0 — the
// older `Number(x) || null` idiom silently dropped them).
const numOrNull = (v: unknown) => {
  const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
  return isFinite(n) ? n : null;
};
const boolOrNull = (v: unknown) => (typeof v === 'boolean' ? v : null);
/** Sanitize a text[] hot column: short strings only, capped. */
const strArr = (v: unknown) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length <= 64).slice(0, 64) : null;

/**
 * Server-side prose backstop: drop string props longer than 64 chars at ANY
 * depth (the old top-level-only filter let `{ note: { text: '…prose…' } }`
 * through untouched). Recursion is bounded: anything nested deeper than
 * MAX_PROP_DEPTH is dropped outright. The DB adds a hard 8KB pg_column_size
 * check on props (036), so this is prose/PII hygiene, not the size backstop.
 * Exported for the regression test.
 */
const MAX_PROP_STRING = 64;
const MAX_PROP_DEPTH = 4;
function stripPropValue(v: unknown, depth: number): unknown {
  if (typeof v === 'string') return v.length > MAX_PROP_STRING ? undefined : v;
  if (Array.isArray(v)) {
    if (depth >= MAX_PROP_DEPTH) return undefined;
    return v.map((x) => stripPropValue(x, depth + 1)).filter((x) => x !== undefined).slice(0, 64);
  }
  if (v && typeof v === 'object') {
    if (depth >= MAX_PROP_DEPTH) return undefined;
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      const stripped = stripPropValue(x, depth + 1);
      if (stripped !== undefined) out[k] = stripped;
    }
    return out;
  }
  return v; // number / boolean / null pass through
}
export function stripProps(props: unknown): Record<string, unknown> {
  if (!props || typeof props !== 'object' || Array.isArray(props)) return {};
  return stripPropValue(props, 0) as Record<string, unknown>;
}

// Body cap in BYTES, not UTF-16 code units: `text.length` let ~192KB of 3-byte
// UTF-8 under a 64KB "cap" (the same bug generate-narrative and
// generate-chronicle fixed with regression tests).
const MAX_BODY_BYTES = 64 * 1024;

/** What everybody together may send, in kilobytes: 256 MB at once, and 5 KB more a second. A batch costs its own size, at least one. */
export const SINK_BUCKET = Object.freeze({ key: 'ingest:everybody', capacity: 256 * 1024, refillPerSec: 5 });

// Snapshot-cap contract (lib-infra-3): the number of snapshots this fn persists per
// envelope. MUST equal the client's MAX_SNAPSHOTS_PER_ENVELOPE (src/lib/analyticsQueue.js)
// — a cross-contract test pins client ≤ server so a multi-settlement export can never
// silently lose member snapshots. Overflow beyond this is COUNTED in `rejected`
// (reason 'snapshot_cap_exceeded'), never dropped silently the way the old slice(0, 2) did.
const SERVER_SNAPSHOT_CAP = 20;
// The same for events: the client's MAX_EVENTS_PER_ENVELOPE is held to it by that test.
const SERVER_EVENT_CAP = 50;

// The closed lists of a batch's facts, the same as in src/lib/batchFacts.js (held equal
// by tests/lib/snapshotCapContract). A value that is not on its list is stored as null.
const DEVICE_KINDS = new Set(['phone', 'tablet', 'desktop']);
const ACCOUNT_KINDS = new Set(['signed_out', 'free', 'cartographer', 'founder', 'staff']);
const BROWSER_FAMILIES = new Set(['chrome', 'safari', 'firefox', 'edge', 'samsung', 'other']);
const listed = (v: unknown, list: Set<string>) => (typeof v === 'string' && list.has(v) ? v : null);

/** A count the client tells, held between 0 and 10,000. */
const toldCount = (v: unknown) => Math.min(10_000, Math.max(0, Math.trunc(numOrNull(v) ?? 0)));

// ── Bot-wave velocity telemetry (item 4 — cadence-anomaly detection) ─────────
// A coarse cadence-anomaly signal derived HERE at the ingestion edge and STAMPED
// as an ADDITIVE prop (`_vband`) on the ingested analytics_events. It obeys the
// analytics seam laws: NO new event NAME (the enrich-vs-new-name doctrine — this
// rides existing events), ZERO new eager bytes (server-only Deno; nothing added
// to the client bundle), and NO migration (reuses the events.props jsonb column).
// Privacy-first: the band is a 3-value enum; raw counts and the IP are never
// stored (the IP only keys an in-memory window, then is discarded — analytics_events
// has never persisted IP; country is the only geo, already coarse).
//
// Detection is a per-instance in-memory sliding window (the create-checkout
// `withinBackstop` idiom): best-effort BY DESIGN. It ADDS cadence detail beneath
// the cross-instance hourly `ipall:` gate (2000/hr) that is the real wall — a
// bot-wave rotating device tokens behind one IP surfaces on the IP window. A
// cross-instance DB-backed velocity signal would be stronger but needs a new
// table/RPC (owner-gated migration) — deliberately deferred to the owner batch.
// `elevated` is NOT proof of abuse (a shared corporate NAT of honest users trips
// it); it is a lead for the admin analytics surface, never an auto-block.
// Thresholds are operator-legible; tune here.
const VELOCITY_WINDOW_MS = 60_000;
const IP_ELEVATED = 20;
const IP_BURST = 60;
const ACTOR_ELEVATED = 15;
const ACTOR_BURST = 40;

const _ipWindows = new Map<string, number[]>();
const _actorWindows = new Map<string, number[]>();

/**
 * Record `now` under `key`, prune samples outside the window, return the
 * in-window count. Best-effort memory bound: when the map grows large, forget
 * keys whose latest sample has aged out. Exported for the regression pin.
 */
export function recordVelocity(
  map: Map<string, number[]>,
  key: string,
  now: number,
  windowMs = VELOCITY_WINDOW_MS,
): number {
  const cutoff = now - windowMs;
  const arr = (map.get(key) || []).filter((t) => t > cutoff);
  arr.push(now);
  map.set(key, arr);
  if (map.size > 5000) {
    for (const [k, ts] of map) {
      if (ts.length === 0 || ts[ts.length - 1] <= cutoff) map.delete(k);
    }
  }
  return arr.length;
}

/**
 * Pure band decision from the two window counts. '' = normal (no stamp).
 * Exported for the regression pin.
 */
export function bandForCounts(ipCount: number, actorCount: number): '' | 'elevated' | 'burst' {
  if (ipCount > IP_BURST || actorCount > ACTOR_BURST) return 'burst';
  if (ipCount > IP_ELEVATED || actorCount > ACTOR_ELEVATED) return 'elevated';
  return '';
}

export async function handleIngestEvents(req: Request): Promise<Response> {
  const headers = corsHeaders(req);
  if (req.method === 'OPTIONS') return new Response(null, { headers });

  const guard = botGuard(req, 'ingest-events');
  if (guard.reject) return guard.reject;

  // Fail-soft: if the sink is unconfigured, telemetry is simply off (the client
  // queue tolerates a non-2xx and re-spills; this is never a user-facing error).
  if (!SUPABASE_URL || !SERVICE_KEY) return json({ error: 'sink_unavailable' }, 503, headers);

  let body: Record<string, unknown>;
  let bytes = 0;
  try {
    const text = await req.text();
    bytes = new TextEncoder().encode(text).length;
    if (bytes > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413, headers);
    body = JSON.parse(text);
  } catch {
    return json({ error: 'invalid_json' }, 400, headers);
  }

  const admin = adminFactory(SUPABASE_URL, SERVICE_KEY);
  const address = countedCaller(req);

  // ── Anti-abuse IP gate (consulted BEFORE the device actor is resolved+inserted) ──
  // The per-actor/device rate key below is derived from the client-controlled
  // body.deviceToken, so rotating that token per request mints a fresh "under-rate"
  // key every time — a single host could otherwise drive UNBOUNDED inserts across four
  // tables (device link, rate bucket, up to 50 events, 2 snapshots). This IP-dimension
  // gate bounds that trivial amplification: a single host is capped regardless of how
  // many device tokens it rotates. The ceiling is deliberately GENEROUS — 2000/hour vs
  // the 120/hour per device — so a shared NAT of many honest users is not throttled;
  // it exists to stop unbounded amplification, not to meter legitimate telemetry. A
  // distinct `ipall:` bucket keeps it separate from the tokenless `ip:` fallback below.
  // The address is the one the edge sets, as counted (`countedCaller`). Fail CLOSED: only
  // a definite `true` proceeds, matching the actor-key check below.
  const { data: ipUnderRate, error: ipRateErr } = await admin.rpc('ingest_check_rate', {
    p_key: `ipall:${address}`, p_max: 2000, p_window_seconds: 3600,
  });
  if (ipRateErr || ipUnderRate === false) return json({ error: 'rate_limited' }, 429, headers);

  // The day's count for each address, by the address as the other doors count it, hashed.
  // Fail CLOSED: only a definite `true` proceeds.
  const { data: dayUnderRate, error: dayRateErr } = await admin.rpc('ingest_check_rate', {
    p_key: `ipday:${await sha256hex(`${address}|${PEPPER}`)}`,
    p_max: 10_000, p_window_seconds: 86_400,
  });
  if (dayRateErr || dayUnderRate !== true) return json({ error: 'rate_limited' }, 429, headers);

  // Everybody together, by the size of the batch, asked last of the counts by address and before anything is stored.
  // Fail CLOSED, as the counts above. The page keeps the batch and says nothing (src/lib/analyticsFlush.js).
  const together = await takeFromSharedBucket(admin, { ...SINK_BUCKET, cost: Math.max(1, Math.ceil(bytes / 1024)) });
  if (together !== 'taken') return json({ error: 'rate_limited' }, 429, headers);

  // ── Resolve actor (JWT → identity link, adopting device actor; else device) ──
  const authHeader = req.headers.get('Authorization') || '';
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const deviceToken = typeof body.deviceToken === 'string' ? body.deviceToken : null;
  const deviceKey = (deviceToken && PEPPER) ? await sha256hex(PEPPER + deviceToken) : null;

  let actorId: string | null = null;
  let userId: string | null = null;
  if (jwt) {
    const { data } = await admin.auth.getUser(jwt);
    userId = data?.user?.id || null;
    if (userId) actorId = await resolveUserActor(admin, userId, deviceKey);
  }
  if (!actorId && deviceKey) actorId = await resolveDeviceActor(admin, deviceKey);

  // ── Consent clamp: research and market each need a signed-in person whose own row says so ──
  // The switches stand on the Account page, so without an account there is no research and no market: a visitor's
  // batch that asks for them is stored as product. An absent `market` (every row before migration 267 that nobody
  // has touched) is off, and so is a row that cannot be read.
  const asksResearch = body.consent === 'research';
  const asksMarket = body.market === true;
  let row: Record<string, unknown> | null = null;
  if (userId && (asksResearch || asksMarket)) {
    const { data: prof } = await admin.from('profiles').select('telemetry_consent').eq('id', userId).maybeSingle();
    row = prof?.telemetry_consent ?? null;
  }
  const tier = asksResearch && row?.research === true ? 'research' : 'product';
  const marketOptIn = asksMarket && row?.market === true;

  // ── Rate limit (per actor / device / ip) ────────────────────────────────────
  const rateKey = actorId ? `u:${actorId}` : (deviceKey ? `d:${deviceKey}` : `ip:${address}`);
  // Fail CLOSED (mirrors account-actions / log-client-error): a null/undefined
  // result from an RPC error must NOT sail through as "under rate" on this
  // anonymous verify_jwt=false, service-role-writing path. Only a definite
  // `underRate === true` may proceed; anything else (false OR an error) is 429.
  const { data: underRate, error: rateErr } = await admin.rpc('ingest_check_rate', { p_key: rateKey });
  if (rateErr || underRate === false) return json({ error: 'rate_limited' }, 429, headers);

  // Bot-wave cadence signal (see the velocity block above): record this ADMITTED
  // request against a per-IP and per-actor in-memory window and derive a coarse
  // band. When elevated/burst, it is stamped as `_vband` on the event rows below
  // (additive prop, no new event name). Normal traffic gets no stamp.
  const _now = Date.now();
  const ipVelocity = recordVelocity(_ipWindows, address, _now);
  const actorVelocity = recordVelocity(_actorWindows, actorId || deviceKey || `ip:${address}`, _now);
  const velocityBand = bandForCounts(ipVelocity, actorVelocity);

  const batchId = uuidOrNull(body.batchId) || crypto.randomUUID();
  const sessionId = uuidOrNull(body.sessionId);
  const country = (req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || '').slice(0, 2).toUpperCase() || null;
  const eventsRev = Number(body.eventsRev) || 1;

  // Market-insights consent plane (§5) + provenance corpus (§1) — the envelope stamps
  // built client-side by analyticsFlush.buildEnvelope, persisted here so the sellable
  // rollups (migration 133) can filter on them. Fail-closed: an unrecognised corpus is
  // NULL (excluded from the sellable corpus); the market mark is the clamped one above.
  const CORPUS_VALUES = new Set(['production', 'dogfood', 'synthetic']);
  const corpus = typeof body.corpus === 'string' && CORPUS_VALUES.has(body.corpus) ? body.corpus : null;
  const device = listed(body.device, DEVICE_KINDS);
  const account = listed(body.account, ACCOUNT_KINDS);
  const browser = listed(body.browser, BROWSER_FAMILIES);
  const accepted = { events: 0, edits: 0, snapshots: 0, pulseEffects: 0 };
  const rejected: Array<{ seq: unknown; reason: string }> = [];
  /** Store a list, and answer how many rows stood: when the list is refused its rows are sent
   *  one by one, and a row refused on its own is named in `rejected`. */
  const keep = async (table: string, rows: Record<string, unknown>[], onConflict: string): Promise<number> => {
    const opts = { onConflict, ignoreDuplicates: true };
    if (!(await admin.from(table).upsert(rows, opts)).error) return rows.length;
    let stood = 0;
    for (const row of rows) {
      const { error } = await admin.from(table).upsert([row], opts);
      if (error) {
        rejected.push({ seq: row.seq, reason: 'not_stored' });
        logError('ingest-events', null, error.message, { table });
      } else stood += 1;
    }
    return stood;
  };

  // ── Events ──────────────────────────────────────────────────────────────────
  const eventRows: Record<string, unknown>[] = [];
  const allEvents = Array.isArray(body.events) ? body.events : [];
  const events = allEvents.slice(0, SERVER_EVENT_CAP);
  for (const over of allEvents.slice(SERVER_EVENT_CAP)) rejected.push({ seq: over?.seq, reason: 'event_cap_exceeded' });
  for (const e of events) {
    const name = typeof e?.event === 'string' ? e.event : '';
    if (!EVENT_NAME_RE.test(name) || !KNOWN_EVENTS.has(name)) { rejected.push({ seq: e?.seq, reason: 'unknown_event' }); continue; }
    if (RESEARCH_NAMES.has(name) && tier !== 'research') { rejected.push({ seq: e?.seq, reason: 'consent_insufficient' }); continue; }
    const refused = fieldsRefused(name, e.props);
    if (refused) { rejected.push({ seq: e?.seq, reason: refused }); continue; }
    eventRows.push({
      event: name, actor_id: actorId, session_id: sessionId, subject_id: uuidOrNull(e.subjectId),
      // Enrich (not a new event): stamp the coarse velocity band only when the
      // per-IP/per-actor cadence is elevated/burst, so bot-waves are queryable
      // via props->>'_vband' without a new eager event name or a schema change.
      props: velocityBand ? { ...stripProps(e.props), _vband: velocityBand } : stripProps(e.props),
      consent_tier: tier, country, app_version: strShort(body.appVersion),
      events_rev: eventsRev, client_ts: tsOrNull(e.ts), batch_id: batchId, seq: Number(e.seq) || eventRows.length,
      // Market plane + provenance (132): the sellable rollups read these; fail-closed
      // defaults (false / null) keep legacy rows, visitors and everyone who is off out of the market corpus.
      corpus, market_opt_in: marketOptIn,
      device, account, browser,
    });
  }
  if (eventRows.length) {
    accepted.events = await keep('analytics_events', eventRows, 'batch_id,seq');
  }

  // ── Edits (research plane only) ──────────────────────────────────────────────
  if (tier === 'research') {
    const editRows: Record<string, unknown>[] = [];
    const edits = Array.isArray(body.edits) ? body.edits.slice(0, 20) : [];
    for (const ed of edits) {
      if (!KNOWN_EDIT_KINDS.has(ed?.kind)) { rejected.push({ seq: ed?.seq, reason: 'unknown_kind' }); continue; }
      const su = uuidOrNull(ed.settlementUuid);
      if (!su) { rejected.push({ seq: ed?.seq, reason: 'invalid_settlement' }); continue; }
      // Server-side allowlist (mirrors the events-plane stripProps backstop):
      // RECONSTRUCT payload_redacted + cascade from only the known enum/count
      // keys so a hostile/buggy client on this public --no-verify-jwt sink cannot
      // land edit prose (newName/value/summaryLines) in edit_events.
      const pr = (ed.payloadRedacted && typeof ed.payloadRedacted === 'object') ? ed.payloadRedacted : {};
      const cas = (ed.cascade && typeof ed.cascade === 'object') ? ed.cascade : null;
      const casDown = (cas && typeof cas.downstream === 'object') ? cas.downstream : {};
      editRows.push({
        actor_id: actorId, session_id: sessionId, settlement_uuid: su, snapshot_id: null,
        kind: ed.kind, target_kind: strShort(ed.targetKind),
        payload_redacted: { target_kind: strShort(pr.target_kind), change_tier: strShort(pr.change_tier) },
        cascade: cas ? {
          narrative_impact: strShort(cas.narrative_impact),
          downstream: {
            npcs: numOrNull(casDown.npcs), hooks: numOrNull(casDown.hooks),
            factions: numOrNull(casDown.factions), linked_saves: numOrNull(casDown.linked_saves),
          },
        } : null,
        edit_seq: Number(ed.editSeq) || 0, reverted: ed.reverted === true,
        client_ts: tsOrNull(ed.ts), batch_id: batchId, seq: Number(ed.seq) || (1000 + editRows.length),
      });
    }
    if (editRows.length) {
      accepted.edits = await keep('edit_events', editRows, 'batch_id,seq');
    }
  }

  // ── Snapshots (product = hot columns only; full structural needs research) ───
  const snapRows: Record<string, unknown>[] = [];
  const allSnapshots = Array.isArray(body.snapshots) ? body.snapshots : [];
  const snapshots = allSnapshots.slice(0, SERVER_SNAPSHOT_CAP);
  // Overflow past the cap is counted (never silently discarded) so a client that ever
  // out-batches the contract is observable rather than losing member snapshots quietly.
  for (let i = SERVER_SNAPSHOT_CAP; i < allSnapshots.length; i++) {
    rejected.push({ seq: (allSnapshots[i] as { seq?: unknown })?.seq, reason: 'snapshot_cap_exceeded' });
  }
  for (const s of snapshots) {
    const su = uuidOrNull(s.settlementUuid);
    const cp = strShort(s.capturePoint);
    if (!su || !cp || typeof s.fingerprintHash !== 'string') { rejected.push({ seq: s?.seq, reason: 'invalid_snapshot' }); continue; }
    const hot = (s.hot && typeof s.hot === 'object') ? s.hot : {};
    const deep = tier === 'research' ? hot : {};
    const structural = (tier === 'research' && s.structural && typeof s.structural === 'object') ? s.structural : {};
    snapRows.push({
      actor_id: actorId, session_id: sessionId, settlement_uuid: su, capture_point: cp, consent_tier: tier,
      tier: strShort(hot.tier), population_band: strShort(hot.population_band), prosperity: strShort(hot.prosperity),
      faction_count: numOrNull(hot.faction_count), institution_count: numOrNull(hot.institution_count),
      npc_count: numOrNull(hot.npc_count), condition_count: numOrNull(hot.condition_count),
      stressor_count: numOrNull(hot.stressor_count), campaign_phase: strShort(hot.campaign_phase),
      narrative_mode: strShort(hot.narrative_mode),
      // The 037 columns the browser fills under research alone (researchCapture.js, hotColumns): `deep` is empty without it.
      food_resilience: numOrNull(deep.food_resilience), legitimacy: numOrNull(deep.legitimacy),
      defense_military: numOrNull(deep.defense_military), defense_monster: numOrNull(deep.defense_monster),
      defense_internal: numOrNull(deep.defense_internal), defense_economic: numOrNull(deep.defense_economic),
      defense_magical: numOrNull(deep.defense_magical),
      condition_archetypes: strArr(deep.condition_archetypes),
      schema_version: strShort(deep.schema_version), generator_version: strShort(deep.generator_version),
      seed: strShort(deep.seed),
      // variance grouping key (essential — a non-personal hash)
      config_signature: strShort(hot.config_signature), used_random_sentinels: boolOrNull(hot.used_random_sentinels),
      structural, fingerprint_hash: s.fingerprintHash.slice(0, 64),
    });
  }
  if (snapRows.length) {
    accepted.snapshots = await keep('settlement_snapshots', snapRows, 'settlement_uuid,capture_point,fingerprint_hash');
  }

  // ── World-pulse effect ledger (research plane only; allowlist re-validated) ──
  if (tier === 'research') {
    const peRows: Record<string, unknown>[] = [];
    const pulseEffects = Array.isArray(body.pulseEffects) ? body.pulseEffects.slice(0, 60) : [];
    for (const p of pulseEffects) {
      if (!p || typeof p !== 'object') { rejected.push({ seq: p?.seq, reason: 'invalid_pulse_effect' }); continue; }
      peRows.push({
        actor_id: actorId, session_id: sessionId, settlement_uuid: uuidOrNull(p.settlement_uuid),
        tick: numOrNull(p.tick), interval: strShort(p.interval),
        effect_kind: strShort(p.effect_kind), subject_kind: strShort(p.subject_kind),
        candidate_type: strShort(p.candidate_type), rule_family: strShort(p.rule_family),
        stressor_type: strShort(p.stressor_type), genesis: strShort(p.genesis),
        apply_mode: strShort(p.apply_mode), was_proposal: boolOrNull(p.was_proposal),
        severity_band: strShort(p.severity_band), probability_band: strShort(p.probability_band),
        population_delta_band: strShort(p.population_delta_band), tier_direction: strShort(p.tier_direction),
        affected_settlement_count: numOrNull(p.affected_settlement_count),
        consent_tier: 'research', app_version: strShort(body.appVersion),
        client_ts: tsOrNull(p.ts), batch_id: batchId, seq: Number(p.seq) || (3000 + peRows.length),
      });
    }
    if (peRows.length) {
      accepted.pulseEffects = await keep('world_pulse_effects', peRows, 'batch_id,seq');
    }
  }

  // The day's count of what was stored, refused and dropped. A failure here is written to
  // the log and never fails the request.
  try {
    const { error } = await admin.rpc('count_usage_lost', {
      p_stored: accepted.events + accepted.edits + accepted.snapshots + accepted.pulseEffects,
      p_refused: rejected.length + toldCount(body.refusedCount),
      p_dropped: toldCount(body.droppedCount),
    });
    if (error) logError('ingest-events', null, error.message, { rpc: 'count_usage_lost' });
  } catch (e) {
    logError('ingest-events', null, e instanceof Error ? e.message : String(e), { rpc: 'count_usage_lost' });
  }

  return json({ accepted, rejected }, 202, headers);
}

serve(handleIngestEvents);
