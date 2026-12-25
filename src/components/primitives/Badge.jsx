import { X } from 'lucide-react';
import { FS, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE NEW LOOK (LOOK PANELS 5, unit 2): a badge is a word in the run of the line, as the state's badge is (LOOK PANELS
// 1, part 1): no fill, no edge, no corner; each tone the nearest of the page's own inks, read from the root
// (`organicVars.css`, which the first paint loads): the gold and the warning the entry's brown, the danger the rubric,
// the success the deepest ink, the info the strong ink, the neutral, the muted and the AI's slate the secondary ink. The
// remove control, whose glyph was its only face, prints its spoken name outside the map's gate; inside it the old icon
// stands. Pinned in tests/components/lookPanelsBadge.test.jsx.
const TONES = {
  neutral: { fg: 'var(--oc-ink-secondary)' },
  muted: { fg: 'var(--oc-ink-secondary)' },
  gold: { fg: 'var(--oc-entry)' },
  success: { fg: 'var(--oc-ink-deepest)' },
  warning: { fg: 'var(--oc-entry)' },
  danger: { fg: 'var(--oc-red, var(--oc-rubric))' },
  info: { fg: 'var(--oc-ink-strong)' },
  ai: { fg: 'var(--oc-ink-secondary)' },
};

// The DESKTOP ladder. The phone floor is applied where the ladder is READ, at the
// `fontSize:` in the style below — the only place the viewport flag is bound.
const SIZES = {
  // phone-floor: floored at the read below.
  sm: { fontSize: FS.xxs, padding: `${SP.xs / 2}px 0`, icon: 10 },
  // phone-floor: floored at the read below.
  md: { fontSize: FS.xs, padding: `${SP.xs}px 0`, icon: 12 },
};

export default function Badge({
  children,
  tone = 'neutral',
  size = 'sm',
  icon = null,
  onRemove,
  title,
  style,
}) {
  const t = TONES[tone] || TONES.neutral;
  const s = SIZES[size] || SIZES.sm;
  const iconsOn = useIconsOn();
  const mobile = useIsMobile();

  return (
    <span
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: s.padding,
        color: t.fg,
        fontFamily: sans,
        fontSize: chromeFontSize(s.fontSize, mobile),
        fontWeight: 800,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {iconsOn ? icon : null}
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: 2,
            padding: 0,
            border: 'none',
            background: 'transparent',
            color: t.fg,
            cursor: 'pointer',
            ...(iconsOn ? null : { font: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }),
          }}
        >
          {iconsOn ? <X size={s.icon} /> : 'Remove'}
        </button>
      )}
    </span>
  );
}
