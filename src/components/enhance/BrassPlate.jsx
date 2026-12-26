import Button from '../primitives/Button.jsx';
import { serif_ } from '../theme.js';
import '../../styles/brassPlate.css';

/** A look of its own: the shared Button draws no blot under it (its `ownLook`), and the plate is the sheet's (styles/brassPlate.css). */
const PRESS = Object.freeze({ background: 'none', border: 0, minHeight: 44, padding: '0 14px', color: 'var(--brass-ink)', fontFamily: serif_, fontSize: 'max(16px, 1rem)', fontWeight: 700 });

/**
 * enhance/BrassPlate.jsx: THE BRASS PLATE OF THE ARROW, WITH THE MAKER'S CREDITS ON IT (the owner, 2026-12-26: "purchase more credits should have a
 * button thematic to our brand"). Cut out of the site's own painting by day and by night (scripts/lib/brassPlate.mjs) with two ends, a middle that
 * stretches and its openwork, so that no word is too long for it; every word on it is letters. It stands on the Enhancement page and nowhere else.
 * @param {{ label: string, figure: string, press: string | null, onPress: () => void }} props `press`: the words of the press at its end; none is drawn without them
 */
export default function BrassPlate({ label, figure, press, onPress }) {
  return (
    <div className="sf-brass">
      <h3 className="sf-brass__label">{label}</h3>
      <strong className="sf-brass__figure">{figure}</strong>
      {press && <Button className="sf-brass__press" variant="ghost" onClick={onPress} style={PRESS}><span>{press}</span></Button>}
    </div>
  );
}
