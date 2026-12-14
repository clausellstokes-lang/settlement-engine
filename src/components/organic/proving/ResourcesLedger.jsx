import React from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicEconomicsLedger.css';
import { Surface } from '../Manuscript.jsx';
import { SectionFold, FieldList, Roll, Entry } from '../Devices.jsx';
import { NarrativeNote } from '../../new/NarrativeNote';
import { economyDeskRead } from '../../new/economyDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { institutionDisplayName } from '../../../domain/display/institutionDisplayName.js';
import { resourceGapLines, housesStillNeeded } from '../../../domain/display/validationOnPage.js';
import { fullCardWordUnderSiege } from '../../../domain/display/economicsCrisisMarks.js';
import { plainGoodName } from '../../../domain/display/tradeListDisplay.js';
import { commoditiesShown, FAILED_MARK } from '../../../domain/display/commoditiesShown.js';
import { upperFirst } from '../../new/tabs/economicsView.js';
import { exploitationOf, cardStripeOf, strengthsOf, groundsOf, gapStripeOf, exportsOf, valColor } from './resourcesView.js';
import { orderByName } from '../../../design/organic/lookOrder.js';

/**
 * proving/ResourcesLedger.jsx: THE PROVING RESOURCES TAB (LOOK LEDGER 1, 2026-12-11): the live Resources tab
 * (src/components/new/tabs/ResourcesTab.jsx) set in the organic kit's devices with the ledger's forms as Economics' twin
 * uses them, built BESIDE it and UNROUTED. The switch is one later line in the lazy-tab table, on the owner's word; until
 * then nothing but the look samples' registry imports this file (the mount walker's PROVING TWIN arm). It takes the live
 * tab's props, reads what the live tab reads through the same helpers (the live tab's inline derivations mirrored,
 * unchanged, in resourcesView.js) and prints its words (tests/ui/resourcesLedgerProves.test.jsx). It spells its twin's one
 * mount id once.
 *
 * THE PATTERN'S P1 (the chair's E-27 point 4): each part is handed what the live tab hands the same part, field by field.
 * `LedgerCard` takes ResourceChainCard's own props (`chain`, `stage`, `settlement`, `moved`) and is handed them exactly as
 * the live section hands each stage its card (the settlement to the unexploited and full cards only, `moved` to the
 * unexploited and partial cards only); `drawsOnOf` takes DrawsOn's `deps`; `LedgerLines` takes DeskLines' four props. A
 * colour the live tab draws with no word (a card's grade, a gap's severity, an export's value) goes to the entry as
 * `todayStripe`, so the owner's accent (DEVICE_CHOICES) decides whether it is drawn; nothing here forks on it.
 */

/** The live twin this ledger proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/ResourcesTab.jsx']);

/** DS-ECO-11's one position on this page, spelled once (ResourcesTab :: GROUND_MOUNT). */
const GROUND_MOUNT = 'resources.groundAndWorkings';

/** The heads' names, keyed by address (the section list prints them; the head prints them in the device's case). */
export const RESOURCES_HEADS = Object.freeze({
  'resources-exploitation': 'Resource Exploitation',
  'resources-nearby': 'Nearby Resources',
  'resources-gaps': 'Gaps & Opportunities',
  'resources-exports': 'Export Potential',
  'resources-effects': 'Terrain Effects',
});

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (unit L; E-28 point 6 as E-69 point 4 corrects it), as
 * the houses' twins mirror it: the live component hands its links no style, so the twin segments the words as it does (the
 * same `linkMentions`) and draws each link in the look's form (`lookLink.js :: LOOK_LINK_STYLE`). It changes how a link is
 * drawn, never whether a name is a link.
 */
function LedgerMentions({ text }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId: null, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/** One mounted position drawn as one paragraph (EconomicsGlance :: DeskLines' props, in the kit's type). */
function LedgerLines({ mount, rungs, settlementName, tier }) {
  const lines = (rungs || []).map((rung) => drawnAtMount(mount, rung)?.sentence).filter(Boolean);
  if (lines.length === 0) return null;
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-ledger-desk"><LedgerMentions text={paragraph} /></p>;
}

/** ResourcesTab :: DrawsOn, as an entry's line (its `deps` only). */
function drawsOnOf(deps) {
  const list = Array.isArray(deps) ? deps.filter((d) => typeof d === 'string' && d) : [];
  return list.length ? [{ label: 'Draws on', value: list.join(', ') }] : [];
}

/** The flow of goods as the live card sets it: the resource, then each good after an arrow. */
function FlowLine({ goods }) {
  return <p className="lk-ledger-line">{goods.map((g, j) => <React.Fragment key={j}>{j > 0 && <span> → </span>}<span>{g}</span></React.Fragment>)}</p>;
}

/** ResourcesTab :: ResourceChainCard, in the kit: the grade as the clerk's word, the value as the entry's kind. */
function LedgerCard({ chain, stage, settlement = null, moved = false }) {
  const name = plainGoodName(resourceDisplayName(chain.rawResource));
  const value = stage === 'failed' ? null : `${chain.exportValue} value`;
  if (stage === 'unexploited') {
    const needs = housesStillNeeded(settlement, chain?.processingInstitutions);
    const goods = [name, ...(moved ? [] : (chain.intermediateGoods || [])).map((g) => plainGoodName(g)), ...(chain.finalProducts || []).slice(0, moved ? 0 : 2)];
    return (
      <Entry name={name} word="Unexploited" kind={value} todayStripe={cardStripeOf(stage)}
        lines={[...(needs.length > 0 ? [{ label: 'Needs', value: needs.map((n) => institutionDisplayName(n) || n).join(', ') }] : []), ...(moved ? [] : drawsOnOf(chain.dependsOn))]}>
        <FlowLine goods={goods} />
      </Entry>
    );
  }
  if (stage === 'failed') return <Entry name={name} word="Failed this year" todayStripe={cardStripeOf(stage)} />;
  if (stage === 'partial') {
    const goods = [name, ...(moved ? [] : (chain.intermediateGoods || [])).map((g) => plainGoodName(g))];
    return (
      <Entry name={name} word="Partial" kind={value} todayStripe={cardStripeOf(stage)} lines={drawsOnOf(chain.dependsOn)}>
        <FlowLine goods={goods} />
      </Entry>
    );
  }
  const besieged = fullCardWordUnderSiege(settlement, chain);
  return <Entry name={name} word={besieged ? besieged.charAt(0).toUpperCase() + besieged.slice(1) : 'Fully exploited'} kind={value}
    todayStripe={cardStripeOf(stage, !!besieged)} lines={drawsOnOf(chain.dependsOn)} />;
}

/** A ground as the live chip names it, with the custom mark "✦" where the ground is the owner's own. */
const groundItem = (g, rk) => ({ name: g.fmtKey(rk), mark: g.custom.has(rk) ? '✦' : null });

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ settlement: any, narrativeNote?: string|null, publicDossier?: boolean, playerView?: boolean }} props
 */
export function ResourcesLedger({ settlement: r, narrativeNote, publicDossier = false, playerView = false }) {
  const res = r?.resourceAnalysis;
  if (!res) return <Surface as="article" className="lk-page lk-ledger-page"><p className="lk-ledger-line lk-i">No resource data available.</p></Surface>;
  const deskProse = economyDeskRead(r, { publicDossier, playerView, publicSite: 'economy:resources', tier: r?.tier });
  const gapLines = resourceGapLines(r);
  const groups = exploitationOf(r);
  const strengths = strengthsOf(res);
  const g = groundsOf(r);
  const exportsShown = exportsOf(res);
  const any = groups.unexploited.length > 0 || groups.partial.length > 0 || groups.full.length > 0 || groups.failed.length > 0;

  return (
    <Surface as="article" className="lk-page lk-ledger-page">
      <NarrativeNote note={narrativeNote} />

      <section className="lk-ledger-head">
        <FieldList rows={[{ label: 'Terrain', value: res.terrain || 'Unknown' }]} />
        {strengths.length > 0 && <Roll label="What the land offers" items={strengths} />}
      </section>

      {any && (
        <SectionFold head={RESOURCES_HEADS['resources-exploitation']} id="resources-exploitation">
          {groups.unexploited.map((x, i) => <LedgerCard key={`u${i}`} chain={x.card} stage="unexploited" settlement={r} moved={x.moved} />)}
          {groups.partial.map((x, i) => <LedgerCard key={`p${i}`} chain={x.card} stage="partial" moved={x.moved} />)}
          {groups.full.map((x, i) => <LedgerCard key={`f${i}`} chain={x.card} stage="full" settlement={r} />)}
          {groups.failed.map((x, i) => <LedgerCard key={`x${i}`} chain={x.card} stage="failed" />)}
        </SectionFold>
      )}

      <LedgerLines mount={GROUND_MOUNT} settlementName={r?.name} tier={r?.tier} rungs={[deskProse.strategicValue, deskProse.exploitation, deskProse.resourceCondition]} />

      {g.shown && (
        <SectionFold head={RESOURCES_HEADS['resources-nearby']} id="resources-nearby">
          {g.besieged && g.abundant.length > 0 && <Roll items={g.abundant.map((rk) => groundItem(g, rk))} />}
          {g.proven.length > 0 && <Roll items={g.proven.map((rk) => ({ name: g.fmtKey(rk) }))} />}
          {g.depleted.length > 0 && <Roll label="Depleted" items={g.depleted.map((rk) => groundItem(g, rk))} />}
          {!g.besieged && g.abundant.length > 0 && <Roll label="Abundant" items={g.abundant.map((rk) => groundItem(g, rk))} />}
          {res.availableResources?.length > 0 && (
            <Roll label="Commodities available" items={orderByName(commoditiesShown(r), (item) => upperFirst(item.label)).map((item) => upperFirst(item.failed ? `${item.label} (${FAILED_MARK})` : item.label))} />
          )}
        </SectionFold>
      )}

      {gapLines.length > 0 && (
        <SectionFold head={RESOURCES_HEADS['resources-gaps']} id="resources-gaps">
          {gapLines.map((gap, i) => <Entry key={i} name={null} todayStripe={gapStripeOf(gap.severity)}>{gap.impact}</Entry>)}
        </SectionFold>
      )}

      {exportsShown.length > 0 && (
        <SectionFold head={RESOURCES_HEADS['resources-exports']} open={false} id="resources-exports">
          {exportsShown.map((e, i) => (
            <Entry key={i} name={e.product || e.good || e.name} todayStripe={valColor(e.value || 'medium')}>{e.reason || null}</Entry>
          ))}
        </SectionFold>
      )}

      {res.featureEffects?.length > 0 && (
        <SectionFold head={RESOURCES_HEADS['resources-effects']} open={false} id="resources-effects">
          {orderByName(res.featureEffects, (e) => String(e.feature ?? '')).map((e, i) => <p key={i} className="lk-ledger-line"><strong>{e.feature}:</strong> {e.effect}</p>)}
        </SectionFold>
      )}
    </Surface>
  );
}

export default React.memo(ResourcesLedger);
