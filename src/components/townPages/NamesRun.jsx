import Button from '../primitives/Button.jsx';
import { crInkChip } from '../generate/crChip.js';

/** The names' own face, as on the adding pages (AddingNames.jsx): words to press, the chosen one on the black blot. @param {boolean} on */
const face = (on) => { const { style, ...rest } = crInkChip(on); return { ...rest, style: { ...style, whiteSpace: 'normal', maxWidth: '100%' } }; };

/**
 * townPages/NamesRun.jsx: ONE CHOSEN OF A RUN OF NAMES (QUILLS 2), in the place of a drop-down list: where a rumour is heard.
 * @param {{ names: Array<{ id: string, name: string }>, chosen: string, disabled: boolean, label: string, onPress: (n: { id: string, name: string }) => void }} props
 */
export default function NamesRun({ names, chosen, disabled, label, onPress }) {
  return (
    <div className="tp-names" role="group" aria-labelledby={label} data-blot-set="">
      {names.map((n) => <Button key={n.id} {...face(chosen === n.id)} aria-pressed={chosen === n.id} data-town-name={n.id} disabled={disabled} onClick={() => onPress(n)}>{n.name}</Button>)}
    </div>
  );
}
