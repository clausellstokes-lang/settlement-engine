import { SECOND, INK, sans, serif_, FS, swatch } from '../theme.js';
import { SAMPLE_SETTLEMENTS } from '../../data/sampleSettlements.js';
import { SampleCard } from './SampleCard.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * @param {{ onFork?: Function, forkingId?: string|null, tier?: string }} props
 *   `tier` is the viewer's auth tier, threaded from SettlementsPanel. An
 *   ANONYMOUS visitor has `maxSaves: 0` (store/authSlice TIER_GATE), so the card
 *   must not promise them "your own saves" — a fork lands in the draft they are
 *   already reading, and keeping it is what an account is for.
 */
export function SampleDashboard({ onFork, forkingId, tier }) {
  const mobile = useIsMobile();
  const isAnon = tier === 'anon';
  return (
    // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L10): the empty and the signed-out shelf stand on the same paper, no frame.
    <div style={{ padding: '20px 0' }}>
      {/* THE NOTE LEFT THE EMPTY LIBRARY (the chair's N-136 point 2 (f); COMMON point 15, the
          plain surface): the empty Library is its label, its one line and its samples, and
          prints no note in a keeper's voice (tests/components/emptyLibraryNoNote.test.jsx). */}
      {/* THE EMPTY PAGE (STRICT F 1, rows 22 to 25; T-48 point 3 (f)): a short title that names what is absent, one
          sentence of how things come to be there, then the samples under their label. */}
      <h2 style={{ margin: '0 0 6px', textAlign: 'center', fontFamily: serif_, fontSize: FS.lg, fontWeight: 600, color: INK }}>
        No saved settlements
      </h2>
      <p style={{
        margin: '0 auto 14px', maxWidth: 460,
        // THE LIBRARY'S LETTERS (the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): the sentence at 14 px at every width.
        fontSize: FS['14'], color: SECOND, lineHeight: 1.5,
        textAlign: 'center', fontFamily: sans,
      }}>
        {isAnon ? 'Forge your own from a sample.' : 'Save a settlement you forge, or forge your own from a sample.'}
      </p>
      <div style={{
        // THE LIBRARY'S LETTERS (the same ruling): the samples' label in the samples' ink.
        fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, color: swatch['#6B5340'],
        textTransform: 'uppercase', letterSpacing: '0.06em',
        marginBottom: 10,
        textAlign: 'center',
      }}>
        Samples
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SAMPLE_SETTLEMENTS.map(sample => (
          <SampleCard
            key={sample.id}
            sample={sample}
            onFork={onFork}
            forking={forkingId === sample.id}
          />
        ))}
      </div>
    </div>
  );
}
