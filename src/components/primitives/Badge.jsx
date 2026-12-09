import { X } from 'lucide-react';
import { FS, GOLD_TXT, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';

// THE BADGE FAMILY'S ONE DRAWING (shared controls, unit 5; the proposal's item 7): words in one
// ink with a 1 px hairline of the same ink (`currentColor`), no ground, square, 14 px, weight 700.
// The ink is the strong ink by default, the gold text step for gold, the rubric for danger; a
// tone is told by its word, never by hue alone. The inks are the house's own tokens, so the
// hairline follows them. Pinned by tests/components/badgeFamilyDrawing.test.jsx.
const STRONG = 'var(--oc-ink-strong)';
const TONES = {
  neutral: { fg: STRONG },
  muted: { fg: STRONG },
  gold: { fg: GOLD_TXT },
  success: { fg: STRONG },
  warning: { fg: STRONG },
  danger: { fg: 'var(--oc-rubric)' },
  info: { fg: STRONG },
  ai: { fg: STRONG },
};

// 14 px at both sizes, at a desk and at a phone; the sizes differ by their padding alone.
const SIZES = {
  sm: { padding: `${SP.xs / 2}px ${SP.sm}px`, icon: 10 },
  md: { padding: `${SP.xs}px ${SP.sm}px`, icon: 12 },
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

  return (
    <span
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: s.padding,
        border: '1px solid currentColor',
        color: t.fg,
        fontFamily: sans,
        fontSize: FS['14'],
        fontWeight: 700,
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
          }}
        >
          {iconsOn
            ? <X size={s.icon} />
            : <span aria-hidden="true" style={{ fontSize: FS['14'], lineHeight: 1, fontWeight: 700 }}>×</span>}
        </button>
      )}
    </span>
  );
}
