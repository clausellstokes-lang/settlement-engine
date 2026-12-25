/**
 * BackToTop.jsx: the one button in the page's corner.
 *
 * The owner, 2026-12-25: "remove the down button, its only a back to the top up button"; it is "hidden until a mouse gets close to
 * that area", where it fades back; and it stands in the dossier too.
 *
 * It is drawn once a page has been scrolled. A mouse sees it when it comes within NEAR of it, the keyboard when it is focused; where
 * there is no mouse it stands as it is (styles/cornerButtons.css). A phone's is the bottom bar's last seat (src/App.jsx). It rides
 * the lazy floating cluster (FloatingAffordances.jsx), so it adds nothing to first paint.
 */
import { useEffect, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { FS, SP, aboveBottomNav, aboveFooter } from '../theme.js';

/** How near the mouse comes to the button's box before it shows, in px. */
export const NEAR = 160;

/** Whether a point lies within NEAR of a box. @param {{ clientX: number, clientY: number }} at @param {DOMRect} box */
export function isNear(at, box) {
  return Math.hypot(Math.max(box.left - at.clientX, 0, at.clientX - box.right), Math.max(box.top - at.clientY, 0, at.clientY - box.bottom)) <= NEAR;
}

export default function BackToTop({ shown }) {
  const seat = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!shown) return undefined;
    const onMove = (e) => { if (seat.current && e.pointerType !== 'touch') setNear(isNear(e, seat.current.getBoundingClientRect())); };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [shown]);
  if (!shown) return null;
  return (
    <div ref={seat} className="sf-back-to-top" data-near={near || undefined}
      style={{ position: 'fixed', bottom: aboveFooter(aboveBottomNav(SP.lg + 56)), right: SP.lg, zIndex: 200 }}>
      {/* the shared button's own ordinary blot, 44 by 44, a finger's room on a tablet */}
      <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
        style={{ width: 44, height: 44, minHeight: 44, fontSize: FS['16'] }}>↑</Button>
    </div>
  );
}
