/**
 * howto/aboutSchematics.jsx — the About page's one house-drawn schematic.
 *
 * Art law (THE DOCUMENTATION WAVE §5): the engraving register — ink line at 2–3
 * weights, hatching as tone, flat scarce gold, the medieval schematic tradition
 * (rota / da-Vinci annotation) for system diagrams. NO age-damage (no stains, no
 * sepia, no burnt edges). This is the ONE static whole-loop schematic (hero), legible at rest, no
 * animation, no interaction. Pure SVG; colors from the theme so the ink is the app's
 * own ink. Decorative — aria-hidden, with a prose caption carrying the meaning.
 */

import { swatch } from '../../design/tokens.js';
import { GOLD, INK, SECOND as SEC, BORDER as BOR, serif_, sans } from '../theme.js';

// The five stations of the loop: the reader sets the first, each of the others is forged from what stands before it, and
// the return arc is the reader's question, followed back.
const LOOP = ['Conditions', 'Institutions', 'Economy', 'Powers', 'People'];
/** The words on the return arc, phone and desk. */
const ARC = 'ask why, and follow it back';
/** The paper inside every disc of the schematic, desk and phone, read from the house's swatch map (CURES AFTER 7, L43:
 *  the phone drawings had repeated it as four more raw literals; the value is the same hex, so nothing drawn changes). */
const DISC = swatch['#FFFDF8'];

/** Every word the schematic draws stands at 14 in the drawing's own units (CURES LOOK 4, unit (i); the chair's order of 13:25
 *  UTC on 2026-12-16): the three that stood at 11 ("play sets the next conditions", "in", "the record") and the 13s with them.
 *  @enforced-by tests/ui/aboutSchematicsFloor.test.jsx */
export const TEXT_FLOOR = 14;

const LOOP_LABEL = 'The loop: from conditions to people, and back';

/** THE PHONE'S OWN PROPORTIONS (CURES LOOK 4, unit (j); the chair's order of 13:31 UTC on 2026-12-16): at a phone (and, since
 *  2026-12-25, under 768 px: styles/aboutPage.css) each schematic is drawn with the same pieces stacked from top to bottom on a viewBox this wide,
 *  so that its words render at 14 CSS px or more on a 390 screen (its column about 342 px: a scale of about 1.14). The desk
 *  drawing is unchanged. Same words, inks and strokes. @enforced-by e2e/about-schematics-phone.spec.js */
export const PHONE_W = 300;

/** The whole loop, stacked: five stations down a spine, each label at its disc's right, the return arc on the left. */
function WholeLoopPhone() {
  const x = 110;
  const ys = LOOP.map((_, i) => 40 + i * 64);
  const last = ys[ys.length - 1];
  return (
    <svg viewBox={`0 0 ${PHONE_W} 376`} width="100%" role="img" className="sf-schem__phone" aria-label={LOOP_LABEL}
      style={{ maxWidth: '100%', height: 'auto' }}>
      <line x1={x} y1={ys[0]} x2={x} y2={last} stroke={INK} strokeWidth="1.5" />
      <path d={`M ${x} ${last} C ${x - 96} ${last + 30}, ${x - 96} ${ys[0] - 30}, ${x} ${ys[0]}`}
        fill="none" stroke={GOLD} strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />
      <text x={PHONE_W / 2} y={last + 62} textAnchor="middle"
        fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC} fontStyle="italic">
        {ARC}
      </text>
      {LOOP.map((label, i) => (
        <g key={label}>
          {i < LOOP.length - 1 && (
            <path d={`M ${x - 4} ${ys[i] + 26} L ${x} ${ys[i] + 34} L ${x + 4} ${ys[i] + 26}`}
              fill="none" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
          )}
          <circle cx={x} cy={ys[i]} r="21" fill={DISC} stroke={INK} strokeWidth="1.5" />
          <circle cx={x} cy={ys[i]} r="16" fill="none" stroke={BOR} strokeWidth="0.75" />
          <text x={x + 34} y={ys[i] + 5} textAnchor="start"
            fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>{label}</text>
          <text x={x} y={ys[i] + 5} textAnchor="middle"
            fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="700" fill={GOLD}>{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

/** The whole-loop schematic: the desk drawing, and the phone's stacked one (aboutPage.css shows one of the two). */
export function WholeLoopSchematic() {
  return <div className="sf-schem"><WholeLoopDesk /><WholeLoopPhone /></div>;
}

/**
 * The whole-loop schematic — conditions → institutions → economy → powers → people, and
 * back. One flowing engraved line, five plate-labelled stations, gold only on the
 * return arc (the loop closing is the idea worth the one precious accent).
 */
function WholeLoopDesk() {
  const W = 720;
  const H = 200;
  const cy = 96;
  const n = LOOP.length;
  const m = 70; // horizontal margin
  const step = (W - 2 * m) / (n - 1);
  const xs = LOOP.map((_, i) => m + i * step);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="sf-schem__desk" aria-label={LOOP_LABEL}
      style={{ maxWidth: '100%', height: 'auto' }}>
      {/* the spine — medium ink weight */}
      <line x1={xs[0]} y1={cy} x2={xs[n - 1]} y2={cy} stroke={INK} strokeWidth="1.5" />
      {/* the return arc — the loop closing, the one gold accent */}
      <path d={`M ${xs[n - 1]} ${cy} C ${xs[n - 1] + 30} ${cy + 64}, ${xs[0] - 30} ${cy + 64}, ${xs[0]} ${cy}`}
        fill="none" stroke={GOLD} strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />
      <text x={(xs[0] + xs[n - 1]) / 2} y={cy + 74} textAnchor="middle"
        fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC} fontStyle="italic">
        {ARC}
      </text>
      {LOOP.map((label, i) => (
        <g key={label}>
          {/* forward arrow-heads between stations (fine ink) */}
          {i < n - 1 && (
            <path d={`M ${xs[i] + 26} ${cy - 4} L ${xs[i] + 34} ${cy} L ${xs[i] + 26} ${cy + 4}`}
              fill="none" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
          )}
          {/* the station: an engraved disc + plate label */}
          <circle cx={xs[i]} cy={cy} r="21" fill={DISC} stroke={INK} strokeWidth="1.5" />
          <circle cx={xs[i]} cy={cy} r="16" fill="none" stroke={BOR} strokeWidth="0.75" />
          <text x={xs[i]} y={cy - 34} textAnchor="middle"
            fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>{label}</text>
          <text x={xs[i]} y={cy + 5} textAnchor="middle"
            fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="700" fill={GOLD}>{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}
