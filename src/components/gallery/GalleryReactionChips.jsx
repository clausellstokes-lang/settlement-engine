/**
 * GalleryReactionChips.jsx — the six structured reactions (GALLERY-2 phase 2).
 *
 * Two renderings of the same frozen vocabulary (src/data/galleryReactionVocab.js):
 *
 *   • <GalleryReactionChips>   — the INTERACTIVE chip row on the public dossier:
 *     all six phrases as toggle chips with live counts; `mine` renders pressed.
 *     Signed-out readers see the chips (counts included) but the press routes to
 *     the hook's sign-in notice — the caps bind ACTIONS, never rendering.
 *
 *   • <GalleryReactionSummary> — the READ-ONLY digest on gallery cards: the top
 *     non-zero reactions (count-desc, vocab order on ties), capped so a tile
 *     never grows a six-chip footer. Renders nothing when a settlement has no
 *     reactions yet.
 *
 * No free text anywhere: unknown keys never render (REACTION_LABELS lookup).
 */
import { REACTION_VOCAB, REACTION_LABELS } from '../../data/galleryReactionVocab.js';
import Button from '../primitives/Button.jsx';
import { BORDER2, CARD, GOLD_TXT, INK, sans, FS, SP } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { orderByName } from '../../design/organic/lookOrder.js';

const SUMMARY_LIMIT = 3;

/**
 * (41, the twenty-first chair's message of 05:00 UTC on 2026-12-16) EACH REACTION IS A BLOT: at rest the kit's WASH blot, a
 * reaction the reader has given the black CHOSEN blot, by the inks `Button` defines for them (primitives/Button.jsx, WASH and
 * CHOSEN; styles/organicVars.css), drawn by the blot sheet's own class (`sf-blot`, styles/blot.css). The count beside the label
 * in the blot's own words' ink (5.2 to 1 on the wash, far above on the black); the words at the floor for pressed words.
 */
const REACTION_INK = Object.freeze({
  rest: { ink: 'var(--oc-btn-blotwash)', words: 'var(--oc-btn-blotwashink)' },
  given: { ink: 'var(--oc-btn-blotchosen)', words: 'var(--oc-btn-blotchosenink)' },
});

/** Interactive dossier chip row. `state` = { counts, mine } (sanitizeReactionState). */
export default function GalleryReactionChips({ state, onReact, busyKey = null, itemId = null }) {
  const counts = state?.counts || {};
  const mine = state?.mine || {};
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs, alignItems: 'center' }}>
      {orderByName(REACTION_VOCAB, (r) => r.label).map(({ key, label }) => {
        const count = Math.max(0, Number(counts[key]) || 0);
        const pressed = mine[key] === true;
        const busy = busyKey === `${itemId}:${key}`;
        return (
          <Button
            key={key}
            type="button"
            variant="secondary"
            size="sm"
            className="sf-blot gv-reaction"
            style={{
              // BLOT EACH 1 (B3): no line and no fill until the late sheet; the words in the body's ink until then
              '--sf-btn-bg': 'var(--blot-fill, transparent)',
              '--blot-ink': REACTION_INK[pressed ? 'given' : 'rest'].ink,
              border: '1px solid var(--blot-line, transparent)',
              '--blot-words': REACTION_INK[pressed ? 'given' : 'rest'].words,
              color: 'var(--blot-on, var(--oc-ink-body))',
              fontSize: FS['14'],
            }}
            aria-pressed={pressed}
            aria-label={`${pressed ? 'Remove reaction' : 'React'}: ${label}${count ? ` (${count})` : ''}`}
            disabled={busy}
            busy={busy}
            onClick={event => {
              event.stopPropagation();
              onReact?.(key);
            }}
          >
            {label}
            {count > 0 && (
              <span style={{ color: 'inherit', fontWeight: 800, marginLeft: 5 }}>{count}</span>
            )}
          </Button>
        );
      })}
    </div>
  );
}

/** Read-only card digest: top non-zero reactions, capped at SUMMARY_LIMIT. */
export function GalleryReactionSummary({ counts }) {
  const mobile = useIsMobile();
  const entries = Object.entries(counts || {})
    .filter(([key, n]) => REACTION_LABELS[key] && Number(n) > 0)
    .sort((a, b) => (b[1] - a[1]) || (
      REACTION_VOCAB.findIndex(r => r.key === a[0]) - REACTION_VOCAB.findIndex(r => r.key === b[0])
    ))
    .slice(0, SUMMARY_LIMIT);
  if (!entries.length) return null;
  return (
    <div aria-label="Reader reactions" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {entries.map(([key, n]) => (
        <span
          key={key}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '2px 8px',
            border: `1px solid ${BORDER2}`,
            background: CARD,
            color: INK,
            fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700,
          }}
        >
          {REACTION_LABELS[key]}
          <span style={{ color: GOLD_TXT, fontWeight: 800 }}>{n}</span>
        </span>
      ))}
    </div>
  );
}
