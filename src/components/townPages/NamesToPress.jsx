import { useId, useMemo, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { crInkChip } from '../generate/crChip.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { rankAddingRows } from './addingSearch.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/** The names' own face, as on the adding pages (AddingNames.jsx): words to press, the chosen one on the black blot. @param {boolean} on */
const face = (on) => { const { style, ...rest } = crInkChip(on); return { ...rest, style: { ...style, whiteSpace: 'normal', maxWidth: '100%' } }; };

/** A run of names to press. @param {{ names: Array<{ id: string, name: string }>, chosen?: string, disabled: boolean, label?: string, onPress: (n: any) => void }} props `chosen` given: one of them is chosen */
export function NamesRun({ names, chosen, disabled, label, onPress }) {
  return (
    <div className="tp-names" role="group" aria-labelledby={label} data-blot-set={chosen === undefined ? undefined : ''}>
      {names.map((n) => (
        <Button key={n.id} {...face(chosen === n.id)} aria-pressed={chosen === undefined ? undefined : chosen === n.id} data-town-name={n.id} disabled={disabled}
          onMouseDown={(/** @type {any} */ e) => e.preventDefault()} onClick={() => onPress(n)}>{n.name}</Button>
      ))}
    </div>
  );
}

const GROUPS = /** @type {const} */ ([['institutions', 'nameInstitutions'], ['npcs', 'rumourPeople'], ['powers', 'powersLabel']]);

/** The settlement's own names as its pages print them, each group A to Z, one word once. @param {any} settlement @returns {import('./rumourNames.js').Name[]} */
export function namesOf(settlement) {
  const index = /** @type {any} */ (buildDossierEntityIndex(settlement));
  const of = (/** @type {any[]} */ list, /** @type {'institutions'|'npcs'|'powers'} */ group) => {
    const once = new Map((list || []).filter((e) => e.currentName).map((e) => {
      const name = group === 'institutions' ? String(houseNameShownIn(e.currentName, settlement)) : String(e.currentName);
      return [name, { id: String(group === 'npcs' ? e.raw?.id ?? e.id : e.id), name, group }];
    }));
    return orderByName([...once.values()], (n) => n.name);
  };
  return [...of(index.institutions, 'institutions'), ...of(index.npcs, 'npcs'), ...of(index.factions, 'powers')];
}

/**
 * townPages/NamesToPress.jsx: "NAMES" ON A PAGE WHERE WORDS ARE WRITTEN (QUILLS 2): the one line, the search field, the settlement's own names in their
 * groups. A press hands the name on; the mouse leaves the writing mark where it stands.
 * @param {{ names: import('./rumourNames.js').Name[], disabled: boolean, onPress: (n: import('./rumourNames.js').Name) => void }} props
 */
export default function NamesToPress({ names, disabled, onPress }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const found = useMemo(() => rankAddingRows(names, query, (n) => [n.name]), [names, query]);
  return (
    <>
      <p className="tp-lead">{W.namesLine}</p>
      <div className="tp-find">
        <input className="lk-search tp-find__input" type="search" value={query} placeholder={W.findName} aria-label={W.findName} disabled={disabled}
          onChange={(e) => setQuery(e.target.value)} />
        {found && !found.length && <p className="tp-line" role="status">{W.nothingFound}</p>}
      </div>
      {found ? <NamesRun names={found} disabled={disabled} onPress={onPress} /> : GROUPS.map(([group, word]) => {
        const run = names.filter((n) => n.group === group);
        return run.length > 0 && (
          <div key={group} className="tp-part">
            <p className="tp-changes__label" id={`${id}-${group}`}>{W[word]}</p>
            <NamesRun names={run} disabled={disabled} label={`${id}-${group}`} onPress={onPress} />
          </div>
        );
      })}
    </>
  );
}
