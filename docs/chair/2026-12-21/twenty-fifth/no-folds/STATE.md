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

- (none yet)

## RED ON THE BASE, before any change

- (to be taken by name per file touched)

## QUESTIONS

- Q1 TownAddingPage's per-choice folds: proposed smallest answer, left (a page of choices, not the settlement's page).

## NOT FOUND

## NOT BUILT

## FOR STRIKING

## TESTS RE-AIMED

## RESUME PLAN

1. `git fetch origin lane/no-folds-2026-12-21 && git checkout -B lane/no-folds-2026-12-21 FETCH_HEAD`; `npm ci`.
2. Open F1 to F12 in order, a commit a tab, via the kit's open form in `src/components/organic/Devices.jsx`.
3. Re-aim each pinning test in a commit of its own; list under TESTS RE-AIMED.
4. Pictures old beside new, phone 390 then desk 1280, into `pictures/`; then one line to the chair with the tip.
