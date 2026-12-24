import { memo, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import Button from '../primitives/Button.jsx';
import { crInkChip } from '../generate/crChip.js';
import { TOWN_PAGE_WORDS as W, notForgedSpoken } from '../../copy/townPages.js';

/**
 * townPages/AddingNames.jsx: THE NAMES OF AN ADDING PAGE, AND THE ONE EXPLANATION BESIDE THEM (LISTS 1; the owner's words of
 * 2026-12-22, UTC: 02:47, "list all of the available options that can be clicked with ink blots. And then a in red ink those that would
 * not normally be drawn to that settlement"; 02:55, "the only explanation is whatever was last clicked"; 03:05, "instead of clicking on
 * the thing you want to know about. It shows in the right when the mouse gets is over the button. Not hover but immediately over it.").
 *
 * A press chooses a name or drops it, and does nothing else. The mouse coming over a name, or the keyboard's focus, tells of it at
 * once, and only while it is there (useTeller.js holds the rule). The two are kept apart on purpose: the explanation alone listens for
 * the name to tell, so a move of the mouse draws none of the page's hundreds of names again.
 */

/** The names' own face: the Forge form's chip, its words free to wrap; a name that is not chosen and does not fit, in the page's red. */
const face = (on, fits) => {
  const { style, ...rest } = crInkChip(on);
  return { ...rest, style: { ...style, whiteSpace: 'normal', maxWidth: '100%', ...(on || fits ? null : { color: 'var(--_rubric)' }) } };
};

/** One name. Hundreds stand on a page and a press changes one: `onPress` and `says` never change, so the rest are not drawn again. */
const Name = memo(function Name({ entry, on, onPress, says, disabled }) {
  const { key } = entry;
  useEffect(() => () => says.gone(key), [says, key]);
  return (
    <Button {...face(on, entry.fits)} aria-pressed={on} disabled={disabled} aria-label={entry.fits ? undefined : notForgedSpoken(entry.name)}
      data-town-choice={entry.key} data-town-red={entry.fits ? undefined : ''}
      onPointerEnter={(e) => says.enter(e, key)} onPointerLeave={(e) => says.leave(e, key)} onFocus={() => says.focus(key)} onBlur={() => says.blur(key)}
      onClick={() => { says.press(key); onPress(entry, !on); }}>{inOneRow(entry.name)}</Button>
  );
});

/** A run of numbers in a name ("Craft guilds (5-15)") is never parted between two rows: word joiners hold its hyphen. @param {string} name */
function inOneRow(name) {
  return name.replace(/(\d)-(\d)/g, '$1\u2060-\u2060$2');
}

/**
 * The names of one group, one run.
 * @param {{ entries: import('./addingGroups.js').Entry[], chosen: Set<string>, onPress: (entry: any, yes: boolean) => void, says: ReturnType<typeof import('./useTeller.js').useTeller>['says'], disabled?: boolean,
 *   beside?: (entry: any) => React.ReactNode }} props  `beside`: what stands beside a chosen name
 */
export function Names({ entries, chosen, onPress, says, disabled = false, beside }) {
  const nameOf = (/** @type {any} */ entry) => <Name key={entry.key} entry={entry} on={chosen.has(entry.key)} onPress={onPress} says={says} disabled={disabled} />;
  return (
    <div className="tp-names">
      {entries.map((entry) => (beside ? <div key={entry.key} className="tp-names__pair">{nameOf(entry)}{chosen.has(entry.key) && beside(entry)}</div> : nameOf(entry)))}
    </div>
  );
}

/**
 * THE EXPLANATION OF ONE NAME, at the column's top (the owner's word of 2026-12-22: it "goes above the what changes"): its name, its
 * description, for a red name what it needs that the place does not have, its facts. While no name is told it draws nothing.
 * A column that was scrolled by hand goes back to its top, at once, when the name told changes or goes.
 * @param {{ teller: ReturnType<typeof import('./useTeller.js').useTeller>, explain: (key: string) => null | { name: string, desc?: string | null, needs: string[], notes: string[], facts: Array<[string, string]> } }} props
 */
export function Told({ teller, explain }) {
  const key = useSyncExternalStore(teller.hear, teller.told);
  const part = useRef(/** @type {HTMLDivElement | null} */ (null));
  useLayoutEffect(() => {
    const column = part.current?.closest('.tp-pick');
    if (column && column.scrollTop) column.scrollTop = 0;
  }, [key]);
  const told = key ? explain(key) : null;
  return (
    <div ref={part} className="tp-told" aria-live="polite" data-town-told={told ? key : undefined}>
      {told && (
        <>
          <h3 className="tp-pick__head">{told.name}</h3>
          {told.desc && <p>{told.desc}</p>}
          {told.needs.length > 0 && <p className="tp-warning" data-town-needs="">{told.needs.join(' ')}</p>}
          {told.notes.map((line) => <p key={line} className="tp-note">{line}</p>)}
          {told.facts.length > 0 && <dl className="tp-facts">{told.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        </>
      )}
    </div>
  );
}

/** The one line at the head of a page's names: what stands in black, and what in red; only the words "in red" are in red. @param {{ town: string }} props */
export function RedKey({ town }) {
  return <p className="tp-key" data-town-red-key="">{W.redKeyBefore.replace('{town}', town)}<span className="tp-key__red">{W.redKeyRed}</span>{W.redKeyAfter}</p>;
}
