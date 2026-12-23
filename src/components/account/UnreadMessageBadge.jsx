/**
 * The number of what is unread (MESSAGES 2; the owner's words of 2026-12-23, "a simple parenthises around a number"): "(3)" in the
 * ink of the words beside it, "(9+)" above nine, nothing at zero. Accessible names live on its parent control.
 */
export function normalizeUnreadCount(count) {
  const numeric = Number(count);
  return Number.isFinite(numeric) && numeric > 0 ? Math.floor(numeric) : 0;
}

export function unreadMessagesLabel(base, count) {
  const unread = normalizeUnreadCount(count);
  if (!unread) return base;
  return `${base}, ${unread} unread message${unread === 1 ? '' : 's'}`;
}

/** @param {{ count?: number, style?: import('react').CSSProperties }} props */
export default function UnreadMessageBadge({ count, style }) {
  const unread = normalizeUnreadCount(count);
  if (!unread) return null;
  return (
    <span aria-hidden="true" data-operator-unread-badge="true" style={{ flex: 'none', whiteSpace: 'nowrap', ...style }}>
      ({unread > 9 ? '9+' : unread})
    </span>
  );
}
