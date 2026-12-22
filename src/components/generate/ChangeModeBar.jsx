/**
 * ChangeModeBar.jsx — "Create" breadcrumb + inline Basic⇄Advanced switch.
 *
 * Shown above the mode-specific UI once a card is picked. Module-scope so
 * React Compiler can memoize without seeing it reborn on every render of
 * the parent wizard. Extracted byte-for-byte from GenerateWizard.jsx, then
 * the one-way "Change mode" back button was reframed as a breadcrumb root
 * plus a mode switch, so flipping Basic⇄Advanced is one tap instead of a
 * round-trip through the mode picker.
 *
 * ON THE SHEET (SITE-PAGE CREATE C, 2026-12-08): the bar is the working sheet's first line, drawn by the page's own
 * stylesheet (src/styles/createForms.css, under `.sg`): the crumb as the grammar's plain link, the dot, and the two
 * modes as square chips in the same `role="group"` "Generation mode" with `aria-pressed`, in place of the shared
 * Segmented pill (which is left as it is for its other callers); the crumb is the ghost Button it was. Nothing a control does changed: the crumb still calls
 * onChangeMode(null) under the name "Create, change mode"; a mode still calls onChangeMode(id) only when it changes.
 *
 * DESIGNER MODE (SITE-PAGE CREATE I, 2026-12-09, by the owner's word "Do it" to the chair's offer, so the first
 * screen's button and the form say the same thing): between the crumb and the two modes the visible words "Designer
 * mode", plain text and not a control, name the group (aria-labelledby) where it was "Generation mode"; the crumb's
 * spoken name is "Back to Create" (its word "Create" and its act kept). The two modes, their pressed state, order and
 * acts are as they were.
 */

import { useId } from 'react';
import Button from '../primitives/Button.jsx';
import { INK } from '../theme.js';
import { crInkChip } from './crChip.js';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';

export const MODE_OPTIONS = [
  { id: 'basic', label: 'Basic' },
  { id: 'advanced', label: 'Advanced' },
];

export function ChangeModeBar({ mode, onChangeMode }) {
  const value = mode === 'advanced' ? 'advanced' : 'basic';
  const nameId = useId();
  return (
    <div className="cr-modes">
      {/* Breadcrumb root: the back affordance is reframed as a clickable
          "Forge" crumb. Its handler is unchanged (onChangeMode(null)); the
          aria-label keeps the back semantics for screen readers. */}
      <Button
        variant="ghost"
        size="md"
        onClick={() => onChangeMode(null)}
        aria-label="Back to Forge"
        /* the site's link form: the sentence's ink, one thin clear line under it in the quiet ink */
        style={{ ...LOOK_LINK_STYLE, textDecorationThickness: '1px', textUnderlineOffset: '0.18em', textDecorationColor: 'var(--oc-ink-secondary)', padding: 0, color: INK }}
      >
        Forge
      </Button>
      <span>·</span>
      <span id={nameId} className="cr-modes-name">Designer mode</span>
      <div data-blot-set role="group" aria-labelledby={nameId} className="cr-modes-group">
        {MODE_OPTIONS.map((o) => (
          <Button
            key={o.id}
            aria-pressed={value === o.id}
            onClick={() => { if (o.id !== value) onChangeMode(o.id); }}
            {...crInkChip(value === o.id)}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
