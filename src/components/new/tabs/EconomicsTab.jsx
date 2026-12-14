import { SECTION_HELP } from '../../../copy/sectionHelp.js'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { tokenCase } from '../labelLadder.js';
import React, { useState, useMemo } from 'react';
import { FS, swatch, MUTED, GOLD_TINT, GOLD_DEEP } from '../../theme.js';
import { sans, Section, Empty } from '../Primitives';
import { formatCount } from '../../../domain/formatNumber.js';
import {PROSPERITY_COLORS} from '../tabConstants';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../../design/proseScale.js';
import { useStore } from '../../../store/index.js';

import {NarrativeNote} from '../NarrativeNote';
import { chainFlowFacts } from '../SupplyChainsPanel'; import { supplyLineWord } from '../../../domain/display/supplyLineWord.js'; // W2 (LOOK LEDGER 7): a line's state in the owner's word, by cause
import { displayLabel, humanizeToken } from '../../../domain/display/humanizeEngineTokens.js';
import { deriveFoodBalance, deriveGranaryOutlook, deriveTreasuryGlance, foodBarSegments } from '../../../domain/display/dossierViewModel.js';
import { economicsDeskArgs, flowDriftOf } from '../deskHostArgs.js';
import { deriveMarketPrices } from '../../../domain/display/marketPrices.js';
import EconomyFreshnessNote from '../EconomyFreshnessNote.jsx'; // R-4: the ONE stale-window note leaf; taxonomy in economyFreshness.js
import { customSupplyChainPresentation } from '../../../domain/content/customSupplyChainPresentation.js';
import { tradeLabelOwnership } from '../../../domain/content/customTradeLabelOwnership.js';
import MarketPricesSection from './MarketPricesSection.jsx';
import EconomicsGlance, { DeskLines, EconomicsCampaignTiles } from './EconomicsGlance.jsx'; // the tab's glance surface + its mount positions
import { economyDeskRead } from '../economyDeskRead.js'; // the desk's ONE caller + the §885.3 gate (walker ARM 2)
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { generalDeskLines } from '../generalDeskRead.js'; // DS-GEN-18 · the general desk's ONE caller
import Button from '../../primitives/Button.jsx';
// NAMES BUILD 2, unit 2 (CN-4): the two "Via" lines name each house through the door, handed the tab's settlement.
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { tradeListsAsPrinted, tradeMarksOnPage, revenuesOffTheLists, plainGoodName, foodCarriersShown, importsEmptyLineShown } from '../../../domain/display/tradeListDisplay.js'; // CENSUS-3b unit 3 — the trade lists' one display reader (kind A, filterDeclared)
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js'; // §934.22 item 2 — the native-resource label seam (the Imports pills)
import { edged } from '../../../design/edgedBox.js';
import { foodStoresWords } from '../../../domain/summary/tonightSheet.js'; // the stores sentence's ONE writer (TRIM-2 request 3)
import { foodwaysLineOf } from '../../../domain/foodways.js'; // the foodways line's ONE reader (FOOD-4)

// M6d FLOW-DERIVED ECONOMICS — the live trade-flow band → colour. Qualitative only
// (the M6a commodityBand vocabulary); never a numeric price.
const FLOW_BAND_COLOR = { shortage: '#8b1a1a', adequate: '#a0762a', surplus: '#1a5a28' };

/**
 * The LIVE TRADE FLOW section (M6d) — an ADDITIVE band rendered BESIDE the generation
 * baseline, never replacing it. Measured physical throughput (the arrivals tally)
 * surfaced as a qualitative dependency drift. Renders ONLY when `drift` is present
 * (marker + commodity-flow on + measured flow); absent ⇒ nothing ⇒ byte-identical tab.
 */
/**
 * W1 ECO (2026-11-07): each of these two positions draws its block's tier/rung line AND the
 * construction lenses beneath it, so the mount id is spelled ONCE here and both draws at the
 * position read it (the registry walker's one-site rule: one position, one site).
 */
const FOOD_SECURITY_MOUNT = 'economics.foodSecurity';
const SHADOW_ECONOMY_MOUNT = 'economics.shadowEconomy';

function LiveTradeFlowSection({ drift, rung = null }) {
  // THE PHONE PROSE FLOOR — the band's own sentence and the note under it.
  const mobile = useIsMobile();
  const color = FLOW_BAND_COLOR[drift.band] || FLOW_BAND_COLOR.adequate;
  return (
    <Section title="Live Trade Flow" collapsible defaultOpen accent={color}>
      <div style={{background:`${color}0c`,border:`1px solid ${color}30`,borderLeft:`4px solid ${color}`,padding:'10px 14px'}}>
        <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:6}}>
          <span style={{fontSize:FS.md,fontWeight:800,color,textTransform:'none'}}>{drift.label}</span>
          <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:MUTED,marginLeft:'auto'}}>measured now</span>
        </div>
        {/* DS-ECO-3 at economics.tradeFlow. Three of this block's variants are copies of
            BAND_COPY's own headlines and have already drifted from them (period vs em dash),
            so the corpus line REPLACES the headline rather than standing beside its twin.
            Undrawn (public dossier, or the corpus silent) ⇒ the headline stands. */}
        <p style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,lineHeight:1.55,margin:'0 0 8px'}}>{drawnAtMount('economics.tradeFlow',rung)?.sentence||drift.headline}</p>
        <div style={{display:'flex',gap:14,flexWrap:'wrap',fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag3}}>
          <span><span style={{color:MUTED,marginRight:4}}>Inbound:</span><strong style={{textTransform:'capitalize',color:swatch.inkMag}}>{drift.inbound}</strong></span>
          <span><span style={{color:MUTED,marginRight:4}}>Outbound:</span><strong style={{textTransform:'capitalize',color:swatch.inkMag}}>{drift.outbound}</strong></span>
        </div>
        <p style={{fontSize:proseFontSize(FS.xxs, mobile),color:MUTED,fontStyle:'italic',margin:'8px 0 0',lineHeight:1.4}}>
          Live movement on the trade roads: a drift on top of the settlement's founding trade profile, not a replacement for it.
        </p>
      </div>
    </Section>
  );
}

// ── Status palette for chain cards ────────────────────────────────────────
// Module-scope so the object identity is stable across renders (avoids
// re-allocating per render of EconomicFlowsSection).
// Exported for the cross-surface magic-colour contract test.
export const FLOW_STATUS = {
  impaired:            {label:'Supply disrupted',           color:'#8b1a1a', bg:'#fdf4f4', border:'#e8c0c0'},
  vulnerable:          {color:'#8a4010', bg:'#fdf8f0', border:'#e0c090'}, // W2 (the owner's word, 2026-12-12): its chip's word is the line's cause (supplyLineWord.js)
  running:             {label:'✓ Running',           color:'#1a5a28', bg:'#f0faf4', border:'#a8d8b0'},
  entrepot:            {label:'Entrepôt',           color:'#a0762a', bg:'#faf6ec', border:'#d8c090'},
  magically_sustained: {label:'✦ Magically Sustained', color: swatch.info, bg: swatch.infoBg, border:'#a0b0d8'}, // info-blue, matches the magic tag + SupplyChainsPanel chip (ported master fix)
  operational:         {label:'○ Operational',        color:'#6b5340', bg:'#faf8f4', border:'#e0d0b0'},
};

// §14 Phase 3b — trade-direction arrow colours (module-scope const = lint-safe).
const TRADE_IN_COLOR = swatch['#7A5010'];   // ← imported from a neighbour
const TRADE_OUT_COLOR = swatch['#1A5A28'];  // → exported to a neighbour

/**
 * EconomicFlowsSection — extracted from a 150-line IIFE that lived inline
 * in EconomicsTab.jsx. The IIFE pattern violated rules-of-hooks because
 * the React.useState call lived inside a callback expression, requiring
 * two eslint-disable directives to stay green. Now a proper component
 * with normal hook scoping.
 *
 * Props are the slices of eco that the section actually consumes — keeps
 * the prop surface narrow and the component cheap to memoize.
 */
function EconomicFlowsSection({ chains: chainsAsRead, institutionalServices = [], incomeSources = [], instNames = [], town = null, offerAudience = 'player' }) {
  const [flowFilter, setFlowFilter] = useState('all');
  // THE TWO PHONE FLOORS — a chain's impairment line, its entrepot note and its magic
  // substitution note take the PROSE floor. Its `Via` institution LIST and its income
  // attribution take the CHROME floor, declared with `data-sf-chrome` because a list of
  // house names and a percentage carry no case, weight or box to infer a class from.
  // The chain name, the need tag and the status pill keep their own steps.
  const mobile = useIsMobile();
  // Guard: a single malformed income entry (no string `source`) must not throw
  // and white-screen the whole tab — in the live generate flow this section is
  // rendered without an error boundary around it. Filter to entries we can
  // safely .toLowerCase() before the .some/.find matching below.
  const safeIncome = incomeSources.filter(inc => typeof inc?.source === 'string'); const chains = chainsAsRead.map(c => chainCardUnderSiege(town, c, chainAsShown(c, town))); /* BAR3-LABELS-2 L3: under a siege the card's word reads the houses' marks (economicsCrisisMarks.js) */ /* W2-C-LEAVES item 4(c): the state a crisis left (chainStateShown.js) */ const crisisMarks = flowCrisisMarks(town, chainsAsRead, chains); // TAIL-DISPLAY-ECON-4 (X25.1): a card's mark and its income line read the crisis leaf (crisisStoppedRow.js), the journal's one voice
  const impairedCount   = chains.filter(c => c.status === 'impaired').length;
  const vulnerableCount = chains.filter(c => c.status === 'vulnerable').length;
  const entrepotCount   = chains.filter(c => c.entrepot).length;
  const runningCount    = chains.filter(c => c.status === 'running').length; const impairedHouses = impairedHousesOf(town); const flowCount = flowHeaderCount(chains, institutionalServices, impairedHouses, town); // X2: the header counts what the cards show

  const filtered = flowFilter === 'all'        ? chains
    : flowFilter === 'impaired'   ? chains.filter(c => c.status === 'impaired' || c.status === 'vulnerable')
    : flowFilter === 'productive' ? chains.filter(c => c.activatedByResource || c.status === 'running')
    : flowFilter === 'magic'      ? chains.filter(c => c.status === 'magically_sustained' || c.magicNote)
    :                                chains.filter(c => c.entrepot);

  return (
    <Section title={`Economic Flows${flowCount.words}`}
      collapsible defaultOpen={impairedCount > 0} accent={impairedCount > 0 ? '#8b1a1a' : undefined} help={SECTION_HELP.supplyChains}>
      {/* Filter tabs */}
      <div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:10}}>
        {[
          {key:'all',label:`All (${chains.length + institutionalServices.length})`},
          impairedCount + vulnerableCount > 0 && {key:'impaired',  label:`Issues (${impairedCount + vulnerableCount})`,  color:'#8b1a1a'},
          runningCount > 0                    && {key:'productive',label:`✓ Productive (${runningCount})`,            color:'#1a5a28'},
          entrepotCount > 0                   && {key:'entrepot',  label:`Entrepôt (${entrepotCount})`,              color:'#a0762a'},
          institutionalServices.length > 0    && {key:'services',  label:`Services (${institutionalServices.length})`, color:'#5a3a1a'},
        ].filter(Boolean).map(f => (
          <Button key={f.key} variant="secondary" size="sm" aria-pressed={flowFilter===f.key}
            onClick={() => setFlowFilter(f.key)} style={{
            padding:'4px 10px',minHeight:undefined,fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:flowFilter===f.key?700:500,
            background:flowFilter===f.key?(f.color?`${f.color}18`:'#1c140918'):'#fff',
            color:flowFilter===f.key?(f.color||'#1c1409'):'#6b5340',
            border:`1px solid ${flowFilter===f.key?(f.color||'#1c1409'):'#c8b89a'}`,
          }}>{f.label}</Button>
        ))}
      </div>

      {/* Chain cards */}
      <div style={{display:'flex',flexDirection:'column',gap:6}}>
        {filtered.map((chain, i) => {
          const st = FLOW_STATUS[chain.status] || FLOW_STATUS.operational; const stWord = supplyLineWord(chain, town, { [chain.status]: st.label }).word; // W2: the one function; every other state keeps its chip's word
          // A chain may lack a label; default to '' so .split(' ')[0] is always
          // a defined string before .toLowerCase() (matches a malformed entry).
          // BAR7-ECON item 1 (8f.chain, 2026-11-17): the share this card says it feeds
          // ("Contributes to <share>") is read by the one rule the share's own mark
          // reads (economicsCrisisMarks.js :: incomeShareOfChain): the first share whose
          // title holds the first word of the chain's label, or the entrepôt's share. A
          // share fed by a chain the siege impairs takes the siege's mark, and this line
          // then goes (`crisisMarks.incomeStopped`), as for a chain of the share's name.
          const incomeEntry = incomeShareOfChain(chain, safeIncome);
          // T2-6: the facts the retired Supply Chains diagram alone carried (resource node,
          // missing houses, upstream imports, the upstream note) — one derivation, shared
          // with the Compendium's ChainRow.
          const shown = chainPrintName(chain, town), facts = chainFlowFacts(chain, instNames, shown, town), /* LEFT-CHAIN L18 (BR10 (3)): the card's houses read the town */ outs = chainOutputsOnCard(chain, town, { audience: offerAudience }); /* BAR7-ECON item 4 (CY1): a refused yield names no service on offer */ // COHERENCE-AGREE-6 (F1): what a chain prints reads the town's access (its source through chainSourceOf with it: R2-CODE-B-7); the income keyword above stays on the record's label (logic)
          // X-50 (BOILERPLATE ONCE): generation gives every chain of a settlement the same impact
          // sentence, so it prints on the first card that carries it; each card keeps its need.
          const needFirst = !filtered.slice(0, i).some(prev => chainNeedLine(prev, town)); // the shared clause on the first card only
          const needLine = chainNeedLine(chain, town, needFirst); // W2-C-LEAVES-6 item 6: ONE sentence of consequence (chainNeedShown.js)

          return (
            <div key={i} style={{
              background:st.bg, border:`1px solid ${st.border}`,
              borderLeft:`3px solid ${st.color}`,
              padding:'8px 12px',
            }}>
              {/* Header row */}
              <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:4,flexWrap:'wrap'}}>
                {chain.resourceIcon && <span style={{fontSize:FS.md}}>{chain.resourceIcon}</span>}
                <span style={{fontSize:FS.sm,fontWeight:700,color:swatch.inkMag}}>{shown.label}</span>
                {/* WRITER REACH: the chain's need icon, read from the chain record exactly as the
                    retired Supply Chains diagram's need header read it (T2-6 fold). */}
                {chain.needIcon && <span data-testid="flow-need-icon" style={{fontSize: FS['14']}}>{chain.needIcon}</span>}
                <span style={{fontSize:chromeFontSize(FS.micro, mobile),color:chain.needColor,background:`${chain.needColor}15`,padding:'0 5px',fontWeight:700}}>{tokenCase(chain.needLabel)}</span>
                {chain.status!==''&&<span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:st.color,background:`${st.color}15`,padding:'0 5px',marginLeft:'auto'}}>{stWord}</span>}
              </div>

              {/* Resource + upstream imports + institutions + outputs */}
              <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:needLine||chain.entrepotNote||facts.upstreamNote?6:0}}>
                {(facts.resource||facts.importedUpstream.length>0)&&<div style={{flex:'1 1 140px'}}>
                  <div style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:MUTED,marginBottom:2}}>From</div>
                  <div data-sf-chrome="" style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,lineHeight:1.3}}>
                    {[facts.resource&&`${facts.resource}${facts.resourceDepleted?' (depleted)':''}`, ...facts.importedUpstream.map(imp=>`Import: ${imp}`)].filter(Boolean).join(' · ')}
                  </div>
                </div>}
                {facts.institutions.length > 0 && <div style={{flex:'1 1 140px'}}>{/* STAPLE BUILD 9 (N-43): a card that names no house prints no "Via" line */}
                  <div style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:MUTED,marginBottom:2}}>Via</div>
                  <div data-sf-chrome="" style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,lineHeight:1.3}}>{facts.institutions.map(inst=>`${institutionDisplayNameShownIn(inst.name, /** @type {never} */ (town))}${inst.present?'':' (missing)'}`).join(' · ')}</div>
                </div>}
                {outs.length > 0 && <div style={{flex:'1 1 140px'}}>
                  <div style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:MUTED,marginBottom:2}}>{chainYieldRefused(chain) ? NORMALLY_YIELDS : 'Outputs'}</div>
                  <div style={{display:'flex',flexWrap:'wrap',gap:2}}>
                    {outs.slice(0, 3).map((o, j) => ( /* W2-C-LEAVES-6 item 7 (#555): each output borne out by its house (tradeListDisplay.js :: chainOutputsShown) */
                      <span key={j} style={{fontSize:chromeFontSize(FS.xxs, mobile),color:swatch.inkMag2,background:`${st.color}10`,padding:'1px 5px'}}>{o}</span>
                    ))}
                  </div>
                </div>}
              </div>

              {/* Upstream note (the generator's own sentence, chain ids resolved to words) */}
              {facts.upstreamNote && (
                <p style={{fontSize:proseFontSize(FS.xxs, mobile),color:swatch.inkMag3,fontStyle:'italic',margin:'4px 0 0',lineHeight:1.3}}>{facts.upstreamNote}</p>
              )}

              {crisisMarks.chain.get(chain) && <div data-testid="flow-crisis-mark" style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag2,fontStyle:'italic',marginTop:4,lineHeight:1.4}}>{crisisMarks.chain.get(chain)}</div>}{/* Impairment detail */}
              {needLine && (
                <div style={{fontSize:proseFontSize(FS.xs, mobile),color:st.color,background:`${st.color}08`,padding:'4px 8px',marginTop:4,lineHeight:1.4}}>
                  {needLine}
                  {/* W2-C-LEAVES-6 item 6 (#920 #1044 #1047 #1049; #1152): the need's label and its service keys gave way to ONE sentence */}
                </div>
              )}

              {/* Entrepôt note */}
              {chain.entrepot && chain.entrepotNote && !chain.dependency && (
                <p style={{fontSize:proseFontSize(FS.xxs, mobile),color:swatch['#A0762A'],fontStyle:'italic',margin:'4px 0 0',lineHeight:1.3}}>{chain.entrepotNote}</p>
              )}

              {/* Magic substitution note */}
              {chain.magicNote && (
                <div style={{fontSize:proseFontSize(FS.xxs, mobile),color:swatch.magic,background:swatch['#F8F0FF'],
                  padding:'4px 8px',marginTop:4,borderLeft:'3px solid #c0a0e0',lineHeight:1.4}}>
                  <em>{chain.magicNote}</em>
                  {/* W2-C-LEAVES-5 item 5 (#1153): the "N% recovery" chip is gone everywhere: it printed the model's fraction
                      (chain.magicRecovery), machinery; the note says in words what magic does here. Three lines, as the
                      chip had (the prose-numerics register keys this file by line). */}
                </div>
              )}

              {/* Income contribution */}
              {incomeEntry && !crisisMarks.incomeStopped(incomeEntry) && (
                <div style={{fontSize:proseFontSize(FS.xxs, mobile),color:swatch.inkMag3,marginTop:4}}>
                  Contributes to <strong>{incomeDisplayName(incomeEntry)}</strong> - {incomeEntry.percentage}{offerAudience === 'player' ? PRINTED_FIGURE_WORDS.chainIncomeTail : '% of income'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Institutional Services — tertiary economy */}
      {institutionalServices.length > 0 && (flowFilter === 'all' || flowFilter === 'services') && <>
        <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginTop:10,marginBottom:6}}>Service economy</div>
        <div style={{display:'flex',flexDirection:'column',gap:5}}>
          {institutionalServices.map((svc, i) => (
            <div key={i} style={{
              background:swatch['#FAF8F4'],border:`1px solid ${svc.color}30`,
              borderLeft:`3px solid ${svc.color}`,
              padding:'7px 12px',
              display:'flex',alignItems:'flex-start',gap:8,
            }}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:2,flexWrap:'wrap'}}>
                  <span style={{fontSize:FS.sm,fontWeight:700,color:swatch.inkMag}}>{svc.label}</span>
                  <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:svc.color,background:`${svc.color}15`,padding:'0 5px'}}>Service</span>
                  {((card) => <>{/* BAR6-ECON (8d.export, 8e.svcOutput): the card reads the siege's stop of its export and its output's marked service (economicsCrisisMarks.js :: serviceCardShown) */}{svc.exportable && <span style={{fontSize:chromeFontSize(FS.micro, mobile),color:card.exportStopped?FLOW_STATUS.impaired.color:swatch.success,background:card.exportStopped?`${FLOW_STATUS.impaired.color}15`:swatch['#E8F5EC'],padding:'0 5px'}}>{card.exportStopped?EXPORT_STOPPED_TAG:'Export'}</span>}
                  {((svcImpaired) => <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:svcImpaired?FLOW_STATUS.impaired.color:swatch.inkMag3,background:svcImpaired?`${FLOW_STATUS.impaired.color}15`:swatch['#EDE3CC'],padding:'0 5px',marginLeft:'auto'}}>{svcImpaired?FLOW_STATUS.impaired.label:'○ Operational'}</span>)(card.state === 'impaired')}</>)(serviceCardShown(town, svc, serviceStateShown(svc.institutions, impairedHouses)))}
                </div>
                <div style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag2}}>
                  <span style={{color:MUTED,marginRight:4}}>Via:</span>{svc.institutions.map((h) => institutionHouseLabelShownIn(h, /** @type {never} */ (town))).join(' · ')}
                </div>
                <div style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag3,marginTop:1}}>{svc.output}</div>
              </div>
            </div>
          ))}
        </div>
      </>}
    </Section>
  );
}

export function EconomicsTab({economicState, settlement, narrativeNote, saveId = null, publicDossier = false, playerView = false}) {
  const s = settlement; const offerAudience = publicDossier || playerView ? 'player' : 'owner'; // PDF-CURE MS-1: the magic rule reads the surface's audience, as ServicesTab does
  // ⭐ THE FOUR TRADE CHIPS TAKE THE CHROME FLOOR, NOT THE PROSE ONE, AND THE REASON IS THE
  // PAIR RATHER THAN THE CHIP. A goods name can run long — this generator ships "Scholarly
  // services (research access, rare texts)", 47 characters — so the whole-dossier floor test
  // measured a chip as a passage and the sweep raised it to 14px. That put the 600-weight
  // ordinary chip at the size of the sentences around it, and LOUDER than its 700-weight gold
  // custom sibling in the same row, which the test could not see because weight >= 700 read as
  // chrome and dropped out of the scan. A chip is a pill: bounded, tinted, glanced along a row.
  // It reads at 12px on the phone — up from 11, so the long name is still easier than it
  // shipped — and both branches take the same call so the pair can never disagree again.
  // The income note's own floor, and why the row stacks to carry it, are at that row.
  const mobile = useIsMobile();
  // M6d FLOW-DERIVED ECONOMICS — thread worldState the RumorsTab way: read the owning
  // campaign's worldState from the store and project the arrivals tally through the
  // marker-gated selector. Absent flow (marker off / opt-in off / isolated / decayed) ⇒
  // null ⇒ NO live-flow section ⇒ the generation baseline below renders byte-identically.
  const campaigns = useStore(st => (publicDossier || playerView ? null : st.campaigns)); // N-16: a reader's page reads no campaign of the store's
  const eco = economicState || s?.economicState;
  const storesLine = eco?.foodSecurity?.foodRecord ? foodStoresWords(eco.foodSecurity.foodRecord, s ? factsOf(s).crisis : null) : ''; // TAIL-DISPLAY-ECON-3 (X21, K7 · 18671's kin): the crisis handed in, the Tonight sheet's own call: one home
  // FOOD-4: the foodways line is the food record's, read through the one reader; never composed here.
  const foodwaysLine = foodwaysLineOf(s ? { ...s, economicState: eco } : { economicState: eco });
  // The derivation is deskHostArgs.js's, shared with the public prose composer (SW-B7b).
  const flowDrift = useMemo(() => flowDriftOf({ settlement: s, economicState: eco, campaigns, saveId }), [saveId, s, campaigns, eco]);
  // MARKET PRICES (round-21 Wave 7; §776 price-heuristics law) — the crier's
  // MOVEMENTS against the settlement's own usual prices (never absolute coin), a
  // pure display read over the SAME generation baseline + spatial ledgers,
  // shaded by the M6d flow drift. Renders even aspatially (no campaign /
  // worldState ⇒ adequate bands — the dormancy shape); never mutates a thing.
  const marketPrices = useMemo(() => {
    const sid = saveId != null ? String(saveId) : (s?.id != null ? String(s.id) : null);
    if (!sid) return null;
    const campaign = Array.isArray(campaigns)
      ? campaigns.find(c => (c?.settlementIds || []).map(String).includes(sid))
      : null;
    // PDF-CURE MS-1 ROUTES (ruling (A)) and ROUTES 3: the prices quote the exports and the imports the page prints (the
    // trade list's one composition)
    const lists = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience });
    return deriveMarketPrices({ economicState: eco, worldState: campaign?.worldState || null, settlementId: sid, flowDrift, exportsShown: lists.exports, importsShown: lists.imports });
  }, [saveId, s, campaigns, eco, flowDrift, offerAudience]);
  const via = s?.economicViability;
  // DS-GEN-18 (`economics.craftReason`) — the general desk's ONE caller with that reader's own
  // gate, memoised (ARCH §4.1, X-F9) ABOVE the early return (rules-of-hooks). FOUR LINES, as
  // many as the block it replaced: this file's thirteen prose-numerics rows are keyed on LINE.
  const craftReasonLine = useMemo(() => generalDeskLines(s, { publicDossier, playerView, publicSite: 'general:economics', tier: s?.tier }).economics.craftReasonLine, [s, publicDossier, playerView]);
  if (!eco) return <Empty message="No economic data available."/>;

  const prosColor = PROSPERITY_COLORS[eco.prosperity] || '#a0762a';
  const fbRow = foodRowShown(s, !!carriersOf(s, eco)); const fb = foodBalanceShown(fbRow, via); // W2-C-LEAVES-5 item 4: the food record, one home; VIABILITY-TRUE-2 (G68 V2): its fallback in the leaf
  // Deficit % MUST come from the canonical display model, the same value the PDF
  // prints. Since ODQ §934.15 that model states the RECORD'S own residual share
  // rather than re-deriving one from the published pounds, so this tab, the PDF
  // chapter, Daily Life and the AI brief carry one number. (A+ pdf.3, one source.)
  const fbal = fbRow ? { deficitPct: fbRow.deficitPct } : deriveFoodBalance(s);
  // ODQ §934.20 — THE PICTURE AND THE FIGURE ARE FED FROM ONE FIELD. The balance
  // bar drew production and imports and stopped, so the magical food offset the
  // writer credits (foodBalance.magicFoodOffset — druidic/divine/arcane, applied
  // to what trade leaves uncovered) fell into the undrawn tail: a town at 773 of
  // 1,014 lb/day with 169 imported drew a 7% tail beside a sentence stating a 4%
  // residual, and both were honest about their own arithmetic. The runs now come
  // from the record's own fields and the tail IS `fbal.deficitPct`, the residual
  // every surface states (foodBalanceBar.js carries the arithmetic and the why).
  const foodBar = foodBarSegments(fb, fbal.deficitPct);
  // Terrain-critical imports (things this terrain physically cannot produce)
  const terrainCriticals = (() => {
    const res = s?.resourceAnalysis;
    if (!res || Array.isArray(res.imports)) return [];
    return res.imports?.critical || [];
  })();
  // CENSUS-3b unit 3: the lists AS PRINTED — the category errors out, the export wins over the
  // import, every item filtered by its declaration (the luxury class: `tier: ≥ village`). The
  // record's lists are untouched; the legend reads the marks actually on the page.
  const trade = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience }); const shownExports = trade.exports; // W2-C-LEAVES-7 item 8: the trade lists' one composition, the PDF's and the journal's too (each export borne out, pillBorneOut)
  // W2-C-LEAVES item 4(b): the Imports are what trade brings (`importsAsPrinted`, the leaf the gap reader reads); a
  // need no import meets, under any name, prints apart as a need not met (`NeedsNotMet`, at the end of the file).
  const { arriving: shownImports, needed: unmetNeeds, local: shownLocal } = trade; // W2-C-LEAVES 4(c): what is made here (localProductionAsPrinted)
  const exportMarks = tradeMarksOnPage(shownExports);
  const shownCriticals = terrainCriticals.filter(tc => shownImports.some(imp => imp.toLowerCase().includes(tc.toLowerCase()) || tc.toLowerCase().includes(imp.toLowerCase())));

  const _hasCrit = eco.tradeDependencies?.some(d => d.severity === 'critical');
  const _sp = eco.safetyProfile || {};
  // PAGE-1 OUTPUT (F3b, 2026-11-20): the output figure prints on no surface; the glance reads domain/display/outputInWords.js.
  const tradeLabel = (eco.tradeAccess || 'road').replace(/_/g,' ');
  const customChainViews = (eco.customChains || []).map(chain => ({
    chain,
    presentation: customSupplyChainPresentation(chain),
  }));
  const activeCustomChains = customChainViews.filter(
    item => item.presentation.state === 'active',
  ).length;

  // Safety tile color

  // Food Security section accent
  const foodSurplus = fb?.surplus > 0;
  const foodDeficit = fb?.deficit > 0;
  const foodColor = foodDeficit ? '#8b1a1a' : foodSurplus ? '#1a5a28' : '#a0762a';

  // SEASONS-A: the seasonal granary read (available only on campaigns whose
  // pulse runs with seasons on — the stockpile record carries the season).
  const granary = deriveGranaryOutlook(s);
  // W-COIN-2 (A1.21): THE COIN CHIP. A band word and nothing else — §776 keeps absolute
  // coin in the LEDGER, where it is a record, and off every SURFACE. Absent on any world
  // whose ledger was never opened, which is every dark campaign, so the glance row is
  // byte-identical without the flag. `;`-joined at +0 effective lines: this file sits
  // EXACTLY on its frozen 600-line ceiling (measured — 605 with the colour written here),
  // which is why the band's accent is returned by the derivation instead.
  const granaryColor = granary.available ? (granary.band === 'nearly empty' ? '#8b1a1a' : granary.band === 'thin' ? '#a0762a' : '#1a5a28') : '#a0762a'; const treasury = deriveTreasuryGlance(s);
  // THE ECONOMY DESK, read ONCE per render through its ONE CALLER and routed by the mount
  // registry below. The seed, the audience and the §885.3 public gate all live in
  // economyDeskRead.js now — four tabs draw this desk and the walker's ARM 2 admits exactly
  // one file that calls it, so the call cannot live in a tab any more. Datum is untouched:
  // situationDesc, the tiles and their sub-lines never read the desk.
  const deskProse = economyDeskRead(s, { publicDossier, playerView, publicSite: 'economy:economics', tier: s?.tier, ...economicsDeskArgs(s, { economicState: eco, flowDrift }) });
  const drawnFoodLine = drawnAtMount(FOOD_SECURITY_MOUNT, deskProse.foodSecurityRung);
  // The food GLANCE position (DS-ECO-2), read at the Food Security section since the Food
  // tile was cut (T2-1); see EconomicsGlance.jsx for why the read stays.
  const drawnFoodGlance = drawnAtMount('economics.foodTile', deskProse.foodTile);

  return (
    <div style={{...sans}}>
      <NarrativeNote note={narrativeNote} />

      {/* ── PROSPERITY HEADER (the tab's glance surface; the campaign tiles close the page) ── */}
      <EconomicsGlance eco={{ ...eco, economicComplexity: complexityLabelShown(eco) }} settlement={s} prosColor={prosColor} tradeLabel={tradeLabel}
        headerRung={deskProse.prosperityHeader} economyRung={deskProse.prosperityRung} />

      {econOrdinaryTimesLine(s, eco)&&<p data-testid="economics-ordinary-times" style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch['#5A3A10'],fontStyle:'italic',margin:'0 0 10px',lineHeight:1.5}}>{econOrdinaryTimesLine(s, eco)}</p>}{/* ── INCOME SOURCES ──────────────────────────────────────────────── */}
      {eco.incomeSources?.length>0&&<Section title={offerAudience === 'player' ? PRINTED_FIGURE_WORDS.incomeTitle : 'Income Sources'} collapsible defaultOpen>
        <div style={{display:'flex',flexDirection:'column',gap:5}}>
          {eco.incomeSources.map((src,i)=>{
            const isCrim = src.isCriminal; const shownDesc = incomeDescShown(s, src, ordinaryIncomeLineOf); // TAIL-DISPLAY-ECON-4 (X25.1): the share's mark, the Services tab's form (economicsCrisisMarks.js)
            const _barColor = isCrim ? '#4a1a4a' : `linear-gradient(to right,${prosColor},#b8860b)`;
            // ⛔ AUTHORED TEXT IS NEVER CLAMPED ON THE DOSSIER (owner, ODQ §934.23). The
            // 2026-09-18 car cured the PHONE, where a prose floor inside a clamp showed the
            // reader LESS than the smaller type had, and left desktop on a 210px side column
            // carrying `whiteSpace:nowrap` and `textOverflow:ellipsis` on BOTH the source and
            // its description — so every desktop reader got "Payments in kind or coin from
            // tenant farmers;…" and never the clause that says what it means. A clamp on a
            // written sentence is not a layout choice; it is the product declining to print
            // what it wrote.
            //
            // THE GAZETTEER ENTRY, and it is ONE layout for both widths — the branch that
            // used to fork on `mobile` collapses, because the phone's answer was the right
            // answer everywhere. The share bar takes the full row with its percentage inside
            // it exactly as before; beneath it runs ONE line in the muted prose face, the
            // source in bold at its head and the description running on after it, wrapping
            // when it must and never cut. The Criminal tag stays at the head of the line.
            // Both phone floors are kept: the running line is proseFontSize (>= 14px on the
            // phone) and the tag and the in-bar percentage are chromeFontSize (>= 12px).
            return (
            <div key={i} style={{display:'flex',flexDirection:'column',gap:3}}>
              <div style={{background:swatch['#E8DCC8'],height:26,position:'relative',overflow:'hidden'}}>
                <div style={{position:'absolute',inset:'0',right:`${100-Math.min(src.percentage,100)}%`,background:isCrim?'#4a1a4a':`linear-gradient(to right,${prosColor},#b8860b)`,display:'flex',alignItems:'center',paddingLeft:6}}>
                  {src.percentage>=8&&<span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.white,whiteSpace:'nowrap'}}>{src.percentage}%</span>}
                </div>
                {src.percentage<8&&<span style={{position:'absolute',left:`${src.percentage+1}%`,top:'50%',transform:'translateY(-50%)',fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:isCrim?'#4a1a4a':'#6b5340'}}>{src.percentage}%</span>}
              </div>
              <div style={{fontSize:proseFontSize(FS.xs, mobile),color:MUTED,lineHeight:1.45}}>
                {isCrim&&<span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:swatch['#4A1A4A'],background:swatch['#F0E0F0'],padding:'0 4px',marginRight:4}}>Criminal</span>}
                <strong style={{fontWeight:700,color:isCrim?'#4a1a4a':'#1c1409'}}>{churchLineShown(incomeDisplayName(src), s)}</strong>{shownDesc?` ${shownDesc}`:''}
              </div>
            </div>
            );
          })}
          {/* CENSUS-3c (R-P 2): the revenues that left the trade lists, where the record holds the
              fact behind them; unmeasured, because the record holds no share for them. */}
          {revenuesOffTheLists(s).length>0&&<div style={{fontSize:proseFontSize(FS.xs, mobile),color:MUTED,lineHeight:1.45}}>
            Also earned, with no share recorded: {revenuesOffTheLists(s).map((r,i)=><span key={r.text}>{i>0?' ':''}<strong style={{fontWeight:700}}>{r.text}</strong>, {r.desc}</span>)}
          </div>}
        </div>
      </Section>}

      {/* ── THE COMMERCIAL PROFILE (DS-ECO-12: concentration, the criminal line), UNDER the
          income rows it reads (the block law, X-16). The trade-profile lens is not drawn here
          (T2-4, R2): the DS-ECO-10 export-posture sentence is the one trade-posture sentence. */}
      <DeskLines mount="economics.commercialProfile" settlementName={s?.name} tier={s?.tier} rungs={[deskProse.incomeMix, deskProse.criminalLine, deskProse.incomeWeight, deskProse.criticalImport]} />

      {/* ── TRADE PROFILE (exports + imports unified) ───────────────────── */}
      {(shownExports.length>0||shownImports.length>0||unmetNeeds.length>0||shownLocal.length>0)&&<Section title="Trade Profile" collapsible defaultOpen>
        <div style={{display:'grid',gridTemplateColumns:mobile?'1fr':'1fr 1fr',gap:12,marginBottom:shownLocal.length>0?12:0}}>
          {/* Exports */}
          <div>
            <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.success,marginBottom:6}}>Exports</div>
            {shownExports.length>0
              ?<div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                {shownExports.map((e,i)=>{
                  const transit=e.includes('(transit)'); const word=tradePillWord(e,'exports'); // SURFACES-3 item 2 (r3): the pill's one word
                  const ownership=tradeLabelOwnership(eco,'exports',e);
                  const title=ownership.members.length
                    ? `incl. ${ownership.members.join(', ')}`
                    : ownership.mixed
                      ? 'Also an exact custom endpoint'
                      : undefined;
                  if(ownership.customOnly) return <span key={i} title={title} style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:GOLD_DEEP,...GOLD_TINT,borderWidth:1,borderStyle:'solid',padding:'3px 9px',display:'inline-flex',alignItems:'center',gap:4}}>{word}{ownership.members.length?<span style={{fontWeight:600,opacity:0.8}}> · incl. {ownership.members.length}</span>:null}<span style={{fontWeight:800}}>✦</span></span>;
                  return <span key={i} title={title} style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:600,color:transit?'#2a3a7a':'#1a5a28',background:transit?'#eaecf8':'#e8f5ec',border:`1px solid ${transit?'#a8b8e8':'#a8d8b0'}`,padding:'3px 9px',display:'inline-flex',alignItems:'center',gap:4}}>{word}{ownership.mixed?<span style={{fontWeight:700,color:GOLD_DEEP}}>{ownership.members.length?` · incl. ${ownership.members.length} ✦`:' · also custom ✦'}</span>:null}</span>;
                })}
                {exportMarks.has('transit')&&<div style={{width:'100%',fontSize:chromeFontSize(FS.xxs, mobile),color:swatch.info,fontStyle:'italic',marginTop:4}}>Blue = re-exported transit goods</div>}
              </div>
              :<p style={{fontSize:proseFontSize(FS.sm, mobile),color:MUTED,fontStyle:'italic',margin:0}}>{exportsEmptyLineShown(s) /* BAR7-ECON item 6 (9h): the crisis's words where the crisis emptied the column */}</p>
            }
          </div>
          {/* Imports */}
          <div>
            {!tradeStoppedHere(s)&&<div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.danger,marginBottom:6}}>Imports</div>}
            {shownImports.length>0&&!tradeStoppedHere(s)
              ?<div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                {[...shownImports].sort().map((imp,i)=>{
                    const n=eco.necessityImports?.some(x=>imp.toLowerCase().includes(x.toLowerCase()));
                    const t=terrainCriticals.some(tc=>imp.toLowerCase().includes(tc.toLowerCase())||tc.toLowerCase().includes(imp.toLowerCase()));
                    const color = t?'#7a0a0a':n?'#8b1a1a':'#7a5010';
                    const bg    = t?'#fdf0f0':n?'#fdf4f4':'#faf4e8';
                    const bdr   = t?'#e08080':n?'#e8b0b0':'#d8c090';
                    const ownership=tradeLabelOwnership(eco,'imports',imp);
                    // §934.22 item 2 — A PRINT GOES THROUGH THE SEAM, A MATCH NEVER DOES. The
                    // sort above, the necessity/terrain tests and the ownership read all stay on
                    // the RAW value (`resourceAnalysis.imports.critical` carries catalogue KEYS —
                    // camel_herds, hot_springs_mineral — and availableResourceSatisfies matches
                    // against those very strings); only the label a reader sees is resolved.
                    const impLabel=tradePillWord(imp,'imports');
                    const title=ownership.members.length
                      ? `incl. ${ownership.members.join(', ')}`
                      : ownership.mixed
                        ? 'Also an exact custom endpoint'
                        : undefined;
                    if(ownership.customOnly) return <span key={i} title={title} style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:GOLD_DEEP,...GOLD_TINT,borderWidth:1,borderStyle:'solid',padding:'3px 9px',display:'inline-flex',alignItems:'center',gap:4}}>{impLabel}{ownership.members.length?<span style={{fontWeight:600,opacity:0.8}}> · incl. {ownership.members.length}</span>:null}<span style={{fontWeight:800}}>✦</span></span>;
                    return <span key={i} title={title} style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:600,color,background:bg,border:`1px solid ${bdr}`,padding:'3px 9px',display:'inline-flex',alignItems:'center',gap:4}}>{impLabel}{ownership.mixed?<span style={{fontWeight:700,color:GOLD_DEEP}}>{ownership.members.length?` · incl. ${ownership.members.length} ✦`:' · also custom ✦'}</span>:null}</span>;
                  })}
                {(eco.necessityImports?.length>0||shownCriticals.length>0)&&<div style={{width:'100%',fontSize:proseFontSize(FS.xxs, mobile),color:swatch.inkMag3,fontStyle:'italic',marginTop:4}}>
                  {shownCriticals.length>0&&<span style={{color:swatch['#7A0A0A']}}>Terrain cannot produce</span>}
                  {shownCriticals.length>0&&eco.necessityImports?.length>0&&<span> · </span>}
                  {eco.necessityImports?.length>0&&<span style={{color:swatch.danger}}>Settlement necessity</span>}
                </div>}
              </div>
              :tradeStoppedHere(s)?null:<p style={{fontSize:proseFontSize(FS.sm, mobile),color:MUTED,fontStyle:'italic',margin:0}}>{importsEmptyLineShown(fb)}</p>
            }{unmetNeeds.length>0&&<NeedsNotMet needs={unmetNeeds} mobile={mobile} />}
          </div>
        </div>
        {/* DS-ECO-10 at economics.exportPosture — the export POSTURE as a sentence, UNDER the
            chips it reads (the block law, X-16). ADDITIVE: the "No significant exports." column
            empty-state is a LABEL and stays; this is the town's own account of the same reading.
            The section itself is the surface, so a town with no trade rosters at all renders
            neither (R-DST-K). */}
        <DeskLines mount="economics.exportPosture" settlementName={s?.name} tier={s?.tier} rungs={[deskProse.exportPosture]} />
        {/* §14 Phase 3b — cross-settlement trade with the neighbour */}
        {eco.tradeLinks?.length>0&&(()=>{
          const byPartner={};
          for(const l of eco.tradeLinks){const b=byPartner[l.partner]=byPartner[l.partner]||{imports:[],exports:[]};(l.direction==='import'?b.imports:b.exports).push(l.good);}
          return <div style={{borderTop:'1px solid #e8d8b0',paddingTop:10,marginBottom:shownLocal.length>0?12:0}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.info,marginBottom:6}}>↔ Trade with neighbours</div>
            {Object.entries(byPartner).map(([partner,g],i)=>(
              <div key={i} style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag2,marginBottom:3,lineHeight:1.5}}>
                <strong style={{color:swatch.inkMag}}>{partner}</strong>
                {g.imports.length>0&&<span style={{marginLeft:8}}><span style={{color:TRADE_IN_COLOR,fontWeight:800}}>←</span> {g.imports.join(', ')}</span>}
                {g.exports.length>0&&<span style={{marginLeft:8}}><span style={{color:TRADE_OUT_COLOR,fontWeight:800}}>→</span> {g.exports.join(', ')}</span>}
              </div>
            ))}
            <div style={{fontSize:chromeFontSize(FS.micro, mobile),color:MUTED,fontStyle:'italic',marginTop:3}}>← imported from · → exported to</div>
          </div>;
        })()}
        {/* Local production */}
        {shownLocal.length>0&&<div style={{borderTop:'1px solid #e8d8b0',paddingTop:10}}>
          <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:6}}>Produced locally</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:3}}>
            {shownLocal.map((p,i)=><span key={i} style={{fontSize:chromeFontSize(FS.xxs, mobile),color:swatch.inkMag2,background:swatch['#F0EAD8'],border:'1px solid #d8c890',padding:'1px 7px',textTransform:'capitalize'}}>{p.replace(/_/g,' ')}</span>)}
          </div>
        </div>}
      </Section>}

      {/* ── MARKET PRICES (Wave 7 — movement vs the usual, §776; only when a quote moved, T2-5) ── */}
      {marketPrices?.present && <MarketPricesSection prices={marketPrices} />}

      {/* ── CRITICAL IMPORTS ──────────────────────────────────────────────── */}


      {/* ── FOOD SECURITY ──────────────────────────────────────────────────── */}
      {fb&&<Section title="Food Security" collapsible defaultOpen accent={foodColor}>
        <div style={{marginBottom:10}}>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag3,marginBottom:4}}>
            <span>Production: {formatCount(fb.dailyProduction)} lbs/day</span>
            {fb.importCoverage>0&&<span style={{color:swatch['#2A5A8A']}}>+ {formatCount(fb.importCoverage)} imported</span>}
            {fb.magicFoodOffset>0&&<span style={{color:swatch.info}}>+ {formatCount(fb.magicFoodOffset)} by {churchLineShown(foodBar.magicChannel, s)} provision</span>}
            <span>Need: {formatCount(fb.dailyNeed)} lbs/day</span>{fb.deficit>0&&<span style={{color:swatch.danger}}>Short: {formatCount(fb.deficit)} lbs/day</span>}
          </div>
          <div style={{height:10,background:swatch['#E8DCC8'],overflow:'hidden',position:'relative'}}>
            <div style={{height:'100%',width:`${foodBar.production}%`,background:foodDeficit?'#c08080':foodSurplus?'#1a5a28':'#a0762a'}}/>
            {foodBar.imports>0&&<div style={{position:'absolute',top:0,left:`${foodBar.production}%`,height:'100%',width:`${foodBar.imports}%`,background:swatch['#2A5A8A']}}/>}
            {foodBar.magic>0&&<div style={{position:'absolute',top:0,left:`${foodBar.production+foodBar.imports}%`,height:'100%',width:`${foodBar.magic}%`,background:swatch.info}}/>}
          </div>
          {/* W2-C-LEAVES item 4(c) (2026-11-13; the cold list REVIEW-W2A-3, fifteen MEDIUM lines in twenty towns): the row that
              printed the food model's machinery ("Agriculture modifier: 55%", "Stress penalty: ×0.35", "Trade covers 62% of gap")
              is gone: the owner's law shows the ratings, never the machinery. The stat line above keeps the figures (grown, brought
              in, needed, short) and the sentence below says the shares in words. Five lines here, as the row had (the prose-numerics
              register keys this file by line). */}
        </div>
        {/* Narrative */}
        <div style={{background:foodDeficit?'#fdf4f4':'#f0faf2',...edged(`1px solid ${foodDeficit?'#e8c0c0':'#a8d8b0'}`,`3px solid ${foodColor}`),padding:'8px 12px',fontSize:proseFontSize(FS.sm, mobile),color:foodDeficit?'#5a1a1a':'#1a3a10',lineHeight:1.5}}>
          {foodSentence(s, eco, fb, fbal, foodBar, foodDeficit, foodSurplus)}
          {/* SW-B6 (2026-11-09, STYLE-RULINGS-2 B6; the SURFACES audit's B·#6): the food account in
              WORDS — what is grown, what the carts bring, who goes short, the season ahead. The per
              cent stays in the stat line above, which is the label; `foodSentence` (below the tab)
              is the one composer. The six lines of the old template are kept as six, because the
              prose-numerics baseline keys this file by line. */}
        </div>
        {drawnFoodGlance?.sentence&&<p style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,lineHeight:1.5,margin:'8px 0 0',fontStyle:'italic'}}>{drawnFoodGlance.sentence}</p>}
        {/* ── THE STORES, ONE HOME (FOOD-1, chair addendum 2; the owner 2026-11-03: "Do add storehouse
            months the economy tab.") — the food record's months in store (economicState.foodSecurity.
            foodRecord.storageMonths) and whether a granary stands, printed once; the id is the Food endurance door (FOOD_STORES_DOOR). */}
        {storesLine&&<div id="dossier-stores-economy-food-stores" data-testid="economics-food-stores" style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,marginTop:8}}>{storesLine}</div>}
        {foodwaysLine&&<div data-testid="economics-foodways" style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,marginTop:6}}>{foodwaysLine}</div>}
      </Section>}

      {/* ── DS-ECO-9 at economics.foodSecurity — the town's own account of how it eats ──
          ADDITIVE beside the arithmetic in the section above, never instead of it, and UNDER
          it (the block law, X-16: prose never above the fact it explains). Silent when the
          corpus has nothing to say (R-DST-K), and silent when the registry mounts this
          position at a glance. Drawn outside the section so a reader who folds it keeps the
          tone; the visibility arm in dossierMountRegistry.walker.test.js keeps it on first paint. */}
      {drawnFoodLine?.sentence&&<p data-testid="economics-food-security-line" style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,lineHeight:1.55,margin:'0 0 10px',fontStyle:'italic'}}>{drawnFoodLine.sentence}</p>}
      {/* W1 ECO construction (2026-11-07): what the famine broke, how the need is met, and the
          food sources, each a DS-ECO-9 lens at the same position, under the rung. */}
      <DeskLines mount={FOOD_SECURITY_MOUNT} settlementName={s?.name} tier={s?.tier} rungs={[deskProse.famineSource, deskProse.foodMeans, deskProse.foodSources]} />

      {/* ── ECONOMIC FLOWS (unified production chains + dependencies) ──────── */}
      {eco.activeChains?.length > 0 && (
        <EconomicFlowsSection
          chains={eco.activeChains}
          institutionalServices={eco.institutionalServices || []}
          incomeSources={eco.incomeSources || []}
          instNames={(s?.institutions || []).map(i => i?.name || '')} town={s} offerAudience={offerAudience}
        />
      )}
      {/* W1 ECO (2026-11-07): DS-SUP-2 at economics.upstreamSupply — an upstream chain the
          town's work draws on is failing (construction C9), UNDER the flow cards it explains. */}
      <DeskLines mount="economics.upstreamSupply" settlementName={s?.name} tier={s?.tier} rungs={[deskProse.upstreamWeak]} />

      {/* ── DS-GEN-18: the craft reason, UNDER the chains it explains (the block law, X-16) ──
          Economic Flows is the one chain rendering (T2-6); the line carries the craft reason
          the chain rows do not (E15 KEEP). Outside the fold, so it stays on first paint. */}
      {craftReasonLine && <p style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,lineHeight:1.55,margin:'10px 0 6px',fontStyle:'italic'}}>{craftReasonLine}</p>}

      {/* ── SHADOW ECONOMY ───────────────────────────────────────────────────── */}
      {(()=>{
        const sp = s?.economicState?.safetyProfile;
        const bmc = shadowCaptureShown(sp) ?? 0; // TAIL-DISPLAY-ECON-5 (X30): the leaf the PDF prints through; silent where the record holds no illicit money
        const dragDesc = sp?.economicDragDesc;
        const crimChains = (s?.economicState?.activeChains||[]).filter(c=>c.needKey==='criminal_economy');
        const crimeTypes = sp?.crimeTypes || [];
        if (!sp || !bmc) return null;

        const sevColor = bmc>=30?'#8b1a1a':bmc>=15?'#8a3010':'#7a5010';
        const sevBg    = bmc>=30?'#fdf4f4':bmc>=15?'#fdf0e8':'#faf8e8';

        // Scale context: same % means different things at different tiers
        const _tier = s?.tier || 'village';
        const scaleNote = bmc>=30
          ? 'Much of the trade here is never taxed, so the duties come in far short and those who pay their dues are undersold by traders who pay none.' // BAR6-ECON (LAW 5 widened, office): no guild and no tax collector presumed
          : bmc>=15
          ? 'A good part of the trade here goes unrecorded, and merchants who pay their duties and guild fees are undersold by those who do not.'
          : 'Some petty theft goes on here, and some trading without a licence. It is a nuisance, nothing more.';

        // What goods flow through the shadow economy (from crime types)
        const _shadowGoods = crimeTypes
          .filter(ct => ct.type && ct.type.toLowerCase().includes('smuggl') ||
                        ct.type?.toLowerCase().includes('contraband') ||
                        ct.type?.toLowerCase().includes('black market'))
          .slice(0, 2);

        return <>
        {/* DS-ECO-6 at economics.shadowEconomy. The corpus line REPLACES scaleNote rather than
            joining it: two of this block's variants are byte-identical copies of scaleNote itself,
            so printing both is the page saying one thing twice. Undrawn (public dossier, or the
            corpus silent) ⇒ scaleNote stands and the surface is byte-identical.
            ⛔ IT SITS OUTSIDE THE FOLD, AND THE FIGURE IS WHY; since the block law (X-16) it
            sits UNDER the section rather than above it, still outside. The section opens only
            `defaultOpen={bmc>=15}` and `Primitives.jsx:120` renders `{open && children}`;
            measured over 60 generated towns (5 tiers x 4 cultures x 3 seeds) that cut is
            true on 1 of 60, so drawn inside, DS-ECO-6's
            ONE speaking position reached a first-paint reader on under two percent of the
            worlds this generator builds. The scale note travels WITH it, so nothing is
            doubled and the fold's own reader loses nothing. */}
        <Section title={`Shadow Economy: ${bmc}% of trade unrecorded`} collapsible defaultOpen={bmc>=15}>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>

            {/* Capture rate + scale context */}
            <div style={{background:sevBg,border:`1px solid ${sevColor}30`,borderLeft:`4px solid ${sevColor}`,padding:'10px 14px',display:'flex',gap:14,alignItems:'flex-start'}}>
              <div style={{flexShrink:0,textAlign:'center',minWidth:56}}>
                <div style={{fontWeight:800,fontSize: FS['26'],color:sevColor,lineHeight:1}}>{bmc}%</div>
                <div style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:700,color:sevColor,marginTop:2}}>Off-book</div>
              </div>
              <div style={{flex:1}}>
                {dragDesc&&<p style={{fontSize: proseFontSize(FS['11.5'], mobile),color:swatch.inkMag3,fontStyle:'italic',margin:0,lineHeight:1.4}}>{dragDesc}</p>}
              </div>
            </div>

            {/* The criminal OPERATIONS list lives on Defense (T2-7/T2-20, R2): it printed the
                same criminalInstitutions there and here. This page keeps the capture share. */}

            {/* Active criminal supply chains */}
            {crimChains.length>0&&<div>
              <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:5}}>Criminal supply chains</div>
              <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                {crimChains.map((c,i)=>(
                  <span key={i} style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch['#5A1A1A'],background:swatch['#FAF8F4'],border:'1px solid #e0b0b0',padding:'2px 8px'}}>
                    {tokenCase(humanizeToken(c.chainId))} · {displayLabel('supplyChainStatus', c.status)}
                  </span>
                ))}
              </div>
            </div>}

          </div>
        </Section>
        <p data-testid="economics-shadow-economy-line" style={{fontSize:proseFontSize(FS.sm, mobile),color:swatch.inkMag2,lineHeight:1.5,margin:'0 0 8px'}}>{drawnAtMount(SHADOW_ECONOMY_MOUNT,deskProse.shadowEconomy)?.sentence||scaleNote}</p>
        {/* W1 ECO construction (2026-11-07): the arcane market, the theocratic economy and the
            hidden house, DS-ECO-6 lenses under the tier line (dm-only, like the whole block). */}
        <DeskLines mount={SHADOW_ECONOMY_MOUNT} settlementName={s?.name} tier={s?.tier} rungs={[deskProse.arcaneMarket, deskProse.theocraticEconomy, deskProse.hiddenHouse]} />
        </>;
      })()}

      {/* ── CUSTOM SUPPLY CHAINS (§14 — user-confirmed in the Compendium) ──────── */}
      {customChainViews.length > 0 && (
        <Section
          title={`Custom Supply Chains (${activeCustomChains} active · ${customChainViews.length - activeCustomChains} unavailable)`}
          collapsible
          defaultOpen={false}
        >
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            {customChainViews.map(({chain:c,presentation},i)=>{
              const nodes = [c.resource, ...(c.processingInstitutions||[]), ...((c.outputs||[]).slice(0,3))].filter(Boolean);
              const visibleReasons = presentation.reasons.slice(0,3);
              return (
                <div key={c.chainId||i} style={{...GOLD_TINT, borderWidth:1, borderStyle:'solid', borderColor:presentation.border, padding:'8px 12px'}}>
                  <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:nodes.length?4:0,flexWrap:'wrap'}}>
                    <span style={{fontSize:FS.sm,fontWeight:800,color:swatch.inkMag}}>{c.label}</span>
                    <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:GOLD_DEEP,letterSpacing:'0.04em'}}>✦</span>
                    <span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:presentation.color,background:presentation.background,border:`1px solid ${presentation.border}`,padding:'1px 6px'}}>
                      {presentation.label}
                    </span>
                  </div>
                  {nodes.length>0 && (
                    <div style={{display:'flex',alignItems:'center',gap:4,flexWrap:'wrap',opacity:presentation.state==='active'?1:0.68}}>
                      {nodes.map((n,j)=>(
                        <React.Fragment key={j}>
                          {j>0 && <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED}}>→</span>}
                          <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:swatch.inkMag2,background:swatch['#FAF8F4'],padding:'1px 6px',textTransform:'capitalize'}}>{n}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                  <div style={{fontSize:proseFontSize(FS.xxs, mobile),color:presentation.color,lineHeight:1.45,marginTop:5}}>
                    {visibleReasons.length
                      ? visibleReasons.join(' ')
                      : presentation.summary}
                    {presentation.reasons.length>visibleReasons.length
                      ? ` +${presentation.reasons.length-visibleReasons.length} more.`
                      : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* ── LIVE TRADE FLOW (M6d — measured throughput drift, additive); campaign-only, so it,
          the Season/Treasury tiles and the stale-window note close the page (X-16 rung 6) ── */}
      {flowDrift && <LiveTradeFlowSection drift={flowDrift} rung={deskProse.tradeFlow} />}
      <EconomicsCampaignTiles granary={granary} granaryColor={granaryColor} treasury={treasury} seasonRung={deskProse.granaryTile} />
      <EconomyFreshnessNote settlement={s} variant="tallies" />

    </div>
  );
}

/** A share of the whole as plain words, by the first band it falls under. @param {number} x @param {ReadonlyArray<[number, string]>} bands @param {string} top */
const shareWords = (x, bands, top) => (bands.find(([under]) => x < under) || [0, top])[1];
const GROWN_BANDS = Object.freeze([[0.15, 'less than a fifth'], [0.225, 'about a fifth'], [0.29, 'about a quarter'], [0.375, 'about a third'], [0.45, 'about two parts in five'], [0.55, 'about half'], [0.625, 'about three parts in five'], [0.7, 'about two parts in three'], [0.775, 'about three parts in four'], [0.85, 'about four parts in five'], [0.94, 'about nine parts in ten']]); // W2-C-LEAVES-4 item 3(a): each word within five points of every figure in its band
const BROUGHT_BANDS = GROWN_BANDS.map(([under, w]) => [under, w === 'about half' ? 'about half the rest' : `${w} of the rest`]); // the same bands, of what is left to find
/**
 * @param {number} pct the record's residual share of the need left unmet; a whole sentence, the season ahead last
 * @param {boolean} [famine] a famine in force (`facts/famine.js :: famineOf`), or a siege that has stopped the trade
 * (`chainStateShown.js :: tradeStoppedHere`): the bad season is not ahead, it is here (W2-C-LEAVES item 4(a); the cold
 * list REVIEW-W2A-3 #161: "a bad season would bring real hunger" under a famine; TAIL-DISPLAY-ECON-2, row 12961: the
 * same under a siege with nothing brought in) @param {unknown} [band] the food record's band (`foodRecord.band`): Secure takes its own twin (TAIL-DISPLAY-ECON-5, X31: "go short" beside Secure in 177 of 720)
 */
const shortWords = (pct, famine = false, band = null) => (pct <= 0 ? 'Between them, nobody goes short.' : band === 'secure' ? (famine ? 'Between them, nearly every household is fed for now.' : 'Between them, nearly every household is fed, and a bad season would leave some of them short.')
  : pct <= 5 ? (famine ? 'A few households still go short, and hunger is already here.' : 'A few households still go short, and a bad season would leave more of them hungry.')
  : pct <= 15 ? (famine ? 'Some households still go short, and hunger is already here.' : 'Some households still go short, and a bad season would leave more of them hungry.')
  : pct <= 35 ? (famine ? 'Many households go short, and hunger is already here.' : 'Many households go short, and a bad season would bring real hunger.')
  : 'Most households go short, and hunger is already here.');

/**
 * SW-B6 (2026-11-09) — the Food Security sentence, in words (B·#6; the owner's law, WIRING-RULINGS §5:
 * "the farmers who fell … the winter ahead hard", not the per cent). Reads exactly what the old template
 * read — production against need, the import cover of the gap, the record's residual share
 * (`deriveFoodBalance`), the magic offset — plus the place's name and its approach for the carriers'
 * noun. No figure prints: the stat line above carries every number.
 */
function foodSentence(s, eco, fb, fbal, foodBar, foodDeficit, foodSurplus) {
  const name = s?.name || 'This place';
  const carriers = foodCarriersShown(carriersOf(s, eco), s?.economicViability?.metrics?.foodBalance?.importChannel); // W2-C-LEAVES-4 item 3(b): the route's own home and the wharf on the roster; BAR6-ECON (9c.carts): the record's channel where no cart carries it
  const channel = String(churchLineShown(foodBar.magicChannel, s)); const magic = fb.magicFoodOffset > 0 ? ` ${channel.charAt(0).toUpperCase()}${channel.slice(1)} provision makes up ${shareWords(fb.magicFoodOffset / Math.max(1, fb.dailyNeed), GROWN_BANDS, 'nearly all')} of what it needs.` : ''; // X12: a share of the need, said so
  if (!foodDeficit) {
    if (!foodSurplus) return `What is grown here${fb.importCoverage > 0 && carriers ? ' and brought in' : ''} covers each day's food${Math.round(Number(eco?.foodSecurity?.foodRecord?.storageMonths)) >= 3 ? '.' : ', with nothing to spare against a bad year.'}`;
    const over = fb.surplus / Math.max(1, fb.dailyNeed);
    return `${name} grows ${over < 0.1 ? 'a little more than it eats' : over < 0.3 ? 'more than it eats' : 'far more than it eats'}${storesHeld(s) ? ', with some to put by against a bad year.' : ', though little of it is kept for a bad year.'}`; // S-D F1: the tail reads the stores
  }
  const short = shortWords(fbal.deficitPct, famineOf(s).famine || tradeStoppedHere(s), eco?.foodSecurity?.foodRecord?.band); // 12961: a siege's hunger is here too; X31: the record's band
  if (!(fb.importCoverage > 0) || !carriers) return `No food comes into ${name} by trade.${magic} ${short}`;
  const grown = shareWords(fb.dailyProduction / Math.max(1, fb.dailyNeed), GROWN_BANDS, 'nearly all');
  const brought = shareWords(fb.importCoverage / (fb.rawDeficit || fb.importCoverage), BROUGHT_BANDS, 'nearly all the rest');
  return `${name} grows ${grown} of what it needs, and ${carriers} in ${brought}.${magic} ${short}`; // X12 (00600): the share is of the need, not of what a short town eats
}

import { tradePillWord } from '../../../domain/display/tradePillWord.js'; // SURFACES-3 item 2 (r3): the trade pill's word, the PDF's and the journal's too
import { carriersOf } from '../../../domain/display/foodCarrier.js'; // SURFACES-3 item 1: who brings the food in, moved whole to the leaf the PDF reads too

export default React.memo(EconomicsTab);

// COHERENCE-AGREE-4 (item 3′): at the end of the file so no line-keyed register row above it moves.
import { NORMALLY_YIELDS, chainYieldRefused } from '../../../domain/chainYield.js';
import { chainPrintName } from '../../../domain/display/chainPrintName.js'; // COHERENCE-AGREE-6 (F1): what a chain prints under
import { famineOf } from '../../../domain/facts/famine.js'; // W2-C-LEAVES item 4(a): the famine's one home

/**
 * W2-C-LEAVES item 4(a) (2026-11-13; the cold list REVIEW-W2A-3 #995, HIGH: "Lagomagnum grows about a quarter of what it
 * eats, and carts bring in a little of the rest." under a siege that has cut every road in). WHETHER FOOD COMES IN BY
 * TRADE is the food record's (`economicState.foodSecurity.foodRecord.normalImportPct`, the one food record every surface
 * states its shares from): the viability metric's `importCoverage` kept a trickle the siege had cut (12 lb/day beside a
 * record of none). SUPERSEDED by W2-C-LEAVES-5 item 4 (below): the row, the bar and the sentence read the food record's own
 * pounds through one leaf, and the siege's cut is the carriers' test (`carriersOf`).
 */
// W2-C-LEAVES-5 item 4: the row, the bar and the sentence now read ONE figure for it, the food record's own pounds brought
// in as the row prints them (domain/display/foodRowShown.js): the record's share rounds a few pounds to 0% (2 of 720).
import { foodRowShown, foodBalanceShown } from '../../../domain/display/foodRowShown.js';

/**
 * W2-C-LEAVES item 4(b) (2026-11-13; REVIEW-W2A-3 R2; the census's row P6need, 642 of 720): A NEED IS NOT AN IMPORT.
 * The Imports line printed the terrain's need list (`resourceAnalysis.imports.critical`, "Required by Potter but not
 * available") as if trade brought it, beside a gap line that said it never arrives. The leaf
 * (`tradeListDisplay.js :: importsAsPrinted`) keeps the two apart, and a need an import meets under another name is
 * already met (`needMetBy`); what is left is said as what it is.
 * @param {{ needs: ReadonlyArray<string>, mobile: boolean }} props
 */
function NeedsNotMet({ needs, mobile }) {
  const names = neededNamesShown(needs.map((n) => plainGoodName(resourceDisplayName(n) || n)).map((n) => n.charAt(0).toLowerCase() + n.slice(1))); // W2-C-LEAVES-13 (15): no slash label; BAR7-ECON item 7: one good, once
  return <p data-testid="economics-needs-not-met" style={{fontSize:proseFontSize(FS.xs, mobile),color:swatch.inkMag3,margin:'6px 0 0',lineHeight:1.45}}>
    Needed, and not brought in: {names.join(', ')}.
  </p>;
}

/**
 * W2-C-LEAVES item 4(c) (2026-11-13; the cold list REVIEW-W2A-3 #165, #273, #276, #278, #875): A CARD STATES THE STATE A
 * CRISIS LEFT. A chain's card printed the record's calm state ("✓ Running") under a famine that failed its own harvest
 * and under a siege whose record says field work and trade have stopped; a service card printed "○ Operational"
 * beside houses the Institutions tab marks impaired. The card reads `domain/display/chainStateShown.js` (the crisis,
 * the carrier, the food record) and the Institutions tab's impaired houses (`tabHelpers.js :: computeChainSets`); the
 * record is not touched. At the end of the file, so no line-keyed row above moves.
 */
import { chainAsShown, serviceStateShown } from '../../../domain/display/chainStateShown.js'; // W2-C-LEAVES-7 item 9: the card's reader lives in the leaf
import { chainNeedLine } from '../../../domain/display/chainNeedShown.js'; // W2-C-LEAVES-6 item 6
import { computeChainSets } from '../tabHelpers.js';
/** @param {unknown} town @returns {Set<string>} the houses the Institutions tab marks impaired, lower case: BAR7-ECON item 2 (8g, C39519), the card head's own reading, the leaf's worse state (`setsWithMarkedHousesWorse`), not the chains' raw set */
function impairedHousesOf(town) {
  return new Set([...setsWithMarkedHousesWorse(/** @type {any} */ (town), computeChainSets(/** @type {any} */ (town) || {})).impaired].map((h) => String(h).toLowerCase()));
}

/**
 * W2-C-LEAVES-3, #169 (the chair's round three, FIRST; REVIEW-R2-STAGES' cold list, HIGH, rr2s-hamlet-under_siege-rand-1:
 * "Grain · Incense and votive candles · Iron (weapons) · …" under Imports beside "The siege has cut every road in" and
 * "No food comes into Uaxacmul by trade"). WHETHER TRADE COMES IN AT ALL under a crisis is the crisis home's
 * (`chainStateShown.js :: tradeStoppedHere`, the siege's own record line "Field work and trade have stopped", the same
 * reading the chain cards make). RULED (the chair, 20:34 UTC): under a siege the row does not speak of goods coming in
 * in the present; it is LEFT OUT beside the page's own siege note (the Imports header, its goods and its empty-state
 * line). The record's imports are untouched; the needs line stands. At the end of the file, so no line-keyed row moves.
 */
import { tradeStoppedHere } from '../../../domain/display/chainStateShown.js'; import { shadowCaptureShown } from '../../../domain/display/shadowEconomyShown.js'; // X30: the Shadow Economy block's one floor, the PDF's too

/**
 * THE ECONOMIC FLOWS HEADER COUNTS WHAT THE CARDS UNDER IT SHOW (TAIL-DISPLAY-ECON, the chair's ruling X2, 2026-11-14; the
 * READ-ALL row B06680, "Economic Flows (2 active · 1 impaired)" over two cards, one of them impaired). "Active" counted every
 * card, the impaired ones and those that print no state (a house reached only through an "Access to ..." row) among them,
 * in 460 of the census's 715 towns with flows. A card is active where it prints a working state (running, operational,
 * entrepôt, vulnerable, magically sustained) and impaired where it prints Impaired, a service card by its own chip; a card
 * with no state is neither. Where no card is at work, the count of the impaired stands alone; where none is either, the
 * header is the section's name.
 * @param {ReadonlyArray<{ status?: unknown }>} chains the chains as their cards print them (`chainAsShown`)
 * @param {ReadonlyArray<{ institutions?: unknown }>} services `economicState.institutionalServices`
 * @param {ReadonlySet<string>} impairedHouses the houses the Institutions tab marks impaired, lower case
 * @param {object | null} [town] the settlement (the service card's reading, `serviceCardShown`)
 * @returns {{ active: number, impaired: number, words: string }}
 */
function flowHeaderCount(chains, services, impairedHouses, town = null) {
  const svcImpaired = services.filter((v) => serviceCardShown(town, /** @type {any} */ (v), serviceStateShown(/** @type {any} */ (v)?.institutions, impairedHouses)).state === 'impaired').length; // BAR6-ECON: the service card's own reading
  const impaired = chains.filter((c) => c.status === 'impaired').length + svcImpaired;
  const active = chains.filter((c) => c.status !== 'impaired' && c.status !== '').length + services.length - svcImpaired;
  const words = active > 0 ? ` (${active} active${impaired > 0 ? ` · ${impaired} disrupted` : ''})` : impaired > 0 ? ` (${impaired} disrupted)` : '';
  return { active, impaired, words };
}

import { factsOf } from '../../../domain/facts/factsOf.js'; import { complexityLabelShown } from '../../../domain/display/labelBands.js'; /* BAR6-ECON (9b.subsistence): the survival label's twin under a purse past survival */ import { chainCardUnderSiege, flowCrisisMarks, econOrdinaryTimesLine, incomeDescShown, serviceCardShown, EXPORT_STOPPED_TAG, incomeShareOfChain, chainOutputsOnCard, exportsEmptyLineShown } from '../../../domain/display/economicsCrisisMarks.js'; // TAIL-DISPLAY-ECON-3 (X21): the stores sentence takes the town's crisis, as the Tonight sheet's call does; TAIL-DISPLAY-ECON-4 (X25.1): the income rows and the flow cards read the crisis leaf
import { setsWithMarkedHousesWorse } from '../../../domain/display/crisisStoppedRow.js'; // BAR7-ECON item 2 (8g): the service card reads the leaf's worse state of its house
import { neededNamesShown } from '../../../domain/display/criticalImportsShown.js'; // BAR7-ECON item 7: one good, once, on the needs line
import { ordinaryIncomeLineOf } from '../../../generators/economy/incomeLineSiblings.js'; // BAR7-ECON (the second reader's point 1): a short twin under no mark prints the trade's ordinary line

// SURVEY S-D F1 (the chair's ruling of 15:45 UTC, 2026-11-28): the surplus tail is chosen by the same `stores` reading
// `DS-ECO-8::COMFORTABLE#4` declares (`stores: < 3`): the months in store through the one reader, three or more keeps
// "…, with some to put by against a bad year."; under three (or none of record) "…, though little of it is kept for a bad
// year.". At the end of the file so no line-keyed register row above it moves.
import { storesMonthsOf } from '../../../domain/facts/storesMonths.js';
/** @param {unknown} s the record @returns {boolean} three months or more in store */
function storesHeld(s) { const m = storesMonthsOf(s); return typeof m === 'number' && m >= 3; }
import { incomeDisplayName } from '../../../domain/display/incomeDisplayName.js'; import { PRINTED_FIGURE_WORDS } from '../../../data/printedFigureWords.js'; // CULTURE-TRUE 127 (C2): an income row prints its label, the key stays; FIGURES: the words beside a players' page's shares, on the last line so no cited line moves
