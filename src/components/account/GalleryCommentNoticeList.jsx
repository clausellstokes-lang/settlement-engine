import { BODY, FS, GOLD_SOFT, INK, SECOND, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { viewToPath } from '../../lib/routes.js';
import { navigate } from '../../hooks/useRoute.js';
import { useOperatorMessages } from './OperatorMessagesProvider.jsx';

/** A click the house's page links take for themselves: the main button, no modifier key (LegalRibbonRow's rule). */
const plainClick = (e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

function noticeDate(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

/** A notice's line, in the words approved at 10:44 UTC on 2026-12-16. */
export function noticeLine(notice) {
  return notice.kind === 'reply'
    ? `${notice.authorLabel} replied to your comment on ${notice.settlementName}`
    : `${notice.authorLabel} mentioned you on ${notice.settlementName}`;
}

/**
 * GalleryCommentNoticeList (COMMUNITY REPLIES 1, R2; the chair's ruling (f) of 08:35 UTC on 2026-12-16): Messages' second list,
 * under the site's messages, headed "Replies and mentions": a reply to your comment, or your @name, each a row on the paper under a
 * hairline, the unread row on its ground, its line a link to the settlement's page in the house's page-link form (a plain click
 * marks the notice read, then opens the page in place through the app's own navigation; a modified click is the browser's), its first words
 * under it, and "Clear". A notice carries only what the settlement's page shows every reader (migration 221). With no notices,
 * nothing is drawn.
 */
export default function GalleryCommentNoticeList() {
  const { notices, markNoticeRead, clearNotice } = useOperatorMessages();
  if (!notices?.length) return null;
  return (
    <section aria-labelledby="gallery-comment-notices" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
      <h3 id="gallery-comment-notices" style={{ color: INK, fontSize: FS.lg, margin: `${SP.md}px 0 ${SP.xs}px` }}>Replies and mentions</h3>
      {notices.map((notice) => {
        const unread = !notice.readAt;
        return (
          <div key={notice.id} style={{
            display: 'flex', alignItems: 'flex-start', gap: SP.sm, borderTop: '1px solid var(--oc-ink-hairline)',
            background: unread ? GOLD_SOFT : 'transparent', padding: `${SP.md}px ${unread ? SP.md : 0}px`,
          }}>
            <div style={{ display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column', gap: SP.xs }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
                <span style={{ color: BODY, fontSize: FS['14'] }}>{noticeDate(notice.createdAt)}</span>
                {unread && <span style={{ color: SECOND, fontSize: FS['14'], fontWeight: 800 }}>Unread</span>}
              </span>
              <a href={viewToPath('gallery', { slug: notice.settlementSlug })}
                onClick={(e) => {
                  if (!plainClick(e)) return;
                  e.preventDefault();
                  markNoticeRead(notice.id).catch(() => {}).finally(() => navigate('gallery', { params: { slug: notice.settlementSlug } }));
                }}
                style={{ color: INK, fontSize: FS['14'], fontWeight: unread ? 800 : 600, overflowWrap: 'anywhere' }}>
                {noticeLine(notice)}
              </a>
              {notice.excerpt && (
                <span style={{ color: BODY, fontSize: FS['14'], lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{notice.excerpt}</span>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={() => { clearNotice(notice.id).catch(() => {}); }}>Clear</Button>
          </div>
        );
      })}
    </section>
  );
}
