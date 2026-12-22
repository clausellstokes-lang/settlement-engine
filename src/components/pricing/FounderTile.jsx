/**
 * FounderTile.jsx — P116 / X-8 personalized Founder recognition.
 *
 * ⛔ THIS TILE NO LONGER SELLS ANYTHING (DESIGN_FOUNDERS_HALL §1/§5, ODQ §118).
 * It used to open a $99 `founder_lifetime` checkout — the second live purchase
 * path for a chair, beside the pricing page's own. The owner attested on
 * 2026-08-15 that no chair has ever been sold, and a chair is given rather than
 * bought, so the checkout call, the price arithmetic and the error/retry
 * recovery around it are all GONE. There is no failure to recover from: the CTA
 * is a link to the Founders' Hall, where the letterbox already lives.
 *
 * What survives is the recognition itself. The tile surfaces only when the user
 * has demonstrated worldbuilder behavior (audience='worldbuilder'), and then it
 * says the Hall should know their name.
 *
 * Self-gates on:
 *   - flag('founderRecognition') (LIT 2026-09-03, row O-16; the stated
 *     precondition "flip when audience hook is stable" is met — the ladder's
 *     boundary matrix is pinned in tests/hooks/useReaderAudience.test.js)
 *   - the reader audience verdict === 'worldbuilder'
 *   - founderSeatsRemaining > 0 (live RPC; null tolerated)
 *
 * ⭐ THE GATE IS READ FROM ONE PLACE AND IT CARRIES ITS EVIDENCE (row O-16).
 * The first three conditions used to be recomputed here AND in
 * useFounderTileEligible, kept in agreement by a comment. They now come from
 * `useFounderRecognition()`, which returns the verdict WITH the typed grounds it
 * rests on, so the tile, the parent's one-primary choice and the funnel receipt
 * all speak about one reader from one computation. The seats RPC stays here: it
 * is this component's own async narrowing and can only ever REMOVE eligibility.
 *
 * Click → navigates to the Hall. `lib/stripe.js` is deliberately NOT imported.
 */

import { useEffect, useState } from 'react';
import { useFounderRecognition } from '../../hooks/useFounderTileEligible.js';
import { FOUNDER_SEAT_CAP } from '../../lib/founderSeats.js';
import { launchControlsShown } from '../../lib/launchGate.js';
import { viewToPath } from '../../lib/routes.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { BODY, sans, FS, SP } from '../theme.js';

export default function FounderTile() {
  const recognition = useFounderRecognition();
  const { audience, earnedBy } = recognition;
  const [seatsRemaining, setSeatsRemaining] = useState(null);

  // Pull live seat counter once on mount. If the RPC errors, we leave
  // seatsRemaining null and fall back to the static "limited seats" copy.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { fetchFounderSeatsRemaining } = await import('../../lib/founderSeats.js');
        const n = await fetchFounderSeatsRemaining();
        if (!cancelled) setSeatsRemaining(typeof n === 'number' ? n : null);
      } catch { /* RPC unavailable; stay null */ }
    })();
    return () => { cancelled = true; };
  }, []);

  // Compute eligibility booleans up front so the effect's dep array
  // captures them cleanly. The shared verdict carries flag + audience + tier;
  // the sold-out narrowing is this component's own.
  const eligible =
    recognition.eligible &&
    !(typeof seatsRemaining === 'number' && seatsRemaining <= 0);

  // FOUNDER_TILE_SHOWN fires once per session on first eligible render.
  // Putting this in an effect avoids the render-side analytics call
  // (purity rule) and the useState-as-ref hack that linted unhappy.
  //
  // `earnedBy` rides the receipt (row O-16): a recognition offer that cannot say
  // what earned it is an assertion of entitlement. The codes are coarse enums,
  // which is what the analytics prop contract admits — never names or free text.
  useEffect(() => {
    if (!eligible) return;
    Funnel.track(EVENTS.FOUNDER_TILE_SHOWN, {
      seatsRemaining,
      audience,
      earnedBy,
    });
  }, [eligible, seatsRemaining, audience, earnedBy]);

  if (!eligible) return null;

  const chairsHeld = typeof seatsRemaining === 'number'
    ? FOUNDER_SEAT_CAP - seatsRemaining
    : null;
  function handleClick() {
    Funnel.track(EVENTS.FOUNDER_TILE_CLICKED, { seatsRemaining, audience, earnedBy });
  }

  return (
    // On the paper, under a hairline, as the rest of Account stands: no box and no bar; the count says in words what a bar
    // drew (sheet 7, row 765).
    // The hairline is the list's own bottom rule until the purchase controls are drawn between the two.
    <div style={{ marginTop: SP.lg, ...(launchControlsShown() ? { paddingTop: SP.lg, borderTop: '1px solid var(--oc-ink-hairline)' } : null) }}>
      <h3 className="acct-section__title" style={{ margin: 0 }}>The Founders&rsquo; Hall</h3>
      <div style={{ marginTop: SP.sm, fontFamily: sans, fontSize: FS['14'], lineHeight: 1.55, color: BODY }}>
        {chairsHeld !== null && <div>{chairsHeld} of {FOUNDER_SEAT_CAP} chairs held.</div>}
        <div>A chair is a place in the credits.</div>
        <div>{FOUNDER_SEAT_CAP} chairs, given by invitation.</div>
      </div>
      <p style={{ margin: `${SP.md}px 0 0` }}>
        <a href={viewToPath('founders')} onClick={handleClick} className="sg-btn sg-btn--plain">Request a chair</a>
      </p>
    </div>
  );
}
