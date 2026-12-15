import { emblem } from '../../design/organic/ornament/compose.js';
import { formatCount } from '../../domain/formatNumber.js';
import { displayLabel } from '../../domain/display/humanizeEngineTokens.js';
import { TIER_LABELS } from '../new/design';
import { threatDisplay, isCalmThreat } from '../map/settlementThreat.js';
import { EVENTS } from '../../lib/analytics.js';
import { t, tx } from '../../copy/index.js';
import EditableInline from '../primitives/EditableInline.jsx';
import { ClerksWord, Verb } from './Devices.jsx';
import '../../styles/organicDevices.css';
import './dossierBar.css';

/**
 * DossierBar.jsx: THE DOSSIER'S BAR as the look rules it (LOOK FRAME 4, unit C, the eighteenth chair, 2026-12-11; E-40
 * point 3, E-51 point 3, E-54 point 4), for a visitor's face and, since LOOK FRAME 5's unit C2 (E-70 point 4 (b)), for the
 * owner's. MOUNTED BY NOTHING (tests/ui/dossierBarLive.test.jsx holds it so).
 *
 * HANDED, field by field and by their live names, what the live row (dossier/DossierHeaderRow.jsx) is handed, what its
 * narrative slot reads to draw the free view toggle (dossier/DossierNarrativeButtons.jsx) and what the band under it reads
 * (OutputContainer.jsx, the lifecycle band: `playerView`, the stage, the host's navigation back); and one thing more from
 * its mount, THE TITLE ITS HOST PRINTS (`hostTitle`), or nothing. Its defaults are a visitor's face. It reads no store and
 * no record of its own.
 *
 * ITS AUDIENCE, by the live expressions over the same props, never by a prop of its own: the name is the app's own rename
 * primitive, mounted as it is, where the live row's `nameEditable` holds; the one way back and the five steps stand where
 * the live band's gate holds (`hideHeader` is the host's: it mounts no bar); the choice of view stands where the live
 * toggle stands, and is inert while a regeneration runs, as the live toggle is.
 *
 * WHAT IT PRINTS, in the live bar's order and words: on the owner's face the one way back first; the town's seal, as the
 * live bar draws it; THE NAME BY THE WORDS: printed unless the host prints the same words as its title (a visitor then
 * reads it once), and always where it is the rename; on a narrated town, on the name's line, the choice between the
 * narrative and the raw simulation, two of the kit's verbs with the chip's own words, the view shown pressed, one group
 * named by the view shown; the tier, the population and the route; the threat where it is not calm and the stress, each
 * as the kit's clerk's word; then the five steps of the town's standing, the live spine's words and hints read from the
 * spine's own source, the current step announced as the spine announces it, none acting.
 * WHAT THE SAVED PAGE'S HEAD STRIP ALONE HELD (the twentieth chair's T-49 point 9 (g); DRAFT ACTIONS 4, unit 3), handed by
 * the strip's own names, `narrated` and `editedCount`, and printed on the owner's face in the strip's words with its hints: the
 * narrative's state where no choice of view is drawn, and the count of hand edits where there are any; and (T-51 point 1 (i); DRAFT
 * ACTIONS 5) the phase's status chip, the chip alone, handed whole by the host as `chip`. The progress of a narration and
 * edit mode's paid verbs are the rail's, never the bar's (E-70 point 4 (b) (iii)): it draws neither.
 */
export default function DossierBar({ settlement, stressObj, hostTitle = null, readOnly = true, queueEdit = null, saveId = null,
  allowRename = false, onRenameSettlement = null, playerView = false, stage = 'draft', onBack = null, narrativeEnabled = false,
  aiSettlement = null, aiLoading = false, aiRegenerating = false, storeShowNarrative = false, setShowNarrative = null,
  narrated = null, editedCount = 0, chip = null }) {
  const threat = settlement.config?.monsterThreat;
  const route = settlement.config?.tradeRouteAccess;
  const nameEditable = (!readOnly && queueEdit) || (allowRename && typeof onRenameSettlement === 'function');
  const commitRename = (newName) => {
    if (allowRename && typeof onRenameSettlement === 'function') {
      onRenameSettlement(newName);
    } else if (queueEdit) {
      queueEdit('rename-settlement', { newName });
    }
  };
  const publicDossier = readOnly && !saveId;
  const band = !playerView && !publicDossier;
  const choice = narrativeEnabled && !(!aiSettlement && !aiLoading) && !(aiLoading && !aiRegenerating);
  const regenerating = aiLoading && aiRegenerating;
  const showing = storeShowNarrative ? 'narrated' : 'raw';
  const labels = tx('lifecycle.labels') || {};
  const hints = tx('lifecycle.hints') || {};
  const steps = Object.keys(labels);
  const here = Math.max(0, steps.indexOf(stage));
  const name = nameEditable ? (
    <EditableInline
      value={settlement.name || ''}
      ariaLabel="Edit settlement name"
      trackEvent={EVENTS.EDIT_PENDING_QUEUED}
      provenance={{ kind: 'rename-settlement', entityId: saveId || 'unsaved' }}
      onCommit={commitRename}
    />
  ) : settlement.name;
  const nameLine = (nameEditable || hostTitle !== settlement.name) && <div className="lk-db__name">{name}</div>;
  return (
    <div className="lk-db" data-dark-bar="">
      {band && <Verb onAction={() => onBack?.()}>{'‹ Library'}</Verb>}
      <span className="lk-db__seal" aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblem(settlement.name || 'settlement', { mode: 'field', size: 38 }) }} />
      <div className={choice ? 'lk-db__id lk-db__id--wide' : 'lk-db__id'}>
        {choice ? (
          <div className="lk-db__nameline">
            {nameLine}
            <span className="lk-db__choice" role="group" aria-label={t(`state.badges.${showing}`)}>
              {['narrated', 'raw'].map((v) => (
                <Verb key={v} onAction={() => setShowNarrative?.(v === 'narrated')} pressed={v === showing} disabled={regenerating}>{t(`state.badges.${v}`)}</Verb>
              ))}
            </span>
          </div>
        ) : nameLine}
        <div className="lk-db__facts">
          <span className="lk-db__tier">{TIER_LABELS[settlement.tier] || settlement.tier}<span aria-hidden="true">{' ·'}</span></span>
          {settlement.population != null && <span>{'population ' + formatCount(settlement.population)}</span>}
          {route && <span>{displayLabel('tradeRouteAccess', route)}</span>}
          {threat && !isCalmThreat(threat) && <ClerksWord>{threatDisplay(threat)?.label || threat}</ClerksWord>}
          {stressObj && <ClerksWord>{stressObj.label}</ClerksWord>}
          {band && !choice && narrated != null && (
            <span title={narrated ? 'Narrative added' : 'No narrative'}>{t(`state.badges.${narrated ? 'narrated' : 'raw'}`)}</span>
          )}
          {band && chip}
          {band && editedCount > 0 && (
            <span title="This dossier contains hand-edited prose. Edited NPCs are kept when NPCs are regenerated, and the narrative keeps edits as written.">{`Edited · ${editedCount}`}</span>
          )}
        </div>
      </div>
      {band && (
        <ol className="lk-db__steps" aria-label="Settlement lifecycle">
          {steps.map((id, i) => (
            <li key={id} className={i === here ? 'lk-db__step lk-db__step--here' : 'lk-db__step'}>
              <span aria-current={i === here ? 'step' : undefined} title={hints[id] || ''}><span className="lk-db__n" aria-hidden="true">{i + 1}</span>{labels[id] || id}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
