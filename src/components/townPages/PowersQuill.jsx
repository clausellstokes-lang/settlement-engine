import Button from '../primitives/Button.jsx';
import { Quill } from '../editKit/editMarks.jsx';
import { useTownPagesOpen } from './townPagesOpen.js';
import { useBacksQuillShown } from './BacksQuill.jsx';
import { POWERS_PAGE_OPEN } from './powersPageOpen.js';
import '../../styles/editKit.css';

/**
 * townPages/PowersQuill.jsx: THE ONE QUILL ON THE POWER TAB (TOWN SECOND 7, unit 6; the owner's words of about 18:44 UTC on 2026-12-20:
 * "one quill placed in the powers tab for a page that lists all of the powers out as they are written with some form to edit them"; the
 * chair's ruling of 19:03 UTC, point 2). A press opens the town's powers page (`powers`, TownPowersPage.jsx) through the adding pages'
 * door. Drawn where the Backs line's quill is (BacksQuill.jsx): the maker's own saved page, wider than a phone. It stands inside the
 * roster's heading, at its right in the marks' column (the owner's word of 2026-12-22: "A quill should never be in a row by itself").
 */

/** The kit's Button with its own box unset, so the kit's sheet alone draws the mark (as BacksQuill.jsx draws it). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

export const POWERS_QUILL_WORDS = 'Rename the powers';

/** Nothing is drawn while the renames' page is closed (powersPageOpen.js). */
export default function PowersQuill() {
  return POWERS_PAGE_OPEN ? <PowersQuillDrawn /> : null;
}

function PowersQuillDrawn() {
  const door = useTownPagesOpen();
  const shown = useBacksQuillShown();
  if (!shown || !door) return null;
  return (
    <span className="ek-marks ek-marks--edit tp-powers-quill">
      <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--quill" data-town-powers-quill="" aria-label={POWERS_QUILL_WORDS}
        title={POWERS_QUILL_WORDS} onClick={(e) => { e.preventDefault(); e.stopPropagation(); door.open('powers'); }}>
        <Quill />
      </Button>
    </span>
  );
}
