import { useMemo, useState, useDeferredValue } from 'react'; import { usedTool } from '../lib/usage.js'; import { firstSinceForge } from './generate/formListCount.js';
import ControlsStrip from './ControlsStrip.jsx';
import { useStore } from '../store/index.js';
import { selectTierForGrid } from '../store/selectors.js';
import {GOODS_MODIFIERS_BY_TIER} from '../data/tradeGoodsData';
import {TIER_ORDER} from '../generators/helpers';
import { useSearchIdeas } from '../hooks/useSearchIdeas.js';
import { useFoldState } from './generate/foldState.js';
import { RELATED_WORD, bestFirst, goodsFound } from './generate/searchWords.js';
import { allowsGeneratedContent, resolveGenerationContentProfile } from '../domain/generationContentProfile.js';
import { goodsChosen, withoutGoods } from './generate/goodsStanding.js';
import { houseNamePrinted, linePrinted } from './generate/formNames.js';
import { orderByGroup } from '../design/organic/lookOrder.js';
import { goodNamePrinted } from '../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): the card prints the British word; the toggle's key and the filter keep the stored name (the filter finds both)

// ON THE SHEET (SITE-PAGE CREATE I, 2026-12-09, section (e)): the panel's one caller is Create Advanced's "Trade
// Dynamics" fold, so it is drawn by Create's own stylesheet (src/styles/createForms.css, `cr-good*` and `cr-goods*`
// under `.sg`): no box round the panel, no tinted grounds, no gold stripe, no category tints, no text under 14 px. A
// good's state is told by more than colour, with no new pressed state: forced, its word and the row set heavy;
// excluded, its word and the name struck through (as today); allowed, its word, plain. Every word as before.
// The six kinds of goods, each the heading its goods stand under (LISTS 2, Part 3; the table of every list, THE GOODS).
const CAT_LABELS = {
  agricultural: 'Agricultural', raw_materials: 'Raw materials', manufactured: 'Manufactured',
  luxury: 'Luxury', services: 'Services', food_processed: 'Processed food',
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
  const isForced    = force && !forceExclude;
  const isExcluded  = forceExclude || (!force && allow === false); // left out unless pressed: excluded, as in Institutions (row 314)

  const labelText  = isForced && good._elsewhere ? '◆ Forced from another size' : isForced ? '◆ Forced' : isExcluded ? '✕ Excluded' : '○ Allowed';
  const cls = isForced ? 'cr-good cr-good--forced' : isExcluded ? 'cr-good cr-good--excluded' : 'cr-good';

  return (
    <div onClick={onCycle} role="button" tabIndex={0} onKeyDown={(e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); onCycle(); } }} className={cls}>
      <div className="cr-good-main">
        <div className="cr-good-line">
          <span className="cr-good-name">{goodNamePrinted(good.name)}</span>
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

// THE CHOSEN THEME'S GOODS ALONE (MEND 1 (F6)): the tier's list less what the theme does not allow, by the generator's own
// question (domain/generationContentProfile.js); a force left standing from another theme is refused by the generator itself.
function useGoodsOffered(tier) {
  const goodsToggles = useStore(s => s.goodsToggles);
  const contentProfile = useStore(s => s.config?.contentProfile);
  const contentBoundaries = useStore(s => s.config?.contentBoundaries);
  return useMemo(() => {
    const theme = resolveGenerationContentProfile({ contentProfile, contentBoundaries });
    return goodsListed(tier, goodsToggles).filter(g => allowsGeneratedContent(theme, g.name));
  }, [tier, goodsToggles, contentProfile, contentBoundaries]);
}

// SITE-PAGE CREATE R, cures (f) and (j): a good matches when every word of the text is found, in any order, in its name,
// its description or its category (searchWords.js).
export function goodsMatching(goods, search) {
  return search ? goodsIn(goods, goodsFound(goods, kindOfGood, search).matches) : goods;
}
// The few that only belong to what was typed (SEARCH IDEAS): drawn last under "Related", never counted, never pressed by the bulk buttons.
export function goodsRelated(goods, search) {
  return search ? goodsIn(goods, goodsFound(goods, kindOfGood, search).related) : [];
}
const kindOfGood = (g) => catLabel(g.category);
const goodsIn = (goods, found) => bestFirst(goods.filter((g) => found.has(g.name)), found, (g) => g.name);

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
  const stands = goodsChosen(goodsToggles, tier).get(good.name)?.choice; // whichever size it was made at, as the forge reads it (row 323)
  if (stands) return stands;
  const val = goodsToggles[goodKeyOf(tier, good.name)];
  if (val==null) return { allow: good.on!==false, force: false, forceExclude: false };
  if (typeof val==='object') return { allow: val.allow??true, force: val.force??false, forceExclude: val.forceExclude??false };
  return { allow:!!val, force:false, forceExclude:false };
}

// A size's goods, and each good of another size that somebody forced or excluded: the forge follows that choice too.
export function goodsListed(tier, goodsToggles) {
  const own = goodsOfTier(tier);
  const names = new Set(own.map(g => g.name));
  const elsewhere = goodsOfTier('all').filter(g => !names.has(g.name) && goodsChosen(goodsToggles, tier).get(g.name)?.choice);
  return elsewhere.length ? [...own, ...elsewhere.map(g => ({ ...g, _elsewhere: true }))] : own;
}

// The goods the panel shows for a text and its filter, sorted (GoodsPanel's `sorted`, moved out unchanged for cure (c)).
export function goodsShown(goods, search, filterMode, goodsToggles, tier, of = goodsMatching) {
  const sortedAll = search ? of(goods, search) : [...of(goods, search)].sort((a,b) => a.name.localeCompare(b.name));
  return filterMode==='all' ? sortedAll
    : filterMode==='forced' ? sortedAll.filter(g => { const s=goodStateOf(goodsToggles, tier, g); return s.force&&!s.forceExclude; })
    : sortedAll.filter(g => goodStateOf(goodsToggles, tier, g).forceExclude);
}

// How many goods the panel shows for a text and its filter (the fold's count while the section's search stands; SITE-PAGE
// CREATE Q, cure (c): of what the fold then shows, the panel's filter with the text; "All" when none is given).
export function useGoodsMatchCount(query, filterMode = 'all') {
  const tier = useStore(selectTierForGrid);
  const goodsToggles = useStore(s => s.goodsToggles);
  const goods = useGoodsOffered(tier);
  return goodsShown(goods, query, filterMode, goodsToggles, tier).length;
}

// Whether the fold holds a related good for a text (its line and its opening while none matches).
export function useGoodsRelatedCount(query, filterMode = 'all') {
  const tier = useStore(selectTierForGrid);
  const goodsToggles = useStore(s => s.goodsToggles);
  const goods = useGoodsOffered(tier);
  return goodsShown(goods, query, filterMode, goodsToggles, tier, goodsRelated).length;
}

function GoodsPanel({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const goodsToggles = useStore(s => s.goodsToggles);
  const toggleGood = useStore(s => s.toggleGood); const count = () => { if (firstSinceForge('goods')) usedTool('forge_form', 'change', { part: 'goods' }); };
  const bulkSetGoods = useStore(s => s.bulkSetGoods);
  const setGoodsToggles = useStore(s => s.setGoodsToggles);
  // SITE-PAGE CREATE Q, cure (a): the list and the filter are held by the fold, so they outlive a shut fold.
  const [showExport, setShowExport] = useFoldState('showExport', false);
  // The text is the section's one search (SITE-PAGE CREATE M, commit 2b), read in place of a box of the panel's own.
  const search = query;
  const ideas = useSearchIdeas(!!search); // SEARCH IDEAS: asked anew once the table of themes is there
  const [filterMode, setFilterMode] = useFoldState('filterMode', 'all');

  const goods = useGoodsOffered(tier);

  const getKey = name => goodKeyOf(tier, name);

  const getState = good => goodStateOf(goodsToggles, tier, good);

  // Cycle: allow → force → exclude → allow
  const cycleGood = good => {
    const cur = getState(good);
    // A press answers the good as it stands: what was chosen for it at another size goes with it, or the forge would follow it.
    const others = withoutGoods(goodsToggles, [good.name], good._elsewhere ? [] : [getKey(good.name)]);
    if (others !== goodsToggles) setGoodsToggles(others);
    if (good._elsewhere) return;
    let next;
    if (cur.forceExclude || (!cur.force && !cur.allow)) next = { allow:true,  force:false, forceExclude:false }; // exclude → allow
    else if (cur.force)     next = { allow:false, force:false, forceExclude:true  }; // force   → exclude
    else                    next = { allow:true,  force:true,  forceExclude:false }; // allow   → force
    toggleGood(getKey(good.name), next); count();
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
    for (const g of goods.filter(x => !x._elsewhere)) {
      const t = tier === 'all' ? g._tier : tier;
      if (!byTier[t]) byTier[t] = {};
      byTier[t][g.name] = g;
    }
    return byTier;
  }, [goods, tier]);
  const sorted = goodsShown(goods, search, filterMode, goodsToggles, tier);
  const related = goodsShown(goods, search, filterMode, goodsToggles, tier, goodsRelated);
  // ONE LIST, "Exports" (MEND 1 (F5)): "Imports" was a second drawing of it with the same presses, and only exports change.
  // SITE-PAGE CREATE S, cure (b): THE LIST IS A GROUP. While a text stands it stands open where it holds a match
  // (a good it then shows), unless a person's hand (a press, Expand All, Collapse All) set it while the text stands; those
  // choice lives here, apart from the held `showExport`, and is forgotten when the text empties, so the
  // list returns as it was left. As the other panels' groups (SITE-PAGE CREATE P), the text opens them a render after the
  // key's echo, by React's deferred value, and only for a text the field still holds when they open.
  const [handOpen, setHandOpen] = useState({});
  const [searching, setSearching] = useState(!!search);
  if (searching !== !!search) { setSearching(!!search); setHandOpen({}); }
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => !!settled && [goodsMatching, goodsRelated].some((of) => goodsShown(goods, settled, filterMode, goodsToggles, tier, of).length > 0),
    [goods, settled, filterMode, goodsToggles, tier, ideas]);
  // SITE-PAGE CREATE S, cure (d): a list that stood open and holds a match (a good it shows under the text) stays open
  // through the key, from the key's own frame; a shut one opens a render later (openedBy), as before.
  const exportOpen = search ? (handOpen.export ?? (openedBy || (showExport && sorted.length + related.length > 0))) : showExport;
  const handAll = (open) => setHandOpen({ export: open });
  // SITE-PAGE CREATE R, cure (k): while the list is narrowed (a text, a filter, or both) the three act on the goods it
  // shows, a shut list counting as shown, grouped by tier as bulkTierData groups them; at rest on the whole list, as before.
  const narrowed = !!search || filterMode !== 'all';
  const shownTierData = () => {
    const byTier = {};
    for (const g of sorted.filter(x => !x._elsewhere)) {
      const t = tier === 'all' ? g._tier : tier;
      if (!byTier[t]) byTier[t] = {};
      byTier[t][g.name] = g;
    }
    return byTier;
  };
  const bulkForce   = () => { bulkSetGoods('force', narrowed ? shownTierData() : bulkTierData); count(); };
  const bulkExclude = () => {
    const others = withoutGoods(goodsToggles, (narrowed ? sorted : goods).map(g => g.name));
    if (others !== goodsToggles) setGoodsToggles(others);
    bulkSetGoods('exclude', narrowed ? shownTierData() : bulkTierData); count();
  };
  const bulkReset = () => {
    count(); if (!narrowed) { bulkSetGoods('reset'); return; }
    setGoodsToggles(withoutGoods(goodsToggles, sorted.map(g => g.name)));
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
        onExpandAll={() => (search ? handAll(true) : setShowExport(true))}
        onCollapseAll={() => (search ? handAll(false) : setShowExport(false))}
        forcedCount={forcedCount}
        excludedCount={excludedCount}
        filterMode={filterMode}
        setFilterMode={setFilterMode}
        tier={tier}
      />

      <SectionHeader label="Exports" forced={forcedCount} allowed={allowedCount} total={goods.length} isOpen={exportOpen} onToggle={()=>(search ? setHandOpen(h=>({...h,export:!exportOpen})) : setShowExport(v=>!v))}/>
      {exportOpen && (
        <div className="cr-goods-list">
          {sorted.length + related.length===0
            ? <div className="cr-goods-none">No goods match.</div>
            // the kinds A to Z, the goods of a kind A to Z by the name printed; a good of no named kind last, after a group's gap
            : [...orderByGroup(sorted, { nameOf: g => goodNamePrinted(g.name), groupOf: g => catLabel(g.category) })
              // under a text a kind's goods stand best first, in the order the search found them
              .map(({ label, members }) => ({ label, members: search ? sorted.filter((g) => members.includes(g)) : members })),
              ...(related.length ? [{ label: RELATED_WORD, members: related, only: true }] : [])].map(({ label, members, only }) => (
              <div key={label} data-related={only ? '' : undefined} className="cr-fine-group" style={label ? undefined : { marginTop: 'var(--space-4)' }}>
                {label && <p className="sg-label">{label}</p>}
                {members.map(g => <GoodCard key={g.name} good={g} state={getState(g)} onCycle={()=>cycleGood(g)}/>)}
              </div>
            ))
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
