/**
 * ai.js — AI narrative generation service.
 *
 * Streams results from the generate-narrative edge function via NDJSON.
 *
 * For `type: 'narrative'`, the stream emits per-refinement-pass snapshots
 * keyed by dotted path (e.g. `institutions`, `powerStructure.factions`).
 * Each snapshot is the FULL refined value for that path; the client
 * writes it into a result object at that path. At the end, the server
 * sends a full `aiSettlement` object as the authoritative final state.
 *
 * Per-pass errors are reported via `onField(field, null, error)` but
 * are NOT fatal — the server keeps the raw data for any failed pass,
 * so the client's final `result` still has something sensible at that
 * path (just unrefined). Top-level errors (thesis failure, auth, credit
 * check) ARE fatal and throw.
 *
 * Falls back to a mock for local dev without Supabase configured.
 */

import { supabase, isConfigured } from './supabase.js';
import { forReader, NARRATION_NOT_WHOLE, NARRATION_STOPPED } from './narrationWords.js';
import { withoutAges } from '../domain/people/ageStaysHere.js'; // RANKS A: nobody's age is sent

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Derive the localStorage key the supabase client uses to persist its session.
// The client key defaults to `sb-<project-ref>-auth-token`. If
// VITE_SUPABASE_URL is `https://<project-ref>.supabase.co`, the project ref is
// the first subdomain. We compute this eagerly so the fallback doesn't
// hard-code the project ref.
const AUTH_TOKEN_LS_KEY = (() => {
  try {
    const host = new URL(SUPABASE_URL).host;
    const ref = host.split('.')[0];
    return ref ? `sb-${ref}-auth-token` : null;
  } catch { return null; }
})();

/**
 * Get a usable access token without deadlocking on supabase-js's cross-tab
 * auth lock.
 *
 * Primary path: race `supabase.auth.getSession()` (which reads the client's
 * configured storage — sessionStorage when "remember me" is off, localStorage
 * otherwise; see src/lib/supabase.js authStorageAdapter) against a 2s timeout.
 *
 * Fallback (timeout or no session): read the persisted token DIRECTLY, checking
 * BOTH stores and reassembling supabase-js's chunked (`<key>.0`, `.1`, …) form
 * for large tokens. The old fallback read only the unchunked localStorage key,
 * so a "remember me off" session (token in sessionStorage) or a chunked token
 * fell through to a spurious "Not signed in".
 */
/**
 * C2 (bar 8): THE CLERK'S REGISTER SCRUB. The AI is a bucketing clerk, never a
 * writer with its own voice — yet its two most legible tells (the em dash and the
 * exclamation point, both banned by docs/VOICE_AND_TONE.md §3) had no gate on the
 * returned prose. Every STRING the narrative stream delivers passes through this
 * before it reaches the store (and so before ai_data persists): U+2014 becomes a
 * comma join, `!` becomes a full stop. Mechanical by design — names and numbers
 * are untouched (the generator never mints either tell), so the overlay verifier's
 * fact checks see the same facts. Exported for the unit test only.
 * @param {unknown} v @returns {unknown}
 */
export function scrubClerkRegister(v) {
  if (typeof v === 'string') return v.replace(/\s*—\s*/g, ', ').replace(/!/g, '.');
  if (Array.isArray(v)) return v.map(scrubClerkRegister);
  if (v && typeof v === 'object') {
    /** @type {Record<string, unknown>} */
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      // The setPath guard's sibling: a crafted streamed key must not graft a
      // prototype onto the rebuilt object.
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = scrubClerkRegister(x);
    }
    return out;
  }
  return v;
}

async function getAccessTokenSafe() {
  // Read + validate a persisted supabase session from one Web Storage area,
  // reassembling the chunked form supabase-js writes for large tokens.
  const readFromStore = (store) => {
    if (!store || !AUTH_TOKEN_LS_KEY) return null;
    try {
      let raw = store.getItem(AUTH_TOKEN_LS_KEY);
      if (raw == null) {
        // Chunked: supabase-js splits large sessions across `<key>.0`, `.1`, …
        let assembled = '';
        for (let i = 0; ; i++) {
          const chunk = store.getItem(`${AUTH_TOKEN_LS_KEY}.${i}`);
          if (chunk == null) break;
          assembled += chunk;
        }
        raw = assembled || null;
      }
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const token = parsed?.access_token;
      const expAt = parsed?.expires_at; // seconds since epoch
      if (!token) return null;
      if (typeof expAt === 'number' && expAt * 1000 < Date.now()) return null;
      return token;
    } catch { return null; }
  };

  // "Remember me off" routes the token to sessionStorage, so check it first;
  // otherwise fall to localStorage (the default persistent store).
  const readStored = () => {
    const fromSession = typeof sessionStorage !== 'undefined' ? readFromStore(sessionStorage) : null;
    if (fromSession) return fromSession;
    return typeof localStorage !== 'undefined' ? readFromStore(localStorage) : null;
  };

  try {
    const result = await Promise.race([
      supabase.auth.getSession(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('getSession_timeout')), 2000)),
    ]);
    const token = result?.data?.session?.access_token;
    if (token) return token;
  } catch (_) { /* fall through to the persisted token */ }
  return readStored();
}

/** The key of each narration under way, by its kind and settlement: a second press of it carries the same one, and the server makes it once. */
const keysUnderWay = new Map();
const newKey = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** What the server refuses an enhancement with, nothing taken: the page has its own answer to each. */
const REFUSALS = new Set(['continues_unknown', 'running', 'repeated', 'not_saved', 'purchases_not_open']);
/** The server's word that the price rose since it was shown, or that the enhancement to go on from is gone; nothing was taken. @param {any} said */
const priceNow = (said) => (said?.code === 'price_changed' && Number.isInteger(said.credits) ? { code: 'price_changed', credits: said.credits }
  : REFUSALS.has(said?.code) ? { code: said.code } : null);

/**
 * Generate an AI narrative for a settlement.
 * @param {'narrative' | 'dailyLife' | 'progression'} type
 * @param {object} settlement
 * @param {string} [settlementId]
 * @param {object} [opts]
 * @param {(field: string, value: unknown, error?: string) => void} [opts.onField] - called as each field streams in (error set on per-pass failure)
 * @param {(status: object) => void} [opts.onStatus] - called for status/phase events
 * @param {(notice: {status: string, spendId: string|null, reason: string|null, supportNote: string|null}) => void} [opts.onRefundFailure] - called when the server reports that an automatic refund for a failed generation also failed
 * @param {AbortSignal} [opts.signal] - abort signal; when it fires the fetch + stream are torn down and the call rejects with an AbortError
 * @param {number} [opts.idleTimeoutMs] - watchdog: abort if no bytes arrive within this window (default 60000; resets on every chunk to cover slow first-token)
 * @param {number} [opts.overallTimeoutMs] - hard ceiling on the whole run: abort if the stream hasn't finished within this window (default 180000; unlike the idle watchdog, does not reset on chunks)
 * @param {Array<string|number>} [opts.pinnedNpcIds] - NPC ids the DM pinned; the server drops them from the `npcs` pass so they round-trip unchanged.
 * @param {string} [opts.aiGuidance] - DM-approved guidance sent to the model. Private DM Notes are never sent.
 * @param {string} [opts.modelPreference] - User model preference key.
 * @param {object|null} [opts.relationshipMemoryContext] - dailyLife only: compact campaign relationship posture digest.
 * @param {object|null} [opts.chronicleContext] - narrative + dailyLife: compact weighted Chronicle digest (recent + party-caused events).
 * @param {string} [opts.changeType] - progression only: classifyChange key (e.g. 'addStressor')
 * @param {string} [opts.changeLabel] - progression only: human-readable label chronicled with the run
 * @param {object|null} [opts.priorNarrative] - progression only: the previous aiSettlement (refined)
 * @param {object|null} [opts.priorDailyLife] - progression only: the previous aiDailyLife (reserved for future)
 * @param {string} [opts.choice] - how much care the enhancement takes (config/enhanceChoices.js)
 * @param {number} [opts.quotedCredits] - the credits the reader was shown: the server takes this many or fewer. If the price has
 *   risen it takes none, and the call rejects with an error whose `code` is 'price_changed' and whose `credits` is the new price.
 * @param {string} [opts.continuesFrom] - the kept enhancement this one goes on from
 * @param {string} [opts.sourceFingerprint] - what the settlement stood at when it was sent, kept with the text
 * @returns {Promise<{ result: object, creditsRemaining: number|null, type: string, partialFailure?: boolean, failedFields?: string[], succeededFields?: string[], refunded?: boolean, mostMissing?: boolean, creditsBack?: number, enhancement?: any, kept?: boolean }>}
 *   `creditsBack`: the share of the price that came back for the parts that could not be written.
 *   `enhancement` is the row its copy is kept in for its two PDFs; `kept` is false where it could not be kept.
 *   A run that stops early after some of its text arrived rejects with an error that carries it: `result` (the server's
 *   own text as it stood, or the parts received laid over a copy of the settlement) and `refunded` (the server's word).
 */
export async function generateNarrative(type, settlement, settlementId, opts = {}) {
  if (!isConfigured) {
    return mockGenerate(type, settlement, opts.onField);
  }

  const accessToken = await getAccessTokenSafe();
  if (!accessToken) {
    throw new Error('Sign in to enhance this settlement.');
  }

  const pinnedNpcIds = Array.isArray(opts.pinnedNpcIds)
    ? opts.pinnedNpcIds.filter(x => x != null).map(String)
    : [];

  // Build the request body. Progression carries extra fields the server needs
  // to do its diff-aware thesis + subset-of-passes run.
  const press = `${type}:${settlementId}`;
  const pressedAgain = keysUnderWay.has(press);
  if (!pressedAgain) keysUnderWay.set(press, newKey());
  const body = { type, settlement: withoutAges(settlement), settlementId, pinnedNpcIds, idempotencyKey: keysUnderWay.get(press) };
  if (typeof opts.aiGuidance === 'string' && opts.aiGuidance.trim()) {
    body.aiGuidance = opts.aiGuidance.trim();
  }
  if (typeof opts.modelPreference === 'string' && opts.modelPreference.trim()) {
    body.modelPreference = opts.modelPreference.trim();
  }
  if (opts.choice) Object.assign(body, { choice: opts.choice, quotedCredits: opts.quotedCredits, ...(opts.continuesFrom ? { continuesFrom: opts.continuesFrom } : {}), sourceFingerprint: opts.sourceFingerprint });
  if (type === 'dailyLife' && opts.relationshipMemoryContext && typeof opts.relationshipMemoryContext === 'object') {
    body.relationshipMemoryContext = opts.relationshipMemoryContext;
  }
  // §8 M3c — weighted Chronicle context (recent + party-caused events) for the
  // narrative + daily-life passes, so prose can reference what's happened.
  if ((type === 'narrative' || type === 'dailyLife') && opts.chronicleContext && typeof opts.chronicleContext === 'object') {
    body.chronicleContext = opts.chronicleContext;
  }
  if (type === 'progression') {
    body.changeType     = opts.changeType || '';
    body.changeLabel    = opts.changeLabel || '';
    body.priorNarrative = withoutAges(opts.priorNarrative || null);
    body.priorDailyLife = opts.priorDailyLife || null;
  }

  const url = `${SUPABASE_URL}/functions/v1/generate-narrative`;

  // F18 — abort + idle-watchdog wiring. We own an internal AbortController so
  // the stream can be torn down on (a) an external cancel signal (settlement
  // switch / explicit cancel from the slice) and (b) an idle stream that stops
  // delivering NDJSON lines. Without this a stalled edge-function stream leaves
  // `await reader.read()` pending forever — which strands aiLoading and wedges
  // every subsequent AI action. Either trigger aborts the fetch, `read()`
  // rejects, and the loop unwinds instead of hanging.
  const controller = new AbortController();
  const externalSignal = opts.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  // Two independent deadlines (ported master fix): IDLE resets on every chunk
  // and catches a half-open stall; OVERALL is a hard ceiling on the whole run —
  // without it a stream that sends bytes steadily but never finishes hangs the
  // AI action forever (the idle timer keeps resetting).
  const IDLE_TIMEOUT_MS = Number.isFinite(opts.idleTimeoutMs) ? opts.idleTimeoutMs : 45000;
  const OVERALL_TIMEOUT_MS = Number.isFinite(opts.overallTimeoutMs) ? opts.overallTimeoutMs : 180000;
  let idleTimedOut = false;
  let watchdog = null;
  const overallTimer = setTimeout(() => { idleTimedOut = true; controller.abort(); }, OVERALL_TIMEOUT_MS);
  const armWatchdog = () => {
    if (watchdog) clearTimeout(watchdog);
    watchdog = setTimeout(() => { idleTimedOut = true; controller.abort(); }, IDLE_TIMEOUT_MS);
  };
  const disarmWatchdog = () => {
    if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    clearTimeout(overallTimer);
  };

  // A meaningful, user-facing error for the two abort flavors. Both carry
  // name === 'AbortError' so the slice's errorKindFromError classifies them as
  // 'aborted' (previously dead code — no path produced an abort here).
  const makeAbortError = () => {
    const e = new Error(idleTimedOut
      ? NARRATION_STOPPED
      : 'AI generation was cancelled.');
    e.name = 'AbortError';
    return e;
  };

  // Streaming path: read NDJSON lines, dispatch to onField, collect final result.
  let buffer = '';
  let result = {};
  let creditsRemaining = null;
  let finalType = type;
  /** @type {(Error & { refunded?: boolean, result?: unknown }) | null} */
  let fatalError = null;
  let partialFailure = false;
  let failedFields = [];
  let succeededFields = [];
  let sawDone = false;
  let refunded = false;
  let mostMissing = false;
  let creditsBack = 0;
  /** @type {any} */
  let enhancement = null;
  let kept = true;
  // The parts as they arrived, in order: laid over a copy of the settlement if the run stops without its last line.
  /** @type {Array<[string, unknown]>} */
  const received = [];

  // Support nested field paths like "powerStructure.factions". Refuse any
  // prototype-chain segment (ported master fix): a crafted streamed field name
  // like "__proto__.polluted" must never pollute Object.prototype.
  const setPath = (target, path, value) => {
    const keys = path.split('.');
    if (keys.some(k => k === '__proto__' || k === 'constructor' || k === 'prototype')) return;
    let ref = target;
    for (let i = 0; i < keys.length - 1; i++) {
      if (typeof ref[keys[i]] !== 'object' || ref[keys[i]] === null) ref[keys[i]] = {};
      ref = ref[keys[i]];
    }
    ref[keys[keys.length - 1]] = value;
  };

  // Whatever stops a progression, the text that had arrived goes with the error. An enhancement is made whole or not at all.
  const withText = (err) => {
    if (type !== 'narrative' && err && !err.result && received.length > 0) {
      const copy = JSON.parse(JSON.stringify(settlement ?? {}));
      for (const [path, value] of received) setPath(copy, path, value);
      err.result = copy;
    }
    return err;
  };

  const handleMessage = (msg) => {
    // The run's copy, kept for its two PDFs or not: beside the last line, or on a line of its own before it
    if (msg.enhancement && typeof msg.enhancement === 'object') enhancement = msg.enhancement;
    if (msg.kept === false) kept = false;
    // Status / phase events (progress hints for the UI)
    if (msg.status) {
      try { opts.onStatus?.(msg); } catch (_) { /* UI error should not break stream */ }
      return;
    }

    // F1-CLIENT — refund-failure notice. When a paid generation fails the
    // server auto-refunds the credit; if THAT refund also fails it emits
    // `{ refund: 'failed', spend_id, reason, supportNote }`. Previously this
    // line matched no branch and was silently dropped, so a user who was out
    // a credit never saw the support reference. Surface it; non-fatal to the
    // stream (a terminal `error` line, if present, still throws below).
    if (msg.refund === 'soon') return; // given back by itself within minutes: the line after it says what happened
    if (msg.refund) {
      try {
        opts.onRefundFailure?.({
          status:      typeof msg.refund === 'string' ? msg.refund : 'failed',
          spendId:     msg.spend_id ?? null,
          reason:      msg.reason ?? null,
          supportNote: msg.supportNote ?? null,
        });
      } catch (_) { /* UI error should not break stream */ }
      return;
    }

    // Terminal error (function-level, e.g. thesis failed or all passes failed)
    if (msg.error && !msg.field) {
      fatalError = Object.assign(new Error(forReader(msg.error), { cause: new Error(String(msg.error)) }), {
        refunded: msg.refunded === true, told: true, ...priceNow(msg),
        // A run that broke off carries its text as it stands.
        ...(msg.result && typeof msg.result === 'object' ? { result: scrubClerkRegister(msg.result) } : null),
      });
      return;
    }

    // Per-field error — NOT fatal. Server keeps raw data for failed passes;
    // notify the UI but keep reading so the stream drains and we get `done`.
    if (msg.field && msg.error) {
      try { opts.onField?.(msg.field, null, msg.error); } catch (_) { /* UI error */ }
      return;
    }

    // Per-field success — progressive UI update (supports dotted paths). The
    // value passes the clerk's register scrub before store or UI meet it.
    if (msg.field) {
      const clean = scrubClerkRegister(msg.value);
      setPath(result, msg.field, clean);
      // A pass that writes several places sends its mark alone, not text ({ ok: true }).
      if (clean !== undefined && !(clean && typeof clean === 'object' && /** @type {any} */ (clean).ok === true)) received.push([msg.field, clean]);
      try { opts.onField?.(msg.field, clean); } catch (_) { /* UI error should not break stream */ }
      return;
    }

    // Final success line — the server's `result` is authoritative
    if (msg.done) {
      sawDone = true;
      // A `done` with a missing or non-object `result` is a malformed completion
      // (ported master fix): treating it as success would silently persist an
      // empty {} over what should have been a real narrative (and charge a
      // credit for nothing). Flag it fatal so the caller retries.
      if (msg.result && typeof msg.result === 'object') {
        result = /** @type {Record<string, unknown>} */ (scrubClerkRegister(msg.result));
      } else {
        fatalError = new Error(NARRATION_NOT_WHOLE, { cause: new Error('done without a result: truncated') });
      }
      if (typeof msg.creditsRemaining === 'number') creditsRemaining = msg.creditsRemaining;
      refunded = msg.refunded === true;
      mostMissing = msg.mostMissing === true;
      creditsBack = Number.isInteger(msg.creditsBack) && msg.creditsBack > 0 ? msg.creditsBack : 0;
      if (msg.type) finalType = msg.type;
      if (typeof msg.partialFailure === 'boolean') partialFailure = msg.partialFailure;
      if (Array.isArray(msg.failedFields)) failedFields = msg.failedFields;
      if (Array.isArray(msg.succeededFields)) succeededFields = msg.succeededFields;
    }
  };

  // Arm the watchdog BEFORE fetch so a server that never sends response
  // headers (dead connection) is still aborted; every received chunk resets
  // it so a healthy-but-slow stream (long first-token, periodic status pings)
  // is never killed prematurely.
  armWatchdog();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    // Non-streaming error path: the function threw before streaming started.
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      let msg = `HTTP ${res.status}`;
      let risen = null;
      try {
        const errBody = JSON.parse(txt);
        if (errBody?.error) msg = errBody.error;
        risen = priceNow(errBody);
      } catch { /* not JSON; keep HTTP code */ }
      throw Object.assign(new Error(forReader(msg), { cause: new Error(msg) }), risen);
    }

    // A 2xx with no body (e.g. a proxy stripped it) would otherwise throw an
    // unmapped TypeError off `res.body.getReader()` and leak the watchdog
    // timers (ported master fix): clear them and surface the same retryable
    // error a truncated stream gets.
    if (!res.body) {
      disarmWatchdog();
      throw new Error(NARRATION_NOT_WHOLE, { cause: new Error('no stream: truncated') });
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      armWatchdog(); // bytes arrived — reset the idle timer
      buffer += decoder.decode(value, { stream: true });

      let newlineIdx;
      while ((newlineIdx = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newlineIdx).trim();
        buffer = buffer.slice(newlineIdx + 1);
        if (!line) continue;
        let msg;
        try { msg = JSON.parse(line); } catch { continue; }
        handleMessage(msg);
      }

      // Stop as soon as the terminal marker arrives instead of blocking on
      // another read. Some servers hold the connection open briefly after the
      // final line; without this the idle watchdog would eventually fire and
      // turn an already-complete generation into a false abort.
      if (sawDone) break;
    }

    // Flush any final line that wasn't newline-terminated — the `done` marker
    // is often the last line and may arrive without a trailing newline.
    const tail = buffer.trim();
    if (tail) {
      try { handleMessage(JSON.parse(tail)); } catch { /* unparseable tail = truncation */ }
    }
  } catch (err) {
    // A fetch/read abort (idle watchdog OR external cancel) surfaces here as a
    // DOMException/AbortError. Translate it into a classified, user-facing
    // error; re-throw anything else (network failure, HTTP error) untouched.
    throw withText(controller.signal.aborted ? makeAbortError() : err);
  } finally {
    disarmWatchdog();
    if (!pressedAgain) keysUnderWay.delete(press);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }

  if (fatalError) throw withText(fatalError);
  // A stream that never delivered a terminal `done` was truncated mid-flight.
  // Surface it so the caller retries instead of persisting a partial (but
  // credit-charged) generation as if it were complete.
  if (!sawDone) {
    throw withText(new Error(NARRATION_NOT_WHOLE, { cause: new Error('no completion marker: truncated') }));
  }
  return { result, creditsRemaining, type: finalType, partialFailure, failedFields, succeededFields, refunded, mostMissing, creditsBack, enhancement, kept };
}

// ── Mock for local dev ──────────────────────────────────────────────────────

async function mockGenerate(type, settlement, onField) {
  const name = settlement?.name || 'this settlement';
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  if (type === 'narrative') {
    // Mock refinement architecture: thesis + a couple of refined sections
    const thesis = `${name} is a settlement that remembers its debts. The old charter is signed but the signatures mean different things to different people, and the people who know the difference are the ones who decide which doors open after dark.`;
    await delay(400);
    try { onField?.('thesis', thesis); } catch (_) {}

    // Fake institutions refinement
    const refinedSettlement = JSON.parse(JSON.stringify(settlement));
    refinedSettlement.thesis = thesis;
    if (Array.isArray(refinedSettlement.institutions)) {
      refinedSettlement.institutions = refinedSettlement.institutions.map((inst, _i) => ({
        ...inst,
        description: (inst?.description || inst?.detail || 'An institution of the settlement.') +
          ' (Mock refinement: the real narrator would thread the thesis through this description.)',
      }));
      await delay(300);
      try { onField?.('institutions', refinedSettlement.institutions); } catch (_) {}
    }
    return { result: refinedSettlement, creditsRemaining: 0, type: 'narrative', partialFailure: false, failedFields: [], succeededFields: ['institutions'] };
  }

  const payload = {
    dawn:    `As the first grey light seeps over the horizon, ${name} stirs to life. A rooster crows from behind the smithy, and the night watch shuffles towards the tavern for a warm meal before sleep.`,
    morning: `The market opens with the clatter of stall frames being assembled. A queue forms at the baker's door. Children chase each other through the lanes while their parents begin the day's labours.`,
    midday:  `The sun reaches its zenith and work pauses. Folk gather in the shade of the old oak in the square, sharing bread and gossip. A travelling merchant arrives with news from distant lands.`,
    evening: `As shadows lengthen, the tavern fills with the day's stories. A bard tunes their lute in the corner. The smell of stew drifts from open windows, and lanterns are lit along the main road.`,
    night:   `${name} settles into a watchful quiet. The night patrol makes their rounds, boots crunching on gravel. Behind closed doors, families share evening prayers or whispered schemes.`,
  };
  for (const [k, v] of Object.entries(payload)) {
    await delay(300);
    try { onField?.(k, v); } catch (_) {}
  }
  return { result: payload, creditsRemaining: 0, type: 'dailyLife' };
}
