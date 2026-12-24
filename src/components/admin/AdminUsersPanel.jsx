/**
 * AdminUsersPanel.jsx — Phase A4 admin/developer user search + inspect + actions.
 *
 * Built on the A3 least-privilege foundation: every read is REDACTED by default
 * and every write goes through the audited, role-gated admin-actions edge fn.
 *   • Search users (by email / display-name substring, or an exact user id)
 *     via the audited `list_users` action — the response carries only MASKED
 *     emails (no raw PII). The id match is server-side (T9 S2); the box claims
 *     only what list_users matches.
 *   • Open a user → REDACTED summary from `admin_user_summary` (masked email,
 *     account age, tier, credits, settlement/gallery/campaign/ticket/warning
 *     counts, ban/disable status).
 *   • "Show full email" → prompts for a REASON (in-app TextInputDialog),
 *     then calls `get_user_full` (highest role + reason + one audit row) to
 *     unmask the raw email.
 *   • The action set — each button invokes the matching edge action, which is
 *     role-gated server-side and writes one audit row. Soft-delete-first: ban /
 *     disable / remove / revoke are reversible flags, never hard deletes.
 *
 * Text input uses the in-app TextInputDialog (no native window.prompt — the
 * project forbids native dialogs in components).
 *
 * The panel itself is rendered only for elevated users (the parent gates on
 * isElevated). The real authority is server-side; this gate is UX, not security.
 *
 * `supportDesk` (T9) is the console the support desk gets, mirroring what
 * admin-actions grants `support`: search, the redacted summary, Issue warning,
 * Add note, Review billing and the redacted summary to download. Every highest-role
 * control (full PII, notices, credits, disable, ban, the full debug copy, the
 * by-id moderation tools) is left out, so a support agent is never offered a
 * button the server refuses.
 */
import { useCallback, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Button from '../primitives/Button.jsx';
import Stat from '../primitives/Stat.jsx';
import { TextInputDialog } from '../primitives/Dialog.jsx';
import AdminTwoKeyDialog from './AdminTwoKeyDialog.jsx';
import AdminDirectMessageDialog from './AdminDirectMessageDialog.jsx';
import {
  INK, MUTED, BODY, BORDER, BORDER2, CARD_HDR, RED, sans, serif_, SP, FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { throwIfFailed } from './failedCall.js';

/** The names of the codes an account carries; a plain account's role has none. */
const ROLE_NAMES = Object.freeze({ support: 'Support', admin: 'Admin', developer: 'Developer' });
const TIER_NAMES = Object.freeze({ free: 'Wanderer', premium: 'Cartographer', founder: 'Founder' });

/** Invoke an admin-actions edge action. Returns the data payload or throws. */
async function callAdmin(body) {
  const { data, error } = await supabase.functions.invoke('admin-actions', { body });
  throwIfFailed(error || data?.error);
  return data;
}

/**
 * Deliver a diagnostic bundle as a downloaded JSON file. Guards the DOM/Blob
 * APIs so a non-browser environment (or a stubbed test) doesn't throw. Returns
 * the filename used so callers can surface it. Mirrors downloadAccountExport.
 */
function downloadBundle(bundle, userId, full) {
  const json = JSON.stringify(bundle ?? {}, null, 2);
  const stamp = new Date().toISOString().slice(0, 10);
  const variant = full ? 'full-debug' : 'diagnostic';
  const filename = `${variant}-${(userId || 'user').slice(0, 8)}-${stamp}.json`;
  if (typeof document !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
  }
  return filename;
}

export default function AdminUsersPanel({ supportDesk = false } = {}) {
  const mobile = useIsMobile();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [nobody, setNobody] = useState(false);       // a search that went well and found no one
  const [selected, setSelected] = useState(null);   // redacted summary
  const [billing, setBilling] = useState(null);      // review_billing payload
  const [fullEmail, setFullEmail] = useState(null);  // unmasked email after reveal
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);        // last action result message
  // The single in-app text-prompt. `prompt.onSubmit(value)` runs the action.
  const [prompt, setPrompt] = useState(null);        // { title, body, label, onSubmit } | null
  const [directMessageOpen, setDirectMessageOpen] = useState(false);
  // The TWO-KEY confirm for account-destructive actions (owner-ordered
  // 2026-07-21): premium/tier/entitlement change, ban / disable. `tk` holds the
  // modal config; the admin must retype the account id AND their own password.
  const [tk, setTk] = useState(null);                // { title, body, targetId, valueLabel?, valueHint?, buildBody, successMsg } | null

  const search = useCallback(async () => {
    setSearching(true); setError(null); setNobody(false);
    try {
      const data = await callAdmin({ action: 'list_users', metadata: { search: query.trim() } });
      const found = Array.isArray(data?.users) ? data.users : [];
      setResults(found); setNobody(found.length === 0);
    } catch (e) {
      setError(e?.message || 'The search did not finish. Try again.'); setResults([]);
    } finally {
      setSearching(false);
    }
  }, [query]);

  const openUser = useCallback(async (id) => {
    setBusy(true); setError(null); setStatus(null); setFullEmail(null); setBilling(null);
    try {
      const data = await callAdmin({ action: 'get_user_summary', userId: id });
      setSelected(data?.summary || null);
    } catch (e) {
      setError(e?.message || 'This account did not load. Try again.');
    } finally {
      setBusy(false);
    }
  }, []);

  /**
   * Run an action against the selected user, then refresh the summary. Returns
   * the action's response payload so a caller can deliver it (e.g. render a
   * billing summary or download a bundle), or null on failure.
   */
  const runAction = useCallback(async (body, successMsg) => {
    if (!selected?.id) return null;
    setBusy(true); setError(null); setStatus(null);
    try {
      const result = await callAdmin(body);
      setStatus(successMsg);
      const data = await callAdmin({ action: 'get_user_summary', userId: selected.id });
      setSelected(data?.summary || null);
      return result;
    } catch (e) {
      setError(e?.message || 'That did not finish. Open the account again before you try again.');
      return null;
    } finally {
      setBusy(false);
    }
  }, [selected]);

  /** Review billing — capture the summary payload and render it in the panel. */
  const reviewBilling = useCallback(async () => {
    setBilling(null);
    const result = await runAction({ action: 'review_billing', userId: selected?.id }, null);
    if (result?.billing) setBilling(result.billing);
  }, [runAction, selected]);

  /**
   * Export the redacted diagnostic bundle — capture the payload and deliver it
   * as a downloaded JSON file rather than dropping it on the floor.
   */
  const exportBundle = useCallback(async () => {
    const result = await runAction({ action: 'diagnostic_bundle', userId: selected?.id }, null);
    if (result?.bundle) {
      const name = downloadBundle(result.bundle, selected?.id, false);
      setStatus(`Downloaded as ${name}.`);
    }
  }, [runAction, selected]);

  /**
   * Create the full debug copy (audited, includes raw PII) — capture the
   * payload and deliver it: download the JSON file and copy it to the clipboard.
   */
  const fullDebugCopy = useCallback(async (reason) => {
    const result = await runAction(
      { action: 'diagnostic_bundle', userId: selected?.id, full: true, reason },
      null,
    );
    if (result?.bundle) {
      const name = downloadBundle(result.bundle, selected?.id, true);
      let copied = false;
      const json = JSON.stringify(result.bundle, null, 2);
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(json); copied = true; } catch { /* clipboard blocked */ }
      }
      setStatus(copied
        ? `Downloaded as ${name}, and copied.`
        : `Downloaded as ${name}.`);
    }
  }, [runAction, selected]);

  /** Reveal full PII — requires a reason; calls the audited highest-role RPC. */
  const revealFull = useCallback(() => {
    if (!selected?.id) return;
    setPrompt({
      title: 'Show full email',
      body: 'Your account and your reason are recorded.',
      label: 'Reason',
      onSubmit: async (reason) => {
        if (!reason || !reason.trim()) return;
        setBusy(true); setError(null);
        try {
          const data = await callAdmin({ action: 'get_user_full', userId: selected.id, reason: reason.trim() });
          setFullEmail(data?.user?.email || null);
          setStatus(null);
        } catch (e) {
          setError(e?.message || 'The email was not shown. Try again.');
        } finally {
          setBusy(false);
        }
      },
    });
  }, [selected]);

  const id = selected?.id;

  /** Open the in-app prompt; on confirm, trim + hand the value to `onValue`. */
  const ask = useCallback((cfg, onValue) => {
    setPrompt({
      ...cfg,
      onSubmit: (raw) => {
        const v = (raw || '').trim();
        if (v) onValue(v);
      },
    });
  }, []);

  /**
   * Open the TWO-KEY confirm for an account-destructive action. `cfg.buildBody`
   * receives (typedTargetId, parsedValue) and returns the admin-actions body; the
   * server re-enforces the same gate (typed id + fresh password amr) — this modal
   * is the deliberate-confirmation UX, not the security boundary.
   */
  const openTwoKey = useCallback((cfg) => {
    setTk({ ...cfg, expectedText: cfg.targetId });
  }, []);

  /**
   * Submit the two-key confirm: client-side precheck of the id, then
   * reauthenticate with the admin's OWN password (mints a fresh password amr on
   * the session — NEVER call the edge fn if reauth fails), then run the action
   * with confirm:{ typedTargetId }. The fresh session carries the fresh amr the
   * server requires.
   */
  const submitTwoKey = useCallback(async ({ typedText, parsedValue, config }) => {
    const body = config.buildBody(typedText, parsedValue);
    setTk(null);
    await runAction(body, config.successMsg);
  }, [runAction]);

  return (
    // P5 anti-box-soup: render flat. This panel only mounts inside AdminPanel's
    // <Section>, which already supplies the card frame + the "User Search &
    // Actions" <h2> and its body padding — a self-framed card-in-card here
    // would be a doubled boundary + doubled padding (the nested-card false
    // floor). The inner reveal-detail panels below keep their own frame.
    <section aria-label="Accounts">

      {/* In-app text prompt (replaces native window.prompt). */}
      <TextInputDialog
        open={!!prompt}
        title={prompt?.title || ''}
        body={prompt?.body}
        label={prompt?.label}
        confirmLabel={prompt?.confirmLabel || 'Confirm'}
        onCancel={() => setPrompt(null)}
        onConfirm={(value) => { const p = prompt; setPrompt(null); p?.onSubmit?.(value); }}
      />

      <AdminTwoKeyDialog
        config={tk}
        onCancel={() => setTk(null)}
        onConfirmed={submitTwoKey}
      />

      <AdminDirectMessageDialog
        open={directMessageOpen}
        recipientLabel={selected?.display_name || selected?.email_masked || 'this person'}
        onCancel={() => setDirectMessageOpen(false)}
        onSend={async (message) => {
          setDirectMessageOpen(false);
          await runAction(
            { action: 'send_operator_message', userId: id, ...message },
            'The message is in this person’s Messages.',
          );
        }}
      />

      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: SP.sm,
        padding: `${SP.sm}px ${SP.md}px`, marginBottom: SP.md,
        background: swatch.white, border: `1px solid ${BORDER}`,
      }}>
        <input
          type="text" aria-label="Search by email or display name"
          placeholder="Search by email or display name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          style={{ flex: 1, border: 'none', fontSize: FS.sm, fontFamily: sans, background: 'transparent' }}
        />
        <Button variant="gold" size="sm" onClick={search} disabled={searching}>
          Search
        </Button>
      </div>

      {error && (
        <p role="alert" style={{ fontSize: FS.sm, color: RED, fontFamily: sans }}>{error}</p>
      )}
      {status && (
        <p style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>{status}</p>
      )}

      {nobody && (
        <p role="status" style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>No account matches. Check the spelling.</p>
      )}

      {/* Results list */}
      {results.length > 0 && (
        <div role="table" aria-label="Search results"
          style={{ maxHeight: 220, overflowY: 'auto', marginBottom: SP.md, border: `1px solid ${BORDER2}` }}>
          <div role="row" style={{
            display: 'flex', gap: SP.sm, padding: `${SP.xs}px ${SP.md}px`,
            background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
            fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: sans,
          }}>
            <span role="columnheader" style={{ flex: 2, textAlign: 'left' }}>Name</span>
            <span role="columnheader" style={{ flex: 2, textAlign: 'left' }}>Email</span>
            <span role="columnheader" style={{ flex: 1, textAlign: 'left' }}>Role</span>
          </div>
          {results.map((u) => (
            <Button key={u.id} variant="ghost" size="sm" fullWidth role="row" onClick={() => openUser(u.id)}
              style={{
                gap: SP.sm, justifyContent: 'flex-start', whiteSpace: 'normal',
                padding: `${SP.sm}px ${SP.md}px`, background: u.id === id ? CARD_HDR : 'transparent',
                borderRadius: 0, borderBottom: `1px solid ${BORDER2}`, fontSize: FS.sm,
                fontWeight: 400, color: INK,
              }}>
              <span role="cell" style={{ flex: 2, fontWeight: 600, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {u.display_name || u.email_masked || u.id.slice(0, 8)}
              </span>
              <span role="cell" title="Part of the address is hidden" style={{ flex: 2, color: MUTED, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {u.email_masked || '–'}
              </span>
              <span role="cell" style={{ flex: 1, color: MUTED, textTransform: 'uppercase', fontSize: chromeFontSize(FS.xxs, mobile), textAlign: 'left' }}>{ROLE_NAMES[u.role] || ''}</span>
            </Button>
          ))}
        </div>
      )}

      {/* Selected user — REDACTED summary */}
      {selected && (
        <div style={{ border: `1px solid ${BORDER}`, padding: SP.lg, background: swatch.white }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: SP.sm, marginBottom: SP.md }}>
            <div>
              <h4 style={{ margin: 0, fontFamily: serif_, fontSize: FS.lg, color: INK }}>
                {selected.display_name || 'User'}
              </h4>
              <div style={{ fontSize: FS.sm, color: MUTED, fontFamily: sans }}>
                <span title={fullEmail ? undefined : 'Part of the address is hidden'}>
                  {fullEmail || selected.email_masked || '–'}
                </span>
                {[ROLE_NAMES[selected.role], selected.is_founder ? 'Founder' : TIER_NAMES[selected.tier]].filter(Boolean).map((name) => `, ${name}`).join('')}
                {selected.banned && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: RED, fontWeight: 600 }}>
                    ,{' '}banned
                  </span>
                )}
                {selected.disabled && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: RED, fontWeight: 600 }}>
                    ,{' '}disabled
                  </span>
                )}
              </div>
            </div>
            {!supportDesk && (
              <Button variant="ghost" size="sm" onClick={revealFull} disabled={busy}>
                Show full email
              </Button>
            )}
          </div>

          {/* Redacted counters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.lg, padding: `${SP.md}px 0`, borderTop: `1px solid ${BORDER2}`, borderBottom: `1px solid ${BORDER2}`, marginBottom: SP.md }}>
            <Stat size="sm" label="Account age" value={selected.account_age_days != null ? `${selected.account_age_days} ${Number(selected.account_age_days) === 1 ? 'day' : 'days'}` : '–'} />
            <Stat size="sm" label="Credits" value={selected.credits == null ? '–' : selected.credits} />
            <Stat size="sm" label="Settlements" value={selected.settlements == null ? '–' : selected.settlements} />
            <Stat size="sm" label="Gallery" value={selected.gallery_items == null ? '–' : selected.gallery_items} />
            <Stat size="sm" label="Tickets" value={selected.tickets == null ? '–' : selected.tickets} />
            <Stat size="sm" label="Warnings" value={selected.warnings == null ? '–' : selected.warnings} />
          </div>

          {/* Billing summary — rendered after Review billing captures the payload.
              Redacted by contract: masked Stripe customer id, no raw payment data. */}
          {billing && (
            <div aria-label="Billing summary" style={{
              display: 'flex', flexWrap: 'wrap', gap: SP.lg, alignItems: 'center',
              padding: SP.md, marginBottom: SP.md,
              background: CARD_HDR, border: `1px solid ${BORDER2}`,
            }}>
              <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Billing
              </span>
              <Stat size="sm" label="Plan" value={TIER_NAMES[billing.tier] || billing.tier || '–'} />
              <Stat size="sm" label="Credits" value={billing.credits == null ? '–' : billing.credits} />
              <Stat size="sm" label="Founder" value={billing.is_founder ? 'Yes' : 'No'} />
              <Stat size="sm" label="Stripe customer" value={billing.customer_masked || 'None on file'} />
            </div>
          )}

          {/* Action set. Support desk: the four actions the server grants support. */}
          {supportDesk ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm }}>
            <Button variant="warning" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Send a warning', body: 'This person gets a message and an email: a minor warning, with your reason word for word.', label: 'Reason', confirmLabel: 'Send warning' },
                (reason) => runAction(
                  { action: 'issue_warning', userId: id, severity: 'minor', reason },
                  'Warning sent.',
                ),
              )}>Send a warning</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Add a note', body: 'This person cannot read it.', label: 'Note', confirmLabel: 'Add note' },
                (note) => runAction(
                  { action: 'add_internal_note', userId: id, note },
                  'Note added.',
                ),
              )}>Add note</Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={reviewBilling}>
              Review billing</Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={exportBundle}>
              Download a summary</Button>
          </div>
          ) : (
          <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm }}>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => setDirectMessageOpen(true)}>Send message</Button>

            <Button variant="warning" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Send a warning', body: 'This person gets a message and an email: a minor warning, with your reason word for word.', label: 'Reason', confirmLabel: 'Send warning' },
                (reason) => runAction(
                  { action: 'issue_warning', userId: id, severity: 'minor', reason },
                  'Warning sent.',
                ),
              )}>Send a warning</Button>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Add a note', body: 'This person cannot read it.', label: 'Note', confirmLabel: 'Add note' },
                (note) => runAction(
                  { action: 'add_internal_note', userId: id, note },
                  'Note added.',
                ),
              )}>Add note</Button>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => openTwoKey({
                title: 'Change credits',
                body: 'This adds credits to the account or takes them away. No money moves, and the person is not told.',
                targetId: id,
                valueLabel: 'Credits to add, or with a minus to take away (50 or -10)',
                valueHint: 'Enter a whole number other than 0.',
                parseValue: (raw) => { const d = parseInt(raw, 10); return Number.isFinite(d) && d !== 0 ? d : null; },
                buildBody: (typedTargetId, delta) => ({ action: 'grant_credits', userId: id, credits: delta, reason: 'admin adjustment', confirm: { typedTargetId } }),
                successMsg: 'Credits changed.',
              })}>Change credits</Button>

            <Button variant="ghost" size="sm" disabled={busy} onClick={reviewBilling}>
              Review billing</Button>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => openTwoKey({
                title: selected.disabled ? 'Enable account' : 'Disable account',
                body: selected.disabled
                  ? 'This person can sign in again, unless the account is also banned. They are not told.'
                  : 'This person can no longer sign in or change anything. They are not told. What they shared stays shared.',
                confirmLabel: selected.disabled ? 'Enable account' : 'Disable account',
                targetId: id,
                buildBody: (typedTargetId) => ({ action: 'set_account_disabled', userId: id, enabled: !!selected.disabled, reason: 'admin action', confirm: { typedTargetId } }),
                successMsg: selected.disabled ? 'Account enabled.' : 'Account disabled.',
              })}>{selected.disabled ? 'Enable account' : 'Disable account'}</Button>

            <Button variant="danger" size="sm" disabled={busy}
              onClick={() => openTwoKey({
                title: selected.banned ? 'Unban account' : 'Ban account',
                body: selected.banned
                  ? 'This person can sign in again, unless the account is also disabled. They are not told.'
                  : 'This person can no longer sign in or change anything. They get an email with your reason. What they shared stays shared.',
                confirmLabel: selected.banned ? 'Unban account' : 'Ban account',
                // The reason is mailed to the banned person as it is typed; an unban tells nobody, so it asks for none.
                ...(selected.banned ? {} : {
                  valueLabel: 'Reason, as this person will read it',
                  valueHint: 'Write the reason.',
                  parseValue: (/** @type {string} */ raw) => raw.trim() || null,
                }),
                targetId: id,
                buildBody: (typedTargetId, reason) => ({ action: 'set_account_banned', userId: id, enabled: !!selected.banned, ...(reason ? { reason } : {}), confirm: { typedTargetId } }),
                successMsg: selected.banned ? 'Account unbanned.' : 'Account banned.',
              })}>{selected.banned ? 'Unban account' : 'Ban account'}</Button>

            <Button variant="ghost" size="sm" disabled={busy} onClick={exportBundle}>
              Download a summary</Button>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Download with full email', body: 'The file holds the full email address. It is downloaded and copied. Your account and your reason are recorded.', label: 'Reason', confirmLabel: 'Download' },
                (reason) => fullDebugCopy(reason),
              )}>Download with full email</Button>
          </div>

          {/* Settlement moderation (id-driven; soft-delete-first, reversible) */}
          <div style={{ marginTop: SP.md, paddingTop: SP.md, borderTop: `1px solid ${BORDER2}`, display: 'flex', flexWrap: 'wrap', gap: SP.sm, alignItems: 'center' }}>
            <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>A settlement, by its ID:</span>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Take down settlement', body: 'It leaves the Gallery, its links stop working, and its maker cannot share it. Its maker is not told. This page cannot undo it: a ban does the same and can be lifted.', label: 'Settlement ID', confirmLabel: 'Take down' },
                (sid) => runAction(
                  { action: 'soft_delete_settlement', settlementId: sid, reason: 'moderation' },
                  'Settlement taken down.',
                ),
              )}>Take down settlement</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Take out of the Gallery', body: 'It leaves the Gallery. Its maker keeps it, can share it again, and is not told.', label: 'Settlement ID', confirmLabel: 'Take out' },
                (sid) => runAction(
                  { action: 'remove_gallery_item', settlementId: sid, reason: 'moderation' },
                  'Taken out of the Gallery.',
                ),
              )}>Take out of the Gallery</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'End its links', body: 'Every link to it stops working and it leaves the Gallery. Its maker can share it again, with a new link, and is not told.', label: 'Settlement ID', confirmLabel: 'End links' },
                (sid) => runAction(
                  { action: 'revoke_share_link', settlementId: sid, reason: 'moderation' },
                  'Links ended.',
                ),
              )}>End its links</Button>
            <Button variant="danger" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Ban settlement', body: 'It leaves the Gallery, its links stop working, and its maker cannot share it until you lift the ban. Its maker is not told.', label: 'Settlement ID', confirmLabel: 'Ban settlement' },
                (sid) => runAction(
                  { action: 'set_content_banned', contentKind: 'settlement', settlementId: sid, banned: true, reason: 'moderation' },
                  'Settlement banned.',
                ),
              )}>Ban settlement</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Unban settlement', body: 'Its maker can share it again. It does not return to the Gallery by itself.', label: 'Settlement ID', confirmLabel: 'Unban settlement' },
                (sid) => runAction(
                  { action: 'set_content_banned', contentKind: 'settlement', settlementId: sid, banned: false, reason: 'moderation' },
                  'Settlement ban lifted.',
                ),
              )}>Unban settlement</Button>
          </div>

          {/* Map / campaign moderation (a shared campaign is a saved_maps row) */}
          <div style={{ marginTop: SP.sm, display: 'flex', flexWrap: 'wrap', gap: SP.sm, alignItems: 'center' }}>
            <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>A map or campaign, by its ID:</span>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Take down map', body: 'It leaves the Gallery, its links stop working, and its maker cannot share it until you restore it. Its maker is not told.', label: 'Map ID', confirmLabel: 'Take down' },
                (mid) => runAction(
                  { action: 'soft_delete_map', mapId: mid, reason: 'moderation' },
                  'Map taken down.',
                ),
              )}>Take down map</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Restore map', body: 'Its maker can share it again. It does not return to the Gallery by itself.', label: 'Map ID', confirmLabel: 'Restore map' },
                (mid) => runAction(
                  { action: 'soft_delete_map', mapId: mid, enabled: true, reason: 'moderation' },
                  'Map restored.',
                ),
              )}>Restore map</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Make map private', body: 'It leaves the Gallery and its links stop working. Its maker keeps it, can share it again, and is not told.', label: 'Map ID', confirmLabel: 'Make private' },
                (mid) => runAction(
                  { action: 'remove_gallery_map', mapId: mid, reason: 'moderation' },
                  'Map made private.',
                ),
              )}>Make map private</Button>
            <Button variant="danger" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Ban map', body: 'It leaves the Gallery, its links stop working, and its maker cannot share it until you lift the ban. Its maker is not told.', label: 'Map ID', confirmLabel: 'Ban map' },
                (mid) => runAction(
                  { action: 'set_content_banned', contentKind: 'map', mapId: mid, banned: true, reason: 'moderation' },
                  'Map banned.',
                ),
              )}>Ban map</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Unban map', body: 'Its maker can share it again. It does not return to the Gallery by itself.', label: 'Map ID', confirmLabel: 'Unban map' },
                (mid) => runAction(
                  { action: 'set_content_banned', contentKind: 'map', mapId: mid, banned: false, reason: 'moderation' },
                  'Map ban lifted.',
                ),
              )}>Unban map</Button>
          </div>

          {/* Comment moderation (hidden comments render as an in-place tombstone) */}
          <div style={{ marginTop: SP.sm, display: 'flex', flexWrap: 'wrap', gap: SP.sm, alignItems: 'center' }}>
            <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>A comment, by its ID:</span>
            <Button variant="danger" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Remove comment', body: 'Readers see “Removed by moderation.” in its place. Its writer is not told. You can restore it.', label: 'Comment ID', confirmLabel: 'Remove comment' },
                (cid) => runAction(
                  { action: 'moderate_comment', commentId: cid, reason: 'moderation' },
                  'Comment removed.',
                ),
              )}>Remove comment</Button>
            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Restore comment', body: 'Readers can read it again.', label: 'Comment ID', confirmLabel: 'Restore comment' },
                (cid) => runAction(
                  { action: 'moderate_comment', commentId: cid, enabled: true, reason: 'moderation' },
                  'Comment restored.',
                ),
              )}>Restore comment</Button>
          </div>
          </>
          )}
        </div>
      )}

      {!selected && !searching && !nobody && results.length === 0 && (
        <p style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>
          Search for a person to open their account. The tools for settlements, maps and comments open with it.
        </p>
      )}
    </section>
  );
}
