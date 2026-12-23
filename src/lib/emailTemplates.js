/**
 * emailTemplates.js — Tier 8.5 lifecycle email templates.
 *
 * Defines the six lifecycle email types as plain JS templates with
 * subject + plain-text body + minimal HTML body. The edge function
 * (supabase/functions/send-email) renders them through `renderTemplate`
 * below by name + payload.
 *
 * Voice: matches the simulation-first identity established in Tier
 * 7.12-7.13. Emails never say "AI-generated"; settlement work is
 * "simulated", narrative work is "refined". Tone is parchment-formal,
 * never enthusiastic-app-default.
 *
 * Templates here are also imported by the unit tests so renders are
 * verified without round-tripping through Supabase.
 *
 * Public surfaces of this module:
 *   - TEMPLATES — frozen map of key → { subject, text, html }
 *   - renderTemplate(key, payload) → { subject, text, html }
 *   - listTemplateKeys() — for the edge function's enum check
 *
 * Templates use `{var}` placeholders. The renderer substitutes from
 * the payload. Missing vars render as the literal `{var}` so a bug
 * is loud, not silent (same convention as copy/index.js).
 */

import { FOUNDER_SEAT_CAP } from './founderSeats.js';

// ── Substitution helper ────────────────────────────────────────────────────
function interpolate(str, vars) {
  if (!vars || typeof str !== 'string') return str;
  return str.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  );
}

/** A stored date (YYYY-MM-DD) as a mail prints it: 4 January 2027. Any other value stands. */
function writtenDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

// ── Template inventory ─────────────────────────────────────────────────────
export const TEMPLATES = Object.freeze({
  welcome: {
    subject: 'Your SettlementForge account is ready',
    text: [
      'Hello {displayName},',
      '',
      '  • A free account keeps three saved settlements. Cartographer keeps any number.',
      '',
      "  • The Surveyor’s tasks cost credits. Cartographer includes credits",
      '    each month, and packs add more.',
      '',
      'SettlementForge',
      'https://settlementforge.com',
    ].join('\n'),
    html: null,  // text-only for v1; HTML can be added per template later
  },

  save_confirmation: {
    subject: 'Saved: {settlementName}',
    text: [
      'Hello {displayName},',
      '',
      '{settlementName} ({tier}) is in your Library:',
      '',
      '  https://settlementforge.com/settlements',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  export_confirmation: {
    subject: 'Dossier exported: {settlementName}',
    text: [
      'Hello {displayName},',
      '',
      '{settlementName} ({tier}) is exported as a dossier.',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  credit_low: {
    subject: 'Your credits are low',
    text: [
      'Hello {displayName},',
      '',
      'You have {balance} credits left.',
      'Narrating a settlement costs {narrativeCost} credits; its daily life',
      'costs {dailyLifeCost}.',
      '',
      'Buy credits:',
      '  https://settlementforge.com/pricing',
      '',
      'Forging a settlement never costs credits.',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  founder_thank_you: {
    subject: 'Your Founder chair',
    text: [
      'Hello {displayName},',
      '',
      `You hold one of the ${FOUNDER_SEAT_CAP} Founder chairs.`,
      '',
      'The chair is permanent: everything in Cartographer, any number of saved',
      'settlements, and every expansion pack, now and later.',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  cap_warning: {
    subject: 'Daily limit reached',
    text: [
      'Hello there,',
      '',
      "You have reached today's limit without an account.",
      'The limit resets at midnight, your local time.',
      '',
      'A free account has no daily limit.',
      '',
      'Sign in: https://settlementforge.com/signin',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  // Retention warning (downgrade-transition audit 2.2): when a lapsed account's
  // settlements beyond its free slots are held in read-only retention and the
  // retention window is closing, warn the owner BEFORE the purge so they can
  // export or resubscribe. Sent only for the nightly sweep's own secret (send-email).
  retention_warning: {
    subject: 'Your frozen settlements and campaigns will be deleted',
    text: [
      'Hello {displayName},',
      '',
      'Your account is back on Wanderer, the free plan. The settlements and',
      'campaigns still frozen in your Library cannot be opened or changed,',
      'and they will be deleted after {retentionUntil}. A settlement whose',
      'PDF you bought is kept.',
      '',
      'To keep the rest:',
      '  • In your Library, reactivate settlements until three are active, or',
      '    export them:',
      '    https://settlementforge.com/settlements',
      '  • Subscribe to Cartographer again to keep everything, campaigns',
      '    included:',
      '    https://settlementforge.com/pricing',
      '',
      'SettlementForge',
    ].join('\n'),
    html: null,
  },

  // ops_error_alert — the item-A error-alert consumer (Wave E). Kept in sync with
  // the edge copy in supabase/functions/send-email/index.ts. Authenticated only
  // (never added to ANON_OK_TEMPLATES). Numbers from report_client_error_alert().
  ops_error_alert: {
    subject: 'SettlementForge: {distinctSignatures} distinct crash signatures in {windowMinutes} min',
    text: [
      'Client error alert.',
      '',
      'In the last {windowMinutes} minutes SettlementForge saw',
      '{distinctSignatures} distinct crash signature(s): over the alert',
      'threshold of {threshold}.',
      '',
      'Open the admin panel → Client Errors for the grouped signatures,',
      'counts, and sample messages.',
      '',
      'SettlementForge ops',
    ].join('\n'),
    html: null,
  },
});

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Render a template by key with the supplied payload. Returns a
 * { subject, text, html } object ready to hand to the email provider.
 *
 * @param {keyof typeof TEMPLATES} key
 * @param {Object} [payload]  - variables for {placeholder} substitution
 * @returns {{ subject: string, text: string, html: string|null }}
 * @throws {Error} when the key is unknown.
 */
export function renderTemplate(key, payload = {}) {
  const tmpl = TEMPLATES[key];
  if (!tmpl) {
    throw new Error(`Unknown email template: ${key}`);
  }
  const vars = payload?.retentionUntil === undefined
    ? payload
    : { ...payload, retentionUntil: writtenDate(payload.retentionUntil) };
  return {
    subject: interpolate(tmpl.subject, vars),
    text:    interpolate(tmpl.text,    vars),
    html:    tmpl.html ? interpolate(tmpl.html, vars) : null,
  };
}

/** Return the list of valid template keys (for edge function validation). */
export function listTemplateKeys() {
  return Object.keys(TEMPLATES);
}

/**
 * Sanity check: a payload satisfies a template if every {placeholder}
 * the template uses is present as a key in the payload. Useful for the
 * edge function to fail fast on bad inputs before calling the provider.
 *
 * @returns {string[]} — array of missing variable names; empty when ok.
 */
export function missingVariables(key, payload = {}) {
  const tmpl = TEMPLATES[key];
  if (!tmpl) return ['(unknown template)'];
  const seen = new Set();
  const seek = (str) => {
    if (typeof str !== 'string') return;
    const re = /\{(\w+)\}/g;
    let m;
    while ((m = re.exec(str)) !== null) seen.add(m[1]);
  };
  seek(tmpl.subject);
  seek(tmpl.text);
  if (tmpl.html) seek(tmpl.html);
  return Array.from(seen).filter(name =>
    !Object.prototype.hasOwnProperty.call(payload, name)
  );
}
