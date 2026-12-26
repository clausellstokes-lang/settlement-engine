/**
 * errorReporter.js - provider-agnostic client error reporting.
 *
 * One `reportError(error, context)`: it logs every application error locally and, in a
 * production build, sends a compact JSON report (sendBeacon, falling back to
 * fetch+keepalive) to `VITE_ERROR_REPORT_URL` where one is set, else to this site's own
 * sink, `log-client-error` of the database it was built with. A development server and a
 * copy without a database send nothing. The ONE class it drops on both paths is a benign
 * browser NOTICE that is not an application error at all - dropped from the error
 * log and the beacon, but announced once per page load at DEBUG level so the
 * suppression is never invisible - see BENIGN_BROWSER_NOTICES below for the whole
 * list and the reasoning. The reporter never throws.
 *
 * WHAT A REPORT HOLDS is what the Privacy page says of a crash report: the error, the
 * page's address, the browser and the system, the settlement's seed and, while usage events
 * are on, the visit's ID. Beside them stands the site's own version (`release`).
 *
 * NOTHING OF A USER'S. An error's text can quote a name, a sentence or a stored value ("Cannot
 * create property 'x' on string '...'", JSON's, our own), and the engines quote in many ways, so
 * the text is not searched for values: only the words of WORDS leave, all others are cut to "…".
 * The error's class and its code stand before it, and of the stack only true frames are sent.
 *
 * WHICH SETTLEMENT. A caller who knows it hands the seed in (`context.seed`, null included: then
 * nobody else is asked). For the rest the store registers a reader at boot (setCrashForensics).
 * A seed is sent only when it is a minted one or a sample's, as the sink stores them; a seed
 * somebody typed is a word of theirs. @enforced-by tests/lib/errorReporter.test.js
 */

import { getConsent } from './consent.js';
import { browserFamily, pagePattern } from './batchFacts.js';

const ENDPOINT = import.meta.env?.VITE_ERROR_REPORT_URL || (import.meta.env?.PROD && import.meta.env.VITE_SUPABASE_URL
  ? `${String(import.meta.env.VITE_SUPABASE_URL).replace(/\/$/, '')}/functions/v1/log-client-error` : '');

function safe(fn) {
  try {
    return fn();
  } catch {
    return undefined;
  }
}

/**
 * The visit's ID as sessionId.js keeps it, read and never made here (that module stays
 * out of the first load). Nothing while usage events are switched off.
 * @returns {string|undefined}
 */
function visitId() {
  return safe(() => (getConsent().essential ? sessionStorage.getItem('sf_session_id') || undefined : undefined));
}

// The store registers its reader at boot, so this module stays free of the store and of React.
/** @type {(() => unknown) | null} */
let _forensicsProvider = null;

/**
 * Register the reader of the settlement that stands open (called once at store init).
 * Of whatever it returns only `seed` is read.
 * @param {(() => unknown) | null | undefined} provider
 */
export function setCrashForensics(provider) {
  _forensicsProvider = typeof provider === 'function' ? provider : null;
}

// The two kinds of seed that leave, as the sink stores them (supabase/functions/log-client-error/plainSeed.ts; tests/functions/plainSeed.test.js holds the two
// to each other): a sample's own, by its list, less what a copy of it adds; and a minted one, by what it is made of (kernel/prng.js, generateSeed): the
// moment of its minting, which lies between the site's first day and now, then a count within that moment, then chance (the oldest have no count). A digit
// stands in each: a word has none.
const SAMPLES = ['cnocby-033a', 'lf-033', 'mossgate-004', 'blackcrag-045', 'my3pwy7y00j85hbo9xucxmqzs9apqytw6f0xd'];
const MINTED = /^(?=.*\d)[0-9a-z]{8}(?:[0-9a-z]{6}|00[0-9a-z](?:[0-9a-z]{6}|[0-9a-z]{13}|[0-9a-z]{26}))$/;
/** @param {unknown} v @returns {string|undefined} */
export function plainSeed(v) {
  if (typeof v !== 'string' || !/^[0-9a-z-]+$/.test(v)) return undefined;
  const minted = MINTED.test(v) && parseInt(v.slice(0, 8), 36);
  // 2026-03-27, and a day for a clock that runs ahead
  return minted && minted > 17745696e5 && minted < Date.now() + 864e5 ? v : SAMPLES.find((s) => v === s || v.startsWith(`${s}-`));
}
/** @param {any} context @returns {string|undefined} */
function seedOf(context) {
  const seed = 'seed' in context ? context.seed : safe(() => /** @type {any} */ (_forensicsProvider?.())?.seed);
  return plainSeed(seed);
}

// The words an engine or a library says of itself. No other word of an error's text is sent.
const WORDS = new Set(('a an and any are argument arguments array at be because before call can cannot circular class cloned constant '
  + 'constructor converting convert could create css data defined denied dynamically element end error exceeded expected failed fetch find function got '
  + 'import imported in initialization input invalid is iterable it json length limit load loading locale maximum minified missing module network '
  + 'no node non not null number object of on operator out position preload promise properties property proxy quota react read reading regular request '
  + 'range removed rendered script server set size stack storage string structure terminated timed timeout to token type undefined unexpected '
  + 'unable valid value was with worker').split(' '));

/** @param {string} text an error's text @returns {string} its known words; everything else is "…" */
function knownWords(text) {
  return (text.slice(0, 600).match(/\S+/g) || [])
    .map((w) => (WORDS.has(w.toLowerCase().replace(/^\(|[.,;:)]+$/g, '')) || /^#\d{1,3};?$/.test(w) ? w : '…'))
    .join(' ').replace(/…(?: …)+/g, '…').slice(0, 300);
}

/** The error as it is sent: its class, its code, the known words of its text. @param {any} e @param {string} text */
function toldError(e, text) {
  const name = safe(() => e.name);
  const code = safe(() => e.code || e.cause?.code);
  return [/^\w{0,40}(?:Error|Exception)$/.test(name) && name, /^[\w.-]{2,40}$/.test(code) && code, knownWords(text)].filter(Boolean).join(': ');
}

/** The true frames of a stack: a text that runs over lines of its own is none. @param {unknown} stack @param {string} text */
function frames(stack, text) {
  const s = String(stack || '');
  const at = text ? s.indexOf(text) : -1;
  return (at < 0 ? s : s.slice(at + text.length)).split('\n').filter((l) => /^\s*at \S.*:\d+:\d+\)?$|^\S*@\S*:\d+:\d+$/.test(l))
    .map(bare).join('\n').slice(0, 4000);
}
/** An address in a frame without what follows its path. @param {string} l */
const bare = (l) => l.replace(/[?#][^\s:)]*/g, '');

// ── Benign browser notices — NOT application errors ──────────────────────────
// "ResizeObserver loop completed with undelivered notifications." (and its older
// spelling, "ResizeObserver loop limit exceeded") is a NOTICE the engine posts to
// window.onerror when an observer callback changes layout and the remaining
// notifications are deferred to the next frame. Nothing is dropped — the observer
// runs again on that frame — and the notice arrives with no Error object and no
// stack, so it is unactionable by construction. It is also emitted by ordinary
// correct code: the Realm alone runs measure-then-write observers in MapOverlay,
// useChromeInsets and useChromeWidth, and a desktop Realm mount reported it twice.
// Reporting it as an error buried real crashes in the console AND spent the
// per-session beacon budget below on a non-event. Dropped at this ONE chokepoint,
// before the ERROR log and before the network send. Every other error is untouched.
//
// It is dropped, not erased. A suppression with no trace of its own is how a
// genuine runaway observer loop — one that really does thrash layout — becomes
// invisible to the developer who has to find it. So the FIRST match per page load
// leaves one console.debug naming the class that was dropped; every later match is
// silent, because a real loop fires this notice on every frame and a per-match
// breadcrumb would be the flood the filter exists to stop. Debug is deliberately
// below the console's default level: present when someone goes looking, absent
// from the honest-console bar this filter was written to clear. It never reaches
// the beacon path — a notice is not worth a report at any volume.
const BENIGN_BROWSER_NOTICES = new Set([
  'resizeobserver loop completed with undelivered notifications',
  'resizeobserver loop limit exceeded',
]);

// The breadcrumb above, rate-limited to once per page load for the whole class
// (module scope — a reload starts a fresh session, which is exactly the scope a
// "was anything suppressed here?" question is asked in).
let benignNoticeAnnounced = false;

/**
 * True only for a known benign browser notice. Browsers vary the ENVELOPE (an
 * "Uncaught " prefix, a trailing full stop, casing), so the envelope is normalized
 * away and the notice itself is matched EXACTLY — a real application error that
 * merely mentions ResizeObserver still reports.
 * @param {string} message
 */
function isBenignBrowserNotice(message) {
  const normalized = String(message || '')
    .replace(/^\s*uncaught(\s+error)?\s*:?\s*/i, '')
    .replace(/[.\s]+$/, '')
    .trim()
    .toLowerCase();
  return BENIGN_BROWSER_NOTICES.has(normalized);
}

// Dedup + per-session cap on the NETWORK send only (never the local console): a
// render-loop crash must not fire hundreds of identical beacons. In memory alone:
// the signature (kind|seed|whole text|first frame) never leaves. The seed is part of it, so
// a second broken settlement of one visit is told too.
const MAX_REPORTS = 25;
const seen = new Set();
let sentCount = 0;
/** The errors already told: one that is thrown on to a second catcher is no second failure. */
const told = new WeakSet();

/**
 * Report a client error. Always logs; POSTs only when an endpoint is set.
 * @param {unknown} error
 * @param {{ kind?: string, componentStack?: string, seed?: unknown, codes?: string[] }} [context] `seed`: the settlement this is about;
 *   null says that it is about none that may be named. `codes`: words of the caller's own closed lists, sent beside the error
 */
export function reportError(error, context = {}) {
  const e = /** @type {any} */ (error);
  const message = safe(() => String(e?.message ?? e)) || 'unknown error';
  // A benign browser notice is not an application error (see
  // BENIGN_BROWSER_NOTICES): drop it before the error log AND before the send,
  // leaving ONE debug breadcrumb per page load so the suppression itself is
  // discoverable when a runaway observer loop has to be hunted down.
  if (isBenignBrowserNotice(message)) {
    if (!benignNoticeAnnounced) {
      benignNoticeAnnounced = true;
      console.debug(
        '[errorReporter] suppressed benign browser notice (ResizeObserver loop); not an application error, reported once per page load:',
        message,
      );
    }
    return;
  }
  const kind = context.kind || 'error';
  const page = pagePattern();
  const seed = seedOf(context);
  const payload = {
    kind,
    message: [toldError(e, message), ...(context.codes || []).filter((c) => /^[\w.-]{1,60}$/.test(c))].join(' | ').slice(0, 1000),
    stack: safe(() => frames(e?.stack, message)) || '',
    componentStack: safe(() => bare(String(context.componentStack || '')).slice(0, 4000)) || '',
    // Origin + pathname ONLY — never the query string or fragment. Those can carry
    // single-use secrets (e.g. the founder-transfer one-click abort token in
    // ?transfer_abort=<token>) that must not be persisted into the client_error_events
    // sink. A maker's page is told by its pattern: its address is somebody's name.
    url: safe(() => location.origin + (page === '/gallery/by/:id' ? page : location.pathname)) || '',
    ua: safe(() => navigator.userAgent) || '',
    release: safe(() => import.meta.env.VITE_RELEASE) || '',
    sessionId: visitId(),
    page,
    browser: browserFamily(),
    forensics: { seed },
  };

  // Always surface locally (no-console is intentionally off in this repo).
  console.error('[error]', kind, message);

  if (!ENDPOINT) return;

  if (e && typeof e === 'object') {
    if (told.has(e)) return;
    told.add(e);
  }
  // Dedup + cap (see MAX_REPORTS above).
  const sig = [kind, seed, message, payload.stack.split('\n')[0]].join('|');
  if (seen.has(sig) || sentCount >= MAX_REPORTS) return;
  seen.add(sig);
  sentCount += 1;

  const body = safe(() => JSON.stringify(payload));
  if (!body) return;

  // Fire-and-forget. sendBeacon survives page unload; fall back to fetch.
  const beaconed = safe(
    () =>
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function' &&
      navigator.sendBeacon(ENDPOINT, body),
  );
  if (beaconed) return;

  safe(() =>
    fetch(ENDPOINT, {
      method: 'POST',
      body,
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      // Silent for the USER (an error reporter must never surface errors), but
      // observable for the DEVELOPER — a reporter that silently fails to report
      // is the worst silent failure, so leave a DEV breadcrumb.
    }).catch((e) => { if (import.meta?.env?.DEV) console.warn('[errorReporter] send failed', e?.message); }),
  );
}

let installed = false;

/**
 * Wire window-level error + unhandledrejection to reportError. Idempotent;
 * safe to call once at bootstrap. No-op outside a browser.
 */
export function installGlobalErrorHandlers() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('error', (e) => {
    reportError(e?.error || e?.message, { kind: 'window.error' });
  });
  window.addEventListener('unhandledrejection', (e) => {
    reportError(e?.reason, { kind: 'unhandledrejection' });
  });
}
