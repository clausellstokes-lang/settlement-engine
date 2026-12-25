/**
 * analyticsFlush.js — the LAZY flush half of the first-party analytics transport
 * (the applier of the eager-leaf/lazy-applier split; the eager leaf is
 * analyticsQueue.js).
 *
 * Owns everything that runs at FLUSH time: the consent purge, envelope build
 * (incl. the sessionId + device token + corpus + market stamps and the batch's
 * facts), the size of a batch, the sign-in on the fetch road, the network send
 * (fetch / sendBeacon), drain accounting, and retry/backoff.
 * Loaded via a memoized dynamic import from analyticsQueue — PRIMED on the first
 * enqueue — so none of this, nor lib/sessionId.js (which ONLY this module
 * imports), reaches the first-paint entry closure (the FP-2a dep-import pattern;
 * asserted by tests/build/vendorPdfLazy.test.js's closure ratchet).
 *
 * ⚠️ Do NOT import this module statically from any eager module — the ONLY
 * importer must be analyticsQueue's loadFlush() dynamic import (plus tests).
 *
 * The queue lanes live in analyticsQueueState.js (shared with the eager leaf —
 * NOT imported from analyticsQueue itself, so the pair stays acyclic under the
 * layerBoundaries cycle ratchet); this module reads and mutates them in place.
 */

import { getConsent, signedInAccount } from './consent.js';
import { EVENTS_REV } from './analyticsEvents.js';
import { getSessionId } from './sessionId.js';
import { getDeviceToken } from './deviceToken.js';
import { deviceKind, browserFamily, accountKind } from './batchFacts.js';
import { supabase } from './supabase.js';
import { __queueState as S, scheduleSpill, clearSpill, spillNow } from './analyticsQueueState.js';

// The server refuses a body over 64 KB. A batch stays below that, counted in bytes
// as the server counts them, with room for what a road adds.
export const MAX_ENVELOPE_BYTES = 60 * 1024;
const MAX_ATTEMPTS = 5;
const BACKOFF_MS = [1_000, 4_000, 16_000, 60_000, 60_000];

// The most records of each kind in one batch. The server keeps the same numbers;
// what is over stays queued for the next batch (tests/lib/snapshotCapContract).
export const MAX_EVENTS_PER_ENVELOPE = 50;
export const MAX_SNAPSHOTS_PER_ENVELOPE = 20;
const MAX_EDITS_PER_ENVELOPE = 20;
const MAX_PULSE_EFFECTS_PER_ENVELOPE = 60;

/**
 * Whether the research lanes send in this build: the edits, the snapshots, the
 * pulse effects, the research events, and the research and market marks of a batch.
 * Closed unless the build carries VITE_RESEARCH_LANES_OPEN=true; a missing, empty
 * or misspelled value keeps them closed.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function researchLanesOpen(env = import.meta.env) {
  const flags = /** @type {{ VITE_RESEARCH_LANES_OPEN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_RESEARCH_LANES_OPEN === 'true';
}

let _attempt = 0;
let _inFlight = false; // guards against overlapping flushes (interval + size-trigger + retry)
// Tracked retry handle so a queued backoff retry can be cancelled when a later
// flush already succeeded (no double-fire) and on reset (no cross-test leak).
let _retryTimer = null;
// The batch a fetch is carrying, so that a beacon on leaving does not send it again.
let _sending = /** @type {Batch|null} */ (null);
// The most records of the next batch: halved when the server finds one too large,
// and grown back with every batch that arrives.
let _limit = MAX_EVENTS_PER_ENVELOPE;
// Records given up because the server refused them alone; told with the next batch.
let _refused = 0;

/** @typedef {{ body: string, records: Set<any>, dropped: number, refused: number, more: boolean }} Batch */

function nowMs() { try { return Date.now(); } catch { return 0; } }
function uuid() {
  try { if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID(); } catch { /* fall */ }
  return 'b-' + nowMs().toString(36) + '-' + Math.abs((nowMs() * 31) | 0).toString(36);
}
function ingestUrl() {
  try {
    const base = import.meta.env.VITE_SUPABASE_URL;
    return base ? `${String(base).replace(/\/$/, '')}/functions/v1/ingest-events` : null;
  } catch { return null; }
}

// ── The sign-in ──────────────────────────────────────────────────────────────
// The Supabase client tells its session once at the start and at every change. The
// last one told is kept here, so a flush reads it without asking the network.
let _session = /** @type {any} */ (null);
let _sessionKnown = false;
try {
  supabase?.auth.onAuthStateChange((_event, session) => { _session = session; _sessionKnown = true; });
} catch { /* no client: batches go without a sign-in */ }

/** @returns {string|null} the access token while it is valid */
function accessToken() {
  const token = _session?.access_token;
  if (typeof token !== 'string' || !token) return null;
  const until = Number(_session.expires_at) * 1000;
  return until && until <= nowMs() ? null : token;
}

/** The kind of account; without a reader of the store only what the session itself says. */
function account() {
  try {
    const staff = S.elevatedGetter ? S.elevatedGetter() === true : false;
    if (S.accountGetter || staff) return accountKind(S.accountGetter?.(), staff);
  } catch { /* a bad reader must never break transport */ }
  return _sessionKnown && !_session ? 'signed_out' : undefined;
}

function appVersion() {
  try { return import.meta.env.VITE_APP_VERSION || undefined; } catch { return undefined; }
}

// ── Provenance corpus stamp (PHASE6_DATA_LIFECYCLE.md §1) ─────────────────────
// Every envelope is stamped with the corpus it came from so the research plane
// can filter by data source (and structurally exclude synthetic/dogfood from any
// production dataset): 'synthetic' = deterministic sweeps + e2e/test runs;
// 'dogfood' = the owner's / elevated users' own usage; 'production' = real users
// (the default). Precedence: synthetic wins even for an elevated user (an e2e run
// is synthetic regardless of who is logged in), matching §1's "e2e runs" row.
// The elevated predicate is host-registered on the EAGER leaf (setAnalyticsElevated)
// and read here at flush time via the shared state.
function isSyntheticContext() {
  try {
    const env = /** @type {any} */ (import.meta.env) || {};
    if (env.MODE === 'test') return true;                 // vitest / unit
    if (env.VITE_E2E_LOCAL_DATA === 'true') return true;  // playwright / e2e
  } catch { /* import.meta may be unavailable */ }
  try { if (/** @type {any} */ (globalThis)?.process?.env?.VITEST) return true; } catch { /* ignore */ }
  return false;
}
function resolveCorpus() {
  if (isSyntheticContext()) return 'synthetic';
  try { if (S.elevatedGetter && S.elevatedGetter() === true) return 'dogfood'; } catch { /* a bad getter must never break transport */ }
  return 'production';
}

// ── sessionId stamp (lib-infra-5) ─────────────────────────────────────────────
// Default: this module's own lib/sessionId import (zero eager — it folds into this
// lazy chunk). A host/test-registered getter on the eager seam overrides it. The
// ingest fn validates body.sessionId with uuidOrNull, so a non-uuid id is dropped
// server-side (no cross-session identity).
function resolveSessionId() {
  const g = S.sessionIdGetter;
  if (g) {
    try { const v = g(); return typeof v === 'string' ? v : undefined; }
    catch { return undefined; } // a bad getter must never break transport
  }
  try { const v = getSessionId(); return typeof v === 'string' ? v : undefined; }
  catch { return undefined; }
}

// ── Consent purge (research revoked → drop research-plane records) ────────────
function purgeRevoked() {
  const c = getConsent();
  if (!researchLanesOpen()) {
    S.events = S.events.filter(e => e._class !== 'research');
    S.edits = []; S.snapshots = []; S.pulseEffects = [];
  }
  if (!c.research) {
    S.events = S.events.filter(e => e._class !== 'research');
    S.edits = [];
    // lib-infra-2: a snapshot carrying a `structural` payload was BUILT under
    // research consent (researchCapture only builds it then, and the research-tier
    // hot columns ride the same payload), so revoking research consent purges those
    // records here at flush time — the key is already on the record, so no per-record
    // tier stamp is needed at enqueue. A product-tier snapshot (no structural) carries
    // no research columns and legitimately survives revocation.
    S.snapshots = S.snapshots.filter(s => !(s && s.structural && typeof s.structural === 'object'));
    S.pulseEffects = [];
  }
  // What research was built for one account never goes out while another, or nobody, is signed in.
  const mine = (/** @type {any} */ r) => r?._who === signedInAccount();
  S.events = S.events.filter(e => e._class !== 'research' || mine(e));
  S.edits = S.edits.filter(mine);
  S.snapshots = S.snapshots.filter(s => mine(s) || !(s && s.structural && typeof s.structural === 'object'));
  S.pulseEffects = S.pulseEffects.filter(mine);
  if (!c.essential) { // full opt-out / DNT → nothing first-party either
    S.events = []; S.edits = []; S.snapshots = []; S.pulseEffects = [];
  }
}

// ── The batch ────────────────────────────────────────────────────────────────

/** @typedef {{ events: any[], edits: any[], snapshots: any[], pulseEffects: any[] }} Lanes */

/** The bytes of a text as the server counts them. @param {string} text */
function bytesOf(text) {
  try { return new TextEncoder().encode(text).length; } catch { return text.length * 3; }
}

/** What is queued and not already on its way. @returns {Lanes} */
function waiting() {
  const free = (/** @type {any[]} */ lane) => (_sending ? lane.filter(r => !_sending?.records.has(r)) : lane);
  return { events: free(S.events), edits: free(S.edits), snapshots: free(S.snapshots), pulseEffects: free(S.pulseEffects) };
}

/** @param {Lanes} lanes */
const countOf = (lanes) => lanes.events.length + lanes.edits.length + lanes.snapshots.length + lanes.pulseEffects.length;

/** A record as it is sent: without whose it is (analyticsQueue.js, stamped). @param {any} record */
const bare = ({ _who, _market, ...record }) => record;

/** The records that may stand in one batch, and the consent it goes out under: this account's own that its market
 *  switch covers, then its own others, then what a visitor or another account left in the queue, as product use alone.
 *  With the lanes shut every batch is product use, and nothing is parted.
 *  @param {Lanes} all @returns {{ lanes: Lanes, research: boolean, market: boolean }} */
function nextGroup(all) {
  if (!researchLanesOpen()) return { lanes: all, research: false, market: false };
  const c = getConsent();
  const account = signedInAccount();
  const kind = (/** @type {any} */ r) => (r?._who !== account ? 0 : c.market === true && r._market === true ? 2 : 1);
  for (const want of [2, 1]) {
    const of = (/** @type {any[]} */ lane) => lane.filter(r => kind(r) === want);
    const lanes = { events: of(all.events), edits: of(all.edits), snapshots: of(all.snapshots), pulseEffects: of(all.pulseEffects) };
    if (countOf(lanes)) return { lanes, research: c.research === true, market: want === 2 };
  }
  return { lanes: all, research: false, market: false };
}

function buildEnvelope(/** @type {Lanes} */ lanes, /** @type {{ research: boolean, market: boolean }} */ under, /** @type {number} */ dropped, /** @type {number} */ refused) {
  return {
    batchId: uuid(),
    sessionId: resolveSessionId(), // lib-infra-5 (seam override → lib/sessionId default)
    deviceToken: getDeviceToken(),
    appVersion: appVersion(),
    device: deviceKind(),
    account: account(),
    browser: browserFamily(),
    eventsRev: EVENTS_REV,
    consent: under.research ? 'research' : 'product',
    // Market-insights consent plane (design §5): whether this account's usage may stand in the
    // totals that are shared or licensed. Never for a signed-out visitor (consent.js), and the
    // server clamps it to the account's own row; omitted when false.
    market: under.market || undefined,
    corpus: resolveCorpus(),
    droppedCount: dropped || undefined,
    refusedCount: refused || undefined,
    events: lanes.events.map((e, i) => ({ seq: i, event: e.event, ts: e.ts, props: e.props, subjectId: e.subjectId })),
    edits: lanes.edits.map((e, i) => ({ seq: 1000 + i, ...bare(e) })),
    snapshots: lanes.snapshots.map((s, i) => ({ seq: 2000 + i, ...bare(s) })),
    pulseEffects: lanes.pulseEffects.map((p, i) => ({ seq: 3000 + i, ...bare(p) })),
  };
}

/** The first records of each lane, within its own cap and `_limit` in all. Events go first.
 *  @param {Lanes} all @returns {Lanes} */
function firstOf(all) {
  let room = _limit;
  const take = (/** @type {any[]} */ lane) => { const got = lane.slice(0, room); room -= got.length; return got; };
  return {
    events: take(all.events.slice(0, MAX_EVENTS_PER_ENVELOPE)),
    edits: take(all.edits.slice(0, MAX_EDITS_PER_ENVELOPE)),
    snapshots: take(all.snapshots.slice(0, MAX_SNAPSHOTS_PER_ENVELOPE)),
    pulseEffects: take(all.pulseEffects.slice(0, MAX_PULSE_EFFECTS_PER_ENVELOPE)),
  };
}

/** About half of a batch that is too large; the research lanes give way before the events.
 *  @param {Lanes} lanes @returns {Lanes} */
function halfOf(lanes) {
  const research = countOf(lanes) - lanes.events.length;
  if (!research) return { ...lanes, events: lanes.events.slice(0, Math.ceil(lanes.events.length / 2)) };
  const half = (/** @type {any[]} */ lane) => lane.slice(0, Math.floor(lane.length / 2));
  const less = { ...lanes, edits: half(lanes.edits), snapshots: half(lanes.snapshots), pulseEffects: half(lanes.pulseEffects) };
  if (countOf(less)) return less;
  // No events and one record a lane: one record alone.
  if (lanes.edits.length) return { ...less, edits: lanes.edits.slice(0, 1) };
  if (lanes.snapshots.length) return { ...less, snapshots: lanes.snapshots.slice(0, 1) };
  return { ...less, pulseEffects: lanes.pulseEffects.slice(0, 1) };
}

/** Take records out of the queue, wherever they stand in it. @param {Set<any>} records */
function takeOut(records) {
  const keep = (/** @type {any[]} */ lane) => lane.filter(r => !records.has(r));
  S.events = keep(S.events); S.edits = keep(S.edits);
  S.snapshots = keep(S.snapshots); S.pulseEffects = keep(S.pulseEffects);
}

/**
 * The next batch, small enough for the server. A record that does not fit even alone
 * is dropped and counted, so that it cannot hold up the rest.
 * @returns {Batch|null} nothing when nothing waits
 */
function nextBatch() {
  for (;;) {
    const all = waiting();
    const under = nextGroup(all);
    let lanes = firstOf(under.lanes);
    if (!countOf(lanes)) return null;
    // What a fetch on its way already tells is not told twice.
    const dropped = S.droppedCount - (_sending?.dropped || 0);
    const refused = _refused - (_sending?.refused || 0);
    let body = JSON.stringify(buildEnvelope(lanes, under, dropped, refused));
    while (bytesOf(body) > MAX_ENVELOPE_BYTES && countOf(lanes) > 1) {
      lanes = halfOf(lanes);
      body = JSON.stringify(buildEnvelope(lanes, under, dropped, refused));
    }
    const records = new Set([...lanes.events, ...lanes.edits, ...lanes.snapshots, ...lanes.pulseEffects]);
    if (bytesOf(body) <= MAX_ENVELOPE_BYTES) {
      return { body, records, dropped, refused, more: countOf(all) > records.size };
    }
    takeOut(records);
    S.droppedCount += 1;
  }
}

/**
 * Flush the queue. Fire-and-forget; never throws. Uses beacon when leaving.
 * Callers reach this through the eager leaf's flush()/flushOnLeave() wrappers,
 * which own the isConfigured gate and the not-yet-loaded fallbacks.
 */
export function doFlush({ beacon = false } = {}) {
  try {
    // One fetch at a time: a second would send the same records again. The beacon is
    // the last road before the page goes, and takes only what no fetch is carrying.
    if (_inFlight && !beacon) return;
    purgeRevoked();
    if (!countOf(S)) { clearSpill(); return; }
    const url = ingestUrl();
    if (!url) return;
    if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) { leaveByBeacon(url); return; }
    if (typeof fetch === 'undefined') return;
    const batch = nextBatch();
    if (batch) sendByFetch(url, batch);
  } catch { _inFlight = false; _sending = null; /* never throw, never wedge the guard */ }
}

/** @param {string} url @param {Batch} batch */
function sendByFetch(url, batch) {
  const token = accessToken();
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  _inFlight = true;
  _sending = batch;
  fetch(url, { method: 'POST', headers, body: batch.body, keepalive: true })
    .then(res => {
      _inFlight = false; _sending = null;
      if (res && res.ok) {
        _attempt = 0;
        _limit = Math.min(MAX_EVENTS_PER_ENVELOPE, _limit * 2);
        drain(batch);
        if (batch.more) doFlush();
      } else if (res && res.status === 413) tooLarge(batch);
      else scheduleRetry();
    })
    .catch(() => { _inFlight = false; _sending = null; scheduleRetry(); });
}

/** The server found a batch too large: half of it goes at once. A record refused alone
 *  is given up and counted, and the rest waits its turn. @param {Batch} batch */
function tooLarge(batch) {
  if (batch.records.size > 1) {
    _limit = Math.floor(batch.records.size / 2);
    doFlush();
    return;
  }
  takeOut(batch.records);
  _refused += 1;
  if (countOf(waiting())) scheduleRetry();
  else clearSpill();
}

/** On leaving: batch after batch while the browser takes them; the rest is written down
 *  for the next visit. @param {string} url */
function leaveByBeacon(url) {
  for (let batch = nextBatch(); batch; batch = nextBatch()) {
    if (!navigator.sendBeacon(url, new Blob([batch.body], { type: 'application/json' }))) break;
    drain(batch);
  }
  if (countOf(S)) spillNow();
}

/** @param {Batch} batch a batch that has arrived */
function drain(batch) {
  // A successful delivery supersedes any queued backoff retry — cancel it so it
  // can't double-fire a redundant flush after we've already shipped.
  if (_retryTimer) { try { clearTimeout(_retryTimer); } catch { /* ignore */ } _retryTimer = null; }
  takeOut(batch.records);
  S.droppedCount = Math.max(0, S.droppedCount - batch.dropped);
  _refused = Math.max(0, _refused - batch.refused);
  if (!countOf(S)) clearSpill();
  else scheduleSpill();
}

function scheduleRetry() {
  if (_attempt >= MAX_ATTEMPTS) { _attempt = 0; scheduleSpill(); return; } // re-spill for next session
  const delay = BACKOFF_MS[Math.min(_attempt, BACKOFF_MS.length - 1)];
  _attempt += 1;
  // Track the handle so a later success (drain) or a reset can cancel it.
  if (_retryTimer) { try { clearTimeout(_retryTimer); } catch { /* ignore */ } }
  try { _retryTimer = setTimeout(() => { _retryTimer = null; doFlush(); }, delay); } catch { /* ignore */ }
}

/** Test seam: reset flush-time state (called by analyticsQueue.__resetQueueForTests). */
export function __resetFlushForTests() {
  _attempt = 0; _inFlight = false; _sending = null; _refused = 0; _limit = MAX_EVENTS_PER_ENVELOPE;
  if (_retryTimer) { try { clearTimeout(_retryTimer); } catch { /* ignore */ } _retryTimer = null; }
}
