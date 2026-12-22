import Button from '../primitives/Button.jsx';
import { Quill } from '../editKit/editMarks.jsx';
import { useEditKit } from '../editKit/EditKitContext.jsx';
import { useTownPagesOpen } from './townPagesOpen.js';
import { useBacksQuillShown } from './BacksQuill.jsx';
import { TOWN_PAGE_WORDS } from '../../copy/townPages.js';
import '../../styles/editKit.css';

/**
 * townPages/RumoursQuill.jsx: THE ONE QUILL AT THE RUMOURS TAB'S HEAD (RUMOURS EDIT 1; the owner's words of about 21:07 UTC on
 * 2026-12-21: "add the quill to the rumors page as well"). Drawn as the Power tab's quill is drawn (PowersQuill.jsx): the maker's own
 * saved page in Edit mode, wider than a phone (the phone reads a town and does not change it). A press opens the town's rumours page
 * (`rumours`, TownRumoursPage.jsx) through the adding pages' door. Where no door stands, nothing is drawn. It stands inside the page's
 * first heading, or its first line where it has none, at the right (the owner's word of 2026-12-22: "never ... in a row by itself").
 */

/** The kit's Button with its own box unset, so the kit's sheet alone draws the mark (as PowersQuill.jsx draws it). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

export default function RumoursQuill() {
  const kit = useEditKit();
  const door = useTownPagesOpen();
  const shown = useBacksQuillShown();
  if (!shown || !door || !kit.owner || !kit.editing) return null;
  const words = TOWN_PAGE_WORDS.rumoursQuill;
  return (
    <span className="ek-marks ek-marks--edit tp-rumours-quill">
      <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--quill" data-town-rumours-quill="" aria-label={words}
        title={words} onClick={(e) => { e.preventDefault(); e.stopPropagation(); door.open('rumours'); }}>
        <Quill />
      </Button>
    </span>
  );
}
