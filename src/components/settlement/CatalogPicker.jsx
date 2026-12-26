/**
 * CatalogPicker — searchable catalog list shared by the Settlement Editor's
 * roster sections and the Make Changes composer's catalog-backed events
 * (ADD_INSTITUTION). One implementation so the two surfaces can't drift apart.
 *
 * Two modes:
 *   - default (closeOnPick=false): a "roster add" list. Clicking an item calls
 *     onAdd and the panel stays open so the user can add several in a row.
 *   - closeOnPick=true: a single-select picker. Clicking an item calls onAdd
 *     and collapses the panel — used where the choice fills one field (the
 *     event target) rather than a growing list.
 *
 * Items are { id?, name, category?, desc?|description?, tags?, isCustom?,
 * alreadyAdded? }.
 */
import { useState, useMemo } from 'react';
import { Plus, X } from 'lucide-react';
import { GOLD, INK, MUTED, SECOND, BORDER, sans, FS, swatch, CARD_ALT, seenThrough } from '../theme.js';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { temporaryText } from '../searchTempText.js';
import '../../styles/searchTempText.css';

export default function CatalogPicker({
  items,
  onAdd,
  placeholder,
  categoryFilters,
  closeOnPick = false,
  triggerLabel,
  example = '',          // one example the field finds (FIXES 8); the spoken name stays the placeholder
}) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(() => {
    let list = items;
    if (catFilter !== 'All') list = list.filter(i => i.category === catFilter);
    if (query) {
      const q = searchLetters(query);
      list = list.filter(i =>
        searchLetters(i.name).includes(q) ||
        searchLetters(i.desc || i.description).includes(q) ||
        searchLetters(i.category).includes(q) ||
        (i.tags || []).some(t => searchLetters(t).includes(q))
      );
    }
    return list.slice(0, 30);
  }, [items, query, catFilter]);

  const collapse = () => { setOpen(false); setQuery(''); setCatFilter('All'); };

  const handlePick = (item) => {
    onAdd(item);
    if (closeOnPick) collapse();
  };

  if (!open) {
    return (
      <Button variant="gold" size="sm" icon={<Plus size={11}/>} onClick={() => setOpen(true)} style={{ marginTop:6 }}>
        {triggerLabel || `Add from catalogue (${items.length} available)`}
      </Button>
    );
  }

  return (
    <div style={{ marginTop:6, border:`1px solid ${BORDER}`, background:CARD_ALT, overflow:'hidden' }}>
      {/* Search bar */}
      <div style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 8px', borderBottom:`1px solid ${BORDER}` }}>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus -- focus the search field when the picker panel expands */}
        <input className={example ? 'sf-temp-text' : undefined} value={query} onChange={e => setQuery(e.target.value)} placeholder={temporaryText(placeholder || 'Search catalogue...', example)} aria-label={placeholder || 'Search catalogue'} autoFocus style={{ flex:1, border:'none', background:'transparent', fontSize:chromeFontSize(FS.xs, mobile), fontFamily:sans, color:INK, outline:'none' }}/>
        <IconButton Icon={X} label="Close catalogue" tone="ghost" size="md" onClick={collapse}/>
      </div>

      {/* Category filter pills */}
      {categoryFilters && categoryFilters.length > 1 && (
        <div data-blot-set style={{ display:'flex', gap:3, padding:'4px 8px', flexWrap:'wrap', borderBottom:`1px solid ${BORDER}` }}>
          {['All', ...categoryFilters].map(c => (
            <Button key={c} variant={catFilter===c ? 'gold' : 'ghost'} size="sm" aria-pressed={catFilter===c} onClick={() => setCatFilter(c)}
              style={{ minHeight:'auto', padding:'1px 7px', fontSize:chromeFontSize(FS.micro, mobile), fontWeight:catFilter===c?700:500, border:`1px solid ${catFilter===c?GOLD:BORDER}`, color:catFilter===c?GOLD:SECOND }}>
              {printedGroupingOf(c)}
            </Button>
          ))}
        </div>
      )}

      {/* Results */}
      <div style={{ maxHeight:200, overflowY:'auto', padding:4 }}>
        {filtered.length === 0 ? (
          <div style={{ padding:'8px 6px', fontSize:chromeFontSize(FS.xxs, mobile), color:MUTED, textAlign:'center' }}>No matching items</div>
        ) : filtered.map(item => (
          <button type="button" key={item.id || item.name} onClick={() => handlePick(item)}
            style={{ width:'100%', display:'flex', alignItems:'flex-start', gap:6, padding:'5px 8px', border:'none', background:'none', cursor:'pointer', textAlign:'left', fontFamily:sans }}
            onMouseEnter={e => e.currentTarget.style.background='#f0ebe0'}
            onMouseLeave={e => e.currentTarget.style.background='none'}>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:chromeFontSize(FS.xs, mobile), fontWeight:600, color:INK, display:'flex', alignItems:'center', gap:4 }}>
                {item.name}
                {item.isCustom && <span style={{ fontSize:chromeFontSize(FS.nano, mobile), fontWeight:800, color:swatch['#7C3AED'], background:'rgba(124,58,237,0.12)', padding:'0 4px' }}>Custom</span>}
              </div>
              {item.desc && <div style={{ fontSize:chromeFontSize(FS.micro, mobile), color:MUTED, lineHeight:1.3, marginTop:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.desc}</div>}
            </div>
            {item.category && <span style={{ fontSize:chromeFontSize(FS.micro, mobile), fontWeight:600, color:SECOND, background:seenThrough(SECOND, '10'), padding:'1px 5px', flexShrink:0 }}>{printedGroupingOf(item.category)}</span>}
            {item.alreadyAdded && <span style={{ fontSize:chromeFontSize(FS.micro, mobile), color:MUTED, fontStyle:'italic' }}>Added</span>}
          </button>
        ))}
        {items.length > 30 && !query && <div style={{ padding:'4px 8px', fontSize:chromeFontSize(FS.micro, mobile), color:MUTED, textAlign:'center' }}>Search to see more...</div>}
      </div>
    </div>
  );
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
import { searchLetters } from '../../lib/searchLetters.js';
