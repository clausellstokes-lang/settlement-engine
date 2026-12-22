import { useMemo, useState, useDeferredValue } from 'react';
import ControlsStrip from './ControlsStrip.jsx';
import { useStore } from '../store/index.js';
import { selectTierForGrid } from '../store/selectors.js';
import {GOODS_MODIFIERS_BY_TIER} from '../data/tradeGoodsData';
import {TIER_ORDER} from '../generators/helpers';
import { useFoldState } from './generate/foldState.js';
import { wordsOf, everyWord } from './generate/searchWords.js';
import { houseNamePrinted, linePrinted } from './generate/formNames.js';
import { goodNamePrinted } from '../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): the card prints the British word; the toggle's key and the filter keep the stored name (the filter finds both)

// ON THE SHEET (SITE-PAGE CREATE I, 2026-12-09, section (e)): the panel's one caller is Create Advanced's "Trade
// Dynamics" fold, so it is drawn by Create's own stylesheet (src/styles/createForms.css, `cr-good*` and `cr-goods*`
// under `.sg`): no box round the panel, no tinted grounds, no gold stripe, no category tints, no text under 14 px. A
// good's state is told by more than colour, with no new pressed state: forced, its word and the row set heavy;
// excluded, its word and the name struck through (as today); allowed, its word, plain. Every word as before.
const CAT_LABELS = {
  agricultural: 'Agricultural', raw_materials: 'Raw material', manufactured: 'Manufactured',
  luxury: 'Luxury', services: 'Service', food_processed: 'Processed',
};

function catLabel(cat) {
  return CAT_LABELS[String(cat||'').toLowerCase()] || '';
}

function getGoodsForTier(tier) {
  if (!tier) return [];
  if (tier === 'all') {
    const seen = new Set(), out = [];
    (TIER_ORDER||[]).forEach(t => {
      const data = GOODS_MODIFIERS_BY_TIER[t] || {};
      Object.entries(data).forEach(([name,def]) => {
        if (!seen.has(name)) { seen.add(name); out.push({name,...def,_tier:t}); }
      });
    });
    return out;
  }
  const data = GOODS_MODIFIERS_BY_TIER[tier] || {};
  return Object.entries(data).map(([name,def]) => ({name,...def}));
}

function goodKey(tier, goodName) { return `${tier}_good_${goodName}`; }

// Card-click cycle: allow → force → exclude → allow
function GoodCard({ good, state, onCycle }) {
  const { allow, force, forceExclude } = state;
  const cat         = catLabel(good.category);
  const isForced    = force && !forceExclude;
  const isExcluded  = forceExclude || (!force && allow === false); // left out unless pressed: excluded, as in Institutions (row 314)

  const labelText  = isForced ? '◆ Forced' : isExcluded ? '✕ Excluded' : '○ Allowed';
  const cls = isForced ? 'cr-good cr-good--forced' : isExcluded ? 'cr-good cr-good--excluded' : 'cr-good';

  return (
    <div onClick={onCycle} role="button" tabIndex={0} onKeyDown={(e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); onCycle(); } }} className={cls}>
      <div className="cr-good-main">
        <div className="cr-good-line">
          <span className="cr-good-name">{goodNamePrinted(good.name)}</span>
          {cat && <span className="cr-good-cat">{cat}</span>}
          {good.requiredInstitution && <span className="cr-good-needs">needs {houseNamePrinted(good.requiredInstitution)}</span>}
        </div>
        {good.desc && <p className="cr-good-desc">{linePrinted(good.desc)}</p>}
      </div>
      <span className="cr-good-state">{labelText}</span>
    </div>
  );
}

function SectionHeader({ label, forced, allowed, _total, isOpen, onToggle }) {
  return (
    <button type="button" onClick={onToggle} className="cr-goods-head" aria-expanded={isOpen}>
      <span className="cr-goods-title">
        <span className="cr-goods-label">{label}</span>
      </span>
      {forced===0 && <span>{allowed} allowed</span>}
      {forced>0 && <>
        <span>{allowed} allowed</span>
        <span className="cr-goods-strong">{forced} forced</span>
      </>}
      <span>{isOpen ? '▾' : '▴'}</span>
    </button>
  );
}

// The panel's list and its filter, each moved verbatim out of GoodsPanel (SITE-PAGE CREATE L, commit 2a) so the one
// search of Create's section counts a shut fold's matches by the panel's own rule; GoodsPanel uses them itself.
export function goodsOfTier(tier) {
  if (tier === 'all') {
    const seen = new Set(), out = [];
    (TIER_ORDER||[]).forEach(t => {
      getGoodsForTier(t).forEach(g => { if (!seen.has(g.name)) { seen.add(g.name); out.push({...g,_tier:t}); } });
    });
    return out;
  }
  return getGoodsForTier(tier);
}

// SITE-PAGE CREATE R, cures (f) and (j): a good matches when every word of the text is found, in any order, in its name,
// its description or its category (searchWords.js).
export function goodsMatching(goods, search) {
  const words = wordsOf(search);
  return search
    ? goods.filter(g => everyWord(words, [g.name, goodNamePrinted(g.name), g.desc, linePrinted(g.desc), g.category]))
    : goods;
}

// A good's key and state as the panel reads them (GoodsPanel's getKey and getState, moved out unchanged for cure (c)).
export function goodKeyOf(tier, name) {
  if (tier === 'all') {
    for (const t of (TIER_ORDER||[])) {
      if (getGoodsForTier(t).find(g=>g.name===name)) return goodKey(t, name);
    }
  }
  return goodKey(tier, name);
}
export function goodStateOf(goodsToggles, tier, good) {
  const val = goodsToggles[goodKeyOf(tier, good.name)];
  if (val==null) return { allow: good.on!==false, force: false, forceExclude: false };
  if (typeof val==='object') return { allow: val.allow??true, force: val.force??false, forceExclude: val.forceExclude??false };
  return { allow:!!val, force:false, forceExclude:false };
}

// The goods the panel shows for a text and its filter, sorted (GoodsPanel's `sorted`, moved out unchanged for cure (c)).
export function goodsShown(goods, search, filterMode, goodsToggles, tier) {
  const sortedAll = [...goodsMatching(goods, search)].sort((a,b) => a.name.localeCompare(b.name));
  return filterMode==='all' ? sortedAll
    : filterMode==='forced' ? sortedAll.filter(g => { const s=goodStateOf(goodsToggles, tier, g); return s.force&&!s.forceExclude; })
    : sortedAll.filter(g => goodStateOf(goodsToggles, tier, g).forceExclude);
}

// How many goods the panel shows for a text and its filter (the fold's count while the section's search stands; SITE-PAGE
// CREATE Q, cure (c): of what the fold then shows, the panel's filter with the text; "All" when none is given).
export function useGoodsMatchCount(query, filterMode = 'all') {
  const tier = useStore(selectTierForGrid);
  const goodsToggles = useStore(s => s.goodsToggles);
  const goods = useMemo(() => goodsOfTier(tier), [tier]);
  return goodsShown(goods, query, filterMode, goodsToggles, tier).length;
}

function GoodsPanel({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const goodsToggles = useStore(s => s.goodsToggles);
  const onGoodsToggle = useStore(s => s.toggleGood);
  const bulkSetGoods = useStore(s => s.bulkSetGoods);
  // SITE-PAGE CREATE Q, cure (a): the two lists and the filter are held by the fold, so they outlive a shut fold.
  const [showExport, setShowExport] = useFoldState('showExport', false);
  const [showImport, setShowImport] = useFoldState('showImport', false);
  // The text is the section's one search (SITE-PAGE CREATE M, commit 2b), read in place of a box of the panel's own.
  const search = query;
  const [filterMode, setFilterMode] = useFoldState('filterMode', 'all');

  const goods = useMemo(() => goodsOfTier(tier), [tier]);

  const getKey = name => goodKeyOf(tier, name);

  const getState = good => goodStateOf(goodsToggles, tier, good);

  // Cycle: allow → force → exclude → allow
  const cycleGood = good => {
    const cur = getState(good);
    let next;
    if (cur.forceExclude || (!cur.force && !cur.allow)) next = { allow:true,  force:false, forceExclude:false }; // exclude → allow
    else if (cur.force)     next = { allow:false, force:false, forceExclude:true  }; // force   → exclude
    else                    next = { allow:true,  force:true,  forceExclude:false }; // allow   → force
    onGoodsToggle(getKey(good.name), next);
  };

  // Bulk operations — one store action owns the write for the whole grid, the way
  // InstitutionalGrid routes its strip through bulkSetInstitutions. bulkSetGoods
  // builds `${tier}_good_${name}` per tier it is given, so the goods are grouped by
  // the tier their key ALREADY resolves to (getKey's own rule: the visible tier, or
  // under 'All tiers' the first tier that carries the good). That keeps a bulk press
  // and a card click writing the same entries, and never reaches a tier the grid is
  // not showing.
  const bulkTierData = useMemo(() => {
    const byTier = {};
    for (const g of goods) {
      const t = tier === 'all' ? g._tier : tier;
      if (!byTier[t]) byTier[t] = {};
      byTier[t][g.name] = g;
    }
    return byTier;
  }, [goods, tier]);
  const sorted = goodsShown(goods, search, filterMode, goodsToggles, tier);
  // SITE-PAGE CREATE S, cure (b): THE TWO LISTS ARE GROUPS. While a text stands each list stands open where it holds a match
  // (a good it then shows), unless a person's hand (a press, Expand All, Collapse All) set it while the text stands; those
  // choices live here, apart from the held `showExport` and `showImport`, and are forgotten when the text empties, so each
  // list returns as it was left. As the other panels' groups (SITE-PAGE CREATE P), the text opens them a render after the
  // key's echo, by React's deferred value, and only for a text the field still holds when they open.
  const [handOpen, setHandOpen] = useState({});
  const [searching, setSearching] = useState(!!search);
  if (searching !== !!search) { setSearching(!!search); setHandOpen({}); }
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => !!settled && goodsShown(goods, settled, filterMode, goodsToggles, tier).length > 0,
    [goods, settled, filterMode, goodsToggles, tier]);
  // SITE-PAGE CREATE S, cure (d): a list that stood open and holds a match (a good it shows under the text) stays open
  // through the key, from the key's own frame; a shut one opens a render later (openedBy), as before.
  const exportOpen = search ? (handOpen.export ?? (openedBy || (showExport && sorted.length > 0))) : showExport;
  const importOpen = search ? (handOpen.import ?? (openedBy || (showImport && sorted.length > 0))) : showImport;
  const handAll = (open) => setHandOpen({ export: open, import: open });
  // SITE-PAGE CREATE R, cure (k): while the list is narrowed (a text, a filter, or both) the three act on the goods it
  // shows, a shut list counting as shown, grouped by tier as bulkTierData groups them; at rest on the whole list, as before.
  const setGoodsToggles = useStore(s => s.setGoodsToggles);
  const narrowed = !!search || filterMode !== 'all';
  const shownTierData = () => {
    const byTier = {};
    for (const g of sorted) {
      const t = tier === 'all' ? g._tier : tier;
      if (!byTier[t]) byTier[t] = {};
      byTier[t][g.name] = g;
    }
    return byTier;
  };
  const bulkForce   = () => bulkSetGoods('force', narrowed ? shownTierData() : bulkTierData);
  const bulkExclude = () => bulkSetGoods('exclude', narrowed ? shownTierData() : bulkTierData);
  const bulkReset = () => {
    if (!narrowed) { bulkSetGoods('reset'); return; }
    const gone = new Set(sorted.map(g => getKey(g.name)));
    setGoodsToggles(Object.fromEntries(Object.entries(goodsToggles).filter(([k]) => !gone.has(k))));
  };
  const excludedCount = goods.filter(g => getState(g).forceExclude).length;
  const forcedCount   = goods.filter(g => { const s=getState(g); return s.force&&!s.forceExclude; }).length;
  const allowedCount  = goods.filter(g => { const s=getState(g); return s.allow&&!s.force&&!s.forceExclude; }).length;

  return (
    <div className="cr-goods">
      <ControlsStrip
        onForceAll={bulkForce}
        onReset={bulkReset}
        onExcludeAll={bulkExclude}
        narrowed={narrowed}
        onExpandAll={() => (search ? handAll(true) : (setShowExport(true), setShowImport(true)))}
        onCollapseAll={() => (search ? handAll(false) : (setShowExport(false), setShowImport(false)))}
        forcedCount={forcedCount}
        excludedCount={excludedCount}
        filterMode={filterMode}
        setFilterMode={setFilterMode}
        tier={tier}
      />

      <SectionHeader label="Exports" forced={forcedCount} allowed={allowedCount} total={goods.length} isOpen={exportOpen} onToggle={()=>(search ? setHandOpen(h=>({...h,export:!exportOpen})) : setShowExport(v=>!v))}/>
      {exportOpen && (
        <div className="cr-goods-list">
          {sorted.length===0
            ? <div className="cr-goods-none">No goods match.</div>
            : sorted.map(g => <GoodCard key={g.name} good={g} state={getState(g)} onCycle={()=>cycleGood(g)}/>)
          }
        </div>
      )}

      <SectionHeader label="Imports" forced={0} allowed={allowedCount} total={goods.length} isOpen={importOpen} onToggle={()=>(search ? setHandOpen(h=>({...h,import:!importOpen})) : setShowImport(v=>!v))}/>
      {importOpen && (
        <div className="cr-goods-list">
          {sorted.length===0
            ? <div className="cr-goods-none">No goods match.</div>
            : sorted.map(g => <GoodCard key={g.name} good={g} state={getState(g)} onCycle={()=>cycleGood(g)}/>)
          }
        </div>
      )}
    </div>
  );
}

// TradeDynamicsPanel mounts inside LayeredConfigurationPanel's Deep-constraints
// Disclosure, which already supplies the "Trade Dynamics" title, collapse
// affordance, and the wizard_step_viewed funnel fire. The component's own outer
// collapsible was a redundant disclosure-inside-disclosure (box-soup); it (and
// its leftover "Step 4" linear-wizard label and dead icon slot) is removed so
// there is exactly one disclosure layer. GoodsPanel renders directly. (Restores
// master's flattening — base of record; the double-disclosure was the merge regression.)
export default function TradeDynamicsPanel({ query = '' } = {}) {
  return <GoodsPanel query={query} />;
}
