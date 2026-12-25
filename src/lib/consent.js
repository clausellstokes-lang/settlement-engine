/**
 * consent.js — four-purpose telemetry consent (client side of the model).
 *
 * The purposes, and what each is while nobody has chosen:
 *   essential — "Product analytics". ON, with an account or without, unless DNT or an opt-out.
 *   research  — "Forge research": full structural fingerprints and research-class events, under a
 *               pseudonym, never names/prose/secrets. ON with an account, OFF without one.
 *   market    — "Market research": the account's usage in the aggregate, k-anonymous totals that may
 *               be shared or licensed. ON with an account, OFF without one.
 *   ai_prose  — reserved; gates nothing, stands on no page, OFF.
 *
 * ── Consent model v4 (the owner's word of 2026-12-25) ────────────────────────
 * All three switches of the Account page are on until they are turned off. This takes the place of
 * v3 (the person-adjacent split, §359.6), under which research and market started off.
 *
 * WITHOUT AN ACCOUNT THERE IS NO RESEARCH: the switches stand on the Account page, so a signed-out
 * visitor has none to turn off. getConsent() answers false for research and market while no account
 * is signed in, whatever a record left in this browser by an earlier sign-in says, and the record
 * itself is left as it is. Who is signed in is told by a reader the host registers
 * (setConsentAccount, main.jsx); with no reader registered the answer is "nobody".
 *
 * NOR BEFORE THE ACCOUNT'S ROW HAS BEEN READ in this visit: getConsent() answers false for both until
 * consentSync has read it, and where it cannot be read they stay off for the visit. The Account page
 * shows the switches themselves (consentShown).
 *
 * AN ACCOUNT OPENED BEFORE MIGRATION 267 was told "off until you turn it on" and keeps that: its row
 * says so, and consentSync reads it at every sign-in and every return. Nobody chose that "off", so it
 * is not written into the record as a choice: it is held beside it (HELD_KEY), for that one account,
 * and the next account in the same browser starts from the defaults.
 *
 * The anonymous simulation aggregates need no flag at all: `world_sim_metrics` is PII-free BY
 * SCHEMA and is emitted by the operator-side soak pipeline, not by clients
 * (tests/lint/engineTelemetryWall.walker.test.js).
 *
 * ── A recorded choice is honoured word for word ──────────────────────────────
 * CONSENT_KEY is DELIBERATELY NOT bumped, in this revision or any before it. Bumping the storage key
 * would discard every stored record and silently re-decide for people who had chosen. The defaults
 * change under the SAME key, and the `updatedAt` provenance keeps a choice apart from a default:
 *   - a stored record with updatedAt > 0  ⇒ a choice was recorded ⇒ the stored flags stand VERBATIM,
 *     on or off. A flag the record does not name was never granted, and counts as off.
 *   - absence, or updatedAt === 0         ⇒ nothing was chosen ⇒ the defaults above.
 *
 * ⚠ That distinction is only real if nothing writes a record without cause. `setConsent` has two
 * kinds of caller, and neither writes a default:
 *   1. PrivacySettings.update(): a person moved a switch.
 *   2. consentSync, which only ever NARROWS (a recorded off of the account over this browser's on).
 *
 * `CONSENT_MODEL_VERSION` is stamped on every research capture so a payload's consent basis is
 * auditable, and it is the same stamp consentSync mirrors into `profiles.telemetry_consent.v`, the
 * server-side twin of `updatedAt`.
 *
 * Dependency-free by design (analytics.js imports this; this must not import
 * analytics, or we'd create a cycle). Consent changes are SERVICE compliance
 * records written by consentSync, never analytics events.
 *
 * The server clamps research and market once more to the signed-in account's own row
 * (supabase/functions/ingest-events); this client copy decides what is even built/enqueued.
 */

export const CONSENT_KEY = 'sf_consent_v1';
/** What an account's row has off without anybody having chosen it: { account, off: [tier] }. Never a choice. */
export const HELD_KEY = 'sf_consent_held_v1';
/** Consent-model revision. v4 = all three switches on until turned off, with an account.
 *  Stamped on research captures and mirrored to profiles.telemetry_consent.v. */
export const CONSENT_MODEL_VERSION = 4;

/**
 * The market-insights plane (design §5, plane 3) starts ON for an account: the owner's word of
 * 2026-12-25, which takes the place of the trust-first OFF it shipped with. One constant, so the
 * default stays a one-line change (with migration 267, its server half).
 */
export const MARKET_INSIGHTS_DEFAULT = true;

export const CONSENT_TIERS = Object.freeze(['essential', 'research', 'ai_prose', 'market']);

let _account = /** @type {null | (() => unknown)} */ (null);
/** Register the reader of the signed-in account's id (main.jsx, over the store). */
export function setConsentAccount(fn) { _account = typeof fn === 'function' ? fn : null; }
/** @returns {string|null} the account signed in now */
export function signedInAccount() {
  try { const id = _account?.(); return id ? String(id) : null; } catch { return null; }
}

const _watchers = new Set();
/** Hear of every change of what is on, the account's own at a sign-in too. Answers the way to stop. */
export function onConsentChange(fn) {
  _watchers.add(fn);
  return () => { _watchers.delete(fn); };
}

/** The accounts whose row has been read in this visit. Until then nothing of research or market is built or sent:
 *  the row may hold an "off" this browser has not heard of. */
const _heard = new Set();
/** The account's row has been read, and what it has off stands here. */
export function accountHeard(account) { if (account) _heard.add(String(account)); }

/** DNT check — honored as a hard opt-out of ALL telemetry, including essential. */
export function dntEnabled() {
  if (typeof navigator === 'undefined') return false;
  // doNotTrack lives in several non-standard shapes across browsers; cast to any
  // so the type checker (browser-lib-only) doesn't reject the legacy props.
  const nav = /** @type {any} */ (navigator);
  const win = typeof window !== 'undefined' ? /** @type {any} */ (window) : undefined;
  return nav.doNotTrack === '1' || win?.doNotTrack === '1' || nav.msDoNotTrack === '1';
}

function defaults() {
  // Nobody has chosen (updatedAt 0). Research and market need an account, whose page has their switches.
  const account = signedInAccount() !== null;
  return { essential: true, research: account, ai_prose: false, market: account && MARKET_INSIGHTS_DEFAULT, updatedAt: 0 };
}

/** What the browser refused to store (a full or blocked storage): it stands for this visit, so that an "off" holds. */
const _unstored = new Map();
function readRaw(key) {
  if (_unstored.has(key)) return _unstored.get(key);
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function writeRaw(key, value) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
    _unstored.delete(key);
  } catch { _unstored.set(key, value); }
}

/** The recorded choice word for word, or the defaults where nothing was chosen. */
function chosen() {
  const stored = readRaw(CONSENT_KEY);
  // Only a record somebody caused (updatedAt > 0) stands over the defaults; one with updatedAt 0
  // (there is no writer that produces one today) counts as untouched.
  const touched = stored && typeof stored === 'object' && (Number(stored.updatedAt) || 0) > 0;
  if (!touched) return defaults();
  return {
    essential: stored.essential !== false,
    research: stored.research === true,
    ai_prose: stored.ai_prose === true,
    market: stored.market === true,
    updatedAt: Number(stored.updatedAt) || 0,
  };
}

/** Keep what an account's row has off by nobody's choice, for that account alone; an empty list lets go of it. */
export function holdOff(account, off) {
  writeRaw(HELD_KEY, account && off.length ? { account: String(account), off } : null);
  for (const fn of _watchers) { try { fn(); } catch { /* a watcher never stops a choice */ } }
}

/**
 * The record as it stands for the signed-in account, before DNT and the need of an account: the choice
 * or the defaults, less what is held off for that account (`withHeld` false leaves that out).
 */
export function consentRecord(withHeld = true) {
  const now = chosen();
  if (withHeld) for (const tier of heldOff()) if (tier in now) now[tier] = false;
  return now;
}

/** The switches held off for the signed-in account by its row, by nobody's choice. @returns {string[]} */
export function heldOff() {
  const account = signedInAccount();
  const held = account ? readRaw(HELD_KEY) : null;
  return held?.account === account && Array.isArray(held.off) ? held.off : [];
}

/**
 * The switches as the Account page shows them. DNT is a hard off for all three and cannot be overridden by a
 * stored grant; without an account research and market are off, whatever the record says.
 * @returns {{essential:boolean, research:boolean, ai_prose:boolean, market:boolean, updatedAt:number}}
 */
export function consentShown() {
  const now = consentRecord();
  if (dntEnabled()) { now.essential = false; now.research = false; now.market = false; }
  if (signedInAccount() === null) { now.research = false; now.market = false; }
  return now;
}

/**
 * Consent in force now: what the page shows, and research and market only once the account's row has been
 * read in this visit (accountHeard). Whatever builds or sends asks this one.
 */
export function getConsent() {
  const now = consentShown();
  if (!_heard.has(String(signedInAccount()))) { now.research = false; now.market = false; }
  return now;
}

/**
 * Update consent. Merges the patch into the RECORD, not into what is in force: a signed-out moment or
 * a DNT signal must not be written down as somebody's "off". Stamps updatedAt, persists, and returns
 * the record. The signed-in caller persists the change through consentSync so the
 * server can keep its durable SERVICE-class compliance history.
 * `stampMs` lets callers pass a deterministic timestamp (tests); defaults to one more than the last.
 */
export function setConsent(patch = {}, stampMs) {
  const cur = consentRecord();
  const next = {
    essential: 'essential' in patch ? patch.essential !== false : cur.essential,
    research: 'research' in patch ? patch.research === true : cur.research,
    ai_prose: 'ai_prose' in patch ? patch.ai_prose === true : cur.ai_prose,
    market: 'market' in patch ? patch.market === true : cur.market,
    updatedAt: typeof stampMs === 'number' ? stampMs : (cur.updatedAt + 1),
  };
  writeRaw(CONSENT_KEY, next);
  holdOff(null, []); // the choice names every switch, what was held off among them
  return next;
}

/** Whether an event/data of the given class may be captured under current consent. */
export function isClassAllowed(eventClass, consent = getConsent()) {
  if (eventClass === 'research') return consent.research === true;
  if (eventClass === 'ai_prose') return consent.ai_prose === true;
  return consent.essential === true; // 'essential' (default)
}
