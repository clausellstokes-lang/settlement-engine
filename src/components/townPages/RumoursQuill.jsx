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
 * (`rumours`, TownRumoursPage.jsx) through the adding pages' door. Where no door stands, nothing is drawn.
 */

/** The kit's Button with its own box unset, so the kit's sheet alone draws the mark (as PowersQuill.jsx draws it). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

/** @param {{ onHead?: boolean }} props `onHead`: it stands on a heading's line, at the right, as every other quill does (row 500) */
export default function RumoursQuill({ onHead = false }) {
  const kit = useEditKit();
  const door = useTownPagesOpen();
  const shown = useBacksQuillShown();
  if (!shown || !door || !kit.owner || !kit.editing) return null;
  const words = TOWN_PAGE_WORDS.rumoursQuill;
  const Line = onHead ? 'span' : 'p';
  return (
    <Line className={onHead ? 'ek-marks ek-marks--edit tp-rumours-quill' : 'tp-act tp-rumours-quill'}>
      <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--quill" data-town-rumours-quill="" aria-label={words}
        title={words} onClick={(e) => { e.preventDefault(); e.stopPropagation(); door.open('rumours'); }}>
        <Quill />
      </Button>
    </Line>
  );
}
