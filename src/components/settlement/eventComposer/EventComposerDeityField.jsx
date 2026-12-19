/**
 * EventComposerDeityField — the patron + cult inputs for the Make Changes composer.
 * It feeds the staged SET_PRIMARY_DEITY / IMPOSE_CULT events: the user picks a
 * deity ref here, and buildEvent resolves the frozen snapshot from customContent at
 * build time, byte-identical to the setPrimaryDeity / imposeCult store actions the
 * map uses.
 *
 * FAITH SEAM: the premium gate returns FIRST (UpsellOrEmpty). No deity name — no
 * options, no cult list, no capacity hint — renders while canUseCustom is false;
 * anon/free users see only the upsell copy and the pricing-moment CTA. Deity data
 * comes from the active execution context (the campaign's pinned binding when
 * one is active, otherwise the user's own library) plus the settlement's embedded
 * snapshots — never config.latentPantheon.
 *
 * OUR-floor identity: the shared resolveDeityForEvent() mints the account-scoped
 * identity ref (deity:<scope>:<slug>) via mintDeityRef and keeps lawAxis in the
 * snapshot (deitySnapshotFrom), so a deity staged from the dossier and one assigned
 * from the map never fork identity — THEIRS resolveDeitySnapshot does not exist here
 * and would drop both. canStageDeityEvent() runs the SAME placement probe the store
 * does (reconcileCultImposition), so Apply stays disabled on a no-op / refused imposition.
 */

import { useMemo } from 'react';
import { buildRegistry, customRefIdFromItem, mintDeityRef } from '../../../lib/customRegistry.js';
import { reconcileCultImposition, capacityForTier } from '../../../domain/worldPulse/religionState.js';
import { deitySnapshotFrom } from '../../../domain/deitySnapshot.js';
import { MUTED, sans, FS } from '../../theme.js';
import Button from '../../primitives/Button.jsx';
import AvailableAtLaunchPill from '../../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen, customContentShown } from '../../../lib/launchGate.js';
import { navigate } from '../../../hooks/useRoute.js';
import { Field } from './Field.jsx';
import { selectStyle } from './EventComposerConstants.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import { proseFontSize } from '../../../design/proseScale.js';
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js';

function listDeities(customContent) {
  return buildRegistry(customContent || {}).listCustom('deities');
}
const refOf = (d) => d.refId || customRefIdFromItem(d.raw);

const patronRefOf = (config) => config.primaryDeityRef || config.primaryDeitySnapshot?._deityRef || '';
const cultListOf = (config) => (Array.isArray(config.cultDeitySnapshots) ? config.cultDeitySnapshots : []);

/**
 * Resolve a picked deity ref against the user's custom registry into the exact
 * { deityRef, snapshot } the store's embed-on-assign bridge writes: the minted
 * account-scoped identity ref + the self-contained snapshot (with lawAxis). Shared
 * by canStageDeityEvent (below) and buildEvent.js so both stay byte-identical to
 * settlementDeityHelpers.setPrimaryDeityImpl / imposeCultImpl.
 */
export function resolveDeityForEvent(customContent, refId) {
  const entry = buildRegistry(customContent || {}).resolve(refId);
  if (!entry?.raw) return null;
  return { deityRef: mintDeityRef(entry.raw) || refId, snapshot: deitySnapshotFrom(entry.raw) };
}

/**
 * Can the currently-formed deity event be staged WITHOUT being a no-op or a
 * refused imposition? Mirrors the guards in setPrimaryDeity / imposeCult so the
 * composer's Apply stays disabled until the action would actually land.
 */
export function canStageDeityEvent({ type, settlement, deityRef, deityMode, cultRemoveRef, customContent, canUseCustom }) {
  if (!canUseCustom) return false;
  // Nothing from the library is given while the custom content page is closed
  // (src/lib/underDevelopment.js); removing what the town carries still stages.
  if (doorClosed(DOOR.CUSTOM_CONTENT) && deityMode !== 'remove') return false;
  const config = settlement?.config || {};
  if (type === 'SET_PRIMARY_DEITY') {
    if (deityMode === 'remove') return !!config.primaryDeitySnapshot; // removing requires a patron to remove
    return !!resolveDeityForEvent(customContent, deityRef);           // assigning requires a resolvable deity
  }
  if (type === 'IMPOSE_CULT') {
    const cults = cultListOf(config);
    if (deityMode === 'remove') {
      return !!cultRemoveRef && cults.some(c => String(c._deityRef || c.name || '') === String(cultRemoveRef));
    }
    const resolved = resolveDeityForEvent(customContent, deityRef);
    if (!resolved) return false;
    const probe = reconcileCultImposition({
      patron: config.primaryDeitySnapshot || null,
      cults,
      tier: settlement?.tier || config.tier || 'village',
      deity: { _deityRef: resolved.deityRef, ...resolved.snapshot },
    });
    return probe.action !== 'refused';
  }
  return false;
}

function UpsellOrEmpty({ label, prompt, canUseCustom, hasDeities, setPurchaseModalOpen }) {
  const mobile = useIsMobile();
  if (!canUseCustom) {
    // Purchases stay closed until launch (lib/launchGate.js): the upgrade CTA is
    // disabled and wears the Available at launch pill.
    const purchasesAreOpen = purchasesOpen();
    return (
      <Field label={label}>
        <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, lineHeight: 1.5, maxWidth: 320 }}>
          {prompt}{' '}
          <Button variant="ghost" size="sm" disabled={!purchasesAreOpen} onClick={() => setPurchaseModalOpen?.(true)} style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}>
            Upgrade to premium
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>{' '}
          to author and assign deities.
        </div>
      </Field>
    );
  }
  if (!hasDeities) {
    // Its one control opens the custom content page: while the build hides that page
    // (lib/launchGate.js customContentShown) the control and its sentence are not drawn.
    if (!customContentShown()) return null;
    return (
      <Field label={label}>
        <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, lineHeight: 1.5, maxWidth: 320 }}>
          No deities authored yet.{' '}
          <Button variant="ghost" size="sm" onClick={() => navigate('compendium', { search: '?mode=custom&cat=deities' })}>Author a deity</Button>{' '}
          to assign one here.
        </div>
      </Field>
    );
  }
  return null;
}

export function EventComposerDeityField({
  type, settlement, customContent, canUseCustom, setPurchaseModalOpen,
  deityRef, setDeityRef, deityMode, setDeityMode, cultRemoveRef, setCultRemoveRef,
}) {
  const mobile = useIsMobile();
  const deities = useMemo(() => listDeities(customContent), [customContent]);
  const config = settlement?.config || {};
  // Withheld while the custom content page is closed (src/lib/underDevelopment.js):
  // the field, its upgrade line and its empty state alike.
  if (doorClosed(DOOR.CUSTOM_CONTENT)) return null;

  const gate = (
    <UpsellOrEmpty
      label={type === 'IMPOSE_CULT' ? 'Cult' : 'Patron deity'}
      prompt={type === 'IMPOSE_CULT'
        ? 'Impose minor cults beneath the patron to seed a contested pantheon.'
        : 'Assign a patron god to drive the religion layer.'}
      canUseCustom={canUseCustom}
      hasDeities={deities.length > 0}
      setPurchaseModalOpen={setPurchaseModalOpen}
    />
  );
  // FAITH SEAM — gate FIRST: no deity name renders past this point while the user
  // lacks the premium custom-content entitlement or has authored no deities.
  if (!canUseCustom || deities.length === 0) return gate;

  if (type === 'SET_PRIMARY_DEITY') {
    const currentRef = patronRefOf(config);
    const value = deityMode === 'remove' ? '' : (deityRef || currentRef);
    return (
      <Field label="Patron deity" hint="Stages this settlement's patron; choose No patron to clear it">
        <select
          value={value}
          onChange={e => { const v = e.target.value; if (!v) { setDeityMode('remove'); setDeityRef(''); } else { setDeityMode('assign'); setDeityRef(v); } }}
          style={selectStyle(mobile)}
        >
          <option value="">No patron deity (dormant)</option>
          {deities.map(d => { const ref = refOf(d); return <option key={ref} value={ref}>{d.name}</option>; })}
        </select>
      </Field>
    );
  }

  // IMPOSE_CULT
  const cults = cultListOf(config);
  const patronRef = patronRefOf(config);
  const tier = settlement?.tier || config.tier || 'village';
  const cultCapacity = Math.max(0, capacityForTier(tier) - (config.primaryDeitySnapshot ? 1 : 0));
  const cultRefs = new Set(cults.map(c => String(c._deityRef || c.name || '')));
  const addOptions = deities.filter(d => { const ref = refOf(d); return ref !== patronRef && !cultRefs.has(ref); });

  return (
    <>
      <Field label="Cult action" hint={`${cults.length} / ${cultCapacity} cult slots filled`}>
        <select
          value={deityMode === 'remove' ? 'remove' : 'add'}
          onChange={e => { setDeityMode(e.target.value === 'remove' ? 'remove' : 'assign'); setDeityRef(''); setCultRemoveRef(''); }}
          style={selectStyle(mobile)}
          disabled={cults.length === 0}
        >
          <option value="add">Impose a cult</option>
          {cults.length > 0 && <option value="remove">Remove a cult</option>}
        </select>
      </Field>
      {deityMode === 'remove' ? (
        <Field label="Cult to remove">
          <select value={cultRemoveRef || ''} onChange={e => setCultRemoveRef(e.target.value)} style={selectStyle(mobile)}>
            <option value="">Pick a cult…</option>
            {cults.map(c => { const ref = String(c._deityRef || c.name || ''); return <option key={ref} value={ref}>{c.name}</option>; })}
          </select>
        </Field>
      ) : cultCapacity === 0 ? (
        <Field label="Cult">
          <div style={{ fontSize: proseFontSize(FS.micro, mobile), color: MUTED, lineHeight: 1.5, maxWidth: 280, fontFamily: sans, padding: '5px 0' }}>
            This settlement is too small to sustain a cult beneath its patron. Larger settlements hold more faiths.
          </div>
        </Field>
      ) : (
        <Field label="Cult to impose" hint="One faith per temperament × alignment niche; the patron's niche sparks a contest">
          <select value={deityRef || ''} onChange={e => setDeityRef(e.target.value)} style={selectStyle(mobile)} disabled={addOptions.length === 0}>
            <option value="">{addOptions.length ? 'Impose a cult…' : 'No more deities to impose'}</option>
            {addOptions.map(d => { const ref = refOf(d); return <option key={ref} value={ref}>{d.name}</option>; })}
          </select>
        </Field>
      )}
    </>
  );
}
