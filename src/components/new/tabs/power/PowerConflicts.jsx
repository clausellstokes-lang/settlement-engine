import { Entry, SectionFold, ClerksWord } from '../../../organic/Devices.jsx';
import PartMarks, { FieldWords, useFieldStands } from '../../../editKit/PartMarks.jsx';
import { cardPartAddress } from '../../../../domain/editKit/partFields.js';
import { writtenFor } from '../../../../domain/display/writtenWords.js';
import PointPeopleLine from '../PointPeopleLine.jsx';
import RegisterMentions from './RegisterMentions.jsx';
import { conflictWordOf, conflictsWorstFirst } from './conflictsView.js';

/**
 * tabs/power/PowerConflicts.jsx: THE CONFLICTS BETWEEN THE POWERS, on the Power page and nowhere else as a list (the owner's words of
 * 2026-12-25: "you have relationships between powers in the power page and relationships ... I would remove it from relationship"):
 * worst first, right before the ties between the powers.
 */

/**
 * A CONFLICT, EACH FACT ONCE: how strained it is, its two powers and what it is about in the head; who stands for each power; what is at
 * stake. A record with no issue shows its description. Its plot hooks stand on the page Plot hooks. The dossier's search draws a found
 * conflict with it too.
 * @param {{ conflict: any, settlement?: unknown, reader?: boolean }} props  settlement, reader: the record the page is handed, for the line
 *   that names who stands for each power
 */
export function ConflictEntry({ conflict: c, settlement = null, reader = false }) {
  // THE CONFLICT'S PART: its eye by the veil's own address (`card:conflict:<veil id>`), and its quill (QUILLS 1): its issue, its stakes, its hooks.
  const stands = useFieldStands();
  const address = cardPartAddress('conflict', c);
  const [one, other] = [c.parties?.[0], c.parties?.[1]];
  return (
    <Entry className="lk-power-conflict"
      name={<><ClerksWord>{conflictWordOf(c)}</ClerksWord>{' '}<RegisterMentions text={one} structural /> against <RegisterMentions text={other} structural />{c.issue && stands(address, ['issue']) ? <>{' · '}<FieldWords part={address} field={['issue']}>{writtenFor(c, 'issue') ?? riteLineShown(c.issue, settlement)}</FieldWords></> : ''}
        {address && <PartMarks address={address} label={`${conflictWordOf(c)} ${one} against ${other}${c.issue ? ` · ${c.issue}` : ''}`} eye quill={!!c.issue || !!c.stakes} />}</>}>
      {!c.issue && (c.desc || c.description) && <p><RegisterMentions text={riteLineShown(c.desc || c.description, settlement)} /></p>}
      <PointPeopleLine settlement={settlement} conflict={c} reader={reader} />
      {c.stakes && stands(address, ['stakes']) && <p className="lk-entry__line"><span className="lk-entry__label">At stake:</span> <FieldWords part={address} field={['stakes']}><RegisterMentions text={writtenFor(c, 'stakes') ?? riteLineShown(c.stakes, settlement)} /></FieldWords></p>}
    </Entry>
  );
}

/** The conflicts the record holds, as the page lists them. @param {any} settlement @returns {any[]} */
export const conflictsHeldBy = (settlement) => (Array.isArray(settlement?.conflicts) ? settlement.conflicts : []);

/** @param {{ settlement: any, reader: boolean }} props */
export default function PowerConflicts({ settlement, reader }) {
  const conflicts = conflictsHeldBy(settlement);
  if (!conflicts.length) return null;
  return (
    <div className="lk-power-conflicts">
      <SectionFold id="power-conflicts" head={`Active conflicts (${conflicts.length})`}>
        {conflictsWorstFirst(conflicts).map((c, i) => <ConflictEntry key={i} conflict={c} settlement={settlement} reader={reader} />)}
      </SectionFold>
    </div>
  );
}
import { riteLineShown } from '../../../../domain/display/riteOfTheDead.js'; // a quarrel over a grave, where the dead are burned; at the end of the file, so no cited line moves
