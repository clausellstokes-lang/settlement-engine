/**
 * AccountMessagesSection.jsx — the signed-in user's operator-message reader.
 * Plain company voice on parchment, with no fictional-news chrome and no raw
 * HTML. Opening a detail, not merely visiting this section, marks it read.
 */
import { useEffect, useMemo, useState } from 'react';
import { useScreenSteps } from '../../hooks/useScreenSteps.js';
import { BODY, BORDER, CARD_HDR, GOLD_SOFT, GOLD_TXT, INK, SECOND, SP, FS, swatch } from '../theme.js';
import { BLOT_CLEAR, GHOST_LINE } from './accountTheme.js';
import Button from '../primitives/Button.jsx';
import Pill from '../primitives/Pill.jsx';
import Section from './AccountSection.jsx';
import { accountDate } from '../../lib/accountDates.js';
import { useOperatorMessages } from './OperatorMessagesProvider.jsx';
import GalleryCommentNoticeList from './GalleryCommentNoticeList.jsx';

const formatMessageDate = (value) => accountDate(value) || 'No date';

function classLabel(messageClass) {
  return messageClass === 'announcement' ? 'Announcement' : 'Service';
}

export default function AccountMessagesSection({ onReply }) {
  const { messages, notices, loading, loadingMore, hasMore, error, refresh, loadMore, markRead } = useOperatorMessages();
  const [selectedId, setSelectedId] = useState(null);
  // an open message is a screen of its own for the browser's Back (hooks/useScreenSteps.js)
  const screens = useScreenSteps('messages', { at: selectedId || '', show: (id) => setSelectedId(id || null) });
  const selected = useMemo(
    () => messages.find(message => message.id === selectedId) || null,
    [messages, selectedId],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openMessage = (message) => {
    screens.go(message.id);
    if (!message.readAt) markRead(message.id).catch(() => {});
  };

  return (
    <Section title="Messages">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
        {error && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR, flexWrap: 'wrap', color: swatch.danger, fontSize: FS['14'] }}>
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={refresh}>Try again</Button>
          </div>
        )}

        {selected ? (
          <article aria-labelledby={`operator-message-${selected.id}`} style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
            <Button variant="ghost" size="sm" onClick={() => screens.back('')} style={{ alignSelf: 'flex-start', ...GHOST_LINE.sm }}>
              Back to messages
            </Button>
            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: SP.md }}>
              <div style={{ display: 'flex', gap: SP.sm, alignItems: 'center', flexWrap: 'wrap', marginBottom: SP.sm }}>
                <Pill bg={selected.messageClass === 'announcement' ? GOLD_SOFT : CARD_HDR} color={selected.messageClass === 'announcement' ? GOLD_TXT : BODY}>
                  {classLabel(selected.messageClass)}
                </Pill>
                <span style={{ color: BODY, fontSize: FS['14'] }}>{formatMessageDate(selected.createdAt || selected.deliveredAt)}</span>
              </div>
              <div style={{ color: SECOND, fontSize: FS['14'], marginBottom: SP.xs }}>
                SettlementForge
              </div>
              <h3 id={`operator-message-${selected.id}`} style={{ color: INK, fontSize: FS.xl, margin: `0 0 ${SP.md}px` }}>
                {selected.subject}
              </h3>
              <div style={{ color: INK, fontSize: FS['14'], lineHeight: 1.65, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {selected.body}
              </div>
            </div>
            {selected.kind === 'direct' && (
              <Button variant="primary" size="md" onClick={() => onReply?.(selected)} style={{ alignSelf: 'flex-start' }}>
                Reply in Support
              </Button>
            )}
          </article>
        ) : loading && messages.length === 0 ? (
          <div role="status" style={{ color: BODY, fontSize: FS['14'], padding: `${SP.md}px 0` }}>Loading your messages…</div>
        ) : messages.length === 0 && !error ? (notices?.length ? null : (
          <div style={{ color: SECOND, fontSize: FS['14'], lineHeight: 1.5 }}>
            No messages. What SettlementForge writes to you, and replies to your comments, appear here.
          </div>
        )) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
            <div aria-label="Messages from SettlementForge" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
              {messages.map(message => {
              const unread = !message.readAt;
              return (
                <Button
                  key={message.id}
                  variant="ghost"
                  size="md"
                  fullWidth
                  aria-label={`${message.subject}${unread ? ', unread' : ''}`}
                  onClick={() => openMessage(message)}
                  style={{
                    justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal',
                    // ACCOUNT SHEET 1: a row on the paper under a hairline, no box. (c5) of COMMUNITY REPLIES 1 (the chair's order of
                    // 11:24 UTC on 2026-12-16): an unread row has no ground of its own; its bold line and "Unread" mark it.
                    border: 0, borderTop: '1px solid var(--oc-ink-hairline)', background: 'transparent',
                    padding: `${SP.md}px 0`,
                  }}
                >
                  <span style={{ display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column', gap: SP.xs }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
                      <Pill bg={message.messageClass === 'announcement' ? GOLD_SOFT : CARD_HDR} color={message.messageClass === 'announcement' ? GOLD_TXT : BODY}>
                        {classLabel(message.messageClass)}
                      </Pill>
                      <span style={{ color: BODY, fontSize: FS['14'] }}>{formatMessageDate(message.createdAt || message.deliveredAt)}</span>
                      {unread && <span style={{ color: SECOND, fontSize: FS['14'], fontWeight: 800 }}>Unread</span>}
                    </span>
                    <span style={{ color: INK, fontSize: FS['14'], fontWeight: unread ? 800 : 600, overflowWrap: 'anywhere' }}>
                      {message.subject}
                    </span>
                  </span>
                </Button>
              );
              })}
            </div>
            {hasMore && (
              <Button variant="secondary" size="sm" disabled={loading || loadingMore} onClick={loadMore} style={{ alignSelf: 'center' }}>
                {loadingMore ? 'Loading earlier messages…' : 'Show earlier messages'}
              </Button>
            )}
          </div>
        )}
        {/* COMMUNITY REPLIES 1, R2: the replies to your comments and your @names, under the site's messages */}
        {!selected && <GalleryCommentNoticeList />}
      </div>
    </Section>
  );
}
