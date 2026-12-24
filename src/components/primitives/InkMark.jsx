/**
 * InkMark.jsx: THE SITE'S OWN INK MARK (CURES LOOK B 1; the twenty-first chair's orders of 04:03 and 04:28 UTC on
 * 2026-12-16). One empty span with the shared class: its shape is a mask in styles/inkMark.css filled with the line's
 * own ink (currentColor), sized to the line, hidden from screen readers (the control beside it carries the name).
 * `kind`: 'thumb' (the like); 'person' (the signed-out plate's circle, CURES LOOK B 3); 'glass' (a search line's magnifying glass).
 * Never an icon set's glyph, an emoji or an inline svg element.
 */
import '../../styles/inkMark.css';

/** @param {{ kind?: 'thumb' | 'person' | 'glass', className?: string }} props */
export default function InkMark({ kind = 'thumb', className = '' }) {
  return <span aria-hidden="true" className={`sf-ink-mark sf-ink-mark--${kind}${className ? ` ${className}` : ''}`} />;
}
