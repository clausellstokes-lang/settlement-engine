/**
 * EmptyState — the shared "designed empty room" primitive.
 *
 * An empty page (docs/BRAND_AND_STYLE.md, 7): a heading that says what will stand
 * here, one sentence on how to begin, one button. Flat paper, a hairline, square
 * corners, no shadow and no tint. No picture of an empty box and no joke.
 *
 * This is the INFORMATIONAL empty (empty gallery, no news yet, a tier with no
 * services). Its sibling CampaignEmptyState is the ACTIONABLE gold activation
 * callout for the no-campaign seam; the two stay distinct on purpose so the DM
 * can tell a place that is empty from one that waits for a press.
 *
 * a11y: the plate is a role="note" region named by its heading, so a screen
 * reader announces the empty state as one labelled unit. Copy never rides a
 * native `title=` (title census) and the prop is `heading`, never `title`, so
 * the primitive cannot re-introduce the tooltip-census offender either.
 */
import Button from './Button.jsx';
import { INK, BODY, BORDER, CARD, FS, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';

/**
 * @param {object}   props
 * @param {string}    props.heading  what will stand here (also the accessible name)
 * @param {React.ReactNode} [props.body]  one line on what will stand here and how to begin
 * @param {{ label: string, onClick: () => void, Icon?: React.ComponentType, variant?: string }} [props.action]  optional single CTA
 * @param {'center'|'start'} [props.align='start']  text/box alignment
 *
 * NO LEADING-GLYPH CHANNEL (lane LU-2). This primitive used to take an `Icon`
 * and render it UNGATED — the doc said "map-context surfaces only", but nothing
 * enforced that, and all four call sites in the app were gallery surfaces, i.e.
 * outside the map Provider, rendering lucide straight through the icons-off
 * redesign. `accent` existed solely to colour that glyph gold. Both are gone
 * with the call sites; an empty state's channels are its heading, its body and
 * its one CTA. Re-adding a glyph here would need a lucide import at the call
 * site, which tests/lint/lucideTotality.test.js reds as a new offender.
 */
//
// THE NEW LOOK (LOOK PANELS 6, unit 2): outside the map the empty state is a note on the paper: no ground, no edge, no
// inset at the sides; the heading in the deepest ink and the body in the body's ink, read from the root
// (`organicVars.css`, which the first paint loads). Inside the map's gate (the map's own news panel mounts it) the old
// plate stands, byte for byte. Both lines are 14 px outside the map, the floor of a page. The weights, the role, the name, the words and the action unchanged. Pinned in
// tests/components/lookPanelsEmptyState.test.jsx.
export default function EmptyState({ heading, body, action, align = 'start' }) {
  const items = align === 'center' ? 'center' : 'flex-start';
  const mapForm = useIconsOn();
  return (
    <div
      role="note"
      aria-label={heading}
      style={mapForm ? {
        display: 'flex', flexDirection: 'column', alignItems: items, gap: SP.sm,
        padding: `${SP.lg}px ${SP.md}px`, textAlign: align,
        background: CARD, border: `1px solid ${BORDER}`,
      } : {
        display: 'flex', flexDirection: 'column', alignItems: items, gap: SP.sm,
        padding: `${SP.lg}px 0`, textAlign: align,
      }}
    >
      {heading && (
        <div style={{ color: mapForm ? INK : 'var(--oc-ink-deepest)', fontFamily: sans, fontSize: mapForm ? FS.md : FS['14'], fontWeight: 800, lineHeight: 1.4 }}>
          {heading}
        </div>
      )}
      {body && (
        <div style={{ color: mapForm ? BODY : 'var(--oc-ink-body)', fontFamily: sans, fontSize: mapForm ? FS.sm : FS['14'], lineHeight: 1.5, maxWidth: 460 }}>
          {body}
        </div>
      )}
      {action && typeof action.onClick === 'function' && (
        <Button
          variant={action.variant || 'primary'}
          size="sm"
          icon={action.Icon ? <action.Icon size={13} /> : undefined}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
