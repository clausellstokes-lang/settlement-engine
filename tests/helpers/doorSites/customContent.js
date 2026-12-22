/**
 * tests/helpers/doorSites/customContent.js — DOORS 4's sites: the draw on custom
 * content while the custom content page is closed (src/lib/underDevelopment.js,
 * the owner's order of 2026-12-06).
 *
 * DOOR_SITES: one row for every file under src/ that this lane made ask the registry
 * (`doorClosed(`) or the one helper (src/lib/customContentDraw.js ::
 * customContentMayDraw, which asks the registry and nothing else), as
 * `{ file, doors, cure, what }`.
 * DRAW_SITES: the rows whose file asks the helper; the readers' walker reads them.
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/lib/customContentDraw.js', doors: ['custom-content'], cure: 'draw', what: 'the one question a draw asks' },
  { file: 'src/components/ConfigurationPanel.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the switch Use your custom content' },
  { file: 'src/components/generate/PlaceInRegionCard.jsx', doors: ['realm', 'custom-content'], cure: 'withheld', what: 'free teaser and Upgrade; patron deity picker' },
  { file: 'src/components/settlement/eventComposer/EventComposerDeityField.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the deity field and its upgrade line' },
  { file: 'src/components/settlement/DeityAssignmentPanel.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the deity picker, empty state and upgrade lines' },
  { file: 'src/components/settlement/EventComposer.jsx', doors: ['custom-content'], cure: 'draw', what: 'no library institution, faction, stressor or deity offered' },
  { file: 'src/components/settlement/eventComposer/EventComposerTargetField.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the words and filter selling a custom target' },
  { file: 'src/components/generate/WizardCloseout.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the stored patron named in the summary' },
  { file: 'src/store/settlementContentRuntime.js', doors: ['custom-content'], cure: 'draw', what: 'a generation and a re-roll draw nothing' },
  { file: 'src/store/settlementGenerateAction.js', doors: ['custom-content'], cure: 'draw', what: 'a stored patron is not given to a new town' },
  { file: 'src/store/settlementDeityHelpers.js', doors: ['custom-content'], cure: 'draw', what: 'no library deity given; clearing still runs' },
  { file: 'src/store/accountImportBody.js', doors: ['custom-content'], cure: 'withheld', what: "an account import writes no custom content and says so in one sentence, with no upgrade line" },
  { file: 'src/components/account/AccountDataPrivacySection.jsx', doors: ['custom-content'], cure: 'withheld', what: 'the import introduction does not name custom content' },
]);

/** The rows that ask the one helper rather than the registry itself. */
export const DRAW_SITES = Object.freeze(DOOR_SITES.filter((r) => r.cure === 'draw' && r.file !== 'src/lib/customContentDraw.js'));
