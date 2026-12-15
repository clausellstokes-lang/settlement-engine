import { FS, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';

/**
 * primitives/Segmented: a row of choice chips for 2-4 mutually exclusive views.
 *
 * The canonical control for in-place lens switches (Raw/Narrated, tab
 * filters, view modes) where tabs would be too heavy and a dropdown hides
 * the choices. Its face is the form Create's own choice chips already have
 * (generate/crChip.js; LOOK SITE 1, unit 3): square, a hairline edge, the
 * instrument's face, set side by side as Create's mode group sets its two
 * chips; the chosen one is inked (the strong ink for its ground and its rule,
 * the page's tone for its letters) AND set heavier, so the selected state
 * reads in more than one channel, never by a fill or a colour alone (P7).
 * No pill and no shadow (the look's laws). Style by task, not HTML semantics (P8).
 *
 * @param {Object} props
 * @param {{id:string,label:React.ReactNode,icon?:React.ComponentType<{size?:number}>}[]} props.options
 * @param {string} props.value
 * @param {(id:string)=>void} props.onChange
 * @param {'sm'|'md'} [props.size='md']
 * @param {string} [props.ariaLabel]
 */
export default function Segmented({ options = [], value, onChange, size = 'md', ariaLabel }) {
  const iconsOn = useIconsOn();
  const padY = size === 'sm' ? 5 : 7;
  const padX = size === 'sm' ? SP.md : SP.lg;
  // Mobile-only 44px tap floor — the SAME idiom Button and IconButton already
  // carry (useIsMobile + Math.max against the at-the-table usability floor), and
  // the third instance of the shape, so it is written here in the primitive
  // rather than at one call site. The Gallery's Settlements/Maps/Campaigns
  // switch measured 32px tall on a phone, under every target-size floor.
  // DESKTOP IS UNTOUCHED: minHeight is undefined off-mobile, so all thirteen
  // Segmented call sites render byte-identically at desk width.
  const isMobile = useIsMobile();
  const minHeight = isMobile ? 44 : undefined;
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      style={{
        display: 'inline-flex', gap: 0,
      }}
    >
      {options.map((o) => {
        const active = value === o.id;
        const Icon = o.icon;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={active}
            className="oc-m-press"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: SP.xs,
              // undefined off-mobile: React emits no minHeight at all, so the
              // desktop style attribute is byte-identical to before.
              minHeight,
              padding: `${padY}px ${padX}px`,
              borderRadius: 0, cursor: 'pointer',
              // Create's chip face (generate/crChip.js): the chosen chip inked, the rest the instrument's face.
              border: `1px solid ${active ? 'var(--oc-ink-strong)' : 'var(--oc-btn-border)'}`,
              background: active ? 'var(--oc-ink-strong)' : 'var(--oc-btn-fill)',
              color: active ? 'var(--sem-page-bg)' : 'var(--oc-btn-ink)',
              fontFamily: sans, fontSize: size === 'sm' ? FS.sm : FS.md,
              fontWeight: active ? 800 : 600,
              whiteSpace: 'nowrap',
            }}
          >
            {iconsOn && Icon && <Icon size={14} aria-hidden="true" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
