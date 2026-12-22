import { INK, SECOND, BORDER, sans, serif_, FS, BODY, swatch } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { tierStockImage } from '../../domain/display/tierStockImage.js';
import { useStore } from '../../store/index.js';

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
  // Second pass, row 777: a sample whose size a visitor is refused (Black Crag is a city) says to sign in, and its press
  // opens the sign-in instead of a forge that would answer nothing.
  // The ceiling alone: a curated sample under the floor (a village) still forges for a visitor.
  const signInFirst = useStore(state => state.auth?.tier === 'anon' && state.isTierAllowed?.(sample.tier) === false && state.isTierBelowFloor?.(sample.tier) !== true);
  const setAuthModalOpen = useStore(state => state.setAuthModalOpen);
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
          alt={`A ${sample.tier} like ${sample.name}`}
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
          // THE LIBRARY'S LETTERS (the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): a sample's facts in the samples' ink.
          marginLeft: 'auto', fontSize: FS['14'], color: swatch['#6B5340'], // FIXES 7, i-14: 14 px at every width (it was 12 on a desk)
          textTransform: 'capitalize',
        }}>
          {sample.tier} · {sample.terrain}
        </span>
      </div>
      <p style={{
        // THE READING FLOOR AT A PHONE (CURES LOOK B 3, the consistency pass): 14 px there, size only.
        margin: 0, fontSize: FS['14'], color: BODY, // FIXES 7, i-1: 14 px at every width (a phone had it already; a desk had 12.5)
        fontFamily: serif_, fontStyle: 'italic', lineHeight: 1.5,
      }}>
        {sample.teaser}
      </p>
      {/* THE TAGS AS ONE LINE (LIBRARY SHEET 1, unit 4, L-T; the chair's order of 01:07 UTC on 2026-12-16): plain words
          parted by a dot, as the Gallery's listings draw their line of tags; no box, no capitals set by style. The
          words are as before. THE OWNER'S FLOORS (the chair, 17:03 UTC on 2026-12-18): a plain line, at 14 px at every width. */}
      <p data-testid="sample-tags" style={{ margin: 0, fontSize: FS['14'], color: SECOND }}>
        {sample.tags.join(' · ')}
      </p>
      <Button
        variant="gold"
        size="sm"
        onClick={() => (signInFirst ? setAuthModalOpen?.(true) : onFork(sample))}
        busy={forking}
        style={{ alignSelf: 'flex-start', marginTop: 4 }}
      >
        {forking ? 'Forging…' : signInFirst ? `Sign in to forge ${sample.name}` : `Forge your own ${sample.name}`}
      </Button>
    </article>
  );
}
