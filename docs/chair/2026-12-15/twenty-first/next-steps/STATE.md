# NEXT STEPS 2: STATE (lane `lane/next-steps-2026-12-15`)

Seated 2026-12-15 by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK); start file: point 5 of the seating
message (the chair's record, `docs/chair/2026-12-15/twenty-first/prompts/START-NEXT-STEPS-2.txt` once written).
Unit: the corner card of next steps ("PostGenCoach") REMOVED, whole, at every width (the owner's word of
2026-12-15: "if it si just the one card, remove that pop up entirely").

## THE BASE (a)

Branch made at `d148a982c7c6cda9d21f3ce27ed877ca293ef924` (the tip of `lane/draft-actions-2026-12-15`), clean,
checked letter for letter. `npm ci`; `typecheck:ratchet` exit 0; `typecheck:domain:strict` exit 0; `lint` exit 0
(0 errors, 42 warnings). First paint of the base's build (the entry's static closure, 8 files): raw 1,308,367,
gzip 411,582, Brotli 344,579.

## RED FIRST (b)

`tests/components/noNextStepsCard.test.jsx` (new). On a made draft (the real shell, src/App.jsx, over a stubbed store;
the forge's reveal finished), for a reader signed out, signed in and not saved, signed in and saved, at a wide (1,440)
and a narrow (390) window: nothing bears the card's spoken name "What is next for this dossier". And no file under src
imports the card's module. RED ON THE BASE: the six page cases (the card's region found) and the import scan
(`src/App.jsx`); the walk's anchor green. GREEN after the cure. PLANT: a region bearing the name in the shell and the
import's text in a comment reds all seven; taken out, `src/App.jsx` sha256 equal.

## THE CURE

- R1. `src/App.jsx`: the card's lazy import and its mount (`<PostGenCoach key={view} />`) out. `git rm
  src/components/PostGenCoach.jsx`. `git rm src/components/generate/nextSteps.js`: PROOF, after the card no file
  under src imports it (grep of `generate/nextSteps`, `/nextSteps.js`, `./nextSteps`: none).
- R2. `src/domain/display/guidanceRegistry.js`: the surface `wizard-postgen` and the whisper `wizard_next_steps` out
  (no other import or case reads either, the cases re-aimed below aside). `src/copy/en.js`: `guidance.wizardNextSteps`
  ("What is next for this dossier") and the card's own `onboarding.coach.dismiss` ("Done") out; `onboarding` stays as
  an empty namespace (pinned by `tests/copy/copy.test.js`). `src/lib/guidance.js`: the card's own dismissal migration
  (`wizard_next_steps` from `sf:dismissed_whats_next`) out; only the card asked that id. The memory key of where it was
  dropped (`sf:guidance:wizard_next_steps:pos`) was made inside the card's file alone and left with it.
- THE SENTINEL KEEPS A READER: the card read the registry's retained object (through `whispersForRoute`), which keeps
  `GUIDANCE_REGISTRY_LAZY_SENTINEL` in a lazy chunk (`tests/build/vendorPdfLazy.test.js`, non-vacuity). With the card
  gone `whisperById` (HelpPopover's one call) reads `GUIDANCE_REGISTRY.whispers` in place of the bare array, as
  `whispersForRoute` already did. MEASURED on the build: the sentinel stands in a lazy chunk, absent from the entry;
  PLANT 2 (the bare array back, built): the case "the guidance registry sentinel is PRESENT in some lazy chunk" REDS
  (the sentinel in no chunk); taken out, the file's sha256 equal.
- STAYS, because something else still reads it: `src/domain/display/guidanceNotes.js` (its row `wizard-postgen` ->
  `dossier`, read by `tests/domain/guidanceNotes.test.js`); `src/components/primitives/exportLaunchGate.js` (the
  draft's export control reads its selectors); `src/hooks/useFloatingCard.js` (the Surveyor's chat log wears it);
  `src/components/FeedbackWidget.jsx` (not re-formed); the `coach` layer of `scripts/.ui-a11y-contract.json` (a shared
  layer table, read by three cases and the feedback widget's comment; no file draws on it now); the legacy migrations
  `postgen_*` of `src/lib/guidance.js` (pinned by `tests/domain/guidanceRegistry.walker.test.js`).
- STALE COMMENTS LEFT, each in a file this unit does not touch (named for a later plain pass; no behaviour):
  `src/components/GenerateWizard.jsx:589`, `src/components/primitives/exportLaunchGate.js:45`,
  `src/components/FeedbackWidget.jsx:118-123`, `src/hooks/useFloatingCard.js:4`, `src/store/onboardingSlice.js:22`,
  `src/components/organic/dossierRail.css:157`, `e2e/dossier-bookmarks-box.spec.js:293`, and the rationale of the
  page-of-origin row in `scripts/mutation-coverage-manifest.json` (line 238).

## R3, LEFT STANDING FOR THE FRAME'S BUILDER

`src/components/generate/draftActionsLead.js` (`hostDraftActions`, `leadToDraftAction`, `useDraftActionsHosted`) and
its hosts in the box: `src/components/organic/DraftActions.jsx` (its THE LEAD, line 32 on), `src/components/organic/
draftActions.css` (line 16, the fade's lead rule), with its case `tests/components/draftActionsInTheBox.test.jsx`
(green). The card was the lead's one caller; DRAFT ACTIONS removes them on the chair's word.

## R4, NOT BUILT, WRITTEN DOWN FOR DRAFT ACTIONS (the made draft's line "Share")

Quoted from the base `d148a982c`:

- The condition, `src/components/PostGenCoach.jsx`: line 142 `const authTier = useStore(s => s.auth?.tier);`, line 143
  `const activeSaveId = useStore(s => s.activeSaveId);`, line 144 `const savedSettlements = useStore(s =>
  s.savedSettlements);`, line 243 `const signedIn = !!authTier && authTier !== 'anon';`, lines 251 to 253:
  `const activeSave = activeSaveId != null && Array.isArray(savedSettlements)` /
  `? savedSettlements.find(e => String(e?.id) === String(activeSaveId)) : null;` /
  `const canShareNow = signedIn && !!activeSave && isSaveActive(activeSave);` (`isSaveActive` from
  `src/lib/saveAccess.js`, imported at line 109).
- The press, the same file, line 258: `share: () => navigate('settlements', { params: { id: activeSaveId } }),`
  (`navigate` from `src/hooks/useRoute.js`, line 102): it opens the save's own page in the Library, where the sharing is.
- The step, `src/components/generate/nextSteps.js` line 79: `...(canShareNow === true ? [{ id: 'share', label: 'Share
  with your players' }] : []),` (doc, lines 67 to 69: named only where true; it bears its label alone; fails closed).

## R5, THE TESTS (signed by the chair's N-96 for this removal)

RETIRED, replaced by (b): `tests/components/postGenCoach.test.jsx`, `tests/components/wizardNextSteps.test.js` (git rm).
RETIRED (git rm): `e2e/draft-card-corner.spec.js` (the card at the opposite corner; its control that the box stands at
the sheet's right with the bookmarks at the right stands in `e2e/dossier-bookmarks.spec.js`).

WHAT THE CARD DID FOR THE READER, AND WHERE IT NOW STANDS:
- The full Library's refusal ("Your library is full. Free a slot or upgrade."): stands on the box's save
  (`SaveToLibraryButton`, mounted by `organic/DraftActions.jsx`), held by `tests/components/
  saveToLibraryFullLibrary.test.jsx` (green); its count reader stays in `tests/store/phantomQuota.test.js`'s roster.
- The share step: not built elsewhere yet; R4 above.
- The Realm door's post-generate map step (withheld while the door is closed): no post-generate checklist stands, so
  none is withheld and NONE RETURNS WHEN THE REALM DOOR OPENS. Its row of `tests/helpers/doorSites/works.js` and the
  two row-8 cases of `tests/components/doorsWorksRows.test.jsx` leave. For the chair's eye: this is the one thing a
  reopened door will not bring back.
- No paid door's pitch and no plan's fact was printed by the card.

ROWS THAT LEFT, EACH THE CARD'S ROW ALONE: `tests/config/tierFacts.contract.test.js` (nextSteps.js in the stale-fact
scan); `tests/helpers/doorSites/works.js` (nextSteps.js); `tests/store/phantomQuota.test.js` (PostGenCoach.jsx in the
quota readers' roster); `tests/lint/bottomAnchoredChrome.walker.test.js` (PostGenCoach.jsx: 1 lifted site);
`tests/lint/lucideTotality.test.js` (PostGenCoach.jsx frozen importer); `tests/lint/presumedThings.widened.register.json`
(nextSteps.js, two arm-1 rows, hashes d8e0a9cad5af7690 and 7671c54548e747fa); `tests/lint/guidanceOrigin.walker.test.js`
(HOST_PATHS PostGenCoach).

RETIRED BY NAME: `tests/components/doorsWorksRows.test.jsx` "row 8: the post-generate checklist offers no map step" and
"row 8: the post-generate checklist offers the map step"; `tests/lint/guidanceOrigin.walker.test.js` "the wizard-postgen
coach is on /create and nowhere else (the order's own case)"; `tests/docs/docCounts.test.js` "the onboarding coach counts
no steps" and "the coach block the absence arm reads is live (the absence arm is not vacuous)" (the coach block held the
card's button alone); `e2e/draft-actions-box.spec.js` "(4) at a phone the card's save step opens the row's menu and puts
the focus on the save".

RE-AIMED AT WHAT STANDS: `tests/store/guidancePageOrigin.test.js` (the four clauses of §934.29 walked on the empty
Gallery's whisper in place of the card's); `tests/domain/guidanceRegistry.walker.test.js` (the dismissal round trip on
`gallery_empty_invitation`); `tests/lint/guidanceOrigin.walker.test.js` (the shell scan's live anchor and the absence
anchor on `CampaignSyncBanner`; the asking hosts exactly `[]`; the fail-closed anchor on /realm);
`tests/lint/uiA11yContract.walker.test.js` M10 (the feedback panel fixed on its own layer, above the coach layer);
`e2e/draft-actions-box.spec.js` "(4) at 1,440 ... ; (5) the export's sheet stands over the page" becomes "(5) at 1,440
the export's sheet, opened from the box, stands over the page" (the card's half out); its row scan no longer excludes the
card's region; `e2e/dossier-bookmarks.spec.js` one title loses "and the card of next steps" (its body measures every
fixed part, unchanged); `tests/build/vendorPdfLazy.test.js` two lines name HelpPopover as the sentinel's reader;
three shell cases' comments (`appShellResilience`, `realmDoorPitch`, `routeErrorTitleContract`).

## SIGNED BY THE SEAT (N-96)

- `tests/lint/guidanceOrigin.walker.test.js`: the registry's floor `>= 12` -> `>= 11` (the whisper `wizard_next_steps`
  out; banked, not left loose).
- `tests/lint/guidanceOrigin.walker.test.js`: "the hosts that DO ask" `['PostGenCoach']` -> `[]` (the row of the host
  that left).
- (b) choice: the `coach` layer row of `scripts/.ui-a11y-contract.json` is KEPT (a shared layer table, its other
  readers untouched), not removed.
- (b) choice: the stale comments listed under THE CURE are left in files this unit does not touch.

## WORDS A READER SEES, OLD BESIDE NEW (the owner's to veto)

Every word of the card leaves with it: the headline "{town} is ready." / "Your {tier} is ready.", "What's next", "Step
N of M" / "What's next · N of M", the steps "Save to Library", "Save with a free account", "Share with your players",
"Export PDF", "Refine the details", the line "Your library is full. Free a slot or upgrade." (on the card; it stays on
the box's save), the buttons "Back", "Next", "Done", the folded pill "{town} is ready · What's next", and the spoken
name "What is next for this dossier". New: nothing.

## THE CLOSE

- Three gates on the cure: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0 (42 warnings, equal).
- First paint, base -> cure: raw 1,308,367 -> 1,307,968 (-399), gzip 411,582 -> 411,442 (-140), Brotli 344,579 ->
  344,541 (-38). All three fall.
- Every touched case by name: green but two files red IDENTICALLY ON THE BASE (same cases, same messages and figures):
  `tests/components/doorSites.walker.test.js` (one case: `src/lib/aboutMapping.js`, `src/lib/underDevelopmentOperations.js`
  in no table) and `tests/lint/observedShapeReaders.walker.test.js` (six cases; its script needs history this shallow
  clone lacks). `tests/build/vendorPdfLazy.test.js` under VERIFY_DIST: five reds, the same five on the base's own build
  (the engine chunk, the notes sentinel, the three first-paint budgets, which the base already exceeds).
- PLANT 2: above, under THE CURE.
- `tests/lint` and `tests/design` WHOLE on the cure (ec04c761): 31 files, 66 cases red. The same 31 files run on the
  base `d148a982c` (its own worktree): 30 files, 65 cases red, every one of them red on the cure too. TWO WERE MINE:
  (i) `tests/lint/negativeAssertionAnchor.walker.test.js` listed this unit's new case (a bare negative over the page's
  HTML, line 141): CURED in the second push (an exact query in its place); the walker's list now equals the base's,
  entry for entry. (ii) `tests/lint/sourceCitationIntegrity.walker.test.js` "ARM 2 ... no NEW past-EOF citation in a
  live document": `docs/chair/2026-12-08/seventeenth/signin-one-container/STATE.md:50` cites App.jsx at line 1038 (the
  pricing moment card's mount), and the cure shortens `src/App.jsx` to 1,030 lines (the mount now stands at line 1025).
  NOT CURED: its cure is either that seat's record re-addressed (a file not mine) or a row in the citation baseline (a
  row that lets a file off a guard); each is a STOP (COMMON point 16 (7), (5)). SENT TO THE CHAIR AS A STOP.
- PICTURES (the seat's own eye; scratch, not pushed): a made draft, signed in and not saved, at 1,440 by 900 and 390 by
  844: no card. In the real browser (the dev server in its e2e mode), signed out, signed in not saved and signed in
  saved, at 1,440 and at 390: the card's spoken name counts 0 in all six.

## R7, THE PAGE'S CORNER BUTTONS (the chair's message of 17:36 UTC; its own commit)

RULING: the shell's two floating buttons ("Scroll to top", "Scroll to bottom"; src/App.jsx) are not drawn while the bookmarks'
box stands as the rail on a settlement's page; everywhere else, the phone included, they stand as today.

- METHOD, inside the three limits: `src/styles/cornerButtons.css` (new): `:root:has(.lk-dr-frame--box)
  button[aria-label="Scroll to top"]` and the same for "Scroll to bottom", `display: none !important` (the Button primitive
  draws `display: inline-flex` inline). It keys on the rail's EXISTING class `lk-dr-frame--box`, which
  `organic/DossierRail.jsx` sets exactly while its own `standsAsRail` holds (line 69; the class at line 307), and on the two
  buttons' own spoken names. It is imported by the shell's lazy floating cluster `src/components/FloatingAffordances.jsx`
  (always mounted, off first paint). `src/App.jsx`, `DossierRail.jsx` and `dossierRail.css` are NOT touched; no store key,
  no memory key. With the box hidden behind its ribbon the rail still stands, and the buttons stay away.
- THE BROWSER FLOOR: I found no written floor (no browserslist, no build target, none in docs). The floor in force: `:has()`
  already ships in eight of the house's stylesheets, among them the box's own placing (`dossierRail.css` lines 90 to 94,
  `.lk-sl-sheet:has(> .lk-dr-pin)`), so wherever `:has()` fails the box itself is not drawn as the box; both browser projects
  of `playwright.config.js` (Desktop Chrome, mobile WebKit) carry it.
- RED FIRST: `e2e/corner-buttons-box.spec.js` (new, five cases), through a scratch config on the container's browser, traces
  off. Red on the removal's tip at both box cases (1,440, a made draft and a saved page: "Scroll to bottom" drawn at the head);
  the three "as today" cases green (390 on both pages: the box not the rail, "Scroll to top" drawn at the end, no "Scroll to
  bottom"; 1,440 on /home, no box: both drawn). The page with no box is the landing, not the Compendium: at 1,440 the
  Compendium is 1,042 px tall and the shell asks for neither button there. On a settlement's page at 1,440 the window is short
  (1,472 px), so the shell asks for "Scroll to bottom" at the head and "Scroll to top" at the end, never both at once; the case
  reads each at its position, anchored on the shell's own conditions. GREEN after the cure, five of five. PLANT (the import out
  of FloatingAffordances.jsx): both box cases red; restored, sha256 equal.
- NOTHING RE-AIMED: the one desk case on the stack (`e2e/pinned-footer.spec.js` "the scroll-button stack sits above the
  footer") is on /home, and `e2e/create-search-held.spec.js` (1) reads them on the create form, where no box stands; both green.
- FIGURES: the render-blocking CSS byte-identical to the base (one sheet, 19,991 B; `tests/build/firstPaintNonJs.test.js`
  "render-blocking CSS stays under 19800 B" red on the base's own build the same); the rule rides the lazy
  `FloatingAffordances-*.css`. Entry JS against the removal's tip: raw 1,307,968 equal, gzip 411,442 -> 411,433, Brotli
  344,541 -> 344,464 (against the base: raw -399, gzip -149, Brotli -115). Three gates 0 (lint 42 warnings, equal).

## THE ONE STOP, RULED AND CURED

The chair's word of 18:41 UTC: cure A, signed for that token alone; no row in the citation baseline. In
`docs/chair/2026-12-08/seventeenth/signin-one-container/STATE.md` line 50 the one token naming App.jsx line 1038 now names
line 1023, and no other byte of that file moved (two bytes, the two digits). THE CHAIR SIGNED 1025, MY FIGURE, AND IT WAS
WRONG: line 1038 at the base was the `<Suspense fallback={null}>` that holds the pricing moment card, and that same line
stands at 1023 now (the card itself at 1024). Re-aimed to the line it read, under N-96 (a) (a line number re-aimed where the
line read is itself unchanged); said to the chair. This STATE names those lines in words, not as a citation, so that it adds
none of its own.

## RESUME PLAN

A successor on another account starts here alone. Fetch `lane/next-steps-2026-12-15` by name; its tip is the one the
last push line names. If the tip carries this STATE with "BUILT" in its last push line, the unit is done: only a chair's
further word is owed. Else: (1) `npm ci`; (2) run `npx vitest run tests/components/noNextStepsCard.test.jsx` (green); (3) nothing is left
but a chair's further word; R7 is built and the stop is cured.
