/**
 * AccountMenu.jsx: the header's identity control, on the painted arrow's blank brass plate.
 *
 * THE PLATE (owner orders 2026-09-16: the header is the owner's arrow painting). The account
 * lives on the arrow's blank brass plate at every width. Live text straight on the brass
 * fails AA (INK measured 4.03:1 at the plate's median and 2.49:1 at its dark end; white 2.93:1
 * on the highlights), so the text sits on a PARCH_100 label slip inset between the plate's
 * rivets (arrowGeometry.js SLIP): INK text on parchment, with a 1 px rule whose colour
 * carries status. The control itself is the whole plate (a transparent components/nav/
 * ArrowControl), so the target stays as large as the brass.
 *
 *   - Signed out: the slip reads "Sign in" as written, no capitals (the chair's words of 10:18 UTC on 2026-12-16, CURES LOOK 3,
 *     unit (27)), and the control's accessible name is the same "Sign in"; it opens the sign-in modal. The rule is GOLD_TXT.
 *     Where "Sign in" does not stand whole at 12 px in the slip (measured; below 380 px), the plate shows a circle holding
 *     the house's outline person instead, pressing and named exactly as "Sign in" (CURES LOOK B 3, the chair's ruling (u)).
 *   - Signed in: the slip shows the display name (or "Developer" / "Account") as written, no
 *     capitals and no letter-spacing, at 12 px, and the control opens this menu. A name that does not stand whole at 12 px
 *     in the slip (measured) gives its place to the member's circle, the Account's own avatar (the picture or the initial)
 *     (CURES LOOK B 3, the chair's order of 18:08 UTC); the plate's words never stand under 12 px. The full name stays in
 *     the plate's accessible name and in a title on the text. The plate's name is the visible name
 *     when there is one, then "Account menu", plus the unread count, so the spoken name begins
 *     with the visible text (WCAG 2.5.3; the census's row iii-63, FIXES 2). The rule is GREEN for members and SLATE for
 *     elevated accounts; the number of unread messages, "(3)", stands after the name, or after the circle (MESSAGES 2).
 *
 * THE MENU drops below the plate, right-aligned to it, inside the header, and shifts right
 * only as far as it must to keep MENU_W clear of the page's left edge (a phone's plate sits
 * about three quarters of the way across, and at 320 px a right-aligned menu started off
 * the page). Rows, in order:
 *   - Account                        → the account page
 *   - Messages (with its badge)      → Account ▸ Messages
 *   - Manage subscription & credits  → pricing; the balance as trailing text, and the name
 *                                      ends ", N credits remaining" (the old header badge)
 *   - Upgrade, free tier only        → aria-disabled wearing AvailableAtLaunchPill while
 *                                      purchases are closed (lib/launchGate.js), so arrow keys
 *                                      still reach it and it reads "Available at launch"
 *                                      (WAI-ARIA APG: a disabled menu item stays focusable);
 *                                      a click or Enter on it does nothing. Pricing once
 *                                      open. App passes the booleans; the tier comparison
 *                                      stays in App.jsx.
 *   - Developer Admin Panel, staff only → /admin. THE OWNER'S ORDER (ODQ §934.28):
 *                                      "since the arrow is filled up, move the developer
 *                                      tab that existed in the previous header to part of
 *                                      the dropdown under account for developers and
 *                                      admin". The retired header carried it as a Shield
 *                                      IconButton in the right cluster, titled "Developer
 *                                      Admin Panel" (App.jsx before e22f9e329); the arrow
 *                                      left no room for it, and the row it became here
 *                                      wore neither that name nor that icon, so the owner
 *                                      could not find the tab they had asked to be moved.
 *                                      IT NOW CARRIES THE NAME — AND DELIBERATELY NOT THE
 *                                      SHIELD. The icons-off gate (primitives/
 *                                      IconsContext.js) suppresses lucide everywhere but
 *                                      the Realm map, and Button drops its `icon` prop
 *                                      when the gate is off, so THIS MENU'S FOUR ICONS
 *                                      (Settings, CreditCard, MessageSquare and the
 *                                      Shield a §934.28 draft added here) never reach the
 *                                      DOM at all — the menu renders outside the map's
 *                                      Provider. Adding a fifth dead glyph to make the row
 *                                      "match its siblings" would have matched them in
 *                                      source and in nothing a reader sees. The three
 *                                      standing ones are left alone: removing them is a
 *                                      separate, wider cleanup than this order.
 *                                      Its presence is decided by the account's ROLE
 *                                      rather than its tier — staff identity, never the
 *                                      paid unlock, so revoking §934.28's unlock cannot
 *                                      take the admin panel away (lib/staffEntitlements.js).
 *
 * THE MENU-BUTTON PATTERN, complete: Enter, Space or ArrowDown on the plate opens the menu
 * and focuses the first row (ArrowUp, the last); ArrowUp / ArrowDown / Home / End move among
 * every row, the locked one included, and the rows are out of the Tab order; Escape or choosing a row
 * closes the menu and returns focus to the plate; Tab closes it and moves on; a mousedown
 * outside closes it. aria-controls names the open menu, which is labelled by the plate.
 *
 * Colors come from theme tokens (no raw hex) so the visual-budget lint stays clean.
 *
 * @enforced-by tests/components/accountMenuRows.test.jsx
 */
import { useState, useRef, useEffect, useId, useLayoutEffect } from 'react';
import { Settings, CreditCard, MessageSquare } from 'lucide-react';
import {
  GOLD, GOLD_BG, GOLD_TXT, GREEN, INK, FS, PARCH_100, SLATE, SP, sans, } from './theme.js';
import Button from './primitives/Button.jsx';
import AvailableAtLaunchPill from './primitives/AvailableAtLaunchPill.jsx';
import ArrowControl from './nav/ArrowControl.jsx';
import PublicAvatar, { CIRCLE, ringOf } from './primitives/PublicAvatar.jsx';
import InkMark from './primitives/InkMark.jsx';
import { padTarget, slipFont } from './nav/arrowGeometry.js';
import { PHONE_CHROME_FLOOR } from '../design/proseScale.js';
import UnreadMessageBadge, { normalizeUnreadCount, unreadMessagesLabel } from './account/UnreadMessageBadge.jsx';
import { useOperatorMessages } from './account/OperatorMessagesProvider.jsx';

// The slip's line is 1 em tall and its words clip sideways (the ellipsis), which clips below the line too and cut the g, the y
// and the p. The box that clips is taller by this and gives the same back in its margin, so nothing moves.
const WHOLE_LETTERS = { paddingBlock: '0.25em', marginBlock: '-0.25em' };

/**
 * ⛔ THE DEV-ONLY PREVIEW PERSONA MARKER (ODQ §934.35). The owner asked for "a
 * dummy admin account for our preview purposes only"; store/authSlice.js seats
 * the ROLE from VITE_PREVIEW_ROLE while the SESSION stays whatever it really is,
 * and nothing is ever claimed to the server. A preview that LOOKS like a real
 * admin session and is not one must say so on its face, or someone will read a
 * screenshot as proof that production works — so the menu wears this.
 *
 * Computed at MODULE level, not in the component: `import.meta.env.DEV` is the
 * literal `false` in a production build, so this folds to `null` and the JSX
 * below it folds away with it — no hook runs, no element is created, and the
 * variable's name never reaches the bundle
 * (tests/build/previewPersonaAbsent.test.js).
 *
 * It deliberately re-reads the env rather than reading the store: the authority
 * is authSlice's resolveRole, this is a LABEL, and a label that could disagree
 * with the store by being wired to it is worse than one that cannot.
 */
const PREVIEW_PERSONA_LABEL = import.meta.env.DEV && import.meta.env.MODE !== 'test' && import.meta.env.VITE_PREVIEW_ROLE
  ? `PREVIEW PERSONA \u00b7 ${String(import.meta.env.VITE_PREVIEW_ROLE).trim()}`
  : null;

/** @param {number} n */
const px = (n) => `${n}px`;

// The slip's type size is a fact about the PAINTING, so it lives with the painting's
// other numbers (nav/arrowGeometry.js `slipFont`) — which also lets the phone-floor
// census execute it without mounting a React tree. Its registered sub-floor exception
// (ODQ §934.26) is written out there, beside the geometry that forces it.

/**
 * The smallest size a signed-in name steps down to before it takes an ellipsis: the house
 * scale's 8 px step (measured in Nunito Bold: an 8-letter name fits whole on the phone slip
 * from 375 px up, at 390 at 8.5 px, and at 1024 px at 11 px).
 */
export const SLIP_FLOOR = FS.nano;

/** The least room a shortened name keeps beside the unread number, CSS px: about four letters and the ellipsis at 12 px. */
const SHORTEST_NAME = 40;

/** The widest the menu renders (a four-digit balance measured 284 px), plus slack. */
export const MENU_W = 292;

/**
 * How far right the menu shifts from the plate's right edge: only as far as keeps MENU_W and
 * an 8 px margin inside the page's left edge, and never past the page's right edge.
 * @param {number} plateRight - the plate's right edge, CSS px
 * @param {number} width - the page width
 */
export const menuShift = (plateRight, width) => Math.max(0, Math.min(8 + MENU_W - plateRight, width - 8 - plateRight));

function MenuRow({ icon = null, label, onClick, badge = null, trailing = null, ariaLabel, locked = false, children = null }) {
  const [hover, setHover] = useState(false);
  return (
    <Button
      variant="ghost"
      fullWidth
      role="menuitem"
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-disabled={locked || undefined}
      onClick={locked ? undefined : onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      icon={icon && <span style={{ display: 'flex', color: GOLD, flexShrink: 0 }}>{icon}</span>}
      style={{
        justifyContent: 'flex-start', gap: SP.sm, textAlign: 'left',
        padding: `${SP.sm}px ${SP.md}px`,
        background: hover && !locked ? GOLD_BG : 'transparent',
        border: 'none',
        color: INK, fontSize: FS['14'], fontWeight: 600,
        ...(locked ? { opacity: 0.62, cursor: 'not-allowed' } : null),
      }}
    >
      <span style={{ flex: 1 }}>{label}</span>
      {children}
      {trailing}
      {badge}
    </Button>
  );
}

/**
 * @param {{
 *   layout: import('./nav/arrowGeometry.js').ArrowLayout,
 *   roomy?: boolean,
 *   isAnon: boolean,
 *   displayName?: string | null,
 *   isElevated?: boolean,
 *   unreadCount?: number,
 *   creditBalance?: number|null,
 *   showUpgrade?: boolean,
 *   upgradeLocked?: boolean,
 *   onSignIn?: () => void,
 *   onAccount?: () => void,
 *   onMessages?: () => void,
 *   onManageSubscription?: () => void,
 *   onUpgrade?: () => void,
 *   onAdmin?: () => void,
 * }} props
 */
export default function AccountMenu({
  layout,
  roomy = false,
  isAnon,
  displayName,
  avatarUrl = null,
  isElevated = false,
  unreadCount,
  creditBalance = null, // null: never read, so no count is printed (row 1015)
  showUpgrade = false,
  upgradeLocked = true,
  onSignIn,
  onAccount,
  onMessages,
  onManageSubscription,
  onUpgrade,
  onAdmin,
}) {
  const [open, setOpen] = useState(false);
  // Its paper's sheet comes with the first opening, off the first paint.
  useEffect(() => { if (open) import('../styles/paperPop.css').catch(() => { /* the flat paper stands without its edge */ }); }, [open]);
  const ref = useRef(null);
  const plateRef = useRef(null);
  const menuRef = useRef(null);
  /** Which row to focus once the menu has rendered: 'first', 'last' or null. */
  const pendingFocus = useRef(null);
  const menuId = useId();
  const plateId = useId();
  const { unreadCount: sharedUnreadCount, refresh: refreshMessages } = useOperatorMessages();
  const messageUnreadCount = unreadCount ?? sharedUnreadCount;

  const menuRows = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]') ?? [])];

  useEffect(() => {
    if (!open) return undefined;
    const onDocMouseDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      const inside = ref.current && ref.current.contains(document.activeElement);
      setOpen(false);
      if (inside) plateRef.current?.focus();
    };
    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const rows = menuRows();
    const row = pendingFocus.current === 'last' ? rows[rows.length - 1] : rows[0];
    pendingFocus.current = null;
    row?.focus();
  }, [open]);

  // THE SAME FLOOR THE PAINTED WORDS TAKE (components/nav/ArrowHeader.jsx). Below about
  // 1255 px of page the painted band is under 40 px tall — 32.65 at 1024 — so the plate was
  // a smaller target on a laptop than the guideline floor while phones were already padded
  // to 44. Height only on a fine pointer: padTarget also re-centres x and grows width, and
  // the plate's box is the brass, which must not move.
  const plate = roomy
    ? padTarget(layout.hits.plate, 44, layout.width)
    : { ...layout.hits.plate, h: Math.max(layout.hits.plate.h, 40) };
  const slip = layout.hits.slip;
  const name = displayName || 'Account';
  // THE PLATE'S WORDS NEVER UNDER THE LABEL FLOOR (CURES LOOK B 3, the chair's order of 18:08 UTC on 2026-12-16): 12 px at
  // every width. Signed out, "Sign in" stands at 12 where the painted slip holds a 12 px line, else at the slip's own size
  // (at 320 the slip is 10 px tall: measured, the chair's stop). Signed in, a name that does not stand whole at 12 in the slip
  // gives its place to the member's circle (the Account's own avatar, the picture or the initial), the same control pressing.
  const WORD_FLOOR = 12;
  // AS LARGE AS THE PLATE CARRIES (2026-12-25; docs/BRAND_AND_STYLE.md, 4): 14 px where the slip holds such a line inside its rule, at every
  // desk; a name too long for it steps down to the floor before the circle takes its place.
  const nameMax = slip.h >= 16 ? 14 : Math.max(WORD_FLOOR, slipFont(layout.s));
  const nameRef = useRef(null);
  const countRef = useRef(null);
  const countShown = Math.min(normalizeUnreadCount(messageUnreadCount), 10);
  const [nameSize, setNameSize] = useState(nameMax);
  const [circle, setCircle] = useState(false);

  // Fit a signed-in name to the slip: step the type down before any ellipsis, and again once
  // the web font has loaded (its widths differ from the fallback's).
  useLayoutEffect(() => {
    const el = nameRef.current;
    if (!el) return undefined;
    let live = true;
    const fit = () => {
      if (!live) return;
      // THE NUMBER BESIDE THE NAME (MESSAGES 2): the name alone decides the circle, as before the number; beside the number a long
      // name is shortened, and where fewer than about four letters of it would be left the circle takes its place.
      const count = countRef.current;
      if (count) count.style.display = 'none';
      let size = nameMax;
      el.style.fontSize = px(size);
      while (size > WORD_FLOOR && el.scrollWidth > el.clientWidth) el.style.fontSize = px(--size);
      const alone = el.scrollWidth > el.clientWidth;
      if (count) { count.style.display = ''; count.style.fontSize = px(size); }
      setNameSize(size);
      const short = el.scrollWidth > el.clientWidth && el.clientWidth < SHORTEST_NAME;
      setCircle(alone || short || slip.h < WORD_FLOOR);
    };
    fit();
    document.fonts?.ready.then(fit);
    // THE NAME WHOLE ON EVERY PAGE (CURES LOOK B 3, the chair's order of 17:58 UTC on 2026-12-16): `ready` can resolve before the
    // slip's bold face has begun to load (a page that uses it nowhere else), so the fit above is taken in the wider fallback and
    // ends the name early; fit again whenever a face finishes loading.
    const fonts = typeof document !== 'undefined' ? document.fonts : null;
    fonts?.addEventListener?.('loadingdone', fit);
    return () => { live = false; fonts?.removeEventListener?.('loadingdone', fit); };
  }, [name, nameMax, slip.w, slip.h, isAnon, countShown]);
  // Status reads in the slip's RULE, never in a wash: slate for elevated accounts, green
  // for members, the house gold text step when signed out (tests/design/contrast.test.js).
  const rule = isAnon ? GOLD_TXT : isElevated ? SLATE : GREEN;

  const slipStyle = {
    position: 'absolute', pointerEvents: 'none', boxSizing: 'border-box',
    left: px(slip.x - plate.x), top: px(slip.y - plate.y), width: px(slip.w), height: px(slip.h),
    // the name's room inside the slip's rule: 1 px a side (was 3), so an eight-letter name stands whole at 390 with room to
    // spare in any face (CURES LOOK B 3, the chair's order of 17:58 UTC; at 390 the 3 px left none)
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 1px',
    // by night the plate itself is dark and its letters are gold (styles/night.css), as the painted words are
    background: `var(--arrow-slip, ${PARCH_100})`, border: `1px solid ${rule}`,
    color: `var(--arrow-letter, ${INK})`, fontFamily: sans, fontWeight: 700, fontSize: slipFont(layout.s), lineHeight: 1,
    letterSpacing: layout.s >= 0.4 ? '0.04em' : '0.02em', textTransform: 'uppercase', whiteSpace: 'nowrap',
  };
  const circleSize = Math.round(Math.min(layout.bandPx - 2, 30));
  const plateBox = {
    position: 'absolute', left: px(plate.x), top: px(plate.y), width: px(plate.w), height: px(plate.h),
  };
  const control = { x: 0, y: 0, w: plate.w, h: plate.h };
  const glow = { ...layout.hits.glow.plate, x: layout.hits.glow.plate.x - plate.x, y: layout.hits.glow.plate.y - plate.y };

  if (isAnon) {
    return (
      <div ref={ref} data-sf-arrow-plate="" style={plateBox}>
        {/* ⭐ THE NAME IS ON THE CONTROL, NOT ONLY IN THE SLIP (ODQ §934.26). The plate
            was the one ArrowControl in the header deriving its accessible name from a
            text node — every other one (home, each painted word, the signed-in plate)
            carries an explicit label — so a slip that was ever hidden, replaced by a
            mark, or shrunk out of the accessibility tree would leave an anonymous
            button. The label is the visible words, letter for letter ("Sign in"), so WCAG 2.5.3 (Label
            in Name) holds exactly as before. */}
        <ArrowControl rect={control} glow={glow} paintedH={layout.bandPx} aria-label="Sign in" onClick={onSignIn}>
          {/* THE SIGNED-OUT CIRCLE (CURES LOOK B 3; the chair's ruling (u) of 18:26 UTC): where "Sign in" does not stand whole at
              12 px in the painted slip (measured, as the name is), the same circle holds the house's outline person (the site's
              own ink mark, primitives/InkMark.jsx), pressing exactly as "Sign in" does; the control's name stays "Sign in". */}
          {circle && (
            <span aria-hidden="true" data-sf-plate-circle="" style={{
              position: 'absolute', pointerEvents: 'none', boxSizing: 'border-box',
              left: px(slip.x - plate.x + slip.w / 2 - circleSize / 2), top: px(slip.y - plate.y + slip.h / 2 - circleSize / 2),
              width: px(circleSize), height: px(circleSize), ...CIRCLE, ...ringOf('gold'),
              background: PARCH_100, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: px(Math.round(circleSize * 0.62)),
            }}>
              <InkMark kind="person" />
            </span>
          )}
          <span style={{ ...slipStyle, textTransform: 'none', ...(circle ? { visibility: 'hidden' } : null) }}>
            <span ref={nameRef} style={{ ...WHOLE_LETTERS, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: nameSize }}>Sign in</span>
          </span>
        </ArrowControl>
      </div>
    );
  }

  const close = () => setOpen(false);
  /** Close, hand focus back to the plate, then act. @param {(() => void) | undefined} fn */
  const choose = (fn) => () => {
    close();
    plateRef.current?.focus();
    fn?.();
  };
  const openWith = (which) => {
    if (!open) refreshMessages();
    pendingFocus.current = which;
    if (open) {
      const rows = menuRows();
      pendingFocus.current = null;
      (which === 'last' ? rows[rows.length - 1] : rows[0])?.focus();
    } else {
      setOpen(true);
    }
  };
  const toggleMenu = () => {
    if (!open) refreshMessages();
    setOpen((current) => !current);
  };
  const onPlateKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openWith('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openWith('last');
    }
  };
  const onMenuKey = (e) => {
    const rows = menuRows();
    const at = rows.indexOf(document.activeElement);
    const move = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (move !== undefined && rows.length) {
      e.preventDefault();
      rows[(move + rows.length) % rows.length].focus();
    } else if (e.key === 'Tab') {
      // Hand focus to the plate BEFORE the menu unmounts, so the browser's own Tab move
      // continues from the plate instead of restarting from the top of the document.
      plateRef.current?.focus();
      close();
    }
  };

  const plateLabel = unreadMessagesLabel(name === 'Account' ? 'Account menu' : `${name}, Account menu`, messageUnreadCount);

  return (
    <div ref={ref} data-sf-arrow-plate="" style={plateBox}>
      <ArrowControl
        ref={plateRef}
        id={plateId}
        rect={control}
        glow={glow}
        paintedH={layout.bandPx}
        onClick={toggleMenu}
        onKeyDown={onPlateKey}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={plateLabel}
      >
        {circle && (
          // THE MEMBER'S CIRCLE in the name's place (CURES LOOK B 3): the Account's own avatar, centred on the slip, as tall as
          // the plate allows; decorative here, the plate's accessible name carries the name.
          <span aria-hidden="true" data-sf-plate-circle="" style={{
            position: 'absolute', pointerEvents: 'none', display: 'flex', alignItems: 'center',
            left: px(slip.x - plate.x + slip.w / 2), top: px(slip.y - plate.y + slip.h / 2), transform: 'translate(-50%, -50%)',
          }}>
            <PublicAvatar identity={{ displayName: name, imageUrl: avatarUrl || '', optedIn: true }} rung="micro" size={circleSize} ring="gold" eager />
            {/* after the circle, on the slip's own parchment, since words on the bare brass cannot be read */}
            <UnreadMessageBadge count={messageUnreadCount} style={{ marginLeft: 1, padding: '1px 2px', background: PARCH_100, color: INK, fontFamily: sans, fontWeight: 700, fontSize: px(WORD_FLOOR), lineHeight: 1 }} />
          </span>
        )}
        <span style={circle ? { ...slipStyle, visibility: 'hidden' } : slipStyle}>
          <span
            ref={nameRef}
            title={name}
            style={{
              ...WHOLE_LETTERS, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
              fontSize: nameSize, textTransform: 'none', letterSpacing: 'normal',
            }}
          >
            {name}
          </span>
          {/* the number keeps its place and its size, whatever the name's length; beside the circle it stands there instead */}
          {countShown > 0 && (
            <span ref={countRef} style={{ flex: 'none', marginLeft: 3, fontSize: nameSize, letterSpacing: 'normal' }}>
              {!circle && <UnreadMessageBadge count={messageUnreadCount} />}
              {circle && <span aria-hidden="true">({countShown > 9 ? '9+' : countShown})</span>}
            </span>
          )}
        </span>
      </ArrowControl>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          className="paper-pop" data-paper-pop="account" data-skin="flesh"
          aria-labelledby={plateId}
          tabIndex={-1}
          onKeyDown={onMenuKey}
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: px(-menuShift(plate.x + plate.w, layout.width)),
            minWidth: Math.min(236, layout.width - 16), maxWidth: px(layout.width - 16),
            backgroundColor: 'var(--sem-page-bg)', // the site's paper, running on past the box (styles/paperPop.css; row 1024)
            padding: 7, zIndex: 1200,
          }}
        >
          {PREVIEW_PERSONA_LABEL && (
            <div
              data-sf-preview-persona=""
              // A RULED NOTE IN THE PAGE'S OWN INK, NOT A TINTED WASH (the owner's tome
              // law). The slip started as a gold-tinted band, which is a dashboard's way of
              // saying "notice this" and reads as SaaS chrome inside a menu that is otherwise
              // parchment and rules. The scribe's way is the rule and the ink: the label sits
              // on the menu's own ground, in gold text over a gold rule, and carries the same
              // signal with one less surface. `GOLD_TXT` is the AA-measured gold ink.
              style={{
                padding: `4px ${SP.md}px`,
                marginBottom: 2,
                borderBottom: `1px solid ${GOLD_TXT}`,
                color: GOLD_TXT,
                fontFamily: sans,
                fontSize: PHONE_CHROME_FLOOR,
                fontWeight: 700,
                letterSpacing: '0.08em',
                whiteSpace: 'nowrap',
              }}
            >
              {PREVIEW_PERSONA_LABEL}
            </div>
          )}
          <MenuRow
            icon={<Settings size={15} />}
            label="Account"
            onClick={choose(onAccount)}
          />
          <MenuRow
            icon={<MessageSquare size={15} />}
            label="Messages"
            ariaLabel={unreadMessagesLabel('Messages', messageUnreadCount)}
            badge={<UnreadMessageBadge count={messageUnreadCount} />}
            onClick={choose(onMessages)}
          />
          <MenuRow
            icon={<CreditCard size={15} />}
            label="Plan and credits"
            ariaLabel={creditBalance == null ? undefined : `Plan and credits, ${creditBalance} ${creditBalance === 1 ? 'credit' : 'credits'} left`}
            trailing={creditBalance == null ? undefined : <span data-sf-credit-balance="" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{creditBalance} {creditBalance === 1 ? 'credit' : 'credits'}</span>}
            onClick={choose(onManageSubscription)}
          />
          {showUpgrade && (
            <MenuRow label="Upgrade" locked={upgradeLocked} onClick={choose(onUpgrade)}>
              {upgradeLocked && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
            </MenuRow>
          )}
          {isElevated && (
            <MenuRow label="Admin panel" onClick={choose(onAdmin)} />
          )}
        </div>
      )}
    </div>
  );
}
