/**
 * proseFieldLabels.js — the one display-label vocabulary for the queue-wired
 * prose paths.
 *
 * WHY THIS IS A LEAF. Pure frozen data with zero imports, so a second reader of
 * the labels shares ONE spelling without pulling the editor's own page.
 *
 * WorkbenchProseEditor re-exports PROSE_FIELD_LABELS so its existing importers
 * and its lockstep pin (tests/components/workbenchProseEditor.test.jsx, which
 * holds the map in exact agreement with QUEUE_WIRED_PROSE_PATHS) are untouched.
 *
 * One string each, vetoable.
 */

/**
 * Display labels for every queue-wired prose path, per entity kind. Kept in
 * exact lockstep with QUEUE_WIRED_PROSE_PATHS by
 * tests/components/workbenchProseEditor.test.jsx.
 */
export const PROSE_FIELD_LABELS = Object.freeze({
  faction: Object.freeze([
    { path: 'desc', label: 'Description' },
  ]),
  institution: Object.freeze([
    { path: 'desc', label: 'Description' },
  ]),
  settlement: Object.freeze([
    { path: 'arrivalScene', label: 'Arrival scene' },
    { path: 'pressureSentence', label: 'Pressure summary' },
    { path: 'settlementReason', label: 'Settlement origin' },
    { path: 'prominentRelationship.phrasing', label: 'Notable connection' },
    { path: 'history.historicalCharacter', label: 'Historical character' },
    { path: 'history.founding.reason', label: 'Founding, origin' },
    { path: 'history.founding.initialChallenge', label: 'Founding, early trial' },
    { path: 'history.founding.overcoming', label: 'Founding, how it survived' },
    { path: 'history.founding.stressNote', label: 'Founding, the present crisis' },
    { path: 'history.founding.foundedBy', label: 'Founded by' },
    { path: 'economicViability.summary', label: 'Outlook summary' },
    { path: 'economicState.safetyProfile.safetyDesc', label: 'Safety' },
    { path: 'economicState.safetyProfile.guardEffectivenessDesc', label: 'Guard assessment' },
    { path: 'economicState.safetyProfile.economicDragDesc', label: 'Shadow economy' },
  ]),
});
