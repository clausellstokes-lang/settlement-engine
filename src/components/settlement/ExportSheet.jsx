/**
 * ExportSheet — Variant picker for PDF export.
 *
 * Replaces the single "Export PDF" button with a small modal where the
 * user chooses Draft Brief / Canon Dossier / Timeline Packet. Each
 * variant card explains what's in the artifact and what's not. The
 * primary action button label updates to match the choice so the
 * commit feels intentional.
 *
 * Phase-aware defaults:
 *   - draft phase   → suggests Draft Brief
 *   - canon phase   → suggests Canon Dossier
 *   - canon + many events → suggests Timeline Packet (recap mode)
 *
 * Some variants are disabled by phase: a Timeline Packet from a draft
 * settlement would print an empty timeline chapter, which is useless.
 *
 * THE NEW LOOK (LOOK PANELS 1, part 3): one sheet of the page's paper over the dimmed page, ruled by
 * hairlines in the page's own ink; no shadow and no icon; each kind of export an entry ruled off from
 * the next, the picked one marked by its tick; the close a verb that says its name. Pinned in
 * tests/components/lookPanelsExportSheet.test.jsx.
 *
 * K2 IN PLACE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on 2026-12-20, the sign-in the one pop-up kept): the
 * sheet is a part of the page's flow where it is mounted, ruled by a hairline above and below; no layer, no dim, no box,
 * nothing modal. The mark goes to its title when it opens (brought into view); Escape inside it answers Close. Every word,
 * choice and control is kept. Pinned in tests/ui/exportSheetInPlace.test.jsx.
 */

import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js';
import { useState, useEffect, useRef } from 'react';
import { FS, swatch } from '../theme.js';
import { useStore } from '../../store/index.js';
import { PDF_VARIANTS } from '../../pdf/variants.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';


// pdf-5: canon-only flagship variants. Their headline chapters (timeline / live
// Faith & War) are `if-canon`, so a DRAFT-phase export of one silently drops them.
// Disable them off-canon with a reason, exactly as timeline_packet always did.
const CANON_ONLY_VARIANTS = new Set(['timeline_packet', 'campaign_state']);

/**
 * @param {Object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {(variant: 'draft_brief'|'canon_dossier'|'timeline_packet', useAi?: boolean) => Promise<void>} props.onExport
 * @param {(variant: 'draft_brief'|'canon_dossier'|'timeline_packet', useAi?: boolean) => Promise<void>} [props.onExportFoundry]
 *   Optional Foundry VTT module export (W-Session). When absent the sheet
 *   renders exactly as before — no Format section, PDF-only.
 * @param {boolean} [props.exporting]
 */
export default function ExportSheet({ open, onClose, onExport, onExportFoundry, exporting }) {
  const mobile = useIsMobile();
  const phase    = useStore(s => s.phase);
  const eventCount = useStore(s => s.eventLog?.length ?? 0);
  const suggested = suggestVariant(phase, eventCount);
  const [picked, setPicked] = useState(suggested);
  // §2a — export source. When an AI narrative overlay exists the user chooses
  // raw simulation vs AI-enhanced; defaults to AI-enhanced when available.
  // buildViewModel swaps the dossier body on narrativeMode.
  const aiSettlement = useStore(s => s.aiSettlement);
  const hasAi = !!aiSettlement;
  const [useAi, setUseAi] = useState(hasAi);
  // W-Session — export format. 'pdf' is the default and the only option when
  // the caller doesn't provide onExportFoundry (drafts, legacy mounts).
  // effectiveFormat guards the stranded case: a picked 'foundry' survives in
  // state across close/reopen, but if the prop is withdrawn meanwhile (flag
  // killswitch), the CTA must fall back to PDF rather than call undefined.
  const hasFoundry = typeof onExportFoundry === 'function';
  const [format, setFormat] = useState('pdf');
  const effectiveFormat = hasFoundry ? format : 'pdf';
  // K2 IN PLACE: on opening, the part is brought into view and the mark goes to its title. No trap. Called before the `!open`
  // early return so hook order stays stable.
  const partRef = useRef(/** @type {HTMLElement | null} */ (null));
  useEffect(() => {
    if (!open) return;
    const title = partRef.current?.querySelector('h2');
    title?.scrollIntoView?.({ block: 'nearest' });
    title?.focus?.();
  }, [open]);

  // pdf-export-2: the sheet is ALWAYS-MOUNTED (SettlementDetail keeps it in the
  // tree). A canon-only variant picked in canon then uncanonized to draft would
  // otherwise stay `picked` and export a GUTTED document (the exact hole pdf-5's
  // disable fix targeted). A fresh open re-syncs useAi to the current AI overlay
  // too (was frozen at first mount).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setUseAi(hasAi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const isDisabledVariant = (id) => CANON_ONLY_VARIANTS.has(id) && phase !== 'canon';
  // effectivePicked mirrors effectiveFormat: a picked-then-stranded canon-only
  // variant falls back to the suggested variant for THIS phase, so the CTA never
  // exports a gutted PDF regardless of the mounted-state pick.
  const effectivePicked = isDisabledVariant(picked) ? suggested : picked;

  // the one suggested for where the settlement stands first, then the rest A to Z
  const variants = orderByGroup(Object.entries(PDF_VARIANTS).map(([id, spec]) => ({
    id, ...spec,
    disabled: isDisabledVariant(id),
    disabledReason: isDisabledVariant(id)
      ? 'Available once the settlement is canonized.'
      : null,
  })), { nameOf: (v) => v.label, groupOf: (v) => (v.id === suggested ? 'suggested' : 'rest'), sequence: ['suggested', 'rest'] }).flatMap((g) => g.members);

  return (
    // K2 IN PLACE: a part of the page's flow; Escape inside it answers Close, as the dialog's did.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={partRef}
      aria-labelledby="export-sheet-title"
      style={partStyle}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
    >
      <div style={sheetStyle}>
        <header style={headerStyle}>
          <h2 id="export-sheet-title" tabIndex={-1} style={titleStyle}>
            {t('export.sheetTitle')}
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} style={verbStyle}>Close</button>
        </header>

        <div style={{ padding: '4px 12px 12px', display: 'flex', flexDirection: 'column' }}>
          {variants.map(v => (
            <VariantCard
              key={v.id}
              v={v}
              picked={picked === v.id}
              onPick={() => !v.disabled && setPicked(v.id)}
            />
          ))}
        </div>

        {hasFoundry && (
          <div style={{ padding: '0 12px 8px' }}>
            <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: swatch.inkMag3, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Format</div>
            <div data-blot-set style={{ display: 'flex', gap: 6 }}>
              {[{ id: 'pdf', label: 'PDF Dossier' }, { id: 'foundry', label: 'Foundry VTT Module' }].map(opt => (
                <Button
                  key={opt.id}
                  variant={format === opt.id ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setFormat(opt.id)}
                  aria-pressed={format === opt.id}
                  style={{ flex: 1 }}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
            {format === 'foundry' && (
              <div style={{ fontSize: proseFontSize(FS.xxs, mobile), color: swatch.inkMag3, fontStyle: 'italic', lineHeight: 1.4, marginTop: 6 }}>
                A module zip: the dossier as journal pages.
              </div>
            )}
          </div>
        )}

        {hasAi && (
          <div style={{ padding: '0 12px 4px' }}>
            <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: swatch.inkMag3, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Source</div>
            <div data-blot-set style={{ display: 'flex', gap: 6 }}>
              {orderByName([{ ai: false, label: 'Without narrative' }, { ai: true, label: 'With narrative' }], (o) => o.label).map(opt => (
                <Button
                  key={opt.label}
                  variant={useAi === opt.ai ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setUseAi(opt.ai)}
                  aria-pressed={useAi === opt.ai}
                  style={{ flex: 1 }}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        <footer style={footerStyle}>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={exporting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => (effectiveFormat === 'foundry' ? onExportFoundry(effectivePicked, useAi) : onExport(effectivePicked, useAi))}
            disabled={exporting}
            busy={exporting}
          >
            {exporting
              ? (effectiveFormat === 'foundry' ? 'Building Module…' : 'Building PDF…')
              : <>Export {effectiveFormat === 'foundry' ? `${PDF_VARIANTS[effectivePicked].label} Module` : PDF_VARIANTS[effectivePicked].label}</>}
          </Button>
        </footer>
      </div>
    </section>
  );
}

function VariantCard({ v, picked, onPick }) {
  const mobile = useIsMobile();
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={v.disabled}
      aria-pressed={picked}
      title={v.disabled ? v.disabledReason : v.description}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '10px 0',
        // An entry of the page (LOOK PANELS 1, part 3): no fill and no box, ruled off from the next by
        // a hairline; the pick is carried by aria-pressed and the trailing tally mark, as before.
        background: 'none',
        border: 'none',
        borderBottom: '1px solid var(--oc-ink-hairline)',
        cursor: v.disabled ? 'not-allowed' : 'pointer',
        opacity: v.disabled ? 0.5 : 1,
        textAlign: 'left',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: FS.md, fontWeight: 700, color: swatch.inkMag }}>
          {v.label}
        </div>
        <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: swatch.inkMag3, marginTop: 2, lineHeight: 1.4 }}>
          {v.description}
        </div>
        {v.disabled && v.disabledReason && (
          <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: swatch.danger, marginTop: 4, fontStyle: 'italic' }}>
            {v.disabledReason}
          </div>
        )}
      </div>
      {picked && (
        <span aria-hidden="true" style={{ flexShrink: 0, alignSelf: 'center', fontSize: FS.md, fontWeight: 800, color: swatch.inkMag2 }}>
          ✓
        </span>
      )}
    </button>
  );
}

function suggestVariant(phase, eventCount) {
  if (phase === 'draft') return 'draft_brief';
  if (phase === 'canon' && eventCount >= 4) return 'timeline_packet';
  return 'canon_dossier';
}

// K2 IN PLACE: the part stands in the page's flow at the sheet's old width; no ground of its own, no box: a hairline above and below.
const partStyle = {
  width: 'min(480px, 100%)',
  margin: '0 auto',
};
const sheetStyle = {
  borderTop: '1px solid var(--oc-ink-hairline)',
  borderBottom: '1px solid var(--oc-ink-hairline)',
};
const headerStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '10px 12px',
  borderBottom: '1px solid var(--oc-ink-hairline)',
};
const titleStyle = {
  margin: 0, display: 'flex', alignItems: 'center', gap: 6,
  fontSize: 14, fontWeight: 700, color: '#1c1409',
  fontFamily: 'system-ui, -apple-system, sans-serif',
};
const footerStyle = {
  display: 'flex', justifyContent: 'flex-end', gap: 8,
  padding: 12,
  borderTop: '1px solid var(--oc-ink-hairline)',
};
// The close, a verb of the page (the kit's action form): a word in the page's ink, underlined, no box.
const verbStyle = {
  background: 'none', border: 'none', padding: 0, cursor: 'pointer',
  fontFamily: "'Nunito', system-ui, sans-serif", fontSize: 13, fontWeight: 700,
  color: 'var(--oc-ink-strong)', textDecoration: 'underline', textUnderlineOffset: 3,
};
