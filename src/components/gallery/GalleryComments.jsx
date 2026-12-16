import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { supabase } from '../../lib/supabase.js';
import {
  addGalleryComment, deleteGalleryComment, fetchGalleryComments, } from '../../lib/gallery.js';
import {
  BODY, BORDER, CARD, CARD_ALT, FS, INK, MUTED, RED, RED_BG, SP, sans } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { checkCivility } from '../../lib/civility.js';
import { t } from '../../copy/index.js';
import DeleteConfirmation from '../DeleteConfirmation.jsx';
import { formatDate, REPORT_REASON_OPTIONS, voteCountLabel } from './galleryUtils.js';
import { GALLERY_COMMENT_VOTES_ON } from '../../config/galleryCommentVotes.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { ActionLine } from '../organic/ActionLine.jsx';
import InkMark from '../primitives/InkMark.jsx';
import './galleryVisit.css';

/**
 * CommentActions: AT EACH COMMENT'S END (GALLERY VISITOR 1; the twenty-first chair's X-5 point 2 (a)), "Report" as a line, and
 * the author's own "Delete" beside it; no menu. "Report" opens the same small form as before (its reason, its notes, "Send
 * report"); for a signed-out reader its press opens the sign-in pop-up that exists (the owner's rule for an action that needs an
 * account). E-I keyboard rules hold: each is a real button with its name; Escape closes the form.
 */
function CommentActions({ comment, canReport, onDelete, onReport, onSignIn }) {
  const mobile = useIsMobile();
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState('unsafe_content');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const rootRef = useRef(null);
  const reasonId = useId();

  useEffect(() => {
    if (!reporting) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setReporting(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [reporting]);

  if (!canReport && !onSignIn && !comment.canDelete) return null;
  const field = { border: `1px solid ${BORDER}`, background: CARD_ALT, color: INK, fontFamily: sans, fontSize: FS.sm, padding: '6px 8px' };

  const submitReport = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr(null);
    try { await onReport(comment.id, reason, body); setReporting(false); setBody(''); }
    catch (e2) { setErr(e2?.message || 'Report could not be sent.'); }
    finally { setBusy(false); }
  };

  return (
    <div ref={rootRef} className="gv-comment__acts">
      {(canReport || onSignIn) && <ActionLine words="Report" onClick={() => (canReport ? setReporting((r) => !r) : onSignIn())} aria-expanded={canReport ? reporting : undefined} />}
      {comment.canDelete && <ActionLine words="Delete" className="gv-comment__delete" onClick={() => { setReporting(false); onDelete(comment.id); }} />}
      {reporting && (
        <form onSubmit={submitReport} style={{ position: 'absolute', right: 0, top: '100%', zIndex: 6, background: CARD, border: `1px solid ${BORDER}`, padding: SP.sm, width: 260, display: 'grid', gap: SP.sm }}>
          {/* eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id */}
          <label htmlFor={reasonId} style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, color: INK, fontFamily: sans }}>Reason</label>
          <select id={reasonId} value={reason} onChange={e => setReason(e.target.value)} style={field}>
            {REPORT_REASON_OPTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <textarea aria-label="Report notes" value={body} onChange={e => setBody(e.target.value)} rows={3} maxLength={2000}
            placeholder="Notes" style={{ ...field, resize: 'vertical' }} />
          {err && <p role="alert" style={{ margin: 0, color: RED, fontSize: proseFontSize(FS.xs, mobile), fontFamily: sans }}>{err}</p>}
          <div style={{ display: 'flex', gap: SP.sm, justifyContent: 'flex-end' }}>
            <Button variant="secondary" size="sm" onClick={() => setReporting(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" variant="primary" size="sm" busy={busy}>Send report</Button>
          </div>
        </form>
      )}
    </div>
  );
}

/**
 * THE COMMENTS ON THE PAPER (GALLERY VISITOR 1; the owner's words of 2026-12-15, "comments have no text box, they are just on the
 * paper" and "if they are not signed in, there should be a sign in to comment next to the section title"; X-5 point 2 (a)): no box
 * round the list or round a comment, a hairline between two comments; signed out, "Sign in to comment" beside the title opens the
 * sign-in pop-up that exists; signed in, one ruled line to write on and "Post comment". `id` is the section's address (the box's
 * last "Jump to" entry points at it); `onSignIn` is the host's press that opens the sign-in pop-up. What a comment prints is what it
 * printed.
 */
export default function GalleryComments({ dossier, auth, onCountChange, id = undefined, onSignIn = null }) {
  const mobile = useIsMobile();
  const signIn = () => onSignIn?.();
  const dossierId = dossier?.id || null;
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [commentsLoading, setCommentsLoading] = useState(() => !!dossierId);
  const [loadError, setLoadError] = useState(null);
  // Which comment's inline delete-confirmation is open. A one-click danger
  // button on an irreversible action is the exact case DeleteConfirmation guards
  // everywhere else in the app (P10 / P11 cross-surface consistency).
  const [confirmingId, setConfirmingId] = useState(null);

  const applyRows = useCallback((rows) => {
    setComments(rows);
    onCountChange?.(rows.length);
  }, [onCountChange]);

  const reload = useCallback(async () => {
    if (!dossierId) return;
    const rows = await fetchGalleryComments(dossierId);
    setLoadError(null);
    applyRows(rows);
  }, [applyRows, dossierId]);

  useEffect(() => {
    let cancelled = false;
    if (!dossierId) return () => {};
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dossier identity begins a new request
    setCommentsLoading(true);
    setLoadError(null);
    fetchGalleryComments(dossierId)
      .then(rows => {
        if (!cancelled) applyRows(rows);
      })
      .catch(err => {
        if (!cancelled) setLoadError(err?.message || 'Comments could not be loaded.');
      })
      .finally(() => {
        if (!cancelled) setCommentsLoading(false);
      });
    return () => { cancelled = true; };
  }, [applyRows, dossierId]);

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
      setError(t('errors.civilityComment'));
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await addGalleryComment(dossierId, commentText);
      setCommentText('');
      await reload();
    } catch (err) {
      setError(err?.message || 'Comment could not be posted.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (commentId) => {
    setBusy(true);
    setError(null);
    try {
      await deleteGalleryComment(commentId);
      setConfirmingId(null);
      await reload();
    } catch (err) {
      setError(err?.message || 'Comment could not be deleted.');
    } finally {
      setBusy(false);
    }
  };

  // A COMMENT'S UP VOTE (unit 2), behind its one switch (config/galleryCommentVotes.js): while it is off nothing is read, written
  // or drawn. One up arrow and its count on each live comment; a second press takes the vote back; no down vote. Signed out, the
  // press opens the sign-in pop-up. Called inline, as the report below is (gallery.js is at its line cap).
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
  const voteOn = async (commentId) => {
    if (!auth?.user) { onSignIn?.(); return; }
    if (voteBusy) return;
    setVoteBusy(commentId);
    try {
      const { data, error: vErr } = await supabase.rpc('toggle_gallery_comment_vote', { target_comment_id: commentId });
      if (vErr) throw new Error(vErr.message || 'Your like could not be saved.');
      const row = Array.isArray(data) ? data[0] : data;
      setVotes(v => ({ ...v, [commentId]: { count: Number(row?.vote_count) || 0, voted: !!row?.voted } }));
    } catch (err) {
      setError(err?.message || 'Your like could not be saved.');
    } finally {
      setVoteBusy(null);
    }
  };
  const voteOf = (comment) => {
    if (!GALLERY_COMMENT_VOTES_ON) return null;
    const v = votes[comment.id] || { count: 0, voted: false };
    const name = auth?.user ? (v.voted ? 'Remove like' : 'Like') : 'Sign in to like';
    return (
      <span className={v.voted ? 'gv-comment__vote gv-comment__vote--on' : 'gv-comment__vote'}>
        <ActionLine words={<InkMark kind="thumb" />} state={String(v.count)} aria-pressed={v.voted}
          aria-label={`${name} (${voteCountLabel(v.count)})`} disabled={voteBusy === comment.id} onClick={() => voteOn(comment.id)} />
      </span>
    );
  };

  // Report a comment to the moderation queue (169 RPC, called inline — gallery.js
  // is at its line cap). Throws on failure so the kebab's report form surfaces it.
  const reportComment = useCallback(async (commentId, reason, body) => {
    const { error: rErr } = await supabase.rpc('report_gallery_comment', {
      target_comment_id: commentId, report_reason: reason, report_body: body,
    });
    if (rErr) throw new Error(rErr.message || 'Report failed');
  }, []);

  return (
    <section id={id} className="gv-comments" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="gv-comments__head">
        <h2 id={id ? `${id}-title` : undefined} className="gv-comments__title">Comments</h2>
        <span className="gv-comments__count">{comments.length}</span>
        {!auth?.user && onSignIn && <ActionLine words="Sign in to comment" onClick={signIn} />}
      </div>
      {auth?.user && (
        <div className="gv-comments__write">
          <textarea
            className="gv-comments__line"
            value={commentText}
            onChange={event => setCommentText(event.target.value)}
            rows={1}
            maxLength={2000}
            placeholder="Add a public comment"
            aria-label="Add a public comment"
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              size="md"
              onClick={submit}
              busy={busy}
              disabled={busy || !commentText.trim()}
            >
              {busy ? 'Posting...' : 'Post comment'}
            </Button>
            <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 750 }}>
              {commentText.length}/2000
            </span>
          </div>
        </div>
      )}
      {(error || loadError) && (
        <div
          role="alert"
          style={{
            border: `1px solid ${RED}`,
            background: RED_BG,
            color: RED,
            padding: SP.sm,
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
            fontWeight: 850,
          }}
        >
          {[error, loadError].filter(Boolean).join(' ')}
        </div>
      )}
      {commentsLoading && (
        <div role="status" style={{ color: MUTED, fontFamily: sans, fontSize: FS.sm }}>
          Loading comments…
        </div>
      )}
      {!commentsLoading && !loadError && (comments.length === 0 ? (
        <p className="gv-comments__empty">No comments yet.</p>
      ) : (
        <ol className="gv-comments__list">
          {comments.map(comment => (comment.moderated ? (
            // Moderation TOMBSTONE (172): stays in place; the original body + author
            // never reach the client. Distinct from an author delete (which is hidden).
            <li key={comment.id} className="gv-comment">
              <article aria-label="Removed comment">
                <p style={{ margin: 0, color: MUTED, fontFamily: sans, fontSize: FS.sm, fontStyle: 'italic' }}>
                  This comment was removed by moderation.
                </p>
              </article>
            </li>
          ) : (
            <li key={comment.id} className="gv-comment">
              <article style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 950 }}>
                    {comment.authorLabel}
                  </span>
                  {/* Date is read-content (a reader parses it), so BODY (AA), not the
                      chrome-only MUTED; de-emphasized by weight, not a sub-AA hue. */}
                  <span style={{ color: BODY, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 600 }}>
                    {formatDate(comment.createdAt)}
                  </span>
                  {/* (40) "Report" and the author's "Delete" at the right end of the name-and-date line, in the date's ink */}
                  {confirmingId !== comment.id && (
                    <CommentActions
                      comment={comment}
                      canReport={!!auth?.user}
                      onDelete={setConfirmingId}
                      onReport={reportComment}
                      onSignIn={signIn}
                    />
                  )}
                </div>
                {/* (40) the comment's own words at the floor for pressed words (14 px), so no press beside them is larger */}
                <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: FS['14'], lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {comment.body}
                </p>
                {voteOf(comment) && <div className="gv-comment__foot">{voteOf(comment)}</div>}
                {comment.canDelete && confirmingId === comment.id && (
                  <DeleteConfirmation
                    entityName="this comment"
                    details="This permanently removes the comment from the public discussion."
                    onConfirm={() => remove(comment.id)}
                    onCancel={() => setConfirmingId(null)}
                  />
                )}
              </article>
            </li>
          )))}
        </ol>
      ))}
    </section>
  );
}
