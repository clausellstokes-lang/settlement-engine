/**
 * KnownPower.jsx: ONE POWER AS A READER KNOWS IT (the owner's order of 2026-12-26): its name, what kind of power it is, who leads it and what it
 * does. No share, no count of its people, no place in an order of strength, no word of another power (domain/display/gmOnly.js).
 */
import { Fragment } from 'react';
import { DossierSelf } from '../../../dossier/DossierEntityContext.jsx';
import { Entry, Unfolded } from '../../../organic/Devices.jsx';
import EntityLink from '../../../primitives/EntityLink.jsx';
import InstitutionLink from '../../../primitives/InstitutionLink.jsx';
import PartMarks, { FieldWords } from '../../../editKit/PartMarks.jsx';
import { useEditKit } from '../../../editKit/EditKitContext.jsx';
import { useOwnEdit, isTakenOut } from '../../../editKit/ownEdit.js';
import { RANK_WORD } from '../../../../domain/people/cardPowers.js';
import { membersByRank, rankIn } from '../../../../domain/people/membership.js';
import { entityIdFor } from '../../../../domain/dossier/entityLinks.js';
import { cardPartAddress } from '../../../../domain/editKit/partFields.js';
import { knownPowerText } from '../../../../domain/display/knownPowerText.js';
import { factionIdFromName } from '../../../../lib/entities.js';
import { LOOK_LINK_STYLE } from '../../../../design/organic/lookLink.js';
import RegisterMentions from './RegisterMentions.jsx';

/** @param {{ settlement: any, row: any, rowRef?: any, served?: boolean, holds?: boolean, kind?: import('react').ReactNode, ownName?: import('react').ReactNode }} props `served`: the record is a shared copy, its texts drawn already */
export default function KnownPower({ settlement, row, rowRef, served = false, holds = false, kind = null, ownName = null }) {
  const own = useOwnEdit(); const { editing } = useEditKit();
  const f = row.faction || {};
  const ranked = membersByRank(settlement?.npcs || [], row.name).map((npc) => ({ npc, rank: rankIn(npc, row.name) })).filter((x) => x.rank).slice(0, 3);
  const selfId = factionIdFromName(f.faction || row.name);
  const address = (f.faction || f.name) ? cardPartAddress('faction', f) : null;
  const mine = own(address, ['desc']);
  const desc = served ? (typeof f.desc === 'string' ? f.desc : '') : knownPowerText(settlement, f);
  const marks = address ? <PartMarks address={address} label={row.name} eye quill={typeof f.desc === 'string' && !!f.desc.trim()} /> : null; // a maker's own; no reader's page draws one
  const entry = (
    <Entry className="lk-power-row"
      name={<>{editing && marks}<InstitutionLink name={row.name} settlement={settlement} style={LOOK_LINK_STYLE} />{ownName}</>}
      particulars={[holds && 'Holds the seat', kind].filter(Boolean).map((part, i) => <span key={i} className="lk-power-part">{i > 0 ? ' · ' : ''}{part}</span>).concat(editing ? [] : [<Fragment key="marks">{marks}</Fragment>])}>
      {ranked.length > 0 && (
        <p className="lk-power-members">
          {ranked.map(({ npc, rank }, i) => (
            <span key={npc.id || npc.name}>{`${i > 0 ? ' · ' : ''}${RANK_WORD[/** @type {keyof typeof RANK_WORD} */ (rank)]} `}<EntityLink id={entityIdFor('npc', npc, npc.name)} type="npc" fallback={npc.name} style={LOOK_LINK_STYLE} /></span>
          ))}
        </p>
      )}
    </Entry>
  );
  return (
    <DossierSelf anchor={selfId}>
      <div className="lk-power-at" ref={rowRef}>
        {(mine ? !isTakenOut(mine) : !!desc.trim())
          ? <Unfolded summary={entry}><p><FieldWords part={address} field={['desc']} selfId={selfId}><RegisterMentions text={desc} selfId={selfId} /></FieldWords></p></Unfolded>
          : entry}
      </div>
    </DossierSelf>
  );
}
