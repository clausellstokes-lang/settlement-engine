/**
 * organic/FilterChoice.jsx: ONE CHOICE OVER A LIST, "All (2)", as Economics draws it (LOOK 1, row L2; NEW WORDS 4, row 254): words
 * on the paper, the one chosen in the house's black blot. The Economics ledger's own two styles, drawn by both pages from here.
 */
import Button from '../primitives/Button.jsx';
import '../../styles/organicEconomicsLedger.css';

const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined, // the ghost's shadow is none
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined }); // and its rounding draws nothing without a border
const AS_CHOSEN = Object.freeze({ ...AS_WORDS, '--blot-ink': 'var(--oc-btn-blotchosen)', '--blot-words': 'var(--oc-btn-blotchosenink)',
  color: 'var(--blot-on, var(--oc-ink-body))' });

/** @param {{ chosen: boolean, onPick: () => void, children: import('react').ReactNode }} props */
export default function FilterChoice({ chosen, onPick, children }) {
  return (
    <Button type="button" variant="ghost" className={chosen ? 'lk-ledger-filter sf-blot' : 'lk-ledger-filter'} style={chosen ? AS_CHOSEN : AS_WORDS}
      aria-pressed={chosen} onClick={onPick}>{children}</Button>
  );
}
