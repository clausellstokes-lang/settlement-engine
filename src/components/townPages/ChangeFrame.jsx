import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { refusalLine } from '../../copy/townPages.js';
import SaveLine from './SaveLine.jsx'; import { RowLines } from '../organic/DossierRail.jsx';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/ChangeFrame.jsx: THE FRAME OF A PAGE THAT CHANGES (TownAddingPage.jsx's own, drawn for "Change settlement" and "Change resources"): the
 * heading, where Save stands, what was not saved, why the page cannot change this settlement, and the question where no bookmark stands.
 * @param {{ kind: string, heading: string, lead: string, open: ReturnType<typeof import('./useChangePage.js').useOpenTown>, page: ReturnType<typeof import('./useChangePage.js').useChangeActs>, children: React.ReactNode }} props
 */
export default function ChangeFrame({ kind, heading, lead, open, page, children }) {
  const { acts, ask, inRail, saveFault } = page;
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page={kind}>
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} lead={lead} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, open.town)}</p>}
      </div>
      {open.blocked ? <p className="tp-line" role="status">{refusalLine(open.blocked, open.town)}</p> : children}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
