import { useMemo, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { crInkChip } from '../generate/crChip.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { linkMentions } from '../../domain/dossier/linkMentions.js';
import { withPrintedNames } from '../../domain/editKit/namesPrinted.js';
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { orderByGroup } from '../../design/organic/lookOrder.js';
import { rankAddingRows } from '../townPages/addingSearch.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import '../townPages/townPages.css';

/** The section's words (the chair's order; FOR THE OWNER). */
export const NAMES_WORDS = Object.freeze({
  head: 'Names', note: 'Press a name and it goes in where you are writing. It becomes a link to its card.', find: 'Search names',
  /** @param {string} name */ searchThis: (name) => `Search this list: ${name}`,
});
/** The families the name reader links in prose, each under the heading its group stands under. */
const GROUPS = Object.freeze({ npc: 'NPCs', faction: 'Powers', institution: 'Institutions', event: 'Events', neighbour: 'Neighbours', deity: 'Deities' });
const FACE = (() => { const { style, ...rest } = crInkChip(false); return { ...rest, style: { ...style, whiteSpace: 'normal', maxWidth: '100%' } }; })();

/** Every name of the settlement the name reader makes a link of, as its page prints it. @param {any} record @returns {{ name: string, group: string }[]} */
export function linkedNames(record) {
  const index = /** @type {any} */ (withPrintedNames(buildDossierEntityIndex(record || {})));
  const seen = new Set();
  return Object.values(index).filter(Array.isArray).flat().flatMap((/** @type {any} */ entry) => {
    const stored = String(entry?.currentName || '').trim();
    const name = entry?.type === 'institution' ? institutionHouseLabelShownIn(stored, record) || stored : stored;
    const group = GROUPS[/** @type {keyof typeof GROUPS} */ (entry?.type)];
    if (!group || !name || seen.has(name)) return [];
    seen.add(name);
    const [only, ...rest] = linkMentions(name, index, null, {});
    return !rest.length && only?.type === 'link' ? [{ name, group }] : []; // two things of one name, or a name too short: no link would stand
  });
}

/**
 * editKit/NamesToPress.jsx: THE SETTLEMENT'S OWN NAMES, TO PRESS INTO THE WORDS (QUILLS 1, (c)): under one line that says what a press
 * does, the adding pages' search field, then every name in its group, the groups and the names A to Z. A press hands the name on;
 * the writing mark stays where it stands, since the press never takes it.
 * @param {{ record: any, onName: (name: string) => void, disabled?: boolean }} props
 */
export default function NamesToPress({ record, onName, disabled = false }) {
  const [query, setQuery] = useState('');
  const names = useMemo(() => linkedNames(record), [record]);
  const groups = useMemo(() => orderByGroup(names, { nameOf: (n) => n.name, groupOf: (n) => n.group }), [names]);
  const found = useMemo(() => rankAddingRows(names, query, (n) => [n.name]), [names, query]);
  if (!names.length) return null;
  const run = (/** @type {typeof names} */ list) => (
    <div className="tp-names">
      {list.map((n) => (
        <Button key={n.name} {...FACE} disabled={disabled} data-ek-name={n.name} onMouseDown={(e) => e.preventDefault()} onClick={() => onName(n.name)}>{n.name}</Button>
      ))}
    </div>
  );
  return (
    <section className="ek-names" id="ek-names" data-lk-mark={NAMES_WORDS.head} aria-labelledby="ek-names-head">
      <h3 className="ek-page__sub" id="ek-names-head">{NAMES_WORDS.head}</h3>
      <p className="ek-page__note">{NAMES_WORDS.note}</p>
      <div className="tp-find">
        <input aria-label={NAMES_WORDS.find} className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query}
          placeholder={NAMES_WORDS.searchThis(groups[0].members[0].name)} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {found === null ? groups.map((g) => (
        <div key={g.label} className="ek-names__group"><h4 className="tp-changes__label">{g.label}</h4>{run(g.members)}</div>
      )) : found.length ? run(found) : <p className="ek-page__note" role="status">{W.nothingFound}</p>}
    </section>
  );
}
