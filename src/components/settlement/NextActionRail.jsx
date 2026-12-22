/**
 * NextActionRail — Phase-aware "what should I do next?" panel.
 *
 * The audit's single highest-leverage UX win. Every action that
 * matters at the current state is gathered here, with at most one
 * promoted to primary. The primary follows a deterministic ladder:
 *
 *   draft + unsaved        → Save Draft
 *   draft + saved          → Canonize for Campaign
 *   canon + not in Realm   → Send it to the Realm   (the gold lifecycle rung)
 *   canon + in Realm       → Apply an event
 *
 * Secondaries (Polish, Export, Place on Map, Edit) are always offered
 * when applicable. The rail itself enforces a 5-item visible cap; the
 * rest go into a "Show more" disclosure (handled by ActionRail).
 *
 * The rail does NOT do any of the actions. It dispatches into the
 * existing handlers — this is purely an aggregation surface.
 *
 * RESTORED @ S2r-a (owner's BASE RULING, 2026-07-18): revived from
 * origin/master (d024286e). The ONLY adaptation is copy access: the retired
 * `copy/strings.js` `COPY` map migrated to `copy/en.js` (read via `t()`), so
 * every `COPY.x.y` became `t('x.y')` and the `*HintFn(cost)` calls became
 * `t('ai.*Hint', { cost })` templates. Behavior and store reads are unchanged.
 *
 * THE REALM DOOR (lib/underDevelopment.js; the owner's order of 2026-12-06): while it is
 * closed neither Realm step ("Send it to the Realm", "Open the Realm") is offered, and the
 * ladder's next rung becomes the primary by its own order.
 */

import { useState } from 'react';
import {
  Save, BookMarked, Zap, Sparkles, FileText, MapPin, Edit3, Drama, Lock,
} from 'lucide-react';
import { useStore } from '../../store/index.js';
import { getAiCostForModel, getTierDisplayName } from '../../config/pricing.js';
import ActionRail from '../primitives/ActionRail.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { resolveExportAccess } from '../BuyThisDossier.jsx';
import { t } from '../../copy/index.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { CANONIZE_LINE_SHOWN } from '../../config/bookmarkLines.js';

/**
 * @param {Object} props
 * @param {Object} props.settlement              current settlement
 * @param {Object} [props.save]                  saved-settlement record (optional)
 * @param {Object} props.handlers                wired action handlers from SettlementDetail
 * @param {() => void} props.handlers.onSave
 * @param {() => void} props.handlers.onCanonize
 * @param {() => void} props.handlers.onApplyEvent     scrolls to / focuses EventComposer
 * @param {() => void} props.handlers.onPolishAi
 * @param {() => void} props.handlers.onExport
 * @param {() => void} [props.handlers.onPlaceOnMap]    enters / opens the Realm
 * @param {() => void} [props.handlers.onEdit]
 * @param {boolean} [props.simulated]    whether the settlement's realm is clock-bound (in the Realm)
 */
export default function NextActionRail({ settlement, save, handlers, simulated = false, canEdit = false, galleryPublished = false }) {
  const phase      = useStore(s => s.phase);
  const eventCount = useStore(s => s.eventLog?.length ?? 0);
  const aiSettlement = useStore(s => s.aiSettlement);
  const aiDailyLife  = useStore(s => s.aiDailyLife);
  // "Narrated" means EITHER prose layer exists — the refined-settlement pass or
  // the daily-life pass — in the live store OR the persisted save. The save keeps
  // both under `aiData` (never a top-level `save.aiSettlement`), so a
  // daily-life-only save is correctly treated as narrated and gets the
  // (confirm-gated) Regenerate rung, not the credit-spending first-narrate Polish.
  const narrated = !!(
    aiSettlement || aiDailyLife
    || save?.aiData?.aiSettlement || save?.aiData?.aiDailyLife
  );

  // Pre-launch lockout (lib/launchGate.js). The Export rung is a PURCHASE only for
  // an owner without export access: the handlers route that owner to the $2.99
  // ExportUnlockDialog, while an export-capable tier or a held durable right opens
  // the variant sheet. This is the same resolveExportAccess decision, over the same
  // store reads, that SettlementDetail feeds the handlers (the rail mounts only
  // for a saved record, whose id is `save.id`).
  const purchasesAreOpen = purchasesOpen();
  const saveId = save?.id ?? null;
  const authTier = useStore(s => s.auth?.tier);
  const modelPreference = useStore(s => s.auth?.modelPreference); // the price shown is the price charged (MEND 2 (E))
  const canExportFreely = useStore(s => (typeof s.isElevated === 'function' && s.isElevated())
    || (typeof s.canExport === 'function' && s.canExport()));
  const cachedEntitlement = useStore(s => (saveId ? s.dossierEntitlements?.[saveId] : undefined));
  const exportIsPurchase = !resolveExportAccess({
    tier: authTier, canExportFreely, saveId, entitled: cachedEntitlement === true,
  }).allowed;

  // Regenerate discards the existing prose and re-spends credits, so the rung
  // routes through a discard-confirm before firing the real action. Owning the
  // dialog here keeps the regenerate lifecycle on the rail (and SettlementDetail
  // at its size ratchet).
  const [confirmRegen, setConfirmRegen] = useState(false);
  const railHandlers = handlers.onRegenerateAi
    ? { ...handlers, onRegenerateAi: () => setConfirmRegen(true) }
    : handlers;

  const items = computeItems({
    phase, eventCount, narrated, simulated, settlement, save, handlers: railHandlers, canEdit, galleryPublished,
    purchasesAreOpen, exportIsPurchase, modelPreference,
  });
  if (!items.length) return null;
  return (
    <>
      {/* Owner order (2026-07-22): the panel is renamed "Actions" and hosts the
          settlement's verbs (relocated out of the header toolbar). */}
      <ActionRail title="Actions" items={items} />
      <ConfirmDialog
        open={confirmRegen}
        tone="warning"
        title="Narrate again?"
        body={`The narration is replaced, and this spends ${getAiCostForModel('narrative', modelPreference)} credits. This cannot be undone.`}
        confirmLabel="Narrate again"
        onConfirm={() => { setConfirmRegen(false); handlers.onRegenerateAi?.(); }}
        onCancel={() => setConfirmRegen(false)}
      />
    </>
  );
}

/**
 * A locked purchase rung: disabled and wearing the pill on its hint line. The pill is
 * the ONE place the words "Available at launch" appear (the owner, 2026-11-09: "The
 * available at launch is in the pill for the button"), so the row carries no
 * `disabledReason` and its tooltip stays its label. The hint line (not the tag slot) carries the pill because
 * it sits inside the row under the label and is announced through the row's
 * aria-describedby; the tag slot would frame the pill in a second parchment chip.
 */
function lockForLaunch(item) {
  return {
    ...item,
    disabled: true,
    hint: (
      <>
        {item.hint}
        <span style={{ display: 'block', marginTop: item.hint ? 4 : 0 }}>
          <AvailableAtLaunchPill />
        </span>
      </>
    ),
  };
}

/** Pure derivation — testable without the store. */
export function computeItems({
  phase, eventCount, narrated, simulated, settlement, save, handlers, canEdit = false, galleryPublished = false,
  purchasesAreOpen = true, exportIsPurchase = false, narrationFree = false, modelPreference = null,
}) {
  // `settlement` is destructured (previously dropped as `_settlement`) so callers
  // that branch on it can. The current ladder reads phase/event/narrated facts;
  // settlement is kept available for future phase-aware rungs.
  void settlement;
  // The share control's one word names the panel whole in every state (FRAME WORDS 1, W11); its listed state is the form's.
  void galleryPublished;
  const items = [];
  // The Realm (map chains) is gated to the Cartographer subscription tier
  // (authSlice TIER_GATE: mapChains is premium-only). We surface the required
  // tier name as a small text tag on the rung that enters the Realm, resolved
  // from the canonical tier display map (never a hardcoded literal).
  const realmTier = getTierDisplayName('premium');
  // The Realm steps are offered only while the realm door is open.
  const realmOpen = !doorClosed(DOOR.REALM);

  // ── Primary ladder ──────────────────────────────────────────────────
  // The first applicable rung is promoted; the rest fall through as
  // secondaries.
  //
  // The Save-Draft rung is doubly unreachable on the saved-detail surface: that
  // surface mounts the rail only for an already-saved record (`save` is truthy),
  // and SettlementDetail intentionally never wires `handlers.onSave`. Both the
  // `!save` and the `handlers.onSave` guards below therefore gate it off there.
  // The rung is kept (not dropped) so the rail stays reusable on a future
  // unsaved-draft surface that does pass an onSave handler.
  if (phase === 'draft' && !save && handlers.onSave) {
    items.push({
      id: 'save', primary: true, Icon: Save,
      label: t('save.primary'),
      hint:  'Saving keeps this draft for later editing.',
      onClick: handlers.onSave,
    });
  } else if (phase === 'draft' && handlers.onCanonize) {
    // HIDDEN WHILE ITS SWITCH IS CLOSED (config/bookmarkLines.js; EDIT PAGE 6, (A1)): the rung is not drawn; nothing else moves.
    if (CANONIZE_LINE_SHOWN) items.push({
      id: 'canonize', primary: true, Icon: BookMarked,
      label: t('detail.canonizeCta'),
      hint:  t('detail.canonizeHint'),
      onClick: handlers.onCanonize,
    });
  } else if (phase === 'canon' && !simulated && realmOpen && handlers.onPlaceOnMap) {
    // The gold lifecycle rung: a canonized settlement that has not yet entered
    // the Realm. Naming the destination gives the next step strong scent (P3/P9).
    items.push({
      id: 'send_to_realm', primary: true, Icon: MapPin,
      label: t('detail.sendToRealmCta'),
      tag:   realmTier,
      hint:  t('detail.sendToRealmHint'),
      onClick: handlers.onPlaceOnMap,
    });
  } else if (phase === 'canon' && handlers.onApplyEvent) {
    items.push({
      id: 'apply_event', primary: true, Icon: Zap,
      label: 'Apply an event',
      hint:  eventCount === 0
        ? 'A change in the world becomes part of the timeline.'
        : `Timeline has ${eventCount} entr${eventCount === 1 ? 'y' : 'ies'}.`,
      onClick: handlers.onApplyEvent,
    });
  }

  // ── Secondaries — always offered when applicable ────────────────────
  // Owner order (2026-07-22): the header toolbar's verbs are relocated here.
  // Order after the primary (Mark Canon / lifecycle rung): Session Mode, Edit,
  // then the paid narration + the export / share cluster.
  if (handlers.onSessionMode) {
    items.push({
      id: 'session', Icon: Drama,
      label: 'Session mode',
      hint:  'Shows this dossier for play at the table.',
      onClick: handlers.onSessionMode,
    });
  }
  // Edit — Cartographer-gated. A non-subscriber still sees the rung (labeled
  // "Edit (Cartographer)" with a lock) so the upsell survives the move; the handler
  // routes to toggleEditMode or the purchase modal in useNextActionRailHandlers.
  if (handlers.onEdit) {
    const editItem = {
      id: 'edit', Icon: canEdit ? Edit3 : Lock,
      label: 'Full editor',
      hint:  canEdit
        ? (phase === 'canon'
            ? 'A correction outside the timeline.'
            : 'Edited NPCs are kept when NPCs are regenerated.')
        : 'Cartographer',
      onClick: handlers.onEdit,
    };
    // Only the non-subscriber "Edit (Cartographer)" upsell is a purchase.
    items.push(!canEdit && !purchasesAreOpen ? lockForLaunch(editItem) : editItem);
  }
  if (!narrated && handlers.onPolishAi) {
    items.push({
      id: 'polish', Icon: Sparkles,
      label: t('ai.polishCta'),
      hint:  narrationFree ? t('ai.freeHint') : t('ai.inlineHint', { cost: getAiCostForModel('narrative', modelPreference) }),
      onClick: handlers.onPolishAi,
    });
  }
  // Once a narrative exists, the first-narrate rung is replaced by Regenerate —
  // the (confirm-gated, credit-spending) re-roll that used to live as a button in
  // the dossier header. Surfacing it here keeps narration's full lifecycle on the
  // rail, decoupled from the dossier/editor.
  if (narrated && handlers.onRegenerateAi) {
    items.push({
      id: 'regenerate', Icon: Sparkles,
      label: t('ai.regenerateCta'),
      hint:  narrationFree ? t('ai.freeHint') : t('ai.regenerateHint', { cost: getAiCostForModel('narrative', modelPreference) }),
      onClick: handlers.onRegenerateAi,
    });
  }
  if (handlers.onExport) {
    // exportGate (X-53): before launch the rung is the launch teaser for every non-staff
    // account (ActionRail wraps it in LaunchGatedExport). A rung that is a PURCHASE keeps the
    // purchase lock below (the owner's 2026-09-16 rule), which the teaser does not replace.
    const exportItem = {
      id: 'export', Icon: FileText,
      label: handlers.exportWords ?? t('export.primaryCta'),
      onClick: handlers.onExport,
      exportGate: true,
    };
    items.push(exportIsPurchase && !purchasesAreOpen ? lockForLaunch({ ...exportItem, exportGate: false }) : exportItem);
  }
  // Export Image — WITHHELD (the owner, 2026-09-19): the share card belongs to the map it
  // was drawn for, and that map is still being made. The handler plumbing stays so the
  // rung returns by restoring this block; nothing renders until then.
  // "Share" LEFT THE READING PAGES (EDIT TABS 6, unit (c); the owner's standard (viii) of 2026-12-19): the share line stands only
  // in the bookmark of the Community tab's Sharing page (gallery/MakerSharing.jsx); a maker reaches Sharing through the Community
  // tab. The handler plumbing (`onShare`) stays.
  // Once the settlement is in the Realm, the gold primary above is no longer the
  // realm rung, so offer "Open the Realm" as an anytime secondary to return to it.
  if (phase === 'canon' && simulated && realmOpen && handlers.onPlaceOnMap) {
    items.push({
      id: 'open_realm', Icon: MapPin,
      label: t('detail.openRealmCta'),
      tag:   realmTier,
      hint:  t('detail.openRealmHint'),
      onClick: handlers.onPlaceOnMap,
    });
  }
  return items;
}
