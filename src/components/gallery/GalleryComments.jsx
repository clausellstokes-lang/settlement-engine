import { useCallback, useEffect, useId, useState } from 'react'; import { usedTool } from '../../lib/usage.js';

import { supabase } from '../../lib/supabase.js';
import {
  addGalleryComment, deleteGalleryComment, fetchGalleryComments, } from '../../lib/gallery.js';
import {
  commentPageCursor, fetchGalleryCommentReplies, pinGalleryComment, replyToGalleryComment, unpinGalleryComment,
} from '../../lib/galleryCommentReplies.js';
import GalleryCommentLine from './GalleryCommentLine.jsx';
import {
  BODY, BORDER, CARD_ALT, FS, INK, MUTED, RED, SP, sans } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { checkCivility } from '../../lib/civility.js';
import { t } from '../../copy/index.js';
import DeleteConfirmation from '../DeleteConfirmation.jsx';
import { formatDate, REPORT_REASON_OPTIONS, REPORTS_GO, voteCountLabel } from './galleryUtils.js';
import { GALLERY_COMMENT_VOTES_ON } from '../../config/galleryCommentVotes.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { ActionLine } from '../organic/ActionLine.jsx';
import InkMark from '../primitives/InkMark.jsx';
import './galleryVisit.css';
import MakerLink from './MakerLink.jsx';

/**
 * CommentActions: AT EACH COMMENT'S END (GALLERY VISITOR 1; the twenty-first chair's X-5 point 2 (a)), "Report" as a line, and
 * the author's own "Delete" beside it; no menu. "Report" unfolds the same small form as before (ReportForm below: its reason,
 * its notes, "Send report"); for a signed-out reader its press opens the sign-in pop-up that exists (the owner's rule for an
 * action that needs an account). E-I keyboard rules hold: each is a real button with its name; Escape closes the form.
 */
function CommentActions({ comment, canReport, reporting, onToggleReport, onDelete, onSignIn }) {
  if (!canReport && !onSignIn && !comment.canDelete) return null;
  return (
    <div className="gv-comment__acts">
      {/* no one is offered to report their own words */}
      {(canReport || onSignIn) && !comment.canDelete && <ActionLine words="Report" onClick={() => (canReport ? onToggleReport() : onSignIn())} aria-expanded={canReport ? reporting : undefined} />}
      {comment.canDelete && <ActionLine words="Delete" className="gv-comment__delete" onClick={() => onDelete(comment.id)} />}
    </div>
  );
}

/**
 * ReportForm (POP-UPS 10, (g); the sign-in is the one pop-up the site keeps): the Report form UNFOLDS IN PLACE UNDER THE
 * COMMENT, in the page's flow, with no box, as a reply's ruled line does (it was drawn absolute over the page in its own box).
 * Its words, Escape, Cancel, Send report and its failure line unchanged.
 */
function ReportForm({ comment, onReport, onClose, onSent }) {
  const mobile = useIsMobile();
  const [reason, setReason] = useState('unsafe_content');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const reasonId = useId();
  const notesId = useId();
  const label = { fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, color: INK, fontFamily: sans };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const field = { border: `1px solid ${BORDER}`, background: CARD_ALT, color: INK, fontFamily: sans, fontSize: FS.sm, padding: '6px 8px' };

  const submitReport = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr(null);
    try { await onReport(comment.id, reason, body); setBody(''); onClose(); onSent(); }
    catch { setErr(t('errors.reportSendFail')); setBusy(false); }
  };

  return (
    <form onSubmit={submitReport} className="gv-comments__write gv-comments__write--reply" aria-label="Report comment">
      {/* THE SETTLEMENT'S OWN REPORT FORM (row 250): its heading, its printed "Notes", and where a report goes */}
      <h3 style={{ margin: 0, color: INK, fontFamily: sans, fontSize: FS.lg, fontWeight: 950 }}>Report comment</h3>
      {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id */}
      <label htmlFor={reasonId} style={label}>Reason</label>
      <select id={reasonId} value={reason} onChange={e => setReason(e.target.value)} style={field}>
        {REPORT_REASON_OPTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id */}
      <label htmlFor={notesId} style={label}>Notes</label>
      <textarea id={notesId} aria-label="Notes" value={body} onChange={e => setBody(e.target.value)} rows={3} maxLength={2000}
        style={{ ...field, resize: 'vertical' }} />
      <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.45 }}>{REPORTS_GO}</p>
      {err && <p role="alert" style={{ margin: 0, color: RED, fontSize: proseFontSize(FS.xs, mobile), fontFamily: sans }}>{err}</p>}
      <div style={{ display: 'flex', gap: SP.sm, justifyContent: 'flex-end' }}>
        <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" variant="primary" size="sm" busy={busy}>Send report</Button>
      </div>
    </form>
  );
}

/** What a comment or reply not posted says: the hour's limit by its own name (row 241), a pause by its ticket (263), anything else its own line (`own`). */
const postFailWords = (err, own) => {
  const said = String(err?.message || '');
  const ticket = /can't comment until your ticket (SF-\d+) is resolved/.exec(said)?.[1];
  if (ticket) return t('errors.commentPaused', { ticket });
  return /commenting too quickly/i.test(said) ? t('errors.commentTooMany') : own;
};
/** A label the page prints that is a public name, so a reply may start with it (not "A DM", not "Creator"). */
const NAMEABLE = /^[A-Za-z0-9_]{3,24}$/;
const nameable = (label) => typeof label === 'string' && NAMEABLE.test(label) && label !== 'Creator';
/** The name a thread or a pinned reply is headed by: a tombstone shows none, so "A DM". */
const shownName = (comment) => (comment.moderated || !comment.authorLabel ? 'A DM' : comment.authorLabel);
const byId = (rows) => {
  const seen = new Set();
  return rows.filter((r) => (seen.has(r.id) ? false : (seen.add(r.id), true)));
};

/**
 * THE COMMENTS ON THE PAPER (GALLERY VISITOR 1; the owner's words of 2026-12-15, "comments have no text box, they are just on the
 * paper" and "if they are not signed in, there should be a sign in to comment next to the section title"; X-5 point 2 (a)): no box
 * round the list or round a comment, a hairline between two comments; signed out, "Sign in to comment" beside the title opens the
 * sign-in pop-up that exists; signed in, one ruled line to write on and "Post comment". `id` is the section's address (the box's
 * last "Jump to" entry points at it); `onSignIn` is the host's press that opens the sign-in pop-up.
 *
 * REPLIES, @NAMES, THE ORDER, THE PIN AND THE PAGES (COMMUNITY REPLIES 1, R2; the owner's words of 2026-12-16 and the chair's
 * ruling of 08:35 UTC, its orders of 09:25, 09:35 and 10:03 UTC, the word table approved at 10:44 UTC; migration 221 holds every
 * rule): ONE LEVEL, each comment's replies indented under it by a thin ink rule, oldest first; "Reply" on every comment and reply
 * opens a ruled line under it that starts with the @name of the one answered (none for "A DM"); typing @ offers the page's names
 * (GalleryCommentLine). The order is "Top" first ("Newest" the other), offered only while likes are on. The maker (`isMaker`, the
 * host's own knowledge; the server checks again) may "Pin" one comment or reply: it stands first, headed "Pinned" (a reply also
 * "Reply to {name}") and keeps its place in its thread. 20 comments a page, "Show more comments" at the list's foot; each with its
 * first 20 replies, "Show more replies" at a thread's foot. A failure, and a result that would not be seen, is one plain line
 * beside the line, the comment, the thread or the press it belongs to (`said`). `closed` is the one sentence that stands for the
 * field, the button, the counter and "No comments yet." where no comment is taken. The heading counts comments and replies together, from the stored
 * count. On a phone, Like, Reply and Report stand under the words.
 */
export default function GalleryComments({ dossier, auth, onCountChange, id = undefined, onSignIn = null, isMaker = false, closed = null }) {
  const mobile = useIsMobile();
  const signIn = () => onSignIn?.();
  const dossierId = dossier?.id || null;
  const [order, setOrder] = useState('top');
  const [tops, setTops] = useState([]);
  const [pinnedReply, setPinnedReply] = useState(null);
  const [threads, setThreads] = useState({});
  const [threadCounts, setThreadCounts] = useState({});
  const [nextAfter, setNextAfter] = useState(null);
  const [moreBusy, setMoreBusy] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [busy, setBusy] = useState(false);
  // What one press said, and where: `at` is the place ('write', a reply line's key, a comment's place and id, a thread, 'more').
  const [said, setSaid] = useState(/** @type {{ at: string, words: string, failed: boolean } | null} */ (null));
  const failAt = (at, words) => setSaid({ at, words, failed: true });
  const tellAt = (at, words) => setSaid({ at, words, failed: false });
  const [commentsLoading, setCommentsLoading] = useState(() => !!dossierId);
  const [loadError, setLoadError] = useState(null);
  const [replyOpen, setReplyOpen] = useState(null);
  const [replyText, setReplyText] = useState('');
  // Which comment's inline delete-confirmation is open. A one-click danger
  // button on an irreversible action is the exact case DeleteConfirmation guards
  // everywhere else in the app (P10 / P11 cross-surface consistency).
  const [confirmingId, setConfirmingId] = useState(null);
  // Which comment's Report form is unfolded under it ((g): in the page's flow, as a reply's line).
  const [reportingId, setReportingId] = useState(null);
  const closeReport = useCallback(() => setReportingId(null), []);

  // THE COUNT (the chair's ruling (d)): comments and replies together. The stored count the bar prints is read once a settlement
  // and moved by this reader's own posts and deletes; with none stored, what is loaded.
  const storedOf = (d) => (d?.commentCount == null || !Number.isFinite(Number(d.commentCount)) ? null : Number(d.commentCount));
  const [base, setBase] = useState(() => ({ id: dossierId, n: storedOf(dossier) }));
  const [delta, setDelta] = useState(0);
  if (base.id !== dossierId) { setBase({ id: dossierId, n: storedOf(dossier) }); setDelta(0); }
  const loadedCount = tops.length + Object.values(threads).reduce((n, list) => n + list.length, 0);
  const count = base.n == null ? loadedCount : Math.max(0, base.n + delta);
  useEffect(() => { onCountChange?.(count); }, [count, onCountChange]);

  const ingest = useCallback((rows, append) => {
    const newTops = rows.filter((r) => !r.replyToId);
    const newReplies = rows.filter((r) => !!r.replyToId && !r.isPinned);
    const head = rows.find((r) => !!r.replyToId && r.isPinned) || null;
    if (!append) setPinnedReply(head);
    setTops((prev) => byId(append ? [...prev, ...newTops] : newTops));
    setThreadCounts((prev) => {
      const next = append ? { ...prev } : {};
      for (const t of newTops) next[t.id] = Number(t.replyCount) || 0;
      return next;
    });
    setThreads((prev) => {
      const next = append ? { ...prev } : {};
      for (const r of newReplies) next[r.threadId] = byId([...(next[r.threadId] || []), r]);
      return next;
    });
  }, []);

  // Also the list read again after a press that did what it said: a read that fails then is the list's failure, never the press's.
  const loadFirst = useCallback(async () => {
    if (!dossierId) return;
    /** @type {any[]} */ let rows;
    try { rows = await fetchGalleryComments(dossierId, { order, after: null }); } catch { setLoadError(t('errors.commentsReadFail')); return; }
    setLoadError(null);
    setNextAfter(commentPageCursor(rows));
    ingest(rows, false);
  }, [dossierId, ingest, order]);

  useEffect(() => {
    let cancelled = false;
    if (!dossierId) return () => {};
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dossier identity begins a new request
    setCommentsLoading(true);
    setLoadError(null);
    fetchGalleryComments(dossierId, { order, after: null })
      .then((rows) => {
        if (cancelled) return;
        setNextAfter(commentPageCursor(rows));
        ingest(rows, false);
      })
      .catch(() => {
        if (!cancelled) setLoadError(t('errors.commentsReadFail'));
      })
      .finally(() => {
        if (!cancelled) setCommentsLoading(false);
      });
    return () => { cancelled = true; };
  }, [dossierId, ingest, order]);

  const showMoreComments = async () => {
    if (!nextAfter || moreBusy) return;
    setMoreBusy(true);
    setSaid(null);
    try {
      const rows = await fetchGalleryComments(dossierId, { order, after: nextAfter });
      setNextAfter(commentPageCursor(rows));
      ingest(rows, true);
    } catch {
      failAt('more', t('errors.commentsMoreFail'));
    } finally {
      setMoreBusy(false);
    }
  };

  const showMoreReplies = async (threadId) => {
    const shown = threads[threadId] || [];
    const last = shown.at(-1);
    setSaid(null);
    try {
      const { replies } = await fetchGalleryCommentReplies(threadId, last ? { createdAt: last.createdAt, id: last.id } : null);
      setThreads((prev) => ({ ...prev, [threadId]: byId([...(prev[threadId] || []), ...replies]) }));
    } catch {
      failAt(`thread:${threadId}`, t('errors.commentsMoreFail'));
    }
  };

  // A thread read again from its start once the reader replies in it (the new reply is its newest).
  const reloadThread = async (threadId) => {
    let after = null;
    let all = [];
    for (let i = 0; i < 50; i += 1) {
      const { replies, nextAfter: more } = await fetchGalleryCommentReplies(threadId, after);
      all = byId([...all, ...replies]);
      if (!more) break;
      after = more;
    }
    setThreads((prev) => ({ ...prev, [threadId]: all }));
    setThreadCounts((prev) => ({ ...prev, [threadId]: Math.max(all.length, (prev[threadId] || 0) + 1) }));
  };

  const submit = async () => {
    if (!auth?.user || !commentText.trim() || busy) return;

    // THE CIVILITY GUARD, BLOCK MODE (DESIGN_PROFILE_IMAGE.md §9). A comment is
    // an AUTHORED-PUBLIC field — written FOR the public — so the gate is the
    // entry: the text is simply not posted, and NOTHING ELSE happens. No strike,
    // no lockout, no shadow penalty, no record. The author edits and posts again.
    //
    // This is the CLIENT mirror and it is a courtesy, not the law: the same
    // check runs server-side in add_gallery_comment (migration 195), so a
    // bypassed client is refused there. Both mirrors read one shared vector file.
    if (checkCivility(commentText).blocked) {
      failAt('write', t('errors.civilityComment')); usedTool('comments', 'refused');
      return;
    }

    let posted = false; setBusy(true);
    setSaid(null);
    try {
      await addGalleryComment(dossierId, commentText); usedTool('comments', 'posted'); posted = true;
      setCommentText('');
      setDelta((d) => d + 1);
      await loadFirst();
    } catch (err) {
      if (!posted) usedTool('comments', 'failed'); failAt('write', postFailWords(err, t('errors.commentPostFail')));
    } finally {
      setBusy(false);
    }
  };

  const openReply = (comment, place) => {
    if (!auth?.user) { signIn(); return; }
    setReplyOpen({ key: `${place}:${comment.id}`, id: comment.id, threadId: comment.threadId || comment.id });
    setReplyText(!comment.moderated && nameable(comment.authorLabel) ? `@${comment.authorLabel} ` : '');
    setSaid(null);
  };

  const submitReply = async () => {
    if (!auth?.user || !replyOpen || !replyText.trim() || busy) return;
    const at = `reply:${replyOpen.key}`;
    if (checkCivility(replyText).blocked) {
      failAt(at, t('errors.civilityComment')); usedTool('comments', 'refused');
      return;
    }
    setBusy(true);
    setSaid(null);
    try {
      await replyToGalleryComment(replyOpen.id, replyText); usedTool('comments', 'replied');
      const threadId = replyOpen.threadId;
      setReplyOpen(null);
      setReplyText('');
      setDelta((d) => d + 1);
      // posted: a thread that cannot be read again is told as that, or the reader writes the reply a second time
      try { await reloadThread(threadId); } catch { tellAt(`thread:${threadId}`, t('errors.replyUnread')); }
    } catch (err) {
      failAt(at, postFailWords(err, t('errors.replyPostFail'))); usedTool('comments', 'failed');
    } finally {
      setBusy(false);
    }
  };

  /** The replies that leave the page with a comment that is deleted. */
  const repliesOf = (commentId) => Math.max(threadCounts[commentId] || 0, (threads[commentId] || []).length);

  const remove = async (commentId, at) => {
    let gone = false; setBusy(true);
    setSaid(null);
    try {
      await deleteGalleryComment(commentId); usedTool('comments', 'deleted'); gone = true;
      setConfirmingId(null);
      setDelta((d) => d - 1 - repliesOf(commentId));
      await loadFirst();
    } catch {
      if (!gone) usedTool('comments', 'failed'); failAt(at, t('errors.commentDeleteFail'));
    } finally {
      setBusy(false);
    }
  };

  const setPin = async (comment, on, at) => {
    if (busy) return;
    let moved = false; setBusy(true);
    setSaid(null);
    try {
      if (on) await pinGalleryComment(comment.id); else await unpinGalleryComment(comment.id); usedTool('comments', on ? 'pinned' : 'unpinned'); moved = true;
      await loadFirst();
    } catch {
      if (!moved) usedTool('comments', 'failed'); failAt(at, on ? 'The comment was not pinned. Try again.' : 'The comment is still pinned. Try again.');
    } finally {
      setBusy(false);
    }
  };

  // A COMMENT'S UP VOTE (unit 2), behind its one switch (config/galleryCommentVotes.js): while it is off nothing is read, written
  // or drawn. One up arrow and its count on each live comment; a second press takes the vote back; no down vote. Signed out, the
  // press opens the sign-in pop-up. Called inline, as the report below is (gallery.js is at its line cap). A reply's like follows
  // the same switch, unchanged.
  const [votes, setVotes] = useState({});
  const [voteBusy, setVoteBusy] = useState(null);
  const signedInId = auth?.user?.id ?? null;
  useEffect(() => {
    if (!GALLERY_COMMENT_VOTES_ON || !dossierId) return () => {};
    let cancelled = false;
    supabase.rpc('get_gallery_comment_votes', { target_settlement_id: dossierId }).then(({ data, error: vErr }) => {
      if (cancelled || vErr) return;
      setVotes(Object.fromEntries((data || []).map(r => [r.comment_id, { count: Number(r.vote_count) || 0, voted: !!r.voted }])));
    });
    return () => { cancelled = true; };
  }, [dossierId, signedInId]);
  const voteOn = async (commentId, at) => {
    if (!auth?.user) { onSignIn?.(); return; }
    if (voteBusy) return;
    setVoteBusy(commentId);
    setSaid(null);
    try {
      const { data, error: vErr } = await supabase.rpc('toggle_gallery_comment_vote', { target_comment_id: commentId });
      if (vErr) throw new Error(vErr.message || 'Your like was not saved. Try again.');
      usedTool('comments', 'liked'); const row = Array.isArray(data) ? data[0] : data;
      setVotes(v => ({ ...v, [commentId]: { count: Number(row?.vote_count) || 0, voted: !!row?.voted } }));
    } catch {
      failAt(at, t('errors.commentLikeFail')); usedTool('comments', 'failed');
    } finally {
      setVoteBusy(null);
    }
  };
  const voteOf = (comment, at) => {
    if (!GALLERY_COMMENT_VOTES_ON) return null;
    const v = votes[comment.id] || { count: 0, voted: false };
    const name = auth?.user ? (v.voted ? 'Remove like' : 'Like') : 'Sign in to like';
    return (
      <span className={v.voted ? 'gv-comment__vote gv-comment__vote--on' : 'gv-comment__vote'}>
        <ActionLine words={<InkMark kind="thumb" />} state={String(v.count)} aria-pressed={v.voted}
          aria-label={`${name} (${voteCountLabel(v.count)})`} disabled={voteBusy === comment.id} onClick={() => voteOn(comment.id, at)} />
      </span>
    );
  };

  // Report a comment to the moderation queue (169 RPC, called inline — gallery.js
  // is at its line cap). Throws on failure so the kebab's report form surfaces it.
  const reportComment = useCallback(async (commentId, reason, body) => {
    const { error: rErr } = await supabase.rpc('report_gallery_comment', {
      target_comment_id: commentId, report_reason: reason, report_body: body,
    });
    usedTool('comments', rErr ? 'failed' : 'reported'); if (rErr) throw new Error(rErr.message || t('errors.reportSendFail'));
  }, []);

  /** The one line said at a place: a failure in the alert lines' ink, a result in the body's. */
  const lineAt = (at) => (said?.at === at ? (
    <p role={said.failed ? 'alert' : 'status'} className={said.failed ? 'gv-fail' : 'gv-told'}>{said.words}</p>
  ) : null);

  const replyLine = (key) => (replyOpen?.key === key ? (
    <div className="gv-comments__write gv-comments__write--reply">
      <GalleryCommentLine value={replyText} onChange={setReplyText} dossierId={dossierId} placeholder="Add a reply" focusOnOpen />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="primary" size="md" onClick={submitReply} busy={busy} disabled={busy || !replyText.trim()}>Post reply</Button>
        <Button variant="secondary" size="md" onClick={() => { setReplyOpen(null); setReplyText(''); }} disabled={busy}>Cancel</Button>
      </div>
      {lineAt(`reply:${key}`)}
    </div>
  ) : null);

  const renderComment = (comment, place) => {
    if (comment.moderated) {
      // Moderation TOMBSTONE (172): stays in place; the original body + author
      // never reach the client. Distinct from an author delete (which is hidden).
      return (
        <article aria-label="Removed comment">
          <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: mobile ? FS.sm : FS['14'] }}>Removed by moderation.</p>
        </article>
      );
    }
    const at = `${place}:${comment.id}`;
    const replies = repliesOf(comment.id);
    const actions = confirmingId !== comment.id && (
      <CommentActions comment={comment} canReport={!!auth?.user} reporting={reportingId === comment.id}
        onToggleReport={() => setReportingId((r) => (r === comment.id ? null : comment.id))}
        onDelete={(cid) => { setReportingId(null); setConfirmingId(cid); }} onSignIn={signIn} />
    );
    const headed = place === 'head' || (comment.isPinned && !comment.replyToId);
    return (
      <article style={{ display: 'grid', gap: 6 }}>
        {headed && (
          <p className="gv-comment__pinned">
            <span>Pinned</span>
            {/* MAKERS 1 (d): a posted reply's head, the replied-to person's served public name alone one link (the chair's ruling) */}
            {place === 'head' && <span className="gv-comment__answering">Reply to <MakerLink name={comment.answeringLabel || 'A DM'} /></span>}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ color: INK, fontFamily: sans, fontSize: mobile ? chromeFontSize(FS.xs, mobile) : FS['14'], fontWeight: 950 }}>
            {/* MAKERS 1 (d): the commenter's public name, one link ("A DM" and "Creator" stay words) */}
            {comment.moderated ? comment.authorLabel : <MakerLink name={comment.authorLabel} />}
          </span>
          {comment.isMaker && <span style={{ color: BODY, fontFamily: sans, fontSize: mobile ? chromeFontSize(FS.xs, mobile) : FS['14'], fontWeight: 600 }}>Maker</span>}
          {/* Date is read-content (a reader parses it), so BODY (AA), not the
              chrome-only MUTED; de-emphasized by weight, not a sub-AA hue. */}
          <span style={{ color: BODY, fontFamily: sans, fontSize: mobile ? chromeFontSize(FS.xs, mobile) : FS['14'], fontWeight: 600 }}>
            {formatDate(comment.createdAt)}
          </span>
          {/* (40) "Report" and the author's "Delete" at the right end of the name-and-date line, in the date's ink (at the desk) */}
          {!mobile && actions}
        </div>
        {/* (40) the comment's own words at the floor for pressed words (14 px), so no press beside them is larger */}
        <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: FS['14'], lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
          {comment.body}
        </p>
        {/* Like and Reply under the words (the maker's Pin beside them); on a phone, Report and Delete follow (the ruling (e)) */}
        <div className="gv-comment__foot">
          {voteOf(comment, at)}
          <ActionLine words="Reply" onClick={() => openReply(comment, place)} />
          {isMaker && auth?.user && (
            <ActionLine words={comment.isPinned ? 'Unpin' : 'Pin'} disabled={busy} onClick={() => setPin(comment, !comment.isPinned, at)} />
          )}
          {mobile && actions}
        </div>
        {auth?.user && reportingId === comment.id && confirmingId !== comment.id && (
          <ReportForm comment={comment} onReport={reportComment} onClose={closeReport} onSent={() => tellAt(at, 'Report sent.')} />
        )}
        {comment.canDelete && confirmingId === comment.id && (
          <DeleteConfirmation
            entityName="this comment"
            quoted={false}
            confirmLabel="Delete comment"
            details={`This removes the comment${replies > 0 ? ' and its replies' : ''} for every reader. It cannot be undone.`}
            onConfirm={() => remove(comment.id, at)}
            onCancel={() => setConfirmingId(null)}
          />
        )}
        {lineAt(at)}
      </article>
    );
  };

  const empty = tops.length === 0 && !pinnedReply;

  return (
    <section id={id} className="gv-comments" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="gv-comments__head">
        <h2 id={id ? `${id}-title` : undefined} className="gv-comments__title">Comments</h2>
        {count > 0 && <span className="gv-comments__count">{count}</span>}
        {GALLERY_COMMENT_VOTES_ON && (
          <span className="gv-comments__order">
            <ActionLine words="Top" aria-pressed={order === 'top'} onClick={() => setOrder('top')} />
            <ActionLine words="Newest" aria-pressed={order === 'newest'} onClick={() => setOrder('newest')} />
          </span>
        )}
        {!auth?.user && onSignIn && !closed && <ActionLine words="Sign in to comment" onClick={signIn} />}
      </div>
      {closed && <p className="gv-comments__empty">{closed}</p>}
      {auth?.user && !closed && (
        <div className="gv-comments__write">
          <GalleryCommentLine value={commentText} onChange={setCommentText} dossierId={dossierId} placeholder="Add a public comment" />
          {/* the count plain, at the right end under the line, as on Sharing */}
          <span className="gv-comments__left">{`${commentText.length.toLocaleString('en-GB')} / 2,000`}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              size="md"
              onClick={submit}
              busy={busy}
              disabled={busy || !commentText.trim()}
            >
              {busy ? 'Posting…' : 'Post comment'}
            </Button>
          </div>
          {lineAt('write')}
        </div>
      )}
      {loadError && <p role="alert" className="gv-fail">{loadError}</p>}
      {commentsLoading && (
        <div role="status" style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>
          Loading comments…
        </div>
      )}
      {!commentsLoading && !loadError && (empty ? (
        !closed && <p className="gv-comments__empty">No comments yet.</p>
      ) : (
        <>
          <ol className="gv-comments__list">
            {pinnedReply && (
              <li key={`head:${pinnedReply.id}`} className="gv-comment gv-comment--pinned">
                {renderComment(pinnedReply, 'head')}
                {replyLine(`head:${pinnedReply.id}`)}
              </li>
            )}
            {tops.map((top) => {
              const replies = threads[top.id] || [];
              const more = replies.length < (threadCounts[top.id] || 0);
              return (
                <li key={top.id} className="gv-comment">
                  {renderComment(top, 'row')}
                  {replyLine(`row:${top.id}`)}
                  {(replies.length > 0 || more) && (
                    <ol className="gv-comment__replies" aria-label={`Replies to ${shownName(top)}`}>
                      {replies.map((r) => (
                        <li key={r.id} className="gv-comment gv-comment--reply">
                          {renderComment(r, 'row')}
                          {replyLine(`row:${r.id}`)}
                        </li>
                      ))}
                      {more && (
                        <li className="gv-comment__more">
                          <ActionLine words="Show more replies" onClick={() => showMoreReplies(top.id)} />
                        </li>
                      )}
                    </ol>
                  )}
                  {lineAt(`thread:${top.id}`)}
                </li>
              );
            })}
          </ol>
          {nextAfter && (
            <div className="gv-comments__more">
              <ActionLine words="Show more comments" disabled={moreBusy} onClick={showMoreComments} />
              {lineAt('more')}
            </div>
          )}
        </>
      ))}
    </section>
  );
}
