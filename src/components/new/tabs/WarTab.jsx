/**
 * WarTab — the dossier's WORLD-group WAR tab (§805: the war half of the old
 * WarFaithTab, split out and deepened to the owner's charter). Five surfaces,
 * each self-gating to honest absence:
 *
 *   • STANDING — siege / deployment / occupation / mobilization / war-weariness
 *     from OUR light read-models (warStatus / mobilizationStatus /
 *     occupationStatus), moved verbatim from WarFaithTab.
 *   • THE WARS — the live named wars this settlement stands in (TE-NAME's
 *     liveWarNames: origin pair + typed casus + the coalition folded onto the
 *     origin war), with allies and enemies read from the same rows.
 *   • MUSTER & CONDITION — what marched out (forceCompositionLine, the §746
 *     clerk), the army's status at time of checking (armyStrength condition
 *     phrases), and the settlement's own martial condition (readiness /
 *     experience / rust from martialReadiness — rendered only when the record
 *     exists; absent machinery renders NOTHING, never a fabricated zero).
 *   • UNITS ABROAD, AS BELIEVED — the §805 epistemic constitution made legible.
 *     The believed position of our own column derives from the transit record's
 *     courier umbilical (beliefStaleness): the last credible word, banded
 *     (current / aging / stale) with its source grade. The DM/user truth
 *     disclosure (the RumorsTab `includeGroundTruth` convention) shows the TRUE
 *     position AND THE DIVERGENCE — "you believe the host nears X; in truth it
 *     stands at Y" — the gap rendered explicitly, never smoothed.
 *   • WHAT THIS TOWN BELIEVES OF ITS NEIGHBOURS — settlementBeliefs rows,
 *     DM-only by that read-model's own fail-closed constitution (the player
 *     projection is EMPTY; §805's player half is carried by the believed unit
 *     positions above, which are the town's knowledge of its OWN army). The
 *     truthOf divergence join stays unbuilt here — assembling GroundTruthCtx in
 *     the display layer is the documented two-writer hazard
 *     (BeliefDivergenceBand's header carries the scoped follow-up).
 *
 * Treaties (TreatyBlock) move here whole from WarFaithTab. Faith is the FAITH
 * tab's job — this file reads NO deity data.

 *
 * SET IN THE KIT'S DEVICES (LOOK WORLD B 2, 2026-12-15; the owner's order of 2026-12-14, "new look please"). Rebuilt in
 * place: its props, its exports, its derivations (readWarPicture, warPictureFlags, warTabHasContent and the martial
 * banners, unchanged here) and its callers are as they were; it prints the words it printed. THE FORMS: the page the kit's
 * page; each block a section head, its state the clerk's word; each war, the unit abroad and each treaty the kit's entry;
 * the DM truth the kit's fold; the desk's paragraphs the kit's italic prose. The launch teaser keeps its words and its
 * launch skin (the pill, the mark) as they are.
 */

import { tokenCase } from '../labelLadder.js';
import { useMemo } from 'react';
import { useLiveCampaigns, useLiveSaves } from '../../dossier/pastPage.js';
import { settlementWarStatus, settlementWarExhaustion, warExhaustionBand } from '../../../domain/display/warStatus.js';
import { settlementMobilization } from '../../../domain/display/mobilizationStatus.js';
import { tickDurationLabel } from '../../../domain/display/humanizeEngineTokens.js';
import { settlementOccupation, occupierHoldings } from '../../../domain/display/occupationStatus.js';
import { renderTreatiesForSettlement } from '../../../domain/display/treatyDocument.js';
import { liveWarNames } from '../../../domain/display/warAndRoadNames.js';
import { forceCompositionLine } from '../../../domain/display/forceComposition.js';
import { deployedArmyStatus } from '../../../domain/display/armyStrength.js';
import { settlementBeliefs, hasBeliefMaps, beliefStalenessBand } from '../../../domain/display/settlementBeliefs.js';
import { armyTransitLedger, stepArmyPosition, currentRegion, ARMY_ROLES } from '../../../domain/spatial/armyTransit.js';
import { hasMartialRecord, readinessOf, experienceOf, rustOf } from '../../../domain/worldPulse/martialReadiness.js';
// DS-WAR-3's faith half, through the CANONICAL reader rather than a second config read.
// `faithPanelModel` answers `{ hasEmbed: false }` for a town that keeps no named faith, and
// it is the same reader the faith tab uses — so the two halves of the page-set cannot
// disagree about whether this town has a patron. Only that BOOLEAN is taken: no deity name,
// no axis, no rank reaches this file, so the header's claim above still holds exactly.
import { faithPanelModel } from '../../settlement/faithPanelModel.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicWarFaith.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, Entry, ClerksWord, Unfolded } from '../../organic/Devices.jsx';
import AvailableAtLaunchPill from '../../primitives/AvailableAtLaunchPill.jsx';
import UnderDevelopmentMark from '../../UnderDevelopmentMark.jsx';
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js';
// THE WAR & FAITH DESK, drawn through its one gated call site (WarFaithDesk.jsx). This tab
// does NOT call the desk itself: `warFaith` is one corpus leaf spanning two tabs, and the
// mount walker admits exactly one caller per desk so the public-dossier gate stays in one
// place. Faith is still the FAITH tab's job — nothing below reads deity data beyond the
// ABSENCE test DS-WAR-3's own condition names.
import {
  WarDormantNote, WarStandingLines, WarTreatyLines, warFaithDeskRungs,
} from './WarFaithDesk.jsx';

/** A line of the war's record: its lead-in word in bold, the sentence after it (the kit's reading line). */
function Line({ strong, children }) {
  return (
    <p className="lk-war-line">
      {strong && <strong className="lk-war-strong">{strong} </strong>}{children}
    </p>
  );
}

/**
 * THE TOWN'S OWN MARTIAL CRISES (owner order 2026-09-17, "fix the remaining contradictions";
 * re-ruled by the consolidation chair 2026-10-30, X-3 and W1).
 *
 * The Overview's crisis card OWNS every entry in `settlement.stress`, and five of those
 * stressors are martial facts: a siege at the walls, an occupier in the hall, a war the town
 * is supplying, an insurgency against its authority, a slave revolt in its districts. This tab
 * used to print them a second time ("Active crisis"); X-3 cuts that restatement. What stays is
 * the 2026-09-17 guard: the campaign's war ledger is a DIFFERENT record and can be silent about
 * all five, so this reader is still asked before the tab says "No war." beside such a crisis.
 */
export const MARTIAL_CRISIS_TYPES = Object.freeze(['under_siege', 'occupied', 'wartime', 'insurgency', 'slave_revolt']);

/**
 * @param {{stress?: unknown}|null|undefined} settlement
 * @returns {Array<{type: string, label?: string, summary?: string, colour?: string}>}
 */
export function martialCrisisBanners(settlement) {
  const raw = settlement?.stress;
  const banners = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean);
  return banners.filter((banner) => MARTIAL_CRISIS_TYPES.includes(banner?.type));
}

/**
 * THE LAUNCH TEASER (owner addendum X-7b, 2026-10-30). The War tab is always in the strip;
 * when `warTabHasContent` is false it shows the estate's launch idiom (the "Available at
 * launch" pill) and one short paragraph in the owner's sense. No controls, no explainer.
 * (LockedDestination itself always renders a purchase button, so the pill is used bare.)
 * IN THE KIT (LOOK WORLD B 2): the paragraph is the kit's reading line with no card of its own; THE LAUNCH WORDS AND
 * THE LAUNCH SKIN (the pill, the mark) ARE KEPT AS THEY ARE, each its own part, untouched.
 */
function WarLaunchTeaser({ name }) {
  // THE DOORS (lib/underDevelopment.js; the chair's ruling E-51 point 5 (a)): while the Realm
  // is closed the pill is not drawn and the mark ends the paragraph; the paragraph then keeps
  // no gap for the pill. Opened, the teaser is as before. While closed the mark stands alone
  // in the paragraph (N-110 point 5 (b): the sentence beside the mark goes).
  const realmClosed = doorClosed(DOOR.REALM);
  return (
    <div data-testid="war-teaser" className="lk-war-teaser">
      {!realmClosed && <AvailableAtLaunchPill />}
      {/* The paragraph's own gap is kept as it stood (no room kept for a pill that is not drawn). */}
      <p className="lk-war-teaser__words" style={{ margin: realmClosed ? 0 : '8px 0 0' }}>
        {!realmClosed && `From here you raise ${name}'s troops, send them out, call them home, and read what they report back.`}
        <UnderDevelopmentMark doors={DOOR.REALM} />
      </p>
    </div>
  );
}

/** The war half — pure OUR light war read-models (moved verbatim from WarFaithTab). */
function WarBlock({ war, nameFor, unitAbroad = false }) {
  const { status, exhaustionRaw, exhaustionBand, mobilization, occupied, holdings } = war;
  const besieged = status?.besiegedBy?.length > 0;
  const deploying = status?.besiegingTargets?.length > 0;
  const statusLabel = besieged ? 'Under siege' : deploying ? 'On campaign' : occupied ? 'Occupied' : 'At war';
  return (
    <section data-testid="war-block" className="lk-war-block">
      <SectionHead id="war-standing">War</SectionHead>
      <p className="lk-war-state"><ClerksWord>{statusLabel}</ClerksWord></p>

      {besieged && (
        <Line strong="Under siege.">
          {status.besiegedBy.length >= 2
            ? `A coalition of ${status.besiegedBy.map(nameFor).join(', ')} holds the walls.`
            : `${nameFor(status.besiegedBy[0])} lays siege.`}
        </Line>
      )}
      {/* THE DEPLOYMENT IS TOLD ONCE (chair ruling W6): when the units-abroad entry renders,
          it owns the column's position and condition, so this line stands down. */}
      {deploying && !unitAbroad && (
        <Line strong="Deployed.">
          An army is abroad, besieging {status.besiegingTargets.map(nameFor).join(', ')}; the home garrison is thinned while it campaigns.
        </Line>
      )}
      {mobilization && (
        <Line strong="War readiness.">
          {mobilization.phrase}
          {mobilization.ticksToDeploy > 0 && (
            <span className="lk-war-quiet">{` Roughly ${tickDurationLabel(mobilization.ticksToDeploy)} from marching.`}</span>
          )}
        </Line>
      )}
      {occupied && (
        <Line strong="Occupied.">
          Held by {occupied.occupierName}, {occupied.statePhrase}
          <span className="lk-war-quiet">{`; the population is ${occupied.resistancePhrase}.`}</span>
        </Line>
      )}
      {holdings && (
        <Line strong="Occupier.">
          Holds {holdings.holds.map(h => h.name).join(', ')}
          {holdings.stretchedThin && <span>{', stretched thin holding them'}</span>}
          {!holdings.stretchedThin && holdings.strengthened && <span>{', they now pay for themselves'}</span>}.
        </Line>
      )}
      {exhaustionRaw > 0 && (
        <Line strong="War weariness.">
          {exhaustionBand.charAt(0).toUpperCase() + exhaustionBand.slice(1)}.
          {exhaustionBand === 'near peace' && <span className="lk-war-quiet">{' '}The worst of the fighting is over, and the settlement leans towards peace.</span>}
          {exhaustionBand === 'exhausted' && <span className="lk-war-quiet">{' '}Sustained fighting is pushing it to sue for peace.</span>}
        </Line>
      )}
    </section>
  );
}

/** The live named wars this settlement stands in — allies and enemies from the
 *  war edges themselves (coalition joiners fold onto the origin pair; the typed
 *  casus rides each row's derived line). Each war the kit's entry, its side the clerk's word. */
function WarsBlock({ wars, sid, nameFor }) {
  return (
    <section data-testid="war-wars" className="lk-war-block">
      <SectionHead id="war-wars">{wars.length === 1 ? 'The war' : 'The wars'}</SectionHead>
      {wars.map((war) => {
        const onAttack = war.participants.includes(sid);
        const allies = onAttack
          ? war.participants.filter(id => id !== sid).map(nameFor)
          : [];
        const enemies = onAttack ? [nameFor(war.defenderId)] : war.participants.map(nameFor);
        return (
          <Entry key={war.key} className="lk-war-entry" name={war.name} word={onAttack ? 'Attacking' : 'Defending'}>
            {war.line && <p className="lk-i">{war.line}</p>}
            <p>
              {allies.length > 0 && (<span><strong className="lk-war-strong">Beside:</strong> {allies.join(', ')} · </span>)}
              <strong className="lk-war-strong">Against:</strong> {enemies.join(', ')}
            </p>
          </Entry>
        );
      })}
    </section>
  );
}

// The martial-condition words. Readiness reuses the belief model's own scale
// semantics (in the field / mobilizing / on alert / at peace live in
// settlementBeliefs and describe OTHERS); this is the town's own drill, so the
// words describe practice, not posture.
function experienceWords(experience01, rust01) {
  if (experience01 >= 0.75) return { word: 'seasoned', note: 'its captains have fought and remember how' };
  if (experience01 >= 0.45) return { word: 'blooded', note: 'it has seen enough war to keep its drill honest' };
  return rust01 > 0.1
    ? { word: 'rusted', note: 'a long peace has dulled the drill; its first war will teach hard lessons' }
    : { word: 'green', note: 'it has yet to be tested' };
}
function readinessWords(readiness01) {
  if (readiness01 >= 0.75) return 'on a war footing';
  if (readiness01 >= 0.5) return 'braced for war';
  if (readiness01 >= 0.25) return 'watchful';
  return 'settled to peace';
}

/** Muster & condition — what marched out, its status at time of checking, and the
 *  town's own martial condition. Every row self-gates on its data existing. */
function MusterBlock({ musterLine, armyStatus, martial }) {
  return (
    <section data-testid="war-muster" className="lk-war-block">
      <SectionHead id="war-muster">Muster &amp; condition</SectionHead>
      {musterLine && <Line strong="Marched out.">{musterLine}</Line>}
      {armyStatus && (
        <Line strong="Condition.">
          Before {armyStatus.targetName}: {armyStatus.remainingPhrase}
          {armyStatus.conditionPhrase && <span className="lk-war-quiet">{`; ${armyStatus.conditionPhrase}`}</span>}.
        </Line>
      )}
      {martial && (
        <Line strong="The town under arms.">
          {`This settlement stands ${martial.readinessWord}; its soldiery is ${martial.experience.word}`}
          <span className="lk-war-quiet">{`: ${martial.experience.note}.`}</span>
        </Line>
      )}
    </section>
  );
}

const ROLE_WORD = Object.freeze({
  [ARMY_ROLES.MARCH]: 'marching on',
  [ARMY_ROLES.REINFORCEMENT]: 'reinforcing',
  [ARMY_ROLES.RETREAT]: 'retreating towards',
  [ARMY_ROLES.CONVOY]: 'carried by sea towards',
  [ARMY_ROLES.BLOCKADE]: 'blockading',
});

/** One unit entry: the believed position + staleness band + source grade, with the
 *  DM-truth disclosure showing the true picture and the divergence. The kit's entry, its band the clerk's word, the
 *  DM truth the kit's fold (shut, as the old disclosure was). */
function UnitEntry({ unit, includeGroundTruth, armyStatus = null }) {
  const { roleWord, destName, believedAt, trueAt, staleness, stalenessBand, arrivedWord } = unit;
  return (
    <Entry testId="war-unit" className="lk-war-entry" name={<>The host, {roleWord} {destName}</>}
      word={<span data-testid="war-unit-staleness">Word {stalenessBand}</span>}>
      <p>
        {arrivedWord
          ? arrivedWord
          : <>Believed {believedAt.same ? 'at' : 'near'} <strong className="lk-war-strong">{believedAt.name}</strong>.</>}
      </p>
      {/* The army's condition before its target, moved here from Muster (W6): one entry. */}
      {armyStatus && (
        <p data-testid="war-unit-condition">
          <strong className="lk-war-strong">Condition.</strong> {armyStatus.remainingPhrase}
          {armyStatus.conditionPhrase && <span className="lk-war-quiet">{`; ${armyStatus.conditionPhrase}`}</span>}.
        </p>
      )}
      <p className="lk-war-note">
        {staleness > 0
          ? `Last credible word, ${tickDurationLabel(staleness)} old. The courier line home is cut.`
          : 'Fresh word. The courier line home holds.'}
      </p>
      {includeGroundTruth && (
        <div className="lk-war-truth">
          <Unfolded summary={OFF_THE_RECORD}>
            <div data-testid="war-unit-truth">
              <p><strong className="lk-war-strong">Where it truly stands:</strong> {trueAt.name}.</p>
              {trueAt.name !== believedAt.name ? (
                <p>
                  <strong className="lk-war-strong">The gap:</strong>{' '}
                  {`The town believes the host ${believedAt.same ? 'at' : 'near'} ${believedAt.name}; in truth it stands at ${trueAt.name}.`}
                </p>
              ) : (
                <p>The believed picture holds true.</p>
              )}
            </div>
          </Unfolded>
        </div>
      )}
    </Entry>
  );
}

/** DM-only: what this town privately believes of its neighbours (settlementBeliefs —
 *  fail-closed player projection, so this renders under includeGroundTruth alone). */
function BeliefsBlock({ beliefs }) {
  return (
    <section data-testid="war-beliefs" className="lk-war-block">
      <SectionHead id="war-beliefs">What this town believes of its neighbours</SectionHead>
      <p className="lk-war-note">{CLERKS_INFERENCE}</p>
      {beliefs.map((b) => {
        // BOTH OF THESE ARE BAND WORDS, and they are named as words here.
        // settlementBeliefs returns `confidence`/`staleness` already banded
        // (beliefConfidenceBand and its staleness sibling) — the very fields the
        // same record spells `strengthWord`/`readinessWord` one line above. The
        // model just forgot the suffix on two of five, and to the prose-numerics
        // walker `confidence` is a FLOAT_TOKEN, so a word read like a scalar.
        // ⚠ FOR THE CHAIR: the honest whole-estate cure is to rename those two
        // keys IN settlementBeliefs.js so the model stops contradicting itself,
        // but that read-model has three other consumers; declared locally here.
        const confidenceWord = b.confidence;
        const stalenessWord = b.staleness;
        return (
          <div key={b.subjectId} className="lk-war-line lk-war-belief">
            <span className="lk-war-strong">{b.subjectName}</span>
            <span>{`: believed ${b.believed.strengthWord}, ${b.believed.readinessWord}`}</span>
            <span className="lk-war-quiet">
              {` · ${confidenceWord} · ${stalenessWord}${b.agoTicks > 0 ? `, heard ${tickDurationLabel(b.agoTicks)} ago` : ''}`}
            </span>
          </div>
        );
      })}
    </section>
  );
}

/** The treaty half — the settlement's treaties as documents (W-PEACE-3 §13), moved
 *  verbatim from WarFaithTab. Each document the kit's entry: its title, its role and its compliance as the clerk's word,
 *  in the old order. */
function TreatyBlock({ treaties, sid }) {
  return (
    <section data-testid="treaty-block" className="lk-war-block">
      <SectionHead id="war-treaties">{treaties.length === 1 ? 'Treaty' : 'Treaties'}</SectionHead>
      {treaties.map((doc) => {
        // THE ROLE WORD COMES FROM THE LEDGER'S OWN ORIENTATION (chair ruling
        // CR-WR10-G): the read-model carries the closed word for each side of
        // whichever instrument this is, falling back to the war spelling for any
        // document minted before it did.
        const role = doc.victorId === sid ? `as ${doc.receiverRole || 'victor'}`
          : doc.loserId === sid ? `as ${doc.giverRole || 'the bound party'}` : 'as a party';
        return (
          <Entry key={doc.pairKey} className="lk-war-entry" name={doc.title}
            particulars={<>{role} <ClerksWord>{tokenCase(doc.complianceState)}</ClerksWord></>}>
            {doc.termLines.map((term) => (
              <p key={term.type} className="lk-war-term">
                <strong className="lk-war-strong lk-war-cap">{term.label}</strong>
                <span className="lk-war-quiet">{term.yearsRemaining > 0 ? ` · ${term.yearsRemaining}y left` : ' · lapsing'}</span>
                <span className="lk-i">{` · ${term.strainLine}`}</span>
              </p>
            ))}
            {doc.frayingLine && <div className="lk-war-note">{doc.frayingLine}</div>}
            {/* GR-0 the longevity voice — null while the lifecycle-voice flag is dark. */}
            {doc.ageLine && <div className="lk-war-note lk-i">{doc.ageLine}</div>}
            {/* GR-4b-iii-b the open-question dossier line — same block as the realm panel. */}
            {doc.successionLines.map((line, index) => (
              <div key={`${index}:${line}`} data-testid="treaty-succession-question-line" className="lk-war-note lk-i">{line}</div>
            ))}
          </Entry>
        );
      })}
    </section>
  );
}

/**
 * THE WAR PICTURE, read as a pure function of the settlement and the campaign roster, so the
 * tab and the strip's presence predicate below can never disagree about whether there is
 * anything to show. Moved verbatim out of the tab's memo (2026-10-30, X-7 / W10).
 *
 * @param {{ settlement: any, sid: string|null, campaigns: any, nameFor: (id: unknown) => string,
 *   includeGroundTruth?: boolean }} args
 * @returns {any|null} null outside a canonized campaign
 */
export function readWarPicture({ settlement, sid, campaigns, nameFor, includeGroundTruth = false }) {
  // Resolve the owning campaign's LIVE worldState from the settlement's save id —
  // a plain roster scan (the WarFaithTab lineage). worldState feeds ONLY the war
  // read-models; no deity data is read here.
  if (!sid || !Array.isArray(campaigns)) return null;
  const campaign = campaigns.find(c =>
    (c.settlementIds || []).map(String).includes(sid) && c.worldState?.canonizedAt);
  if (!campaign) return null;
  const worldState = campaign.worldState;
  const regionalGraph = campaign.regionalGraph || worldState.regionalGraph || null;
  const status = settlementWarStatus({ settlementId: sid, worldState, regionalGraph });
  const exhaustionRaw = settlementWarExhaustion({ settlementId: sid, worldState });
  const deployments = worldState.deployments && typeof worldState.deployments === 'object' ? worldState.deployments : {};
  const record = deployments[sid] || null;
  const tick = Math.max(0, Math.floor(Number(worldState.tick) || 0));

  // §805 UNITS: our own column's BELIEVED position, derived from the transit
  // record's own courier umbilical — the position as of the last credible word
  // (lastTick − beliefStaleness), re-stepped through the ledger's own kinematics
  // (stepArmyPosition / currentRegion — reuse, never a re-derivation).
  const transit = armyTransitLedger(worldState);
  const ours = transit && transit[sid] ? transit[sid] : null;
  let unit = null;
  if (ours) {
    const staleness = Math.max(0, Math.floor(Number(ours.beliefStaleness) || 0));
    const believedTick = Math.max(ours.departTick, (Number(ours.lastTick) || tick) - staleness);
    const believedRegionId = currentRegion(stepArmyPosition(ours, believedTick));
    const trueRegionId = currentRegion(ours);
    unit = {
      roleWord: ROLE_WORD[ours.role] || 'marching on',
      destName: nameFor(ours.destId),
      believedAt: { name: nameFor(believedRegionId), same: believedRegionId === ours.destId },
      trueAt: { name: nameFor(trueRegionId) },
      staleness,
      stalenessBand: beliefStalenessBand(staleness),
      arrivedWord: null,
    };
  } else if (record && record.targetId != null && status?.besiegingTargets?.length > 0) {
    // Arrived and in place: the deployment record without a transit column.
    unit = {
      roleWord: 'besieging',
      destName: nameFor(record.targetId),
      believedAt: { name: nameFor(record.targetId), same: true },
      trueAt: { name: nameFor(record.targetId) },
      staleness: 0,
      stalenessBand: 'current',
      arrivedWord: `Stands before the walls of ${nameFor(record.targetId)}.`,
    };
  }

  // Muster & condition — each row self-gates on its record existing.
  const musterLine = record ? forceCompositionLine({ settlement, record, homeId: sid, nameFor }) : null;
  const armyStatus = deployedArmyStatus({ settlementId: sid, worldState, nameFor });
  const martial = hasMartialRecord(settlement)
    ? {
        readinessWord: readinessWords(readinessOf(settlement)),
        experience: experienceWords(experienceOf(settlement), rustOf(settlement)),
      }
    : null;

  // The named wars this settlement stands in (attacker side rides participants;
  // the defender is the row's defenderId).
  const wars = liveWarNames({ worldState, nameFor })
    .filter(w => w.participants.includes(sid) || w.defenderId === sid);

  // DM-only: the town's private picture of its neighbours (fail-closed).
  const beliefs = includeGroundTruth && hasBeliefMaps(worldState)
    ? settlementBeliefs({ worldState, observerId: sid, includeGroundTruth: true, nameFor })
    : [];

  // THE DESK'S TWO EXTRA READINGS, and both are deliberate rather than convenient.
  //
  // `postureState` is the RAW ledger token. `settlementMobilization` converts it to a
  // PHRASE and the desk cannot key on a phrase (the label trap), but the sharper reason
  // is that `ticksToDeploy` returns 0 at BOTH ends of the ramp — for `mobilized` and for
  // `demobilizing` alike — so a desk without the token would print the muster complete
  // over a town standing down. The token is the producer's own datum, not a re-derivation.
  //
  // `counterpart` is the ONE opposing town resolved to a NAME here, with this tab's own
  // roster, because the ids in `status` are save ids and the desk never turns an id into
  // a name. A COALITION HAS NO COUNTERPART: the corpus's `{counterpart}` seams are
  // singular, so two besiegers leave it empty and anchored liveness drops those variants
  // rather than the page naming an enemy by array order.
  const posture = worldState.warPosture && typeof worldState.warPosture === 'object'
    ? worldState.warPosture[sid] : null;
  const lone = (ids) => (Array.isArray(ids) && ids.length === 1 ? nameFor(ids[0]) : '');

  // ⛔ THE OCCUPIER'S WIDER POSITION, TAKEN FOR THE OCCUPIER AND NOT FOR US. The corpus
  // pools named `occupierHoldings.*` are written from the OCCUPIED town's chair —
  // "{counterpart} holds more than it can garrison properly, and {settlement} is one of
  // the places where the thinness shows" — while `occupierHoldings()` is the reading for
  // the HOLDER's own dossier. Handing it our own holdings would print "the garrison at
  // <us> is stronger for the occupier's other successes" about the town that owns the
  // garrison: fluent, confident and false. So the reading is taken for the power holding
  // US. The occupier's ID comes off the ledger record because `settlementOccupation`
  // returns its NAME and not its id.
  const occupationRecord = worldState.occupations && typeof worldState.occupations === 'object'
    ? worldState.occupations[sid] : null;
  const occupierId = occupationRecord && occupationRecord.occupierId != null
    ? occupationRecord.occupierId : null;

  return {
    status,
    exhaustionRaw,
    exhaustionBand: warExhaustionBand(exhaustionRaw),
    mobilization: settlementMobilization({ settlementId: sid, worldState }), // covert excluded
    occupied: settlementOccupation({ settlementId: sid, worldState, nameFor }),
    holdings: occupierHoldings({ settlementId: sid, worldState, nameFor }),
    treaties: renderTreatiesForSettlement(worldState, sid),
    postureState: posture && typeof posture === 'object' ? String(posture.state || '') : '',
    counterpart: lone(status?.besiegedBy) || lone(status?.besiegingTargets),
    occupierPosition: occupierId != null
      ? occupierHoldings({ settlementId: occupierId, worldState, nameFor })
      : null,
    unit, musterLine, armyStatus, martial, wars, beliefs,
  };
}

/**
 * What the war picture carries, block by block. `anything` is the tab's whole answer to
 * "is there a war picture or a treaty to show"; the town's own martial banners are NOT part
 * of it (the Overview owns them, X-3).
 * @param {any|null} war the readWarPicture result
 * @returns {{ hasWar: boolean, hasTreaties: boolean, hasMuster: boolean, anything: boolean }}
 */
export function warPictureFlags(war) {
  const hasWar = !!war && (
    war.status?.besiegedBy?.length > 0
    || war.status?.besiegingTargets?.length > 0
    || war.exhaustionRaw > 0
    || !!war.mobilization
    || !!war.occupied
    || !!war.holdings
  );
  const hasTreaties = !!war && war.treaties?.length > 0;
  const hasMuster = !!war && !!(war.musterLine || war.armyStatus || war.martial);
  const anything = !!war && (hasWar || hasTreaties || hasMuster || !!war.unit
    || war.wars.length > 0 || war.beliefs.length > 0);
  return { hasWar, hasTreaties, hasMuster, anything };
}

/**
 * THE WAR TAB'S PRESENCE PREDICATE (chair ruling W10 / X-7, 2026-10-30): true when a campaign
 * war picture or a treaty exists for this settlement, i.e. exactly when the tab has something
 * other than "No war." to say. Pure: it reads only its arguments, never the store, so the strip
 * resolver passes the roster it already holds.
 *
 * The campaign roster is REQUIRED for a true answer: the war picture lives on the owning
 * campaign's worldState, not on the settlement record, so `warTabHasContent(settlement)` alone
 * answers false. `includeGroundTruth` (the DM belief band) defaults false, so a viewer who may
 * not see that band never gets a tab that holds only it.
 *
 * @param {any} settlement
 * @param {{ saveId?: string|number|null, campaigns?: any[], includeGroundTruth?: boolean }} [context]
 * @returns {boolean}
 */
export function warTabHasContent(settlement, { saveId = null, campaigns = [], includeGroundTruth = false } = {}) {
  const sid = saveId != null ? String(saveId)
    : (settlement?.id != null ? String(settlement.id) : null);
  const war = readWarPicture({ settlement, sid, campaigns, nameFor: (id) => String(id), includeGroundTruth });
  return warPictureFlags(war).anything;
}

/**
 * @param {{ settlement: any, saveId?: string|null, playerView?: boolean, publicDossier?: boolean }} props
 */
export default function WarTab({ settlement, saveId = null, playerView = false, publicDossier = false }) {
  const sid = saveId != null ? String(saveId)
    : (settlement?.id != null ? String(settlement.id) : null);

  const campaigns = useLiveCampaigns(playerView || publicDossier); // N-16: a reader's page reads no campaign of the store's
  const savedSettlements = useLiveSaves();
  // The DM truth reveal (the includeGroundTruth convention, RumorsTab verbatim): the VIEW
  // and the DATA, never the tier — never on the player view, never on a public/shared dossier.
  const includeGroundTruth = !playerView && !publicDossier;

  const nameFor = useMemo(() => {
    const byId = new Map();
    (savedSettlements || []).forEach(s => {
      const i = String(s?.id ?? s?.settlement?.id ?? '');
      if (i) byId.set(i, s?.settlement?.name || s?.name || i);
    });
    return (id) => byId.get(String(id)) || String(id);
  }, [savedSettlements]);

  const war = useMemo(
    () => readWarPicture({ settlement, sid, campaigns, nameFor, includeGroundTruth }),
    [sid, campaigns, nameFor, settlement, includeGroundTruth],
  );

  const { hasWar, hasTreaties, hasMuster, anything } = warPictureFlags(war);
  // The town's own martial banners are owned by the Overview (X-3) and no longer print here,
  // but they still forbid "No war." (owner order 2026-09-17): the page never says peace beside
  // a siege. Without a war picture the strip hides this tab, so that case renders nothing.
  const martialCrises = martialCrisisBanners(settlement);

  // THE DESK, read ONCE per render through its single gated call site and routed by the
  // mount registry below. `warBeat` is this tab's own reading of "anything martial is
  // happening", which DS-WAR-1's residue pool and DS-WAR-3's dormant condition both need;
  // it is the martial half only, so the treaty half stays a separate term the way the
  // block's own condition spells it.
  const deskProse = warFaithDeskRungs({
    settlement,
    publicDossier,
    playerView,
    readings: war
      ? {
          settlementId: sid,
          // DS-WAR-3's FAITH half: the canonical reader's own ABSENCE answer, and the
          // only deity-adjacent value on this tab. The desk takes it as a reading because
          // a desk reads no settlement record of its own.
          hasPatron: !!faithPanelModel(settlement).hasEmbed,
          war: {
            status: war.status,
            exhaustionBand: war.exhaustionBand,
            mobilization: war.mobilization,
            postureState: war.postureState,
            occupation: war.occupied,
            occupierPosition: war.occupierPosition,
            treaties: war.treaties,
            counterpart: war.counterpart,
            warBeat: !!(hasWar || war.unit || war.wars.length > 0),
          },
        }
      : {},
  });

  // W3: a DS-WAR-1 lens stands down where the war block prints the same fact as a line.
  const st = war?.status;
  const statesStatus = hasWar && (st?.besiegedBy?.length > 0 || (st?.besiegingTargets?.length > 0 && !war.unit));
  const standingDesk = {
    ...deskProse,
    warStatus: statesStatus ? null : deskProse.warStatus,
    warExhaustion: hasWar && war.exhaustionRaw > 0 ? null : deskProse.warExhaustion,
    warMobilization: hasWar && war.mobilization ? null : deskProse.warMobilization,
    warOccupation: hasWar && war.occupied ? null : deskProse.warOccupation,
    warHoldings: hasWar && war.holdings ? null : deskProse.warHoldings,
  };

  return (
    <Surface as="article" className="lk-page lk-war-page" data-testid="war-tab">
      {hasWar && <WarBlock war={war} nameFor={nameFor} unitAbroad={!!war.unit} />}
      {war && war.wars.length > 0 && <WarsBlock wars={war.wars} sid={sid} nameFor={nameFor} />}
      {hasMuster && (war.musterLine || war.martial || (war.armyStatus && !war.unit)) && (
        <MusterBlock musterLine={war.musterLine} armyStatus={war.unit ? null : war.armyStatus} martial={war.martial} />
      )}
      {war && war.unit && (
        <section data-testid="war-units" className="lk-war-block">
          <SectionHead id="war-units">Units abroad, as this town believes</SectionHead>
          <UnitEntry unit={war.unit} includeGroundTruth={includeGroundTruth} armyStatus={war.armyStatus} />
        </section>
      )}
      {/* ── war.standing (DS-WAR-1) — only the lenses the war block's datum lines do not
          already state (chair ruling W3), UNDER the martial facts it couples (the block law,
          X-16: prose never above the fact it explains) ── */}
      <WarStandingLines desk={standingDesk} settlement={settlement} />
      {hasTreaties && <TreatyBlock treaties={war.treaties} sid={sid} />}
      {/* ── war.treaties (DS-WAR-2) — the clause that is under the most strain ── */}
      {hasTreaties && <WarTreatyLines desk={deskProse} settlement={settlement} />}
      {/* The DM-only belief maps follow the facts and their prose (X-16 rung 4). */}
      {war && war.beliefs.length > 0 && <BeliefsBlock beliefs={war.beliefs} />}
      {!anything && <WarLaunchTeaser name={settlement?.name || 'this settlement'} />}
      {!anything && martialCrises.length === 0 && (
        // ── war.dormantNote (DS-WAR-3) — the WHOLE PAGE-SET at rest, in the town's own
        // voice, under the teaser. It is never printed beside a martial banner (owner order
        // 2026-09-17), and with no corpus draw it prints nothing (the old plain fallback
        // line is replaced by the teaser, X-7b).
        <WarDormantNote desk={deskProse} />
      )}
    </Surface>
  );
}
import { CLERKS_INFERENCE, OFF_THE_RECORD } from '../../../copy/offTheRecord.js';
