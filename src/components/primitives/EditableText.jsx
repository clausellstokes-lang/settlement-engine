/**
 * primitives/EditableText — click-to-edit prose primitive.
 *
 * Premium users can hand-write any registered prose field
 * (NPC secret, plot hook, history beat, etc.)
 * in place. The primitive is purely presentational — it owns the
 * draft state and the keyboard/blur handling, but the parent owns
 * persistence (onSave) and revert (onRevert) and decides which
 * fields to render as editable.
 *
 * Behavior:
 *   - When `editMode` is false, renders plain text. The Edited badge
 *     still surfaces if `isEdited` is true so readers see provenance.
 *   - When `editMode` is true, clicking the text opens a textarea.
 *     Enter (without Shift) commits via onSave. Esc cancels. Blur
 *     commits.
 *   - When `isEdited`, a small "↺ Revert" affordance shows next to
 *     the text in edit mode (or via the badge tooltip).
 *
 * Keyboard:
 *   - Enter           commit (multiline: Shift+Enter for newline)
 *   - Esc             cancel
 *   - Tab             commit + advance (browser default)
 *
 * Single-line mode (`multiline={false}`) uses an <input>; multi-line
 * (default) uses a <textarea> that auto-grows to its content.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { FS, inked } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const COLORS = Object.freeze({
  inkDeep:    inked('#1b1408'),
  muted:      inked('#9c8068'),
  border:     inked('#d2bd96'),
  edited:     inked('#5a2a8a'),
  editedBg:   'transparent',
  editedBdr:  'rgba(90,42,138,0.35)',
  focusBdr:   inked('#a0762a'),
  focusBg:    inked('#fffbf5'),
});

export function EditableText({
  value,
  originalValue,    // string | null — the pre-edit value (for Revert tooltip)
  isEdited = false,
  editMode = false,
  multiline = true,
  placeholder = 'Edit',
  onSave,
  onRevert,
  style = {},
  textStyle = {},
  // a11y label for screen readers — pass the field name (e.g. "NPC secret")
  ariaLabel,
}) {
  const mobile = useIsMobile();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value ?? '');
  const inputRef = useRef(null);

  // The draft state is initialized to the live `value` on every
  // entry into edit mode (see `enterEdit` below), so a sync effect
  // would be redundant — and the React 19 set-state-in-effect lint
  // rule rightly flags an `if (!editing) setDraft(value)` effect as
  // a cascading-render risk. Read mode reads `value` directly, so
  // external updates surface immediately without any sync state.

  // Auto-focus + auto-grow on edit-open.
  useEffect(() => {
    if (!editing || !inputRef.current) return;
    const el = inputRef.current;
    el.focus();
    // Select-all on open so the user can replace immediately.
    try { el.select?.(); } catch { /* not all inputs support select */ }
    if (multiline) autoGrow(el);
  }, [editing, multiline]);

  // Open editing for the current `value` (snapshot, not a subscription).
  // Centralized so click + Enter + Space all go through the same path.
  const enterEdit = useCallback(() => {
    setDraft(value ?? '');
    setEditing(true);
  }, [value]);

  const commit = useCallback(() => {
    const next = draft;
    setEditing(false);
    if (next !== value && typeof onSave === 'function') onSave(next);
  }, [draft, value, onSave]);

  const cancel = useCallback(() => {
    setDraft(value ?? '');
    setEditing(false);
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
      return;
    }
    if (e.key === 'Enter') {
      if (multiline && e.shiftKey) return; // allow newline
      e.preventDefault();
      commit();
    }
  };

  const handleChange = (e) => {
    setDraft(e.target.value);
    if (multiline && inputRef.current) autoGrow(inputRef.current);
  };

  const handleClick = () => {
    if (editMode && !editing) enterEdit();
  };

  // ── Render ────────────────────────────────────────────────────────────

  // Read mode
  if (!editing) {
    const baseStyle = {
      whiteSpace: multiline ? 'pre-wrap' : 'nowrap',
      cursor: editMode ? 'text' : 'default',
      padding: editMode ? '2px 4px' : 0,
      margin: editMode ? '-2px -4px' : 0,
      background: isEdited && editMode ? COLORS.editedBg : 'transparent',
      // a page that is only read draws the words alone, no box round them, not even an unseen one; Edit mode keeps its place for the dashes
      border: !editMode ? 0 : isEdited ? `1px dashed ${COLORS.editedBdr}` : '1px solid transparent',
      transition: 'background 0.15s, border-color 0.15s',
      ...style,
    };
    const textProps = {
      onClick: handleClick,
      role: editMode ? 'button' : undefined,
      tabIndex: editMode ? 0 : -1,
      'aria-label': ariaLabel,
      onKeyDown: editMode ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          enterEdit();
        }
      } : undefined,
      style: { ...baseStyle, ...textStyle },
      title: isEdited ? 'Your words. Revert brings the first ones back.' : (editMode ? 'Edit' : undefined),
    };
    return (
      <span {...textProps}>
        {value || (editMode ? <span style={{ color: COLORS.muted, fontStyle: 'italic' }}>{placeholder}</span> : '')}
        {isEdited && editMode && (
          <RevertChip
            originalValue={originalValue}
            onClick={(e) => { e.stopPropagation(); if (onRevert) onRevert(); }}
          />
        )}
      </span>
    );
  }

  // Edit mode
  const inputStyle = {
    width: '100%',
    minHeight: multiline ? 60 : undefined,
    boxSizing: 'border-box',
    border: `1px solid ${COLORS.focusBdr}`,
    padding: '6px 8px',
    background: COLORS.focusBg,
    color: COLORS.inkDeep,
    font: 'inherit',
    lineHeight: 1.55,
    resize: multiline ? 'vertical' : 'none',
    outline: 'none',
    ...style,
  };
  const InputTag = multiline ? 'textarea' : 'input';
  return (
    <span style={{ display: 'inline-block', width: '100%' }}>
      <InputTag
        ref={inputRef}
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        aria-label={ariaLabel}
        placeholder={placeholder}
        style={inputStyle}
      />
      <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: COLORS.muted, marginTop: 3, display: 'block' }}>
        Enter to save · Esc to cancel{multiline ? ' · Shift+Enter for newline' : ''}
        {isEdited && (
          <>
            {' · '}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()} // don't blur the input
              onClick={onRevert}
              style={{
                background: 'none', border: 'none', padding: 0,
                color: COLORS.edited, cursor: 'pointer', fontSize: chromeFontSize(FS.xxs, mobile),
                textDecoration: 'underline', fontWeight: 600,
              }}
              title={originalValue ? `Revert to: "${truncate(originalValue, 60)}"` : 'Revert to generated value'}
            >
              ↺ Revert
            </button>
          </>
        )}
      </span>
    </span>
  );
}

// ── Small auxiliary surfaces ─────────────────────────────────────────

/**
 * Pill-shaped indicator that a field is user-edited. Renders inline.
 */
export function EditedBadge({ count = null, style = {} }) {
  const mobile = useIsMobile();
  return (
    <span
      title="This dossier contains user-edited prose. An edited NPC is kept when NPCs are regenerated; the AI overlay passes edits through verbatim."
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: COLORS.edited,
        background: COLORS.editedBg, border: `1px solid ${COLORS.editedBdr}`,
        padding: '2px 6px',
        textTransform: 'uppercase', letterSpacing: '0.05em',
        ...style,
      }}
    >
      ✎ Edited{count != null && count > 0 ? ` · ${count}` : ''}
    </span>
  );
}

function RevertChip({ originalValue, onClick }) {
  const mobile = useIsMobile();
  return (
    <button
      type="button"
      onClick={onClick}
      title={originalValue ? `Revert to: "${truncate(originalValue, 60)}"` : 'Revert to generated value'}
      className="sf-blot"
      // THE INK BLOTS (U7): the revert mark is a small sepia blot, its words the sepia's
      style={{
        marginLeft: 6,
        '--blot-ink': 'var(--oc-btn-blotsepia)',
        // BLOT EACH 1 (B3): no line and no fill until the late sheet; the words in the body's ink until then
        background: 'var(--blot-fill, transparent)',
        border: '1px solid var(--blot-line, transparent)',
        padding: '0 5px',
        '--blot-words': 'var(--oc-btn-blotsepiaink)',
        color: 'var(--blot-on, var(--oc-ink-body))',
        fontSize: chromeFontSize(FS.micro, mobile),
        fontWeight: 700,
        cursor: 'pointer',
        lineHeight: 1.6,
        verticalAlign: 'middle',
      }}
    >
      ↺
    </button>
  );
}

function autoGrow(el) {
  if (!el || el.tagName !== 'TEXTAREA') return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

function truncate(s, n) {
  if (typeof s !== 'string') return '';
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

export default EditableText;
