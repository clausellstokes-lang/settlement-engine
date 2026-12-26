import { useEditKit } from './EditKitContext.jsx'; import { useOwnWords } from './OwnWordsContext.jsx';
import { OpenEye, ClosedLid, Quill, Signature } from './editMarks.jsx';
import { noteRiseFrom } from './editKitMotion.js';
import { noteCalled } from './calledBy.js';
import MakerWords from './MakerWords.jsx';
import { editFor, leftWith, visible } from './ownEdit.js';
import { noteSection } from '../townPages/openAtSection.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import Button from '../primitives/Button.jsx';
import { useTownPagesOpen } from '../townPages/townPagesOpen.js'; // TOWN PAGES 4: the adding pages' door (a person's quill opens the person's page)
import '../../styles/editKit.css';

/**
 * editKit/PartMarks.jsx: A PART'S MARKS (EDIT KIT 1, units K1 to K3; the design's points (2) to (5), Y-9 point 3 (e), Y-10,
 * Y-11, Z-5). One part: a section, a card or a list item, named by its address.
 *
 * IN EDIT MODE: the eye (a part that can be hidden: `eye`), then the quill (a part with words the maker may edit: `quill`),
 * in the marks' column at the right of the part's first line; on a phone they float at the right of that line and the words
 * wrap round them. The eye closes or opens the part at once; the quill opens the editing page for the part (its door, which
 * for now does nothing). A press on a mark never folds the section it stands in.
 * OUT OF EDIT MODE: only a hidden part (the closed lid) and an edited part (the gold quill) keep a mark, at the
 * right edge of the line where it follows the part's words.
 * ON ANY OTHER PAGE THAN THE MAKER'S OWN: nothing at all (EditKitContext.jsx).
 *
 * WORDS THE MAKER TYPED THEMSELVES HAVE A SIGNATURE (the owner's order of 2026-12-26), a sign and no button, left of the eye in a column of its own: the
 * eye's and the quill's columns never move for it, and a part without it leaves it no room. Out of Edit mode the words have one sign: the signature
 * where they were typed, else the gold quill. What is typed is told by the kit alone (`typedAt`; domain/editKit/typedByMaker.js), so no other page has it.
 *
 * A quill stands only on a part the saved record holds by its address (one part, never two); the gold quill shows where a
 * field of that part holds an edit. AN EYE NAMES ITS ACT ("Hide ..." or "Show ...") AND CARRIES NO PRESSED STATE. AN EYE
 * THAT FAILS SAYS SO: the eye returns to what the row holds, and one line by the part says what happened and the one thing
 * to do, said politely to a screen reader; the line leaves at the next press of any of the kit's marks.
 *
 * A SINGLE TEXT'S EYE HAS AN ADDRESS OF ITS OWN (QUILLS 1, (f)), `eyeAddress`, beside the part's; a card's eye stands at the part's.
 *
 * EVERY QUILL STANDS ALL THE WAY AT THE RIGHT, NEXT TO THE EYE WHERE ONE STANDS (the owner's word of about 14:05 UTC on 2026-12-22):
 * a quill with a door of its own (whom an institution backs) is handed in as `beside` and stands in the part's own group, last.
 *
 * @param {{ address: string, label: string, eye?: boolean, eyeAddress?: string, eyeSpoken?: string, quill?: boolean, field?: Array<string|number>|null, spoken?: string, called?: string, beside?: React.ReactNode }} props  `field`: the field the quill
 *   opens the page at (a hook's line; an NPC's page opens at its hook); `spoken`: a heading's name as the
 *   quill says it in the middle of a sentence ("Edit the arrival scene"); a name is said as `label`; `called`:
 *   the name of the thing itself, which heads a page whose fields hold no name (calledBy.js)
 */
/** The house's Button with its own box unset, so the kit's sheet alone draws a mark (as Devices.jsx draws its verbs). */
export const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

/** The name of a card's eye the share holds back to start with (the chair's words, FOR THE OWNER to strike). */
export const HELD_BACK = 'Hidden from readers by default';

/** The signature's name and its hint. */
export const TYPED_WORDS = 'Your own words';

/** The signature as it stands on any row of the maker's own page. */
export function SignatureMark() {
  return <span className="ek-mark ek-mark--gold ek-mark--own" role="img" aria-label={TYPED_WORDS} title={TYPED_WORDS}><Signature /></span>;
}

/** The line an eye's failed write leaves by its part (drafted, FOR THE OWNER). */
export const EYE_FAILED = Object.freeze({ hide: 'This was not hidden. Try again.', show: 'This was not shown. Try again.' });

export default function PartMarks({ address, label, eyeAddress = address, eye = eyeAddress !== address, quill: asksQuill = false, field = null, spoken = null, eyeSpoken = label, called = field ? '' : label, beside = null }) {
  const kit = useEditKit();
  const door = useTownPagesOpen();
  const quill = asksQuill && kit.owner && ((!!door && address.startsWith('card:npc:')) || kit.hasPart(address));
  const typed = kit.owner && !!kit.typedAt?.(address, field);
  if (!kit.owner || kit.marksHidden || (!eye && !quill && !typed)) return null;
  // a card the share holds back to start with: closed and inert (the chair's ruling of 01:13 UTC, point 4)
  const heldBack = eye && typeof kit.cardEye === 'function' && kit.cardEye(eyeAddress).inert;
  const hidden = eye && (heldBack || kit.isHidden(eyeAddress));
  const edited = quill && kit.isEdited(address);
  const hold = (/** @type {React.MouseEvent} */ e) => { e.preventDefault(); e.stopPropagation(); };
  if (kit.editing) {
    const eyeName = heldBack ? HELD_BACK : `${hidden ? 'Show' : 'Hide'} ${eyeSpoken}`;
    const quillName = `Edit ${spoken ?? label}${edited ? '. Edited by you.' : ''}`; // the gold, said in words too (row 1216)
    const failed = eye ? kit.failedEye(eyeAddress) : null;
    return (
      <>
      <span className="ek-marks ek-marks--edit" data-edit-kit-part={address}>
        {typed && <SignatureMark />}
        {typed && !eye && <span className="ek-room" aria-hidden="true" />}
        {eye && (
          <Button variant="ghost" style={MARK_DRAWN} className={['ek-mark', 'ek-mark--eye', hidden && 'ek-mark--closed', heldBack && 'ek-mark--inert'].filter(Boolean).join(' ')}
            aria-label={eyeName} title={eyeName} aria-disabled={heldBack ? 'true' : undefined}
            onClick={(e) => { hold(e); if (!heldBack) kit.toggleHide(eyeAddress); }}>
            {hidden ? <ClosedLid /> : <OpenEye />}
          </Button>
        )}
        {quill && (
          <Button variant="ghost" style={MARK_DRAWN} className={['ek-mark', 'ek-mark--quill', edited && 'ek-mark--gold'].filter(Boolean).join(' ')}
            aria-label={quillName} title={quillName}
            onClick={(e) => { hold(e); noteRiseFrom(e.currentTarget.getBoundingClientRect?.().top ?? null); noteCalled(address, called); if (door && address.startsWith('card:npc:')) { if (field?.[0] === 'plotHooks') noteSection('hook'); door.open(`person:${address.slice('card:npc:'.length)}`); } else if (field) kit.openPart(address, field); else kit.openPart(address); }}>
            <Quill />
          </Button>
        )}
        {/* a lone eye stands in the eyes' own column: the quill's place stays empty (NEW WORDS 16, row 1222) */}
        {beside || ((eye || typed) && !quill && <span className="ek-room" aria-hidden="true" />)}
        {/* K7: the failure line stands under the row, out of its flow, never moving what shares the row (editKit.css) */}
        {failed && <span className="ek-failed" role="status" data-edit-kit-failed={eyeAddress}>{EYE_FAILED[failed]}</span>}
      </span>
      </>
    );
  }
  if (!hidden && !edited && !typed) return null;
  return (
    <span className="ek-marks ek-marks--after" data-edit-kit-part={address}>
      {hidden && <span className="ek-mark ek-mark--closed" role="img" aria-label="Hidden from readers" title="Hidden from readers"><ClosedLid /></span>}
      {typed ? <SignatureMark /> : edited && <span className="ek-mark ek-mark--gold" role="img" aria-label="Edited by you" title="Edited by you"><Quill /></span>}
    </span>
  );
}

/**
 * WORDS THE MAKER TOOK OUT LEAVE THEIR NAME BEHIND ON THE MAKER'S OWN PAGE, IN EDIT MODE ALONE (QUILLS 1): a single text with no heading
 * of its own keeps the name its editing page has, with its marks at the right, so that they never stand alone and the words can come back.
 * @param {{ heading: string } & Parameters<typeof PartMarks>[0]} props
 */
export function TakenOut({ heading, ...marks }) {
  const { editing } = useEditKit();
  return editing ? <p className="ek-part ek-taken"><span className="lk-entry__label">{heading}</span><PartMarks {...marks} /></p> : null;
}

/** The fixed sets (the design's point (2); 225's guard holds the same three). */
export const FONTS = Object.freeze(['lora', 'nunito']);
export const SIZES = Object.freeze(['small', 'body', 'large']);
export const INKS = Object.freeze(['ink', 'sepia', 'red', 'slate']);

/**
 * ONE PART DRAWS A FIELD'S WORDS EVERYWHERE (unit K3; K4b: handed the part and the field): the generated words as the tab
 * draws them (`children`), or, on the maker's own page where the field holds an edit, the maker's words, cleaned by the
 * Description's own cleaner and set in their fixed font, size and ink classes, never a free style. An edit whose words are all
 * deleted leaves the field out (null), and the caller leaves its lead out with it. A shared page draws the words it was served
 * the same way. On every other page the generated words alone. THE NAMES IN THE MAKER'S WORDS ARE LINKS (QUILLS 1, (b)), as in the
 * forged words, read against the record of the page they stand on (MakerWords.jsx); `selfId`: the card's own name, never a link there.
 * @param {{ part: string, field: Array<string|number>, children?: React.ReactNode, as?: 'span'|'div', selfId?: string|null }} props
 */
export function FieldWords({ part, field, children = null, as: Tag = 'span', selfId = ownIdOf(part) }) {
  const kit = useEditKit();
  const own = useOwnWords();
  const edit = editFor(kit, own, part, field);
  if (!edit) return leftWith(kit, part, field) ? null : <>{children}</>;
  if (!visible(edit.html)) return null;
  const pick = (set, v, d) => (set.includes(v) ? v : d);
  const cls = ['ek-words', `ek-font-${pick(FONTS, edit.font, 'lora')}`, `ek-size-${pick(SIZES, edit.size, 'body')}`,
    `ek-ink-${pick(INKS, edit.ink, 'ink')}`].join(' ');
  return <Tag className={cls}><MakerWords html={sanitizeGalleryHtml(edit.html)} selfId={selfId} /></Tag>;
}

/** The id a card's name is linked by: the last part of its address. @param {unknown} part */
const ownIdOf = (part) => (typeof part === 'string' && part.startsWith('card:') ? part.slice(part.indexOf(':', 5) + 1) : null);

/** Whether a field drawn through FieldWords stands at all (an edit whose words are all deleted leaves its line out). `generated`: false where the page leaves the generated words out. */
export function useFieldStands() {
  const kit = useEditKit();
  const own = useOwnWords();
  return (/** @type {string} */ part, /** @type {Array<string|number>} */ field, generated = true) => {
    const edit = editFor(kit, own, part, field);
    return edit ? !!visible(edit.html) : generated && !leftWith(kit, part, field);
  };
}

/** The secret's eye's names (DRAFTED, HELD FOR THE OWNER) and its two inert reasons ("Hidden from readers" is the card's own). */
export const SECRET_WORDS = Object.freeze({
  hide: (name) => `Hide ${name}\u2019s secret`,
  show: (name) => `Show ${name}\u2019s secret`,
  private: 'Secrets stay hidden on a private link',
  card: 'Hidden from readers',
});

/**
 * A SECRET'S OWN EYE (EDIT KIT 2; the chair's ruling of 20:48 UTC, point 3). Hung by the tabs' builder on a person's secret,
 * never by the kit: `address` is `field:npc:<key>:secret` (the key the person's card eye uses, `galleryMemberKey`), `name` the
 * person's name. In Edit mode on the maker's own page it draws the eye as `secretEyeState` gives it; a press asks the state it
 * wants through the eye's one door. Where it is inert (a private link; the person's card closed) it is drawn closed, its name
 * and tooltip say why, and a press asks nothing. Out of Edit mode, and on every other page, it draws nothing.
 * @param {{ address: string, name: string }} props
 */
export function SecretEye({ address, name }) {
  const kit = useEditKit();
  if (!kit.owner || !kit.editing) return null;
  const st = kit.secretEye(address);
  const words = st.inert ? (st.why === 'private' ? SECRET_WORDS.private : SECRET_WORDS.card)
    : (st.closed ? SECRET_WORDS.show(name) : SECRET_WORDS.hide(name));
  const failed = kit.failedEye(address);
  return (
    <>
      <span className="ek-marks ek-marks--edit ek-marks--secret" data-edit-kit-part={address}>
        <Button variant="ghost" style={MARK_DRAWN} aria-label={words} title={words} aria-disabled={st.inert ? 'true' : undefined}
          className={['ek-mark', 'ek-mark--eye', st.closed && 'ek-mark--closed', st.inert && 'ek-mark--inert'].filter(Boolean).join(' ')}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (!st.inert) kit.toggleHide(address); }}>
          {st.closed ? <ClosedLid /> : <OpenEye />}
        </Button>
        <span className="ek-room" aria-hidden="true" />
        {failed && <span className="ek-failed" role="status" data-edit-kit-failed={address}>{EYE_FAILED[failed]}</span>}
      </span>
    </>
  );
}
