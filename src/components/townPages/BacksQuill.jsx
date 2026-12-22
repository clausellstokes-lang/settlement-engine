import Button from '../primitives/Button.jsx';
import { Quill } from '../editKit/editMarks.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { useTownPagesOpen } from './townPagesOpen.js';
import { isLiveInstitution } from '../../domain/institutions/institutionRoster.js';
import '../../styles/editKit.css';

/**
 * townPages/BacksQuill.jsx: THE QUILL ON A HOUSE'S BACKS LINE (TOWN SECOND 4, STEP 6; the chair's ruling of 11:01 UTC on
 * 2026-12-20, point 2 (c)). In place of the old "✎ Edit" verb: the kit's quill, spoken "Edit who <house> backs" as the verb was;
 * a press opens the house's page (`backs:<house>`, TownBacksPage.jsx) through the adding pages' door, as a person's quill opens
 * the person's page. Drawn only where that door stands (the maker's own saved page) and wider than a phone: at 600 px and under
 * a town is read and not changed (the owner's order of 05:19 UTC on 2026-12-20).
 */

/** The house's Button with its own box unset, so the kit's sheet alone draws the mark (PartMarks.jsx draws its marks so). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

/** Whether the quill may stand here: the door stands and the width is a desk's or a tablet's. @returns {boolean} */
export function useBacksQuillShown() {
  const door = useTownPagesOpen();
  const phone = useIsMobile(601);
  return !!door && !phone;
}

/** @param {{ label: string, house: any }} props  the house's record (a ruined house takes no quill: the door edits the live roster alone) */
export default function BacksQuill({ label, house }) {
  const door = useTownPagesOpen();
  const shown = useBacksQuillShown();
  if (!shown || !door || !isLiveInstitution(house)) return null;
  const words = `Edit who is backed by ${label}`;
  return (
    <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--quill" data-town-backs-quill="" aria-label={words} title={words}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); door.open(`backs:${house.name}`); }}>
      <Quill />
    </Button>
  );
}
