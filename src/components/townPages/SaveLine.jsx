import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/**
 * townPages/SaveLine.jsx: WHERE SAVE STANDS, under a page's heading (the owner's order of 2026-12-23). Printed only while the
 * bookmark holds the page's actions and Save is among them: a blocked page lists no Save, and where no bookmark stands the
 * page has no line.
 *
 * @param {{ inRail: boolean, acts: ReadonlyArray<{ id: string }> | null, lead?: string | null }} props  `inRail`: what
 *   `useHandRailActions(acts)` answered; `lead`: the page's own words before the sentence
 */
export default function SaveLine({ inRail, acts, lead = null }) {
  if (!inRail || !acts?.some((a) => a.id.endsWith('-save'))) return null;
  return <p className="ek-page__save-line" data-save-line="">{lead ? `${lead} ${W.savePlace}` : W.savePlace}</p>;
}
