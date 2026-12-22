/**
 * RumourEye: O2 (the owner's words of 2026-12-21: "Each hide button should be the eye outline."): a rumour's own eye on the
 * maker's Rumours tab in Edit, the dossier's eye outline as the card eyes draw it (the kit's mark: the lid closed while the
 * rumour is hidden from players, the eye open while shown), named by its act alone: the rumour stands right beside it. Its press is the lift's one press, handed in.
 * @param {{ shown: boolean, onPress: () => void }} props
 */
import Button from '../../primitives/Button.jsx';
import { OpenEye, ClosedLid } from '../../editKit/editMarks.jsx';
import { MARK_DRAWN } from '../../editKit/PartMarks.jsx';
import '../../../styles/editKit.css';

export default function RumourEye({ shown, onPress }) {
  const name = shown ? 'Hide this rumour' : 'Show this rumour';
  return (
    <span className="ek-marks ek-marks--edit ek-marks--secret" data-rumour-eye="">
      <Button variant="ghost" style={MARK_DRAWN} aria-label={name} title={name}
        className={['ek-mark', 'ek-mark--eye', !shown && 'ek-mark--closed'].filter(Boolean).join(' ')}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onPress(); }}>
        {shown ? <OpenEye /> : <ClosedLid />}
      </Button>
    </span>
  );
}
