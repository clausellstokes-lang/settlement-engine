/**
 * ChronicleTab.jsx: the settlement's living-history Chronicle (spec §8 M3c), DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1,
 * 2026-12-15; the owner's order of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces").
 *
 * Relocated under Notes (third sub-tab). One chronological feed of every event affecting the settlement (manual changes,
 * party-caused actions, and world-pulse effects), newest first, each entry timed relative to campaign canonization
 * ("Day N", starting at zero) and tagged by source so it's clear who drove it and which events are recent vs. earlier.
 *
 * The merge/normalize/classify/sort/relative-timing all live in the pure, tested domain/dossier/chronicleFeed helper;
 * the row's reads live in chronicleView.js beside this file, moved there unchanged; this is presentation only. The tab
 * draws what it is handed, as it is handed, on every face: a reader's page hands it the projected public chronicle.
 *
 * THE ANNALS (the look's Notes sample, samples/look/LookNotes.jsx): each row an entry of the kit, its day in the margin
 * key (held open by layout where a row has none), its title the entry's name, its source said once as the clerk's word
 * (Party / Edit / World, with the hover words it always had), its summary beneath, then THE NEWS ADDRESS LAW's lines: the
 * subject's linked chain and the affected settlements as comma lines of links, and the recorded reason.
 */
import '../../../styles/organicDevices.css';
import '../../../styles/organicChronicle.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, CommaLine } from '../../organic/Devices.jsx';
import { useRealmEntities } from '../../map/RealmEntityContext.jsx';
import RealmEntityLink from '../../primitives/RealmEntityLink.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import {
  chronicleAnchor, chronicleTitleOf, chronicleSourceOf, chronicleAddressOf, subjectChainOf, affectedLevelsOf,
} from './chronicleView.js';

/** A level of the realm's web as the map's parts draw it: a live cross-settlement link, in the look's link form. */
const levelLink = (level) => (
  <RealmEntityLink settlementSaveId={level.settlementSaveId} entityId={level.entityId} label={level.label}
    linked={level.linked} style={LOOK_LINK_STYLE} />
);

/** One row of the annals. */
function ChronicleRow({ event, web }) {
  const source = chronicleSourceOf(event);
  const address = chronicleAddressOf(event);
  const chain = address.subject ? subjectChainOf(web, address.subject) : null;
  const affected = address.affectedIds ? affectedLevelsOf(web, address.affectedIds) : null;
  return (
    <Entry id={chronicleAnchor(event)} className="lk-chronicle-annal"
      margin={event.relativeLabel ? <span className="lk-chronicle-day">{event.relativeLabel}</span> : ''}
      name={chronicleTitleOf(event)} word={<span title={source.title}>{source.word}</span>}>
      {event.summary && <p>{event.summary}</p>}
      {chain && (
        <div className="lk-chronicle-chain">
          <CommaLine items={chain.map((level, i) => <span key={`${level.role}-${level.entityId || i}`}>{levelLink(level)}</span>)} />
        </div>
      )}
      {address.lines && (
        <>
          {affected ? (
            <div className="lk-chronicle-affects">
              <CommaLine label="Affects" items={[
                ...affected.shown.map((level) => <span key={level.settlementSaveId}>{levelLink(level)}</span>),
                ...(affected.extra > 0 ? [<span key="more" className="lk-chronicle-more">{`+${affected.extra}`}</span>] : []),
              ]} />
            </div>
          ) : address.affectedNames ? (
            <div className="lk-chronicle-affects">
              <CommaLine label="Affects" items={orderByName(address.affectedNames, (n) => String(n))} />
            </div>
          ) : null}
          {address.reason && (
            <div className="lk-chronicle-because">
              <CommaLine label="Because" items={[address.reason]} />
            </div>
          )}
        </>
      )}
    </Entry>
  );
}

export default function ChronicleTab({ entries = [] }) {
  const { web } = useRealmEntities();
  if (!entries.length) {
    return (
      // One plain sentence (chair ruling 2026-10-30): the fact, without the pitch.
      <Surface as="article" className="lk-page lk-chronicle-page">
        <p className="lk-chronicle-empty">No chronicle yet.</p>
      </Surface>
    );
  }
  return (
    // No "Chronicle (n)" title under a tab already named Chronicle (chair ruling R6).
    <Surface as="article" className="lk-page lk-chronicle-page">
      <div className="lk-chronicle-annals">
        {entries.map((event, i) => <ChronicleRow key={event.id || i} event={event} web={web} />)}
      </div>
    </Surface>
  );
}
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 183; at the end of the file, so no cited line moves
