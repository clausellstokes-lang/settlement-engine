/**
 * PublicDossierView.jsx — Read-only renderer for shared public dossiers.
 *
 * Wraps OutputContainer in read-only mode and passes the settlement
 * object straight in (bypasses the store). Adds a small header strip
 * with title, tier, view count, and a "forge your own" CTA — the
 * gallery's whole point is to drive new sign-ups.
 *
 * Why not just reuse OutputContainer alone:
 *   The OutputContainer reaches into the store for the active
 *   settlement, AI state, regenerate handlers, etc. None of that
 *   applies to a public viewer. Wrapping it with explicit props and
 *   `readOnly` gives the public viewer a clean, owner-free surface.
 *
 * Privacy:
 *   No owner name, email, or display name is rendered — the dossier
 *   object is the world's view of the place, nothing more.
 */

import { ArrowRight } from 'lucide-react';
import OutputContainer from './OutputContainer.jsx';
import { OwnWordsContext } from './editKit/OwnWordsContext.jsx'; import { FromBeforeContext } from './new/readerRules.js';
import Button from './primitives/Button.jsx';
import { TIER_LABELS } from './new/design.js';
import { INK, BORDER, sans, serif_, SP, FS, swatch, PARCH, PARCH_100 } from './theme.js';
import { t } from '../copy/index.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize } from '../design/proseScale.js';

// STRIP-1 (owner ruling, ODQ §725): the SM-4 gallery town-map opt-in is GONE.
// A public dossier is the dossier — there is no [Dossier | Map] lens toggle and no
// map body to lazy-load, so this surface holds no map edge at all.

const NO_WORDS = Object.freeze([]);
const MUTED = swatch['#6B5340'];
const BODY  = swatch['#4A3B22'];

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function PublicDossierView({ dossier, onForge, showHeader = true, rail = null, barVisit = null, barWord = null, sample = false }) {
  const mobile = useIsMobile();
  if (!dossier || !dossier.settlement) {
    return (
      <div style={{
        padding: SP.xl, textAlign: 'center', color: BODY,
        fontFamily: sans, fontSize: FS.sm,
      }}>
        The settlement did not open. Reload the page.
      </div>
    );
  }

  const { settlement, name, tier, publishedAt, viewCount, shareDm } = dossier;
  // row 1223: the maker's words, by part and field, drawn where each part stands
  const ownWords = Array.isArray(dossier.ownWords) ? dossier.ownWords : NO_WORDS;
  const tierLabel = TIER_LABELS[tier] || tier;

  return (
    <article style={{ fontFamily: sans, color: INK }}>
      {/* Public-dossier banner */}
      {showHeader && <header style={{
        marginBottom: SP.lg,
        padding: `${SP.md}px ${SP.lg}px`,
        background: `linear-gradient(135deg, ${PARCH} 0%, ${PARCH_100} 100%)`,
        border: `1px solid ${BORDER}`,
        display: 'flex', alignItems: 'center', gap: SP.lg,
        flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{
            margin: 0, fontFamily: serif_, fontSize: FS.xxl, fontWeight: 600,
            color: INK, lineHeight: 1.2,
          }}>
            {name || settlement.name || 'Untitled settlement'}
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: SP.md,
            marginTop: 4, fontSize: chromeFontSize(FS.xs, mobile), color: MUTED,
            textTransform: 'capitalize',
          }}>
            <span>{tierLabel}</span>
            {publishedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>shared {formatDate(publishedAt)}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {viewCount} {viewCount === 1 ? 'view' : 'views'}
            </span>
          </div>
        </div>
        {onForge && (
          <Button
            type="button"
            variant="primary"
            onClick={onForge}
            trailingIcon={<ArrowRight size={14} />}
          >
            {t('gallery.forgeYourOwn')}
          </Button>
        )}
      </header>}

      {/* The dossier itself, read-only. Player view by default (DM content hidden);
          when the owner opted into "Reveal DM-private content" (shareDm), render in
          DM mode so secrets, NPC goals, the DM Compass, etc. are shown. No chronicle
          stands on a shared page in either mode (CHRONICLE 1). A Gallery visitor's page
          (gallery/GalleryDetail.jsx) hands the box's visitor lines and the bar's
          visitor facts through `rail` and `barVisit`; every other host hands
          neither, and its page is as it was. `sample`: the Gallery's page alone hands it, so that a sample settlement shared with its secrets
          shown stands with what is written for it (dossier/useSampleWords.js). */}
      <OwnWordsContext.Provider value={ownWords}><FromBeforeContext.Provider value={dossier.fromBefore === true}>
        <OutputContainer settlement={settlement} readOnly playerView={!shareDm} rail={rail} barVisit={barVisit} barWord={barWord} sampleShared={sample && shareDm === true} />
      </FromBeforeContext.Provider></OwnWordsContext.Provider>
    </article>
  );
}
