# NO FOLDS: STATE (seat FOLDS 1, lane `lane/no-folds-2026-12-21`)

Base: `lane/fifth-join-2026-12-13` at `9dfdb81e176e7555b9c8b749e53b877ba3c72d84`. Order: the owner's words of about
20:55 UTC on 2026-12-21, "Remember there are no collapsible in the dossier." The Rumours tab is LIFT 2's and is not
touched here.

## CENSUS (taken 2026-12-21 21:02 UTC, before any change)

Folds on a settlement's page, each opened by this lane (file:line on the base; what it hides; faces):

- F1 `src/components/new/tabs/WarTab.jsx:298` kit Fold "DM truth": where a host truly stands and the gap. Maker's face
  only (`includeGroundTruth` false on the players' link and the shared page). Desk and phone.
- F2 `src/components/new/tabs/RelationshipsTab.jsx:90` press on a neighbour (aria-expanded): cause, diplomatic status,
  tensions, opportunities, NPC connections. Every face the tab draws. Desk and phone.
- F3 `src/components/new/tabs/RelationshipsTab.jsx:173` press on a tie between two people: the tie's description and
  tension. Every face the tab draws.
- F4 `src/components/new/tabs/RelationshipsTab.jsx:337` kit Fold "DM truth" in the neighbour mirror: what the line was
  built from. Campaign pages only (the mirror reads the campaign ledger); faces as today.
- F5 `src/components/new/tabs/NPCsTab.jsx:164` kit Fold per person: traits, allegiance, secret, controls. Every face
  the tab draws (what each face holds is chosen before the fold; unchanged).
- F6 `src/components/new/tabs/HistoryTab.jsx:173` kit Fold per event with lasting effects: the lasting effects line.
  Every face the tab draws.
- F7 `src/components/new/tabs/EconomicsTab.jsx:310` kit Fold "Narrative" (open at first): the narrative note. Where a
  note exists.
- F8 `src/components/settlement/FaithSection.jsx:134` kit Fold "What this faith touches (n)": the list of effects.
  Faith tab, every face.
- F9 `src/components/new/tabs/DefenseTab.jsx:427` details per threat row: the assessment and funding note.
- F10 `src/components/new/tabs/PowerTab.jsx:138` and `:239` (NamedFold, a details, defined at `:285`): the houses
  behind a power; a roster row's description and crisis note.
- F11 `src/components/new/NarrativeNote.jsx:34` press "Narrative Layer" (open at first), a bordered card: the narrative
  note. Drawn by Defense, History, NPCs, Overview, Power, Resources, Services, Viability.
- F12 `src/components/new/tabs/MarketPricesSection.jsx:103` `Section collapsible` (Primitives, open at first), a
  bordered box: the market prices. Economics tab.

LIFT 2's, not touched: `src/components/new/tabs/RumorsTab.jsx:74` and `:234` (kit Fold "DM truth").

Not folds (menus, dialogs, pickers), listed apart and left:
- `src/components/organic/DossierRail.jsx:262` the bookmark's part heads; `:516` the bookmark's Actions.
- `src/components/dossier/SimulationDrawer.jsx` (a dialog); `WorkbenchFactionRename.jsx`, `WorkbenchProseEditor.jsx`
  (editors that open on a press); `src/components/settlement/CatalogPicker.jsx` (a picker).
- `src/components/townPages/TownAddingPage.jsx:161`, `:349`, `:390` (tp-fold per choice on the adding page: a page of
  choices, each with its Add control; not the settlement's page). QUESTION Q1 below.

Drawn by no page (no live import), left: `src/components/new/npcComponents.jsx` presses (peopleView imports two
functions only), `neighbourComponents.jsx`, `SummaryTab.jsx`, `NarrativeArchivePanel.jsx`, the Section collapsibles in
`src/components/new/tabs/power/PowerStrata.jsx` (PowerTab imports three functions only), `organic/Register.jsx`
Marginalia (samples only).

## BUILT, by sha

- `dab2de96e7` the census.
- `69aaa81c90` F1 War DM truth opened; the kit's open form `Unfolded` (Devices.jsx) and its sheet (organicDevices.css).
- `3b0eaceea9` F5 first form (open at every width), taken out at `d40b03e105` on the STOP.
- `835a8e572e` THE CHAIR'S NAMED CHANGE under `tests/security`: `cardFocusReadsThePage.test.jsx` line 59 old
  `... "Search results"] [aria-expanded]` new `... "Search results"] .lk-entry`; lines 119 and 149 old `> details[open]`
  new `> .lk-fold--open`. Lines 120 and 150 (a power row) move with F10. PLANT, run and taken out (not committed): in
  `DossierSearchResults.jsx` a line printing the store's `focusedEntity.id` inside the results region; the three
  reader-face cases ("what prints and scrolls in every state of the store") went red, 3 of 7; taken out, 7 of 7 green.
- `7057e2ee85` F2 to F4 Relationships opened (the held patch applied).
- `355b236144` F5 People by the chair's ruling: open on a desk and a tablet; on a phone (`useIsMobile`, the site's rule)
  the one-line entry that opens on a press. One place decides: `const folds = useIsMobile();` in `Person`.

## HELD (a STOP named to the chair)

- (none now) F2 to F4 and F5 were held under `tests/security/cardFocusReadsThePage.test.jsx`; both STOPs ruled YES by
  the chair (see BUILT and TESTS RE-AIMED). The patches in `held/` are history.

## RED ON THE BASE, before any change (run in a worktree at the base)

- `tests/components/npcLifecycleControls.test.jsx` 1; `tests/components/silentFamilyRenders.test.jsx` 1;
  `tests/components/phoneChromeFloor.census.test.js` 2; `tests/ui/peopleRollProves.test.jsx` 1 (g, the counter).

## PHONE LENGTH (People tab, 390 wide, whole page, maker's face; folded = the base, Join 27; open = F5)

- City, seed `look-city`, 63 people: folded 7173 px (8.5 screens of 844); open 22642 px (26.8 screens). 3.2 times.
- Town, seed `look-town`, 16 people: folded 2142 px (2.5 screens); open 6224 px (7.4 screens). 2.9 times.
- What takes the room in an open entry: the trait lines (flaw, temperament, a tie by kind), each tie held to them on a
  line of its own ("X holds a tie to them: ..."), wants, how they deal, and the secret; the lead and arrival line are
  what the folded page showed.
- Pictures: `pictures/people-390-{city-look-city,town-look-town}-{folded,open}.png`, taken from a scratch mount of the
  tab (never committed) on a seeded town.

## QUESTIONS

- Q2 F5 and F10 under `tests/security/cardFocusReadsThePage.test.jsx`: see HELD.
- Q1 TownAddingPage's per-choice folds: proposed smallest answer, left (a page of choices, not the settlement's page).

## NOT FOUND

## NOT BUILT

## FOR STRIKING

## RED NOW, owed re-aims (F5, by the desk's open form, a commit a kind)

- `tests/components/npcLifecycleControls.test.jsx` 4 (1 on base); `tests/components/npcRowLockToggle.test.jsx` 1;
  `tests/ui/peopleRollProves.test.jsx` 3 (1 on base); `tests/ui/dossierWordsHold.test.jsx` 1.

## TESTS RE-AIMED

- `1cf1652b54` `tests/ui/warLookMount.test.jsx:118`: old `details.lk-fold [data-testid="war-unit-truth"]`, new
  `.lk-fold.lk-fold--open:not(details) [data-testid="war-unit-truth"]`; cause F1.

## RESUME PLAN

0. Unit P (the owner's 22:31 UTC words "Please remove the pins."): P1 page, P2 store, P3 tests, by the chair's order;
   then the four F5 re-aims and a phone case for F5; then F6 to F12.
1. `git fetch origin lane/no-folds-2026-12-21 && git checkout -B lane/no-folds-2026-12-21 FETCH_HEAD`; `npm ci`.
2. Open F6 to F12 in order, a commit a tab, via the kit's open form in `src/components/organic/Devices.jsx`.
3. Re-aim each pinning test in a commit of its own; list under TESTS RE-AIMED.
4. Pictures old beside new, phone 390 then desk 1280, into `pictures/`; then one line to the chair with the tip.
