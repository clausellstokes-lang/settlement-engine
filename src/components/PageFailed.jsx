/**
 * components/PageFailed.jsx: THE SCREEN OF A PAGE THAT FAILS TO DRAW (NOT FOUND 1, unit (n4); the owner's word of
 * 2026-12-16, "and other related pages as well").
 *
 * ONE SCREEN, TWO PLACES.
 * (i) The route's boundary in App.jsx: the page failed and the shell stands. The reading sheet in About's grammar
 *     (`.sg` > `.sg-sheet.sg-sheet--reading` > `.sg-head`), below the header strip with the room every sheet page has:
 *     its heading, then its gold "Reload" and its sepia "Try again" (`onRetry`); no second line (the chair's ruling of
 *     13:11 UTC on 2026-12-16). App lays it on About's painting and paper outline while it shows (`onShown`), as the
 *     page not found; the grammar's and the wash's sheets are asked for here, since the failed page's own chunk (which
 *     would have brought them) may be what failed. If they cannot load either, the heading and the buttons still stand
 *     on the veiled painting.
 * (ii) The root boundary in main.jsx (`ground`): the app around it failed. The same heading, set as (i) on the plain
 *     paper ground, without painting or header, with the one gold "Reload". ITS LOOK DEPENDS ON NOTHING THE FAILED APP
 *     WOULD HAVE MOUNTED: no sheet is asked for; its box, type and room are written here, the reading sheet's measures
 *     (styles/siteGrammar.css, sections 0 to 2) copied as values.
 * The buttons are the shared Button, eager already: a plain box of their ink until the blot's late sheet arrives. The
 * words are PAGE_FAILED_COPY's (literals: see components/pageFailedCopy.js).
 *
 * @enforced-by tests/components/pageFailed.test.jsx
 */
import { useEffect } from 'react';
import Button from './primitives/Button.jsx';
import { PAGE_FAILED_COPY } from './pageFailedCopy.js';

// (ii) The reading sheet's measures (styles/siteGrammar.css): the 666 px box, 56 px at its sides, its head's 32 px Lora (28 px up to a
// 600 px window: the clamp turns there, since no sheet and so no media query can be counted on).
const SHEET = {
  margin: '0 auto', maxWidth: 666, boxSizing: 'border-box',
  padding: 'var(--space-8, 40px) clamp(20px, 5vw, 56px) var(--space-9, 48px)',
  color: 'var(--oc-ink-body, #4A3B22)', fontFamily: "'Lora', Georgia, serif", fontSize: 16, lineHeight: 1.5,
  // ONE MOMENT, ONE THING TO DO: centred, as the page not found (CURES LOOK B 3, the consistency pass, rule (B))
  textAlign: 'center',
};
const HEAD = {
  margin: '0 0 var(--space-6, 24px)', color: 'var(--oc-ink-deepest, #1B1408)',
  fontFamily: "'Lora', Georgia, serif", fontSize: 'clamp(28px, (100vw - 600px) * 100, 32px)', fontWeight: 700, lineHeight: 1.2,
};

/** The two presses: `primary` is the main action's gold blot, `secondary` the sepia (primitives/Button.jsx BLOTS). */
function Presses({ reload, onRetry }) {
  return (
    <>
      <Button variant="primary" size="lg" onClick={reload || (() => window.location.reload())}>{PAGE_FAILED_COPY.reload}</Button>
      {onRetry && <Button variant="secondary" size="lg" onClick={onRetry}>{PAGE_FAILED_COPY.retry}</Button>}
    </>
  );
}

/**
 * @param {object} props
 * @param {() => void} [props.onRetry] the route's "Try again" (its boundary's retry); absent on the whole-site screen
 * @param {(shown: boolean) => void} [props.onShown] (i): told true while the screen shows and false when it goes
 * @param {boolean} [props.ground]     (ii): the whole-site screen on the plain paper ground
 * @param {() => void} [props.reload]  test seam; production reloads the page
 * @param {import('react').ReactNode} [props.children] what follows the presses (the tab's title; the dev build's stack)
 */
export default function PageFailed({ onRetry, onShown, ground = false, reload, children }) {
  useEffect(() => {
    if (ground) return undefined;
    onShown?.(true);
    Promise.all([
      import('../styles/siteGrammar.css'), import('../styles/siteWash.css'), import('../styles/wash/wash-about.css'),
    ]).catch(() => { /* the words and the presses stand without them */ });
    return () => onShown?.(false);
  }, [ground, onShown]);

  if (!ground) {
    return (
      <div role="alert" data-page-failed="" className="sg">
        <div className="sg-sheet sg-sheet--reading">
          <div className="sg-head"><h1>{PAGE_FAILED_COPY.heading}</h1></div>
          <p className="sg-actions"><Presses reload={reload} onRetry={onRetry} /></p>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div
      role="alert"
      data-page-failed=""
      className="root-error-boundary"
      style={{ minHeight: '100vh', boxSizing: 'border-box', padding: '15vh 16px 48px', background: 'var(--sem-page-bg, #FBF5E6)' }}
    >
      <div style={SHEET}>
        <h1 style={HEAD}>{PAGE_FAILED_COPY.heading}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4, 16px)' }}>
          <Presses reload={reload} />
        </div>
        {children}
      </div>
    </div>
  );
}
