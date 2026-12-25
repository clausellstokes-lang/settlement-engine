import { SECOND, INK, sans, serif_, FS } from '../theme.js';
import { SAMPLE_SETTLEMENTS } from '../../data/sampleSettlements.js';
import { SampleCard } from './SampleCard.jsx';

/**
 * @param {{ onFork?: Function, forkingId?: string|null, tier?: string }} props
 *   `tier` is the viewer's auth tier, threaded from SettlementsPanel. An
 *   ANONYMOUS visitor has `maxSaves: 0` (store/authSlice TIER_GATE), so the card
 *   must not promise them "your own saves": keeping one is what an account is for.
 */
export function SampleDashboard({ onFork, forkingId, tier }) {
  const isAnon = tier === 'anon';
  return (
    // THE LIBRARY'S SHEET (LIBRARY SHEET 1, L10): the empty and the signed-out shelf stand on the same paper, no frame.
    <div style={{ paddingTop: 20 }}>
      {/* THE NOTE LEFT THE EMPTY LIBRARY (the chair's N-136 point 2 (f); COMMON point 15, the
          plain surface): the empty Library is its label, its one line and its samples, and
          prints no note in a keeper's voice (tests/components/emptyLibraryNoNote.test.jsx). */}
      {/* THE EMPTY PAGE (STRICT F 1, rows 22 to 25; T-48 point 3 (f)): a short title that names what is absent, one
          sentence of how things come to be there, then the samples under their label. */}
      <h2 style={{ margin: '0 0 6px', fontFamily: serif_, fontSize: 'calc(1.125 * var(--sg-text))', fontWeight: 600, color: INK }}>
        No saved settlements
      </h2>
      <p style={{
        margin: '0 0 14px',
        // THE LIBRARY'S LETTERS (the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19): the sentence no smaller than 14 px at any width; it grows with the paper (the owner, 2026-12-25).
        fontSize: 'calc(0.9 * var(--sg-text))', color: SECOND, lineHeight: 1.5,
        fontFamily: sans,
      }}>
        {isAnon ? 'Visit a sample, or forge your own.' : 'Save a settlement you forge, or visit a sample.'}
      </p>
      <div style={{
        // THE LIBRARY'S LETTERS (the same ruling): the samples' label in the samples' ink.
        fontSize: FS['14'], fontWeight: 800, color: SECOND,
        textTransform: 'uppercase', letterSpacing: '0.06em',
        marginBottom: 10,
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
