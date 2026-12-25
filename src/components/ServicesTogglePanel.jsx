import { useState, useMemo, useDeferredValue } from 'react'; import { usedTool } from '../lib/usage.js'; import { firstSinceForge } from './generate/formListCount.js';
import {INSTITUTION_SERVICES} from '../data/tradeGoodsData';
import ControlsStrip from './ControlsStrip.jsx';
import { GOLD } from './theme.js';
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
import { useSearchIdeas } from '../hooks/useSearchIdeas.js';
import { useFoldState } from './generate/foldState.js';
import { RELATED_WORD, bestFirst, menusFound, servicesFound } from './generate/searchWords.js';
// A house's head on the sheet (SITE-PAGE CREATE P, unit 3): the shared group head (SITE-PAGE CREATE U, (e3), moved out
// unchanged so Institutions' categories draw by it too).
import { GROUP_HEAD } from './generate/groupHead.js';
import { houseNamePrinted, serviceNamePrinted, linePrinted } from './generate/formNames.js';
import { orderByGroup, orderByName } from '../design/organic/lookOrder.js';

// Card-click cycle: allow → force → exclude → allow
// On the sheet (SITE-PAGE CREATE P, unit 3, as Trade's goods): a row over a hairline, drawn by the classes `cr-good*`
// (createForms.css); a service's state told by its word AND its weight (forced: heavy) or its strike (excluded), never by
// a hue or a ground. `svc-card-row` stays: the keyboard ring and the tests read it.
function ServiceCard({ svcName, def, toggled, onCycle, categoryLabel }) {
  const { allow, force, forceExclude } = toggled;
  const isForced   = force && !forceExclude;
  const isExcluded = forceExclude || (!force && allow === false); // left out unless pressed: excluded, as in Institutions (row 314)
  const _isAllowed  = !isForced && !isExcluded;

  const labelText  = isForced ? '◆ Forced' : isExcluded ? '✕ Excluded' : '○ Allowed';
  const cls = `svc-card-row ${isForced ? 'cr-good cr-good--forced' : isExcluded ? 'cr-good cr-good--excluded' : 'cr-good'}`;

  return (
    <div onClick={onCycle} role="button" tabIndex={0} className={cls}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCycle(); } }}>
      <div className="cr-good-main">
        <div className="cr-good-line">
          <span className="cr-good-name">{serviceNamePrinted(svcName)}</span>
          {/* RS-20: the category the service files under, so a forced service's home is
              visible before it lands in the dossier. */}
          {categoryLabel&&<span className="cr-good-cat">{categoryLabel}</span>}
          {def.requiredInstitution&&<span className="cr-good-needs">needs {houseNamePrinted(def.requiredInstitution)}</span>}
        </div>
        {def.desc&&<p className="cr-good-desc">{linePrinted(def.desc)}</p>}
      </div>
      <span className="cr-good-state">{labelText}</span>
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

// SITE-PAGE CREATE R, cures (f) and (j): a house matches when every word of the text is found, in any order, in its key or
// in a service's name or description (searchWords.js); the names and lines as kept and as printed (row 320).
export function servicesMatching(instServiceMap, search) {
  return search ? menusOf(instServiceMap, menusFound(instServiceMap, search).matches) : instServiceMap;
}
// The few houses that only belong to what was typed (SEARCH IDEAS): drawn after the matches under "Related", never counted, never pressed
// by the bulk buttons.
export function servicesRelated(instServiceMap, search) {
  return search ? menusOf(instServiceMap, menusFound(instServiceMap, search).related) : {};
}
const menusOf = (instServiceMap, found) => Object.fromEntries(bestFirst(Object.entries(instServiceMap).filter(([key]) => found.has(key)), found, ([key]) => key));

// A service's state as the panel reads it (the panel's getToggle, moved out unchanged for cure (c)).
export function serviceToggleOf(servicesToggles, catalogName, svcKey, svcName, def) {
  const val = servicesToggles[`${catalogName}_service_${svcName}`] ?? servicesToggles[`${svcKey}_service_${svcName}`];
  if (val==null) return { allow: def.on!==false, force: false, forceExclude: false };
  if (typeof val==='object') return { allow: val.allow??true, force: val.force??false, forceExclude: val.forceExclude??false };
  return { allow: !!val, force: false, forceExclude: false };
}

// The houses the panel shows for a text and its filter (the panel's `filtered`, moved out unchanged for cure (c)).
export function servicesShown(instServiceMap, search, filterMode, servicesToggles, of = servicesMatching) {
  return Object.fromEntries(Object.entries(of(instServiceMap, search)).filter(([svcKey, {catalogNames, services}]) => {
    if (filterMode === 'all') return true;
    const catName = catalogNames[0] || svcKey;
    const svcEntries = Object.entries(services);
    if (filterMode === 'forced') return svcEntries.some(([n,d]) => serviceToggleOf(servicesToggles, catName, svcKey, n, d).force);
    if (filterMode === 'excluded') return svcEntries.some(([n,d]) => serviceToggleOf(servicesToggles, catName, svcKey, n, d).forceExclude);
    return true;
  }));
}

// How many groups the panel shows for a text and its filter (the fold's count while the section's search stands; SITE-PAGE
// CREATE Q, cure (c): of what the fold then shows, the panel's filter with the text; "All" when none is given).
export function useServicesMatchCount(query, filterMode = 'all') {
  const currentCatalog = useStore(selectCurrentCatalog);
  const servicesToggles = useStore(s => s.servicesToggles);
  const instServiceMap = useMemo(() => instServiceMapOf(currentCatalog), [currentCatalog]);
  return Object.keys(servicesShown(instServiceMap, query, filterMode, servicesToggles)).length;
}

// Whether the fold holds a related house for a text (its line and its opening while no house matches).
export function useServicesRelatedCount(query, filterMode = 'all') {
  const currentCatalog = useStore(selectCurrentCatalog);
  const servicesToggles = useStore(s => s.servicesToggles);
  const instServiceMap = useMemo(() => instServiceMapOf(currentCatalog), [currentCatalog]);
  return Object.keys(servicesShown(instServiceMap, query, filterMode, servicesToggles, servicesRelated)).length;
}

export default function ServicesTogglePanel({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const currentCatalog = useStore(selectCurrentCatalog);
  const servicesToggles = useStore(s => s.servicesToggles);
  const toggleService = useStore(s => s.toggleService); const count = () => { if (firstSinceForge('services')) usedTool('forge_form', 'change', { part: 'services' }); };
  const bulkSetServices = useStore(s => s.bulkSetServices);
  // SITE-PAGE CREATE Q, cure (a): the open houses and the filter are held by the fold, so they outlive a shut fold.
  const [expanded, setExpanded] = useFoldState('expanded', {});
  // The text is the section's one search (SITE-PAGE CREATE M, commit 2b), read in place of a box of the panel's own.
  const search = query;
  const ideas = useSearchIdeas(!!search); // SEARCH IDEAS: asked anew once the table of themes is there
  const [filterMode, setFilterMode] = useFoldState('filterMode', 'all');
  // SITE-PAGE CREATE O, commit 4: while a text stands every house drawn holds a match and stands open, unless a person's
  // hand (a press, Expand All, Collapse All) shut it while the text stands; those choices live here, apart from
  // `expanded`, and are forgotten when the text empties, so every house returns to how it stood before the text.
  const [handOpen, setHandOpen] = useState({});
  const [searching, setSearching] = useState(!!search);
  if (searching !== !!search) { setSearching(!!search); setHandOpen({}); }
  const handAll = (open) => setHandOpen((h) => ({ ...h, ...Object.fromEntries([...Object.keys(filtered), ...Object.keys(related)].map((k) => [k, open])) }));

  const instServiceMap = useMemo(() => instServiceMapOf(currentCatalog), [currentCatalog]);
  // SITE-PAGE CREATE P (the chair's E-16 point 3): every key's echo comes first. The houses drawn follow the text at
  // once, shut; the text OPENS them a render later, by React's deferred value (an empty text when the panel mounts),
  // and only a house the settled text also matches: a text the field no longer holds opens nothing.
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => new Set(settled ? [servicesMatching, servicesRelated].flatMap((of) => Object.keys(of(instServiceMap, settled))) : []), [instServiceMap, settled, ideas]);

  const toggleKey = (instName, svcName) => `${instName}_service_${svcName}`;

  const getToggle = (catalogName, svcKey, svcName, def) => serviceToggleOf(servicesToggles, catalogName, svcKey, svcName, def);

  // Cycle: allow → force → exclude → allow; one left out unless pressed starts at exclude
  // Toggles are keyed by the catalog key (svcKey), NOT the display institution
  // name. Multiple generated institutions can fuzzy-match the same svcKey and be
  // grouped under one row; the generator resolves each institution's override
  // against `${resolvedKey}_service_${name}` (its keyToggleKey), so keying by
  // svcKey applies the toggle to every grouped institution — not just
  // catalogNames[0]. (getToggle still reads the svcKey-keyed value via k2.)
  const cycleService = (catalogName, svcKey, svcName, def) => {
    const cur = getToggle(catalogName, svcKey, svcName, def);
    let next;
    if (cur.forceExclude || (!cur.force && !cur.allow)) next = { allow:true,  force:false, forceExclude:false }; // exclude → allow
    else if (cur.force)         next = { allow:false, force:false, forceExclude:true  }; // force   → exclude
    else                        next = { allow:true,  force:true,  forceExclude:false }; // allow   → force
    toggleService(toggleKey(svcKey, svcName), next); count();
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
  const setServiceToggles = useStore(s => s.setServiceToggles);
  // SITE-PAGE CREATE R, cure (k): while the list is narrowed (a text, a filter, or both) the three act on the services
  // of the houses it shows, a shut house counting as shown; at rest on the whole list, as before.
  const narrowed = !!search || filterMode !== 'all';
  const shownKeys = () => Object.entries(servicesShown(instServiceMap, search, filterMode, servicesToggles))
    .flatMap(([svcKey, {services}]) => Object.keys(services).map(svcName => `${svcKey}_service_${svcName}`));
  const shownSpellings = () => new Set(Object.entries(servicesShown(instServiceMap, search, filterMode, servicesToggles))
    .flatMap(([svcKey, {catalogNames, services}]) => [svcKey, ...catalogNames]
      .flatMap(name => Object.keys(services).map(svcName => `${name}_service_${svcName}`))));
  const bulkForce = () => { bulkSetServices('force', narrowed ? shownKeys() : bulkKeys); count(); };
  const bulkExclude = () => { bulkSetServices('exclude', narrowed ? shownKeys() : bulkKeys); count(); };
  const bulkReset = () => {
    count(); if (!narrowed) { bulkSetServices('reset'); return; }
    const gone = shownSpellings();
    setServiceToggles(Object.fromEntries(Object.entries(servicesToggles).filter(([k]) => !gone.has(k))));
  };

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

  const filtered = servicesShown(instServiceMap, search, filterMode, servicesToggles);
  const related = servicesShown(instServiceMap, search, filterMode, servicesToggles, servicesRelated);
  // At rest the houses A to Z; under a text the best match first, then those that are only related.
  const rows = search ? [...Object.entries(filtered), ...Object.entries(related)] : orderByName(Object.entries(filtered), ([key, { catalogNames }]) => houseNamePrinted(catalogNames[0] || key));
  const firstRelated = Object.keys(related)[0];

  if (Object.keys(instServiceMap).length === 0) {
    return (
      <EmptyState
        heading="No services at this size."
        body="Raise the size to see more services."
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
        onReset={bulkReset}
        onExcludeAll={bulkExclude}
        narrowed={narrowed}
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
        {rows.length === 0
          ? <div className="cr-goods-none">No services match.</div>
          : rows.map(([svcKey, {catalogNames, services}]) => {
              // SITE-PAGE CREATE S, cure (d): a house drawn under a text holds a match, so one that stood open stays open
              // through the key, from the key's own frame; a shut one opens a render later (openedBy), as before.
              const isOpen = search ? (handOpen[svcKey] ?? (openedBy.has(svcKey) || !!expanded[svcKey])) : !!expanded[svcKey];
              const catName = catalogNames[0] || svcKey;
              // by the kind each row prints, the kinds A to Z, the services of a kind A to Z
              const byKind = orderByGroup(Object.entries(services), {
                nameOf: ([n]) => serviceNamePrinted(n),
                groupOf: ([n]) => serviceLabel(classifyService(n, svcKey)),
              }).flatMap((g) => g.members);
              // under a text, the services it finds first, the best of them at the head
              const svcEntries = search ? bestFirst(byKind, servicesFound(svcKey, services, search), ([n]) => n) : byKind;
              const forcedCount = svcEntries.filter(([n,d]) => getToggle(catName,svcKey,n,d).force).length;
              const allowedCount = svcEntries.filter(([n,d]) => { const t=getToggle(catName,svcKey,n,d); return t.allow&&!t.force; }).length;

              return (
                <div key={svcKey} data-related={svcKey in related ? '' : undefined}>
                  {svcKey === firstRelated && <p className="sg-label">{RELATED_WORD}</p>}
                  {/* On the sheet (SITE-PAGE CREATE P, unit 3): a house's head is a line under a hairline, as Trade's
                      lists' heads (the shared Button, drawn by the style it is handed, as the strip's chips are); open
                      or shut told by its mark and aria-expanded, never by a ground. */}
                  <Button variant="ghost" fullWidth style={GROUP_HEAD}
                    aria-expanded={isOpen} aria-label={`${houseNamePrinted(catName)} services`}
                    onClick={()=>(search ? setHandOpen(h=>({...h,[svcKey]:!isOpen})) : setExpanded(e=>({...e,[svcKey]:!e[svcKey]})))}>
                    <span className="cr-goods-title">
                        <span className="cr-group-name">{houseNamePrinted(catName)}</span>
                      </span>
                    {/* RS-20: the forced count is said ONCE, in the right-hand cluster; the
                        duplicate badge beside the name is cut. */}
                    {forcedCount===0 && <span>{allowedCount} allowed</span>}
                    {forcedCount>0 && <>
                      <span>{allowedCount} allowed</span>
                      <span className="cr-goods-strong">{forcedCount} forced</span>
                    </>}
                    <span>{isOpen ? '▾' : '▴'}</span>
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
