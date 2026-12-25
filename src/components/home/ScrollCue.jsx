/**
 * ScrollCue.jsx: the last line of every paper of the home page but the last, naming the paper that follows.
 *
 * The owner, 2026-12-25: the opening picture "should have scroll down written at the bottom of the image to let people know there's
 * more"; "every paper in the landing page except the last should have that scroll down saying and the name of the next" section; "add
 * an arrow below or next to the scroll down sayings"; and the name is set as the rest of the line is. A press goes to that paper.
 */
import { ArrowDown } from 'lucide-react';

import { tl } from '../../copy/landing.js';

/** The page moves to the named stop, at once where the reader asked for less motion. @param {MouseEvent} e @param {string} to */
function goTo(e, to) {
  const stop = document.getElementById(to);
  if (!stop) return;
  e.preventDefault();
  stop.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/** @param {{ to: 'forge'|'voice'|'realm'|'commons'|'closer', light?: boolean }} props `to`: the next stop's id; `light`: on the dark picture */
export default function ScrollCue({ to, light = false }) {
  return (
    <a className={`sf-landing-cue${light ? ' sf-landing-cue--light' : ''}`} href={`#${to}`} onClick={(e) => goTo(e, to)}>
      {tl(`scrollCue.${to}`)}
      {/* the words say it all, so a screen reader passes over the arrow */}
      <ArrowDown className="sf-landing-cue-arrow" size={20} strokeWidth={2} aria-hidden="true" />
    </a>
  );
}
