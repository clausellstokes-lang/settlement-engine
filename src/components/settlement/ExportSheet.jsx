/**
 * ExportSheet — the part of a settlement's page that makes its file.
 *
 * THE KINDS OF EXPORT ARE AN OLD CANON SETTLEMENT'S ALONE (NEW WORDS 16, sheet 10 row 1200): Draft Brief and Canon
 * Dossier print the same pages but for three parts a canon settlement alone prints, and the other two cannot be chosen
 * before canon, which no settlement can reach any more. So every other settlement is offered the format and the source
 * only, and its file is made as today's default kind (the Foundry module's own id holds the kind, so a module made
 * again takes the place of the earlier one). Old canon settlements keep their four.
 *
 * Phase-aware defaults:
 *   - draft phase   → Draft Brief
 *   - canon phase   → suggests Canon Dossier
 *   - canon + many events → suggests Timeline Packet (recap mode)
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

import { orderByGroup } from '../../design/organic/lookOrder.js';
import { useState, useEffect, useRef } from 'react';
import { FS, swatch } from '../theme.js';
import { useStore } from '../../store/index.js';
import { PDF_VARIANTS } from '../../pdf/variants.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import { GroupLabel } from '../organic/Devices.jsx';
import '../../styles/organicDevices.css';
import { printSheetNow } from '../../lib/printSheet.js';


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
  // THE SHEET (2026-12-26): kept on this device; the exporter reads it there itself, so nothing is handed to onExport.
  const { sheetSize, paper } = printSheetNow(useStore(s => s.displayPrefs));
  const setPrintSize = useStore(s => s.setPrintSize);
  const setPrintPaper = useStore(s => s.setPrintPaper);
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

  // While the panel is open and a PDF is what it would make, the exporter is fetched and one worker stands ready, so that the press does
  // not wait for their start. When the panel goes, an idle worker goes with it; one that is drawing is not idle and draws on.
  useEffect(() => {
    if (!open || effectiveFormat !== 'pdf' || typeof Worker !== 'function') return undefined;
    let gone = false;
    const exporter = import('../../utils/generateSettlementPDF.js').catch(() => null); // the press itself tells of a file that does not load
    exporter.then((m) => { if (!gone) m?.readyPdfWorker(); });
    return () => { gone = true; exporter.then((m) => m?.dropIdlePdfWorker()); };
  }, [open, effectiveFormat]);

  if (!open) return null;

  // the four kinds are offered on a canon settlement alone; off it the pick is this phase's own (never a stale canon one)
  const offered = phase === 'canon';
  const effectivePicked = offered ? picked : suggested;
  // the one suggested for where the settlement stands first, then the rest A to Z
  const variants = offered ? orderByGroup(Object.entries(PDF_VARIANTS).map(([id, spec]) => ({ id, ...spec })),
    { nameOf: (v) => v.label, groupOf: (v) => (v.id === suggested ? 'suggested' : 'rest'), sequence: ['suggested', 'rest'] }).flatMap((g) => g.members) : [];
  const kind = offered ? PDF_VARIANTS[effectivePicked].label : null;
  const press = effectiveFormat === 'foundry'
    ? (kind ? `Export ${kind} Module` : 'Export Foundry module')
    : kind ? `Export ${kind}` : 'Export PDF';

  return (
    // K2 IN PLACE: a part of the page's flow; Escape inside it answers Close, as the dialog's did.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={partRef}
      aria-labelledby="export-sheet-title"
      className="lk-page"
      style={partStyle}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
    >
      <div style={sheetStyle}>
        <header style={headerStyle}>
          <div className="lk-sechead" style={{ margin: 0 }}>
            <h2 id="export-sheet-title" tabIndex={-1} className="lk-sechead__text">
              {t('export.sheetTitle')}
            </h2>
          </div>
        </header>

        {offered && (
          <div style={{ padding: '4px 12px 12px', display: 'flex', flexDirection: 'column' }}>
            {variants.map(v => (
              <VariantCard key={v.id} v={v} picked={effectivePicked === v.id} onPick={() => setPicked(v.id)} />
            ))}
          </div>
        )}

        {hasFoundry && (
          <div style={{ padding: '0 12px 8px' }}>
            <GroupLabel>Format</GroupLabel>
            <div data-blot-set style={{ display: 'flex', gap: 6 }}>
              {[{ id: 'pdf', label: 'PDF' }, { id: 'foundry', label: 'Foundry module' }].map(opt => (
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
              <p className="lk-detail lk-i lk-secondary" style={{ marginTop: 6 }}>
                A zip file for Foundry VTT, with the dossier as journal pages.
              </p>
            )}
          </div>
        )}

        {hasAi && (
          <div style={{ padding: '0 12px 4px' }}>
            <GroupLabel>Text</GroupLabel>
            <div data-blot-set style={{ display: 'flex', gap: 6 }}>
              {[{ ai: true, label: 'Narrated' }, { ai: false, label: 'Simulated' }].map(opt => (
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

        {/* a Foundry module has no paper */}
        {effectiveFormat === 'pdf' && (
          <>
            <SheetChoice label="Size" picked={sheetSize} onPick={setPrintSize} options={[{ id: 'A4', label: 'A4' }, { id: 'LETTER', label: 'US Letter' }]} />
            <SheetChoice label="Paper" picked={paper} onPick={setPrintPaper} options={[{ id: 'vellum', label: 'Vellum' }, { id: 'plain', label: 'Plain' }]} />
          </>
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
              ? (effectiveFormat === 'foundry' ? 'Making the Foundry module…' : 'Making the PDF…')
              : press}
          </Button>
        </footer>
      </div>
    </section>
  );
}

/** One choice of the printed sheet: its name, and its words side by side, as the format and the text are chosen above. */
function SheetChoice({ label, picked, onPick, options }) {
  return (
    <div style={{ padding: '0 12px 8px' }}>
      <GroupLabel>{label}</GroupLabel>
      <div data-blot-set style={{ display: 'flex', gap: 6 }}>
        {options.map(opt => (
          <Button
            key={opt.id}
            variant={picked === opt.id ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onPick(opt.id)}
            aria-pressed={picked === opt.id}
            style={{ flex: 1 }}
          >
            {opt.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

function VariantCard({ v, picked, onPick }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={picked}
      title={v.description}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '10px 0',
        // An entry of the page (LOOK PANELS 1, part 3): no fill and no box, ruled off from the next by
        // a hairline; the pick is carried by aria-pressed and the trailing tally mark, as before.
        background: 'none',
        border: 'none',
        borderBottom: '1px solid var(--oc-ink-hairline)',
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 'var(--lk-t3)', fontWeight: 700, color: 'var(--_ink)' }}>
          {v.label}
        </div>
        <div style={{ fontSize: 'var(--lk-t4)', color: 'var(--_ink-secondary)', marginTop: 2, lineHeight: 1.4 }}>
          {v.description}
        </div>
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
// It takes the page's letters and inks from the kit's page (.lk-page) and none of its padding or ground.
const partStyle = {
  width: 'min(480px, 100%)',
  margin: '0 auto',
  padding: 0,
  background: 'none',
};
const sheetStyle = {
  borderTop: '1px solid var(--oc-ink-hairline)',
  borderBottom: '1px solid var(--oc-ink-hairline)',
};
const headerStyle = {
  padding: '10px 12px',
  borderBottom: '1px solid var(--oc-ink-hairline)',
};
const footerStyle = {
  display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, // in the bookmarks' narrow box the two stand one under the other
  padding: 12,
  borderTop: '1px solid var(--oc-ink-hairline)',
};
