/**
 * components/FloatingAffordances.jsx — the global floating-widget cluster.
 *
 * A single lazy mount point for the app's self-gated floating affordances: the feedback
 * widget and THE ONE DOOR (C13) — the single left-edge Surveyor entry that routes every
 * prompt to its destination (the S1 analyst panel or a Surveyor workshop stage; both ride
 * this same lazy chunk through SurveyorDoor's static imports). App.jsx mounts THIS (one
 * lazy chunk) instead of each widget separately, so adding a widget costs the App.jsx
 * shell zero code lines (it sits at its max-lines ceiling) while every widget stays off
 * first paint — they ride this lazy chunk, never the entry closure
 * (tests/build/surveyorPanelsLazy.test.js pins the membership chain). The workshop's
 * stage bodies are themselves React.lazy, so each stage's graph loads only when opened.
 *
 * Each child self-gates on `visible` (the door additionally on the Surveyor entitlement);
 * this wrapper just co-locates the mounts.
 */

// The corner's one button, "Back to top", and its rule ride this lazy chunk, off first paint.
import '../styles/cornerButtons.css';
import '../styles/footerStrip.css'; // the ribbon's torn head on a page with no paper of its own
import BackToTop from './nav/BackToTop.jsx';
import { useEffect } from 'react';
import SurveyorDoor from './surveyor/SurveyorDoor.jsx';
// The picture behind shows at the top of a page (the owner's order of 2026-12-23): its listeners and its rule ride this lazy chunk too.
import '../styles/topPicture.css';
import { startTopPicture } from '../lib/topPicture.js';
import { keepPagePlaces } from '../lib/pagePlace.js'; // Back, and a page loaded again, stand where the reader stood
import { keepBarMark } from '../lib/barMark.js'; // a page shared from the browser's own bar or button carries the look it is shared in

export default function FloatingAffordances({ visible = true, backToTop = false }) {
  useEffect(() => startTopPicture(), []);
  useEffect(() => keepPagePlaces(), []);
  useEffect(() => keepBarMark(), []);
  return (
    <>
      <SurveyorDoor visible={visible} />
      <BackToTop shown={backToTop} />
    </>
  );
}
