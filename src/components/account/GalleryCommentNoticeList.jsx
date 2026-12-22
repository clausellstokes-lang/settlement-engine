import { useState } from 'react';
import { BODY, FS, INK, SECOND, SP, swatch } from '../theme.js';
import { PART_NAME } from './accountTheme.js';
import Button from '../primitives/Button.jsx';
import { viewToPath } from '../../lib/routes.js';
import { navigate } from '../../hooks/useRoute.js';
import { accountDate } from '../../lib/accountDates.js';
import { useOperatorMessages } from './OperatorMessagesProvider.jsx';

/** A click the house's page links take for themselves: the main button, no modifier key (LegalRibbonRow's rule). */
const plainClick = (e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

/** A notice's line, in the words approved at 10:44 UTC on 2026-12-16. */
export function noticeLine(notice) {
  return notice.kind === 'reply'
    ? `${notice.authorLabel} replied to your comment on ${notice.settlementName}`
    : `${notice.authorLabel} mentioned you on ${notice.settlementName}`;
}

/**
 * GalleryCommentNoticeList (COMMUNITY REPLIES 1, R2; the chair's ruling (f) of 08:35 UTC on 2026-12-16): Messages' second list,
 * under the site's messages, headed "Replies and mentions": a reply to your comment, or your @name, each a row on the paper under a
 * hairline, an unread row marked by its bold line and the word "Unread" on the paper as a read row is (c5), its line a link to the settlement's page in the house's page-link form (a plain click
 * opens the page at once in place through the app's own navigation and sends the mark-read call alongside, so a slow call
 * holds nothing; a modified click is the browser's), its first words
 * under it, and "Clear". A notice carries only what the settlement's page shows every reader (migration 221). With no notices,
 * nothing is drawn.
 */
export default function GalleryCommentNoticeList() {
  const { notices, markNoticeRead, clearNotice } = useOperatorMessages();
  const [notCleared, setNotCleared] = useState(null); // the notice whose "Clear" failed (row 930)
  if (!notices?.length) return null;
  return (
    <section aria-labelledby="gallery-comment-notices" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
      <h3 id="gallery-comment-notices" className="acct-part__title" style={PART_NAME}>Replies and mentions</h3>
      {notices.map((notice) => {
        const unread = !notice.readAt;
        return (
          <div key={notice.id} style={{
            display: 'flex', alignItems: 'flex-start', gap: SP.sm, borderTop: '1px solid var(--oc-ink-hairline)',
            background: 'transparent', padding: `${SP.md}px 0`,
          }}>
            <div style={{ display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column', gap: SP.xs }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
                <span style={{ color: BODY, fontSize: FS['14'] }}>{accountDate(notice.createdAt)}</span>
                {unread && <span style={{ color: SECOND, fontSize: FS['14'], fontWeight: 800 }}>Unread</span>}
              </span>
              <a href={viewToPath('gallery', { slug: notice.settlementSlug })}
                onClick={(e) => {
                  if (!plainClick(e)) return;
                  e.preventDefault();
                  navigate('gallery', { params: { slug: notice.settlementSlug } });
                  markNoticeRead(notice.id).catch(() => {});
                }}
                style={{ color: INK, fontSize: FS['14'], fontWeight: unread ? 800 : 600, overflowWrap: 'anywhere' }}>
                {noticeLine(notice)}
              </a>
              {notice.excerpt && (
                <span style={{ color: BODY, fontSize: FS['14'], lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{notice.excerpt}</span>
              )}
            </div>
            {notCleared === notice.id && (
              <span role="alert" style={{ color: swatch.danger, fontSize: FS['14'] }}>This was not cleared. Try again.</span>
            )}
            <Button variant="ghost" size="sm" onClick={() => {
              setNotCleared(null);
              clearNotice(notice.id).catch((e) => { console.error('A notice was not cleared:', e); setNotCleared(notice.id); });
            }}>Clear</Button>
          </div>
        );
      })}
    </section>
  );
}
