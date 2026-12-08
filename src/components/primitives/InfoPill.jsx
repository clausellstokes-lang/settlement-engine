/**
 * primitives/InfoPill.jsx — THE ? PILL (the owner, 2026-11-02 UTC, X-42): "the little circle
 * with the ? inside that one a mouse covers over it It explained what the section does".
 *
 * A circled question mark beside a section header. Hover or focus shows the words; a tap
 * toggles them (touch has no hover); Escape and a tap outside close them. The words are a
 * generic line from copy/sectionHelp.js, never a fact about the settlement. The pill is a
 * real button with an accessible name, the words are its description (aria-describedby),
 * so a screen reader hears them whether or not the bubble is open. The glyph is text, not
 * an icon (the immersion law). THE MARK'S ONE DRAWING (shared controls, unit 2) is
 * `HelpMark` below, the ONE place both help marks draw from (this pill and
 * compendium/HelpPopover.jsx): a 24 px square, a 1 px hairline and "?" at 14 px, weight 800,
 * both in the ruled gold-800 (GOLD_TXT); no ground, no ring image; under the pointer the
 * hairline goes to the deepest ink; focus is the product's ring (a11y.css). The bubble is the
 * parchment callout grammar from theme tokens, no shadow (print has no z-axis; print shows no
 * pill at all).
 *
 * @param {{ text: string, label?: string }} props
 */
import { useEffect, useRef, useState } from 'react';
import { BORDER_STRONG, CARD, FS, GOLD_TXT, INK, sans } from '../theme.js';
import { INK as INK_STEPS } from '../../design/organic/ink.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { proseFontSize } from '../../design/proseScale.js';
import { slugify } from '../../kernel/slugify.js';

/**
 * THE HELP MARK'S ONE DRAWING: the square the "?" sits in, drawn inside its button (the
 * button keeps its own box, its act and its name). `hot` is the pointer over the button.
 * @param {{ hot?: boolean }} props
 */
export function HelpMark({ hot = false }) {
  return (
    <span
      data-help-mark=""
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 24, height: 24, boxSizing: 'border-box', flex: 'none',
        border: `1px solid ${hot ? INK_STEPS.deepest : GOLD_TXT}`,
        color: GOLD_TXT, fontFamily: sans, fontSize: FS['14'], fontWeight: 800, lineHeight: 1,
      }}
    >
      ?
    </span>
  );
}

export default function InfoPill({ text, label = 'What this shows' }) {
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const [pointer, setPointer] = useState(false);
  const mobile = useIsMobile();
  const ref = useRef(null);
  // A STABLE id spelled from the words themselves, never React's per-render counter: the
  // dossier's dark goldens hash a rendered surface, and a counter made the same surface
  // differ render to render. Each help sentence is used on one section (its walker pins
  // that), so the slug is unique on a page. The kernel's one slugify primitive spells it (a
  // hand-rolled slug is a shrink-only idiom), at the cap the inline copy had, so every id
  // reads exactly as before.
  const id = `info-pill-${slugify(text, { max: 48 })}`;
  const open = pinned || hover;

  useEffect(() => {
    if (!pinned) return undefined;
    const onPointerDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setPinned(false); };
    const onKey = (e) => { if (e.key === 'Escape') setPinned(false); };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [pinned]);

  if (!text) return null;
  return (
    <span ref={ref} data-testid="info-pill" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', marginLeft: 6, verticalAlign: 'middle' }}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setPinned((v) => !v)}
        onMouseEnter={() => { setHover(true); setPointer(true); }}
        onMouseLeave={() => { setHover(false); setPointer(false); }}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        style={{
          // the button is the square's own box: no ground, no border of its own (HelpMark draws)
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 24, height: 24, padding: 0, border: 'none', background: 'none',
          color: GOLD_TXT, lineHeight: 1, cursor: 'help', WebkitTapHighlightColor: 'transparent',
        }}
      >
        <HelpMark hot={pointer} />
      </button>
      {/* The words stay in the DOM for the description; the bubble is shown by opacity so a
          screen reader reads them either way (the BuyThisDossier caption's own idiom). */}
      <span
        id={id}
        role="tooltip"
        data-testid="info-pill-text"
        style={{
          position: 'absolute', left: 0, top: '100%', marginTop: 6, zIndex: 3,
          minWidth: 220, maxWidth: 'min(360px, 80vw)',
          padding: '8px 11px', background: CARD, border: `1px solid ${BORDER_STRONG}`,
          color: INK, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), fontWeight: 500, lineHeight: 1.45,
          textAlign: 'left', whiteSpace: 'normal',
          opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 120ms ease-out',
        }}
      >
        {text}
      </span>
    </span>
  );
}
