/**
 * ChroniclePanel — Per-settlement AI narrative history log.
 *
 * Reads a saved settlement's `ai_data.chronicle` array (newest-first) and
 * renders a collapsible "Narrative Chronicles" section above the settlement
 * tabs. Each entry
 * captures one narrative event — initial generation, regenerate, progression,
 * or revert — with its thesis preserved.
 *
 * Entry modes:
 *   • 'full'    — full snapshot retained. Expandable via "Read full" modal.
 *   • 'summary' — thesis + summaryText only (rotated after hitting the free-tier
 *                 cap; also used at birth for revert events).
 *
 * This component is purely presentational — it takes `entries` as a prop and
 * owns no persistence. Rotation and appending happen in `aiSlice._appendChronicleEntry`.
 */

import { useState } from 'react';
import { FS, swatch, SECOND } from './theme.js';
import { INK as OINK } from '../design/organic/ink.js';
import { BookOpen, History, RotateCcw, Sparkles, Zap, X } from 'lucide-react';
import Button from './primitives/Button.jsx';
import EmptyState from './primitives/EmptyState.jsx';
import IconButton from './primitives/IconButton.jsx';
import { useDialogFocusTrap } from './primitives/useDialogFocusTrap.js';
import { paperPlate } from './primitives/paperPlate.js';
import { nameOf } from '../domain/rulingPower.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize } from '../design/proseScale.js';

// ── Visual tokens, aligned with SettlementDetail / Primitives ────────────────
const BORDER = swatch['#E0D0B0'];
const INK    = swatch['#1C1409'];
const MUTED  = swatch['#9C8068'];
const CARD   = swatch['#FFFBF5'];

const REASON_META = {
  initial:     { label: 'Initial',     color: '#1a5a28', Icon: Sparkles },
  regenerate:  { label: 'Regenerate',  color: '#2a3a7a', Icon: RotateCcw },
  progression: { label: 'Progression', color: '#6a2a9a', Icon: Zap },
  revert:      { label: 'Revert',      color: '#8a5010', Icon: History },
};

// ── Helpers ─────────────────────────────────────────────────────────────────

function relativeTime(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (secs < 45)        return 'just now';
  if (secs < 90)        return '1 min ago';
  const mins = Math.floor(secs / 60);
  if (mins < 45)        return `${mins} min ago`;
  if (mins < 90)        return '1 hr ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)         return `${hrs} hr ago`;
  if (hrs < 36)         return '1 day ago';
  const days = Math.floor(hrs / 24);
  if (days < 30)        return `${days} days ago`;
  if (days < 45)        return '1 month ago';
  const months = Math.floor(days / 30);
  if (months < 12)      return `${months} months ago`;
  const years = Math.floor(days / 365);
  return years === 1 ? '1 year ago' : `${years} years ago`;
}

function absoluteTime(iso) {
  if (!iso) return '';
  try { return new Date(iso).toLocaleString('en-US'); } catch (_) { return iso; }
}

// `Label: blurb`, or a bare `Label` when the record carries no blurb at all. A
// trailing colon with nothing after it reads as a rendering failure, and some real
// records genuinely have no prose: `npcs` mixes two kinds, and the STRUCTURAL
// office-holders (npcStructure.js — `generatedAs`, `importance`, linked ids) carry
// no goal/secret/desc of any sort.
function labelled(label, blurb) {
  return blurb ? `${label}: ${blurb}` : label;
}

// `settlement.stress` is a SINGLE OBJECT, not an array — confirmed by executed probe
// (0 arrays / 10 plain objects / 30 absent across 40 generations). renderList's
// `Array.isArray` guard therefore dropped the Stressors row outright on real data, which
// is why fixing only that row's key spelling would have been cosmetic. The narrative edge
// function normalizes exactly this way before reading it (prompts.ts stress extract).
function asList(value) {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

// C2 (bar 18): compose a readable line for a conflict record that carries neither
// desc nor issue nor description — from its own parties/stakes when present, a
// neutral in-register sentence otherwise. The reader never meets JSON.
function conflictLine(c) {
  const parties = Array.isArray(c?.parties) ? c.parties.filter(Boolean).map(String).join(' and ') : '';
  const stakes = typeof c?.stakes === 'string' ? c.stakes.trim() : '';
  if (parties && stakes) return `${parties} contend; at stake: ${stakes}`;
  if (parties) return `A quarrel stands between ${parties}.`;
  return 'A quarrel of the town, its terms not set down.';
}

// Chip with label + icon.
function Chip({ color, Icon, children, filled = false, title }) {
  const mobile = useIsMobile();
  return (
    <span title={title} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 8px', fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800,
      fontFamily: 'Nunito, sans-serif', letterSpacing: '0.06em', textTransform: 'uppercase',
      color: filled ? '#fff' : color,
      background: filled ? color : `${color}18`,
      border: `1px solid ${color}60`,
      whiteSpace: 'nowrap',
    }}>
      {Icon && <Icon size={9} />}
      {children}
    </span>
  );
}

// ── Full-entry modal ─────────────────────────────────────────────────────────

function FullEntryModal({ entry, onClose }) {
  // Shared modal focus management: focus-in, Tab cycling, Escape-to-close, and
  // focus restore on unmount — the same contract PurchaseModal/AuthModal use.
  // Replaces the hand-rolled backdrop + card role=button (no focus trap, no
  // Escape) that this component carried before.
  const mobile = useIsMobile();
  const dialogRef = useDialogFocusTrap(!!entry, onClose);
  if (!entry) return null;
  const s = entry.aiSettlement || {};
  const dl = entry.aiDailyLife || {};
  const meta = REASON_META[entry.reason] || REASON_META.initial;

  // Plain-text renderer for known narrative sections. Intentionally simple — the
  // point is to let the DM read what they had, not to re-render the tab UI.
  // C2 (bar 18, "raw JSON where prose belongs"): a non-string body (the pipeline's
  // History/EconomicViability object shapes) is flattened to its PROSE — every
  // nested string value in reading order — and a body with no prose renders
  // nothing. A serialized-object dump never reaches the reader.
  const flattenProse = (v, depth = 0) => {
    if (typeof v === 'string') return v.trim();
    if (Array.isArray(v)) return v.map((x) => flattenProse(x, depth + 1)).filter(Boolean).join(' ');
    if (v && typeof v === 'object' && depth < 3) {
      return Object.values(v).map((x) => flattenProse(x, depth + 1)).filter(Boolean).join(' ');
    }
    return '';
  };
  const renderSection = (title, body) => {
    if (!body) return null;
    const text = typeof body === 'string' ? body : flattenProse(body);
    if (!text) return null;
    return (
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: swatch.ai, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{title}</div>
        <p style={{ margin: 0, fontSize: FS['12.5'], color: INK, lineHeight: 1.6, fontFamily: 'Georgia, serif', whiteSpace: 'pre-wrap' }}>{text}</p>
      </div>
    );
  };

  const renderList = (title, arr, formatter) => {
    if (!Array.isArray(arr) || !arr.length) return null;
    return (
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: swatch.ai, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{title}</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>
          {arr.map((item, i) => <li key={i} style={{ marginBottom: 3 }}>{formatter(item)}</li>)}
        </ul>
      </div>
    );
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close; keyboard dismissal (Escape) is handled by useDialogFocusTrap.
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- handler only stops propagation to the backdrop, not real interactivity; keyboard dismissal (Escape) is handled by useDialogFocusTrap */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Chronicle entry details"
        onClick={(e) => e.stopPropagation()}
        // ON THE PAPER (PAPER 10, unit (11)): the plate itself wears the mark (nothing on it clips: the body scrolls inside it); its line is laid aside
        {...{ className: PAPER.wrap.className, 'data-paper-pop': PAPER.wrap['data-paper-pop'] }}
        style={{ ...PAPER.wrap.style, maxWidth: 720 }}
      >
        {/* Header */}
        <div style={{
          padding: '12px 18px', background: 'linear-gradient(135deg, #1c1409 0%, #2d1f0e 100%)',
          display: 'flex', alignItems: 'center', gap: 10, borderBottom: `1px solid ${swatch['#C49A3C']}33`,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS['18'], fontWeight: 600, color: swatch['#C49A3C'] }}>
              Narrative Chronicle Entry
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip color={meta.color} Icon={meta.Icon} filled>{meta.label}</Chip>
              <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: 'Nunito, sans-serif' }}>
                {absoluteTime(entry.createdAt)} &middot; {relativeTime(entry.createdAt)}
              </span>
            </div>
          </div>
          <IconButton Icon={X} label="Close" tone="inverse" size="sm" onClick={onClose} />
        </div>

        {/* Body */}
        <div style={{ padding: '16px 22px', overflowY: 'auto', flex: 1 }}>
          {entry.triggeredBy && (
            // ON THE PAPER (CARDS 3, AA-9 point 4; the notice's form, the chair's ruling of 06:56 UTC): one line in the second
            // ink under the kit's hairline; no ground, no box, no side bar. The old border's width joins the padding (the old
            // 3 px bar stood in place of the left border), so the words keep their place.
            <div style={{ marginBottom: 12, padding: '6px 11px 7px 13px', borderTop: `1px solid ${OINK.hairline}`, fontSize: chromeFontSize(FS.xs, mobile), color: SECOND, fontFamily: 'Nunito, sans-serif' }}>
              <strong>Triggered by:</strong> {entry.triggeredBy}
            </div>
          )}

          {renderSection('Thesis', s.thesis || entry.thesis)}
          {renderSection('History', s.history)}
          {renderSection('Economic Viability', s.economicViability)}

          {/* THE SNAPSHOT-SHAPE LAW. `entry.aiSettlement` is NOT an AI-authored object —
              generate-narrative deep-clones the GENERATOR settlement and refines text in
              place (prompts.ts extract/apply write `desc`/`summary`/`issue` back onto the
              existing records), so these five rows carry GENERATOR keys: factions
              [faction, power, desc, ...], conflicts [parties, issue, stakes, desc, ...],
              institutions [name, category, desc, ...], npcs [name, role, goal, secret, ...],
              stress [type, label, summary, crisisHook, ...] — all five confirmed by an
              executed generateSettlementPipeline probe. An earlier cut read
              `.name`/`.description` throughout — spellings NO generator record carries — so
              factions rendered "Unnamed: ", institutions/NPCs/stressors rendered a bare
              label with an empty blurb, and conflicts fell through to a raw JSON dump.
              Real key FIRST, legacy `.description` kept as a tail fallback (fixture-shaped
              data still renders). Faction naming routes through the canonical
              rulingPower.nameOf (`.faction || .name`) rather than a fourth hand-rolled
              accessor — same chokepoint the ladder faction-key fix adopted.
              Contrast: identityMarkers and frictionPoints below are AI-authored WHOLESALE
              (apply() mints them), so their accessors were already correct.
              @enforced-by tests/ui/chronicleSnapshotShape.test.jsx */}
          {renderList('Institutions', s.institutions, (it) => labelled(it?.name || 'Unnamed', it?.desc || it?.description || ''))}
          {renderList('NPCs', s.npcs, (n) => labelled(
            `${n?.name || 'Unnamed'}${n?.role ? ` (${officeAsHeld(n)})` : ''}`, // 127-34: the one print door
            // goal.short then secret.what — the two fields the narrative pass actually
            // refines for an NPC (prompts.ts npcs apply()). Structural office-holders
            // have neither and correctly render as a bare name.
            npcGoalShownOf(s, n)?.goal?.short || n?.secret?.what || n?.desc || n?.description || '', // FAITH-CURE D-3b
          ))}
          {renderList('Powers', s.powerStructure?.factions, (f) => labelled(nameOf(f) || 'Unnamed', f?.desc || f?.description || ''))}
          {/* C2 (bar 18): the last-resort tail is composed prose from the record's own
              parties/stakes, never a JSON dump in the serif register. */}
          {renderList('Conflicts', s.powerStructure?.conflicts, (c) => (typeof c === 'string' ? c : c?.desc || c?.issue || c?.description || conflictLine(c)))}
          {renderList('Stressors', asList(s.stress), (st) => labelled(st?.label || 'Stressor', st?.summary || st?.description || st?.text || ''))}

          {renderList('Identity Markers', s.identityMarkers, (m) => m)}
          {renderList('Friction Points', s.frictionPoints, (fp) => `${fp?.who || ''} - ${fp?.what || ''}`)}

          {s.dmCompass && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: swatch.ai, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>DM Compass</div>
              {Array.isArray(s.dmCompass.hooks) && s.dmCompass.hooks.length > 0 && (
                <>
                  <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: INK, marginTop: 6, marginBottom: 2, fontFamily: 'Nunito, sans-serif' }}>Hooks</div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>
                    {s.dmCompass.hooks.map((h, i) => <li key={i} style={{ marginBottom: 2 }}>{h}</li>)}
                  </ul>
                </>
              )}
              {Array.isArray(s.dmCompass.redFlags) && s.dmCompass.redFlags.length > 0 && (
                <>
                  <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: swatch.danger, marginTop: 6, marginBottom: 2, fontFamily: 'Nunito, sans-serif' }}>Red flags</div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>
                    {s.dmCompass.redFlags.map((r, i) => <li key={i} style={{ marginBottom: 2 }}>{r}</li>)}
                  </ul>
                </>
              )}
              {s.dmCompass.twist && (
                <>
                  <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: swatch['#A0762A'], marginTop: 6, marginBottom: 2, fontFamily: 'Nunito, sans-serif' }}>Twist</div>
                  <p style={{ margin: 0, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>{s.dmCompass.twist}</p>
                </>
              )}
            </div>
          )}

          {dl && Object.keys(dl).length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: swatch.ai, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Daily Life</div>
              {['dawn', 'morning', 'midday', 'evening', 'night'].map(k => dl[k] && (
                <div key={k} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: MUTED, textTransform: 'capitalize', fontFamily: 'Nunito, sans-serif', marginBottom: 2 }}>{k}</div>
                  <p style={{ margin: 0, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>{dl[k]}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Entry card ──────────────────────────────────────────────────────────────

function EntryCard({ entry, onOpen }) {
  const mobile = useIsMobile();
  const meta = REASON_META[entry.reason] || REASON_META.initial;
  const isFull = entry.mode === 'full';
  const thesisText = entry.thesis || entry.summaryText || '(no thesis captured)';

  return (
    // ON THE PAPER (CARDS 3, AA-9 point 4; the record's form, the chair's ruling of 06:56 UTC): the page's own entry,
    // parted from the next by the kit's hairline above it (the kit's `.lk-entry` rule and padding); no ground, no box, no
    // side bar. The reason's colour stays on its chip.
    <div style={{
      padding: '0.7rem 0 0.75rem',
      borderTop: `1px solid ${OINK.hairline}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        <Chip color={meta.color} Icon={meta.Icon}>{meta.label}</Chip>
        <Chip
          color={isFull ? '#6a2a9a' : MUTED}
          title={isFull
            ? 'Full snapshot retained.'
            : 'Thesis kept, the full snapshot rotated out.'}
        >{isFull ? 'Full' : 'Summary'}</Chip>
        <span style={{ fontSize: chromeFontSize(FS['10.5'], mobile), color: MUTED, fontFamily: 'Nunito, sans-serif' }} title={absoluteTime(entry.createdAt)}>
          {relativeTime(entry.createdAt)}
        </span>
        <div style={{ flex: 1 }} />
        {isFull && onOpen && (
          <Button
            variant="ai"
            size="sm"
            icon={<BookOpen size={12} />}
            onClick={() => onOpen(entry)}
          >
            Read full
          </Button>
        )}
      </div>
      {entry.triggeredBy && (
        <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: swatch.ai, fontStyle: 'italic', fontFamily: 'Nunito, sans-serif', marginBottom: 4 }}>
          {entry.triggeredBy}
        </div>
      )}
      <p style={{ margin: 0, fontSize: FS.sm, color: INK, lineHeight: 1.55, fontFamily: 'Georgia, serif' }}>
        {thesisText}
      </p>
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────────────

const PAPER = paperPlate('chronicle-entry', { width: '100%', maxHeight: '85vh', background: CARD });

export default function ChroniclePanel({ entries }) {
  const mobile = useIsMobile();
  const list = Array.isArray(entries) ? entries : [];
  const [open, setOpen] = useState(false);
  const [modalEntry, setModalEntry] = useState(null);

  const fullCount = list.filter(e => e?.mode === 'full').length;
  const summaryCount = list.length - fullCount;

  return (
    // No self-margin: this panel is placed in a gap'd flex column (the lifecycle
    // cluster), so the parent's gap owns the spacing — a baked-in marginBottom
    // double-counted it and broke the spacing rhythm (P5). The border stays: this
    // is a genuinely-interactive collapsible (a click target earns it).
    <div style={{ border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 14px',
          background: open ? '#f5ede0' : CARD,
          border: 'none', cursor: 'pointer', textAlign: 'left',
          borderBottom: open ? `1px solid ${BORDER}` : 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <History size={14} color="#6a2a9a" />
        <span style={{ fontFamily: 'Crimson Text, Georgia, serif', fontSize: FS['14'], fontWeight: 600, color: INK, flex: 1 }}>
          Narrative Chronicles {list.length > 0 ? `(${list.length})` : ''}
        </span>
        {list.length > 0 && (
          <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontFamily: 'Nunito, sans-serif' }}>
            {fullCount} full{summaryCount > 0 ? ` · ${summaryCount} summary` : ''}
          </span>
        )}
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED }}>{open ? '▾' : '▴'}</span>
      </button>

      {open && (
        <div style={{ padding: '12px 14px', background: swatch['#FAF8F4'], maxHeight: 420, overflowY: 'auto' }}>
          {list.length === 0 ? (
            <EmptyState
              heading="No chronicle yet."
              body="Narrate an advance and it opens the log. Each account is kept here in the order the realm lived it."
            />
          ) : (
            list.map((e) => (
              <EntryCard key={e.id} entry={e} onOpen={setModalEntry} />
            ))
          )}
        </div>
      )}

      {modalEntry && <FullEntryModal entry={modalEntry} onClose={() => setModalEntry(null)} />}
    </div>
  );
}
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33, 127-34): the one print door of a person's office; at the end of the file, so no cited line moves
import { npcGoalShownOf } from '../domain/display/npcInteriorityRead.js'; // FAITH-CURE D-3b: a saved town's crossed goal half withheld; at the end, so no cited line moves
