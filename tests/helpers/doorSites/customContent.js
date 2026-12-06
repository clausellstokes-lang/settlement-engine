/**
 * tests/helpers/doorSites/customContent.js — DOORS 4's sites: the draw on custom
 * content while the custom content page is closed (src/lib/underDevelopment.js,
 * the owner's order of 2026-12-06).
 *
 * DOOR_SITES: one row for every file under src/ that this lane made ask the registry
 * (`doorClosed(`), as `{ file, doors, cure, what }`.
 * DRAW_SITES: the store's draw paths, which ask the one helper
 * (src/lib/customContentDraw.js :: customContentMayDraw) rather than the registry
 * itself; tests/store/customContentReaders.walker.test.js reads them.
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/lib/customContentDraw.js', doors: ['custom-content'], cure: 'draw', what: 'the one question a draw asks' },
  { file: 'src/components/ConfigurationPanel.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the switch Use my custom content' },
  { file: 'src/components/generate/PlaceInRegionCard.jsx', doors: ['realm', 'custom-content'], cure: 'withheld', what: 'free teaser and Upgrade; patron deity picker' },
  { file: 'src/components/settlement/eventComposer/EventComposerDeityField.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the deity field and its upgrade line' },
  { file: 'src/components/settlement/DeityAssignmentPanel.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the deity picker, empty state and upgrade lines' },
]);

export const DRAW_SITES = Object.freeze([
  { file: 'src/store/settlementContentRuntime.js', what: 'a generation and a whole-town re-roll draw no custom content' },
  { file: 'src/store/settlementGenerateAction.js', what: 'a stored patron is not given to a new town' },
  { file: 'src/store/settlementDeityHelpers.js', what: 'no library deity is given to a town; clearing still runs' },
]);
