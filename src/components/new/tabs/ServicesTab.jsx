import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../../../store/index.js';
import { entityIdFor, serviceEntityOf } from '../../../domain/dossier/entityLinks.js';
import { FS, MUTED, swatch } from '../../theme.js';
import IconButton from '../../primitives/IconButton.jsx';
import { sans } from '../Primitives';
import {Ts, J0} from '../tabConstants';
import { tokenCase } from '../labelLadder.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../../design/proseScale.js';
import {computeChainSets, computeChainDepthMap} from '../tabHelpers';
import EconomyFreshnessNote from '../EconomyFreshnessNote.jsx';
import {ServiceItem, serviceImpactReason} from '../serviceComponents';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { servicesShownOf } from '../../../domain/display/townOffers.js';
import {NarrativeNote} from '../NarrativeNote';
import { economyDeskRead } from '../economyDeskRead.js';
import { DeskLines } from './EconomicsGlance.jsx'; // the shared position renderer (see its docblock)
import { impairedInstitutionOf } from '../deskHostArgs.js';
import { edged } from '../../../design/edgedBox.js';
import InfoPill from '../../primitives/InfoPill.jsx';
import { SECTION_HELP } from '../../../copy/sectionHelp.js';
import { FLUSH, FLUSH_RULED, FLUSH_STACK } from '../../../design/flush.js';
import { stoppingCrisesOf, rowStoppedBy, rowShortOf, rowMarkText, markedDescription, ordinaryTimesLine, setsWithMarkedHousesWorse } from '../../../domain/display/crisisStoppedRow.js';

/**
 * ⛔ DS-SUP-3'S POSITION, BOUND ONCE AND SPELLED ONCE.
 *
 * The mount registry's reachability arm counts this id as a WHOLE STRING LITERAL under
 * `src/components` and refuses a position named twice — a second spelling reads as a
 * second position for one block. This tab now draws the position at TWO PLACES (the
 * catalog paragraph, and the impaired house's own row), which is one position rendered
 * where each of its two lenses belongs, so the id is a const and the sites reference it.
 */
const CATALOG_MOUNT = 'services.catalogStanding';

/**
 * ⭐ THE CATEGORY'S RENDER ORDER, HOISTED, because two readers need the same answer.
 *
 * The list below is sorted impaired-first then by name, and the DS-SUP-3 join has to know
 * which row comes FIRST for the named house — so the comparator cannot stay inline in the
 * render. A second, quietly different copy is the fork this estate names by hand every
 * time it finds one.
 *
 * @param {Set<string>} impaired @param {Set<string>} degraded
 * @returns {(a: unknown, b: unknown) => number}
 */
function serviceOrder(impaired, degraded) {
  const rank = (svc) => {
    const name = typeof svc === 'string' ? svc : svc?.name || '';
    const inst = typeof svc === 'object' ? svc?.institution || '' : '';
    return (impaired.has(name) || impaired.has(inst)) ? 2
      : (degraded.has(name) || degraded.has(inst)) ? 1 : 0;
  };
  return (a, b) => {
    const diff = rank(b) - rank(a);
    if (diff !== 0) return diff;
    const na = typeof a === 'string' ? a : a?.name || '';
    const nb = typeof b === 'string' ? b : b?.name || '';
    return na.localeCompare(nb);
  };
}

/** The institution a service entry names, or '' — the one spelling of that read. */
const institutionOf = (svc) => (typeof svc === 'object' ? svc?.institution || '' : '');

/**
 * Service -> chain depth lookup from the active chains, keyed by the lower-cased processing
 * institution. Hoisted verbatim from the tab body (BUILD-W2-SEARCH U2, no behaviour change) so
 * the dossier search hands a ServiceItem the same `chainDepth` this tab does.
 * @param {object} settlement
 * @returns {Map<string, number>}
 */
export function serviceChainDepthMap(settlement) {
  const chainDepthMap = computeChainDepthMap(settlement);
  // Build service → chain depth lookup from active chains
  const serviceChainDepth = new Map();
  (settlement?.economicState?.activeChains||[]).forEach(chain => {
    const depth = chainDepthMap.get(chain.chainId) || 1;
    (chain.processingInstitutions||[]).forEach(inst => {
      const key = inst.toLowerCase();
      if (!serviceChainDepth.has(key) || serviceChainDepth.get(key) < depth) {
        serviceChainDepth.set(key, depth);
      }
    });
  });
  return serviceChainDepth;
}

/**
 * @param {object} props
 * @param {object} props.services
 * @param {object} props.settlement
 * @param {object} [props.narrativeNote]
 * @param {boolean} [props.publicDossier] §885.3 — a free, anonymous gallery viewer draws no
 *   corpus prose. Threaded from OutputContainer and answered inside economyDeskRead.
 * @param {boolean} [props.playerView] the desk audience, the PowerTab term exactly.
 */
export function ServicesTab({ services: storedServices, settlement, narrativeNote, publicDossier = false, playerView = false}) {
  // BH: the rows a town offers because it holds the house that sells them, added at print on the
  // owner's own page only (a shared or players' page is handed the stored rows).
  const services = useMemo(() => servicesShownOf(settlement,
    { audience: publicDossier || playerView ? 'player' : 'owner', stored: storedServices }), [storedServices, settlement, publicDossier, playerView]);
  const [search, setSearch] = useState('');
  const [openCats, setOpenCats] = useState({});
  const tier = settlement?.tier || 'town';
  // `mobile` drives the phone layout AND the phone prose floor: the tab's two
  // reading sentences (the search miss, the absence note) take the floor below the
  // breakpoint. Counts and category headers are glanced at and keep their own steps.
  const mobile = useIsMobile();
  // X-35: a service door from the Institutions tab stamps the store's focused entity; the row
  // scrolls itself (ServiceItem's focus effect), but a row inside a category the reader has
  // FOLDED cannot be seen, so the category opens first. A store SUBSCRIPTION rather than a
  // render read: the tab re-renders for nothing when a person or a house is focused, and the
  // open state moves only in the callback (the external-system shape the hooks rule asks for).
  // Only a folded category moves: the default is open. A tab mounted AFTER the stamp needs
  // nothing — its categories are open by default.
  useEffect(() => useStore.subscribe((state, prev) => {
    const focused = state.focusedEntity;
    if (!focused || focused === prev.focusedEntity) return;
    const id = String(focused.id || '');
    if (!id.startsWith('service.')) return;
    for (const [cat, list] of Object.entries(services || {})) {
      if ((list || []).some((svc) => entityIdFor('service', serviceEntityOf(svc)) === id)) {
        setOpenCats((cur) => (cur[cat] === false ? { ...cur, [cat]: true } : cur));
        return;
      }
    }
  }), [services]);
  const hasServices = services && Object.values(services).some(v => v?.length > 0);

  if (!hasServices) return (
    <div style={{padding:32,textAlign:'center',color:MUTED,fontSize:FS.md}}>Generate a settlement to see available services.</div>
  );

  // Chain impairment
  // BAR6-MARKS (8a.mild): the row's state word prints the leaf's worse state (`setsWithMarkedHousesWorse`)
  const {tradeDeps, impaired, degraded, vulnerable, vulnerableNeeds, depReasons} = setsWithMarkedHousesWorse(settlement, computeChainSets(settlement));
  const serviceChainDepth = serviceChainDepthMap(settlement);

  // Build flat list for search
  const allServices = [];
  Object.entries(services||{}).forEach(([cat, list]) => {
    (list||[]).forEach(svc => {
      const name = typeof svc === 'string' ? svc : svc.name || '';
      const desc = typeof svc === 'object' ? (svc.desc || '') : '';
      const inst = typeof svc === 'object' ? (svc.institution || '') : '';
      allServices.push({ cat, svc, name, desc, inst, text: `${name} ${desc} ${inst}`.toLowerCase() });
    });
  });

  // TAIL-SERVICES (the chair's ruling S1, 2026-11-14): under a siege, an outbreak or a famine a row that lives on what
  // the crisis stops is MARKED before its description (which stays the description of ordinary times), and the tab
  // says so once at its head. The one leaf decides (domain/display/crisisStoppedRow.js); a calm town marks nothing.
  const crises = stoppingCrisesOf(settlement);
  // TAIL-SERVICES-2 (ruling S5, 2026-11-15): the same leaf's second cause: a row its house makes from an input the page
  // says never reaches that house is marked short of it, and the head says once what such a row is.
  const stoppedBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowStoppedBy(settlement, 'service', s.svc, crises) : null]));
  const shortBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowShortOf(settlement, 'service', s.svc) : null]));
  const shown = (svc) => {
    if (!stoppedBy.get(svc) && !shortBy.get(svc)) return svc;
    return { ...svc, desc: markedDescription(rowMarkText(settlement, 'service', svc, crises), svc.desc) };
  };
  const ordinaryLine = ordinaryTimesLine([...stoppedBy.values()].filter(Boolean), [...shortBy.values()]); // LEFT-MARKS M3: the leaf reads a venture's mark as no short mark
  const query = search.trim().toLowerCase();
  const searchResults = query ? allServices.filter(s => s.text.includes(query)) : null;
  const missing = (J0[tier] || []).filter(k => !services?.[k]?.length);
  const hasCustom = allServices.some(s => typeof s.svc === 'object' && (s.svc.custom === true || s.svc.source === 'custom'));

  // Per-category impairment counts
  const catStats = {};
  Object.entries(services||{}).forEach(([cat, list]) => {
    let imp = 0, deg = 0, vul = 0;
    (list||[]).forEach(svc => {
      const name = typeof svc === 'string' ? svc : svc.name || '';
      const inst = typeof svc === 'object' ? (svc.institution || '') : '';
      if (impaired.has(name)||impaired.has(inst)) imp++;
      else if (degraded.has(name)||degraded.has(inst)) deg++;
      else if (vulnerable.has(name)||vulnerable.has(inst)) vul++;
    });
    catStats[cat] = { total: list?.length || 0, imp, deg, vul };
  });

  // Category display order: strictly alphabetical — impairment is shown on each card
  const catOrder = Object.keys(services||{}).filter(k => services[k]?.length).sort((a,b) => a.localeCompare(b));
  // THE ONE IMPAIRED HOUSE THE DESK MAY NAME (DS-SUP-3's second lens). Taken from THIS
  // tab's own impairment sets rather than re-derived in the desk: the chips above and the
  // sentence below must never disagree about which house is short. A CATEGORY THAT IS
  // PRESENT is the pool's own condition, so the search runs over the rendered categories;
  // the order is by CODEPOINT (never localeCompare — THE PROMISE is cross-device stability)
  // so the same settlement names the same house on every machine.
  // The search is deskHostArgs.js's, shared with the public prose composer (SW-B7b).
  const impairedInstitution = impairedInstitutionOf(services, impaired);
  const deskProse = economyDeskRead(settlement, { publicDossier, playerView, publicSite: 'economy:services', tier: settlement?.tier, impairedInstitution });
  // ⭐ THE ROW DS-SUP-3'S SECOND LENS IS ABOUT (owner order 2026-09-19, the Defense idiom
  // applied here). That lens names `{institution}` — ONE house, by name — and it printed in
  // the catalog paragraph at the top of the tab, a screen and a half above the row that
  // house's service sits on. A reader had to pair a sentence to a row by searching for a
  // name. It now renders UNDER that row, in the town's own voice, exactly as
  // `defense.threatAssessment` renders under the bar it is about.
  //
  // ⚠ THE JOIN IS BY INSTITUTION AND IT RESOLVES TO EXACTLY ONE ROW. A house may supply
  // several services in several categories, and the sentence is about the HOUSE, so it is
  // said once: at the first row, in the tab's OWN render order (catOrder, then
  // `serviceOrder`), whose institution is the named one. A house with no rendered row at all
  // draws nothing here rather than the wrong row's sentence — `impairedInstitution` is built
  // from these same lists, so that case is the empty one.
  const impairedRow = (() => {
    if (!impairedInstitution) return null;
    const cmp = serviceOrder(impaired, degraded);
    for (const cat of catOrder) {
      const hit = [...(services[cat] || [])].sort(cmp)
        .find((svc) => institutionOf(svc) === impairedInstitution);
      if (hit) return { cat, svc: hit };
    }
    return null;
  })();

  const toggleCat = (cat) => setOpenCats(prev => ({...prev, [cat]: prev[cat] !== false ? false : true}));
  const isOpen = (cat) => openCats[cat] !== false; // default open

  // X-50 (BOILERPLATE ONCE; the soak dry run's R2): generation gives every trade dependency of a
  // settlement the same impact sentence (economicState.js :: generateEconomicState), so every
  // impaired row printed it — "No trade access: running on existing stockpiles only." once per
  // severed chain. TRIM-2's Economics pattern: each distinct impact prints on the FIRST row that
  // carries it, in this tab's own render order (catOrder over the open categories, then
  // `serviceOrder`), followed by the chains it covers; every row keeps its own "Needs {resource}".
  // An impact only one row carries is printed as before.
  const impactPlan = (() => {
    const groups = new Map(); // impact -> rows that carry it, in render order
    const cmp = serviceOrder(impaired, degraded);
    for (const cat of catOrder) {
      if (!isOpen(cat)) continue;
      for (const svc of [...(services[cat] || [])].sort(cmp)) {
        const reason = serviceImpactReason(svc, { impaired, degraded, depReasons });
        if (!reason?.impact) continue;
        if (!groups.has(reason.impact)) groups.set(reason.impact, []);
        groups.get(reason.impact).push({ svc, reason });
      }
    }
    const plan = new Map(); // svc -> { impactShown, impactCovers }
    for (const rows of groups.values()) {
      if (rows.length < 2) continue;
      const covers = [...new Set(rows.map(({ reason }) => resourceDisplayName(reason.resource)).filter(Boolean))];
      rows.forEach(({ svc }, i) => plan.set(svc, i === 0 ? { impactShown: false, impactCovers: covers } : { impactShown: true, impactCovers: null }));
    }
    return plan;
  })();

  return (
    <div style={{...sans}}>
      <NarrativeNote note={narrativeNote} />

      {/* ── HEADER STRIP ────────────────────────────────────────────────── */}
      <div style={{background:'linear-gradient(to right,#f5ede0,#ede3cc)',border:'1px solid #c8b89a',padding:'10px 14px',display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',...FLUSH}}>
        <div style={{flex:1,minWidth:0,display:'flex',alignItems:'center',gap:8}}>
          {/* THE COUNT LINE IS GONE (X-38/X-42, the owner, 2026-11-02: no sentence about the page).
              The strip carries the page's ? pill and the custom marker, nothing else. */}
          <InfoPill text={SECTION_HELP.services} />
          {hasCustom&&<span style={{fontSize:FS.sm,color:MUTED}}>custom content</span>}
        </div>
        {/* RS-15/RS-16 (chair rulings 2026-10-30): this strip is ONE line. The impaired,
            reduced and missing chips and "✓ No impairments" are cut: impairment is said on
            each row's pill and its category header badge, an absence once, in the
            Not-available line below. The footer that repeated this line is cut too; its
            "custom" marker lives here. */}
      </div>

      {ordinaryLine && (
        <div data-testid="services-ordinary-times" style={{padding:'6px 14px',fontSize:proseFontSize(FS.sm,mobile),color:swatch['#5A3A10'],fontStyle:'italic',...FLUSH}}>{ordinaryLine}</div>
      )}
      {/* ── SEARCH ──────────────────────────────────────────────────────── */}
      <div style={FLUSH_RULED}>
        <div style={{position:'relative'}}>
          <span style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',display:'inline-flex',color:MUTED,pointerEvents:'none'}}><Search size={15}/></span>
          <input value={search} onChange={e=>setSearch(e.target.value)}
            aria-label="Search services"
            // The four-example placeholder is cut off mid-word on a phone
            // ('…"horse", "fenc'), which reads as a rendering fault rather than a
            // hint. Two examples fit a 375px field; the accessible name above is
            // the same on both, so nothing is lost to a screen reader.
            placeholder={mobile
              ? 'Search services, "healing", "horse"…'
              : 'Search services, "healing", "horse", "fence", "wizard"…'}
            style={{width:'100%',padding:'9px 32px',border:'1px solid #c8b89a',fontSize:FS.md,fontFamily:'Nunito,sans-serif',color:swatch.inkMag,background:swatch['#FAF8F4'],boxSizing:'border-box'}}/>
          {search&&<span style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',display:'inline-flex'}}><IconButton Icon={X} label="Clear search" onClick={()=>setSearch('')} tone="ghost" size="sm" /></span>}
        </div>

        {searchResults !== null && (
          <div style={{marginTop:8}}>
            {searchResults.length === 0
              ? <div style={{background:swatch['#FAF8F4'],border:'1px solid #e8c0c0',borderLeft:'3px solid #8b1a1a',padding:'10px 14px',fontSize:proseFontSize(FS.md,mobile),color:swatch['#5A1A1A']}}>
                  <strong>Not available.</strong>
                  {missing.length>0&&<span style={{color:swatch.inkMag3}}> Missing categories: {missing.map(k=>Ts[k]?.label).filter(Boolean).join(', ')}.</span>}
                </div>
              : <div style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',borderLeft:'3px solid #c8b89a',padding:'10px 14px'}}>
                  <div style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:8}}>✓ {searchResults.length} result{searchResults.length!==1?'s':''} found</div>
                  {searchResults.map((r,i)=>(
                    <div key={i} style={{marginBottom:6}}>
                      <ServiceItem svc={shown(r.svc)} accent={Ts[r.cat]?.accent||'#1a5a28'} isCriminal={r.cat==='criminal'} tradeDeps={tradeDeps} impaired={impaired} degraded={degraded} vulnerable={vulnerable} vulnerableNeeds={vulnerableNeeds} depReasons={depReasons} settlement={settlement} chainDepth={serviceChainDepth.get((typeof r.svc==='string'?r.svc:r.svc?.institution||'').toLowerCase())} audience={publicDossier ? 'reader' : 'owner'}/>
                      <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:MUTED,marginLeft:20,display:'block',marginTop:1}}>{Ts[r.cat]?.label}</span>
                    </div>
                  ))}
                </div>
            }
          </div>
        )}
      </div>

      {!query && <>

        {/* ── THE CATALOG AND ITS ABSENCE, SAID ONCE (RS-15, chair ruling 2026-10-30) ──
            The Not-available line is the one home of an absence (the header chip, the
            Category Status grid and its "not available" cards are cut, RS-15/RS-17). DS-SUP-3
            lens A (services.catalogStanding) sits directly UNDER it (the block law, X-16:
            prose never above the fact it explains), so the sentence and the datum it bands
            are read together (R3 coupling).
            Lens A speaks ONLY when the catalog is incomplete (RS-15). That gate is the desk's
            (economyStateProse.js :: catalogStanding), not this file's, because print weaves the
            same position (lens A + lens B, printProse.js) and must fall silent with the screen.
            ⛔ Lens B is not here: it names one house and renders under that house's own row
            below (owner order 2026-09-19). */}
        {missing.length > 0 && (
          <div style={{background:swatch['#F0E4C0'],border:'1px solid #e0c080',borderLeft:'3px solid #b8860b',padding:'9px 14px',fontSize:proseFontSize(FS.sm,mobile),color:swatch['#5A3A10'],...FLUSH}}>
            <strong>Not available for a {tier}:</strong> {missing.map(k=>Ts[k]?.label).filter(Boolean).join(', ')}.
          </div>
        )}
        <DeskLines mount={CATALOG_MOUNT} settlementName={settlement?.name} tier={settlement?.tier} rungs={[deskProse.catalogStanding]} />

        {/* ── SERVICE CATEGORIES ───────────────────────────────────────────── */}
        <div style={FLUSH_STACK}>
          {catOrder.map(cat => {
            const list = services[cat];
            if (!list?.length) return null;
            const meta = Ts[cat] || {label:cat,accent:'#6b5340'};
            const cs = catStats[cat];
            const isCriminal = cat === 'criminal';
            const open = isOpen(cat);
            const hasImp = cs.imp > 0;
            const hasDeg = cs.deg > 0;
            const accentColor = hasImp?'#c0392b':hasDeg?'#b8860b':meta.accent;

            return (
              <div key={cat} id={'svc-cat-'+cat} style={{
                background: isCriminal?'#1a0a0a':`${meta.accent}08`,
                ...edged(`1px solid ${isCriminal?'#4a1a1a':`${meta.accent}28`}`,`3px solid ${accentColor}`),
                overflow:'hidden', ...FLUSH,
              }}>
                {/* Category toggle — bespoke: full-width header row with left-aligned
                    label/count, conditional impairment badges, an auto-pushed
                    chevron, and an open-state-dependent bottom border. The Button
                    primitive centers content and can't express this layout, so it
                    stays raw (this file remains in the raw-button baseline). */}
                <button type="button" onClick={()=>toggleCat(cat)} style={{
                  width:'100%',display:'flex',alignItems:'center',gap:8,
                  padding:'10px 14px',background:'transparent',border:'none',
                  borderBottom:open?`1px solid ${isCriminal?'#3a1a1a':`${meta.accent}20`}`:'none',
                  cursor:'pointer',textAlign:'left',WebkitTapHighlightColor:'transparent'
                }}>
                  {/* A GROUP HEADER NESTED INSIDE THE CARD, not the card's eyebrow — the rule
                      DefenseSecurity's pair already set: "ARMED FORCES & FORTIFICATIONS" keeps
                      its capitals and "Standing forces" beneath it does not. This header and its
                      badge are where a category's impairment is said (RS-16). */}
                  <span style={{fontSize:FS.sm,fontWeight:800,color:isCriminal?'#c06060':accentColor}}>{tokenCase(meta.label)}</span>
                  <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:isCriminal?'#8a5050':'#9c8068'}}>({cs.total})</span>
                  {hasImp&&<span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch['#7A1A1A'],background:swatch['#F4DEDE'],border:'1px solid #d8c8a8',padding:'1px 5px',marginLeft:2}}>{cs.imp} disrupted</span>}
                  {!hasImp&&hasDeg&&<span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch['#7A3A00'],background:swatch['#FBEAD0'],border:'1px solid #e0c080',padding:'1px 5px',marginLeft:2}}>{cs.deg} reduced</span>}
                  <span style={{fontSize:chromeFontSize(FS.xxs, mobile),color:isCriminal?'#8a5050':'#9c8068',marginLeft:'auto'}}>{open?'▲':'▼'}</span>
                </button>

                {open && <div style={{padding:'10px 14px'}}>
                  <div style={{display:'flex',flexDirection:'column',gap:6}}>
                    {/* The comparator is `serviceOrder` at module scope — the DS-SUP-3 join
                        above resolves the first impaired-house row through the SAME function,
                        so the sentence cannot land under a row the list did not put first. */}
                    {[...list].sort(serviceOrder(impaired, degraded)).map((svc,i)=>(
                      <React.Fragment key={i}>
                        <ServiceItem svc={shown(svc)} accent={meta.accent} isCriminal={isCriminal}
                          tradeDeps={tradeDeps} impaired={impaired} degraded={degraded} vulnerable={vulnerable} vulnerableNeeds={vulnerableNeeds} depReasons={depReasons} settlement={settlement} chainDepth={serviceChainDepth.get((typeof svc==='string'?svc:svc?.institution||'').toLowerCase())}
                          impactShown={impactPlan.get(svc)?.impactShown || false} impactCovers={impactPlan.get(svc)?.impactCovers || null} audience={publicDossier ? 'reader' : 'owner'}/>
                        {/* ── DS-SUP-3's SECOND LENS, UNDER THE ROW IT NAMES ──────────────
                            The Defense idiom exactly (DefenseTab's `threatSentenceFor`): the
                            sentence sits in the list, under the row, OUTSIDE any control — the
                            row above is a plain card and the category's own toggle is its
                            header, so nothing here lengthens a button's accessible name and
                            nothing is folded away. A silent corpus renders nothing (R-DST-K);
                            the row, its status pill and its chain chip are untouched either
                            way. */}
                        {deskProse.impairedService && impairedRow && impairedRow.cat === cat && impairedRow.svc === svc && (
                          <div data-testid="services-impaired-house-line">
                            <DeskLines mount={CATALOG_MOUNT} settlementName={settlement?.name}
                              tier={settlement?.tier} rungs={[deskProse.impairedService]} />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>}
              </div>
            );
          })}
        </div>

      </>}

      {/* ── ECONOMY FRESHNESS (R-3 declaration, R-4 shared leaf) — the honest
          stale-window note: applied events are not re-derived into this catalog
          until the next full survey. Conditional on the reconciliationLog detector;
          absent trail ⇒ byte-identical tab. 'catalog' is the services wording of
          the one shared sentence pair (domain/display/economyFreshness.js).
          CAMPAIGN-ONLY, so it closes the page (the block law, X-16 rung 6). */}
      <EconomyFreshnessNote settlement={settlement} variant="catalog" />
    </div>
  );
}

export default React.memo(ServicesTab);
