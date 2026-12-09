import { FS, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';

/**
 * primitives/Segmented: a toggle for 2-4 mutually exclusive views.
 *
 * The canonical control for in-place lens switches (Raw/Narrated, tab
 * filters, view modes) where tabs would be too heavy and a dropdown hides
 * the choices. Style by task, not HTML semantics (P8).
 *
 * THE DRAWING (shared controls unit 6, the proposal's item 8, "chosen as in 4"; guarded by
 * tests/components/segmentedTabsDrawing.test.jsx): square, a hairline box in the hairline ink, no
 * ground of its own, no shadow, 14 px at both sizes. The chosen option is the deepest ink, weight
 * 800, with a 2 px rule under in the same ink; the rest the secondary ink, weight 600, the rule kept
 * transparent so nothing moves when the choice does. The choice reads in two channels (weight and
 * the rule), not colour alone (P7). Nothing it does changed: `aria-pressed`, the group's name, the
 * 44 px floor at a phone.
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
        display: 'inline-flex', padding: 3, gap: 2,
        border: '1px solid var(--oc-ink-hairline)',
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
              borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer',
              borderBottomWidth: 2, borderBottomStyle: 'solid',
              borderBottomColor: active ? 'var(--oc-ink-deepest)' : 'transparent',
              background: 'transparent',
              // The oc ink ramp: the deepest ink for the chosen cell, the
              // receding secondary ink for the rest (organic craft §3 ink density).
              color: active ? 'var(--oc-ink-deepest)' : 'var(--oc-ink-secondary)',
              fontFamily: sans, fontSize: FS['14'],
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
