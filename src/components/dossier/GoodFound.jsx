/**
 * GoodFound - ONE GOOD OF THE TRADE LISTS among the search's results (the lane SEARCH WORDS of 2026-12-25, S4). The Economics page
 * prints its goods as lists of names, so a single good has no card there: this says its name, the lists it stands on by the heads
 * the page prints over them, and the page's trade route where the good travels. Values of the record and the page's own labels.
 *
 * @enforced-by tests/ui/dossierSearchNewKinds.test.jsx
 */
import { Entry, Verb } from '../organic/Devices.jsx';
import { tokenCase } from '../../domain/display/labelCase.js';

/** @param {{ good: string, heads: string[], route: string, onOpen: () => void }} props */
export function GoodFound({ good, heads, route, onOpen }) {
  return (
    <Entry className="lk-found-good" name={<Verb onAction={onOpen}>{good}</Verb>} particulars={heads.join(' · ')}
      lines={route ? [{ label: 'Trade route', value: tokenCase(route) }] : []} />
  );
}
