import { useEditKit } from './EditKitContext.jsx';
import { OpenEye, ClosedLid, Quill } from './editMarks.jsx';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import Button from '../primitives/Button.jsx';
import '../../styles/editKit.css';

/**
 * editKit/PartMarks.jsx: A PART'S MARKS (EDIT KIT 1, units K1 to K3; the design's points (2) to (5), Y-9 point 3 (e), Y-10,
 * Y-11, Z-5). One part: a section, a card or a list item, named by its address.
 *
 * IN EDIT MODE: the eye (a part that can be hidden: `eye`), then the quill (a part with words the maker may edit: `quill`),
 * in the marks' column at the right of the part's first line; on a phone they float at the right of that line and the words
 * wrap round them. The eye closes or opens the part at once; the quill opens the editing page for the part (its door, which
 * for now does nothing). A press on a mark never folds the section it stands in.
 * OUT OF EDIT MODE: only a hidden part (the closed lid) and an edited part (the gold quill) keep a mark, set right after the
 * part's words like a footnote mark.
 * ON ANY OTHER PAGE THAN THE MAKER'S OWN: nothing at all (EditKitContext.jsx).
 *
 * @param {{ address: string, label: string, eye?: boolean, quill?: boolean, path?: Array<string|number>|null }} props
 *   `path`: where the part's fields lie in the record, so the gold quill shows exactly where a field under it holds an edit.
 */
/** The house's Button with its own box unset, so the kit's sheet alone draws a mark (as Devices.jsx draws its verbs). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

export default function PartMarks({ address, label, eye = false, quill = false, path = null }) {
  const kit = useEditKit();
  if (!kit.owner || (!eye && !quill)) return null;
  const hidden = eye && kit.isHidden(address);
  const edited = quill && !!path && kit.isEdited(path);
  const hold = (/** @type {React.MouseEvent} */ e) => { e.preventDefault(); e.stopPropagation(); };
  if (kit.editing) {
    const eyeName = `${hidden ? 'Show' : 'Hide'} ${label}`;
    const quillName = `Edit ${label}`;
    return (
      <span className="ek-marks ek-marks--edit" data-edit-kit-part={address}>
        {eye && (
          <Button variant="ghost" style={MARK_DRAWN} className={['ek-mark', 'ek-mark--eye', hidden && 'ek-mark--closed'].filter(Boolean).join(' ')}
            aria-pressed={hidden} aria-label={eyeName} title={eyeName}
            onClick={(e) => { hold(e); kit.toggleHide(address); }}>
            {hidden ? <ClosedLid /> : <OpenEye />}
          </Button>
        )}
        {quill && (
          <Button variant="ghost" style={MARK_DRAWN} className={['ek-mark', 'ek-mark--quill', edited && 'ek-mark--gold'].filter(Boolean).join(' ')}
            aria-label={quillName} title={quillName}
            onClick={(e) => { hold(e); kit.openPart(address); }}>
            <Quill />
          </Button>
        )}
      </span>
    );
  }
  if (!hidden && !edited) return null;
  return (
    <span className="ek-marks ek-marks--after" data-edit-kit-part={address}>
      {hidden && <span className="ek-mark ek-mark--closed" role="img" aria-label="Hidden from readers" title="Hidden from readers"><ClosedLid /></span>}
      {edited && <span className="ek-mark ek-mark--gold" role="img" aria-label="Edited: readers see your words" title="Edited: readers see your words"><Quill /></span>}
    </span>
  );
}

/** The fixed sets (the design's point (2); 225's guard holds the same three). */
export const FONTS = Object.freeze(['lora', 'nunito']);
export const SIZES = Object.freeze(['small', 'body', 'large']);
export const INKS = Object.freeze(['ink', 'sepia', 'red', 'slate']);

/** The visible length of the maker's words (markup taken off), so that words all deleted leave the line out (Y-10 (e)). */
function visible(html) {
  return String(html || '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/g, ' ').trim();
}

/**
 * ONE PART DRAWS A FIELD'S WORDS EVERYWHERE (unit K3): the generated words as the tab draws them (`children`), or, on the
 * maker's own page where the field holds an edit, the maker's words, cleaned by the Description's own cleaner and set in their
 * fixed font, size and ink classes, never a free style. An edit whose words are all deleted leaves the field out (null), and
 * the caller leaves its lead out with it. On every other page the generated words alone.
 * @param {{ path: Array<string|number>, children?: React.ReactNode, as?: 'span'|'div' }} props
 */
export function FieldWords({ path, children = null, as: Tag = 'span' }) {
  const kit = useEditKit();
  const edit = kit.owner ? kit.editOf(path) : null;
  if (!edit) return <>{children}</>;
  if (!visible(edit.html)) return null;
  const pick = (set, v, d) => (set.includes(v) ? v : d);
  const cls = ['ek-words', `ek-font-${pick(FONTS, edit.font, 'lora')}`, `ek-size-${pick(SIZES, edit.size, 'body')}`,
    `ek-ink-${pick(INKS, edit.ink, 'ink')}`].join(' ');
  return <Tag className={cls} dangerouslySetInnerHTML={{ __html: sanitizeGalleryHtml(edit.html) }} />;
}

/** Whether a field drawn through FieldWords stands at all (an edit whose words are all deleted leaves its line out). */
export function useFieldStands() {
  const kit = useEditKit();
  return (/** @type {Array<string|number>} */ path) => {
    const edit = kit.owner ? kit.editOf(path) : null;
    return !edit || !!visible(edit.html);
  };
}
