import { FS, SP, INK, BODY, sans, serif_ } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * primitives/PageHeader — the canonical top-of-page header.
 *
 * One header idiom across every standalone surface (Library, Compendium,
 * Gallery, Pricing, Account, About, Admin): an optional uppercase-gold
 * eyebrow, a serif title, an optional italic serif subtitle, and a
 * right-aligned actions slot. Replaces the bespoke per-page headers each
 * surface used to roll, so the section title reads the same everywhere
 * and the squint test finds one focal title per page (P4 / P6 / P11).
 *
 * The title stays below the settlement-name display size on the dossier
 * so a page label never out-shouts a settlement's identity (P4).
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.eyebrow]   small uppercase gold kicker
 * @param {React.ReactNode} props.title       the serif page title
 * @param {React.ReactNode} [props.subtitle]  italic serif supporting line
 * @param {React.ReactNode} [props.actions]   right-aligned controls
 * @param {'lg'|'sm'} [props.size='lg']
 * @param {keyof JSX.IntrinsicElements} [props.as='h1']  heading element
 * @param {object} [props.titleStyle]  a caller's own face for the title (a sheet page of the new look), after the default
 * @param {string} [props.id]                 id for the heading (aria-labelledby targets)
 */
export default function PageHeader({
  eyebrow, title, subtitle, actions,
  size = 'lg', as: Title = 'h1', id, titleStyle,
}) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
      gap: SP.lg, flexWrap: 'wrap', marginBottom: SP.xl,
    }}>
      {/* the title and its line run to the paper's end, or to the controls beside them: a line of words keeps 340 px before the
          controls take a row of their own, a title alone only its own width */}
      <div style={{ flex: subtitle ? '1 1 340px' : '1 1 auto', minWidth: 0 }}>
        {eyebrow && (
          <div style={{
            fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800,
            letterSpacing: '0.12em', textTransform: 'uppercase',
            color: BODY, marginBottom: SP.xs, // the body's ink (LINK REACH 1, unit (38)(c): the gold stood at 4.18 to 1)
          }}>
            {eyebrow}
          </div>
        )}
        <Title id={id} style={{
          margin: 0, fontFamily: serif_,
          fontSize: size === 'lg' ? FS['28'] : FS['22'],
          fontWeight: 700, color: INK, lineHeight: 1.14, ...titleStyle,
        }}>
          {title}
        </Title>
        {subtitle && (
          <p style={{
            margin: `${SP.xs}px 0 0`, fontFamily: serif_,
            fontSize: FS.lg, fontStyle: 'italic',
            color: BODY, lineHeight: 1.5,
          }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', alignItems: 'center' }}>
          {actions}
        </div>
      )}
    </div>
  );
}
