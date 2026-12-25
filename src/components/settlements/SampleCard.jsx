import { INK, SECOND, BORDER, sans, serif_, FS, BODY, swatch } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { tierStockImage } from '../../domain/display/tierStockImage.js';
import useSignInFirst from '../../hooks/useSignInFirst.js';

// ⛔ THE LIBRARY'S EMPTY STATE SHOWED THREE TEXT PLATES (owner order ODQ
// §934.32). This is the first screen an account with no saves ever sees, and it
// was the one place in the product where a settlement was offered with no
// picture of any kind. The tier's stock painting is the default until the owner
// replaces it; the height is the window's alone for the same reason as on /create — a card
// whose height rides an aspect ratio cannot be reserved against.
const SAMPLE_CARD_IMAGE_H = 'clamp(96px, 6.7vw, 160px)'; // it grows with the paper (96 px at 1440)

// ── Sample dashboard ────────────────────────────────────────────────────────
// Rendered in the saves empty state. Three teaser cards seed expectations
// so new accounts never see "you have nothing — go figure it out." Forking
// loads the sample's config into the wizard with a user-suffixed seed.

export function SampleCard({ sample, onFork, forking }) {
  const { signInFirst: needsSignIn, openSignIn } = useSignInFirst();
  const signInFirst = needsSignIn(sample);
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
          margin: 0, fontFamily: serif_, fontSize: 'var(--sg-text)', fontWeight: 600,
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
        // The sentence grows with the paper (the owner, 2026-12-25): 14 px on a phone, 15 at 1440, 19 at 2560.
        margin: 0, fontSize: 'calc(0.9 * var(--sg-text))', color: BODY,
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
        onClick={() => (signInFirst ? openSignIn() : onFork(sample))}
        busy={forking}
        style={{ alignSelf: 'flex-start', marginTop: 4 }}
      >
        {forking ? 'Opening…' : signInFirst ? `Sign in to visit ${sample.name}` : `Visit ${sample.name}`}
      </Button>
    </article>
  );
}
