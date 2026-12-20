import Button from '../primitives/Button.jsx';
import '../../styles/editKit.css';
import './dieMark.css';

/** The button's own look cleared, so the kit's mark sheet draws it, as the kit's own marks are drawn (PartMarks.jsx). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/** The die: one outline drawing on the kit's 24 grid at the kit's stroke, in the ink of the words around it; no fill. */
function Die() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-mark="die">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <circle cx="8.5" cy="8.5" r="0.4" />
      <circle cx="15.5" cy="8.5" r="0.4" />
      <circle cx="12" cy="12" r="0.4" />
      <circle cx="8.5" cy="15.5" r="0.4" />
      <circle cx="15.5" cy="15.5" r="0.4" />
    </svg>
  );
}

/**
 * townPages/DieMark.jsx: THE DIE (the owner's order of 03:29 UTC on 2026-12-20: "Change the refill button to the outline of a dice
 * that stands in the sand row as the name"; TOWN SECOND 2, R4 (d)). Drawn as the quill is drawn: one outline in the page's ink, no
 * fill, no box, the kit's mark target (2.75rem). Its spoken name, and the words on pointing, are the house word with the thing
 * ("Regenerate name"). A press does what its caller hands it.
 * @param {{ label: string, onPress: () => void, disabled?: boolean }} props
 */
export default function DieMark({ label, onPress, disabled = false }) {
  return (
    <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--die" aria-label={label} title={label} disabled={disabled} onClick={onPress}>
      <Die />
    </Button>
  );
}
