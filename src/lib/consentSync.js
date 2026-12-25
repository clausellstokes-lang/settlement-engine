/**
 * consentSync.js — the SERVER MIRROR of the local telemetry-consent record.
 *
 * Consent has always been decided client-side (consent.js, localStorage `sf_consent_v1`)
 * and clamped server-side to min(client, profiles.telemetry_consent). What was missing is
 * the bridge: nothing ever WROTE the profiles column, so a user who opted out on their
 * laptop was still opted in on their phone, and the column carried nothing but its own
 * default. This module is that bridge, and only that.
 *
 * ── The two directions, and why they are not symmetric ───────────────────────
 * PUSH (a toggle) mirrors the whole record through the consent RPC. It is FIRE AND
 * FORGET: localStorage is already written by the time we get here and stays the offline
 * source of truth, so a failed mirror is reported to the user and changes nothing else.
 * It must never revert a toggle, because the user's stated choice is not contingent on
 * our network. It sends word for word only the switches the person moved. The other two
 * it holds to the account's row first: a browser that has not heard of an "off" on the
 * account shows its default, on, and one toggle must not write that default over the off.
 *
 * PULL (a sign-in, or a return while signed in) may only NARROW: a server "off" stands
 * over a local "on", and a server "on" never re-grants what the local record has off.
 *
 * ── A DEFAULT IS NOT A CHOICE, AND BOTH ARE SHOWN ────────────────────────────
 * A row with a `v` stamp was written by a mirror: its flags are somebody's choice, and an
 * off among them is written into this browser's record. A row without one is the default
 * of the day it was made. Before migration 267 that default had research off and named no
 * market, and those people were told "off until you turn it on"; 267 rewrites none of
 * them, and the server's clamp reads their row as off. So the pull reads it as off too,
 * an absent market among it, and the page shows what is true. Nobody chose it, so it is
 * held beside the record for that account alone (consent.js, holdOff) and let go as soon
 * as the row says otherwise.
 */
import { supabase, isConfigured } from './supabase.js';
import {
  consentShown, setConsent, consentRecord, holdOff, accountHeard, signedInAccount, CONSENT_TIERS, CONSENT_MODEL_VERSION,
} from './consent.js';

/** The jsonb the profiles column carries. Explicit booleans (never undefined), plus the
 *  `v` provenance stamp that separates a mirrored choice from the column default. */
export function consentRow(consent = consentShown()) {
  const row = { v: CONSENT_MODEL_VERSION };
  for (const tier of CONSENT_TIERS) row[tier] = consent[tier] === true;
  return row;
}

/** True when this row was written BY a mirror (so its flags are a user's choice) rather
 *  than minted by the column default (whose flags are nobody's choice). */
function isMirroredRow(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
  const v = Number(row.v);
  return Number.isFinite(v) && v > 0;
}

/** The switches that count only once a person has said yes. */
const AGREED_ONLY = new Set(['research', 'market']);

/** The switches an account's row has off. Research and market count only as a plain true, as the
 *  server's clamp counts them (supabase/functions/ingest-events); a row that is none has nothing off. */
function offIn(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return [];
  return CONSENT_TIERS.filter((tier) => (AGREED_ONLY.has(tier) ? row[tier] !== true : row[tier] === false));
}

/**
 * Narrow what is on here to the account's row. Pure apart from the consent write, and exported so
 * the rule is pinned without a network. Returns the switches it turned off, or null when the row is
 * unusable or nothing was on that the row has off.
 */
export function applyServerOptOut(row, account = null) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const local = consentRecord(false); // what was held off before is told anew by this row
  const patch = {};
  for (const tier of offIn(row)) if (local[tier] === true) patch[tier] = false;
  const off = Object.keys(patch);
  holdOff(account, isMirroredRow(row) ? [] : off);
  if (isMirroredRow(row) && off.length) setConsent(patch); // after the hold is gone, so that it is not written down with it
  accountHeard(account);
  return off.length ? patch : null;
}

/** Resolve auth without conflating a real signed-out state with a failed lookup. */
async function currentUserLookup() {
  if (!isConfigured || !supabase) return { userId: null, failure: 'unconfigured' };
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) return { userId: null, failure: 'auth_lookup_failed' };
    return { userId: data?.user?.id || null, failure: data?.user ? null : 'not_authenticated' };
  } catch {
    return { userId: null, failure: 'auth_lookup_failed' };
  }
}

/** The account's row of consent. */
const readRow = (userId) => supabase.from('profiles').select('telemetry_consent').eq('id', userId).maybeSingle();

/** The signed-in user, or null. Read paths remain best-effort and never throw. */
async function currentUserId() {
  return (await currentUserLookup()).userId;
}

/**
 * Mirror the current (or given) consent through the authenticated service-record RPC.
 * Migration 194 updates profiles.telemetry_consent and records each changed toggle's
 * prior/new value in the same transaction. Consent history is therefore a compliance
 * record, never an analytics event. Resolves to `{ ok }` — it never throws and never
 * rejects, so a caller can leave it unawaited. A signed-out or unconfigured caller is
 * `ok` with a `skipped` reason: there is no row to write and nothing went wrong.
 *
 * `moved` names the switches the person moved, read again at the moment of use. Every other
 * switch the account's row has off goes up as off, and goes off here. A row that cannot be read
 * sends nothing: an unread "off" is never written over.
 * @param {ReturnType<typeof consentShown>} [consent]
 * @param {string|null} [expectedOwnerId]
 * @param {{ has: (tier: string) => boolean }} [moved]
 */
export async function pushTelemetryConsent(consent = consentShown(), expectedOwnerId = null, moved = new Set()) {
  const lookup = await currentUserLookup();
  const userId = lookup.userId;
  if (!userId) {
    return expectedOwnerId == null
      ? { ok: true, skipped: true }
      : { ok: false, skipped: true, reason: lookup.failure || 'auth_lookup_failed' };
  }
  if (expectedOwnerId != null && String(userId) !== String(expectedOwnerId)) {
    return { ok: false, skipped: true, reason: 'auth_session_changed' };
  }
  try {
    const read = await readRow(userId);
    if (read.error) return { ok: false, reason: read.error.message || 'read failed' };
    if (signedInAccount() !== String(userId)) return { ok: false, skipped: true, reason: 'auth_session_changed' };
    const sent = { ...consent };
    for (const tier of offIn(read.data?.telemetry_consent)) if (!moved.has(tier)) sent[tier] = false;
    const local = consentRecord();
    const patch = Object.fromEntries(CONSENT_TIERS
      .filter((tier) => sent[tier] === false && consent[tier] === true && !moved.has(tier) && local[tier] === true)
      .map((tier) => [tier, false]));
    if (Object.keys(patch).length) setConsent(patch);
    const { error } = await supabase.rpc('set_my_telemetry_consent', {
      p_expected_user: expectedOwnerId == null ? userId : String(expectedOwnerId),
      p_consent: consentRow(sent),
      p_source: 'account',
    });
    if (error) return { ok: false, reason: error.message || 'update failed' };
    accountHeard(userId);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e && e.message) || 'network error' };
  }
}

/**
 * The pull of a sign-in and of a return: read the account's row and let what it has off win over
 * this browser. Resolves to `{ applied }` (the switches turned off, or null). Never throws: a failed
 * read leaves everything as it was, and so does a switch moved while the row was on its way, for
 * its own push has read the row since, and a row that lands when another account is signed in.
 */
export async function reconcileTelemetryConsent() {
  const before = consentRecord().updatedAt;
  const userId = await currentUserId();
  if (!userId) return { applied: null };
  try {
    const { data, error } = await readRow(userId);
    if (error || !data || consentRecord().updatedAt !== before) return { applied: null };
    if (signedInAccount() !== String(userId)) return { applied: null }; // somebody else is signed in by now
    return { applied: applyServerOptOut(data.telemetry_consent, userId) };
  } catch {
    return { applied: null };
  }
}
