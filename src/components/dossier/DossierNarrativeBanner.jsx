import { FS, swatch } from '../theme.js';
import ProseParagraph from '../ProseParagraph.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';;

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
}) {
          // THE PHONE PROSE FLOOR — the thesis and the per-tab note ARE the prose
          // this banner exists to carry. Its eyebrow keeps its own step.
          const mobile = useIsMobile();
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
                // ON THE PAPER (CARDS 3, AA-9 point 4; the aside's form, the chair's ruling of 06:56 UTC): no ground, no
                // side bar; the prose is the kit's Quotation below. The old bar's 3 px join the left padding, so the
                // eyebrow keeps its place. Spacing (a bottom margin) separates the banner from tab content.
                padding: '12px 18px 12px 21px',
                margin: '0 0 12px',
                opacity: aiRegenerating ? 0.55 : 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: FS.md, flexShrink: 0, marginTop: 2, color: swatch['#5A6E82'] }}>{'\u2726'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* One label vocabulary across every narrative-layer shell (the
                      action strip, this banner, the per-tab note): "Narrated",
                      the bar's own word, in one violet treatment. */}
                  <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: swatch['#5A6E82'], textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                    Narrated
                  </div>
                  {/* THE KIT'S QUOTATION (organicDevices.css `.lk-quote`: indented italic, no rule at its left) */}
                  <blockquote className="lk-quote">
                  {showThesis
                    ? nsrc.thesis.split(/\n\n+/).map((para, i, arr) => (
                        <p key={i} style={{ margin: 0, marginBottom: i < arr.length - 1 ? 10 : 0, fontSize: proseFontSize(FS.md, mobile), color: swatch['#2D1F0E'], lineHeight: 1.65, fontFamily: 'Georgia, serif' }}>
                          <ProseParagraph text={para.trim()} />
                        </p>
                      ))
                    : <p style={{ margin: 0, fontSize: proseFontSize(FS.md, mobile), color: swatch['#2D1F0E'], lineHeight: 1.65, fontFamily: 'Georgia, serif' }}>
                        <ProseParagraph text={note} />
                      </p>}
                  </blockquote>
                </div>
              </div>
            </div>
          );
}
