import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { useRailAsRow, useRowLinesPlace } from '../organic/DossierRail.jsx';

/**
 * townPages/SaveLine.jsx: WHERE SAVE STANDS, under a page's heading (the owner's order of 2026-12-23). Printed only while the
 * bookmark holds the page's actions and Save is among them: a blocked page lists no Save, and where no bookmark stands the
 * page has no line. Where the bookmark is a row (a phone, a narrow window) nothing there is called one: the line names "Actions".
 *
 * @param {{ inRail: boolean, acts: ReadonlyArray<{ id: string }> | null, lead?: string | null }} props  `inRail`: what
 *   `useHandRailActions(acts)` answered; `lead`: the page's own words before the sentence
 */
export default function SaveLine({ inRail, acts, lead = null }) {
  const words = useRailAsRow() ? W.savePlaceRow : W.savePlace;
  if (!inRail || !acts?.some((a) => a.id.endsWith('-save'))) return null;
  return <p className="ek-page__save-line" data-save-line="">{lead ? `${lead} ${words}` : words}</p>;
}

/**
 * THE LINES RIGHT UNDER THE WORD (the chair's word of 2026-12-25): where the bookmark is a row, its "Actions" stands on the line of the page's
 * heading (organic/DossierRail.jsx, `liftRow`), so the page keeps a place right under that line and the lines unfold there; the heading and
 * the word stay where they are. Beside the bookmark's box, and outside the bookmark, nothing is drawn here.
 */
export function RowLines() {
  const place = useRowLinesPlace();
  return place ? <div className="lk-dr-row__place" ref={place} /> : null;
}
