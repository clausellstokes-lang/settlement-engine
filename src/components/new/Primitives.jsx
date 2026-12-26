import { useState } from 'react';
import { FS, BODY, swatch, MUTED, seenThrough } from '../theme.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import InfoPill from '../primitives/InfoPill.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { FLUSH } from '../../design/flush.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

export const serif = { fontFamily: 'Crimson Text, Georgia, serif' };
export const sans  = { fontFamily: 'Nunito, sans-serif' };

/**
 * TabIntro — one-line italic prose-l intro shown beneath every tab title.
 * Source: UI Redesign §18.9 — sets the tone for each tab in one line.
 *
 * Usage:
 *   <TabIntro tabKey="overview" />
 *
 * tabKey is the same key used in copy.tabs.* (overview, summary,
 * economics, power, defense, history, relationships, plotHooks,
 * dailyLife, services, resources, viability, npcs, dmCompass).
 */
export function TabIntro({ tabKey }) {
  // THE PHONE PROSE FLOOR — the tone line IS the caption this primitive carries.
  // Bound above the missing-key early return so the hook order is stable.
  const mobile = useIsMobile();
  const line = t(`tabs.${tabKey}`);
  // If the key is missing the t() helper returns the key string itself
  // ("tabs.overview"). Render nothing in that case rather than a broken
  // pseudo-string — keeps adoption safe.
  if (!line || line === `tabs.${tabKey}`) return null;
  return (
    // Quiet supporting caption, NOT a heading: demoted from FS.xl (near the
    // settlement-name size) to FS.sm muted so the scan hits the settlement
    // identity + state first and the tone line reads as a subordinate caption,
    // not the layer-cake's top headline. Shared by every tab. (P4 / P6.)
    <p style={{
      margin: '0 0 12px 0',
      fontFamily: 'Crimson Text, Georgia, serif',
      fontSize: proseFontSize(FS.sm, mobile),
      fontStyle: 'italic',
      color: BODY,       // ink-600 — keeps AA on the readable caption
      lineHeight: 1.5,
    }}>
      {line}
    </p>
  );
}

// Safe string coercer. Never dumps raw JSON onto a dossier surface (C3
// finding 13): an unexpected object falls back to its first string field,
// then a quiet dash; arrays read as a joined list, and known keys recurse
// (so a nested shape can never reach React as an object child).
export const Ti = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(Ti).filter(Boolean).join(', ');
  if (typeof v === 'object') {
    const known = v.product || v.name || v.chain || v.hook || v.description || v.title;
    if (known) return Ti(known);
    const first = Object.values(v).find((x) => typeof x === 'string' && x);
    return first || '–';
  }
  return String(v);
};

// Collapsible section with Crimson header + ▴/▾, folded/open (Sn in original)
export function Collapsible({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const mobile = useIsMobile();
  return (
    // marginBottom 0 (owner order 2026-07-22, flush sweep): dossier cards sit
    // flush, no inter-card parchment gap.
    <div style={{ ...FLUSH, border: '1px solid #e0d0b0', overflow: 'hidden' }}>
      <Button
        variant="secondary"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        fullWidth
        style={{
          justifyContent: 'space-between',
          padding: '9px 13px', background: open ? '#f5ede0' : '#faf8f4', border: 'none',
          textAlign: 'left', borderBottom: open ? '1px solid #e0d0b0' : 'none',
          borderRadius: 0, fontWeight: 600, WebkitTapHighlightColor: 'transparent',
        }}
      >
        <span style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS.lg, fontWeight: 600, color: swatch.inkMag }}>{title}</span>
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontWeight: 600 }}>{open ? '▾' : '▴'}</span>
      </Button>
      {open && <div style={{ padding: '12px 13px', background: swatch['#FAF8F4'] }}>{children}</div>}
    </div>
  );
}
// Alias for HistoryTab import

// Section header (Ra in original) - optionally collapsible
/**
 * `help` (X-42, the owner 2026-11-02): a generic line from copy/sectionHelp.js worn as a ? pill
 * beside the title. On the collapsible form the pill sits OUTSIDE the toggle (a button inside a
 * button is not HTML), in the same header row.
 */
export function Section({ title, collapsible = false, defaultOpen = true, accent, help, children }) {
  const [open, setOpen] = useState(defaultOpen);
  if (collapsible) {
    const borderColor = accent ? seenThrough(accent, '50') : '#e0d0b0';
    const headerBg   = accent ? seenThrough(accent, '12') : (open ? '#f5ede0' : '#faf8f4');
    const titleColor = accent || '#1b1408';
    return (
      // marginBottom 0 (owner order 2026-07-22, flush sweep): flush dossier cards. FLUSH (X-44,
      // 2026-11-02): the top edge over the previous block's bottom edge, so two edges paint as one.
      <div style={{ ...FLUSH, border: `1px solid ${borderColor}`, borderLeft: accent ? `3px solid ${accent}` : '1px solid #e0d0b0', overflow: 'hidden' }}>
        {/* A span, not a div: a reader that finds the title and walks up to the nearest div lands
            on the section itself, as it did before the pill had a row of its own. */}
        <span style={{ display: 'flex', alignItems: 'stretch', background: headerBg, borderBottom: open ? `1px solid ${borderColor}` : 'none' }}>
          <Button
            variant="secondary"
            aria-expanded={open}
            onClick={() => setOpen(v => !v)}
            fullWidth
            style={{
              justifyContent: 'space-between', flex: 1, minWidth: 0,
              padding: '9px 13px', background: 'transparent', border: 'none',
              textAlign: 'left', borderRadius: 0, fontWeight: 600, WebkitTapHighlightColor: 'transparent',
            }}
          >
            <span style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS.lg, fontWeight: 600, color: titleColor }}>{title}</span>
            <span style={{ fontSize: FS.sm, color: MUTED }}>{open ? '▾' : '▴'}</span>
          </Button>
          {help && <span style={{ display: 'inline-flex', alignItems: 'center', paddingRight: 10 }}><InfoPill text={help} /></span>}
        </span>
        {open && <div style={{ padding: '12px 13px', background: swatch['#FAF8F4'] }}>{children}</div>}
      </div>
    );
  }
  return (
    // marginBottom 0 (owner order 2026-07-22, flush sweep): flush dossier sections.
    <div style={{ marginBottom: 0 }}>
      <div style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS.xl, fontWeight: 600, color: swatch.inkMag, borderBottom: '1px solid #e0d0b0', paddingBottom: 5, marginBottom: 12 }}>
        {title}{help && <InfoPill text={help} />}
      </div>
      {children}
    </div>
  );
}

export function SectionHeader({ title, count }) {
  return (
    <div style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS.xl, fontWeight: 600, color: swatch.inkMag, borderBottom: '1px solid #e0d0b0', paddingBottom: 5, marginBottom: 12, display: 'flex', alignItems: 'baseline', gap: 8 }}>
      {title}
      {count !== undefined && <span style={{ fontSize: FS.sm, color: MUTED, fontFamily: 'Nunito, sans-serif', fontWeight: 400 }}>({count})</span>}
    </div>
  );
}

// Stat card with left border — Ma in original

// Accent card (left border) — Es in original

// Basic card
export function Card({ children, style }) {
  return (
    <div style={{ background: swatch['#FAF8F4'], border: '1px solid #e0d0b0', padding: '10px 14px', ...style }}>
      {children}
    </div>
  );
}

// Score bar — nl in original

// Power bar — j1 in original

// Stat row

// Inline badge

// Small pill tag
export function Tag({ color, bg, border, children }) {
  const mobile = useIsMobile();
  const c = color || '#6b5340';
  return (
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 600, color: c, background: bg || seenThrough(c, '18'), border: '1px solid ' + (border || seenThrough(c, '40')), padding: '2px 9px', display: 'inline-block', margin: '2px 3px 2px 0' }}>
      {children}
    </span>
  );
}

// Role badge pill — u1 in original

// Influence dots — h1 in original

// Plot hook row
export function PlotHook({ text, source, color }) {
  // THE PHONE PROSE FLOOR: the hook sentence. The source label is the row's furniture
  // and keeps its own step. (ProseBlock is NOT touched here: the chair unifies it onto
  // proseScale on the consist.) NO MARK (site defects J, 2026-12-14): the row's mark was
  // written as JSX text, where an escape is not read, so the six characters of its code
  // printed before every hook; a mark is a picture, and the row prints none.
  const mobile = useIsMobile();
  const c = color || '#5a2a8a';
  const txt = Ti(text);
  return (
    <div style={{ display: 'flex', gap: 8, padding: '6px 0', borderBottom: '1px solid #f0e8d8' }}>
      <div style={{ flex: 1 }}>
        {source && <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: c, marginBottom: 2 }}>{source}</div>}
        <p style={{ margin: 0, fontSize: proseFontSize(FS.sm, mobile), color: swatch.inkMag, lineHeight: 1.45, fontStyle: 'italic' }}>{txt}</p>
      </div>
    </div>
  );
}

// Dark card

// Parchment left-border card

// Empty state
export function Empty({ message }) {
  // THE PHONE PROSE FLOOR — every tab's empty state is a sentence the reader
  // reads, and this is the one place all of them render.
  const mobile = useIsMobile();
  return <div style={{ padding: '24px 0', textAlign: 'center', color: MUTED, fontSize: proseFontSize(FS.md, mobile), fontStyle: 'italic' }}>{message}</div>;
}

// Summary accordion card — js in original (mobile=accordion, desktop=always open)
