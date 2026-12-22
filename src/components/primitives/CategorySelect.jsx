/**
 * CategorySelect.jsx — the shared category dropdown for custom content.
 *
 * Built-in categories for the type + dynamic "– Custom" categories (any value a
 * user typed that isn't built-in, shared across all types) + a "+ New category…"
 * option that swaps to a text fill-out. The "– Custom" suffix is DISPLAY ONLY —
 * the bare value is stored on the item, so it matches the generation taxonomy.
 *
 * Custom categories live as long as some item uses them: the option list is
 * derived from live customContent by categoryOptions(), so a deleted item's
 * category drops out automatically.
 */
import { useState } from 'react';

import { categoryOptions } from '../../domain/customCategories.js';
import { FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE INK BLOTS (LOOK BUTTONS 1, U7): the two actions of the add row are ordinary actions, the sepia ink and its words
const SEPIA_INK = 'var(--oc-btn-blotsepia)';
const SEPIA_WORDS = 'var(--oc-btn-blotsepiaink)';

const NEW = '__new__';
const INK = swatch['#1B1408'];
const sans = '"Nunito", system-ui, sans-serif';

export default function CategorySelect({
  type, value = '', onChange, customContent, style = {},
  id = undefined,
  ariaLabelledBy = undefined,
  // Optional overrides so the same picker drives non-`category` fields (e.g.
  // `satisfies`). `options` supplies the lists directly; builtins may be plain
  // strings (value===label) or { value, label } pairs (e.g. a key-stored field).
  options = null, placeholder = 'Select category…', newLabel = '+ New category…',
  maxLength = undefined,
}) {
  const mobile = useIsMobile();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const raw = options || categoryOptions(type, customContent);
  const asPair = (b) => (typeof b === 'string' ? { value: b, label: categoryPrinted(type, b) } : b);
  // The site's own kinds A to Z by the words printed, then the maker's own A to Z (LISTS 205); the stored words do not move.
  const builtins = orderByName((raw.builtins || []).map(asPair), (b) => b.label);
  const customs = orderByName((raw.customs || []).map((c) => (typeof c === 'string' ? c : c.value)), (c) => c);

  if (adding) {
    const commit = () => { const v = text.trim(); setAdding(false); setText(''); if (v) onChange?.(v); };
    return (
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <input
          id={id}
          aria-labelledby={ariaLabelledBy}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- focus the just-revealed inline name field
          autoFocus
          aria-label="New category name"
          value={text}
          maxLength={maxLength}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } if (e.key === 'Escape') { setAdding(false); setText(''); } }}
          placeholder="New category name…"
          style={{ ...style, flex: 1 }}
        />
        <button type="button" onClick={commit} className="sf-blot" style={{ padding: '4px 9px', '--blot-ink': SEPIA_INK, border: '1px solid var(--blot-line, transparent)', background: 'var(--blot-fill, transparent)', '--blot-words': SEPIA_WORDS, color: 'var(--blot-on, var(--oc-ink-body))', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, cursor: 'pointer' }}>Add</button>
        <button type="button" onClick={() => { setAdding(false); setText(''); }} className="sf-blot" style={{ padding: '4px 9px', '--blot-ink': SEPIA_INK, border: '1px solid var(--blot-line, transparent)', background: 'var(--blot-fill, transparent)', '--blot-words': SEPIA_WORDS, color: 'var(--blot-on, var(--oc-ink-body))', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), cursor: 'pointer' }}>Cancel</button>
      </div>
    );
  }

  const lc = (s) => String(s).toLowerCase();
  const isKnownCustom = value && customs.some((c) => lc(c) === lc(value));
  const isBuiltin = value && builtins.some((b) => lc(b.value) === lc(value));

  return (
    <select
      id={id}
      aria-labelledby={ariaLabelledBy}
      value={value || ''}
      onChange={(e) => { const v = e.target.value; if (v === NEW) setAdding(true); else onChange?.(v); }}
      style={{ color: INK, ...style }}
    >
      <option value="">{placeholder}</option>
      <optgroup label="Standard">
        {builtins.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
      </optgroup>
      {customs.length > 0 && (
        <optgroup label="Custom">
          {customs.map((c) => <option key={c} value={c}>{c} – Custom</option>)}
        </optgroup>
      )}
      {/* A just-typed value not yet reflected in the derived lists. */}
      {value && !isBuiltin && !isKnownCustom && <option value={value}>{value} – Custom</option>}
      <option value={NEW}>{newLabel}</option>
    </select>
  );
}
import { printedGroupingOf } from '../../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 205; at the end of the file, so no cited line moves
import { serviceTypeKeyFromCategory } from '../../domain/customCategories.js';
import { serviceLabel } from '../../domain/display/servicesDisplay.js';

/** The six kinds of goods whose printed word is not the stored one. @type {Readonly<Record<string, string>>} */
const GOODS_PRINTED = Object.freeze({ 'Raw Materials': 'Raw materials', 'Food/Processed': 'Processed food' });

/** A built-in kind as the pages print it: a service's by the one table of the kinds (LISTS W1), a good's by its six kinds. */
function categoryPrinted(type, stored) {
  const key = type === 'services' ? serviceTypeKeyFromCategory(stored) : null;
  if (key) return serviceLabel(key);
  return (type === 'tradeGoods' && GOODS_PRINTED[stored]) || printedGroupingOf(stored);
}
