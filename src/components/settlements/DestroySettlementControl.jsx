/**
 * DestroySettlementControl — the Library's type-the-name confirm for
 * `destroySavedSettlement`.
 *
 * Destruction and deletion are different acts and this row is the one that was
 * missing. Delete removes the save from the library. Destroy keeps the dossier and
 * records, in the settlement's own canon, that the place was destroyed: the status
 * flips, a DESTROY_SETTLEMENT entry lands in the event log with the cause the GM
 * gives, and the row stays readable afterwards.
 *
 * The consent gate is NOT invented here. Wave R-1 put it at the action boundary
 * (settlementSliceHelpers `destroySettlementConfirmRefusal`), because the registry
 * was that lane's only surface: the action refuses unless `confirmName` is the
 * settlement's exact name. This component is that gate's front end. It pre-checks
 * the typed name so the button is not a trap, and it still renders whatever the
 * action refuses with, so the store stays the authority and a client-side check
 * can never be the only thing standing between a GM and a one-way canon act.
 *
 * Lazy-mounted from SettlementCard: a Library page that never opens this row pays
 * nothing for it.
 *
 * CLOSED (was deferred here): the row now SAYS it. The confirm sentence below
 * promises the dossier "stays in your library, marked destroyed", and until the
 * fold-scope legibility pass that sentence was the only place the mark existed —
 * SettlementCard read `status === 'destroyed'` solely to HIDE this affordance.
 * The Phase column now stacks a danger "Destroyed" rubric under the phase word,
 * off that same derivation, so the mark lands in the same repaint that removes
 * the affordance (useOwnerScopedSaves subscribes to savedSettlements, which the
 * action writes).
 *
 * CLOSED (was the deferral below): the Health column no longer prints a live band
 * beside the Destroyed mark. The fear was that suppressing it meant a SECOND change
 * to the ledger's column grammar — it did not, because the cure is at the
 * derivation: `livingWorldSignals.healthPip` returns null for a destroyed
 * settlement, so the column falls to the dash it ALREADY renders when no system
 * state can be derived. That also cures the two consumers the deferral never named
 * (the toolbar's attention filter and its severity sort, which read the same
 * derivation and could float a town that no longer exists).
 *
 * DELIBERATELY DEFERRED, documented so nobody re-finds it as a bug:
 *   • `destroyedCause` is still not surfaced on the row. It is recorded on the
 *     settlement and in the DESTROY_SETTLEMENT log entry, and the dossier is where
 *     a cause is read.
 *   • The affordance is offered on CANON rows only (a vetoable judgment). On a
 *     draft, the action's own `phase: currentCampaignState.phase || 'canon'`
 *     would open a campaign timeline behind the GM as a side effect of destroying
 *     the town. Veto = drop the `isCanon` condition in SettlementCard.
 */

import { useState } from 'react';
import { useStore } from '../../store/index.js';
import Button from '../primitives/Button.jsx';
import { BODY, BORDER, FS, SP, sans, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { proseFontSize, chromeFontSize } from '../../design/proseScale.js';
import './destroySettlementControl.css';

// THE HOUSE'S FIELD FORM (CARDS 2; the chair's word of 07:21 UTC, point (ii)): a ruled line to write on, as the Library's
// search field is drawn (LIBRARY SHEET 1, L6). No ground, no box; no outline of its own, so the house's keyboard ring
// (a11y.css, --sf-focus) is drawn while the field holds focus. 7 px above and the 1 px rule below keep the old box's height.
const RULED_FIELD = {
  padding: '7px 2px 6px', fontFamily: sans, fontSize: FS.sm, fontWeight: 400,
  border: 0, borderBottom: `1px solid ${BORDER}`, background: 'transparent', boxSizing: 'border-box',
};

/**
 * The name the action will demand. Mirrors the helper's own resolution order so
 * the prompt can never ask for a token the gate would reject: the settlement's
 * name, else the save row's name, else the save id.
 * @param {{ id?: unknown, name?: string, settlement?: { name?: string } }} save
 */
export function expectedConfirmName(save) {
  return String(save?.settlement?.name || save?.name || '').trim() || String(save?.id ?? '');
}

/**
 * @param {{ save: any, onCancel: () => void, onDestroyed?: () => void }} props
 */
export default function DestroySettlementControl({ save, onCancel, onDestroyed }) {
  const mobile = useIsMobile();
  const destroySavedSettlement = useStore(s => s.destroySavedSettlement);
  const [typed, setTyped] = useState('');
  const [cause, setCause] = useState('');
  const [refusal, setRefusal] = useState(null);

  const expected = expectedConfirmName(save);
  const matches = typed.trim() === expected;

  const confirm = () => {
    setRefusal(null);
    const result = destroySavedSettlement?.(save.id, cause.trim() || 'destroyed', { confirmName: typed });
    if (!result || result.ok === false) {
      setRefusal(result?.userMessage || 'The destruction was not recorded. Try again.');
      return;
    }
    onDestroyed?.();
    onCancel();
  };

  return (
    // WRITTEN ON THE PAPER (CARDS 1, AA-9 point 4; the chair's ruling of 06:56 UTC: "A question as STEP 2"): no ground, no
    // border, no side bar; the old card's outer height kept, so nothing outside the question moves.
    <div style={{ marginTop: 6, padding: '11px 0', fontFamily: sans }}>
      <div style={{ fontSize: FS.sm, color: swatch.danger, fontWeight: 600, marginBottom: 5 }}>
        Record the destruction of {expected}?
      </div>
      <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: BODY, lineHeight: 1.5, marginBottom: 8 }}>
        This cannot be undone. {expected} stays in your Library, marked destroyed.
      </div>
      <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', marginBottom: 8 }}>
        {/* THE FIELDS' LABELS (STRICT F 1, rows 130 to 134; T-49 point 3 (g)): each stays when typed in and is the
            field's spoken name. */}
        <div style={{ flex: '1 1 180px', minWidth: 140, display: 'flex', flexDirection: 'column', gap: 2, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: BODY }}>
        <span aria-hidden="true">Type its exact name</span>
        <input
          value={typed}
          onChange={e => setTyped(e.target.value)}
          aria-label="Type its exact name"
          placeholder={expected}
          className="lib-destroy-field"
          style={RULED_FIELD}
        />
        </div>
        <div style={{ flex: '1 1 180px', minWidth: 140, display: 'flex', flexDirection: 'column', gap: 2, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: BODY }}>
        <span aria-hidden="true">Cause (optional)</span>
        <input
          value={cause}
          onChange={e => setCause(e.target.value)}
          aria-label="Cause (optional)"
          className="lib-destroy-field"
          style={RULED_FIELD}
        />
        </div>
      </div>
      {refusal && (
        <div role="alert" style={{ fontSize: proseFontSize(FS.xs, mobile), color: swatch.danger, lineHeight: 1.5, marginBottom: 8 }}>
          {refusal}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="danger" size="sm" disabled={!matches} onClick={confirm}>
          Record the destruction
        </Button>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          Keep
        </Button>
      </div>
    </div>
  );
}
