import { useState, useMemo, useDeferredValue } from 'react';
import {INSTITUTION_SERVICES} from '../data/tradeGoodsData';
import ControlsStrip from './ControlsStrip.jsx';
import { GOLD, GOLD_SOFT, INK, MUTED, SECOND, sans, FS, CARD_HDR, swatch } from './theme.js';
import Button from './primitives/Button.jsx';
import EmptyState from './primitives/EmptyState.jsx';
import { useStore } from '../store/index.js';
import { selectTierForGrid, selectCurrentCatalog } from '../store/selectors.js';
import { classifyService } from '../generators/services/serviceClassifier.js';
// RS-20: the generator's own resolver (exact key -> LOCALE_SERVICE_OVERRIDES -> fuzzy). The
// panel used a fuzzy-only copy that put 29 of 268 live institution names on a different menu,
// so a toggle keyed by that menu never reached the generator.
import { resolveServiceCatalogKey } from '../generators/services/institutionServices.js';
import { serviceLabel } from '../domain/display/servicesDisplay.js';

// Card-click cycle: allow → force → exclude → allow
function ServiceCard({ svcName, def, toggled, onCycle, categoryLabel }) {
  const { _allow, force, forceExclude } = toggled;
  const isForced   = force && !forceExclude;
  const isExcluded = forceExclude;
  const _isAllowed  = !isForced && !isExcluded;

  const bg         = isForced ? GOLD_SOFT : swatch['#FAF6EF'];
  const borderLeft = `3px solid ${isForced ? GOLD : 'transparent'}`;
  const labelText  = isForced ? '● Forced' : isExcluded ? '✕ Excluded' : '○ Allow';
  // Forced reads in three channels (gold ● glyph + GOLD color + 700 weight),
  // matching the ○/✕ glyph pattern of the other two states; the prior label
  // carried a stray leading space and no glyph.
  const labelColor = isForced ? GOLD : MUTED;

  return (
    <div onClick={onCycle} role="button" tabIndex={0} className="svc-card-row"
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCycle(); } }} style={{
      display:'flex', alignItems:'flex-start', gap:8,
      padding:'6px 12px 6px 10px',
      background:bg, borderLeft, borderBottom:`1px solid ${swatch['#F0E8D8']}`,
      cursor:'pointer', userSelect:'none', WebkitTapHighlightColor:'transparent',
       transition:'background 0.1s',
    }}>
      <div style={{flex:1, minWidth:0}}>
        <div style={{display:'flex', alignItems:'center', gap:6, flexWrap:'wrap'}}>
          <span style={{fontWeight:600, fontSize:FS.sm, color:isExcluded?MUTED:INK, textDecoration:isExcluded?'line-through':'none'}}>{svcName}</span>
          {/* RS-20: the category the service files under, so a forced service's home is
              visible before it lands in the dossier. */}
          {categoryLabel&&<span style={{fontSize:FS.xxs,color:MUTED}}>{categoryLabel}</span>}
          {def.requiredInstitution&&<span style={{fontSize:FS.xxs,color:MUTED,fontStyle:'italic'}}>needs {def.requiredInstitution}</span>}
        </div>
        {def.desc&&<p style={{fontSize:FS.xs,color:SECOND,lineHeight:1.3,margin:'1px 0 0'}}>{def.desc}</p>}
      </div>
      <span style={{fontSize:FS.micro,fontWeight:700,color:labelColor,flexShrink:0,marginTop:2,letterSpacing:'0.03em'}}>{labelText}</span>
    </div>
  );
}

// The panel's groups and the query half of its filter, each moved verbatim out of the panel (SITE-PAGE CREATE L, commit
// 2a) so the one search of Create's section counts a shut fold's matches by the panel's own rule; the panel uses them
// itself (the pill half of its filter stays where it is).
export function instServiceMapOf(currentCatalog) {
  const map = {};
  Object.values(currentCatalog).forEach(cat => {
    Object.keys(cat).forEach(instName => {
      const svcKey = resolveServiceCatalogKey(instName);
      // A house with an EMPTY menu (a Water source, a Sewage system) has nothing to toggle.
      if (!svcKey || !INSTITUTION_SERVICES[svcKey] || !Object.keys(INSTITUTION_SERVICES[svcKey]).length) return;
      if (!map[svcKey]) map[svcKey] = { catalogNames:[], services:INSTITUTION_SERVICES[svcKey] };
      if (!map[svcKey].catalogNames.includes(instName)) map[svcKey].catalogNames.push(instName);
    });
  });
  return map;
}

export function servicesMatching(instServiceMap, search) {
  return (
    search
    ? Object.fromEntries(Object.entries(instServiceMap).filter(([key, {services}]) =>
        key.toLowerCase().includes(search.toLowerCase()) ||
        Object.entries(services).some(([n,d]) => n.toLowerCase().includes(search.toLowerCase()) || (d.desc||'').toLowerCase().includes(search.toLowerCase()))
      ))
    : instServiceMap
  );
}

// How many groups the panel shows for a text, its pills at "All" (the fold's count while the section's search stands).
export function useServicesMatchCount(query) {
  const currentCatalog = useStore(selectCurrentCatalog);
  const instServiceMap = useMemo(() => instServiceMapOf(currentCatalog), [currentCatalog]);
  return Object.keys(servicesMatching(instServiceMap, query)).length;
}

export default function ServicesTogglePanel({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const currentCatalog = useStore(selectCurrentCatalog);
  const servicesToggles = useStore(s => s.servicesToggles);
  const onServiceToggle = useStore(s => s.toggleService);
  const bulkSetServices = useStore(s => s.bulkSetServices);
  const [expanded, setExpanded] = useState({});
  // The text is the section's one search (SITE-PAGE CREATE M, commit 2b), read in place of a box of the panel's own.
  const search = query;
  const [filterMode, setFilterMode] = useState('all');
  // SITE-PAGE CREATE O, commit 4: while a text stands every house drawn holds a match and stands open, unless a person's
  // hand (a press, Expand All, Collapse All) shut it while the text stands; those choices live here, apart from
  // `expanded`, and are forgotten when the text empties, so every house returns to how it stood before the text.
  const [handOpen, setHandOpen] = useState({});
  const [searching, setSearching] = useState(!!search);
  if (searching !== !!search) { setSearching(!!search); setHandOpen({}); }
  const handAll = (open) => setHandOpen((h) => ({ ...h, ...Object.fromEntries(Object.keys(filtered).map((k) => [k, open])) }));

  const instServiceMap = useMemo(() => instServiceMapOf(currentCatalog), [currentCatalog]);
  // SITE-PAGE CREATE P (the chair's E-16 point 3): every key's echo comes first. The houses drawn follow the text at
  // once, shut; the text OPENS them a render later, by React's deferred value (an empty text when the panel mounts),
  // and only a house the settled text also matches: a text the field no longer holds opens nothing.
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => new Set(settled ? Object.keys(servicesMatching(instServiceMap, settled)) : []), [instServiceMap, settled]);

  const toggleKey = (instName, svcName) => `${instName}_service_${svcName}`;

  const getToggle = (catalogName, svcKey, svcName, def) => {
    const k1 = toggleKey(catalogName, svcName);
    const k2 = toggleKey(svcKey, svcName);
    const val = servicesToggles[k1] ?? servicesToggles[k2];
    if (val==null) return { allow: def.on!==false, force: false, forceExclude: false };
    if (typeof val==='object') return { allow: val.allow??true, force: val.force??false, forceExclude: val.forceExclude??false };
    return { allow: !!val, force: false, forceExclude: false };
  };

  // Cycle: allow → force → exclude → allow
  // Toggles are keyed by the catalog key (svcKey), NOT the display institution
  // name. Multiple generated institutions can fuzzy-match the same svcKey and be
  // grouped under one row; the generator resolves each institution's override
  // against `${resolvedKey}_service_${name}` (its keyToggleKey), so keying by
  // svcKey applies the toggle to every grouped institution — not just
  // catalogNames[0]. (getToggle still reads the svcKey-keyed value via k2.)
  const cycleService = (catalogName, svcKey, svcName, def) => {
    const cur = getToggle(catalogName, svcKey, svcName, def);
    let next;
    if (cur.forceExclude)       next = { allow:true,  force:false, forceExclude:false }; // exclude → allow
    else if (cur.force)         next = { allow:false, force:false, forceExclude:true  }; // force   → exclude
    else                        next = { allow:true,  force:true,  forceExclude:false }; // allow   → force
    onServiceToggle(toggleKey(svcKey, svcName), next);
  };

  // Bulk operations — one store action owns the write for the whole grid, the way
  // InstitutionalGrid routes its strip through bulkSetInstitutions. The key list is
  // the SAME `${svcKey}_service_${svcName}` spelling cycleService writes, so a bulk
  // press and a card click land on the same entries.
  const bulkKeys = useMemo(
    () => Object.entries(instServiceMap).flatMap(([svcKey, {services}]) =>
      Object.keys(services).map(svcName => `${svcKey}_service_${svcName}`)),
    [instServiceMap],
  );
  const bulkForce = () => bulkSetServices('force', bulkKeys);
  const bulkExclude = () => bulkSetServices('exclude', bulkKeys);

  const totals = useMemo(() => {
    let total=0, on=0, forced=0, excluded=0;
    Object.entries(instServiceMap).forEach(([svcKey, {catalogNames, services}]) => {
      const catName = catalogNames[0] || svcKey;
      Object.entries(services).forEach(([svcName, def]) => {
        total++;
        const t = getToggle(catName, svcKey, svcName, def);
        if (t.forceExclude) excluded++;
        else if (t.force) forced++;
        else if (t.allow) on++;
      });
    });
    return { total, on, forced, excluded };
    // getToggle is a closure over servicesToggles (already in deps) — its
    // identity changes every render but its behavior only changes when
    // servicesToggles does. Adding it to deps would bust the memo on
    // every render, defeating the purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instServiceMap, servicesToggles]);

  const filtered = Object.fromEntries(Object.entries(
    servicesMatching(instServiceMap, search)
  ).filter(([svcKey, {catalogNames, services}]) => {
    if (filterMode === 'all') return true;
    const catName = catalogNames[0] || svcKey;
    const svcEntries = Object.entries(services);
    if (filterMode === 'forced') return svcEntries.some(([n,d]) => getToggle(catName,svcKey,n,d).force);
    if (filterMode === 'excluded') return svcEntries.some(([n,d]) => getToggle(catName,svcKey,n,d).forceExclude);
    return true;
  }));

  if (Object.keys(instServiceMap).length === 0) {
    return (
      <EmptyState
        heading="No services at this size."
        body="Larger settlements sustain more trades. Raise the size, or widen the filters above, and the services return to the roster."
      />
    );
  }

  return (
    <div>
      {/* role=button rows have no default ring; give keyboard focus a perceivable
          outline without forcing a 44px target (dense-scan rationale). */}
      <style>{`.svc-card-row:focus-visible{outline:2px solid ${GOLD};outline-offset:-2px;}`}</style>
      <ControlsStrip
        onForceAll={bulkForce}
        onReset={() => bulkSetServices('reset')}
        onExcludeAll={bulkExclude}
        onExpandAll={() => (search ? handAll(true) : setExpanded(Object.fromEntries(Object.keys(filtered).map(k=>[k,true]))))}
        onCollapseAll={() => (search ? handAll(false) : setExpanded({}))}
        forcedCount={totals.forced}
        excludedCount={totals.excluded}
        filterMode={filterMode}
        setFilterMode={setFilterMode}
        tier={tier}
      />

      {/* Institution groups */}
      <div>
        {Object.keys(filtered).length === 0 && search
          ? <div style={{padding:16, textAlign:'center', color:MUTED, fontSize:FS.sm, fontStyle:'italic'}}>No services match "{search}"</div>
          : Object.entries(filtered).sort(([a],[b]) => a.localeCompare(b)).map(([svcKey, {catalogNames, services}]) => {
              const isOpen = search ? (handOpen[svcKey] ?? openedBy.has(svcKey)) : !!expanded[svcKey];
              const catName = catalogNames[0] || svcKey;
              const svcEntries = Object.entries(services);
              const forcedCount = svcEntries.filter(([n,d]) => getToggle(catName,svcKey,n,d).force).length;
              const allowedCount = svcEntries.filter(([n,d]) => { const t=getToggle(catName,svcKey,n,d); return t.allow&&!t.force; }).length;

              return (
                <div key={svcKey} style={{borderBottom:`1px solid ${swatch['#E8DCC8']}`}}>
                  <Button variant="ghost" size="sm" fullWidth
                    aria-expanded={isOpen} aria-label={`${catName} services, ${isOpen ? 'collapse' : 'expand'}`}
                    onClick={()=>(search ? setHandOpen(h=>({...h,[svcKey]:!isOpen})) : setExpanded(e=>({...e,[svcKey]:!e[svcKey]})))}
                    style={{display:'flex', alignItems:'center', gap:8, padding:'7px 12px',
                      background: isOpen ? swatch['#F0EAD8'] : CARD_HDR,
                      borderRadius:0, borderTop:`1px solid ${swatch['#E0D0B0']}`,
                      justifyContent:'flex-start', whiteSpace:'normal', textAlign:'left', fontWeight:700,
                      fontFamily:sans, WebkitTapHighlightColor:'transparent',
                    }}>
                    <span style={{flex:1, display:'flex', alignItems:'center', gap:6}}>
                        <span style={{fontSize:FS.sm, fontWeight:700, color:swatch.inkMag, fontFamily:'Crimson Text, Georgia, serif'}}>{catName}</span>
                      </span>
                    {/* RS-20: the forced count is said ONCE, in the right-hand cluster; the
                        duplicate badge beside the name is cut. */}
                    {forcedCount===0 && <span style={{fontSize:FS.micro, color:MUTED, background:swatch['#EDE3CC'], padding:'1px 5px'}}>{allowedCount} allowed</span>}
                    {forcedCount>0 && <>
                      <span style={{fontSize:FS.micro, color:MUTED, background:swatch['#EDE3CC'], padding:'1px 5px'}}>{allowedCount} allowed</span>
                      <span style={{fontSize:FS.micro, fontWeight:700, color:GOLD, background:`${GOLD}20`, padding:'1px 5px'}}>{forcedCount} forced</span>
                    </>}
                    <span style={{fontSize:FS.micro, color:MUTED, marginLeft:4}}>{svcEntries.length}</span>
                    <span style={{fontSize:FS.xxs, color:MUTED}}>{isOpen ? '▲' : '▼'}</span>
                  </Button>
                  {isOpen && (
                    <div>
                      {svcEntries.map(([svcName, def]) => {
                        const tog = getToggle(catName, svcKey, svcName, def);
                        return (
                          <ServiceCard key={svcName} svcName={svcName} def={def} toggled={tog}
                            categoryLabel={serviceLabel(classifyService(svcName, svcKey))}
                            onCycle={() => cycleService(catName, svcKey, svcName, def)}/>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
        }
      </div>
    </div>
  );
}
