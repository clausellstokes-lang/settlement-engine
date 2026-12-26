import Button from '../primitives/Button.jsx';
import '../../styles/brassPlate.css';

/** On the plate the blot takes the plate's own two inks (styles/brassPlate.css): the paper's sepia and gold are nearly the brass's tones. */
const ON_BRASS = Object.freeze(/** @type {any} */ ({ '--blot-ink': 'var(--brass-blot)', '--blot-words': 'var(--brass-blot-words)' }));

/**
 * enhance/BrassPlate.jsx: THE BRASS PLATE OF THE ARROW, WITH THE MAKER'S CREDITS ON IT AND THE PRESS THAT BUYS MORE (the owner, 2026-12-26: "Purchase
 * more credits should be an ink blot button"). The plate is cut out of the site's own painting by day and by night (scripts/lib/brassPlate.mjs) with two
 * ends, a middle that stretches and its openwork; every word on it is letters. The press is the shared Button's blot at the plate's end; on a phone,
 * where the plate is short, it stands under it on the paper as the site's gold one. The plate stands on the Enhancement page and nowhere else.
 * @param {{ label: string, figure: string, press: string | null, onPress: () => void, phone: boolean }} props `press`: the button's words; none is drawn without them
 */
export default function BrassPlate({ label, figure, press, onPress, phone }) {
  const button = press && <Button variant="primary" size="lg" onClick={onPress} style={phone ? undefined : ON_BRASS}>{press}</Button>;
  return (
    <div className="sf-brass-block">
      <div className="sf-brass">
        <h3 className="sf-brass__label">{label}</h3>
        <strong className="sf-brass__figure">{figure}</strong>
        {!phone && button}
      </div>
      {phone && button}
    </div>
  );
}
