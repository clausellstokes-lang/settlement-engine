/**
 * RumourEye: O2 (the owner's words of 2026-12-21: "Each hide button should be the eye outline."): a rumour's own eye on the
 * maker's Rumours tab in Edit, the dossier's eye outline as the card eyes draw it (the kit's mark: the lid closed while the
 * rumour is hidden from players, the eye open while shown), named by its act alone: the rumour stands right beside it. Its press is the lift's one press, handed in.
 * ITS QUILL BESIDE IT (REMOVING 1, (m); the owner's words of 2026-12-22: "Clicking that quil brings you to an edit page that focuses
 * specifically on that section of the page"): the kit's quill, the eye first as on a card, opening the page of this one rumour. A rumour
 * the share can never show has no eye and keeps its quill.
 * THE SIGNATURE of a rumour whose words the maker typed (the owner's order of 2026-12-26) left of both, as on a card. Where neither press stands
 * (a phone) the rumour's own line holds it (RumorsTab.jsx).
 * @param {{ shown?: boolean, onPress?: (() => void) | null, onEdit?: (() => void) | null, typed?: boolean }} props
 */
import Button from '../../primitives/Button.jsx';
import { OpenEye, ClosedLid, Quill } from '../../editKit/editMarks.jsx';
import { MARK_DRAWN, SignatureMark } from '../../editKit/PartMarks.jsx';
import { useEditKit } from '../../editKit/EditKitContext.jsx';
import { rumourTypedAddress } from '../../../domain/editKit/typedByMaker.js';
import '../../../styles/editKit.css';

/** Which rumours hold words the maker typed, on their own page with its marks shown. @returns {(id: string) => boolean} */
export function useTypedRumours() {
  const kit = useEditKit();
  return (id) => !!kit.owner && !kit.marksHidden && !!kit.typedAt?.(rumourTypedAddress(id));
}

/** The signature at the end of a rumour's own line, where neither press stands. */
export const RumourSign = () => <span className="ek-marks ek-marks--after"><SignatureMark /></span>;

export default function RumourEye({ shown = false, onPress = null, onEdit = null, typed = false }) {
  if (!onPress && !onEdit) return null;
  const name = shown ? 'Hide this rumour' : 'Show this rumour';
  const press = (/** @type {() => void} */ act) => (/** @type {React.MouseEvent} */ e) => { e.preventDefault(); e.stopPropagation(); act(); };
  return (
    <span className="ek-marks ek-marks--edit ek-marks--secret" data-rumour-eye={onPress ? '' : undefined}>
      {typed && <SignatureMark />}
      {typed && !onPress && <span className="ek-room" aria-hidden="true" />}
      {onPress && (
        <Button variant="ghost" style={MARK_DRAWN} aria-label={name} title={name}
          className={['ek-mark', 'ek-mark--eye', !shown && 'ek-mark--closed'].filter(Boolean).join(' ')} onClick={press(onPress)}>
          {shown ? <OpenEye /> : <ClosedLid />}
        </Button>
      )}
      {onEdit && (
        <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--quill" data-town-rumour-quill="" aria-label="Edit this rumour" title="Edit this rumour" onClick={press(onEdit)}>
          <Quill />
        </Button>
      )}
    </span>
  );
}
