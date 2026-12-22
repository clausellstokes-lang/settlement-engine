/**
 * founders/ChairPlate.jsx — ONE HELD CHAIR, A ROW OF THE HALL'S RULED ROLL (§2b; set in the
 * site grammar by SITE-PAGE FOUNDERS 2, the chair's ruling: the plate grid became a ruled list).
 *
 * The seat's numeral, the founder's chosen display (or the chair standing alone, set
 * just as formally), the seating date in the covenant's tense, and, when the founder
 * is also staff, the role word and its ring.
 *
 * THE PLATE IS A BUTTON. Clicking it opens the bio drawer, so it must be a real
 * button element: keyboard-reachable, Enter/Space activated, focus-ringed. A div
 * with an onClick would have been fewer lines and would have locked every
 * keyboard user out of half the Hall. (The tag is named in prose, never spelled
 * out longhand — the raw-button ratchet's detector is a SOURCE match and cannot
 * tell a docstring from a control. See tests/lint/rawButtonBaseline.test.js.)
 *
 * CONSENT (§6): the name renders only because the server projection released it.
 * A chair with no opted-in name is NOT a lesser chair and must never be styled as
 * an absence — it carries the same row, the same rule, the same weight, and
 * reads "Seat XVII is held", which is already grand.
 *
 * THE RING NEVER CARRIES THE FACT ALONE (WCAG 1.4.1): the role is also written
 * beneath the name and spoken in the plate's accessible name.
 */
import Button from '../primitives/Button.jsx';
import { RING_TONE, RING_LABEL } from './hallRegister.js';
import { chairNumeral, seatedLabel } from '../../lib/foundersHall.js';
import { SP } from '../theme.js';

/* THE ROW'S CONTROL. The plate's control, as it was: the shared Button, the same accessible name, the same
   drawer. Set as a row of the grammar's ruled list (SITE-PAGE FOUNDERS 2): no frame, no panel, no rise; the
   row's words at the reading size, its parts set by the Hall's own stylesheet (src/styles/foundersHall.css).
   The Button's inline style is the only way to undo its own (a stylesheet cannot outrank it without
   !important, which the grammar's law forbids). */
const ROW_CONTROL = Object.freeze({
  width: '100%',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  gap: SP.lg,
  textAlign: 'left',
  whiteSpace: 'normal',
  padding: `${SP.sm}px 0`,
  border: 0,
  borderRadius: 0,
  color: 'var(--oc-ink-body)',
  fontFamily: "'Lora', Georgia, serif",
  fontSize: 16,
  fontWeight: 400,
});

/**
 * @param {Object} props
 * @param {import('../../lib/foundersHall.js').HallChair} props.chair
 * @param {(chair: object) => void} props.onOpen
 */
export default function ChairPlate({ chair, onOpen }) {
  const numeral = chairNumeral(chair.chair);
  const seated = seatedLabel(chair.seatedAt);
  const ring = chair.ringRole || null;
  const ringTone = ring ? RING_TONE[ring] : null;
  const ringLabel = ring ? RING_LABEL[ring] : null;
  const named = Boolean(chair.displayName);

  // The accessible name says everything the plate says visually, in the order a
  // listener needs it: which chair, who holds it, what they are, when they sat.
  const spoken = [
    `Chair ${numeral}`,
    named ? chair.displayName : 'held',
    ringLabel,
    seated,
  ].filter(Boolean).join(' · ');

  return (
    // THE RING IS A RULE OF INK, NOT A SHADOW: a staff founder's row carries a crisp 3px
    // rule of the role hue at its start (CURES LOOK B 3, unit (60), the house look: no
    // boxes; it was a band round the row), the row's control on the paper beside it.
    <li style={ringTone ? { borderLeft: `3px solid ${ringTone}` } : undefined}>
      <Button
        variant="ghost"
        size="lg"
        onClick={() => onOpen && onOpen(chair)}
        aria-label={`${spoken}. Open this founder’s plate.`}
        style={ringTone ? { ...ROW_CONTROL, padding: `${SP.sm}px ${SP.md}px`, '--sf-btn-bg': 'var(--sem-page-bg)' } : ROW_CONTROL}
      >
        <span className="sg-hall-chair">
          <span className="sg-hall-seat">Chair {numeral}</span>
          <span className={named ? 'sg-hall-name' : 'sg-hall-name sg-hall-name--held'}>
            {named ? chair.displayName : 'This chair is held'}
          </span>
          {ringLabel && <span className="sg-hall-role">{ringLabel}</span>}
        </span>
        {seated && <span className="sg-num">{seated}</span>}
      </Button>
    </li>
  );
}
