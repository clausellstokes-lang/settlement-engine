/**
 * ChoiceGroup.jsx: ONE GROUP OF CHOICES ON CREATE'S FORM (the owner, 2026-12-21: "I prefer not dropdowns but selections
 * choosing from selectable things that use the ink blots"). Its label, and under it every choice on the page in the form's
 * columns (`.cr-chips`), the chosen one in the black blot: the very press and face of the archetypes (crChip.js). To the
 * keyboard and a screen reader it is one thing: the label names the group, `aria-pressed` tells the chosen one, and Tab
 * moves through it as it does through the archetypes. What a choice opens is handed as `children`, right under the group.
 * @enforced-by tests/components/foundationsChoices.test.jsx
 */
import { useId } from 'react';
import Button from '../primitives/Button.jsx';
import { crInkChip } from './crChip.js';

/** A choice this account may not take: its place kept, in the pale ink of a resource that does not fit. */
const PALE = { color: 'var(--oc-ink-secondary)', opacity: 0.45 };

/**
 * @param {{ label: string,
 *   options: ReadonlyArray<{ value: string, label: string, name?: string, closed?: boolean }>,
 *   chosen: (value: string) => boolean, onPick: (value: string) => void, many?: boolean, children?: import('react').ReactNode }} props
 *   `name` is a spoken name other than the words; `closed` is a choice this account may not take;
 *   `many` lets several be chosen, each pressed again to leave it. Of one, the chosen one pressed again changes nothing.
 */
export default function ChoiceGroup({ label, options, chosen, onPick, many = false, children = null }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="cr-groupbox">
      <p id={id} className="sg-label cr-group">{label}</p>
      <div {...(many ? { 'data-blot-each': '' } : { 'data-blot-set': '' })} className="cr-chips">
        {options.map((o) => {
          const on = chosen(o.value);
          const face = crInkChip(on, o.closed && !on ? { weight: 400 } : undefined);
          return (
            <Button key={o.value} aria-pressed={on} aria-label={o.name} disabled={o.closed} onClick={() => { if (many || !on) onPick(o.value); }}
              {...face} style={o.closed && !on ? { ...face.style, ...PALE } : face.style}>
              {o.label}
            </Button>
          );
        })}
      </div>
      {children}
    </div>
  );
}
