# DRAFT ACTIONS 1: STATE (lane `lane/draft-actions-2026-12-15`)

Seat: DRAFT ACTIONS 1, a builder of the twentieth chair. Start file `docs/chair/2026-12-14/twentieth/prompts/START-DRAFT-ACTIONS-1.txt`
on the chair's record at `da101683127f2e85e99c2e92c4d000598a76f6bb` (sha256
`684f51e4752354dbeee41b95f27f72fe11c82d14ac5cdaa90e8df15732ffd938`, matched at seating). Binds: T-35 points 1 and 2 (c), T-34 point
2, T-32 points 3 and 4, T-25 points 2 and 3, N-77, COMMON-TWENTIETH. The owner's word: "also remove the save to draft and the export
button (because we can add those to hte action options".

## WHERE THE LANE STANDS (02:27 UTC on 2026-12-15)
- MADE at `8a07cbfb382e88fd9aeaf79ddaa17ddc73ea464d` (the bookmarks' lane's tip at seating, read by name).
- UNIT 1, THE BASE: DONE (below). Sent to the chair in one line at 02:13 UTC, with the two measures that differ and the notice
  before build.
- UNIT 2, THE MEASURE: the table below, pushed with unit 3.
- UNIT 3, THE BUILD: BUILT, red first, its plants red, pushed with this file.
- UNIT 4 (the other tests that find the controls under the card): the two jsdom files re-aimed in unit 3's commit (below); the
  browser specs that press the save on a made draft NOT YET READ on this tree (the RESUME PLAN).
- UNITS 5 TO 8: NOT YET (the RESUME PLAN).

## UNIT 1, THE BASE (01:56 to 02:09 UTC)
- `npm ci`; the three lane gates on the base: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0.
- By name, on a clean worktree of the base, the 20 unit files that find the three controls, the row, the rail or the card of next
  steps: 182 of 184 green; RED ON THE BASE, the lane's own (the struck form's sheet arms, owed by FIRST SCREEN 3's plan):
  `tests/ui/dossierRailLive.test.jsx` "THE RAIL ASKS ITS OWN CONTAINER, NEVER THE WINDOW; ..." and "THE SHUT FORM IN THE SHEET:
  ...". The 20: tests/components/{createWorkflowRail, dossierRegenerateRefusal, postGenCoach, exportDraftButton,
  saveToLibraryImportFailure, saveToLibraryFullLibrary, saveToLibraryMintV2, buyThisDossierRungAdvance, buyThisDossierSaveFirst,
  signinPromisesAccount, exportLaunchTeaser, launchLock.dossier, generateWizardFocus}.test.jsx, tests/components/wizardNextSteps.test.js,
  tests/ui/{createModeAsksBeforeDiscard, wizardBackOrigin, generateWizard.smoke, wizard.smoke, dossierRailLive, sectionListLive}.test.jsx.
- THE SECURITY FOLDER: NO file mounts Create's made page or any of the three controls. The nine that mount the dossier (and so the
  rail this unit changes), read by name: tests/security/{cardFocusReadsThePage, sessionNoticesReadThePage, openingTabReadsThePage,
  veilMarksOnPlayersPage, openingPanelsReadThePage, campaignPartsReadThePage, houseChosenClausesOnPlayersPage,
  dailyLifeReadsThePage}.test.jsx and tests/security/capturedHiddenPowerIds.pglite.test.jsx: 75 of 75 green before; 75 of 75 green
  after (unit 3's tree).
- TWO MEASURES THAT DIFFER FROM THE START FILE (sent): (1) the card of next steps' save and export steps were LABELS: no scroll to
  the row, no press (only "Share with your players" acted); (2) the controls' two callbacks (the sign-in door, App's navigation)
  live only as Create's props, so the row's removal alone cannot hand them down: one prop is added on the line
  `<OutputContainer hideHeader />` (the wrapper's child; the wrapper's own lines untouched).

## UNIT 2, THE MEASURE: EVERY STATE OF THE THREE, OLD (THE ROW UNDER THE CARD) BESIDE NEW (THE BOX'S ACTIONS)
In every state the box shows exactly the controls the row showed, in the row's order, with the row's words, titles and inert
states (held by `tests/components/draftActionsInTheBox.test.jsx`, which renders the row as Create mounted it and the box, and
compares them, in each state).

| State | Old: the row under the card (left to right) | New: the box's actions (top to bottom) |
|---|---|---|
| A visitor, purchases closed | "Save with a free account" (soft gold button, title "Saves once you sign in."); "Buy this dossier" with the "Available at launch" pill inside it, disabled, in the launch skin; no export | "Save with a free account" (the gold primary button, the one filled, same title); "Buy this dossier", a plain line, disabled, "Available at launch" the kit's note after it (it describes the line); no export |
| A visitor, purchases open | the door; "Buy this dossier" live (the ladder) | the door; "Buy this dossier" a plain line, live (the ladder) |
| A signed-in free maker, unsaved | "Save to Library" (green); "Save this settlement first" | "Save to Library" (gold primary); "Save this settlement first", a plain line |
| A free maker, saved, purchases closed | "Save to Library"; "Unlock all exports for this settlement" + pill, disabled | the save; "Unlock all exports for this settlement", a plain line, disabled, the kit's note "Available at launch" |
| A free maker, saved, purchases open | the save; the unlock live (its dialog) | the save; the unlock, a plain line, live |
| A free maker at the save limit | "Save with a free account" (the door, as today) | the same door, the gold primary |
| A tier that can export, purchases closed | "Save to Library"; "Export PDF" in the launch skin (the teaser: its pill on hover, its dialog on a press) | the save; "Export PDF", a plain line, the teaser's own pill and dialog, the kit's note "Available at launch" |
| A tier that can export, purchases open; staff | the save; "Export PDF" (the sheet of variants) | the save; "Export PDF", a plain line (the same sheet, over the page) |
| Saving / saved | "Saving..." disabled, then "✓ Saved to Library" disabled for 3 s | the same words and states, in the box |
| Phone | the row stood after the whole dossier | the docked row's "Actions" opens the menu, the save first |

PRESSES TO THE SAVE ON A PHONE, IN WORDS: OLD, scroll the whole dossier to its foot, then one press. NEW, one press on "Actions" in
the docked row at the top of the dossier, then one press on the save, which stands first; no scroll.

WHAT CHANGES THAT A READER MEETS (old beside new, the owner's to veto; no visible word changes):
- The save's colour in the box: green (signed in) or soft gold (the visitor's door) -> the gold primary, the box's one filled control.
- The purchase and the export: buttons -> plain lines by the kit's verb; the "Available at launch" pill inside the button -> the
  kit's note after the line (a screen reader: the button "Buy this dossier, Available at launch" -> "Buy this dossier", described by
  "Available at launch").
- The ribbon's spoken name on a made draft whose tab has a list: "Show sections" -> "Show sections and actions"; on a tab with no
  list, where no box stood: the box stands for the actions alone ("Actions"; hidden, "Show actions").
- The card of next steps: its save step ("Save to Library" or "Save with a free account") and its export step ("Export PDF") become
  presses as the share step is (the label its own action, underlined): a press opens the box (or the phone's menu) and puts the focus
  on that control. They are presses only while a box holds the actions.
- A dialog a control opens from the box stands over the site's header and the toolbar (measured: without the lift, the header and
  the toolbar painted over the export sheet's top 80 px).

## UNIT 3, THE BUILD (02:00 to 02:27 UTC)
THE FORM:
- `src/components/organic/DraftActions.jsx` (new): the three components mounted as the box's actions, the save first; `BoxSave`
  (the house Button, the look's primary, filled, its words wrapping in the box) and `BoxVerb` (the house Button drawn by the kit's
  verb classes, its launch mark drawn as the kit's note); the lead's host.
- `src/components/organic/draftActions.css` (new, beside the rail's sheet so the bookmarks' lane's sheet is not touched): the save
  stretched, the lines at the start, an empty line gone; while a control's dialog is open the pin or the docked row is lifted (z
  1000) over the chrome; while the card leads, the fade at the page's end is held.
- `src/components/generate/draftActionsLead.js` (new): the hosts in memory (nothing stored); `useDraftActionsHosted`.
- `src/components/organic/DossierRail.jsx`: the `draft` prop; `has` counts it; the box state null until first measured, so the
  three mount ONCE (in the box where it stands, else in the docked row's menu); the menu's details held by a ref for the lead.
  Nothing of the rungs on a saved page changes.
- `src/components/OutputContainer.jsx`: the `draft` prop handed through to the rail.
- `src/components/GenerateWizard.jsx`: the row and its three imports removed; `draft` handed on the `<OutputContainer hideHeader>`
  line (the wrapper's own lines untouched).
- THE THREE CONTROLS' FILES (`SaveToLibraryButton.jsx`, `BuyThisDossier.jsx`, `ExportDraftButton.jsx`): ONE PROP OF FORM each, `as`,
  the control it draws with (the house `Button` by default); each `<Button>` of theirs is `<Control>`. No condition, call, word,
  title, gate or stored thing moved.
- `src/components/PostGenCoach.jsx`: the save and export steps lead to the box while one hosts the actions.
THE CASES, RED FIRST (each red on a clean worktree of the base, every arm; green here):
- `tests/components/draftRowLeaves.test.jsx` (3): no row control mounted by Create, at a desk and a phone, the dossier present; the
  dossier handed the row's props by value and identity.
- `tests/components/draftActionsInTheBox.test.jsx` (15): the nine states above, row against box; a tab with no list; mounted once;
  the save busy then saved and the save bound; the visitor's door to create an account; the lead with the box hidden; a lead to a
  control that does not show, and after the page is gone.
- `e2e/draft-actions-box.spec.js` (5, chromium, 1,440 by 900 and 390 by 844): no row outside the bookmarks; the save first, filled,
  topmost; a press saves; the visitor's door opens the sign-in; the phone's "Actions", the save first, saves; the card's save and
  export steps walked with the box open and hidden, and the save step at the page's end; the phone's step opens the menu; the export
  sheet topmost at its centre and over the chrome at 10, 40 and 80 px.
THE PLANTS (each red, each file restored, its sha256 shown equal):
- THE ROW PUT BACK (a row button in `GenerateWizard.jsx`): draftRowLeaves 2 red; restored `4cd24d4f9e9f536b...`.
- A CONTROL LEFT OUT (the export's line out of `DraftActions.jsx`): 3 red; restored `bfb4c3e30839642f...`.
- THE LEAD LEFT DEAD (`reveal()` out of `DraftActions.jsx`): 1 red; restored `bfb4c3e30839642f...`.
- THE CARD'S STEPS LEFT DEAD (the two actions out of `PostGenCoach.jsx`): the browser case's two step cases red; restored
  `b6df94b2af9cc817...`.
- THE DIALOG'S LIFT OUT (`draftActions.css`): the browser case red at the sheet's top; restored `6fff53af98fd6de1...`.
- THE FADE'S HOLD OUT (`draftActions.css`): the browser case red at the page's end; restored `6fff53af98fd6de1...`.

## SIGNED BY THE SEAT (N-96)
- `tests/ui/dossierRailLive.test.jsx` arm (1) FIELD BY FIELD: the part's prop list gains `'draft'` (the one prop this unit adds).
- `tests/components/createWorkflowRail.test.jsx` "toolbar → dossier → save row, ..." -> "toolbar → dossier, ...": THE OLD ROW'S OWN
  LAYOUT LEAVES (its two save-row lines and its find); the toolbar-before-dossier order and the "What a new roll keeps" absence stay.
- The choice of form (N-96 (b)): the save's "look's primary" read as the house Button's `primary` (gold fill; the look's kit has
  no filled control of its own); the other two drawn by the kit's verb classes on the control's own button (the kit's `Verb` takes
  no title or description, which the controls carry).
- My own comment in `DraftActions.jsx` reworded so as not to name the rail's sheet (the rail guard's "MOUNTED BY THE PAGE ALONE"
  arm reads any source naming it).

## FOR THE CHAIR'S SIGNING
- The prop added on Create's `<OutputContainer hideHeader>` line (notice sent before build).
- The z 1000 lift of the pin or the docked row while a control's dialog is open (a figure of this lane's own sheet).

## NOT BUILT (named, optional)
- A save in flight while the window crosses 80rem remounts the controls (the save completes; its "Saving..." line is lost).

## RESUME PLAN (a successor on another account starts here alone)
1. Read COMMON-TWENTIETH.md, the start file, T-35 and every chair entry newer than 02:00 UTC naming DRAFT ACTIONS on the record.
2. Fetch this lane by name; `npm ci`. Browser cases through a scratch config outside the repository (`/opt/pw-browsers/chromium`,
   traces off, one worker, `outputDir` in scratch, the 5173 server).
3. UNIT 4 (rest): run by name the browser specs that press "Save to Library" on a made draft (e2e/dossier-bookmarks-box,
   dossier-bookmarks, frame-ribbon-shut, tonight-sheet-pinned, frame-floating-panel, flow-c-save-journey, flow-d-export,
   phone-horizontal-overflow): at a phone width the save is in the docked row's closed "Actions"; re-aim each by T-25 point 2 (the
   selector alone, the assertion unchanged, one plant), listed old beside new.
4. UNIT 5: the security files of unit 1 again; `tests/lint` and `tests/design` whole against the base's red titles; first paint's
   three figures (the three controls leave Create's chunk for the lazy dossier's: say which way each moves).
5. UNIT 6: merge the bookmarks' lane's tip (a merge commit); `DossierRail.jsx` collisions where the same lines: STOP by message.
6. UNIT 7: four proof pictures by T-32 point 3. UNIT 8: the close.
