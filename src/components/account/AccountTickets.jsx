/**
 * AccountTickets.jsx — user-facing support ticket workflow.
 *
 * Rendered inside the Account "Customer Support" section, AFTER the FAQ
 * (self-resolve first). Surfaces:
 *   • "My tickets" — the caller's own tickets (number + status), via the
 *     account-actions `list_my_tickets` action (RLS/RPC-scoped to the caller).
 *   • "Create ticket" — category / priority / subject / message + an optional
 *     link picker (settlement id). Calls account-actions `create_ticket`.
 *   • Per-ticket thread — user-visible events ONLY (internal notes are never
 *     returned to the owner by the server) + a reply box (account-actions
 *     `reply_ticket`).
 *
 * All ticket I/O goes through the account-actions edge function (the user's
 * own-data endpoint). The client never reaches an internal note: the server
 * RPC enforces visibility, so there is nothing to hide client-side — the
 * thread payload simply doesn't contain them.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Button from '../primitives/Button.jsx';
import Pill from '../primitives/Pill.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import {
  GOLD_TXT, INK, SECOND, BODY, BORDER, BORDER2, CARD_HDR, RED, sans, FS, SP, swatch } from '../theme.js';

const CATEGORIES = ['general', 'billing', 'bug', 'account', 'gallery', 'feature', 'other'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
// The words a reader sees; the values sent and stored stay the lower-case keys above.
const CATEGORY_LABEL = {
  general: 'General', billing: 'Billing', bug: 'Bug', account: 'Account',
  gallery: 'Gallery', feature: 'Feature', other: 'Other',
};
const PRIORITY_LABEL = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };

const STATUS_LABEL = {
  new: 'New', triage: 'Triage', assigned: 'Assigned', in_progress: 'In progress',
  waiting_on_user: 'Waiting for your reply', resolved: 'Resolved', closed: 'Closed',
  reopened: 'Reopened',
};

/** As the box draws them: General first (the starting choice), A to Z by the words printed, Other last (LISTS 156). */
const CATEGORIES_DRAWN = ['general', ...orderByName(CATEGORIES.filter((c) => c !== 'general' && c !== 'other'), (c) => CATEGORY_LABEL[c]), 'other'];

/** Invoke an account-actions edge action. Returns data or throws. */
async function callAccount(body) {
  // Single choke point for the null-supabase (unconfigured / mock) case: without
  // this every create/open/reply path would deref supabase.functions and surface
  // a raw "Cannot read properties of null" in the error banner. loadTickets
  // already short-circuits on !supabase; this covers the write paths too.
  if (!supabase) throw new Error('Support tickets cannot be opened here.');
  const { data, error } = await supabase.functions.invoke('account-actions', { body });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

function StatusPill({ status }) {
  const open = !['resolved', 'closed'].includes(status);
  // Two-channel + AA: open carries GOLD_TXT (gold-800, 7.25:1 on parchment —
  // brand GOLD failed at 2.20:1) with a dot glyph; closed uses BODY (ink-600,
  // AA-passing) on a deeper neutral with a check glyph. So the state reads in
  // colour + icon + text, never colour alone (P7).
  return (
    <Pill
      bg={open ? swatch['#FBF5E6'] : swatch['#E0D0B0']}
      color={open ? GOLD_TXT : BODY}
      style={{}}
    >
      {STATUS_LABEL[status] || status}
    </Pill>
  );
}

export default function AccountTickets({ operatorMessage = null }) {
  // Mobile reflow: stack the two-up category/priority row, let the ticket reply
  // box pin its Send button below the textarea, and wrap long ticket subjects
  // instead of truncating them. All guarded so desktop renders byte-identical.
  const isMobile = useIsMobile();
  const [view, setView] = useState('list');   // 'list' | 'create' | 'thread'
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // create form
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('normal');
  const [settlementId, setSettlementId] = useState('');
  const [creating, setCreating] = useState(false);
  const [linkedOperatorMessageId, setLinkedOperatorMessageId] = useState(null);
  const appliedOperatorMessageId = useRef(null);

  // thread
  const [active, setActive] = useState(null);   // the selected ticket row
  const [events, setEvents] = useState([]);
  const [replyBody, setReplyBody] = useState('');
  const [replying, setReplying] = useState(false);

  const loadTickets = useCallback(async () => {
    if (!supabase) return;
    setLoading(true); setError(null);
    try {
      const data = await callAccount({ action: 'list_my_tickets' });
      setTickets(Array.isArray(data?.tickets) ? data.tickets : []);
    } catch (e) {
      setError(e?.message || 'Your tickets did not load.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the caller's tickets on mount — otherwise a user with open (even
  // waiting_on_user) tickets is shown a definitive "No tickets yet" until they
  // manually hit Refresh. The fetch is RLS/RPC-scoped to the caller server-side.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount data-load: loadTickets sets the spinner/list on open (same pattern as GalleryMaps/AdminPanel)
  useEffect(() => { loadTickets(); }, [loadTickets]);

  useEffect(() => {
    const messageId = typeof operatorMessage?.id === 'string' ? operatorMessage.id.trim() : '';
    if (!messageId || operatorMessage?.kind !== 'direct' || appliedOperatorMessageId.current === messageId) return;
    appliedOperatorMessageId.current = messageId;
    setLinkedOperatorMessageId(messageId);
    setSubject(`Re: ${operatorMessage.subject || 'Message from SettlementForge'}`);
    setCategory('account');
    setError(null);
    setView('create');
  }, [operatorMessage]);

  const openThread = useCallback(async (ticket) => {
    setActive(ticket); setView('thread'); setEvents([]); setError(null);
    setLoading(true);
    try {
      const data = await callAccount({ action: 'list_ticket_thread', ticketId: ticket.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (e) {
      setError(e?.message || 'This ticket did not load. Go back to tickets and open it again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const submitCreate = useCallback(async () => {
    if (!subject.trim() || !message.trim()) return;
    setCreating(true); setError(null);
    try {
      const links = {
        ...(settlementId.trim() ? { settlement_id: settlementId.trim() } : {}),
        ...(linkedOperatorMessageId ? { operator_message_id: linkedOperatorMessageId } : {}),
      };
      const metadata = {
        ...(typeof navigator !== 'undefined' ? { ua: navigator.userAgent } : {}),
        ...(linkedOperatorMessageId ? { operator_message_id: linkedOperatorMessageId } : {}),
      };
      await callAccount({
        action: 'create_ticket',
        subject: subject.trim(), message: message.trim(),
        category, priority, links,
        metadata,
      });
      setSubject(''); setMessage(''); setCategory('general'); setPriority('normal'); setSettlementId('');
      setLinkedOperatorMessageId(null);
      setView('list');
      await loadTickets();
    } catch (e) {
      setError(e?.message || 'Your ticket was not created. Try again.');
    } finally {
      setCreating(false);
    }
  }, [subject, message, category, priority, settlementId, linkedOperatorMessageId, loadTickets]);

  const submitReply = useCallback(async () => {
    if (!active || !replyBody.trim()) return;
    setReplying(true); setError(null);
    try {
      await callAccount({ action: 'reply_ticket', ticketId: active.id, body: replyBody.trim() });
      setReplyBody('');
      const data = await callAccount({ action: 'list_ticket_thread', ticketId: active.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (e) {
      setError(e?.message || 'Your reply was not sent. Try again.');
    } finally {
      setReplying(false);
    }
  }, [active, replyBody]);

  const inputStyle = {
    width: '100%', padding: `${SP.sm + 2}px ${SP.md}px`,
    border: `1px solid ${BORDER}`,
    fontSize: FS['14'], fontFamily: sans, outline: 'none', boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm }}>
        <span style={{ fontSize: FS['14'], fontWeight: 700, color: INK, fontFamily: sans, flex: 1 }}>
          My tickets
        </span>
        {view === 'list' && (
          <>
            <Button variant="ghost" size="sm" onClick={loadTickets}>
              Reload
            </Button>
            {/* "New ticket" is this part's one gold blot (the shared button's main action). */}
            <Button variant="primary" size="sm" onClick={() => {
              setError(null); setLinkedOperatorMessageId(null);
              setSubject(''); setMessage(''); setCategory('general'); setPriority('normal'); setSettlementId('');
              setView('create');
            }}
             >
              New ticket
            </Button>
          </>
        )}
        {view !== 'list' && (
          <Button variant="ghost" size="sm" onClick={() => { setError(null); setView('list'); }}
           >
            Back to tickets
          </Button>
        )}
      </div>

      {error && (
        <div role="alert" style={{
          padding: `${SP.sm}px ${SP.md}px`, background: swatch.dangerBg,
          border: '1px solid #e8b0b0', fontSize: FS['14'], color: RED,
        }}>
          {error}
        </div>
      )}

      {/* ── LIST ─────────────────────────────────────────────────────── */}
      {view === 'list' && (
        loading ? (
          <div style={{ textAlign: 'center', padding: SP.lg, color: BODY, fontSize: FS['14'] }}>Loading…</div>
        ) : tickets.length === 0 ? (
          <div style={{ fontSize: FS['14'], color: SECOND, lineHeight: 1.5 }}>
            No tickets.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
            {tickets.map((t) => (
              <Button key={t.id} variant="ghost" size="md" fullWidth onClick={() => openThread(t)}
                style={{
                  justifyContent: 'flex-start', textAlign: 'left', gap: SP.sm,
                  // ACCOUNT SHEET 1: a row on the paper under a hairline, no box and no white ground.
                  padding: `${SP.sm + 2}px 0`, border: 0, borderTop: '1px solid var(--oc-ink-hairline)',
                  background: 'transparent', whiteSpace: 'normal',
                }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: FS['14'], color: BODY, fontFamily: sans }}>{t.ticket_number}</span>
                  <span style={{ display: 'block', fontSize: FS['14'], fontWeight: 600, color: INK, overflow: 'hidden', textOverflow: isMobile ? 'clip' : 'ellipsis', whiteSpace: isMobile ? 'normal' : 'nowrap' }}>
                    {t.subject}
                  </span>
                </span>
                <StatusPill status={t.status} />
              </Button>
            ))}
          </div>
        )
      )}

      {/* ── CREATE ───────────────────────────────────────────────────── */}
      {view === 'create' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          {linkedOperatorMessageId && (
            <div role="status" style={{ padding: `${SP.sm}px ${SP.md}px`, background: CARD_HDR, border: `1px solid ${BORDER}`, color: BODY, fontSize: FS['14'] }}>
              This ticket is about a message from SettlementForge.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: SP.sm }}>
            <label htmlFor="ticket-category" style={{ flex: 1, fontSize: FS['14'], color: BODY, fontFamily: sans }}>
              Category
              <select id="ticket-category" value={category} onChange={(e) => setCategory(e.target.value)}
                style={{ ...inputStyle, marginTop: 2 }}>
                {CATEGORIES_DRAWN.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </label>
            <label htmlFor="ticket-priority" style={{ flex: 1, fontSize: FS['14'], color: BODY, fontFamily: sans }}>
              Priority
              <select id="ticket-priority" value={priority} onChange={(e) => setPriority(e.target.value)}
                style={{ ...inputStyle, marginTop: 2 }}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </label>
          </div>
          <input aria-label="Subject" type="text" placeholder="Subject"
            value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />
          <textarea aria-label="Describe your issue or question"
            placeholder="Describe your issue or question…"
            value={message} onChange={(e) => setMessage(e.target.value)} rows={4}
            style={{ ...inputStyle, resize: 'vertical' }} />
          <input aria-label="Related settlement ID (optional)" type="text"
            placeholder="Related settlement ID (optional)"
            value={settlementId} onChange={(e) => setSettlementId(e.target.value)} style={inputStyle} />
          <Button variant="primary" size="lg" fullWidth busy={creating}
            onClick={submitCreate} disabled={creating || !subject.trim() || !message.trim()}>
            {creating ? 'Creating…' : 'Create ticket'}
          </Button>
          <span style={{ fontSize: FS['14'], color: BODY, fontFamily: sans }}>
            The ticket records your browser and system.
          </span>
        </div>
      )}

      {/* ── THREAD ───────────────────────────────────────────────────── */}
      {view === 'thread' && active && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, flexWrap: 'wrap' }}>
            <span style={{ fontSize: FS['14'], color: BODY, fontFamily: sans }}>{active.ticket_number}</span>
            <span style={{ fontSize: FS['14'], fontWeight: 700, color: INK, fontFamily: sans, flex: 1 }}>
              {active.subject}
            </span>
            <StatusPill status={active.status} />
          </div>

          {active.linked_faq && (
            <div style={{ fontSize: FS['14'], color: SECOND, background: swatch['#FBF5E6'], padding: `${SP.sm}px ${SP.md}px` }}>
              Support linked a help article: <strong>{active.linked_faq}</strong>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, maxHeight: 320, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: SP.md, color: BODY, fontSize: FS['14'] }}>Loading…</div>
            ) : events.length === 0 ? (
              <div style={{ fontSize: FS['14'], color: BODY }}>No replies yet.</div>
            ) : events.map((ev) => {
              const fromAgent = ev.author_role && ev.author_role !== 'user';
              return (
                <div key={ev.id} style={{
                  padding: `${SP.sm}px ${SP.md}px`,
                  background: fromAgent ? CARD_HDR : swatch.white,
                  border: `1px solid ${BORDER2}`,
                  alignSelf: fromAgent ? 'flex-start' : 'flex-end',
                  maxWidth: '85%',
                }}>
                  <div style={{ fontSize: FS['14'], color: BODY, fontFamily: sans, marginBottom: 2 }}>
                    {fromAgent ? 'Support' : 'You'}
                    {ev.kind === 'status_change' ? ' · update' : ''}
                  </div>
                  <div style={{ fontSize: FS['14'], color: INK, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ev.body}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: SP.sm, alignItems: isMobile ? 'stretch' : 'flex-end' }}>
            <textarea aria-label="Your reply" placeholder="Write a reply…"
              value={replyBody} onChange={(e) => setReplyBody(e.target.value)} rows={2}
              style={{ ...inputStyle, resize: 'vertical', flex: 1 }} />
            <Button variant="gold" size="md" busy={replying} fullWidth={isMobile}
              onClick={submitReply} disabled={replying || !replyBody.trim()}>
              Reply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
