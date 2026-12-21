/**
 * PhaseBadge — Draft / Canon indicator + canonize toggle.
 *
 * Sits in the SettlementDetail header. Communicates the current
 * lifecycle phase ("draft = tinkering OK" / "canon = changes get
 * timeline entries") and exposes one button to advance the phase.
 *
 * Going from canon → draft is exposed as "Reset to Draft" with a
 * confirm — that path discards the event log, so it's easy to do
 * accidentally if we don't gate it.
 */

import { useState } from 'react';
import { useStore } from '../../store/index.js';
import { triggerPricingMoment } from '../../lib/pricingMoments.js';
import { sans, FS } from '../theme.js';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import Button from '../primitives/Button.jsx';
import { t } from '../../copy/index.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE NEW LOOK (LOOK PANELS 1, part 2): the phase is a state word in one of the page's own inks,
// read from the root, with no fill and no edge; pinned in tests/components/lookPanelsPageHead.test.jsx.
// T-43 point 6 (c) (LOOK PANELS 2): the mark prints the lifecycle's own label for the stage, read from
// `lifecycle.labels`; this badge stands on a saved settlement's page alone, so a phase not yet canon reads "Saved".
const COLORS = {
  draft: { fg: 'var(--oc-entry)', stage: 'saved' },
  canon: { fg: 'var(--oc-ink-deepest)', stage: 'canon' },
};

/**
 * @param {object} [props]
 * @param {boolean} [props.chipOnly=false]  When true, render ONLY the Draft/Canon
 *   status chip (and the clock-bound status), suppressing the Mark Canon / Reset
 *   ACTION buttons. The saved-view header uses this in read mode (owner order
 *   2026-07-22): the verbs live in the Actions panel now, so the header keeps only
 *   nav + identity + status chips. Edit mode passes chipOnly=false to keep the
 *   inline Mark Canon / Reset affordance where the Actions rail is not shown.
 * @param {any} [props.verbs=null]  THE VERBS ALONE (a prop of form, the twentieth chair's grant of 16:03 UTC on 2026-12-15, X-2
 *   point 3 (d)): given a control, the badge draws only Mark Canon (a draft) or Reset (canon, not clock-bound) with it, each with its
 *   own confirm, handler, gate and words, and no chip (the dossier's bookmarks hand their line, organic/editModeVerbs.jsx).
 * @param {number|null} [props.deskSize=null]  THE CHIP'S SIZE AT A DESK AND A TABLET (FIXES 6, (BB) (e); the floor of 14 at a desk,
 *   Z-7 and Z-8): the dark bar's host hands 14, and on a phone too (CENSUS 3, the floors, row i-15: 12 px there was under the
 *   floor of a sentence). Size only.
 */
export default function PhaseBadge({ chipOnly = false, verbs: Verb = null, deskSize = null }) {
  const mobile = useIsMobile();
  const phase     = useStore(s => s.phase);
  const canonize  = useStore(s => s.canonize);
  const uncanonize = useStore(s => s.uncanonize);
  const eventCount = useStore(s => s.eventLog?.length ?? 0);
  // Campaign-clock (Phase C3): a settlement bound to a canonized campaign world
  // can't be individually reset — its lifecycle is the world-map clock's now.
  const activeSaveId = useStore(s => s.activeSaveId);
  const clockBound = useStore(s =>
    typeof s.isSettlementClockBound === 'function' && s.isSettlementClockBound(activeSaveId));
  const [confirmAction, setConfirmAction] = useState(null);

  const c = COLORS[phase] || COLORS.draft;

  const onCanonize = () => {
    setConfirmAction('canonize');
  };

  const confirmCanonize = () => {
    setConfirmAction(null);
    canonize();
    // Pricing moment: this is the strongest commit signal in the
    // product. The user just promoted a draft into campaign canon,
    // which means they're invested. Cooldowned per-user so it doesn't
    // re-fire on every canonization.
    const live = useStore.getState();
    triggerPricingMoment('first_canonize', () => {
      live.setPurchaseModalOpen?.(true);
    }, { tier: live.auth?.tier });
  };

  const onReset = () => {
    setConfirmAction('reset');
  };

  const confirmReset = () => {
    setConfirmAction(null);
    uncanonize();
  };

  const confirms = (
    <>
      <ConfirmDialog
        open={confirmAction === 'canonize'}
        tone="warning"
        title="Mark settlement as canon?"
        body="Future changes will be logged as in-world events with timeline entries."
        confirmLabel={t('canon.markCanon')}
        onConfirm={confirmCanonize}
        onCancel={() => setConfirmAction(null)}
      />
      <ConfirmDialog
        open={confirmAction === 'reset'}
        tone="danger"
        title="Reset to draft?"
        body={`This will discard ${eventCount} timeline entr${eventCount === 1 ? 'y' : 'ies'} and cannot be undone.`}
        confirmLabel="Reset"
        onConfirm={confirmReset}
        onCancel={() => setConfirmAction(null)}
      />
    </>
  );

  if (Verb) {
    return (
      <>
        {phase === 'draft' && (
          <Verb variant="gold" size="sm" onClick={onCanonize} title="Mark as canon. Start tracking in-world events on a timeline">
            {t('canon.markCanon')}
          </Verb>
        )}
        {phase === 'canon' && !clockBound && (
          <Verb variant="danger" size="sm" onClick={onReset} title="Reset to draft and clear the event timeline">Reset</Verb>
        )}
        {confirms}
      </>
    );
  }

  return (
    <>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span
          title={phase === 'canon'
            ? 'In canon: changes are logged as in-world events.'
            : 'In draft: changes are authorial, no timeline yet.'}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '3px 0',
            color: c.fg,
            fontSize: deskSize || chromeFontSize(FS.xs, mobile), fontWeight: 800, fontFamily: sans, letterSpacing: '0.04em',
          }}
        >
          {/* Rung 3: COLORS already writes 'Draft'/'Canon'; the transform was the shout. */}
          {t(`lifecycle.labels.${c.stage}`)}
          {phase === 'canon' && eventCount > 0 && (
            <span style={{ opacity: 0.7, marginLeft: 4 }}>· {eventCount}</span>
          )}
        </span>
        {!chipOnly && phase === 'draft' && (
          <Button
            variant="gold"
            size="sm"
            onClick={onCanonize}
            title="Mark as canon. Start tracking in-world events on a timeline"
          >
            {t('canon.markCanon')}
          </Button>
        )}
        {!chipOnly && phase === 'canon' && !clockBound && (
          <Button
            variant="danger"
            size="sm"
            onClick={onReset}
            title="Reset to draft and clear the event timeline"
          >
            Reset
          </Button>
        )}
        {phase === 'canon' && clockBound && (
          <span
            title="On the world-map clock. Reset is at the map level (undo a World Pulse). The settlement can't be individually reset to draft."
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '3px 0',
              color: 'var(--oc-ink-body)',
              fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, fontFamily: sans,
            }}
          >
            Clock-bound
          </span>
        )}
      </div>
      {confirms}
    </>
  );
}
