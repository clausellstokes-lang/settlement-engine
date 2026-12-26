import React from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicEconomicsLedger.css';
import { FS, swatch, MUTED } from '../../theme.js';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionFold, FieldList, Roll, Entry } from '../../organic/Devices.jsx';
import { NarrativeNote } from '../NarrativeNote';
import { economyDeskRead } from '../economyDeskRead.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../../design/proseScale.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
// NAMES BUILD 2, unit 2 (CN-4): "Needs" names each house through the door, handed the tab's settlement (the old card's
// door, carried into the ledger at the switch: TABS SWITCH A 2, T-29 point 2 (b)).
import { institutionDisplayNameShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { resourceGapLines, housesStillNeeded } from '../../../domain/display/validationOnPage.js';
import { fullCardWordUnderSiege } from '../../../domain/display/economicsCrisisMarks.js';
import { plainGoodName } from '../../../domain/display/tradeListDisplay.js'; import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js';
import { printedName, terrainPrinted } from '../../../domain/display/printedNames.js';
import { commoditiesListed, FAILED_MARK } from '../../../domain/display/commoditiesShown.js';
// The economics' view file stands where it stands on this lane; the joiner brings the view files together (T-29).
import { upperFirst } from './economicsView.js';
import { exploitationOf, cardStripeOf, strengthsOf, groundsOf, gapStripeOf, exportsOf, valColor as valueStripeOf } from './resourcesView.js';
import { orderByName } from '../../../design/organic/lookOrder.js';

/**
 * new/tabs/ResourcesTab.jsx: THE RESOURCES TAB, the rebuilt ledger (LOOK LEDGER 1, 2026-12-11) switched into the old tab's
 * path and name on the owner's word of 2026-12-14 ("yes i want the new versions over the old. make that switch
 * immediately"; T-19 of the twentieth chair; TABS SWITCH A 2). The tab is set in the organic kit's devices with the
 * ledger's forms as Economics' ledger uses them; its view (resourcesView.js) stands beside it.
 *
 * `ResourceChainCard` is the old tab's one worked-resource card, KEPT HERE UNDER ITS NAME, ITS CODE UNCHANGED (T-19 point 2
 * (b)): the dossier's search mounts a chain through it (src/components/dossier/DossierSearchResults.jsx). The tab itself
 * draws each chain as the kit's entry (`LedgerCard`), handed each stage what the old section handed the card.
 *
 * Each part is handed what the old tab handed the same part, field by field: `LedgerCard` takes ResourceChainCard's own
 * props (`chain`, `stage`, `settlement`, `moved`); `drawsOnOf` takes DrawsOn's `deps`; `LedgerLines` takes DeskLines' four
 * props. A colour the old tab drew with no word (a card's grade, a gap's severity, an export's value) goes to the entry as
 * `todayStripe`, so the owner's accent (DEVICE_CHOICES) decides whether it is drawn.
 */

/**
 * WHAT A RESOURCE DRAWS ON (`exploitation.*[].dependsOn`). Its only reader was Economics'
 * Resource Exploitation section, cut in the UX consolidation (T2-7) because this page is the
 * one home; the fact comes here with it (writer reach). Plain words, one line.
 * @param {{ deps?: unknown, mobile: boolean }} props
 */
function DrawsOn({ deps, mobile }) {
  const list = Array.isArray(deps) ? orderByName(deps.filter((d) => typeof d === 'string' && d), (d) => d) : [];
  if (!list.length) return null;
  return <div style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag3,marginTop:4}}>Draws on: {list.join(', ')}</div>;
}

// Value badge
const valColor = v => v==='high'?'#1b1408':v==='medium'?'#a0762a':'#6b5340';
const valBg    = v => v==='high'?'transparent':v==='medium'?'#faf4e8':'#f0ead8';

/**
 * One worked-resource chain card, extracted verbatim from the Resource Exploitation section
 * (BUILD-W2-SEARCH U2, no behaviour change): `stage` is 'unexploited', 'partial' or 'full',
 * the section's three variants, so the dossier search mounts a chain through its own card.
 */
export function ResourceChainCard({ chain, stage, settlement = null, moved = false }) {
  const mobile = useIsMobile();
  // #452 (W2-C-LEAVES-3, ruled with R1): "Needs:" names only the houses the live roster does not hold by kind or trade.
  const needs = stage === 'unexploited' ? housesStillNeeded(settlement, chain?.processingInstitutions) : [];
  if (stage === 'unexploited') return (
    <div style={{background:swatch['#FDF8E8'],border:'1px solid #e0c060',borderLeft:'3px solid #b8860b',padding:'10px 14px'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,flexWrap:'wrap'}}>
        <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:swatch['#7A5010'],background:swatch['#F5E8C0'],padding:'1px 6px',letterSpacing:'0.05em',textTransform:'uppercase'}}>Unexploited</span>
        <span style={{fontSize:FS.md,fontWeight:700,color:swatch.inkMag}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
        <span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:600,color:valColor(chain.exportValue),background:valBg(chain.exportValue),padding:'0 5px'}}>{chain.exportValue} value</span>
      </div>
      {/* Chain flow */}
      <div style={{display:'flex',alignItems:'center',gap:4,flexWrap:'wrap',marginBottom:6}}>
        <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],padding:'1px 6px',fontWeight:600}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
        {/* P1-a: a card the analysis filed worked that the record shows idle (exploitationCardShown :: moved) prints the
            resource alone: the chain table's goods and what it draws on are not what the record holds of a spent ground. */}
        {(moved ? [] : (chain.intermediateGoods||[])).map((g,j)=>(
          <React.Fragment key={j}>
            <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED}}>→</span>
            <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],padding:'1px 6px'}}>{plainGoodName(g)}</span>
          </React.Fragment>
        ))}
        {(chain.finalProducts||[]).slice(0,moved?0:2).map((g,j)=>(
          <React.Fragment key={j}>
            <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED}}>→</span>
            <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],padding:'1px 6px',fontWeight:600}}>{goodNamePrinted(g)}</span>
          </React.Fragment>
        ))}
      </div>
      {needs.length>0&&<div style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch['#5A3A10']}}>
        Needs: {orderByName(needs.map((n) => institutionDisplayNameShownIn(n, /** @type {never} */ (settlement)) || n), (n) => n).join(', ')}
      </div>}
      {!moved&&<DrawsOn deps={chain.dependsOn} mobile={mobile} />}
    </div>
  );
  // V2 (TAIL-DISPLAY-CIVIC-3): the food a famine in force failed (validationOnPage.js :: famineFailedResourceOf), the
  // resource alone, in the famine's own words ("The fishing failed this year", foodBalance.js): no flow and no grade of working
  if (stage === 'failed') return (
    <div style={{background:swatch['#FDF8E8'],border:'1px solid #e0c060',borderLeft:'3px solid #8a2a1a',padding:'8px 14px'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
        <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:swatch['#7A5010'],background:swatch['#F5E8C0'],padding:'1px 6px',letterSpacing:'0.05em',textTransform:'uppercase'}}>Failed this year</span>
        <span style={{fontSize:FS.sm,fontWeight:700,color:swatch.inkMag}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
      </div>
    </div>
  );
  if (stage === 'partial') return (
    <div style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:'3px solid #5a6a1a',padding:'10px 14px'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
        <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:swatch.inkMag,padding:'1px 6px',letterSpacing:'0.05em',textTransform:'uppercase'}}>Partial</span>
        <span style={{fontSize:FS.md,fontWeight:700,color:swatch.inkMag}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
        <span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:600,color:valColor(chain.exportValue),background:valBg(chain.exportValue),padding:'0 5px'}}>{chain.exportValue} value</span>
      </div>
      <div style={{display:'flex',alignItems:'center',gap:4,flexWrap:'wrap'}}>
        <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],padding:'1px 6px',fontWeight:600}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
        {/* P1: a card the analysis filed Unexploited that a chain works here (exploitationCardShown :: moved) prints
            the resource alone: the filed goods are the chain table's promise, not the record. */}
        {(moved ? [] : (chain.intermediateGoods||[])).map((g,j)=>(
          <React.Fragment key={j}><span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED}}>→</span><span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],padding:'1px 6px'}}>{plainGoodName(g)}</span></React.Fragment>
        ))}
      </div>
      <DrawsOn deps={chain.dependsOn} mobile={mobile} />
    </div>
  );
  // L3b (BAR3-LABELS-3, the chair's ruling of 2026-11-15 21:20 UTC; vetoable by the owner): under a siege that stops the
  // field work, a Full card whose every chain card on the Economics tab prints a word that is not working takes THAT word
  // (economicsCrisisMarks.js :: fullCardWordUnderSiege), never "Fully exploited": no new word.
  const besieged = fullCardWordUnderSiege(settlement, chain);
  // BAR3-CLOSE-SWEEP-B (2026-11-16, letter e): the siege's word takes no wash (the kill list's tinted callout): its danger INK
  // and the card's danger RULE (borderLeft) carry the signal, as ClerkNote's plain form asks.
  return (
    <div data-testid={besieged ? 'resource-full-under-siege' : undefined} style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:besieged ? '3px solid #8b2e2e' : '3px solid #6b5340',padding:'8px 14px'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
        <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:besieged ? swatch.danger : swatch.inkMag,padding:'1px 6px',letterSpacing:'0.05em',textTransform:'uppercase'}}>{besieged ? besieged.charAt(0).toUpperCase() + besieged.slice(1) : '✓ Fully exploited'}</span>
        <span style={{fontSize:FS.sm,fontWeight:700,color:swatch.inkMag}}>{plainGoodName(resourceDisplayName(chain.rawResource))}</span>
        <span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:600,color:valColor(chain.exportValue),background:valBg(chain.exportValue),padding:'0 5px'}}>{chain.exportValue} value</span>
      </div>
      <DrawsOn deps={chain.dependsOn} mobile={mobile} />
    </div>
  );
}

/** DS-ECO-11's one position on this page, spelled once (the old tab's GROUND_MOUNT). */
const GROUND_MOUNT = 'resources.groundAndWorkings';

/** The heads' names, keyed by address (the section list prints them; the head prints them in the device's case). */
export const RESOURCES_HEADS = Object.freeze({
  'resources-exploitation': 'Resource Exploitation',
  'resources-nearby': 'Nearby Resources',
  'resources-gaps': 'Gaps and Opportunities',
  'resources-exports': 'Export Potential',
  'resources-effects': 'Terrain Effects',
});

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (unit L; E-28 point 6 as E-69 point 4 corrects it), as
 * the houses' twins mirror it: the live component hands its links no style, so the twin segments the words as it does (the
 * same `linkMentions`) and draws each link in the look's form (`lookLink.js :: LOOK_LINK_STYLE`). It changes how a link is
 * drawn, never whether a name is a link.
 */
function LedgerMentions({ text: said }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId: null, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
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
  const said = (/** @type {string} */ d) => d.replace(/(\w)\/(\w)/g, '$1 and $2');
  const list = Array.isArray(deps) ? orderByName(deps.filter((d) => typeof d === 'string' && d), said) : [];
  return list.length ? [{ label: 'Draws on', value: upperFirst(list.map(said).join(', ')) }] : [];
}

/** The flow of goods: the resource, then what comes of it, one arrow a step and commas within a step (row 623: the goods
 * of a step all come from the step before, never one from another). */
function FlowLine({ steps }) {
  const shown = steps.filter((step) => step.length > 0);
  if (shown.length < 2) return null; // the resource alone is the entry's own name: it prints once
  return <p className="lk-ledger-line">{shown.map((step, j) => <React.Fragment key={j}>{j > 0 && <span> → </span>}<span>{townPrinted(step.map(printedName).join(', '))}</span></React.Fragment>)}</p>;
}

/** ResourcesTab :: ResourceChainCard, in the kit: the grade as the clerk's word, the value as the entry's kind. */
export function LedgerCard({ chain, stage, settlement = null, moved = false }) {
  const name = plainGoodName(resourceDisplayName(chain.rawResource));
  const value = stage === 'failed' ? null : upperFirst(`${chain.exportValue} value`);
  if (stage === 'unexploited') {
    const needs = housesStillNeeded(settlement, chain?.processingInstitutions);
    const steps = [[name], (moved ? [] : (chain.intermediateGoods || [])).map((g) => plainGoodName(g)), (chain.finalProducts || []).slice(0, moved ? 0 : 2).map((g) => goodNamePrinted(g))];
    return (
      <Entry name={name} word="Unexploited" kind={value} todayStripe={cardStripeOf(stage)}
        lines={[...(needs.length > 0 ? [{ label: 'Needs', value: orderByName(needs.map((n) => printedName(institutionDisplayNameShownIn(n, /** @type {never} */ (settlement)) || n)), (n) => n).join(', ') }] : []), ...(moved ? [] : drawsOnOf(chain.dependsOn))]}>
        <FlowLine steps={steps} />
      </Entry>
    );
  }
  if (stage === 'failed') return <Entry name={name} word="Failed this year" todayStripe={cardStripeOf(stage)} />;
  if (stage === 'partial') {
    const steps = [[name], (moved ? [] : (chain.intermediateGoods || [])).map((g) => plainGoodName(g))];
    return (
      <Entry name={name} word="Partially exploited" kind={value} todayStripe={cardStripeOf(stage)} lines={drawsOnOf(chain.dependsOn)}>
        <FlowLine steps={steps} />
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
 * WHAT THE PAGE HANDS ITS WORKED CHAINS' ENTRIES, for one record, stage by stage as the page draws them (unexploited,
 * partial, full, failed): each card's props as the page hands them, its key, and the stage it is filed under. The one function the page and the
 * dossier search's results both call, so that a chain found by the search is drawn exactly as this page draws it (the
 * owner's word of about 02:08 UTC on 2026-12-20).
 * @param {any} r
 */
export function ledgerEntriesOf(r) {
  const groups = exploitationOf(r);
  return {
    unexploited: groups.unexploited.map((x, i) => ({ key: `u${i}`, filed: x.filed, props: { chain: x.card, stage: 'unexploited', settlement: r, moved: x.moved } })),
    partial: groups.partial.map((x, i) => ({ key: `p${i}`, filed: x.filed, props: { chain: x.card, stage: 'partial', moved: x.moved } })),
    full: groups.full.map((x, i) => ({ key: `f${i}`, filed: x.filed, props: { chain: x.card, stage: 'full', settlement: r } })),
    failed: groups.failed.map((x, i) => ({ key: `x${i}`, filed: x.filed, props: { chain: x.card, stage: 'failed' } })),
  };
}

/**
 * The page. The old tab's props, and the old tab's reads in its order.
 * @param {{ settlement: any, narrativeNote?: string|null, publicDossier?: boolean, playerView?: boolean }} props
 */
export function ResourcesTab({ settlement: r, narrativeNote, publicDossier = false, playerView = false }) {
  const res = r?.resourceAnalysis; const has = useReaderHas(); // what only the GM sees
  if (!res) return <Surface as="article" className="lk-page lk-ledger-page"><p className="lk-ledger-line lk-i">No resources recorded.</p></Surface>;
  const deskProse = economyDeskRead(r, { publicDossier, playerView, publicSite: 'economy:resources', tier: r?.tier });
  const gapLines = resourceGapLines(r);
  const groups = ledgerEntriesOf(r);
  const strengths = strengthsOf(r);
  const g = groundsOf(r);
  const exportsShown = exportsOf(res, r);
  const around = has('resources.value') ? g.available : orderByName([...g.abundant, ...g.available], (rk) => g.fmtKey(rk)); // a reader's grounds in one list, unrated
  const any = groups.unexploited.length > 0 || groups.partial.length > 0 || groups.full.length > 0 || groups.failed.length > 0;

  return (
    <Surface as="article" className="lk-page lk-ledger-page">
      <NarrativeNote note={narrativeNote} />

      <section className="lk-ledger-head">
        <FieldList rows={[{ label: 'Terrain', value: terrainPrinted(res.terrain) || 'Unknown' }]} />
        {strengths.length > 0 && <Roll beside label="What the land offers" items={strengths} />}
      </section>

      {any && has('resources.workings') && (
        <SectionFold head={RESOURCES_HEADS['resources-exploitation']} id="resources-exploitation">
          {groups.unexploited.map((e) => <LedgerCard key={e.key} {...e.props} />)}
          {groups.partial.map((e) => <LedgerCard key={e.key} {...e.props} />)}
          {groups.full.map((e) => <LedgerCard key={e.key} {...e.props} />)}
          {groups.failed.map((e) => <LedgerCard key={e.key} {...e.props} />)}
        </SectionFold>
      )}

      {has('resources.workings') && <LedgerLines mount={GROUND_MOUNT} settlementName={r?.name} tier={r?.tier} rungs={[deskProse.strategicValue, deskProse.exploitation, deskProse.resourceCondition]} />}

      {(has('resources.spent') ? g.shown : around.length > 0 || commoditiesListed(r).length > 0) && (
        <SectionFold head={RESOURCES_HEADS['resources-nearby']} id="resources-nearby">
          {/* the states from the richest down, which is A to Z by their labels too (LISTS 2, Part 10) */}
          {has('resources.value') && g.abundant.length > 0 && <Roll beside label="Abundant" items={g.abundant.map((rk) => groundItem(g, rk))} />}
          {around.length > 0 && <Roll beside label="Available" items={around.map((rk) => groundItem(g, rk))} />}
          {has('resources.spent') && g.depleted.length > 0 && <Roll beside label="Depleted" items={g.depleted.map((rk) => groundItem(g, rk))} />}
          {commoditiesListed(r).length > 0 && (
            <Roll beside label="Raw commodities" items={orderByName(commoditiesListed(r), (item) => upperFirst(item.label)).map((item) => upperFirst(item.failed && has('resources.spent') ? `${item.label} (${FAILED_MARK})` : item.label))} />
          )}
        </SectionFold>
      )}

      {gapLines.length > 0 && has('resources.gaps') && (
        <SectionFold head={RESOURCES_HEADS['resources-gaps']} id="resources-gaps">
          {gapLines.map((gap, i) => <Entry key={i} name={null} todayStripe={gapStripeOf(gap.severity)}>{gap.impact}</Entry>)}
        </SectionFold>
      )}

      {exportsShown.length > 0 && has('resources.value') && (
        <SectionFold head={RESOURCES_HEADS['resources-exports']} open={false} id="resources-exports">
          {/* X-50, a sentence once on a tab (row 633 made this line a sentence): it stands under the first entry it is true of. */}
          {exportsShown.map((e, i) => (
            <Entry key={i} name={upperFirst(printedName(e.product || e.good || e.name))} todayStripe={valueStripeOf(e.value || 'medium')}>{exportsShown.findIndex((x) => x.reason === e.reason) === i ? printedName(e.reason) || null : null}</Entry>
          ))}
        </SectionFold>
      )}

      {res.featureEffects?.length > 0 && has('resources.value') && (
        <SectionFold head={RESOURCES_HEADS['resources-effects']} open={false} id="resources-effects">
          {orderByName(res.featureEffects, (e) => String(e.feature ?? '')).map((e, i) => <p key={i} className="lk-ledger-line"><strong>{e.feature}:</strong> {e.effect || e.description}</p>)}
        </SectionFold>
      )}
    </Surface>
  );
}

export default React.memo(ResourcesTab);
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { useReaderHas } from '../readerRules.js'; // what only the GM sees; at the end of the file, so no cited line moves
