/**
 * howto/aboutSchematics.jsx — the About page's two house-drawn schematics.
 *
 * Art law (THE DOCUMENTATION WAVE §5): the engraving register — ink line at 2–3
 * weights, hatching as tone, flat scarce gold, the medieval schematic tradition
 * (rota / da-Vinci annotation) for system diagrams. NO age-damage (no stains, no
 * sepia, no burnt edges). These are the ONE static whole-loop schematic (hero) and
 * the tick diagram that precedes the mechanism text — both legible at rest, no
 * animation, no interaction. Pure SVG; colors from the theme so the ink is the app's
 * own ink. Decorative — aria-hidden, with a prose caption carrying the meaning.
 */

import { swatch } from '../../design/tokens.js';
import { GOLD, INK, SECOND as SEC, BORDER as BOR, serif_, sans } from '../theme.js';

// The five stations of the loop. Engine derives the dossier; the dossier draws the
// maps; the AI narrates from (never writes) that state; play feeds new constraints
// back to the engine — the return arc is the whole point.
const LOOP = ['Forge', 'Dossier', 'Maps', 'AI', 'Play'];
/** The paper inside every disc and box of both schematics, desk and phone, read from the house's swatch map (CURES AFTER 7, L43:
 *  the phone drawings had repeated it as four more raw literals; the value is the same hex, so nothing drawn changes). */
const DISC = swatch['#FFFDF8'];

/** Every word the two schematics draw stands at 14 in the drawing's own units (CURES LOOK 4, unit (i); the chair's order of 13:25
 *  UTC on 2026-12-16): the three that stood at 11 ("play sets the next conditions", "in", "the record") and the 13s with them.
 *  @enforced-by tests/ui/aboutSchematicsFloor.test.jsx */
export const TEXT_FLOOR = 14;

const LOOP_LABEL = 'The loop: your conditions forge the dossier, the dossier draws the maps, AI writes the narration from the dossier, and play sets the next conditions.';
const TICK_LABEL = 'One step: your conditions go in, and the same start always forges the same settlement.';

/** THE PHONE'S OWN PROPORTIONS (CURES LOOK 4, unit (j); the chair's order of 13:31 UTC on 2026-12-16): at a phone (600 px and
 *  under, styles/aboutPage.css) each schematic is drawn with the same pieces stacked from top to bottom on a viewBox this wide,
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
        play sets the next conditions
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

/** The tick diagram, stacked: IN with its three boxes, the arrow down, the step, the arrow down, THE RECORD. */
function TickPhone() {
  const c = PHONE_W / 2;
  const arrow = (y1, y2) => (
    <g>
      <line x1={c} y1={y1} x2={c} y2={y2} stroke={INK} strokeWidth="1.25" />
      <path d={`M ${c - 4} ${y2 - 8} L ${c} ${y2} L ${c + 4} ${y2 - 8}`} fill="none" stroke={INK} strokeWidth="1.2"
        strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
  const cy = 266;
  return (
    <svg viewBox={`0 0 ${PHONE_W} 512`} width="100%" role="img" className="sf-schem__phone" aria-label={TICK_LABEL}
      style={{ maxWidth: '100%', height: 'auto' }}>
      <text x={c} y="22" textAnchor="middle" fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC}
        letterSpacing="0.08em" style={{ textTransform: 'uppercase' }}>in</text>
      {['start', 'conditions', 'before'].map((t, i) => (
        <g key={t}>
          <rect x={c - 70} y={36 + i * 44} width="140" height="34" rx="4" fill={DISC} stroke={INK} strokeWidth="1.25" />
          <text x={c} y={58 + i * 44} textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fill={INK}>{t}</text>
        </g>
      ))}
      {arrow(170, 204)}
      <circle cx={c} cy={cy} r="58" fill={DISC} stroke={INK} strokeWidth="1.75" />
      <circle cx={c} cy={cy} r="46" fill="none" stroke={BOR} strokeWidth="0.75" />
      <circle cx={c} cy={cy} r="30" fill="none" stroke={GOLD} strokeWidth="1" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line key={deg} x1={c + 30 * Math.cos(rad)} y1={cy + 30 * Math.sin(rad)}
            x2={c + 46 * Math.cos(rad)} y2={cy + 46 * Math.sin(rad)} stroke={INK} strokeWidth="0.75" />
        );
      })}
      <text x={c} y={cy - 5} textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>one</text>
      <text x={c} y={cy + 11} textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>step</text>
      {arrow(cy + 60, cy + 94)}
      <text x={c} y={cy + 122} textAnchor="middle" fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC}
        letterSpacing="0.08em" style={{ textTransform: 'uppercase' }}>the record</text>
      <rect x={c - 75} y={cy + 136} width="150" height="98" rx="4" fill={DISC} stroke={INK} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1={c - 61} y1={cy + 156 + i * 20} x2={c - 49} y2={cy + 156 + i * 20} stroke={GOLD} strokeWidth="1.5" />
          <line x1={c - 41} y1={cy + 156 + i * 20} x2={c + 61} y2={cy + 156 + i * 20} stroke={BOR} strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

/** The whole-loop schematic: the desk drawing, and the phone's stacked one (aboutPage.css shows one of the two). */
export function WholeLoopSchematic() {
  return <div className="sf-schem"><WholeLoopDesk /><WholeLoopPhone /></div>;
}

/** The tick diagram: the desk drawing, and the phone's stacked one (aboutPage.css shows one of the two). */
export function TickDiagram() {
  return <div className="sf-schem"><TickDesk /><TickPhone /></div>;
}

/**
 * The whole-loop schematic — engine → dossier → maps → AI → play, and play back to
 * engine. One flowing engraved line, five plate-labelled stations, gold only on the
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
        play sets the next conditions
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

/**
 * The tick diagram — the medieval schematic idiom (inputs feeding a central works,
 * outputting to a ledger). Placed BEFORE the mechanism prose (Ciechanowski: the
 * figure precedes its text). Your constraints go in; one deterministic tick resolves
 * them; every change lands in the ledger with its receipt. No wall-clock, no re-roll.
 */
function TickDesk() {
  const W = 720;
  const H = 230;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="sf-schem__desk" aria-label={TICK_LABEL}
      style={{ maxWidth: '100%', height: 'auto' }}>
      {/* inputs (left) */}
      <text x="86" y="40" textAnchor="middle" fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC}
        letterSpacing="0.08em" style={{ textTransform: 'uppercase' }}>in</text>
      {['start', 'conditions', 'before'].map((t, i) => (
        <g key={t}>
          <rect x="20" y={60 + i * 46} width="132" height="34" rx="4"
            fill={DISC} stroke={INK} strokeWidth="1.25" />
          <text x="86" y={82 + i * 46} textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fill={INK}>{t}</text>
          <line x1="152" y1={77 + i * 46} x2="270" y2="115" stroke={INK} strokeWidth="1" />
        </g>
      ))}
      {/* the works (centre) — a rota */}
      <circle cx="360" cy="115" r="58" fill={DISC} stroke={INK} strokeWidth="1.75" />
      <circle cx="360" cy="115" r="46" fill="none" stroke={BOR} strokeWidth="0.75" />
      <circle cx="360" cy="115" r="30" fill="none" stroke={GOLD} strokeWidth="1" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const r1 = 30; const r2 = 46;
        const rad = (deg * Math.PI) / 180;
        return (
          <line key={deg} x1={360 + r1 * Math.cos(rad)} y1={115 + r1 * Math.sin(rad)}
            x2={360 + r2 * Math.cos(rad)} y2={115 + r2 * Math.sin(rad)} stroke={INK} strokeWidth="0.75" />
        );
      })}
      <text x="360" y="110" textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>one</text>
      <text x="360" y="126" textAnchor="middle" fontFamily={serif_} fontSize={TEXT_FLOOR} fontWeight="600" fill={INK}>step</text>
      {/* output → ledger (right) */}
      <line x1="418" y1="115" x2="540" y2="115" stroke={INK} strokeWidth="1.25" />
      <path d="M 532 111 L 540 115 L 532 119" fill="none" stroke={INK} strokeWidth="1.2"
        strokeLinejoin="round" strokeLinecap="round" />
      <text x="612" y="40" textAnchor="middle" fontFamily={sans} fontSize={TEXT_FLOOR} fill={SEC}
        letterSpacing="0.08em" style={{ textTransform: 'uppercase' }}>the record</text>
      <rect x="548" y="66" width="150" height="98" rx="4" fill={DISC} stroke={INK} strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1="562" y1={86 + i * 20} x2="574" y2={86 + i * 20} stroke={GOLD} strokeWidth="1.5" />
          <line x1="582" y1={86 + i * 20} x2="684" y2={86 + i * 20} stroke={BOR} strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}
