import { swatch } from '../theme.js';
import ProseParagraph from '../ProseParagraph.jsx';
import AvailableAtLaunchMark from '../pricing/AvailableAtLaunchMark.jsx';
import { creditsOpen } from '../../lib/launchGate.js';

/** ROW 479: the passage in the page's own face at the size of its text; the label at the size of the page's labels. */
const PASSAGE = Object.freeze({ fontSize: 'var(--oc-type-body)', color: swatch['#2D1F0E'], lineHeight: 1.55, fontFamily: "'Lora', 'Crimson Text', Georgia, serif" });

// ── Banner above tab content ──────────────────────────────────────────────
// Thesis (identity-level prose) / per-tab note (lens) banner. Extracted
// verbatim from the IIFE that lived inside OutputContainer's content column.
// Presentational only: the parent computes nothing here that it didn't before;
// it just threads the same values in as props.
export default function DossierNarrativeBanner({
  showNarrative,
  aiSettlement,
  publicDossier,
  rawSettlement,
  selectedTab,
  aiRegenerating,
  sample = false, // SAMPLE WORDS: the passage was written for a sample settlement; a settlement of the reader's own is narrated from launch on
}) {
          // Owner views read the narrative overlay (aiSettlement); a public gallery
          // dossier embeds the narrative INTO the published settlement, so read the
          // thesis / per-tab note from the rendered settlement there. Either way
          // this only surfaces already-published narrative prose (the lens never
          // appears on an un-narrated dossier — there's no thesis to show).
          const nsrc = (showNarrative && aiSettlement) ? aiSettlement : (publicDossier ? rawSettlement : null);
          if (!nsrc) return null;
          const THESIS_TABS = ['summary', 'overview'];
          const NOTE_TABS = ['economics', 'services', 'power', 'defense', 'npcs', 'history', 'resources', 'viability'];
          const showThesis = THESIS_TABS.includes(selectedTab) && typeof nsrc.thesis === 'string' && nsrc.thesis.length > 0;
          const note = NOTE_TABS.includes(selectedTab) ? nsrc.narrativeNotes?.[selectedTab] : null;
          const showNote = typeof note === 'string' && note.length > 0;
          if (!showThesis && !showNote) return null;

          return (
            <div
              style={{
                // ON THE PAPER (CARDS 3, AA-9 point 4; the aside's form): no ground, no side bar; the prose is the kit's
                // Quotation below. Its label stands at the page's own margin (`.lk-page`'s side room), as every label does.
                padding: '12px clamp(1rem, 4vw, 2.5rem)',
                margin: '0 0 12px',
                opacity: aiRegenerating ? 0.55 : 1,
              }}
            >
              {/* One label vocabulary across every narrative-layer shell (the
                  action strip, this banner, the per-tab note): "Enhanced",
                  the bar's own word, in one violet treatment. */}
              <div style={{ fontSize: 'var(--oc-type-uiS)', fontWeight: 800, color: swatch['#5A6E82'], textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                Enhanced{sample && !creditsOpen() && <span style={{ fontWeight: 400, letterSpacing: 'normal' }}><AvailableAtLaunchMark /></span>}
              </div>
              {/* THE KIT'S QUOTATION (organicDevices.css `.lk-quote`: indented italic, no rule at its left) */}
              <blockquote className="lk-quote">
              {showThesis
                ? nsrc.thesis.split(/\n\n+/).map((para, i, arr) => (
                    <p key={i} style={{ margin: 0, marginBottom: i < arr.length - 1 ? 10 : 0, ...PASSAGE }}>
                      <ProseParagraph text={para.trim()} />
                    </p>
                  ))
                : <p style={{ margin: 0, ...PASSAGE }}>
                    <ProseParagraph text={note} />
                  </p>}
              </blockquote>
            </div>
          );
}
