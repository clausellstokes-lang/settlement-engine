/**
 * nextSteps.js — pure builder for the post-generate "what's next" checklist.
 *
 * Once a user has generated a settlement, the post-generate flow ends on a
 * short, state-aware list of forward moves (save → export → refine → place).
 * This module derives that ordered checklist; it is the single source of truth
 * for the list, rendered as the final step of src/components/PostGenCoach.jsx.
 *
 * Pure and DOM-free so it can be unit-tested without a renderer
 * (tests/components/wizardNextSteps.test.js).
 *
 * THE REALM DOOR (lib/underDevelopment.js; the owner's order of 2026-12-06): while it is
 * closed the map step is not offered.
 */

import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

/**
 * The save step's label is the words the page's own save control bears; it carries a line only where the library is
 * full, as an error with its remedy (the nineteenth chair's ruling (q), N-101 point 2 (b)).
 */
export function saveStep({ canSave, signedIn, libraryFull = false }) {
  // A signed-in person whose library is at its cap (the active count against maxSaves(), read by the caller): the
  // nineteenth chair's ruling of 2026-12-14, 01:13 UTC, in place of `!canSave`, which no signed-in person meets.
  if (signedIn && libraryFull) {
    return {
      id: 'save',
      label: 'Save to Library',
      hint: 'Your library is full. Free a slot or upgrade.',
    };
  }
  if (canSave || signedIn) {
    return { id: 'save', label: 'Save to Library' };
  }
  return { id: 'save', label: 'Save with a free account' };
}

/**
 * Build the ordered next-step checklist for a freshly-generated dossier.
 * Pure.
 *
 * The headline binds to the settlement's OWN identity (its name, falling back to
 * tier) so the peak/end focal line is about the artifact the user just made, not
 * a generic category label (P3/P9 — the end lands on content, not chrome).
 *
 * `steps` are the four forward moves that build ON this dossier (save → export →
 * refine → place). "Generate another" is intentionally NOT in `steps`: it
 * throws the work away rather than building on it, so it must not own the final
 * recency slot of a "what's next" list. It returns as a separate quiet `footer`
 * (rendered as a low-emphasis trailing row), not the climax of the checklist.
 *
 * @param {Object}  args
 * @param {Object}  [args.settlement] — the generated settlement (name + tier).
 * @param {boolean} [args.canSave]    — store `canSave()` result.
 * @param {boolean} [args.signedIn]   — whether the user is authenticated (non-wanderer).
 * @param {boolean} [args.libraryFull]: whether the active count stands at maxSaves() (src/lib/saveAccess.js).
 * @param {boolean} [args.saved]      : whether THIS settlement is already in the library (no step reads it since the
 *   map step lost its line, ruling (q)).
 * @param {boolean} [args.canExportNow]: whether THIS reader can export this draft now (the caller asks the launch gate
 *   and the draft's own export gate, as ExportDraftButton does). EVERY STEP THE CARD NAMES HAS AN ACTION ITS READER
 *   CAN TAKE NOW (the nineteenth chair's N-136 point 2 (a)): the export step is named only where it is true. Fails
 *   closed: a caller that says nothing names no export.
 * @param {boolean} [args.canRefineNow]: whether THIS reader holds a control now that changes the settlement's details
 *   (the dossier's rerolls and its change dock, each asked through the one authoring gate, lib/viewerAuthority.js
 *   `viewerCanAuthor`; the caller asks it). The refine step is named only where it is true. Fails closed: a caller
 *   that says nothing names no refine step.
 * @param {boolean} [args.canShareNow]: whether THIS reader can make the players' link for this settlement now: signed in,
 *   and the settlement is an active save of theirs (the caller reads both). The step "Share with your players" (the
 *   owner's order of 2026-12-14, N-145 point 6) is named only where it is true; it bears its label alone. Fails closed.
 * @returns {{ headline: string, steps: Array<{id: string, label: string, hint?: string}>, footer: {id: string, label: string} }}
 */
export function buildNextSteps({ settlement, canSave = false, signedIn = false, libraryFull = false, saved: _saved = false, canExportNow = false, canRefineNow = false, canShareNow = false } = {}) {
  const tier = settlement?.tier || 'settlement';
  const name = settlement?.name;
  return {
    headline: name ? `${name} is ready.` : `Your ${tier} is ready.`,
    steps: [
      saveStep({ canSave, signedIn, libraryFull }),
      ...(canShareNow === true ? [{ id: 'share', label: 'Share with your players' }] : []),
      ...(canExportNow === true ? [{ id: 'export', label: 'Export PDF' }] : []),
      ...(canRefineNow === true ? [{ id: 'refine', label: 'Refine the details' }] : []),
      // Offered only while the realm door is open.
      ...(doorClosed(DOOR.REALM) ? [] : [{ id: 'map', label: 'Place it on your world map' }]),
    ],
    footer: { id: 'another', label: 'Forge another' },
  };
}
