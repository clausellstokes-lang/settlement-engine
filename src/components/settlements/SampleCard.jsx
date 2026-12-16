import { INK, MUTED, SECOND, BORDER, sans, serif_, FS, BODY } from '../theme.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { tierStockImage } from '../../domain/display/tierStockImage.js';

// ⛔ THE LIBRARY'S EMPTY STATE SHOWED THREE TEXT PLATES (owner order ODQ
// §934.32). This is the first screen an account with no saves ever sees, and it
// was the one place in the product where a settlement was offered with no
// picture of any kind. The tier's stock painting is the default until the owner
// replaces it; the height is fixed for the same reason as on /create — a card
// whose height rides an aspect ratio cannot be reserved against.
const SAMPLE_CARD_IMAGE_H = 96;

// ── Sample dashboard ────────────────────────────────────────────────────────
// Rendered in the saves empty state. Three teaser cards seed expectations
// so new accounts never see "you have nothing — go figure it out." Forking
// loads the sample's config into the wizard with a user-suffixed seed.

export function SampleCard({ sample, onFork, forking }) {
  const mobile = useIsMobile();
  return (
    <article style={{
      // Single-elevation surface: the 1px perimeter contains the card; the boxShadow is
      // dropped so the card is not a triple-edged box stacked inside the dashboard's tint.
      // No coloured stripe at its left (the look's law; LOOK SITE 1, unit 2): the hairline
      // all round is its one edge.
      // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L10): a sample is a line of the register on the paper, a hairline above it.
      borderTop: `1px solid ${BORDER}`,
      padding: '14px 0',
      display: 'flex', flexDirection: 'column', gap: 8,
      fontFamily: sans,
    }}>
      {tierStockImage(sample.tier) && (
        <img
          src={tierStockImage(sample.tier)}
          alt={`A ${sample.tier} of the kind ${sample.name} is`}
          loading="lazy"
          style={{ width: '100%', height: SAMPLE_CARD_IMAGE_H, objectFit: 'cover', display: 'block' }}
        />
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <h4 style={{
          margin: 0, fontFamily: serif_, fontSize: FS['16'], fontWeight: 600,
          color: INK, lineHeight: 1.2,
        }}>
          {sample.name}
        </h4>
        {/* The sample's mark is a word in the kit's capitals label (the form of .lk-entry__label:
            sans, 700, spaced capitals, the secondary ink), never a pill (LOOK SITE 1, unit 2). */}
        <span style={{
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: SECOND,
          letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          Sample
        </span>
        <span style={{
          marginLeft: 'auto', fontSize: chromeFontSize(FS.xs, mobile), color: MUTED,
          textTransform: 'capitalize',
        }}>
          {sample.tier} · {sample.terrain}
        </span>
      </div>
      <p style={{
        margin: 0, fontSize: FS['12.5'], color: BODY,
        fontFamily: serif_, fontStyle: 'italic', lineHeight: 1.5,
      }}>
        {sample.teaser}
      </p>
      {/* THE TAGS AS ONE LINE (LIBRARY SHEET 1, unit 4, L-T; the chair's order of 01:07 UTC on 2026-12-16): plain words
          parted by a dot, as the Gallery's listings draw their line of tags; no box, no capitals set by style. The
          words and their size are as before. */}
      <p data-testid="sample-tags" style={{ margin: 0, fontSize: chromeFontSize(FS.xs, mobile), color: SECOND }}>
        {sample.tags.join(' · ')}
      </p>
      <Button
        variant="gold"
        size="sm"
        onClick={() => onFork(sample)}
        busy={forking}
        style={{ alignSelf: 'flex-start', marginTop: 4 }}
      >
        {forking ? 'Visiting…' : `Visit ${sample.name}`}
      </Button>
    </article>
  );
}
