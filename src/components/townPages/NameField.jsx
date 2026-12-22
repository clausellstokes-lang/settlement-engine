import { useLayoutEffect, useRef, useState } from 'react';

/**
 * townPages/NameField.jsx: ONE OF THE SETTLEMENT'S NAMES, CHOSEN IN ONE LINE (R106; the owner's words of 2026-12-22, about 14:20 UTC: "the shortcut
 * for names I meant to replace all the long list of institutions powers trade goods... objects in every edit mode"). The line shows who or
 * what is chosen. A letter typed in it finds the names that match in the list at the head of the page's right column (editKit/useHashNames.jsx),
 * and a press there, or Enter, chooses; whoever comes to the line writes over what stands. Left without a choice, the line shows what stood;
 * emptied, it chooses nobody where a page allows that (`onNone`).
 * @param {{ id: string, value: string, names: ReadonlyArray<import('../editKit/hashNames.js').Found>, hash: ReturnType<typeof import('../editKit/useHashNames.jsx').useHashNames>,
 *   onChoose: (key: string) => void, onNone?: (() => void) | null, label?: string, labelledBy?: string, placeholder?: string, disabled?: boolean }} props
 */
export default function NameField({ id, value, names, hash, onChoose, onNone = null, label, labelledBy, placeholder, disabled = false }) {
  const [typed, setTyped] = useState(/** @type {string | null} */ (null));
  const line = useRef(/** @type {HTMLInputElement | null} */ (null));
  // a choice made here stands marked while the line keeps the writing mark, so that the next letters write over it
  useLayoutEffect(() => { if (typed === null && line.current && document.activeElement === line.current) line.current.select(); }, [typed, value]);
  const found = (/** @type {import('../editKit/hashNames.js').Found} */ name) => { setTyped(null); if (name.key != null) onChoose(name.key); };
  const leave = () => {
    hash.close();
    if (typed !== null && !typed.trim() && value && onNone) onNone();
    setTyped(null);
  };
  return (
    <input ref={line} id={id} type="text" className="tp-line-edit" autoComplete="off" spellCheck={false} value={typed ?? value} placeholder={placeholder}
      aria-label={label} aria-labelledby={labelledBy} disabled={disabled} {...hash.spoken(id)}
      onFocus={(e) => e.currentTarget.select()} onChange={(e) => { setTyped(e.target.value); hash.choose(id, e.target.value, names, found); }}
      onKeyDown={(e) => {
        if (hash.onKey(e)) return;
        if (e.key === 'Enter') { e.preventDefault(); leave(); } else if (e.key === 'Escape' && typed !== null) setTyped(null);
      }}
      onBlur={leave} />
  );
}
