import { useId, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { FS, SP, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import Badge from './Badge.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE FOLD'S MARK (LOOK PANELS 6, P6-1b; the chair's ruling of 17:34 UTC on the owner's word): the pair the dossier's
// section heads draw (`.lk-secfold__summary::after` in src/styles/organicDevices.css), never sideways. CORRECTED BY THE
// CHAIR at 18:41 UTC on the owner's words (LOOK PANELS 7, unit (b)): the triangle points UP while the part is folded and
// DOWN while it is open. This one place turns the pair, for the part's own form and the `sheet` form (Create's sheet).
const FOLD_MARK = Object.freeze({ folded: '▴', open: '▾' });

export default function Disclosure({
  title,
  count = null,
  hint = null,
  defaultOpen = false,
  children,
  actions = null,
  compact = false,
  onFirstOpen,
  style,
  sheet = false,
  open: openProp,
  onOpenChange,
}) {
  // a11y: the trigger names its panel (ported master fix — aria-controls pairs
  // with aria-expanded so AT users can jump to the disclosed region).
  const mobile = useIsMobile();
  const panelId = useId();
  // DRIVEN BY ITS CALLER (opt-in, SITE-PAGE CREATE K, 2026-12-09; first caller Create's one search for the constraint
  // section): when the caller gives `open`, the fold shows that, and a click asks the caller through `onOpenChange`
  // (onFirstOpen still fires once, on the first click that opens). When the caller gives neither, the fold keeps its
  // own state exactly as before. @enforced-by tests/components/createFormFrame.test.jsx
  const driven = openProp !== undefined;
  const [ownOpen, setOpen] = useState(defaultOpen);
  const open = driven ? !!openProp : ownOpen;
  // Fire onFirstOpen once, the first time the section is revealed. Lets a
  // call site lazily teach a deep control (analytics step, coach) without a
  // separate effect. Pre-armed when defaultOpen so it doesn't fire on mount.
  const fired = useRef(defaultOpen);
  // Icons-off everywhere but the Realm map (IconsContext). The open/closed
  // chevron is an AFFORDANCE, not decoration, so it keeps a channel: outside
  // the map it falls back to the unicode TEXT chevron IconsContext.js names as
  // exempt from the gate. The fallback keeps the icon's 14px box so the title
  // does not shift horizontally between the open and closed states.
  const iconsOn = useIconsOn();
  const Icon = open ? ChevronDown : ChevronRight;
  const toggle = () => (driven ? onOpenChange?.(fireOnOpen(!open)) : setOpen((value) => {
    const next = !value;
    if (next && !fired.current && onFirstOpen) { fired.current = true; onFirstOpen(); }
    return next;
  }));
  function fireOnOpen(next) {
    if (next && !fired.current && onFirstOpen) { fired.current = true; onFirstOpen(); }
    return next;
  }

  // ON THE GRAMMAR'S SHEET (opt-in, SITE-PAGE CREATE H, 2026-12-09; first caller Create's Advanced at a desk): the
  // same section, button, aria-expanded, aria-controls, glyph, title, count, hint and actions, drawn by CLASS alone
  // (`sheet-fold`, `-head`, `-mark`, `-title`, `-hint`, `-actions`, `-body`) so the page's own stylesheet under `.sg`
  // draws it (a hairline top rule, the hint at the right): no card fill, no border, no header band, no inline size.
  // Without `sheet` the render below is today's, byte for byte. @enforced-by tests/components/createFormFrame.test.jsx
  if (sheet) {
    return (
      <section className="sheet-fold" style={style}>
        <button type="button" className="sheet-fold-head" onClick={toggle} aria-expanded={open} aria-controls={panelId}>
          {iconsOn
            ? <Icon size={14} />
            : <span aria-hidden="true" className="sheet-fold-mark">{open ? FOLD_MARK.open : FOLD_MARK.folded}</span>}
          <span className="sheet-fold-title">{title}</span>
          {count != null && <Badge tone="muted">{count}</Badge>}
          {hint && !open && <span className="sheet-fold-hint">{hint}</span>}
          {actions && <span className="sheet-fold-actions">{actions}</span>}
        </button>
        {open && (
          <div id={panelId} className="sheet-fold-body">
            {children}
          </div>
        )}
      </section>
    );
  }

  // THE NEW LOOK (LOOK PANELS 6, unit 1): without `sheet` the disclosure is the kit's fold (`Fold`, organic/Devices.jsx),
  // drawn inline so that no kit sheet enters the first paint: one hairline top rule, no fill, no edge box, no header
  // band and no rule under the head, no inset at the sides; every ink the page's own, read from the root
  // (`organicVars.css`, which the first paint loads). The words, the head's parts and their order, the sizes, the roles,
  // the names and the wiring are unchanged. Pinned in tests/components/lookPanelsDisclosure.test.jsx.
  return (
    <section
      style={{
        borderTop: '1px solid var(--oc-ink-hairline)',
        ...style,
      }}
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: SP.sm,
          padding: compact ? `${SP.sm}px 0` : `${SP.md}px 0`,
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: sans,
        }}
      >
        {iconsOn
          ? <Icon size={14} color="var(--oc-ink-secondary)" />
          : <span aria-hidden="true" style={{
              width: 14, flexShrink: 0, textAlign: 'center',
              fontSize: chromeFontSize(FS.xs, mobile), lineHeight: 1, color: 'var(--oc-ink-secondary)',
            }}>{open ? FOLD_MARK.open : FOLD_MARK.folded}</span>}
        <span style={{
          flex: 1,
          minWidth: 0,
          color: 'var(--oc-ink-deepest)',
          fontSize: FS.sm,
          fontWeight: 900,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          {title}
        </span>
        {count != null && <Badge tone="muted">{count}</Badge>}
        {hint && !open && (
          <span style={{
            // The collapsed hint at the body's ink (2026-11-10: the muted ink read 3.6:1). Its only callers are the
            // Create page's (ConfigurationPanel's Fine-tune, the Layered panel's three deep sections).
            fontFamily: sans, fontSize: FS.sm, fontWeight: 500,
            color: 'var(--oc-ink-body)', letterSpacing: 0, textTransform: 'none',
          }}>
            {hint}
          </span>
        )}
        {actions && <span style={{ color: 'var(--oc-ink-strong)' }}>{actions}</span>}
      </button>
      {open && (
        <div id={panelId} style={{ padding: compact ? `0 0 ${SP.md}px` : `0 0 ${SP.lg}px` }}>
          {children}
        </div>
      )}
    </section>
  );
}
