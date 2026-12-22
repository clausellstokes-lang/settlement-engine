/**
 * AccountNav.jsx — the left-rail section chooser for the Account page.
 *
 * The account page used to stack its sections in one long scroll, all sharing
 * the same hairline top-rule chrome with no way to jump between them. This shell
 * gives the page the left-sidebar ("bracket") settings shape the rest of a
 * polished app uses: a rail of section rows on the left, the active panel on the
 * right. It owns ONLY the chooser — the panels themselves stay rendered by
 * AccountPage, which is the state owner, so no props are re-threaded.
 *
 * ACCOUNT SHEET 1: the rail is now PLAIN LINKS in the form of a dossier's section list (organic/SectionList.jsx,
 * the bookmark box's "Jump to" list): one line each, the section on show marked as that list marks its own (the names'
 * ink, bold, aria-current), on desk and phone alike; Sign out stands at the list's foot, apart. The words below are
 * today's; what each press does is today's. The paragraphs that follow describe the form before it.
 *
 * Desktop (>=640): a vertical <nav> rail of ghost Button rows, each marked
 * aria-current="page" when active. The Developer-Admin row (elevated only) sits
 * below a hairline divider as a subordinate utility affordance.
 *
 * Mobile (<640): the rail reflows to the shipped MobileTabStrip — a horizontal,
 * overflow-aware tab row already floored at 44px with the WAI-ARIA tabs keyboard
 * pattern. No section is hidden; only the chooser changes shape (mobile = read +
 * light-act). The Developer-Admin row is appended as a trailing tab.
 *
 * @param {Object} props
 * @param {string} props.section                 active section id
 * @param {(id:string)=>void} props.setSection   section setter
 * @param {boolean} [props.isElevated=false]     show the Developer-Admin affordance
 * @param {boolean} [props.isSupport=false]      show the support desk's admin affordance (T9)
 * @param {boolean} [props.showAiKeys=true]      show the Surveyor-gated "AI & keys" row
 * @param {number} [props.unreadCount=0]         shared unopened-message count
 * @param {() => void} [props.onNavigateAdmin]   admin-panel navigator
 * @param {() => void} [props.onSignOut]         sign out
 * @param {boolean} [props.signOutFailed=false]  the last press did not sign the person out (row 949)
 */
import { useMemo } from 'react';
import useIsMobile from '../../hooks/useIsMobile.js';
import { viewToPath } from '../../lib/routes.js';
import { SP, swatch } from '../theme.js';
import Button from '../primitives/Button.jsx';
import UnreadMessageBadge, { normalizeUnreadCount } from './UnreadMessageBadge.jsx';

/**
 * The canonical section order. Profile leads (the default landing section), then A to Z by the words printed (LISTS 153).
 * @type {{id:string,label:string}[]}
 */
export const ACCOUNT_SECTIONS = [
  { id: 'profile', label: 'Profile' },
  ...orderByName([
    { id: 'security', label: 'Security' },
    { id: 'subscription', label: 'Subscription' },
    { id: 'messages', label: 'Messages' },
    { id: 'support', label: 'Support' },
    { id: 'data', label: 'Data and privacy' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'ai', label: 'AI provider and keys' },
  ], (s) => s.label),
];

/** The shared button's quiet form drawn as a line of the list: no inset, at the left, in the list's own weight. */
const PLAIN = Object.freeze({ justifyContent: 'flex-start', textAlign: 'left', padding: 0, fontWeight: 400, fontSize: 15, display: 'block' });

/** A press the browser keeps for itself (a new tab, a new window, a download): the link's own address does it. */
const ownPress = (e) => e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

export default function AccountNav({
  section,
  setSection,
  isElevated = false,
  isSupport = false,
  showAiKeys = true,
  unreadCount = 0,
  onNavigateAdmin,
  onSignOut,
  signOutFailed = false,
}) {
  const isMobile = useIsMobile();
  // The support desk (T9) gets the same door to /admin, under the page's one name (row 1000), with
  // its own line; staff win if both ever read true.
  const supportDesk = Boolean(isSupport && !isElevated);
  const showAdmin = Boolean((isElevated || supportDesk) && onNavigateAdmin);
  // The "AI & keys" row is Surveyor-gated (owner ruling 2026-07-19): hidden
  // entirely for non-entitled accounts — no lock-tease, matching the door.
  const sections = useMemo(() => (
    (showAiKeys ? ACCOUNT_SECTIONS : ACCOUNT_SECTIONS.filter((s) => s.id !== 'ai'))
      .map(row => row.id === 'messages' ? ({ ...row, label: <MessageLabel count={unreadCount} /> }) : row)
  ), [showAiKeys, unreadCount]);
  const base = viewToPath('account');

  return (
    <nav aria-label="Account settings" className="acct-nav">
      <ul className="acct-nav__entries">
        {sections.map(({ id, label }) => {
          const active = section === id;
          return (
            <li key={id}>
              <a
                href={`${base}?section=${encodeURIComponent(id)}`}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  if (ownPress(e)) return;
                  e.preventDefault();
                  setSection(id);
                }}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>

      {/* The staff's door, below a hairline: the page's one name, and at a desk its line; today's press. */}
      {showAdmin && (
        <div className="acct-nav__apart">
          <Button variant="ghost" size="md" fullWidth className="acct-nav__plain" style={PLAIN} onClick={onNavigateAdmin}>
            <span className="acct-nav__name">Admin panel</span>
            {!isMobile && (
              <span className="acct-nav__line">
                {supportDesk
                  ? 'Work the support queue, look up accounts, and read the usage dashboards'
                  : 'Manage users, credits, roles, and system configuration'}
              </span>
            )}
          </Button>
        </div>
      )}

      {/* Sign out at the list's foot, apart from the other links: the same words, the same press. */}
      {onSignOut && (
        <div className="acct-nav__apart acct-nav__foot">
          <Button variant="ghost" size="md" fullWidth className="acct-nav__plain" style={PLAIN} onClick={onSignOut}>
            Sign out
          </Button>
          {signOutFailed && (
            <div role="alert" className="acct-nav__line" style={{ color: swatch.danger }}>You were not signed out. Try again.</div>
          )}
        </div>
      )}
    </nav>
  );
}

function MessageLabel({ count }) {
  const unread = normalizeUnreadCount(count);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: SP.xs }}>
      <span aria-hidden={unread > 0 ? 'true' : undefined}>Messages</span>
      <UnreadMessageBadge count={unread} />
      {unread > 0 && <span className="sr-only">Messages, {unread} unread message{unread === 1 ? '' : 's'}</span>}
    </span>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
