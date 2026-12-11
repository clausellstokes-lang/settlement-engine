import { emblem } from '../../design/organic/ornament/compose.js';
import { formatCount } from '../../domain/formatNumber.js';
import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';
import { TIER_LABELS } from '../new/design';
import { threatDisplay, isCalmThreat } from '../map/settlementThreat.js';
import { ClerksWord } from './Devices.jsx';
import '../../styles/organicDevices.css';
import './dossierBar.css';

/**
 * DossierBar.jsx: THE DOSSIER'S BAR as the look rules it (LOOK FRAME 4, unit C, the eighteenth chair, 2026-12-11; E-40
 * point 3, E-51 point 3, E-54 point 4), built first for what a visitor's face is handed. MOUNTED BY NOTHING
 * (tests/ui/dossierBarLive.test.jsx holds it so). It says which town this is and offers no verb.
 *
 * HANDED, field by field, what the live bar (dossier/DossierHeaderRow.jsx) is handed on a visitor's face: the record
 * (`settlement`, of which it reads the name, the tier, the population, the route and the threat, as the live bar does) and
 * the stress entry its host takes from the record (`stressObj`); and one thing more from its mount, THE TITLE ITS HOST
 * PRINTS (`hostTitle`), or nothing. It reads no store and no record of its own.
 *
 * WHAT IT PRINTS, in the live bar's order and words: the town's seal, as the live bar draws it (E-54 point 4 (b)); THE NAME
 * BY THE WORDS: printed unless the host prints the same words as its title, so that a visitor reads it once; where the
 * title is other words, or there is none, the bar prints it (E-40 point 3 (c)); the tier, the population and the route;
 * the threat where it is not calm and the stress, each as the kit's clerk's word (E-54 point 4 (c)).
 */
export default function DossierBar({ settlement, stressObj, hostTitle = null }) {
  const threat = settlement.config?.monsterThreat;
  const route = settlement.config?.tradeRouteAccess;
  return (
    <div className="lk-db">
      <span className="lk-db__seal" aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(settlement.name || 'settlement', { mode: 'field', size: 38 }) }} />
      <div className="lk-db__id">
        {hostTitle !== settlement.name && <div className="lk-db__name">{settlement.name}</div>}
        <div className="lk-db__facts">
          <span className="lk-db__tier">{TIER_LABELS[settlement.tier] || settlement.tier}<span aria-hidden="true">{' ·'}</span></span>
          {settlement.population != null && <span>{formatCount(settlement.population) + ' pop.'}</span>}
          {route && <span>{displayLabel('tradeRouteAccess', route)}</span>}
          {threat && !isCalmThreat(threat) && <ClerksWord>{threatDisplay(threat)?.label || threat}</ClerksWord>}
          {stressObj && <ClerksWord>{stressObj.label}</ClerksWord>}
        </div>
      </div>
    </div>
  );
}
