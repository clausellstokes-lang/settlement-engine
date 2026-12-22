import { useCallback, useId, useMemo, useState } from 'react';
import { Names } from './AddingNames.jsx';
import { rankAddingRows } from './addingSearch.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/**
 * townPages/NameChoice.jsx: ONE NAME CHOSEN AMONG MANY, in the form of the pages that change a town (REMOVING 1, (v); the owner's words of
 * 2026-12-22, UTC: "use consistent forms where appropriate and edit page layouts", "I prefer not dropdowns but selections choosing from
 * selectable things that use the ink blots"). The names stand in columns, each a press (AddingNames.jsx), under their groups' words where
 * they have groups; the chosen one stands on the black blot, and a press on another chooses that one. Where more than twelve names stand, the
 * same search field stands over them; what it finds is one run, the best match first. A list of single words, seen at a glance, is handed no
 * `find` and has no field. It draws what it is handed, in the order it is handed.
 *
 * @typedef {{ key: string, name: string }} Choice
 * @param {{ first?: Choice | null, groups: Array<{ word?: string, names: Choice[] }>, chosen: string | null, onChoose: (key: string) => void,
 *   labelledBy: string, find?: string | null, example?: string, disabled?: boolean }} props  `first`: the choice of none of them, before every group;
 *   `find`: the search field's spoken name; `example`: what stands in it while it is empty
 */
export default function NameChoice({ first = null, groups, chosen, onChoose, labelledBy, find = null, example, disabled = false }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const all = useMemo(() => groups.flatMap((g) => g.names), [groups]);
  const searched = find !== null && all.length + (first ? 1 : 0) > SEARCHED_OVER;
  const found = useMemo(() => (searched ? rankAddingRows(all, query, (c) => [c.name]) : null), [searched, all, query]);
  const black = useMemo(() => new Set(chosen === null ? [] : [chosen]), [chosen]);
  // a press on the chosen one keeps it: one of them always stands
  const press = useCallback((/** @type {Choice} */ choice, /** @type {boolean} */ yes) => { if (yes) onChoose(choice.key); }, [onChoose]);
  const run = (/** @type {Choice[]} */ names) => <Names entries={names.map((c) => ({ ...c, fits: true }))} chosen={black} onPress={press} says={QUIET} disabled={disabled} />;
  return (
    <div className="tp-choice" role="group" aria-labelledby={labelledBy}>
      {searched && (
        <div className="tp-find">
          <label className="tp-find__field" htmlFor={`${id}-find`}>
            <span className="tp-find__label sr-only" id={`${id}-label`}>{find}</span>
            <input id={`${id}-find`} aria-labelledby={`${id}-label`} className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query}
              placeholder={example} disabled={disabled} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {found && !found.length && <p className="tp-line" role="status" data-town-found="none">{W.nothingFound}</p>}
        </div>
      )}
      <div data-blot-set="">
        {found ? run(found) : (
          <>
            {first && !groups[0]?.word ? run([first, ...(groups[0]?.names ?? [])]) : first && run([first])}
            {groups.slice(first && !groups[0]?.word ? 1 : 0).map((g) => (
              <div key={g.word || 'one-run'} className="tp-choice__group">
                {g.word && <h4 className="tp-changes__label">{g.word}</h4>}
                {run(g.names)}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/** The most names that stand with no search field over them. */
const SEARCHED_OVER = 12;
const nothing = () => {};
/** Nothing is told of these names beside them, so they say nothing (useTeller.js). */
export const QUIET = Object.freeze({ enter: nothing, leave: nothing, focus: nothing, blur: nothing, press: nothing, gone: nothing });
