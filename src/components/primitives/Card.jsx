import { FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
/**
 * primitives/Card — Shared card chrome.
 *
 * The current codebase invents a card border + padding + background
 * combination per component. This unifies them so the campaign-state
 * UI (ProvenanceBlock, etc.)
 * shares one visual language.
 *
 * Variants are bounded to keep the look consistent. Add a new variant
 * here rather than overriding via inline style at call sites.
 */

// THE NEW LOOK (LOOK PANELS 2, part 3): a card is an entry, its words on the paper and one hairline under it; no fill, no
// edge box, no corner, no shadow. Each variant's title takes the nearest of the page's own inks, read from the root
// (the suggestion's amber the entry's brown, the danger's red the rubric, the info's blue the strong ink). Pinned in
// tests/components/lookPanelsCard.test.jsx.
// THE SITE'S FACES (LOOK PANELS 3; the chair's message of 07:24 UTC, point 3): the kit draws an entry's name in the page's
// reading face, bold, and a label in the site's sans (`.lk-entry__name`, `.lk-entry__label`), so the title is set in Lora and
// the kicker in Nunito, the faces `src/index.css` registers; sizes, weights and inks unchanged. Pinned in
// tests/components/lookPanelsCardLettering.test.jsx.
const SERIF = "'Lora', 'Crimson Text', Georgia, serif";
const SANS = "'Nunito', system-ui, sans-serif";
const VARIANTS = {
  default:    { titleColor: 'var(--oc-ink-deepest)' },
  suggestion: { titleColor: 'var(--oc-entry)' },  // for AI/onboarding hooks
  danger:     { titleColor: 'var(--oc-red, var(--oc-rubric))' },
  info:       { titleColor: 'var(--oc-ink-strong)' },
};

/**
 * @param {Object} props
 * @param {string} [props.title]
 * @param {React.ReactNode} [props.kicker]      tiny label rendered above the title
 * @param {keyof typeof VARIANTS} [props.variant='default']
 * @param {React.ReactNode} [props.actions]     right-aligned slot (buttons, hide, etc.)
 * @param {boolean} [props.compact]             reduces padding by ~30%
 * @param {React.ReactNode} props.children
 */
export default function Card({
  title, kicker, variant = 'default',
  actions, compact, children,
  ...rest
}) {
  const mobile = useIsMobile();
  const v = VARIANTS[variant] || VARIANTS.default;
  const pad = compact ? 8 : 12;
  return (
    <section
      style={{
        padding: `${pad}px 0`,
        borderBottom: '1px solid var(--oc-ink-hairline)',
      }}
      {...rest}
    >
      {(title || kicker || actions) && (
        <header style={{
          display: 'flex', alignItems: 'baseline', gap: 8,
          marginBottom: title ? 6 : 0,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {kicker && (
              <div style={{
                fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800,
                fontFamily: SANS,
                color: v.titleColor, opacity: 0.7,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                marginBottom: 2,
              }}>
                {kicker}
              </div>
            )}
            {title && (
              <h3 style={{
                margin: 0,
                fontSize: FS.md, fontWeight: 700,
                fontFamily: SERIF,
                color: v.titleColor,
              }}>
                {title}
              </h3>
            )}
          </div>
          {actions && <div style={{ flexShrink: 0 }}>{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
