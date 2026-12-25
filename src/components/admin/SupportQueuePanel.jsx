/**
 * SupportQueuePanel.jsx — support-agent ticket queue.
 *
 * Built on the least-privilege foundation: every read is REDACTED (masked
 * sender email) and every mutation goes through the audited, role-gated
 * admin-actions edge function.
 *   • List the pool, filter by status (`list_ticket_pool`).
 *   • Open a ticket → its full thread incl. internal notes (`list_ticket_thread`
 *     — support+ sees everything; the OWNER never does).
 *   • Claim it (`claim_ticket`), transition status (`set_ticket_status`), post a
 *     user-visible reply OR an internal note (`post_ticket_reply`), and link an
 *     FAQ article when answering (`link_ticket_faq`).
 *
 * Text input uses the in-app TextInputDialog (no native window.prompt).
 * Rendered only for elevated users (the parent gates on isElevated); the real
 * authority is server-side.
 */
import { useCallback, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Button from '../primitives/Button.jsx';
import { TextInputDialog } from '../primitives/Dialog.jsx';
import SentPictures from '../support/SentPictures.jsx';
import {
  INK, MUTED, BODY, BORDER, BORDER2, CARD_HDR, RED, GOLD, GOLD_BG, sans, serif_, SP, FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const STATUSES = [
  'new', 'triage', 'assigned', 'in_progress', 'waiting_on_user',
  'resolved', 'closed', 'reopened',
];
// Display labels for the operator <select>. The VALUE stays the raw slug (the
// wire value for set_ticket_status); only the visible text is prettified.
const STATUS_LABELS = {
  new: 'New',
  triage: 'Triage',
  assigned: 'Assigned',
  in_progress: 'In progress',
  waiting_on_user: 'Waiting for their reply',
  resolved: 'Resolved',
  closed: 'Closed',
  reopened: 'Reopened',
};
// FAQ slugs an agent can attach (mirrors AccountFAQ's Q_KEYS).
const FAQ_SLUGS = [
  'creditGrant', 'cancelAnytime', 'refundWindow', 'founderLifetime',
  'galleryPrivacy', 'aiOrSim',
];
// Display labels for the FAQ <select>. The VALUE stays the raw slug (the wire
// value for link_ticket_faq); only the visible text is prettified.
const FAQ_LABELS = {
  creditGrant: 'What do credits pay for?',
  cancelAnytime: 'Can I cancel my subscription?',
  refundWindow: 'Can I get a refund?',
  founderLifetime: 'What is a Founder chair?',
  galleryPrivacy: 'Is my settlement private when I save it?',
  aiOrSim: 'Does SettlementForge use AI to write my settlement?',
};

/** The subject as it is printed: a message sent from the Support page was stored under a name nobody pressed. */
const subjectOf = (ticket) => (ticket.subject === 'In-app feedback' ? 'Message from the Support page' : ticket.subject);
/** Who wrote a line of the ticket. */
const writerOf = (role) => (!role || role === 'user' ? 'The person' : role === 'automatic' ? 'Automatic check' : 'Support');
/** A change of status as the person reads it in Account, under the name this desk gives the status; a stored reason follows. */
function statusLine(body) {
  const m = /^Status changed to ([a-z_]+)(?:\s+\u2014\s+([\s\S]+))?$/.exec(String(body || ''));
  if (!m || !STATUS_LABELS[m[1]]) return body;
  return `This ticket is now “${STATUS_LABELS[m[1]]}”.${m[2] ? ` ${m[2]}` : ''}`;
}

/** Invoke an admin-actions edge action. Returns the data payload or throws. */
async function callAdmin(body) {
  const { data, error } = await supabase.functions.invoke('admin-actions', { body });
  throwIfFailed(error || data?.error);
  return data;
}

export default function SupportQueuePanel() {
  const mobile = useIsMobile();
  const [filter, setFilter] = useState('');           // '' = all
  const [tickets, setTickets] = useState([]);
  const [none, setNone] = useState(false);           // a reading that went well and found no ticket
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);

  const [active, setActive] = useState(null);          // selected ticket row
  const [events, setEvents] = useState([]);
  const [whole, setWhole] = useState(null);           // the one picture of the thread that stands open: { id: the line's, i }
  const [busy, setBusy] = useState(false);
  const [prompt, setPrompt] = useState(null);

  /**
   * Fetch the pool + commit it to state. Returns the fresh rows so callers
   * (runAction) can reconcile the captured `active` row against server truth —
   * without it, a mutated ticket's detail header and controlled selects snap
   * back to the pre-mutation value. Returns [] on failure.
   */
  const loadInto = useCallback(async () => {
    const data = await callAdmin({ action: 'list_ticket_pool', status: filter || undefined });
    const rows = Array.isArray(data?.tickets) ? data.tickets : [];
    setTickets(rows); setNone(rows.length === 0);
    return rows;
  }, [filter]);

  const load = useCallback(async () => {
    setLoading(true); setError(null); setNone(false);
    try {
      await loadInto();
    } catch (e) {
      setError(e?.message || 'The tickets did not load. Try again.'); setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [loadInto]);

  const openTicket = useCallback(async (ticket) => {
    setActive(ticket); setEvents([]); setWhole(null); setError(null); setStatus(null); setBusy(true);
    try {
      const data = await callAdmin({ action: 'list_ticket_thread', ticketId: ticket.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (e) {
      setError(e?.message || 'This ticket did not load. Open it again.');
    } finally {
      setBusy(false);
    }
  }, []);

  /** Run an action on the active ticket, then refresh the thread + queue. */
  const runAction = useCallback(async (body, successMsg) => {
    if (!active?.id) return;
    setBusy(true); setError(null); setStatus(null);
    try {
      await callAdmin(body);
      setStatus(successMsg);
      const data = await callAdmin({ action: 'list_ticket_thread', ticketId: active.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
      // Reconcile the captured `active` row against server truth. The queue we
      // just reloaded carries the post-mutation status; without this the detail
      // header and the controlled <select value={active.status}> revert to the
      // pre-mutation value, inviting the agent to re-issue a transition that
      // already happened. Fold in the fields we just set so the header stays
      // consistent even if the row dropped out of the current status filter.
      const rows = await loadInto();
      setActive((prev) => {
        if (!prev) return prev;
        const fresh = rows.find((t) => t.id === prev.id);
        const local = {};
        if (body.action === 'set_ticket_status' && body.status) local.status = body.status;
        if (body.action === 'link_ticket_faq' && body.faq) local.linked_faq = body.faq;
        return { ...prev, ...local, ...(fresh || {}) };
      });
    } catch (e) {
      setError(e?.message || 'That did not finish. Open the ticket again before you try again.');
    } finally {
      setBusy(false);
    }
  }, [active, loadInto]);

  const ask = useCallback((cfg, onValue) => {
    setPrompt({
      ...cfg,
      onSubmit: (raw) => { const v = (raw || '').trim(); if (v) onValue(v); },
    });
  }, []);

  const id = active?.id;

  return (
    // P5 anti-box-soup: render flat. This panel only mounts inside AdminPanel's
    // <Section>, which already owns the card frame + the "Support Queue" <h2>
    // and its body padding — a self-framed card here would be a doubled
    // boundary + doubled padding. The active-ticket detail panel below keeps
    // its own frame.
    <section aria-label="Support tickets">

      <TextInputDialog
        open={!!prompt}
        title={prompt?.title || ''}
        body={prompt?.body}
        label={prompt?.label}
        confirmLabel={prompt?.confirmLabel || 'Confirm'}
        onCancel={() => setPrompt(null)}
        onConfirm={(value) => { const p = prompt; setPrompt(null); p?.onSubmit?.(value); }}
      />

      {/* Filter + load */}
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, marginBottom: SP.md }}>
        <label htmlFor="queue-status-filter" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>
          Status
          <select id="queue-status-filter" value={filter} onChange={(e) => { setFilter(e.target.value); setNone(false); }}
            style={{ marginLeft: SP.xs, fontSize: FS.sm, padding: '4px 6px', border: `1px solid ${BORDER}` }}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s] || s}</option>)}
          </select>
        </label>
        <Button variant="gold" size="sm" onClick={load} disabled={loading}>
          Show tickets
        </Button>
      </div>

      {error && <p role="alert" style={{ fontSize: FS.sm, color: RED, fontFamily: sans }}>{error}</p>}
      {status && <p style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>{status}</p>}

      {/* Queue list */}
      {tickets.length > 0 && (
        <div role="table" aria-label="Support tickets"
          style={{ maxHeight: 240, overflowY: 'auto', marginBottom: SP.md, border: `1px solid ${BORDER2}` }}>
          <div role="row" style={{
            display: 'flex', gap: SP.sm, padding: `${SP.xs}px ${SP.md}px`,
            background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
            fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: sans,
          }}>
            <span role="columnheader" style={{ minWidth: 72, textAlign: 'left' }}>Number</span>
            <span role="columnheader" style={{ minWidth: 84, textAlign: 'left' }}>Account ID</span>
            <span role="columnheader" style={{ flex: 2, textAlign: 'left' }}>Subject</span>
            <span role="columnheader" style={{ flex: 1, textAlign: 'left' }}>Email</span>
            <span role="columnheader" style={{ textAlign: 'left' }}>Priority</span>
            <span role="columnheader" style={{ textAlign: 'left' }}>Status</span>
          </div>
          {tickets.map((t) => (
            <Button key={t.id} variant="ghost" size="sm" fullWidth role="row" onClick={() => openTicket(t)}
              style={{
                gap: SP.sm, justifyContent: 'flex-start', whiteSpace: 'normal',
                padding: `${SP.sm}px ${SP.md}px`, background: t.id === id ? CARD_HDR : 'transparent',
                borderRadius: 0, borderBottom: `1px solid ${BORDER2}`, fontSize: FS.sm,
                fontWeight: 400, color: INK,
              }}>
              <span role="cell" style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, minWidth: 72, textAlign: 'left' }}>{t.ticket_number}</span>
              <span role="cell" style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, minWidth: 84, textAlign: 'left', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{t.account_number || '–'}</span>
              <span role="cell" style={{ flex: 2, fontWeight: 600, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {subjectOf(t)}
              </span>
              <span role="cell" style={{ flex: 1, color: MUTED, textAlign: 'left', fontSize: chromeFontSize(FS.xxs, mobile) }}>{t.email_masked || '–'}</span>
              <span role="cell" style={{ color: MUTED, textTransform: 'uppercase', fontSize: chromeFontSize(FS.xxs, mobile) }}>{t.priority}</span>
              <span role="cell" style={{ color: t.status === 'new' ? swatch['#8C6F32'] : MUTED, textTransform: 'uppercase', fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700 }}>{STATUS_LABELS[t.status] || t.status}</span>
            </Button>
          ))}
        </div>
      )}

      {/* Active ticket */}
      {active && (
        <div style={{ border: `1px solid ${BORDER}`, padding: SP.lg, background: swatch.white }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, flexWrap: 'wrap', marginBottom: SP.md }}>
            <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>{active.ticket_number}</span>
            {active.account_number && (
              <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{active.account_number}</span>
            )}
            <h4 style={{ margin: 0, fontFamily: serif_, fontSize: FS.lg, color: INK, flex: 1 }}>{subjectOf(active)}</h4>
            <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED }}>{active.email_masked}</span>
            <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: swatch['#8C6F32'], textTransform: 'uppercase' }}>{STATUS_LABELS[active.status] || active.status}</span>
          </div>

          {/* Action set */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm, marginBottom: SP.md }}>
            <Button variant="gold" size="sm" disabled={busy}
              onClick={() => runAction({ action: 'claim_ticket', ticketId: id }, 'The ticket is assigned to you.')}>
              Assign to me
            </Button>

            <label htmlFor="queue-set-status" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, display: 'flex', alignItems: 'center', gap: 4 }}>
              Set status
              {/* No `reason` rides this call: set_ticket_status (migration 055)
                  writes the reason into the USER-VISIBLE thread breadcrumb and
                  the owner's lifecycle email ("Note: ..."), so a fixed internal
                  label here was mailed to the customer on every transition. */}
              <select id="queue-set-status" value={active.status} disabled={busy}
                onChange={(e) => runAction(
                  { action: 'set_ticket_status', ticketId: id, status: e.target.value },
                  `Status set to ${STATUS_LABELS[e.target.value] || e.target.value}.`,
                )}
                style={{ fontSize: FS.sm, padding: '4px 6px', border: `1px solid ${BORDER}` }}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s] || s}</option>)}
              </select>
            </label>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Reply to this person', body: 'It appears in their ticket, and they get an email about it.', label: 'Reply', confirmLabel: 'Send reply' },
                (body) => runAction(
                  { action: 'post_ticket_reply', ticketId: id, body, visibility: 'user' },
                  'Reply sent.',
                ),
              )}>Reply</Button>

            <Button variant="ghost" size="sm" disabled={busy}
              onClick={() => ask(
                { title: 'Add a note', body: 'Only the team can read it.', label: 'Note', confirmLabel: 'Add note' },
                (body) => runAction(
                  { action: 'post_ticket_reply', ticketId: id, body, visibility: 'internal' },
                  'Note added.',
                ),
              )}>Add note</Button>

            <label htmlFor="queue-link-faq" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, display: 'flex', alignItems: 'center', gap: 4 }}>
              Point to a question
              <select id="queue-link-faq" value={active.linked_faq || ''} disabled={busy}
                onChange={(e) => { if (e.target.value) runAction(
                  { action: 'link_ticket_faq', ticketId: id, faq: e.target.value },
                  'The ticket now points to this question.',
                ); }}
                style={{ fontSize: FS.sm, padding: '4px 6px', border: `1px solid ${BORDER}` }}>
                <option value="">–</option>
                {orderByName(FAQ_SLUGS, (s) => FAQ_LABELS[s] || s).map((s) => <option key={s} value={s}>{FAQ_LABELS[s] || s}</option>)}
              </select>
            </label>
          </div>

          <p style={{ margin: `0 0 ${SP.md}px`, fontSize: FS.sm, color: BODY, fontFamily: sans, lineHeight: 1.5 }}>
            The status changes as you choose it. The person gets an email when you choose Assigned, Waiting for their reply, Resolved, Closed or Reopened, and their reply opens a resolved or closed ticket again. If the automatic check opened the ticket, read its first note before you choose Resolved or Closed.
          </p>

          {/* Thread (support sees ALL events, incl. internal notes) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, maxHeight: whole ? undefined : 300, overflowY: 'auto', borderTop: `1px solid ${BORDER2}`, paddingTop: SP.md }}>
            {busy && events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: SP.md, color: MUTED, fontSize: FS.sm }}>Loading this ticket…</div>
            ) : events.map((ev) => {
              const internal = ev.visibility === 'internal';
              return (
                <div key={ev.id} style={{
                  padding: `${SP.sm}px ${SP.md}px`,
                  background: internal ? GOLD_BG : CARD_HDR,
                  border: `1px solid ${internal ? GOLD : BORDER2}`,
                }}>
                  <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontFamily: sans, marginBottom: 2 }}>
                    {writerOf(ev.author_role)}
                    {internal ? ', a note only the team can read' : ''}
                  </div>
                  <div style={{ fontSize: FS.sm, color: INK, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ev.kind === 'status_change' ? statusLine(ev.body) : ev.body}</div>
                  <SentPictures pictures={ev.pictures} open={whole?.id === ev.id ? whole.i : null} onOpen={(i) => setWhole(i === null ? null : { id: ev.id, i })} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {none && !loading && (
        <p role="status" style={{ fontSize: FS.sm, color: BODY, fontFamily: sans }}>No tickets with this status.</p>
      )}
    </section>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 176; at the end of the file, so no cited line moves
import { throwIfFailed } from './failedCall.js';
