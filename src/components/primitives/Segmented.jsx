import { SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { switchFace } from './switchFace.js';

/**
 * primitives/Segmented: a toggle for 2-4 mutually exclusive views.
 *
 * The canonical control for in-place lens switches (Raw/Narrated, tab
 * filters, view modes) where tabs would be too heavy and a dropdown hides
 * the choices. Style by task, not HTML semantics (P8).
 *
 * THE DRAWING (shared controls unit 6b, the chair's ruling (c), ONE DRAWING FOR EACH KIND OF CONTROL;
 * guarded by tests/components/segmentedTabsDrawing.test.jsx): a switch, so it tells its chosen side by
 * THE FILLED BOX, as Create's mode switch does, through the one face `primitives/switchFace.js`: the
 * chosen option filled with the strong ink, letters the page's tone, weight 800; the rest the button's
 * plain face, weight 600; each option its own 1 px hairline; square, no shadow, 14 px at both sizes.
 * The group has no box, no ground and no gap of its own. The choice reads in two channels (the fill
 * and the weight), not colour alone (P7). ITS SIZES ARE ITS OWN AND UNCHANGED: the group's padding
 * (4 px by 3 px) keeps its outer box exactly as wide and tall as the 3 px padding, 1 px box and 2 px
 * gap did; each option's 1 px hairline top and bottom takes the place of the 2 px rule under. Nothing
 * it does changed: `aria-pressed`, the group's name, the 44 px floor at a phone.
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
        // no box and no gap (the switch's face); the padding keeps the outer size the box gave
        display: 'inline-flex', padding: '4px 3px', gap: 0,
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
            className="oc-m-press sf-btn"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: SP.xs,
              // undefined off-mobile: React emits no minHeight at all, so the
              // desktop style attribute is byte-identical to before.
              minHeight,
              padding: `${padY}px ${padX}px`,
              cursor: 'pointer',
              fontFamily: sans,
              // THE SWITCH'S FACE, from its one place: the filled box (ground, hairline, letters, weight, 14 px)
              ...switchFace(active),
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
