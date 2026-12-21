/**
 * EventComposerTargetField — the per-event-type "Target" control. Renders the
 * right picker for the active event: catalog pickers (institution / stressor),
 * grouped selects (faction / ruling power / promote-demote NPC pair), the
 * trade-good datalist input, the resource catalog + custom escape hatch, the
 * dossier-entity dropdown, or a free-text fallback.
 *
 * Extracted verbatim from EventComposer.jsx (behavior-preserving decomposition):
 * this is the `{(() => { ... })()}` block from the form. All state lives in the
 * parent and is passed in as props; this component is purely presentational.
 */

import { X } from 'lucide-react';
import CatalogPicker from '../CatalogPicker.jsx';
import IconButton from '../../primitives/IconButton.jsx';
import { MUTED, FS } from '../../theme.js';
import { buildTargetOptions } from './helpers.js';
import { AFFORDANCE_MANIFEST } from '../../../domain/events/affordanceManifest.js';
import { Field } from './Field.jsx';
import {
  TARGET_ENTITY_BY_EVENT, CUSTOM_RESOURCE_OPTION,
  inputStyle, selectStyle, pickedChipStyle,
} from './EventComposerConstants.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../../design/proseScale.js';
import { customContentMayDraw } from '../../../lib/customContentDraw.js';

export function EventComposerTargetField({
  type, target, setTarget, setDesc, spec, settlement,
  setAddCategory, setStressorPick, stressorPick,
  setCustomResourceName, customResourceName,
  setSwapWithNpcId, swapWithNpcId,
  institutionCatalogItems, institutionCategories,
  stressorPickerItems, rulingPowerOptions, factionGroups,
  tradeGoodSuggestions, resourceCatalogOptions, npcSwapGroups,
}) {
  // Catalog-backed adds. Institutions come from the catalog picker
  // (searchable, filtered to what's not already here); factions from
  // the descriptor compendium, grouped by category and filtered the
  // same way. Both set the event target to the chosen name — no free
  // typing of names the engine already knows.
  const mobile = useIsMobile();
  // While the custom content page is closed (lib/customContentDraw.js) nothing here
  // sells a custom target: the words and the filter that name one are withheld.
  const mayDraw = customContentMayDraw();
  if (type === 'ADD_INSTITUTION') {
    return (
      <Field label="Institution" hint={target ? `Adding: ${target}` : 'Pick from the catalogue'}>
        {target && (
          <div style={pickedChipStyle(mobile)}>
            <span>{target}</span>
            <IconButton Icon={X} label="Remove institution" title="Clear" onClick={() => { setTarget(''); setAddCategory(''); }} tone="ghost" size="sm" />
          </div>
        )}
        <CatalogPicker
          closeOnPick
          items={institutionCatalogItems}
          onAdd={(item) => { setTarget(item.name); setAddCategory(item.category || 'civic'); }}
          placeholder="Search institutions..."
          example="blacksmith"
          categoryFilters={institutionCategories}
          triggerLabel={target ? 'Pick a different institution' : undefined}
        />
      </Field>
    );
  }
  if (type === 'APPLY_STRESSOR') {
    return (
      <Field label="Stressor" hint={target ? `Applying: ${stressorPick?.name || target}` : (mayDraw ? 'Pick from the full catalogue (incl. custom)' : 'Pick from the full catalogue')}>
        {target && (
          <div style={pickedChipStyle(mobile)}>
            <span>{stressorPick?.name || target}</span>
            <IconButton Icon={X} label="Remove stressor" title="Clear" onClick={() => { setTarget(''); setStressorPick(null); }} tone="ghost" size="sm" />
          </div>
        )}
        <CatalogPicker
          closeOnPick
          items={stressorPickerItems}
          onAdd={(item) => { setTarget(item.key); setStressorPick(item); }}
          placeholder="Search stressors..."
          example="famine"
          categoryFilters={mayDraw ? ['Settlement', 'Campaign', 'Custom'] : ['Settlement', 'Campaign']}
          triggerLabel={target ? 'Pick a different stressor' : undefined}
        />
      </Field>
    );
  }
  if (type === 'CHANGE_RULING_POWER') {
    return (
      <Field label="New ruling power" hint={spec?.targetPrompt}>
        <select value={target} onChange={e => setTarget(e.target.value)} style={selectStyle(mobile)}>
          <option value="">Pick a power</option>
          {rulingPowerOptions.map(o => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
        {rulingPowerOptions.length === 0 && (
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontStyle: 'italic', color: MUTED, opacity: 0.8 }}>
            No other power is present here. Add a power first.
          </span>
        )}
      </Field>
    );
  }
  if (type === 'ADD_FACTION') {
    // Picking a CUSTOM faction prefills the editable Description with its
    // authored compendium description — that is the only channel by which the
    // authored text reaches the created faction (event.description →
    // addFaction → faction.description). Built-in picks leave Description
    // alone (descriptors carry no prose, and the DM may have typed their own).
    const pickFaction = (name) => {
      setTarget(name);
      const custom = factionGroups.find(g => g.category === 'custom')
        ?.options.find(o => o.name === name);
      if (custom?.description) setDesc(custom.description);
    };
    return (
      <Field label="Power" hint="Choose a power that isn't here yet">
        <select value={target} onChange={e => pickFaction(e.target.value)} aria-label="Power" style={selectStyle(mobile)}>
          <option value="">Select a power</option>
          {factionGroups.map(g => (
            <optgroup key={g.category} label={g.label}>
              {g.options.map(o => <option key={o.name} value={o.name}>{o.name}</option>)}
            </optgroup>
          ))}
        </select>
        {factionGroups.length === 0 && (
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontStyle: 'italic', color: MUTED, opacity: 0.8 }}>
            {mayDraw
              ? 'Every catalogued power is already present. Author a new one in your Compendium and it appears here.'
              : 'Every catalogued power is already present.'}
          </span>
        )}
      </Field>
    );
  }
  // ADD_TRADE_GOOD — free text with catalog suggestions; the label is
  // the storage format, so anything typed is a valid good.
  if (type === 'ADD_TRADE_GOOD') {
    return (
      <Field label="Good" hint={spec?.targetPrompt}>
        <input
          list="event-trade-good-suggestions"
          value={target}
          onChange={e => setTarget(e.target.value)}
          placeholder="Type a label or pick a suggestion"
          aria-label="Good"
          style={inputStyle(mobile)}
        />
        <datalist id="event-trade-good-suggestions">
          {tradeGoodSuggestions.map(n => <option key={n} value={n} aria-label={n} />)}
        </datalist>
      </Field>
    );
  }
  // ADD_RESOURCE — catalog select (label shown, underscore key stored)
  // plus a "Custom resource…" escape hatch with a free-text name.
  if (type === 'ADD_RESOURCE') {
    return (
      <Field label="Resource" hint={target === CUSTOM_RESOURCE_OPTION ? 'Name the custom resource' : spec?.targetPrompt}>
        <select
          value={target}
          onChange={e => { setTarget(e.target.value); setCustomResourceName(''); }}
          style={selectStyle(mobile)}
        >
          <option value="">Pick a resource</option>
          {resourceCatalogOptions.map(o => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
          <option value={CUSTOM_RESOURCE_OPTION}>Custom resource…</option>
        </select>
        {target === CUSTOM_RESOURCE_OPTION && (
          <input
            value={customResourceName}
            onChange={e => setCustomResourceName(e.target.value)}
            placeholder='e.g. "Moonpetal grove"'
            aria-label="Custom resource name"
            style={{ ...inputStyle(mobile), marginTop: 4 }}
          />
        )}
      </Field>
    );
  }
  // PROMOTE_NPC / DEMOTE_NPC — pick the NPC (grouped by faction), then
  // the same-faction counterpart they swap standing with.
  if (type === 'PROMOTE_NPC' || type === 'DEMOTE_NPC') {
    const pickedGroup = npcSwapGroups.find(g => g.npcs.some(n => n.id === target));
    const counterparts = pickedGroup ? pickedGroup.npcs.filter(n => n.id !== target) : [];
    return (
      <>
        <Field label="NPC" hint={spec?.targetPrompt}>
          <select
            value={target}
            onChange={e => { setTarget(e.target.value); setSwapWithNpcId(''); }}
            style={selectStyle(mobile)}
          >
            <option value="">Pick an NPC</option>
            {npcSwapGroups.map(g => (
              <optgroup key={g.faction} label={g.faction}>
                {g.npcs.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field
          label={type === 'PROMOTE_NPC' ? 'Displaces' : 'Displaced by'}
          hint="Same power: the two swap standing"
        >
          <select
            value={swapWithNpcId}
            onChange={e => setSwapWithNpcId(e.target.value)}
            style={selectStyle(mobile)}
            disabled={!target}
          >
            <option value="">Pick the counterpart</option>
            {counterparts.map(n => (
              <option key={n.id} value={n.id}>{n.name}</option>
            ))}
          </select>
        </Field>
      </>
    );
  }
  // Code-review fix: source the target from existing dossier
  // entities rather than asking the user to type a name that
  // must match. Falls back to a text input for ADD_* events
  // (new entities) and route-type events that aren't in the
  // dossier as discrete records.
  const collectionKey = TARGET_ENTITY_BY_EVENT[type];
  // §3: options are CURRENT-STATE-FILTERED through the manifest — a verb with a
  // targetOptions override lists only what its handler will actually accept
  // (compromised entities for Expose corruption, depleted resources for
  // Recover, impaired entities for Restore, clean NPCs for Impose corruption).
  const manifestOptions = AFFORDANCE_MANIFEST[type]?.targetOptions;
  const targetOpts = manifestOptions ? manifestOptions(settlement) : buildTargetOptions(settlement, collectionKey);
  if (collectionKey && targetOpts.length > 0) {
    return (
      <Field label="Target" hint={spec?.targetPrompt}>
        <select
          value={target}
          onChange={e => setTarget(e.target.value)}
          style={selectStyle(mobile)}
        >
          <option value="">Pick a {collectionKey.replace(/s$/, '')}</option>
          {targetOpts.map(o => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </Field>
    );
  }
  // No collection or empty list → keep the free text input so
  // the user can still author an event (e.g. ADD_NPC of a brand
  // new NPC, CUT_TRADE_ROUTE without a tracked route record).
  return (
    <Field label="Target" hint={spec?.targetPrompt}>
      <input
        value={target}
        onChange={e => setTarget(e.target.value)}
        placeholder={spec?.targetPrompt || 'optional'}
        aria-label="Target"
        style={inputStyle(mobile)}
      />
    </Field>
  );
}
