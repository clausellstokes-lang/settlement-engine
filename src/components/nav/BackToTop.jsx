/**
 * BackToTop.jsx: the one button in the page's corner.
 *
 * The owner, 2026-12-25: "remove the down button, its only a back to the top up button"; it is "hidden until a mouse gets close to
 * that area", where it fades back; and it stands in the dossier too.
 *
 * It is drawn once a page has been scrolled, and begins hidden each time. A mouse sees it when it comes within NEAR of it, until it
 * goes away or leaves the window (or the window loses the focus); the keyboard when it is focused; where there is no mouse it stands as it is (styles/cornerButtons.css). On a phone it floats at the bottom right, over the bottom
 * bar (the owner, 2026-12-25: "the phone view gets the back to the top floating arrow in the bottom right"; until then the bar's last seat). It
 * rides the lazy floating cluster (FloatingAffordances.jsx), so it adds nothing to first paint.
 */
import { useEffect, useRef, useState } from 'react';
import useIsMobile from '../../hooks/useIsMobile.js';
import Button from '../primitives/Button.jsx';
import { FS, SP, aboveBottomNav, aboveFooter } from '../theme.js';
import { goToTop } from '../../lib/calmScroll.js';

/** How near the mouse comes to the button's box before it shows, in px. */
export const NEAR = 160;

/** Whether a point lies within NEAR of a box. @param {{ clientX: number, clientY: number }} at @param {DOMRect} box */
export function isNear(at, box) {
  return Math.hypot(Math.max(box.left - at.clientX, 0, at.clientX - box.right), Math.max(box.top - at.clientY, 0, at.clientY - box.bottom)) <= NEAR;
}

/** The button while it is drawn: it is made anew each time, so no nearness is left over from the last. */
function CornerButton() {
  const seat = useRef(null);
  const phone = useIsMobile();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const onMove = (e) => { if (seat.current && e.pointerType !== 'touch') setNear(isNear(e, seat.current.getBoundingClientRect())); };
    // past the window's edge no move is told: the leaving itself is
    const onLeave = () => setNear(false);
    const page = document.documentElement;
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    page.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onLeave);
      page.removeEventListener('pointerleave', onLeave);
    };
  }, []);
  return (
    <div ref={seat} className="sf-back-to-top" data-near={near || undefined}
      style={{ position: 'fixed', bottom: aboveFooter(aboveBottomNav(phone ? SP.lg : SP.lg + 56)), right: SP.lg, zIndex: 200 }}>
      {/* the shared button's own ordinary blot, 44 by 44, a finger's room on a tablet */}
      <Button onClick={goToTop} aria-label="Back to top"
        style={{ width: 44, height: 44, minHeight: 44, fontSize: FS['16'] }}>↑</Button>
    </div>
  );
}

export default function BackToTop({ shown }) {
  return shown ? <CornerButton /> : null;
}
