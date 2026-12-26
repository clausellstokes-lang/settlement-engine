/**
 * ScrollCue.jsx: the last line of every paper of the home page but the last, naming the paper that follows.
 *
 * The owner, 2026-12-25: the opening picture "should have scroll down written at the bottom of the image to let people know there's
 * more"; "every paper in the landing page except the last should have that scroll down saying and the name of the next" section; "add
 * an arrow below or next to the scroll down sayings"; and the name is set as the rest of the line is. A press goes to that paper.
 */
import { tl } from '../../copy/landing.js';
import { calmScroll } from '../../lib/calmScroll.js';

/** The page moves to the named stop, at once where the reader asked for less motion. @param {MouseEvent} e @param {string} to */
function goTo(e, to) {
  const stop = document.getElementById(to);
  if (!stop) return;
  e.preventDefault();
  stop.scrollIntoView({ behavior: calmScroll() });
}

/** @param {{ to: 'samples'|'forge'|'voice'|'realm'|'commons'|'closer', light?: boolean }} props `to`: the next stop's id; `light`: on the dark picture */
export default function ScrollCue({ to, light = false }) {
  return (
    <a className={`sf-landing-cue${light ? ' sf-landing-cue--light' : ''}`} href={`#${to}`} onClick={(e) => goTo(e, to)}>
      {tl(`scrollCue.${to}`)}
      {/* the words say it all, so a screen reader passes over the arrow; two strokes of its own, no icon of the library (tests/lint/lucideTotality.test.js) */}
      <svg className="sf-landing-cue-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></svg>
    </a>
  );
}
