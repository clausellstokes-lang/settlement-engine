import React, { useState } from 'react'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; import { arrivalSceneShown } from '../../domain/display/arrivalSceneShown.js'; // SOUTH ASIAN BUILD 1, U1
import { defenceAsManned } from '../../domain/facts/worksManned.js'; // ROUND 2 (6): the defence as the people there are could man it
import { FS, swatch, MUTED, EMPTY_VALUE, ANCHOR_OFFSET, seenThrough } from '../theme.js';
import { formatCount } from '../../domain/formatNumber.js';
import { TIER_LABELS, catColor } from './design';
import { serif } from './Primitives';
import { BODY, FACTION_COLORS } from './tabConstants.js';
import { entityAnchor, normalizeNpcTraits } from '../../domain/dossier/entityLinks.js';
import { deriveFoodBalance } from '../../domain/display/dossierViewModel.js';
import { scoreBand, scoreColor, avgScore } from '../../domain/display/defenseScoreBands.js';
import { statusCase, tokenCase } from './labelLadder.js';
import { stabilityBandOf, complexityBandOf, complexityLabelShown } from '../../domain/display/labelBands.js';
import EconomyFreshnessNote from './EconomyFreshnessNote.jsx'; // R-4: the ONE stale-window note leaf; taxonomy in domain/display/economyFreshness.js
import { collectPlotHooks, countPlotHookCategories, PLOT_HOOK_CATEGORIES } from '../../domain/dossier/plotHooks.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 1, unit 2 (CN-4): the seam through the door, handed this tab's settlement
import { edged } from '../../design/edgedBox.js';
import { governingModifierWordsOf } from '../../domain/display/governingModifierWords.js';

// Tier 7.19 — `second` was the per-file body-copy alias for '#6b5340'.
// Routing it through `BODY` from tabConstants centralises future contrast
// changes — keep the local `second` name so we don't churn every usage.
const gold=swatch['#A0762A'], ink=swatch['#1B1408'], muted=swatch['#9C8068'], second=BODY;

// ── Settlement character sentence ─────────────────────────────────────────────
function characterSentence(r) {
  const insts=(r.institutions||[]).map(i=>(i.name||'').toLowerCase());
  const hasArmed=insts.some(n=>['garrison','militia','watch','guard','mercenary'].some(k=>n.includes(k)));
  const hasCrim=insts.some(n=>['thieve','criminal','underworld','black market'].some(k=>n.includes(k)));
  const {tier,config:h={},economicState:g={},powerStructure:ps={},history:p={}}=r;
  const tradeKey=h.tradeRouteAccess||'road';
  const threat=h.monsterThreat||'frontier';
  const sl=g.safetyProfile?.safetyLabel||'';
  const prosperity=g.prosperity||'Moderate';
  const stability=ps.stability||'Stable';
  const ruling=ps.factions?.[0]?.faction||((['thorp','hamlet'].includes(tier)?'the household heads':['village'].includes(tier)?'the village elders':'the local council'));
  const age=p.age;
  const recentConflict=ps.recentConflict||'';
  const tradeDesc={port:'coastal port',river:'river settlement',crossroads:'crossroads market',road:'road-side settlement',isolated:'isolated settlement'}[tradeKey]||'settlement';
  const tierDesc={thorp:'tiny hamlet',hamlet:'small hamlet',village:'village',town:'market town',city:'city',metropolis:'metropolis'}[tier]||tier;
  const threatNote=threat==='plagued'?' The surrounding region is plagued by monster activity.':threat==='frontier'?' It sits on an active frontier.':'';
  const safetyNote=sl.includes('Dangerous')?' The streets are not safe.':sl.includes('Authoritarian')?(hasArmed?' The garrison controls the streets with an iron hand.':' The strongest armed group enforces community order.'):sl.includes('Criminal Governance')?(hasCrim?' Criminal organizations effectively run the settlement.':''):'' ;
  const ageNote=age?` Founded approximately ${age} years ago.`:'';
  return `${prosperity.toLowerCase()} ${tierDesc}. A ${tradeDesc}.${ageNote}${threatNote} Power rests with ${ruling.toLowerCase()}; stability: ${stability.toLowerCase().replace(/[()]/g,'')}.${safetyNote}${recentConflict?' '+recentConflict.charAt(0).toUpperCase()+recentConflict.slice(1)+'.':''}`;
}

// ── Stacked faction power bar ─────────────────────────────────────────────────
function FactionBar({ powers: factions, governingWords = '' }) { // `powers`: the ruling powers (powerStructure.factions), not the NPC grouping
  // THE PHONE CHROME FLOOR — the modifier chips and the share figure, above the
  // empty-roster early return so the hook order is stable.
  const mobile = useIsMobile();
  if (!factions.length) return null;
  const modStyle={
    occupied:{c:'#8b2e2e',bg:'#fdf0f0',br:'#d4a0a0',label:'occupied'},
    contested:{c:'#7a3a1a',bg:'#fdf4ec',br:'#d4b090',label:'contested'},
    vacant:{c:'#1a3a8b',bg:'#f0f0fd',br:'#a0a0d4',label:'vacant'},
  };
  return (
    <div>
      <div style={{display:'flex',height:20,overflow:'hidden',gap:1,marginBottom:10}}>
        {factions.map((f,i)=>{
          // ODQ §934.20 — ONE NUMBER PER FACTION. `factions[].power` is a DECLARED unit:
          // domain/factionPowerShare.js records it as an integer percent share 0-100,
          // minted by rulingStructure.normalizeAndAnnotateFactions, which renormalises the
          // whole roster with Math.round((power / totalPower) * 100). Re-normalising it here
          // was a SECOND derivation of a published field, and the two disagreed in print on
          // the same row: the run carried `{pct}%` while the legend beside it carried
          // `{f.power}%`. They agree only while the roster sums to exactly 100 — and
          // applyWorldPulseFactionRoster adds and subtracts whole points across campaign
          // years with no renormalisation and no floor, which that leaf's own header names
          // as the reachable case. The declared share is read, clamped, and printed once.
          const pct=Math.max(0,Math.min(100,Math.round(f.power||0)));
          const c=FACTION_COLORS[i%FACTION_COLORS.length];
          return <div key={i} style={{flex:pct,background:c,display:'flex',alignItems:'center',justifyContent:'center',minWidth:pct>5?undefined:0,overflow:'hidden'}}>
            {pct>11&&<span style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:800,color:swatch.white,padding:'0 3px'}}>{pct}%</span>}
          </div>;
        })}
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:5}}>
        {factions.map((f,i)=>{
          const c=FACTION_COLORS[i%FACTION_COLORS.length];
          // POWERS-15 (REVIEW-POWERS-5 A7; one reader for one fact on every surface): the ruling power's stored modifier
          // key is never printed; its chip is the Power tab's own words (display/governingModifierWords.js), or none
          const mods=(f.modifiers||[]).concat(f.modifier&&f.isGoverning&&governingWords?[governingWords]:[]);
          return <div id={entityAnchor('faction', { id:f.id || f.faction, name:f.faction })} key={i} style={{display:'flex',alignItems:'center',gap:7,scrollMarginTop:ANCHOR_OFFSET}}>
            <div style={{width:10,height:10,background:c,flexShrink:0}}/>
            {/* ODQ §934.23 — no clamp on dossier text: a faction name is generated and has no provable width, so the legend row wraps it rather than truncating the body it names. */}
            <span style={{fontSize:FS.sm,fontWeight:600,color:ink,flex:1,minWidth:0}}>{f.faction}</span>
            {mods.slice(0,2).map((mod,j)=>{
              const ms=modStyle[mod]||{c:'#6b5340',bg:'#f5f0e8',br:'#c8b89a',label:mod};
              return <span key={j} style={{fontSize:chromeFontSize(FS.micro, mobile),fontWeight:600,color:ms.c,background:ms.bg,border:`1px solid ${ms.br}`,padding:'0 4px',letterSpacing:'0.03em',textTransform:'uppercase',flexShrink:0}}>{ms.label}</span>;
            })}
            <span style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:c,flexShrink:0}}>{f.power}%</span>
          </div>;
        })}
      </div>
    </div>
  );
}

// ── Situation tile ────────────────────────────────────────────────────────────
// Extracted to module scope so React Compiler can memoize it cleanly.
// Used as <SitTile/> in the SITUATION ROW below.
function SitTile({ label, value, color, sub }) {
  const mobile = useIsMobile();
  return (
    <div style={{flex:1,minWidth:0,background:swatch['#FAF8F4'],border:`1px solid ${seenThrough(color, '30')}`,borderTop:`3px solid ${color}`,padding:'8px 10px'}}>
      <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:3}}>{label}</div>
      <div style={{fontSize:FS.sm,fontWeight:700,color:ink,lineHeight:1.3,marginBottom:sub?2:0}}>{value}</div>
      {sub&&<div style={{fontSize:chromeFontSize(FS.xxs, mobile),color:muted,lineHeight:1.3}}>{sub}</div>}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
function SummaryTab({ settlement:r }) {
  const [copied,setCopied]=useState(false);
  const [settingOpen,setSettingOpen]=useState(false);
  const [hooksOpen,setHooksOpen]=useState(true);
  const [instOpen,setInstOpen]=useState(false);
  const isMobile = useIsMobile(); // reactive; hook must precede the early return (rules-of-hooks)
  if (!r) return null;

  const {name,tier,population:pop,institutions:g=[],npcs:w=[],conflicts:allConflicts=[],economicState:eco={},spatialLayout:spatial,powerStructure:ps={},history:hist={},economicViability:via,settlementReason:reason,config:cfg={},stress:stressRaw,prominentRelationship:pr,coherenceNotes:_cn=[]}=r;
  const stresses=(Array.isArray(stressRaw)?stressRaw:stressRaw?[stressRaw]:[]).filter(Boolean);
  const allFactions=ps?.factions||[];
  const tradeAccess=(cfg.tradeRouteAccess||'road').replace(/_/g,' ');
  const tierLabel=TIER_LABELS[tier]||tier;
  const firstQuarter=spatial?.quarters?.[0];
  // Deficit % from the canonical display model (residual ÷ daily need), matching
  // the PDF — not the engine's gross deficitPercent. (A+ pdf.3.)
  const foodCanon=deriveFoodBalance(r);
  const prosperityInCrisis=prosperityInCrisisLine(r); // ruling 1(a): the crisis-lowered label's ordinary-years sentence, or null
  const _topIssue=via?.issues?.[0];
  const topNPCs=[...(w||[])].sort((a,b)=>(b.power||0)-(a.power||0)).slice(0,6).map(n=>npcGoalShownOf(r,n)); // FAITH-CURE D-3b: through the one goal door
  const dp=defenceAsManned(r)||{};
  const allHooks=collectPlotHooks(r);
  const hookCounts=countPlotHookCategories(allHooks);

  // Institution categories
  const instByCat=g.reduce((acc,inst)=>{
    const cat=inst.category||'other';
    (acc[cat]=acc[cat]||[]).push(inst);
    return acc;
  },{});
  const catOrder=['Essential','Economy','Crafts','Government','Defense','Religious','Magic','Adventuring','Criminal','Entertainment','Infrastructure'];

  const copyText=()=>{
    const lines=[
      `# ${name}`,
      `*${tierLabel} · Population ${formatCount(pop)} · ${tradeAccess} · ${hist?.age||'?'} years old*`,
      stresses.length?'\n**Active Crisis:** '+stresses.map(v=>`${v.label} - ${crisisHookFor(r,v)}`).join(' | '):'',
      r.arrivalScene?'\n> '+arrivalSceneShown(r.arrivalScene, r):'',
      `\n**${characterSentence(r)}**`,
      `\n**Power:** ${allFactions.slice(0,3).map(f=>`${f.faction} (${f.power}%)`).join(', ')}. ${ps?.stability||''}`,
      `**Economy:** ${eco.prosperity||'?'} - ${complexityLabelShown(eco)||''}.${prosperityInCrisis?` ${prosperityInCrisis}`:''} Exports: ${exportsAsPrinted(r).join(', ')||'none'}.${foodCanon.deficit>0?` Food deficit ${foodCanon.deficitPct}%.`:''}`,
      `**Defence:** ${dp.readiness?.label||'Unknown'}`,
      `\n**Key NPCs:**`,...topNPCs.map(v=>{
        const traits=normalizeNpcTraits(v).filter(t=>t.visibility!=='gm').slice(0,4).map(t=>`${t.label}: ${t.value}`).join('; ');
        return `- ${v.name} (${v.title||v.role||'NPC'}): ${traits || 'No visible traits listed'}`;
      }),
      `\n**Plot Hooks:**`,...allHooks.map(v=>`- [${v.source}] ${v.text}`),
    ].filter(Boolean).join('\n');
    navigator.clipboard?.writeText(lines);
    setCopied(true); setTimeout(()=>setCopied(false),2000);
  };

  // Economy situation tile values
  const ecoTileColor=eco.prosperity==='Thriving'||eco.prosperity==='Prosperous'?'#1b1408':eco.prosperity==='Struggling'||eco.prosperity==='Poor'||eco.prosperity==='Impoverished'?'#8b2e2e':'#a0762a';
  const ecoSub=foodCanon.deficit>0?`Food deficit ${foodCanon.deficitPct}%`:foodCanon.surplus>0?'Food surplus':'';

  // Defense tile. R-5b item #20: the sub-line was "Avg. score N/100" — the raw
  // mean of the same five scores OverviewTab now bands, and the least legible
  // number on the surface. It reads as the band word instead, off the shared
  // defenseScoreBands ladder (which also takes over the local 70/45/25 colour
  // twin, so the tile's colour and its word can never disagree).
  const defScore=dp.scores?avgScore(scoresAsShown(r,dp.scores)):null; // P9b-2 (G68 (P1)): the mean of the scores as printed, the five other means' leaf
  const defColor=scoreColor(defScore);

  // Power stability color
  const powStab=ps?.stability||'';
  const powColor=powStab.toLowerCase().includes('stable')&&!powStab.toLowerCase().includes('unstable')?'#1b1408':powStab.toLowerCase().includes('critical')||powStab.toLowerCase().includes('desperate')?'#8b2e2e':'#a0762a';

  return (
    <div>

      {/* ── IDENTITY HEADER ──────────────────────────────────────────────── */}
      <div style={{background:'linear-gradient(135deg,#1b1408 0%,#2d1f0e 70%,#1b1408 100%)',padding:isMobile?'14px':'16px 20px',marginBottom:16}}>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:10,marginBottom:8}}>
          <div style={{minWidth:0,flex:1}}>
            <div style={{...serif,fontSize:isMobile?22:28,fontWeight:600,color:swatch['#C49A3C'],lineHeight:1.1,marginBottom:4}}>{name}</div>
            <div style={{fontSize:chromeFontSize(FS.xs, isMobile),color:swatch.inkMag3,letterSpacing:'0.02em'}}>{tierLabel} · population {formatCount(pop)} · {tradeAccess} · est. {hist?.age?`~${hist.age} yrs ago`:'unknown'}</div>
          </div>
          <Button variant="gold" size="md" onClick={copyText} style={{flexShrink:0}}>
            {copied?'✓ Copied':'Copy'}
          </Button>
        </div>
        <p style={{fontSize: FS['13.5'],...serif,color:swatch['#E8D8B0'],lineHeight:1.65,margin:0,fontStyle:'italic'}}>
          {name} is a {characterSentence(r)}
        </p>
      </div>

      {/* ── ACTIVE CRISIS (if any) ───────────────────────────────────────── */}
      {stresses.length>0&&<div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:14}}>
        {stresses.map((v,i)=>(
          <div key={i} style={{border:`2px solid ${v.colour}`,padding:'14px 16px',background:seenThrough(v.colour, '10')}}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
              <span style={{...serif,fontSize: FS['18'],fontWeight:700,color:v.colour}}>{v.label}</span>
              <span style={{fontSize:chromeFontSize(FS.micro, isMobile),fontWeight:800,color:swatch.white,background:v.colour,padding:'2px 7px',letterSpacing:'0.07em',textTransform:'uppercase'}}>Active crisis</span>
            </div>
            <p style={{fontSize:FS.md,color:ink,lineHeight:1.55,marginBottom:8}}>{crisisStoryOf(r,v)}</p>
            <div style={{borderTop:`1px solid ${seenThrough(v.colour, '35')}`,paddingTop:8}}>
              <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:v.colour,textTransform:'uppercase',letterSpacing:'0.05em',marginRight:6}}>Hook:</span>
              <span style={{fontSize:FS.sm,color:swatch['#3A2A10'],fontStyle:'italic',lineHeight:1.45}}>{crisisHookFor(r,v)}</span>
            </div>
          </div>
        ))}
      </div>}

      {/* ── ARRIVAL SCENE ────────────────────────────────────────────────── */}
      {r.arrivalScene&&<div style={{background:swatch.inkMag,padding:'14px 18px',marginBottom:14,border:'1px solid #3a2a10'}}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:gold,textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8}}>Arrival</div>
        <p style={{...serif,fontSize: FS['14'],color:swatch['#F0E8D8'],lineHeight:1.8,margin:0,fontStyle:'italic'}}>{arrivalSceneShown(r.arrivalScene, r)}</p>
      </div>}

      {/* Pressure sentence if no arrivalScene */}
      {r.pressureSentence&&!r.arrivalScene&&<div style={{background:stresses.length?'#faf6ef':'#1b1408',...edged(stresses.length?'1px solid #e0d0b0':'1px solid #3a2a10',stresses.length?'3px solid #a0762a':undefined),padding:'10px 14px',marginBottom:14}}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:gold,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:5}}>Current Situation</div>
        <p style={{fontSize:FS.md,color:stresses.length?'#3a2a10':'#f0e8d8',lineHeight:1.55,margin:0,fontStyle:'italic'}}>{churchLineShown(r.pressureSentence, r)}</p>
      </div>}

      {/* ── SITUATION ROW (3 scannable tiles) ───────────────────────────── */}
      <div style={{display:'flex',gap:8,marginBottom:14,flexWrap:'wrap'}}>
        <SitTile label="Power" value={stabilityBandOf(powStab) ?? powStab.trim()} color={powColor} sub={allFactions[0]?.faction}/>
        <SitTile label="Economy" value={eco.prosperity||EMPTY_VALUE} color={ecoTileColor} sub={ecoSub||(complexityBandOf(eco.economicComplexity) ?? eco.economicComplexity)}/>
        <SitTile label={printedGroupingOf('Defense')} value={statusCase(dp.readiness?.label)||EMPTY_VALUE} color={defColor} sub={defScore?`Systems average: ${statusCase(scoreBand(defScore))}`:undefined}/>
      </div>

      {/* ── ECONOMY FRESHNESS (R-3 declaration, R-4 shared leaf) — the honest
          stale-window note for the Economy tile above: applied events are not
          re-derived into prosperity / food balance until the next full survey.
          Anchored HERE rather than at the top of the tab so it qualifies the one
          stale tile instead of reading as an ambient caveat over the whole
          dossier; the tighter margin pulls it under the tile row. Conditional on
          the reconciliationLog detector; absent trail ⇒ byte-identical tab. */}
      {/* The Economy tile's label, where a crisis in force lowered it, says what the place is in
          ordinary years (the chair's ruling 1(a), REVIEW-UPKEEP-2): the one sentence, under the row. */}
      {prosperityInCrisis&&<p data-testid="summary-prosperity-in-crisis" style={{fontSize:proseFontSize(FS.xs, isMobile),color:muted,fontStyle:'italic',lineHeight:1.4,margin:'-6px 0 12px'}}>{prosperityInCrisis}</p>}
      <EconomyFreshnessNote settlement={r} variant="tallies" margin="-6px 0 12px" />

      {/* ── POWER + CONFLICTS ────────────────────────────────────────────── */}
      <div style={{background:swatch['#F4F6FD'],border:'1px solid #b8c8e8',borderLeft:'3px solid #2a3a7a',padding:'12px 14px',marginBottom:12}}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:800,color:swatch.info,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:10}}>Power and Conflict</div>
        <FactionBar powers={allFactions.slice(0,5)} governingWords={governingModifierWordsOf(r)}/>
        {ps?.recentConflict&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),color:swatch.danger,marginTop:8,lineHeight:1.4}}>{churchLineShown(ps.recentConflict, r)}</p>}
        {allConflicts.length>0&&<>
          <div style={{height:1,background:swatch['#C0CCE8'],margin:'10px 0'}}/>
          <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:swatch.info,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:6}}>Active Conflicts</div>
          <div style={{display:'flex',flexDirection:'column',gap:5}}>
            {allConflicts.map((c,i)=>{
              const iHigh=c.intensity==='high';
              return <div key={i} style={{display:'flex',alignItems:'flex-start',gap:8,padding:'6px 8px',background:swatch['#FAF8F4'],borderLeft:`3px solid ${iHigh?'#8b2e2e':'#a0762a'}`}}>
                <div style={{flex:1,minWidth:0}}>
                  <span style={{fontSize:FS.sm,fontWeight:700,color:ink}}>{c.parties?.[0]}</span>
                  <span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:muted}}> against </span>
                  <span style={{fontSize:FS.sm,fontWeight:700,color:ink}}>{c.parties?.[1]}</span>
                  <span style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:iHigh?'#8b2e2e':'#a0762a',background:iHigh?'#fdf0f0':'#faf4e8',padding:'0 4px',marginLeft:6}}>{iHigh?'HIGH':'MOD'}</span>
                  {c.issue&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),color:second,margin:'2px 0 0',lineHeight:1.3}}>{c.issue}</p>}
                </div>
              </div>;
            })}
          </div>
        </>}
      </div>

      {/* ── PROMINENT RELATIONSHIP ────────────────────────────────────────── */}
      {pr?.phrasing&&<div style={{background:swatch['#F7F0E4'],border:'1px solid #d8c090',borderLeft:'3px solid #6b5340',padding:'9px 13px',marginBottom:12}}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:second,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:4}}>Notable Connection</div>
        <p style={{fontSize: FS['12.5'],...serif,color:swatch['#3A2A10'],lineHeight:1.6,margin:0,fontStyle:'italic'}}>{pr.phrasing}</p>
        <p style={{fontSize:proseFontSize(FS.xxs, isMobile),color:muted,margin:'5px 0 0'}}>→ See Relationships tab for the full web.</p>
      </div>}

      {/* ── KEY FIGURES (roster grid) ─────────────────────────────────────── */}
      <div style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:'3px solid #3d2b1a',padding:'12px 14px',marginBottom:12}}>
        <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:800,color:swatch.inkMag2,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:10}}>Key Figures</div>
        {topNPCs.length>0
          ?<div style={{display:'grid',gridTemplateColumns:isMobile?'1fr':'1fr 1fr',gap:'8px 16px'}}>
            {topNPCs.map((v,i)=>{
              const traits=normalizeNpcTraits(v);
              const visibleTraits=traits.filter(t=>t.visibility!=='gm').slice(0,5);
              const catCol=catColor(v.category)||gold;
              return <div id={entityAnchor('npc', v)} key={i} style={{display:'flex',gap:8,alignItems:'flex-start',padding:'6px 0',borderBottom:i<topNPCs.length-2||isMobile?'1px solid #f0ead8':'none',scrollMarginTop:ANCHOR_OFFSET}}>
                <div style={{width:3,background:catCol,alignSelf:'stretch',flexShrink:0,minHeight:32}}/>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'baseline',gap:5,marginBottom:2,flexWrap:'wrap'}}>
                    <span style={{fontSize:FS.md,fontWeight:700,color:ink}}>{v.name}</span>
                    <span style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:muted}}>{v.title}</span>
                    {v.influence==='high'&&<span style={{fontSize:chromeFontSize(FS.micro, isMobile),color:gold,fontWeight:700}}>●●●</span>}
                  </div>
                  {visibleTraits.length>0&&<div style={{display:'flex',gap:3,flexWrap:'wrap',marginBottom:3}}>
                    {visibleTraits.map((t,j)=><span key={`${t.key}-${j}`} title={t.value} style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:second,background:swatch['#EDE3CC'],padding:'0 4px'}}>{t.label}: {t.value}</span>)}
                  </div>}
                  {(v.goal?.short||v.goals?.[0])&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),color:swatch.inkMag2,margin:0,lineHeight:1.3}}>
                    <span style={{color:gold,fontWeight:700}}>→ </span>{v.goal?.short||v.goals?.[0]}
                  </p>}
                </div>
              </div>;
            })}
          </div>
          :<p style={{fontSize:FS.sm,color:muted,fontStyle:'italic',margin:0}}>No NPCs generated.</p>
        }
      </div>

      {/* ── PLOT HOOKS (collapsible) ───────────────────────────────────────── */}
      {allHooks.length>0&&<div style={{border:'1px solid #c8b0e0',borderLeft:'3px solid #5a2a8a',overflow:'hidden',marginBottom:12}}>
        <Button variant="ghost" aria-expanded={hooksOpen} aria-pressed={hooksOpen} onClick={()=>setHooksOpen(v=>!v)} fullWidth trailingIcon={<span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:muted}}>{hooksOpen?'▾':'▴'}</span>} style={{justifyContent:'space-between',padding:'9px 13px',background:hooksOpen?'#f4f0fd':'#f8f4fd',border:'none',borderRadius:0,WebkitTapHighlightColor:'transparent'}}>
          <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.magic,textTransform:'uppercase',letterSpacing:'0.06em'}}>Plot Hooks ({allHooks.length})</span>
        </Button>
        {hooksOpen&&<div style={{padding:'10px 14px',borderTop:'1px solid #c8b0e0'}}>
          <div style={{display:'flex',gap:5,flexWrap:'wrap',marginBottom:10}}>
            {Object.entries(hookCounts).map(([cat,count])=>{
              const meta=PLOT_HOOK_CATEGORIES[cat]||PLOT_HOOK_CATEGORIES.tension;
              return <span key={cat} style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:meta.color,background:seenThrough(meta.color, '12'),border:`1px solid ${seenThrough(meta.color, '30')}`,padding:'1px 6px'}}>{meta.label} {count}</span>;
            })}
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {allHooks.map((v,i)=>{
              const meta=PLOT_HOOK_CATEGORIES[v.category]||PLOT_HOOK_CATEGORIES.tension;
              return (
              <div id={entityAnchor('hook', { id:`${v.category}-${i}`, name:v.text.slice(0,40) })} key={i} style={{display:'flex',gap:10,alignItems:'flex-start',scrollMarginTop:ANCHOR_OFFSET}}>
                <span style={{width:4,alignSelf:'stretch',background:meta.color,opacity:v.accent?1:0.55,flexShrink:0}}/>
                <div style={{flex:1,minWidth:0}}>
                  <span style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:meta.color,marginRight:6}}>{tokenCase(v.source)}</span>
                  {v.role&&<span style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:muted,marginRight:6}}>{v.role}</span>}
                  {v.sub&&<span style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:v.accent?meta.color:muted,fontStyle:v.accent?'normal':'italic'}}>{v.sub}</span>}
                  <span style={{fontSize:FS.md,color:ink,lineHeight:1.5}}>{v.text}</span>
                  {v.links?.length>0&&<div style={{display:'flex',gap:4,flexWrap:'wrap',marginTop:4}}>
                    {v.links.slice(0,4).map((link,j)=>{
                      const anchor=entityAnchor(link.kind, { id:link.id, name:link.label });
                      return <a key={`${link.kind}-${j}`} href={`#${anchor}`} style={{fontSize:chromeFontSize(FS.micro, isMobile),fontWeight:700,color:meta.color,background:seenThrough(meta.color, '10'),border:`1px solid ${seenThrough(meta.color, '25')}`,padding:'1px 5px',textDecoration:'none'}}>{link.label}</a>;
                    })}
                  </div>}
                </div>
              </div>
            );})}
          </div>
        </div>}
      </div>}

      {/* ── SETTING accordion ─────────────────────────────────────────────── */}
      {(firstQuarter||spatial?.layout||hist?.historicalCharacter||Array.isArray(reason))&&<div style={{border:'1px solid #e0d0b0',overflow:'hidden',marginBottom:10}}>
        <Button variant="ghost" aria-expanded={settingOpen} aria-pressed={settingOpen} onClick={()=>setSettingOpen(v=>!v)} fullWidth trailingIcon={<span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:muted}}>{settingOpen?'▾':'▴'}</span>} style={{justifyContent:'space-between',padding:'9px 13px',background:swatch['#FAF8F4'],border:'none',borderRadius:0,WebkitTapHighlightColor:'transparent'}}>
          <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.inkMag,textTransform:'uppercase',letterSpacing:'0.06em'}}>Setting and Context</span>
        </Button>
        {settingOpen&&<div style={{padding:'12px 14px',borderTop:'1px solid #e0d0b0'}}>
          {/* Layout + historical character */}
          {(spatial?.layout||hist?.historicalCharacter)&&<div style={{display:'flex',gap:16,flexWrap:'wrap',marginBottom:8}}>
            {spatial?.layout&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),fontWeight:600,color:swatch.inkMag2,margin:0,flex:'1 1 140px'}}>{churchLineShown(spatial.layout, r)}</p>}
            {hist?.historicalCharacter&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),color:second,fontStyle:'italic',margin:0,flex:'1 1 120px'}}>{hist.historicalCharacter}</p>}
          </div>}
          {/* All quarters listed compactly */}
          {spatial?.quarters?.length>0&&<div style={{display:'flex',flexDirection:'column',gap:5,marginBottom:10}}>
            {spatial.quarters.map((q,i)=><div key={i} style={{display:'flex',gap:8,alignItems:'baseline'}}>
              <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:swatch.inkMag,flexShrink:0,minWidth:130}}>{q.name}</span>
              <span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:swatch.inkMag3}}>{q.location}</span>
              {/* The quarter's landmarks are raw catalogue keys (see OverviewTab's note). */}
              {q.landmarks?.length>0&&<span style={{fontSize:chromeFontSize(FS.xxs, isMobile),color:MUTED}}>{q.landmarks.slice(0,2).map(l=>institutionDisplayNameShownIn(l, r)).join(', ')}</span>}
            </div>)}
          </div>}
          {spatial?.tradeAccess&&<p style={{fontSize:proseFontSize(FS.xs, isMobile),color:second,margin:'0 0 6px',fontStyle:'italic'}}>Access: {spatial.tradeAccess}</p>}
          {Array.isArray(reason)&&reason.length>0&&<div>
            <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:second,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:4}}>Why This Settlement Exists</div>
            {reason.map((line,i)=><p key={i} style={{fontSize:FS.sm,color:swatch.inkMag2,lineHeight:1.5,paddingLeft:10,borderLeft:'2px solid #e0d0b0',margin:'0 0 4px'}}>{line}</p>)}
          </div>}
          {r.pressureSentence&&stresses.length>0&&<div style={{marginTop:10,background:swatch['#F7F0E4'],borderLeft:'3px solid #a0762a',padding:'7px 10px'}}>
            <p style={{fontSize:FS.sm,color:swatch['#3A2A10'],fontStyle:'italic',margin:0}}>{churchLineShown(r.pressureSentence, r)}</p>
          </div>}
        </div>}
      </div>}

      {/* ── INSTITUTIONS (categorized) ────────────────────────────────────── */}
      <div style={{border:'1px solid #e0d0b0',overflow:'hidden'}}>
        <button type="button" aria-expanded={instOpen} onClick={()=>setInstOpen(v=>!v)} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'9px 13px',background:instOpen?'#f0e8d8':'#f7f0e4',border:'none',cursor:'pointer',WebkitTapHighlightColor:'transparent'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <span style={{fontSize:chromeFontSize(FS.xs, isMobile),fontWeight:700,color:second,textTransform:'uppercase',letterSpacing:'0.06em'}}>Institutions</span>
            <span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:muted}}>{g.length} total</span>
          </div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            {catOrder.filter(c=>instByCat[c]?.length).map(c=>(
              <span key={c} style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:600,color:catColor(c),background:seenThrough(catColor(c), '15'),padding:'1px 6px'}}>{instByCat[c].length}</span>
            ))}
            <span style={{fontSize:chromeFontSize(FS.xs, isMobile),color:muted,marginLeft:4}}>{instOpen?'▾':'▴'}</span>
          </div>
        </button>
        {instOpen&&<div style={{padding:'10px 14px',borderTop:'1px solid #e0d0b0'}}>
          {catOrder.filter(cat=>instByCat[cat]?.length).map(cat=>(
            <div key={cat} style={{marginBottom:10}}>
              <div style={{fontSize:chromeFontSize(FS.xxs, isMobile),fontWeight:700,color:catColor(cat),marginBottom:5}}>{tokenCase(printedGroupingOf(cat))} ({instByCat[cat].length})</div>
              <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                {/* §934.13 — sorted and printed through the label seam; the anchor id below
                    keeps the RAW institution, because it is an identity, not a word. NAMES BUILD 1, unit 2: through the
                    door, so the A-to-Z order reads the name as this town prints it (N-8 point 4 (b)). */}
                {[...instByCat[cat]].sort((a,b)=>institutionDisplayNameShownIn(a, r).localeCompare(institutionDisplayNameShownIn(b, r))).map((inst,i)=>{
                  const srcColor=inst.source==='required'?gold:inst.source==='forced'?'#1b1408':inst.source==='auto-resolved'?'#2a3a7a':'#6b5340';
                  return <span id={entityAnchor('institution', inst)} key={i} style={{fontSize:chromeFontSize(FS.xs, isMobile),padding:'2px 8px',background:seenThrough(srcColor, '10'),border:`1px solid ${seenThrough(srcColor, '30')}`,color:ink,fontWeight:500,scrollMarginTop:ANCHOR_OFFSET}}>{institutionDisplayNameShownIn(inst, r)}</span>;
                })}
              </div>
            </div>
          ))}
        </div>}
      </div>

    </div>
  );
}

export default React.memo(SummaryTab);
// The crisis hook's {holder} is filled where it is read (the chair's ruling 4, HOOKS-UNDER-STRESS); the
// import sits here, not at the head, so the line-keyed prose-numerics register's rows above stay put.
import { crisisHookFor } from '../../domain/crisis/crisisHooks.js';
import { prosperityInCrisisLine } from '../../domain/display/prosperityInCrisis.js';
import { exportsAsPrinted } from '../../domain/display/tradeListDisplay.js'; // PDF-CURE MS-1 ROUTES (ruling (A)): the summary's exports are the list the page prints
import { scoresAsShown } from '../../domain/facts/beastsReadiness.js'; // P9b-2 (G68 (P1)): the Defense tile's mean reads the scores as printed; at the end, so no line-keyed row moves
import { npcGoalShownOf } from '../../domain/display/npcInteriorityRead.js'; // FAITH-CURE D-3b: a saved town's crossed goal half withheld; at the end, so no cited line moves
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 2, unit (ii): the one print step of "Defense"; at the end, so no line-keyed row moves
import { crisisStoryOf } from '../../domain/crisis/crisisStory.js'; // R1 CRISIS
