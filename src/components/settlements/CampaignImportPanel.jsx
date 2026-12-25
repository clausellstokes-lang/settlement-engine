/**
 * CampaignImportPanel.jsx — V-17 THE CAMPAIGN IMPORT surface (lazy).
 *
 * Paste or upload your table's notes; a deterministic CLERK proposes a typed
 * backfill; you review and CONFIRM each event one at a time; confirmed events enter
 * the campaign chronicle as source:'table' history at the ticks you choose. Nothing
 * is written until you press Add — and only the events you confirmed.
 *
 * THE CLARITY CLAUSE governs here (this writes to your world): plain language over
 * costume on every control and confirmation. Keyboard-completable end to end,
 * labelled controls throughout.
 *
 * A ROW THAT UNFOLDS IN THE PAGE'S FLOW (POP-UPS 4, N6; the owner's order of
 * 2026-12-20: the sign-in is the one pop-up the site keeps): a named region its
 * host draws under the campaign's head. No layer (no dimmed page, nothing fixed,
 * nothing modal, no focus trap) and no box (no frame, no fill). Close, Done, or
 * Escape pressed inside it fold it; Escape pressed elsewhere does nothing.
 *
 * The mechanics live in the schema wall (domain/tableEvents.js) and the resumable
 * session (lib/campaignImport.js); this component is presentation + the confirm gate.
 */
import {
  lazy, Suspense, useEffect, useState, useRef,
} from 'react';
import { Upload, Check, X, Plus, Trash2, ScrollText, FileJson } from 'lucide-react';
import {
  INK, BODY, MUTED, BORDER, CARD, GOLD, RED,
  sans, serif_, FS, SP,
} from '../theme.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import { useStore } from '../../store/index.js';
import {
  TABLE_EVENT_KINDS, MAGNITUDE_BANDS, MAGNITUDE_LABELS, TABLE_EVENT_META,
} from '../../domain/tableEvents.js';
import {
  createImportSession, addBlankRow, updateRow, setRowConfirmed, setRowSkipped,
  confirmedRecords, importSummary,
} from '../../lib/campaignImport.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { orderByName } from '../../design/organic/lookOrder.js';

// Structured reconciliation pulls in hostile JSON admission and the settlement
// migration seam. Keep that graph behind its own user action; opening the notes
// importer should not pay for a workflow the user did not choose.
const StructuredCampaignReconciliation = lazy(
  () => import('./StructuredCampaignReconciliation.jsx'),
);

// Rule-framed, not rounded (the house plate idiom): no radius, no tint fills.
const fieldStyle = (mobile) => ({
  padding: `${SP.xs}px ${SP.sm}px`, border: `1px solid ${BORDER}`,
  background: CARD, color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), minHeight: 32,
});
// Visible field descriptor (a11y names live on the controls themselves via aria-label).
const descStyle = (mobile) => ({ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: MUTED, fontFamily: sans });

function currentTick(campaign) {
  const wt = Number(campaign?.worldState?.tick);
  if (Number.isFinite(wt)) return Math.max(0, Math.floor(wt));
  const ft = Number(campaign?.wizardNews?.currentTick);
  return Number.isFinite(ft) ? Math.max(0, Math.floor(ft)) : 0;
}

/** One reviewable event row. Every control carries a label (keyboard-completable). */
function ReviewRow({ row, settlements, onPatch, onConfirm, onSkip }) {
  const mobile = useIsMobile();
  return (
    <li style={{
      // On the page's paper, a hairline between two (second pass, sheet 8, row 881); "Confirmed" says the rest.
      listStyle: 'none', borderTop: `1px solid ${BORDER}`,
      padding: `${SP.md}px 0`, opacity: row.skipped ? 0.5 : 1,
      display: 'flex', flexDirection: 'column', gap: SP.sm,
    }}>
      <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={descStyle(mobile)}>What happened</span>
        <select aria-label="What happened" value={row.kind} onChange={e => onPatch({ kind: e.target.value, confident: true })} style={fieldStyle(mobile)}>
          {orderByName(TABLE_EVENT_KINDS, k => TABLE_EVENT_META[k]?.label || k).map(k => <option key={k} value={k}>{TABLE_EVENT_META[k]?.label || k}</option>)}
        </select>
        <span style={descStyle(mobile)}>How much</span>
        <select aria-label="How much" value={row.band} onChange={e => onPatch({ band: e.target.value })} style={fieldStyle(mobile)}>
          {MAGNITUDE_BANDS.map(b => <option key={b} value={b}>{MAGNITUDE_LABELS[b] || b}</option>)}
        </select>
        <span style={descStyle(mobile)}>Weeks from the start</span>
        <input aria-label="Weeks from the start" type="number" min={0} step={1} value={row.tick}
          onChange={e => onPatch({ tick: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
          style={{ ...fieldStyle(mobile), width: 76 }} />
        {!row.confident && (
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontStyle: 'italic', fontFamily: sans }}>
            Choose what happened.
          </span>
        )}
      </div>

      <span style={descStyle(mobile)}>
        Your words. <span style={{ fontWeight: 400 }}>Kept as written and shown in the chronicle; they change nothing in play.</span>
      </span>
      <textarea aria-label="Your words for this event" value={row.flavor} rows={2}
        onChange={e => onPatch({ flavor: e.target.value })}
        placeholder="What the table remembers…"
        style={{ ...fieldStyle(mobile), resize: 'vertical', fontFamily: serif_, fontSize: FS.sm }} />

      {settlements.length > 0 && (
        <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', gap: SP.md, flexWrap: 'wrap' }}>
          <legend style={{ ...descStyle(mobile), padding: 0 }}>Which settlements</legend>
          {orderByName(settlements, s => s.name || s.settlement?.name || String(s.id)).map(s => {
            const id = String(s.id);
            const on = row.settlementIds.includes(id);
            const label = s.name || s.settlement?.name || id;
            return (
              <span key={id} style={{ display: 'inline-flex', alignItems: 'center', gap: SP.xs, fontSize: chromeFontSize(FS.xs, mobile), color: BODY, fontFamily: sans }}>
                <input type="checkbox" checked={on} aria-label={label}
                  onChange={() => onPatch({ settlementIds: on ? row.settlementIds.filter(x => x !== id) : [...row.settlementIds, id] })} />
                {label}
              </span>
            );
          })}
        </fieldset>
      )}

      <div style={{ display: 'flex', gap: SP.sm, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant={row.confirmed ? 'secondary' : 'primary'} size="sm"
          icon={<Check size={12} />}
          onClick={() => onConfirm(!row.confirmed)}
          aria-pressed={row.confirmed}>
          {row.confirmed ? 'Confirmed' : 'Confirm this event'}
        </Button>
        <Button variant="ghost" size="sm" icon={<Trash2 size={12} />} onClick={() => onSkip(!row.skipped)}>
          {row.skipped ? 'Keep' : 'Skip'}
        </Button>
      </div>
    </li>
  );
}

export default function CampaignImportPanel({ campaign, settlements = [], onClose }) {
  const mobile = useIsMobile();
  const importTableEvents = useStore(s => s.importTableEvents);
  // Notes and structured exports share the same campaign entry point but keep
  // separate trust models: notes propose table events; reconciliation admits
  // only a structured SettlementForge export and never infers prose mechanics.
  const [step, setStep] = useState('paste'); // paste | review | done | reconcile
  const [notes, setNotes] = useState('');
  const [session, setSession] = useState(null);
  const [committed, setCommitted] = useState(0);
  const [error, setError] = useState(null);
  const [fileError, setFileError] = useState(null);
  const fileRef = useRef(null);
  const regionRef = useRef(null);
  // Opened from a menu's row, the row leaves with its menu and the writing mark is on nothing: the region takes it.
  useEffect(() => {
    if (typeof document !== 'undefined' && (!document.activeElement || document.activeElement === document.body)) regionRef.current?.focus?.();
  }, []);

  // Escape folds the row only when pressed inside it; pressed in another field, or on nothing, it does nothing (not a layer).
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || !(e.target instanceof Node) || !regionRef.current?.contains(e.target)) return;
      onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const members = Array.isArray(settlements) ? settlements : [];
  const defaultTick = currentTick(campaign);

  function readNotes() {
    setSession(createImportSession(notes, { defaultTick }));
    setStep('review');
  }
  function startManual() {
    setSession(addBlankRow(createImportSession('', { defaultTick }), { tick: defaultTick }));
    setStep('review');
  }
  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    // The file's words are added below what was typed, and a file that cannot be read says so (row 841).
    reader.onload = () => {
      const words = String(reader.result || '');
      setFileError(null);
      setNotes(typed => (typed.trim() ? `${typed.replace(/\n+$/, '')}\n${words}` : words));
    };
    reader.onerror = () => setFileError(t('errors.importNotesUnreadable'));
    reader.readAsText(file);
    e.target.value = '';
  }
  function patchRow(index, patch) { setSession(s => updateRow(s, index, patch)); }
  function confirmRow(index, on) { setSession(s => setRowConfirmed(s, index, on)); }
  function skipRow(index, on) { setSession(s => setRowSkipped(s, index, on)); }

  function commit() {
    setError(null);
    try {
      const records = confirmedRecords(session);
      if (!records.length) return;
      const n = importTableEvents(campaign.id, records);
      setCommitted(n);
      setStep('done');
    } catch {
      setError(t('errors.saveFailed'));
    }
  }

  const summary = session ? importSummary(session) : { total: 0, confirmed: 0, skipped: 0, pending: 0, ready: false };

  return (
    <section ref={regionRef} aria-label="Import notes" data-import-notes=""
      tabIndex={-1}
      style={{ maxWidth: 760, outline: 'none' }}>
        <header style={{ display: 'flex', alignItems: 'flex-start', gap: SP.md, padding: `${SP.md}px 0` }}>
          <ScrollText size={18} color={GOLD} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: FS.lg, fontWeight: 900 }}>
              Import notes
            </h2>
            <p style={{ margin: `${SP.xs}px 0 0`, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.45 }}>
              Nothing changes until you say so.
            </p>
          </div>
          <IconButton Icon={X} label="Close" onClick={onClose} tone="ghost" size="sm" />
        </header>

        <div style={{ padding: `0 0 ${SP.lg}px` }}>
          {step === 'paste' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
              <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900, color: INK, fontFamily: sans }}>
                Campaign notes
              </span>
              <textarea aria-label="Campaign notes" value={notes} onChange={e => setNotes(e.target.value)} rows={8}
                style={{ ...fieldStyle(mobile), minHeight: 160, fontFamily: serif_, fontSize: FS.sm, resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', alignItems: 'center' }}>
                <Button variant="primary" size="sm" icon={<ScrollText size={12} />} onClick={readNotes} disabled={!notes.trim()}>
                  Read the notes
                </Button>
                <Button variant="secondary" size="sm" icon={<Upload size={12} />} onClick={() => fileRef.current?.click()}>
                  Choose a file
                </Button>
                <input ref={fileRef} type="file" accept=".txt,.md,text/plain,text/markdown" onChange={onFile}
                  style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }} aria-hidden="true" tabIndex={-1} />
                <Button variant="ghost" size="sm" icon={<Plus size={12} />} onClick={startManual}>
                  Add events by hand
                </Button>
              </div>
              {fileError && <div role="alert" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: RED, fontFamily: sans }}>{fileError}</div>}
              <div style={{
                borderTop: `1px solid ${BORDER}`,
                paddingTop: SP.md,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: SP.sm,
              }}>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<FileJson size={12} />}
                  onClick={() => setStep('reconcile')}
                >
                  Add settlements from an export file
                </Button>
              </div>
            </div>
          )}

          {step === 'reconcile' && (
            <Suspense fallback={(
              <div role="status" style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
                Preparing to read an export file…
              </div>
            )}>
              <StructuredCampaignReconciliation
                campaign={campaign}
                existingSettlements={members}
                onBack={() => setStep('paste')}
              />
            </Suspense>
          )}

          {step === 'review' && session && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
              <div role="status" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: BODY, fontFamily: sans }}>
                {summary.confirmed} of {summary.total} confirmed{summary.skipped ? ` · ${summary.skipped} skipped` : ''}. Only confirmed events are added.
              </div>
              <ul style={{ margin: 0, padding: 0 }}>
                {session.rows.map(row => (
                  <ReviewRow key={row.index} row={row} settlements={members}
                    onPatch={p => patchRow(row.index, p)}
                    onConfirm={on => confirmRow(row.index, on)}
                    onSkip={on => skipRow(row.index, on)} />
                ))}
              </ul>
              <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', alignItems: 'center', borderTop: `1px solid ${BORDER}`, paddingTop: SP.md }}>
                <Button variant="ghost" size="sm" icon={<Plus size={12} />} onClick={() => setSession(s => addBlankRow(s, { tick: defaultTick }))}>
                  Add another event
                </Button>
                <div style={{ flex: 1 }} />
                <Button variant="secondary" size="sm" onClick={() => setStep('paste')}>Back</Button>
                <Button variant="primary" size="sm" icon={<Check size={12} />} onClick={commit} disabled={!summary.ready}>
                  Add {summary.confirmed} event{summary.confirmed === 1 ? '' : 's'} to the chronicle
                </Button>
              </div>
              {error && <div role="alert" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: RED, fontFamily: sans }}>{error}</div>}
            </div>
          )}

          {step === 'done' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md, alignItems: 'flex-start' }}>
              <p style={{ margin: 0, color: INK, fontFamily: serif_, fontSize: FS.md, lineHeight: 1.5 }}>
                {committed} event{committed === 1 ? '' : 's'} added to the chronicle, marked as from your table.
              </p>
              <Button variant="primary" size="sm" onClick={onClose}>Done</Button>
            </div>
          )}
        </div>
    </section>
  );
}
