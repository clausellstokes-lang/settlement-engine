import { Children, isValidElement } from 'react';
import { Loader2 } from 'lucide-react';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { launchControlsShown } from '../../lib/launchGate.js';
import { chromeFontSize, PRESSED_FLOOR } from '../../design/proseScale.js';
import {
  AMBER, AMBER_BG, AMBER_DEEP, BLUE, BLUE_BG,
  GOLD, GOLD_SOFT, GOLD_TXT, RED, RED_BG, R, SECOND, SP, STAYS,
  SLATE, SLATE_BG, SLATE_DEEP, sans, swatch, launchSkin,
} from '../theme.js';

// Variant foreground/background pairs are chosen so every text+surface pair
// clears WCAG AA (4.5:1 for the label). The recurring rule: the gold/amber
// mid-tones (-500) are FILLS only; their darker -700/-800 steps carry text.
// Verified ratios live in tests/design/contrast.test.js.
const VARIANTS = {
  // Brand CTA — solid gold fill with dark ink text (7.6:1). White-on-gold was
  // 2.4:1 and failed AA; ink-on-gold also reads more "parchment cartouche".
  primary: {
    bg: GOLD,
    fg: STAYS.INK, // gold carries dark letters, by day and by night
    border: GOLD,
    shadow: 'none',
  },
  // Neutral action — THE OC INSTRUMENT BASE FACE (organic craft §2): the quiet
  // machined parchment surface, ink label, perceivable gold-hairline boundary.
  // The values are the reserved instrument tokens (design/organic/instruments.js,
  // projected to --oc-btn-* at :root), whose label/fill + boundary/ground pairs
  // are pinned AA / 1.4.11 in contrast.test.js.
  secondary: {
    bg: 'var(--oc-btn-fill)',
    fg: 'var(--oc-btn-ink)',
    border: 'var(--oc-btn-border)',
    shadow: 'none',
  },
  // Low-stakes / link-style. NOTE: ghost has no fill or border, so it must only
  // be used on guaranteed-flat opaque surfaces — never over the page painting
  // and never as a primary CTA.
  ghost: {
    bg: 'transparent',
    fg: SECOND,
    border: 'transparent',
    shadow: 'none',
  },
  danger: {
    bg: RED_BG,
    fg: RED,
    border: RED,
    shadow: 'none',
  },
  ai: {
    bg: SLATE_BG,
    fg: SLATE_DEEP,
    border: SLATE,
    shadow: 'none',
  },
  // Solid violet primary — the LOUD form of the AI/upgrade affordance, peer to
  // `primary` in weight so a Cartographer upsell can be the region's dominant
  // CTA without borrowing brand-gold. White on violet-500 is 5.44:1 (AA). The
  // washed `ai` variant stays for in-flow/secondary AI controls; `aiSolid` is
  // for the one place the violet upgrade must out-shout everything (recurring
  // app-wide pricing nudge).
  aiSolid: {
    bg: SLATE,
    fg: swatch.white,
    border: SLATE,
    shadow: 'none',
  },
  success: {
    bg: 'var(--oc-btn-fill)',
    fg: 'var(--oc-btn-ink)',
    border: 'var(--oc-btn-border)',
    shadow: 'none',
  },
  warning: {
    bg: AMBER_BG,
    fg: AMBER_DEEP,
    border: AMBER,
    shadow: 'none',
  },
  info: {
    bg: BLUE_BG,
    fg: BLUE,
    border: BLUE,
    shadow: 'none',
  },
  // Tertiary / "soft brand" + active-toggle state. Opaque soft-gold fill (so it
  // stays legible even over the painted background), dark gold-800 text (6.1:1),
  // and a gold border to distinguish it from `secondary`. Was gold-on-gold-wash
  // at 2.0:1 — the root of the "New Campaign button can't be read" report.
  gold: {
    bg: GOLD_SOFT,
    fg: GOLD_TXT,
    border: GOLD,
    shadow: 'none',
  },
  // THE LAUNCH SKIN (the owner, 2026-11-01, X-39): "a regal purple dark with a gloss and
  // shimmering gold lettering just to give the feel that it is in fact till launch". The
  // fill is the glossed ground (a gradient, never a shadow), the letters shimmer on their
  // own span below. Worn explicitly by the AI pass button, and IMPLICITLY by every control
  // that carries the Available-at-launch pill (lib/launchGate.js): a launch-locked purchase
  // button never has to ask for it. Gold-400 on the sheen is 5.8:1 (contrast.test.js).
  launch: {
    bg: launchSkin.ground,
    fg: launchSkin.ink,
    border: launchSkin.border,
    shadow: 'none',
  },
};

// THE INK BLOTS (LOOK BUTTONS 1; the owner's words of 2026-12-15: "ink blotches that also act as organic button
// throughout"; the twenty-first chair's B1 to B6). A variant that drew a square is drawn in its INK: at first paint its
// words alone in the body's ink, with no line and no fill (BLOT EACH 1, (B1)), and once the late sheet
// (styles/blot.css, asked for below, never blocking the paint) has arrived, a patch of that ink behind the words,
// fading to the paper at an uneven edge. The swap moves custom properties only (`--blot-line`, the fill, `--blot-on`),
// so nothing moves. The inks are the instrument palette's (design/organic/instruments.js, projected eagerly
// to --oc-btn-* custom properties); the main action keeps the gold it has. Ghost draws no square and stays as it is.
const SEPIA = { ink: 'var(--oc-btn-blotsepia)', words: 'var(--oc-btn-blotsepiaink)' };
const BLOTS = {
  // the main action: the deeper gold on paper, today's gold on a painting or the dark (CURES LOOK B 1, unit (18))
  primary: { ink: 'var(--oc-btn-blotgold)', words: 'var(--oc-btn-blotgoldink)' },
  secondary: SEPIA,
  gold: SEPIA, // every gold is an action here; a chosen option is drawn by its aria state (U4)
  danger: { ink: 'var(--oc-btn-blotred)', words: 'var(--oc-btn-blotredink)' },
  // the signed table (B2 (7), U8): each keeps its own hue as a full ink, the paper's colour for its words
  ai: { ink: 'var(--oc-btn-blotai)', words: 'var(--oc-btn-blotaiink)' },
  aiSolid: { ink: 'var(--oc-btn-blotaisolid)', words: 'var(--oc-btn-blotaisolidink)' },
  success: { ink: 'var(--oc-btn-blotsuccess)', words: 'var(--oc-btn-blotsuccessink)' },
  warning: { ink: 'var(--oc-btn-blotwarning)', words: 'var(--oc-btn-blotwarningink)' },
  info: { ink: 'var(--oc-btn-blotinfo)', words: 'var(--oc-btn-blotinfoink)' },
};
// THE CHOSEN AND THE UNCHOSEN (B4, U4): among square buttons that are the options of one choice (aria-pressed,
// aria-checked or aria-selected on a variant that draws a square), only the chosen one is a blot, in black; an
// unchosen option is plain words in the body's ink, its box, hover, ring, cursor and press target its own. A lone
// toggle follows the same rule. A variant that draws no square (ghost) stays as it is in either state.
const PICKS = new Set(['primary', 'secondary', 'gold', 'danger']);
const CHOSEN = { ink: 'var(--oc-btn-blotchosen)', words: 'var(--oc-btn-blotchosenink)' };
const UNCHOSEN = { border: '1px solid transparent', '--sf-btn-bg': 'transparent', color: 'var(--oc-ink-body)', opacity: 1 };
// Not pressable (disabled, busy): a faint wash, the words readable on it (a price or a state stays legible).
const WASH = { ink: 'var(--oc-btn-blotwash)', words: 'var(--oc-btn-blotwashink)' };
// A use that brings a look of its own (a class with its own sheet, or a background or a border through `style`) keeps
// today's look exactly: the shared part does not draw it as a blot.
const ownLook = (className, style) => className !== ''
  || (!!style && Object.keys(style).some((k) => /^(background|border)/.test(k)));
// A caller's style that draws a ground or an edge at both sides (LINK REACH 1): the control is a box, not words. A rule
// above or below alone (a chosen view's underline) is not a box.
const shown = (v) => v !== undefined && v !== 0 && v !== '0' && !/^(none|0|0px)$|transparent/.test(String(v).trim());
const boxedBy = (style) => !!style && (Object.entries(style).some(([k, v]) => /^background/.test(k) && shown(v))
  || shown(style.border) || (shown(style.borderLeft) && shown(style.borderRight)));
// Words: a child that is text holding a letter, or an element whose own children are (a mark such as "?" or a figure alone
// is not words).
const saysWords = (children) => Children.toArray(children).some((c) => ((typeof c === 'string' || typeof c === 'number')
  ? /[A-Za-z]/.test(String(c)) : isValidElement(c) && typeof c.type === 'string' && saysWords(/** @type {any} */ (c.props).children)));
// THE LATE SHEET (the chair's ruling on the cost, option (d)): the shapes and the rules that draw a blot are asked for
// when the page's script starts, by this module itself, and never block the first paint. Where it never arrives the
// plain box stays: the fallback, not an error.
// With it comes the measuring of each control's hit layer, the size of its patch (BLOT EACH 1, (B1); lib/blotLate.js).
if (typeof document !== 'undefined') import('../../lib/blotLate.js').catch(() => {});

/**
 * A control carrying the Available-at-launch pill as a direct child is launch-locked. The pill
 * marks itself (`AvailableAtLaunchPill.isLaunchPill`), so this reads a flag and imports nothing:
 * the Button sits in every route's first-paint graph and must not pull the pill into it.
 * @param {import('react').ReactNode} children
 */
function carriesLaunchPill(children) {
  return Children.toArray(children).some((child) =>
    isValidElement(child) && typeof child.type === 'function' && /** @type {any} */ (child.type).isLaunchPill === true);
}

// minHeights are raised toward the ~44px at-the-table usability floor (P7/P8):
// the prompt notes mobile matters and the previous 28/34/40 sat under it. Bumped
// in small increments (sm 28→32, md 34→40, lg 40→44) so every caller inherits a
// more reachable target without a rhythm-breaking jump in dense rows. Padding is
// unchanged; minHeight does the lifting.
// The DESKTOP ladder. The phone floor is applied where the ladder is READ, at the
// `fontSize:` in the style below — the only place the viewport flag is bound.
const SIZES = {
  // phone-floor: floored at the read below.
  // THE WORDS' FLOOR (CURES LOOK 1, unit (12); the chair's ruling: a word that is pressed stands at 14 px or more, at 1440 and
  // at 390): each size's words at 14 (they stood at 11, 12 and 13).
  sm: { fontSize: PRESSED_FLOOR, padding: `${SP.xs}px ${SP.sm}px`, icon: 12, minHeight: 32 },
  md: { fontSize: PRESSED_FLOOR, padding: `${SP.sm}px ${SP.md}px`, icon: 14, minHeight: 40 },
  lg: { fontSize: PRESSED_FLOOR, padding: `${SP.md}px ${SP.lg}px`, icon: 16, minHeight: 44 },
};

export default function Button({
  children,
  variant = 'secondary',
  size = 'md',
  icon = null,
  trailingIcon = null,
  busy = false,
  disabled = false,
  fullWidth = false,
  title,
  type = 'button',
  href, // a press that leads to an address of the site is a link to it, drawn exactly as the button (a new tab works); its host moves on a plain press
  onClick,
  style,
  className = '',
  ...rest
}) {
  // The launch skin is worn by request or by the pill (X-39); the pill is the launch gate's
  // own mark, so a locked purchase control wears the register without naming it.
  const launch = variant === 'launch' || carriesLaunchPill(children);
  const v = launch ? VARIANTS.launch : (VARIANTS[variant] || VARIANTS.secondary);
  const kind = VARIANTS[variant] ? variant : 'secondary';
  const own = ownLook(className, style);
  const pickState = rest['aria-pressed'] ?? rest['aria-checked'] ?? rest['aria-selected'];
  // the chair's R3: the rule holds for primary, secondary, gold and danger alone; the five hues keep their own ink
  const pick = !own && !launch && PICKS.has(kind) && pickState !== undefined && pickState !== null;
  const chosen = pick && (pickState === true || pickState === 'true' || pickState === 'mixed');
  const blot = !own && (launch || (pick ? chosen : !!BLOTS[kind]));
  const s = SIZES[size] || SIZES.md;
  // Mobile-only 44px tap floor (at-the-table reachability). Desktop density is
  // unchanged: the existing SIZES.minHeight (sm 32 / md 40 / lg 44) win there.
  // Reads the ONE shared reactive flag, so a rotate past 640 re-floors live.
  const isMobile = useIsMobile();
  const minHeight = isMobile ? Math.max(s.minHeight, 44) : s.minHeight;
  const inert = disabled || busy;
  // Icons-off everywhere but the Realm map (IconsContext). The busy spinner is
  // a functional status, not decoration, so it always renders; leading/trailing
  // lucide icons render only inside the map's Provider.
  const iconsOn = useIconsOn();
  const Icon = busy ? <Loader2 className="sf-spin" size={s.icon} /> : (iconsOn ? icon : null);
  const ink = blot && !launch ? (inert ? WASH : (pick ? CHOSEN : BLOTS[kind])) : null;
  // DRAWN AS WORDS ALONE (LINK REACH 1; the owner's words of 2026-12-15, every link signs under the pointer): a ghost, or
  // an unchosen option, whose caller's style brings no ground and no visible edge, is marked so that the link's sign
  // (styles/a11y.css) reaches it. Not on the map (icons on there), where nothing of the sign is drawn.
  const words = !blot && !launch && !iconsOn && (kind === 'ghost' || (pick && !chosen)) && !boxedBy(style) && saysWords(children);
  // THE OWNER (2026-12-18): "For now we can hide the purple buttons because that's for launch". A control carrying the
  // pill is launch-locked (it opens nothing before launch), so while the switch is off (lib/launchGate.js
  // :: launchControlsShown) it is not drawn at all. Read after the hooks, so the hooks run in the same order every render.
  if (!launchControlsShown() && carriesLaunchPill(children)) return null;

  const Tag = href ? 'a' : 'button';
  return (
    <Tag
      {...(href ? { href } : { type, disabled: inert })}
      title={title}
      onClick={onClick}
      // The instrument gives under the finger (organic motion #5 press). Any
      // caller-supplied className is preserved after it (prop-compatible).
      // sf-btn = the interactive state floor (a11y.css): the fill rides the
      // --sf-btn-bg custom property so :hover can derive a perceivable shift
      // for EVERY variant; a caller's inline `background` override still wins.
      className={`oc-m-press sf-btn${blot ? ' sf-blot' : ''}${blot && fullWidth ? ' sf-blot--full' : ''} ${className}`.trim()}
      data-skin={launch ? 'launch' : undefined}
      data-sf-words={words ? '' : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        width: fullWidth ? '100%' : undefined,
        minHeight,
        padding: s.padding,
        border: `1px solid ${v.border}`,
        // SQUARE ON THE SITE (the look's law: no rounded corner; LOOK SITE 1, unit 1). The radius
        // token is kept, not changed, where it is still read: inside the Realm map's subtree (the
        // one place the icons Provider opts in, so the map's look does not move) and on the launch
        // skin (the owner's ruling keeps it). Pinned in tests/components/lookSiteButtonCorner.
        borderRadius: (iconsOn || launch) ? R.sm : 0,
        '--sf-btn-bg': v.bg,
        color: v.fg,
        fontFamily: sans,
        fontSize: chromeFontSize(s.fontSize, isMobile),
        fontWeight: 800,
        cursor: inert ? 'not-allowed' : 'pointer',
        opacity: inert ? 0.62 : 1, // a launch-locked control is re-set to 1 below: the register IS its state
        boxShadow: v.shadow,
        transition: 'background 120ms ease-out, box-shadow 120ms ease-out, opacity 120ms ease-out',
        whiteSpace: 'nowrap',
        ...(href ? { textDecoration: 'none', boxSizing: 'border-box', lineHeight: 'normal' } : null),
        // the blot's ink: the plain box at first paint, the patch once the late sheet has arrived
        // NO BOX AT ANY MOMENT (BLOT EACH 1, (B1); the owner's words of 2026-12-19, "not to show those borders"): until the
        // late sheet arrives the words stand alone in the body's ink on the paper, with no line and no fill; the sheet then
        // turns on the ink's patch and the words' own colour (`--blot-on`). Where masks never draw, or colours are forced,
        // the sheet gives the plain box back (`--blot-line`, `--blot-fill`).
        ...(ink ? {
          border: '1px solid var(--blot-line, transparent)',
          '--sf-btn-bg': 'var(--blot-fill, transparent)',
          '--blot-ink': ink.ink,
          '--blot-words': ink.words,
          color: 'var(--blot-on, var(--oc-ink-body))',
          opacity: 1,
        } : null),
        ...(pick && !chosen ? { ...UNCHOSEN, ...(inert ? { color: WASH.words } : null) } : null),
        ...style,
        // THE LAUNCH SKIN, TWO BACKGROUND LAYERS ON ONE ELEMENT, AFTER THE CALLER'S STYLE
        // (a purchase button wears the register whatever look its site gave it). The first
        // layer is the gold gradient clipped to the glyphs of the button's OWN text, so the
        // label stays a direct text node (a screen reader, a test and a copy read the button
        // as before); the second is the glossed ground, clipped to the border box beneath
        // it. One element, so the letters paint over the ground, and the border and the
        // rounded edge stay the button's. The house shimmer moves the first layer only (the
        // ground is sized to its box). The hover rule's flat fill sits under both.
        ...(launch ? {
          // a blot moves the ground under its patch (the late sheet empties `--blot-ground-layer`); until then, and
          // wherever the sheet never arrives, the ground is this layer exactly
          backgroundImage: blot
            ? `${launchSkin.shimmer.backgroundImage}, var(--blot-ground-layer, ${launchSkin.ground})`
            : `${launchSkin.shimmer.backgroundImage}, ${launchSkin.ground}`,
          backgroundSize: `${launchSkin.shimmer.backgroundSize}, 100% 100%`,
          backgroundRepeat: 'no-repeat, no-repeat',
          WebkitBackgroundClip: 'text, border-box',
          backgroundClip: 'text, border-box',
          color: 'transparent',
          animation: launchSkin.shimmer.animation,
          border: blot ? `1px solid var(--blot-line, ${launchSkin.border})` : `1px solid ${launchSkin.border}`,
          ...(blot ? { '--blot-ground': launchSkin.ground, '--blot-ink': launchSkin.border } : null),
          opacity: 1,
        } : null),
      }}
      {...rest}
    >
      {Icon && (launch ? <span style={{ display: 'inline-flex', color: launchSkin.ink }}>{Icon}</span> : Icon)}
      {children}
      {iconsOn && trailingIcon ? (launch ? <span style={{ display: 'inline-flex', color: launchSkin.ink }}>{trailingIcon}</span> : trailingIcon) : null}
    </Tag>
  );
}
