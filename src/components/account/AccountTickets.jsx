/**
 * AccountTickets.jsx — user-facing support ticket workflow.
 *
 * Rendered inside the Account "Customer Support" section, AFTER the FAQ
 * (self-resolve first). Surfaces:
 *   • "Your tickets" — the caller's own tickets (number + status), via the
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
import { useCallback, useEffect, useId, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { useScreenSteps } from '../../hooks/useScreenSteps.js';
import { supabase } from '../../lib/supabase.js';
import { t, tOptional } from '../../copy/index.js';
import { SUPPORT_EMAIL, supportMailto } from '../../copy/support.js';
import Button from '../primitives/Button.jsx';
import Pill from '../primitives/Pill.jsx';
import PictureField from '../support/PictureField.jsx';
import SentPictures from '../support/SentPictures.jsx';
import { takeTicketStart } from '../../lib/packReturn.js';
import { useSupportPictures } from '../../hooks/useSupportPictures.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import {
  GOLD_TXT, INK, SECOND, BODY, RED, sans, SP, swatch } from '../theme.js';
import { BLOT_CLEAR, FS, LINE_FIELD, PART_NAME } from './accountTheme.js';

const CATEGORIES = ['general', 'billing', 'bug', 'account', 'gallery', 'feature', 'other'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
// The words a reader sees; the values sent and stored stay the lower-case keys above.
const CATEGORY_LABEL = {
  general: 'General', billing: 'Billing', bug: 'Bug', account: 'Account',
  gallery: 'Gallery', feature: 'Feature', other: 'Other',
};
const PRIORITY_LABEL = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };

const STATUS_LABEL = {
  // The desk's own sorting is the desk's (row 969): a ticket being sorted is new, one that someone has is in progress.
  new: 'New', triage: 'New', assigned: 'In progress', in_progress: 'In progress',
  waiting_on_user: 'Waiting for your reply', resolved: 'Resolved', closed: 'Closed',
  reopened: 'Reopened',
};

/** The subject as it is printed: a message sent from the Support page was stored under a name nobody pressed (row 998). */
const subjectOf = (ticket) => (ticket.subject === 'In-app feedback' ? 'Message from the Support page' : ticket.subject);

/** The settlement's ID in what was typed: its page's address, or the ID alone. What cannot be read never stops the ticket. */
const SETTLEMENT_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
export const settlementIdIn = (typed) => String(typed || '').match(SETTLEMENT_ID)?.[0] || '';

/**
 * A change of state among the replies: the server writes "Status changed to " and the state's stored name, then a reason
 * where Support gave one. The state is printed by the name that stands at the ticket's head (row 928).
 */
export function statusLine(body) {
  const m = /^Status changed to ([a-z_]+)(?:\s+\u2014\s+([\s\S]+))?$/.exec(String(body || ''));
  if (!m || !STATUS_LABEL[m[1]]) return body;
  return `This ticket is now “${STATUS_LABEL[m[1]]}”.${m[2] ? ` ${m[2]}` : ''}`;
}

/** A failed act: what was thrown goes to the log, and the site's own line to the page (NEW WORDS 13, row 908). */
const logged = (what, e) => console.error(`Support tickets, ${what}:`, e);
/** Whether the server refused a ticket or a reply for its hour's limit (account-actions, 429): "Try again." would fail for an hour. */
const tooMany = (e) => e?.context?.status === 429;
/** The line of a message that did not go: its pictures, the hour's limit, or the rest. */
const failure = (e, limit, other) => (e?.pictures ?? t(tooMany(e) ? limit : other));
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

/** A field with its name above it, where it stays; nothing in the box (row 896). */
function Named({ name, children }) {
  const id = useId();
  return (
    <div>
      <span id={id} style={{ display: 'block', fontSize: FS['14'], color: BODY, fontFamily: sans, marginBottom: 2 }}>{name}</span>
      {children(id)}
    </div>
  );
}

export default function AccountTickets({ operatorMessage = null }) {
  // Mobile reflow: stack the two-up category/priority row, let the ticket reply
  // box pin its Send button below the textarea, and wrap long ticket subjects
  // instead of truncating them. All guarded so desktop renders byte-identical.
  const isMobile = useIsMobile();
  const [view, setView] = useState('list');   // 'list' | 'create' | 'thread'
  const [tickets, setTickets] = useState(null); // null = not read yet: never printed as "No tickets." (row 925)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // create form
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('normal');
  const [settlementId, setSettlementId] = useState('');
  const [creating, setCreating] = useState(false);
  const newPictures = useSupportPictures();
  const [linkedOperatorMessageId, setLinkedOperatorMessageId] = useState(null);
  const appliedOperatorMessageId = useRef(null);

  // thread
  const [active, setActive] = useState(null);   // the selected ticket row
  const [events, setEvents] = useState([]);
  const [replyBody, setReplyBody] = useState('');
  const [replying, setReplying] = useState(false);
  const replyPictures = useSupportPictures();
  const [whole, setWhole] = useState(null);     // the one picture of the thread that stands open: { id: the line's, i }

  const loadTickets = useCallback(async () => {
    if (!supabase) { setTickets([]); return; }
    setLoading(true); setError(null);
    try {
      const data = await callAccount({ action: 'list_my_tickets' });
      setTickets(Array.isArray(data?.tickets) ? data.tickets : []);
    } catch (e) {
      logged('list', e);
      setError(t('errors.ticketsLoadFail'));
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

  // a ticket whose words another part of the account has written ("Return this pack")
  useEffect(() => {
    const start = takeTicketStart();
    if (!start) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the words are taken once, as the page opens
    setCategory(start.category); setSubject(start.subject); setMessage(start.message); setView('create');
  }, []);

  const showThread = useCallback(async (ticket) => {
    setActive(ticket); setView('thread'); setEvents([]); setWhole(null); setError(null);
    setLoading(true);
    try {
      const data = await callAccount({ action: 'list_ticket_thread', ticketId: ticket.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (e) {
      logged('open', e);
      setError(t('errors.ticketLoadFail'));
    } finally {
      setLoading(false);
    }
  }, []);

  // The list, a new ticket and one ticket are screens of their own for the browser's Back (hooks/useScreenSteps.js). What is
  // typed in a new ticket stands when Back leaves it, and is there again on Forward.
  const screens = useScreenSteps('tickets', {
    at: view === 'thread' ? `thread:${active?.id}` : view,
    kept: false,
    show: (at) => {
      if (!at.startsWith('thread:')) { setError(null); setView(at); return true; }
      const ticket = tickets?.find((row) => `thread:${row.id}` === at);
      if (!ticket) return false;
      showThread(ticket);
      return true;
    },
  });
  const { go: goToScreen, back: backToScreen } = screens;
  const openThread = (ticket) => goToScreen(`thread:${ticket.id}`);

  const submitCreate = useCallback(async () => {
    if (!subject.trim() || !message.trim()) return;
    let sent = false; setCreating(true); setError(null);
    try {
      const links = {
        ...(settlementIdIn(settlementId) ? { settlement_id: settlementIdIn(settlementId) } : {}),
        ...(linkedOperatorMessageId ? { operator_message_id: linkedOperatorMessageId } : {}),
      };
      const metadata = {
        ...(typeof navigator !== 'undefined' ? { ua: navigator.userAgent } : {}),
        ...(linkedOperatorMessageId ? { operator_message_id: linkedOperatorMessageId } : {}),
      };
      await newPictures.send((pictures) => callAccount({
        action: 'create_ticket',
        subject: subject.trim(), message: message.trim(),
        category, priority, links,
        metadata, ...(pictures.length ? { pictures } : {}),
      })); usedTool('support', 'ticket_opened'); sent = true;
      setSubject(''); setMessage(''); setCategory('general'); setPriority('normal'); setSettlementId('');
      setLinkedOperatorMessageId(null);
      backToScreen('list');
      await loadTickets();
    } catch (e) {
      logged('create', e); if (!sent) usedTool('support', 'failed');
      setError(failure(e, 'errors.ticketCreateTooMany', 'errors.ticketCreateFail'));
    } finally {
      setCreating(false);
    }
  }, [subject, message, category, priority, settlementId, linkedOperatorMessageId, newPictures, loadTickets, backToScreen]);

  const submitReply = useCallback(async () => {
    if (!active || !replyBody.trim()) return;
    setReplying(true); setError(null);
    try {
      await replyPictures.send((pictures) => callAccount({ action: 'reply_ticket', ticketId: active.id, body: replyBody.trim(), ...(pictures.length ? { pictures } : {}) })); usedTool('support', 'ticket_answered');
      setReplyBody('');
    } catch (e) {
      logged('reply', e); usedTool('support', 'failed');
      setError(failure(e, 'errors.ticketReplyTooMany', 'errors.ticketReplyFail'));
      setReplying(false);
      return;
    }
    // The reply is sent: a thread that does not load again is its own failure, never the reply's.
    try {
      const data = await callAccount({ action: 'list_ticket_thread', ticketId: active.id });
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (e) {
      logged('open', e);
      setError(t('errors.ticketLoadFail'));
    } finally {
      setReplying(false);
    }
  }, [active, replyBody, replyPictures]);

  const inputStyle = { ...LINE_FIELD, width: '100%' };

  // The question Support points to, by the words it has on this page; an unknown one points nowhere (row 919).
  const linkedQuestion = active?.linked_faq ? tOptional(`accountFaq.${active.linked_faq}.q`) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR }}>
        <span style={{ ...PART_NAME, flex: 1 }}>
          Your tickets
        </span>
        {view === 'list' && (
          <>
            <Button variant="secondary" size="md" onClick={loadTickets}>
              Reload
            </Button>
            {/* "New ticket" is this part's one gold blot (the shared button's main action). */}
            <Button variant="primary" size="md" onClick={() => {
              setError(null); setLinkedOperatorMessageId(null);
              setSubject(''); setMessage(''); setCategory('general'); setPriority('normal'); setSettlementId(''); newPictures.clear();
              goToScreen('create');
            }}
             >
              New ticket
            </Button>
          </>
        )}
        {view !== 'list' && (
          <Button variant="ghost" size="sm" onClick={() => backToScreen('list')}
           >
            Back to tickets
          </Button>
        )}
      </div>

      <div style={{ fontSize: FS['14'], color: SECOND, lineHeight: 1.5 }}>
        Support answers here, and an email tells you when it has. You can also write to{' '}
        <a href={supportMailto()} style={{ color: 'inherit', textDecoration: 'underline' }}>
          {SUPPORT_EMAIL}
        </a>.
      </div>

      {error && (
        <div role="alert" style={{ fontSize: FS['14'], color: RED }}>
          {error}
        </div>
      )}

      {/* ── LIST ─────────────────────────────────────────────────────── */}
      {view === 'list' && (
        loading ? (
          <div style={{ textAlign: 'center', padding: SP.lg, color: BODY, fontSize: FS['14'] }}>Loading your tickets…</div>
        ) : tickets === null ? null : tickets.length === 0 ? (
          <div style={{ fontSize: FS['14'], color: SECOND, lineHeight: 1.5 }}>
            No tickets.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
            {tickets.map((ticket) => (
              <Button key={ticket.id} variant="ghost" size="md" fullWidth onClick={() => openThread(ticket)}
                style={{
                  justifyContent: 'flex-start', textAlign: 'left', gap: SP.sm,
                  // ACCOUNT SHEET 1: a row on the paper under a hairline, no box and no white ground.
                  padding: `${SP.sm + 2}px 0`, border: 0, borderTop: '1px solid var(--oc-ink-hairline)',
                  background: 'transparent', whiteSpace: 'normal',
                }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: FS['14'], color: BODY, fontFamily: sans }}>{ticket.ticket_number}</span>
                  <span style={{ display: 'block', fontSize: FS['14'], fontWeight: 600, color: INK, overflow: 'hidden', textOverflow: isMobile ? 'clip' : 'ellipsis', whiteSpace: isMobile ? 'normal' : 'nowrap' }}>
                    {subjectOf(ticket)}
                  </span>
                </span>
                <StatusPill status={ticket.status} />
              </Button>
            ))}
          </div>
        )
      )}

      {/* ── CREATE ───────────────────────────────────────────────────── */}
      {view === 'create' && (
        <div {...newPictures.form} style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          {linkedOperatorMessageId && (
            <div role="status" style={{ color: BODY, fontSize: FS['14'] }}>
              This ticket is about a message from SettlementForge.
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: SP.sm }}>
            <label htmlFor="ticket-category" style={{ flex: 1, maxWidth: isMobile ? 'none' : '16rem', fontSize: FS['14'], color: BODY, fontFamily: sans }}>
              Category
              <select id="ticket-category" value={category} onChange={(e) => setCategory(e.target.value)}
                style={{ ...inputStyle, marginTop: 2 }}>
                {CATEGORIES_DRAWN.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </label>
            <label htmlFor="ticket-priority" style={{ flex: 1, maxWidth: isMobile ? 'none' : '16rem', fontSize: FS['14'], color: BODY, fontFamily: sans }}>
              Priority
              <select id="ticket-priority" value={priority} onChange={(e) => setPriority(e.target.value)}
                style={{ ...inputStyle, marginTop: 2 }}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
            </label>
          </div>
          <Named name="Subject">
            {(id) => <input aria-labelledby={id} type="text" value={subject} onChange={(e) => setSubject(e.target.value)} style={inputStyle} />}
          </Named>
          <Named name="Message">
            {(id) => (
              <textarea aria-labelledby={id} value={message} onChange={(e) => setMessage(e.target.value)} rows={4}
                style={{ ...inputStyle, resize: 'vertical' }} />
            )}
          </Named>
          <PictureField held={newPictures} busy={creating} />
          <Named name="Link to the settlement (optional)">
            {(id) => <input aria-labelledby={id} type="text" value={settlementId} onChange={(e) => setSettlementId(e.target.value)} style={inputStyle} />}
          </Named>
          <Button variant="primary" size="md" busy={creating} style={{ alignSelf: 'flex-start' }}
            onClick={submitCreate} disabled={creating || newPictures.reading || !subject.trim() || !message.trim()}>
            {creating ? 'Creating your ticket…' : 'Create ticket'}
          </Button>
          <span style={{ fontSize: FS['14'], color: BODY }}>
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
              {subjectOf(active)}
            </span>
            <StatusPill status={active.status} />
          </div>

          {linkedQuestion && (
            <div style={{ fontSize: FS['14'], color: SECOND }}>
              Support points to a question above: “{linkedQuestion}”
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', maxHeight: whole ? undefined : 320, overflowY: 'auto' }}>{/* an open picture stands whole, so its thread is as long as it is */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: SP.md, color: BODY, fontSize: FS['14'] }}>Loading this ticket…</div>
            ) : events.map((ev) => {
              const fromAgent = ev.author_role && ev.author_role !== 'user';
              return (
                <div key={ev.id} style={{ padding: `${SP.sm}px 0`, borderTop: '1px solid var(--oc-ink-hairline)' }}>
                  <div style={{ fontSize: FS['14'], color: BODY, fontFamily: sans, marginBottom: 2 }}>
                    {ev.author_role === 'automatic' ? 'SettlementForge' : fromAgent ? 'Support' : 'You'}
                  </div>
                  <div style={{ fontSize: FS['14'], color: INK, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ev.kind === 'status_change' ? statusLine(ev.body) : ev.body}</div>
                  <SentPictures pictures={ev.pictures} open={whole?.id === ev.id ? whole.i : null} onOpen={(i) => setWhole(i === null ? null : { id: ev.id, i })} />
                </div>
              );
            })}
          </div>

          <div {...replyPictures.form} style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: BLOT_CLEAR, alignItems: isMobile ? 'stretch' : 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Named name="Your reply">
                {(id) => (
                  <textarea aria-labelledby={id} value={replyBody} onChange={(e) => setReplyBody(e.target.value)} rows={2}
                    style={{ ...inputStyle, resize: 'vertical' }} />
                )}
              </Named>
              <PictureField held={replyPictures} busy={replying} />
            </div>
            <Button variant="primary" size="md" busy={replying} fullWidth={isMobile}
              onClick={submitReply} disabled={replying || replyPictures.reading || !replyBody.trim()}>
              Reply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
