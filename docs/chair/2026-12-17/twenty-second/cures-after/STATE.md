# CURES AFTER 1: STATE (lane `lane/cures-after-2026-12-17`)

Seated by the twenty-second chair (session_01FbPLbfjrq77mcznY6dmY6W) on 2026-12-17. Start file
`docs/chair/2026-12-17/twenty-second/prompts/START-CURES-AFTER-1.txt` on the record at `3c4a0939b7f7`, sha256
`fd2d0ce08e8cd82b3e2b2c34e21f50c24d38b75a14f0beaaa95508c372225305` (matched at seating). Base: THE TWELFTH MERGE
`3dec08d4758393696e4a9768750d8d9b81c29c67` (the branch was made there; checked letter for letter at 02:37 UTC).

## RESUME PLAN (kept current at every push)

A successor on another account starts here alone.

1. Read the seating message (the chair's `seats/` folder on the record), COMMON-TWENTIETH, COMMON-TWENTY-FIRST,
   COMMON-TWENTY-SECOND, the start file above and this file whole. Fetch the record and read Y-entries newer than
   02:34 UTC on 2026-12-17 that name CURES AFTER 1.
2. `git fetch origin lane/cures-after-2026-12-17` and check the tip equals the last commit named under PUSHES below.
3. `npm ci`. Browser cases run through a scratch config outside the repository that points the runner at
   `/opt/pw-browsers/chromium`, traces off, and sets each `webServer` entry's `cwd` to the checkout.
4. Job (A) is DONE and pushed (see JOB (A)). Waiting on the chair: the security test named under JOB (A), point 7.
5. Job (B): gather THE LIST into the table under JOB (B); then run the unit, design and browser suites once each on
   the base, in the background, each to its own log; then cure red by red in the start file's order.

## PUSHES

| # | commit | what |
|---|---|---|
| 1 | (this commit) | job (A): the session view hidden behind `src/config/sessionView.js` |

## JOB (A): THE SESSION VIEW HIDDEN (the owner's word of about 23:25 UTC on 2026-12-16; Y-1 point 2)

1. THE SWITCH. `src/config/sessionView.js`: `SESSION_VIEW_SHOWN = false`, a constant of the code on the form of
   `src/config/dossierWorldTabs.js`, so no address, flag or stored setting turns it on. Both registry flags
   (`sessionMode`, `tableView`) are untouched and now read only behind the switch.
2. BOTH WAYS IN HIDDEN.
   - "Session mode" in the bookmark's Actions, with its "?": `src/components/SettlementDetail.jsx` hands its bookmark
     no opener (`openSessionMode` undefined for the read face's Actions, `editVerbs.sessionModeEnabled` false for edit
     mode's box), and `SessionMode.jsx` never mounts (`sessionOpen && sessionModeShown`). `NextActionRail.jsx` and
     `organic/editModeVerbs.jsx` are unchanged: each already draws its line only when handed the opener.
   - The tonight press at the head of the Overview (`TONIGHT_COPY.open`, "Open Tonight"):
     `src/components/OutputContainer.jsx` hands `OverviewTab` no `onOpenTableView`, so no press is drawn, and mounts no
     `TableView.jsx` whatever the store's `tableViewOpen` holds.
   - Turning the switch true restores both exactly: each gate is `SESSION_VIEW_SHOWN && <the old condition>`.
3. KEPT: every file of both screens, their data and their own tests (`tests/components/sessionMode.test.jsx` and the
   rest render the screens directly and stand as they were). NOT TOUCHED: the printed dossier's tonight chapter
   (`src/pdf/sections/TonightAtTheTable.jsx`) and the journal page (`src/foundry/journalPages.js`).
4. TESTS (red first, then plants).
   - NEW `tests/helpers/sessionViewSwitch.js`: the switch mocked for a file's own run, on the pattern of
     `tests/helpers/worldTabsSwitch.jsx`.
   - NEW `tests/ui/sessionViewHidden.actions.test.jsx` (3 cases): the switch ships off; off, the page hands its
     bookmark no opener; on (the control), both openers handed as before.
   - NEW `tests/ui/sessionViewHidden.overview.test.jsx` (2 cases): off, no press on the Overview (anchored on the
     Overview's own head being drawn) and no table view with the store holding it open; on (the control), the press is
     drawn and opens it.
   - RED FIRST: on the base's components (the switch file added, nothing else) the two "off" cases red
     (`expected [Function] to be undefined`; `expected <div role="dialog" ...> to be null`), the three others green.
   - PLANTS, each taken out and the file's sha256 shown equal (OutputContainer `1cf5558757c0acf5...`, SettlementDetail
     `3f108bf87353e037...`): the Overview press ungated reds "no tonight press at the head of the Overview"; the table
     view's mount ungated reds "no table view, whatever the store holds"; SettlementDetail's opener ungated reds "the
     read face's Actions draw no Session mode".
   - THE BROWSER SPEC RE-AIMED TO THE SWITCH: `e2e/tonight-sheet-pinned.spec.js` imports the switch; while it is off
     each of its four cases proves on the same page that no "Open Tonight" press and no Tonight dialog stand; turned
     true, it runs the sheet's pinning proof exactly as it stood. Nothing skipped. Run in Chromium: 4 passed.
5. RUN BY NAME on this tree, every file that reaches either way in (25 files) and the Guide's files (18 files): every
   red met is also red on the base with the same message, BUT ONE FILE (point 7). Base reds met and left for job (B):
   `dossierPhoneFloorAllViews` (2), `npcAuthoringScope` (16), `pageCensus.walker` (8), `dossierRailLive` (1),
   `powerTabSwitch` (3), `deepCraftKillList` (2), `aboutCurrent` (1), `guideControls.guard` (1), `oneList.walker`
   (1), `rawButtonBaseline` (2), `sourceCitationIntegrity.walker` (2); browser `edit-mode-verbs-in-the-box.spec.js`
   (2, its positive control "edit mode's narrative verb" not found, red on the base too, in EDIT MODE 1's file: named
   to the chair).
6. WORDS: every mention of Session mode, the table view or "tonight" as a screen on a page other than a
   settlement's own, read whole and changed. Searched: the Guide (`HowToUse.jsx`, `howto/`), the Compendium
   (`CompendiumPanel.jsx`, `compendium/`), Home (`HomeHero.jsx`, `HomeLanding.jsx`, `home/`), Pricing
   (`PricingPage.jsx`, `pricing/`), `src/copy/en.js`, `src/lib/seo.js`, `public/`, `index.html`. Only the Guide spoke
   of it. OLD BESIDE NEW (the owner's to strike; the chair reads them whole):

   | where | old | new |
   |---|---|---|
   | the Guide, quick start, step after "Before the session, read the Overview, NPCs and Power tabs." | At the table, press "Open Tonight" on the "Overview" tab. | (the step removed) |
   | the Guide, "Use the Library and the Gallery", last row | Session mode: Among a saved settlement's actions, "Session mode" shows its dossier for play. Esc leaves it. | (the row removed) |

   With them the two rows of `GUIDE_CONTROLS` that mapped those quoted words to their files ('Open Tonight',
   'Session mode') left, and one comment marks where the lines stood. LEFT AS TRUE, NOT A SCREEN: Home's sample
   callout "For Friday's session" (a hook of the sample town); the Compendium's "At the table:" line (a stress's
   crisis hook); the About page's "for everyone at the table"; `dossier.fiveTabHints.summary` "Read this at the
   table tonight" in `src/copy/en.js` (no page shows the five hints: Y-1 point 4 (b)).
7. A RED IN THE SECURITY FOLDER, NAMED TO THE CHAIR AT ONCE, NOT TOUCHED: `tests/security/openingPanelsReadThePage.test.jsx`
   reds in 4 cases (green on the base): three "a reader's own press on the page's own button still opens it" and "the
   maker's own page (the control): a Table View the store holds open stands open as today". Each presses or holds open
   the hidden way in. The cure proposed, on the War and Faith precedent: the file turns the switch on for its own run
   with the one line of `tests/helpers/sessionViewSwitch.js`, so it stands exactly as today, and gains one case showing
   that with the switch off neither face draws the press and no Table View stands open whatever the store holds.
   Waiting on the chair's word.
8. CARRIED FOR THE DAY THE SCREEN RETURNS (start file (A) point 5; the list's item "SESSION MODE SHOWS WAR AND
   FAITH", no cure while hidden). The seven faults the twenty-first chair found on the session view: (1) its Faith
   section shows; (2) its jump list and its headings use different words; (3) its hook titles are internal labels and
   repeat; (4) "PWR 10" stands beside each name; (5) the tonight sheet reads at 15 px and its names at 13 px; (6)
   "Resilience / Vulnerable" breaks onto two lines; (7) one person's card repeats the name and role under the quote.
9. THE MEASURE (start file (A) point 6), nothing built. Three towns (seeds m-1 town, m-2 city, m-3 village), the
   session view's hook panel beside the Hooks tab, rendered:
   - FAULT 3, internal labels: YES on the Hooks tab too. Its source cards carry the same titles by the same function
     (`nameOrTokenCase(source)`): "Occupation Legacy Event", "Religious Event", "Political Event", "Economic Event",
     "Succession Void", "Infiltration Fear Event", "Strategic Resource", "Indebted to Outside Power".
   - FAULT 3, repeats: NO on the Hooks tab. It groups hooks one card per source: 34 of 34, 76 of 76, 19 of 19 titles
     distinct. The session view's panel: 10 of 12, 9 of 12, 7 of 12 distinct ("Succession Crisis" three times,
     "External Debt" and "Corruption Scandal" three times each).
   - FAULT 4, "PWR": NO. The Hooks tab prints none (0 in each town; the session view 8 in each). The only screen file
     that prints "PWR" is `src/components/session/SessionMode.jsx` (line 362); the People tab's cards print a power
     line by name (`peopleView.js` `powerTailOf`), no number. The printed dossier's NPC table prints "PWR" by design
     (`src/pdf/sections/NotableNPCs.jsx`), not a screen.

## JOB (B): THE LIST TO FIX AFTERWARDS

Not begun at push 1.

## CHOICES MADE, FOR STRIKING

- (A) One switch for both ways in, not two: the owner ruled one screen hidden, and the two ways open the same session
  view.
- (A) The Guide's quick start step removed, not rewritten to name "Jump to" and search: the cheaper reading of
  "removed or made true" (N-96 (b)); a new step would be a new instruction the owner has not seen.

## SIGNED BY THE SEAT (N-96)

- `src/components/HowToUse.jsx` `GUIDE_CONTROLS`: rows 'Open Tonight' and 'Session mode' removed, old: both mapped to
  their files; new: absent; cause: the Guide no longer quotes either word.

## FOR THE OWNER'S SIGNING

Nothing at push 1.
