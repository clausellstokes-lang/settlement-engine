/**
 * FormNameField.jsx: THE NAME ON THE FORGE FORM (the owner, 23:57 UTC on 2026-12-21: "random name should not be a box"; 00:01:
 * "Name should automatically be filled in upon opening based on what was selected as culture. If they change culture it
 * automatically rolls again to fit unless the user directly typed the name in there in which it stays until it's all deleted
 * or the user clicks what should be the outline of a dice on the side").
 *
 * A line to write on, filled with a name of the chosen tradition (lib/formName.js) each time the form opens and each time
 * the tradition changes. The first letter typed or taken away makes the name the maker's (the config's `customName`, kept
 * between visits); it stays until they delete all of it and leave the line, or press the die. Blanks before and after it are a
 * slip of the hand and go when they leave the line (the owner, 2026-12-26). The lists come on a lazy edge:
 * until they are there the line shows "Random name", and a forge pressed then names the settlement itself.
 * @enforced-by tests/components/formNameField.test.jsx
 */
import { useCallback, useEffect, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { useStore } from '../../store/index.js';
import { holdDrawnName } from './drawnName.js';

const LIMIT = 25;
const typedName = () => useStore.getState().config.customName || '';

/** @param {{ locked?: boolean }} props `locked`: a signed-out visitor's form, whose choices are not forged; no name is drawn. */
export default function FormNameField({ locked = false }) {
  const typed = useStore((s) => s.config.customName) || '';
  const culture = useStore((s) => s.config.culture);
  const updateConfig = useStore((s) => s.updateConfig);
  const [parts, setParts] = useState(null); // the lists and the die, once they are there
  const [drawn, setDrawn] = useState('');
  const last = useRef('');

  const hold = useCallback((name) => { holdDrawnName(name); setDrawn(name ? name.text : ''); }, []);
  const draw = useCallback(() => {
    if (!parts) return;
    const name = parts.drawFormName(useStore.getState().config.culture, last.current);
    last.current = name.text;
    hold(name);
  }, [parts, hold]);

  useEffect(() => {
    if (locked) return undefined;
    let here = true;
    import('./formNameParts.js').then((m) => { if (here) setParts(m); }).catch(() => { /* the line stays "Random name" */ });
    return () => { here = false; holdDrawnName(null); };
  }, [locked]);
  // The form opens, or another tradition is pressed: a new name of it, unless the name is the maker's own.
  useEffect(() => { if (!typedName().trim()) draw(); }, [draw, culture]);

  return (
    <div className="sg-field">
      <p className="sg-label cr-group">Name</p>
      <div className="cr-name">
        <input
          type="text" aria-label="Name" maxLength={LIMIT} placeholder="Random name" value={typed || drawn}
          onChange={(e) => { hold(null); updateConfig({ customName: e.target.value.slice(0, LIMIT) }); }}
          onBlur={() => { const name = typedName().trim(); if (name !== typedName()) updateConfig({ customName: name }); if (!drawn && !name) draw(); }}
        />
        {parts && <parts.DieMark label="Regenerate name" onPress={() => { usedTool('forge_form', 'name_rolled'); updateConfig({ customName: '' }); draw(); }} />}
      </div>
      {typed && <p className="sg-help-line">{LIMIT - typed.length} of {LIMIT} characters left</p>}
    </div>
  );
}
