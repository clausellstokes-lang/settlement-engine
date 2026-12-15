import Button from '../primitives/Button.jsx';

/**
 * THE KIT'S VERB WITH A SPOKEN NAME OF ITS OWN (LOOK PANELS B 1, part 2). The kit's `Verb` (organic/Devices.jsx) names a
 * control by its words alone. Where an old control's spoken name says more than its visible word (an icon-alone control
 * that now prints the shortest plain word its spoken name begins with, T-42 point 4 (c); or a control whose old spoken
 * name was already longer than its words), this draws the same verb, the house's Button with its box unset exactly as
 * the kit's `Verb` unsets it (a copy of the kit's `AS_DRAWN`, which the kit does not export), and keeps the spoken name.
 * @param {{ label: string, onAction: () => void, main?: boolean, children: any }} props
 */
/** The box unset (exported for a control that must stay the house's Button in its own file: the page of decrees,
 * LOOK PANELS B 3, whose controls the keyboard walker reads by their tag). */
export const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

export default function EditVerb({ label, onAction, main = false, children }) {
  return (
    <Button className={main ? 'lk-verb lk-verb--act lk-verb--main' : 'lk-verb lk-verb--act'} style={AS_DRAWN}
      onClick={onAction} aria-label={label}>
      <span className="lk-verb__text">{children}</span>
    </Button>
  );
}
