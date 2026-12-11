# LOOK CHECK 1: the reader's account of the dossier's look (2026-12-11)

A READER seat of the eighteenth chair. Read: `lane/dossier-look-f2-2026-12-05` at a4d91908b3 (measured on the remote at
13:03 UTC: as the start file says) and its foundation `lane/dossier-look-2026-12-05` at 38a5a6a413 (an ancestor of it,
checked). This branch, `lane/dossier-look-check-2026-12-11`, is cut from a4d91908b3 and adds only this folder. No source
or test was changed; nothing was re-recorded. CONFIRMED = run or read here, with the command or the file named.
UNVERIFIED = inferred. The lane's base is e32398b093 (the pdf-cure lane's tip, 2026-12-05); the lane holds 62 commits
over it (44 over the foundation). Neither lane is in master (813e14228b) or in the fourth join (cdd43784ba).

THE PICTURES, PART TWO: NOT TAKEN BY THIS SEAT. Its context line does not carry them after this file; a successor takes
them by the method in Q8, item 12.

## Q1. TAB BY TAB

The 22 tabs are the roadmap's (section 2.6; `inspection/SCORERS-REPORTS.md` on the record): they are the tabs a town
shows without a crisis, a narration or a save. Files are under `src/components/new/tabs/` (T/), `src/components/new/` (N/)
and `src/components/settlement/` (S/), routed by `src/components/OutputContainer.jsx :: renderTab` through
`src/components/dossier/dossierLazyTabs.js` (one `lazy(() => import(...))` line per tab).

HOW THE COLUMNS WERE READ. Devices: the roadmap's section 3 numbers (1 sheet head, 2 group label, 3 entry, 4 field list,
5 account, 6 schedule, 7 roll, 8 marks with their key, 9 clerk's word, 10 margin as index, 11 two sizes and five at most,
12 rules, 13 index tabs, 14 rating word and measure) as its section 4 assigns them. Counter: the lane's own record
`tests/design/dossierDeviceCeilings.base.json`, fixture city, owner's page: boxes / stripes / pills / bars / sizes of
writing (the thorp's record stands beside it in the same file). Shape: read from each tab's tree (a helper's read-only survey,
spot-checked here): NO tab of the 22 draws a `<table>` or an `<svg>` (grep over the tab trees: none); every "diagram"
is CSS bars, a meter or a dotted line. Shown: from the chair's record (the lane's files date no showing but the owner's
own words); "not found" means not in the record lines read. EVERY TAB holds the lane's three guards and nothing else
unless a cell says so: the words hold (`tests/ui/dossierWordsHold.test.jsx`, four page states), the twins
(`tests/ui/dossierHouseTwins.test.jsx`, 19 tabs on players' pages) and the counter (every routed tab, two states).

| Tab | Files that draw it today | Devices | Lane holds (commit) | Shown to the owner | Ruled, not built | Shape | Counter |
|---|---|---|---|---|---|---|---|
| Overview | T/OverviewTab.jsx, T/SteadingsSection.jsx (the first-visit cards' mount is in OutputContainer) | 1, 3, 4, 9, 11, 12, 14 | SAMPLE: S1 and F1 (frame and Overview, 4 pages, 1fe2a4d021), F3 with the section list (2 pages, 26f659c9d0); `samples/look/LookOverview.jsx` | F3 city at 1440, 2026-12-09 (T-68 point 10) | L5 the terrain word's place (owner; `DEVICE_CHOICES.terrainPlace` is read by no device); "The place" at about 165 characters a line (2.6 defect, live); the players' page (W-90.1) | MIX: prose, tiles, CSS score bars, a food bar, lists | 21/11/9/4/9 |
| Foundations | T/SubstrateTab.jsx | 4, 9, 11, 12, 14 | NOTHING | none | status words about 7 px in filled blocks (2.6 defect) | LIST: label and band-pill rows, no head row | 1/0/17/0/5 |
| Plot Hooks | T/PlotHooksTab.jsx | 3, 10, 11, 12 | NOTHING | none | edge colours with no key (2.6 defect) | LIST | 71/71/0/0/3 |
| Institutions | T/InstitutionsTab.jsx (InstitutionCard, BacksEditor) | 2, 3, 9, 10, 11, 12 | SAMPLE: S2 in accents A, B, C (6 pages, 16817829f1), F3 with the list by category runs and a run's category printed once (2 pages, e0cb731a21); `LookInstitutions.jsx` | "the section list (Economics, People, Institutions) ... labels without a colon", the sixteenth chair's pick-up, 2026-12-06 (no hour) | at the live tab a house keeps its own address and its run gets its own (unit 7's note; see Q3); the players' page (W-90.1) | LIST | 73/74/9/0/6 |
| Services | T/ServicesTab.jsx, N/serviceComponents.jsx, DeskLines of T/EconomicsGlance.jsx | 2, 3, 9, 10, 11, 12 (the criminal band kept) | NOTHING | none | none | LIST: category folds of rows | 133/132/19/0/5 |
| Economics | T/EconomicsTab.jsx, T/EconomicsGlance.jsx, T/MarketPricesSection.jsx | 4, 5, 6, 7, 8, 9, 11, 12 | TWIN (unrouted): `src/components/organic/proving/EconomicsLedger.jsx` and `economicsView.js` with `src/styles/organicEconomicsLedger.css`, built 2026-12-05/06 (F2.1 ba558e1c64 to F2 SHOWN c6371b4457; last edits 70fa49e452, 9e03707f60). SAMPLE: 13 pages, the only tab with players' pages (S3 4, F1 2, F2 4, F3 3; F3 at 26f659c9d0). NO LIVE SWITCH | S3 and F2 pictures sent 2026-12-06 06:08 UTC (his "remove the S cards", 06:22); the "100" he saw on S3 (NO HUNDRED); F3 city at 1440 and 390, 2026-12-09 | THE SWITCH (the owner's word); the figures lane first; C named (the criminal chains' status after a middle dot; the italic closing paragraphs); the neighbours' rows (a candidate); B4 and B7 re-freezes; prose flush outside the padding (2.6 defect, live) | MIX: tiles and prose, CSS share bars and a stacked food bar, chip lists, flow cards | 68/42/215/2/9 |
| Resources | T/ResourcesTab.jsx, DeskLines | 3, 4, 7, 9, 11, 12 | NOTHING | none | none | LIST: chain cards, chips, prose | 9/3/26/0/7 |
| Power | T/PowerTab.jsx, T/power/PowerStrata.jsx, T/WhoRunsThisTownPanel.jsx (owner), S/DeityAssignmentPanel.jsx (owner) | 2, 3, 4, 9, 11, 12, 14 (three strata kept) | NOTHING | none | the figures lane before any live Power tab (the fifteenth chair's standing line) | MIX: lists, a CSS share bar and ladder bars | 34/21/25/0/8 |
| Defense | T/DefenseTab.jsx | 3, 4, 9, 11, 12, 14 | NOTHING | none | none | MIX: CSS threat bars, lists, prose | 34/26/8/6/10 |
| Magic | T/MagicTab.jsx | 3, 4, 11, 12 | NOTHING | none | none | MIX: key and value rows, prose | 3/1/2/0/4 |
| Outlook | T/ViabilityTab.jsx | 3, 4, 9, 11, 12 | NOTHING | none | none | MIX: verdict, prose, issue lists | 1/1/0/0/3 |
| People | T/NPCsTab.jsx, N/npcComponents.jsx (NPCInlineCard), N/NpcLifecycleControls.jsx, T/UnaffiliatesSection.jsx | 2, 3, 9, 11, 12 | SAMPLE: S5 (2 pages, 70fa49e452), F3 with the list by group labels (2 pages); one voice, one name, one form for a label, a card says a thing once; `LookPeople.jsx` | Celer's card (his words, relayed by the chair between 08:05 and 08:17 UTC on 2026-12-06); F3 city at 1440, 2026-12-09 | one name on the LIVE card, the session view and the PDF (they print the byline today; STATE's table); rows a quarter of the width (2.6 defect); the players' page (W-90.1) | LIST | 126/63/85/0/4 |
| Relationships | T/RelationshipsTab.jsx, N/npcComponents.jsx (NPCRelCard2, ConflictCard), N/neighbourComponents.jsx | 2, 3, 6, 11, 12 | NOTHING | none | controls in a system face (2.6, to confirm) | LIST: cards | 255/127/71/0/7 |
| Daily Life | T/DailyLifeTab.jsx, DeskLines | 11, 12 | NOTHING | none | Georgia asked in two places (2.6 defect) | PROSE, with fact tiles | 6/5/0/0/5 |
| Traditions | T/TraditionsTab.jsx | 3, 11, 12 | NOTHING | none | none | LIST | 4/0/0/0/3 |
| History | T/HistoryTab.jsx (TensionRow, HistoryEventCard) | 3, 4, 9, 10, 11, 12 (and the kit's Timeline) | SAMPLE: S4 and F1 (4 pages, 38c9046c6c); `LookHistory.jsx`; the kit's `Timeline` device (Devices.jsx) | not found | the chair's two Timeline notes of 2026-12-05 21:07 (end labels to the text edge; close ages never overprint): NOT BUILT (no code or test found); the kind words and their colour key (owner) | MIX: a CSS timeline (dots on an axis), lists, a founding grid | 20/12/11/0/10 |
| Rumors and News | T/RumorsTab.jsx | none (launch state untouched, roadmap 4) | NOTHING | none | none | LIST: two columns | 1/0/1/0/2 |
| War | T/WarTab.jsx, T/WarFaithDesk.jsx | none (launch state) | NOTHING | none | none | LIST and PROSE | 1/0/1/0/2 |
| Faith | T/FaithTab.jsx, S/FaithSection.jsx, T/WarFaithDesk.jsx, PantheonPanel (lazy) | none (launch state) | NOTHING | none | none | MIX: CSS meters, lists, prose | 2/1/1/0/3 |
| DM Notes | T/NotesTab.jsx (section "dm") | 11, 12 (feint rules) | SAMPLE: S6, one page for DM Notes, AI Notes and the Chronicle (2 pages, 389d8abdee); `LookNotes.jsx` | not found | none | FORM: a text area | 2/0/0/0/2 |
| AI Notes | T/NotesTab.jsx (section "ai") | 11, 12 (slate) | SAMPLE: S6 (as above) | not found | none | FORM: a text area | 2/0/0/0/2 |
| Chronicle | T/ChronicleTab.jsx | 3, 10, 11, 12 | SAMPLE: S6 (as above) | not found | none | LIST: annals | 0/0/0/0/1 |

THE COUNTS. NOTHING: 14 tabs (Foundations, Plot Hooks, Services, Resources, Power, Defense, Magic, Outlook,
Relationships, Daily Life, Traditions, Rumors and News, War, Faith). A SAMPLE PAGE: 8 tabs (Overview, Institutions,
Economics, People, History, DM Notes, AI Notes, Chronicle), on 37 pages, 33 of them the owner's page only. A TWIN: 1
(Economics). A LIVE SWITCH: 0. The frame (header bar, search slip, index tabs) is drawn on S1, F1 and F3 only.

Outside the 22, not in the roadmap's section 4 and with nothing on the lane: Crisis (T/CrisisTab.jsx; owner-ruled black
and bold red; never on a players' page), DM Compass (T/DMCompassTab.jsx; never on the players' page), Versions
(S/VersionsTab.jsx; the one real `<table>`, in its diff view; never on a shared page). The counter covers Crisis.

## Q2. THE SWITCH

THE WAY THE LANE PREPARED (the fifteenth chair's ruling on F2, 2026-12-05 20:57 UTC, `HANDOFF.md`): a tab is rebuilt
BESIDE its live twin, unrouted, in the proving directory `src/components/organic/proving/`; the live file is not edited
and is the oracle; "the switch is one later line in the lazy-tab table, on the owner's word", that is
`src/components/dossier/dossierLazyTabs.js :: EconomicsTab` pointed at the ledger. Only Economics was built this way.

WHAT GUARDS IT (each green at the tip, Q4):
- `tests/lint/dossierMountRegistry.walker.test.js`, describe "THE PROVING TWIN ... stands under the twin's law,
  unrouted, and empties at the switch" (`provingTwinFaults`): (i) only the samples registry may import from the
  directory ("a routed import is the switch, which is the owner's"); (ii) each proving file declares `PROVING_TWIN`
  (`EconomicsLedger.jsx`: `EconomicsTab.jsx`, `EconomicsGlance.jsx`) and spells exactly their mount ids, each once;
  (iii) a proving file whose twin is gone convicts.
- `tests/ui/economicsLedgerProves.test.jsx`: (a) the words on both fixture towns and the 60-birth corpus, both states,
  first paint and every fold, equal to the live tab's less a named PENDING list; (b) the twins on the players' page;
  (c) the arithmetic (every count is the rows', every share the record's: the twin computes none); (d) the counter at or
  below the live tab's record, and THE TELLS at zero.
- The census rows the chair authorised for the twin (chainPrintSites, economyReadModelCoverage, houseDescReader,
  proseNumerics) and its six mirror rows (presumedThings 4, factLayers 2), each held by a pin to the live tab's row.

WHAT A SWITCH MOVES (read from the lane's files and the code; none of it built):
- CODE. The routed import reds law (i) and the live files' removal reds law (iii), so the switch's own commit moves the
  ledger out of `proving/` (the walker's "empties at the switch") and changes the law. `EconomicsGlance.jsx` CANNOT
  simply go: its `DeskLines` is imported by `ServicesTab.jsx`, `ResourcesTab.jsx` and `DailyLifeTab.jsx` (grep of the
  import lines; the twin names it only as its declared twin).
- TESTS. Guard (a) loses its oracle: once the live tab is the ledger there is nothing to compare against, so the words
  move into the words hold's record. The PENDING items become live word changes (the owner's veto list, about twenty
  lines on Economics, STATE).
- CENSUS ROWS. The live tab's rows leave in the switch's commit: presumedThings and factLayers (their pins red by design
  until the mirror rows are re-reasoned), chainPrintSites, economyReadModelCoverage, houseDescReader, proseNumerics.
- STORED RECORDS, ALL THE OWNER'S SIGNING: `tests/ui/dossierWordsHold.base.json` (the Economics cells, every state;
  its re-take only after the figures lane is merged, `HANDOFF-LOOK.md`), `tests/design/dossierDeviceCeilings.base.json`
  (the Economics ceilings fall, city 68 / 42 / 215 / 2 to 0; "a fall fails until banked", banked at routing),
  the tuning inventory's dependents (B7, "at the switch"), observedShapeReaders (B4) and the estate file count
  (B6, 4,047 against the pinned 3,996) at the look's join.
- STORED PICTURES: none found for Economics or the dossier (93 tracked PNG files, none named for either).
- SIZES: the dossier's lazy chunk gains the devices' sheet, the ledger's sheet and the ledger: NOT MEASURED. First
  paint: 0 B for the unrouted twin (STATE, F2 gates); not measured for a routed one.
- THE GALLERY'S FIVE CONDITIONS (W-90, the sixteenth chair, on the record): a switched tab is switched on every face
  (the Gallery, the players' link, a campaign's page); its players' page drawn and shown; the bar's read-only form;
  the list's desk form by the dossier's own width; "Jump to" docks under whatever header the page has; the players'
  face read by a security reader before it is live.

WHAT THE FIRST LIVE SWITCH WOULD COST, read from the proving tab: F2 took 24 commits over about nine hours (21:02 UTC
2026-12-05 to 05:58 UTC 2026-12-06) in three builder seats, 1,983 lines added under src, tests and scripts (the ledger
371 lines, its view 242, its sheet 57, its guard 603, the mount walker +216, the ledger towns' test 181, two frozen
records of 195 KB and 31 KB), and it is still unrouted. Since then it is BEHIND THE LIVE TAB: on the merged tree its
guard is red (Q5). So the first switch, a reading: (1) merge the join and re-mirror the twin to the live tab as the
join left it (the figures lane's players' words; whatever else Q5's reds name); (2) the security reader on the players'
face; (3) the owner's veto on the Economics word lines and his section 6 choices; (4) the switch commit with the code
move, the census rows, the re-records listed above for his signing. Items (1) and (4) are about one builder seat each,
UNVERIFIED; (2) and (3) are not builders' work.

## Q3. THE RULINGS THE LANE'S FILES RECORD

From STATE.md, HANDOFF.md, HANDOFF-LOOK.md, HANDOFF-LOOK-SAMPLES.md, FOUNDATION-NOTES.md, LOOK-AUDIT.md and
OWNER-RULINGS-ON-THE-LOOK.md, read whole. "Built" = on sample pages or the twin; NO ruling is carried out on a live tab.

| # | Whose, when | The ruling | Carried out? (commit) |
|---|---|---|---|
| 1 | Owner, 2026-12-05 | "Do it all before this release" (the roadmap, decided 18:25 UTC) | NOT: no live tab moved |
| 2 | Owner, earlier dates | The rulings table: 12 removed, 31 kept, 4 superseded (`OWNER-RULINGS-ON-THE-LOOK.md`) | recorded 6b37dd3a71; held on the samples (frame law, flush rule, no icons, the "?" pills, one status word, block order, every name a link) |
| 3 | Owner, 2026-12-05 21:11 UTC | Stop the work in hand | 384c0a8fa5 (WIP), c0dc748a5d |
| 4 | Owner, 2026-12-05/06 | NO HUNDRED: no total of the shares | yes on the twin, `DEVICE_CHOICES.total` 'none' (a94b4e23b, 22fbd12ef); the S3 and F1 pages keep "Total 100" as shown |
| 5 | Owner, 2026-12-06 06:22 UTC | "remove the S cards at the top of the dossiers" (NO NOTE) | c7382471a4 |
| 6 | Owner, 2026-12-06 | the section list | F3 012f39dc14 and its units |
| 7 | Owner, 2026-12-06 | Celer's card: "remove that redundancy" (ONE NAME) | c2a739296e, samples only; the live card, the session view and the PDF still print it |
| 8 | Owner's deferral, 2026-12-06 | the first-visit teaching cards removed from the product | the look: 389d8abdee; the product: by the join (the file deleted), not by this lane |
| 9 | Owner, pending | L5 the terrain word's place; L7 Food security's labels; the timeline's kind words; the accents A, B or C; the rating's measure; the head's order; sentence case; "Total"; the transit key's words | NOT ANSWERED in the lane's files; the chair's choices stand in `DEVICE_CHOICES` (accent 'b', measure 'rule', headCase 'sentence', headOrder 'today', terrainPlace 'particulars', total 'none', transitKey 'dagger') |
| 10 | Fifteenth chair, 2026-12-05 18:25 to 18:30 UTC | ROADMAP DECIDED; samples first, F1 to F4 held, no live tab before the owner has seen and answered; the sample set S1 to S6 | 8d82ba877b to 80226a91c8 |
| 11 | Fifteenth chair | the device counter, ceilings that only fall | 4e946b1b5c, 38a5a6a413 |
| 12 | Fifteenth chair | the chair's look L1 to L4 and L6 | ddd11954d7 (F1 pages); L5 and L7 pending |
| 13 | Fifteenth chair, 2026-12-05 20:57 UTC | F2: the proving directory, the mount law way 2 (way 3 refused), six census walkers, the view mirrored, guards (a) to (d), no share computed, the transit key a choice | ba558e1c64 to 926edea8ea |
| 14 | Fifteenth chair, 2026-12-05 21:07 UTC | two Timeline notes: end labels to the text edge; close ages never overprint | NOT BUILT (no code or test found) |
| 15 | Fifteenth chair, standing | the figures lane merged before any live Economics or Power tab; each join merged into the lane by a merge commit | NOT DONE: the lane holds no join (Q5) |
| 16 | Roadmap 2.6 | eight defects cured by the tab that owns them | NONE cured on a live tab; held on samples where a tab has one |
| 17 | Sixteenth chair, 2026-12-06 02:36 UTC | MIRROR ROWS 1 to 4 | c401e374a4, 71d859f9cc, 257869154a |
| 18 | Sixteenth chair, 04:47 UTC | (A) the neighbours' key stays whole (its own item 2 of MIRROR ROWS withdrawn) | nothing to build; the candidate is on the owner's list |
| 19 | Sixteenth chair, 05:27 UTC | F2 SHOWN: A1 to A3, B1 to B7, C, D | 81a27194ad, b0e0bfd02a, 4ebb3886a9, a443d92568; B4 and B7 proposals, B5 and B6 named |
| 20 | Sixteenth chair, 06:41 UTC | the voice is one device | 5a2652f39c |
| 21 | Sixteenth chair, 07:40 UTC | F3: form A; an entry without its figure; the bar not pinned; "Jump to" in flow and docked; the rule of four; "Jump to" stands | 1fe2a4d021 |
| 22 | Sixteenth chair, 08:50 UTC | ONE NAME accepted; units 4, 5, 6 (the list on People, one form for a label, a card says a thing once) | 143b8f1bc6, 38c9046c6c, 70fa49e452 |
| 23 | Sixteenth chair, 10:14 UTC | "Inbound" and "Outbound"; LOOK STOP 7 ruled (a) | 9e03707f60, 16817829f1 |
| 24 | Sixteenth chair, 10:51 UTC | LOOK STOP 4: R 96, the line comes down to the heads, a pick held; unit 2, a run prints its category once (for the owner's veto) | 26f659c9d0, e0cb731a21 |
| 25 | Sixteenth chair (W-90, the record) | the gallery's dossier: five conditions before any tab is switched | binds the switch; nothing to build yet |

CONTRADICTIONS.
- Rows 2 and 22: the owner ruled the institution card's contact row "Connection:" (2026-11-09; his quoted words are
  about the word); unit 5 drops the colon on every look page. Put first on his veto list by the lane; it must not go
  live before he answers.
- Row 9 (accents pending) and row 13's guard (d): the twin carries NO stripe (live 42 on the city) under the chair's
  accent 'b', while the roadmap's section 4 says that until the owner answers "no live tab loses one". On samples it is
  harmless; switching the twin before he answers the accents breaks the roadmap's own line.
- Row 21 ("Jump to" stands) and the roadmap's section 5 ("any new sentence" refused): not a contradiction in letter
  (a label, not a sentence), but it is the one new word on the look, and it is on the veto list.
- Row 4 and the chair's order of 18:30 UTC (S3 "total under a double rule"): the owner's later order wins; the S3 and
  F1 pages still show the total, so a reader of the samples sees both.

WHERE A RULING IS WRONG, said plainly.
- Row 23, ruling (a) as built on the sample pages: a run's first house gives up its own address
  (`dossier-institution-<slug>`) to the run's (`institutions-run-<slug>`). Carried to the live tab that breaks the
  owner's X-20 ("every name a link") at its far end: a link to that house from another tab would land on a run's head.
  The lane named it ("at the live tab a house keeps its own address and the run gets its own"); the samples must not be
  the pattern.
- Row 24, unit 2 on a phone: a run's first card prints its category just under the docked row that names the same
  word ("Jump to Crafts", then CRAFTS): the look's own "a card says a thing once" read at the page. The builder saw it
  and left it as the chair's. It wants a ruling before the sweep copies it.
- The sixteenth chair's pick-up says the look's pieces were "all accepted and shown to the owner", awaiting "his word
  on what he was shown". The lane's files record his words on the S cards, the hundred and Celer only, and the
  seventeenth chair (T-67 point 4) does not take his approval of 2026-12-09 as reaching the look. So no piece built
  after Celer (one form for a label, a card says a thing once, the lists on People and Institutions, the mark at the
  page's foot, a run's category once) has his word, and no record found here dates when each was shown.

## Q4. THE LANE'S HEALTH TODAY

THE LANE'S OWN TEST FILES are the 17 it added (10) or changed (7) over its base, by `git diff --stat e32398b093
a4d91908b3 -- tests`. CONFIRMED at the tip a4d91908b3, 13:07:59 to 13:13:44 UTC, by name, one run:
`GATE_MUTEX_TIER=shared sh scripts/gate-tail.sh sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2
<the 17 files>`: 17 files, 16 GREEN, 1 RED; 200 tests, 198 green, 2 red; 344 s.

| File (new or changed) | Tests at the tip |
|---|---|
| tests/design/dossierDeviceCeilings.test.jsx (new) | 2 green |
| tests/design/organicLedgerTowns.test.jsx (new) | 4 green |
| tests/design/organicOneForm.test.jsx (new) | 5 green |
| tests/design/organicSampleTowns.test.jsx (new) | 2 green |
| tests/design/organicSamples.test.js (changed) | 6 green |
| tests/design/organicSectionList.test.jsx (new) | 15 green |
| tests/design/organicVoice.test.jsx (new) | 5 green |
| tests/lint/chainPrintSites.walker.test.js (changed) | 6 green |
| tests/lint/dossierMountRegistry.walker.test.js (changed) | 35 green |
| tests/lint/economyReadModelCoverage.walker.test.js (changed) | 15 green |
| tests/lint/factLayers.walker.test.js (changed) | 14 green, 2 RED |
| tests/lint/houseDescReader.walker.test.js (changed) | 4 green |
| tests/lint/presumedThings.walker.test.js (changed) | 44 green |
| tests/ui/dossierHouseTwins.test.jsx (new) | 2 green |
| tests/ui/dossierWordsHold.test.jsx (new) | 2 green |
| tests/ui/economicsLedgerProves.test.jsx (new) | 13 green |
| tests/ui/organicDevices.test.jsx (new) | 24 green |

THE TWO REDS, BY NAME: "the layer table covers every leaf and every pool > every leaf declares exactly the strata it
touches, and every stored field it reads is placed" (the leaf `importsAsPrinted` reads `history`, `npcs` and
`powerStructure` undeclared) and "nothing reads at or above its own layer (shrink-only) > READERS: every file reads
exactly its banked LINES ..." (two files read outside the register: `src/domain/display/townOffers.js`,
`src/pdf/lib/headlines.js`). THEY STOOD AT THE LANE'S BASE: the same file run the same way in a worktree of e32398b093
(13:14 UTC): the same two tests red, naming the same leaf and the same two files, 13 green (the tip's one more green is
the lane's own pin for its two mirror rows). Neither names a file of the lane's.

NOT RUN HERE (the joiner runs whole directories): `tests/lint` whole, where the lane's STATE records the foundation's 18
red files by name at every pass, and `tests/design` whole (24 files, 278 green at e0cb731a21, its STATE).

## Q5. DOES IT STILL MERGE

CONFIRMED in a scratch worktree outside the repository (never pushed, nothing committed): `git merge --no-commit
origin/lane/fourth-join-2026-12-06` (cdd43784ba, as expected) into a4d91908b3. Merge base e32398b093: the look holds 62
commits over it, the join 826. TWO FILES CONFLICT, THREE HUNKS; every other file merges by itself
(`tools/merge-read.sh` beside this file reproduces the read with `git merge-tree`, writing nothing):

| File | Hunk | Read |
|---|---|---|
| `scripts/mutation-sweep.sh` | MUTATED_FILES (lines 163 to 195): the look adds 6 paths, the join 24 | A REGISTER: both kept, the list in either order |
| `scripts/mutation-sweep.sh` | the plants at the script's end (lines 1885 to 2326): the look adds 12, the join 30 | A REGISTER, both kept, BUT ONE REAL CLASH OF NUMBERS: the look's plants are numbered 143 to 154 and the join's first twelve carry the same numbers (the join runs 143 to 170, 169 three times). The number is a comment label; the manifest ties a plant to its test by its title, and the manifest merged by itself, so the script runs every plant either way. The look's STATE and manifest texts cite its plants by number ("plant 153"): after the join each such number names two plants. THE JOINER'S CALL: renumber the look's twelve as 171 to 182 in the merge, or leave the labels |
| `tests/lint/presumedThings.widened.register.json` | `reasons` (line 28): the look adds "after-base: look-twin", the join "after-base: words-2026-12", "after-base: site-library-2026-12", "after-base: site-verb-2026-12" | A REGISTER: all four kept, one comma added; the file parses (22 reasons) |

Merged by themselves and read: `tests/lint/factLayers.register.json` and `factLayers.walker.test.js` (both sides edited),
`scripts/mutation-coverage-manifest.json`. WHAT THE JOIN CHANGED UNDER THE LOOK'S GUARDS (merge base to the join, the
dossier's files): `EconomicsTab.jsx` (on a players' page the income head and a flow's income tail print
`PRINTED_FIGURE_WORDS`: the figures lane), `InstitutionsTab.jsx` (a reader's page prints a house's own line or none:
`houseDescriptionLine.js`), `npcComponents.jsx`, `power/PowerStrata.jsx`, `PowerTab.jsx`, `ServicesTab.jsx`,
`TraditionsTab.jsx`, `OutputContainer.jsx`, the first-visit cards' file DELETED (`dossier/FirstDossierCallouts.jsx`),
`src/design/tokens.js`; and it ADDS `src/lib/underDevelopment.js`, the closed doors, which the look's tree does not have.

THE LANE'S OWN TESTS ON THE MERGED TREE (the same 17 files as Q4, by name, the conflicts resolved as the table says,
nothing committed), 13:14:36 to 13:20:10 UTC: 17 files, 12 GREEN, 5 RED; 202 tests, 191 green, 11 red. EVERY RED IS
THE LIVE PRODUCT MOVING UNDER THE LOOK'S GUARDS; NONE COMES FROM A CONFLICT:

| File | Red | Why, from its own message | Whose cure |
|---|---|---|---|
| tests/ui/economicsLedgerProves.test.jsx | 7: every arm of (a), the two towns and six corpus sizes | the live players' Economics page now prints the figures lane's words and the twin does not (the city's players' page: 66 character counts differ, e.g. "e" live 349, ledger 345) | the look's: re-mirror the twin (Q2, step 1) |
| tests/ui/dossierWordsHold.test.jsx | 1 | 192 cells differ: the players' Economics and Power pages +5 words each (the figures lane), the thorp's Faith owner page 69 -> 45 words (a closed door), and others | the owner's signing: the record re-taken after the merge (as HANDOFF-LOOK says), but its diff is far wider than "that lane's three strings" |
| tests/design/dossierDeviceCeilings.test.jsx | 1 | 4 ROSE: the players' Economics (city boxes 63 -> 64, pills 206 -> 207; thorp boxes 9 -> 10) and Power (boxes 30 -> 31; 16 -> 17): THE JOIN ADDED A BOX on those pages; 6 FELL (Faith, Power, Relationships), to be banked | a rise is "a defect" by the counter's own law: the chair rules whether the join's new box stands (a raised ceiling, the owner's signing) or goes |
| tests/design/organicSamples.test.js | 1 | the drift guard: `look-f2-economics-players-city.html` is stale against a fresh render | a re-mint after the re-mirror |
| tests/lint/factLayers.walker.test.js | 1 (READERS) | names `src/components/ConfigurationPanel.jsx`; RED THE SAME WAY ON THE JOIN'S OWN TIP (run there in a worktree, 13:21 UTC); the tip's other red (Q4) is cured by the join | the join's |

AGAINST THE TWO OTHER LANES, FILES ONLY (no tests), by `git merge-tree`: `lane/shared-controls-2026-12-08` (73caa37fc9)
and `lane/site-ground-2026-12-08` (e324574a81) have the same merge base with the look (e32398b093) and conflict in the
SAME two files, the SAME three hunks at the same lines; each conflicted file's merge result is byte-identical to the
join's (compared). Their changes to the dossier's files are the join's own (the same 13 files, 109 lines in and 209
out). Neither holds the join's tip as an ancestor. So the read above stands for both.

## Q6. THE PLAYERS' PAGE AND THE SHARED PAGE

WHERE A PAGE WITHHOLDS. The players' page and every shared face mount the owner's own container read-only:
`PublicDossierView.jsx` renders `OutputContainer` with `readOnly` and `playerView` unless a Gallery maker chose to show
the DM's content; the players' link (`PartyLinkView.jsx`) and a campaign's page never do (W-90). There, by
`OutputContainer.jsx` (`baseTabs`, `hasCrisisTab`, `hasFaithTab`), DM Notes, AI Notes, Crisis and Versions never show,
DM Compass not on the players' view, Faith only with a deity on the record. Inside a tab the withholding is the tab's
own (e.g. `SubstrateTab.jsx :: foundationRowsWithheld`, the Power tab's veiled readers, `UnaffiliatesSection.jsx`'s
covert rows, `includeGroundTruth` on Relationships, Rumors and War).

WHAT THE LOOK MUST HOLD, AND WHAT HOLDS IT TODAY (each test named by title; the first four run green at the tip, Q4):
1. Nothing printed for a town that the same town less every house its page hides does not print (19 tabs, both
   players' states, nine towns): `tests/ui/dossierHouseTwins.test.jsx`, "no gate miss, no twin debt and no arithmetic
   miss rises above the record"; for the twin, `economicsLedgerProves.test.jsx` (b).
2. No printed character and no reader attribute changes on the owner's page, the players' page stamped and unstamped
   at rest, or the Gallery's unmarked page, every fold opened, unless the owner signs a re-taken record:
   `tests/ui/dossierWordsHold.test.jsx`, "each (town, tab, audience) prints the characters it printed at the record".
   A look change that adds anything to a players' page reds here.
3. The twin's players' page prints the live players' page's words less a named list of removals and re-punctuations,
   computes no share and prints no total (the roadmap's section 5): `economicsLedgerProves.test.jsx` (a) and (c),
   `DEVICE_CHOICES.total` 'none'.
4. A section the page withholds has no entry and no address in the section list, which is read from the page's own
   markup: `tests/design/organicSectionList.test.jsx` R2 (the players' city has no "Shadow economy" entry and no
   `economics-shadow` id), red by its plant 144.
5. A quote prints only on the owner's page: `CardVoice.jsx` returns nothing for another audience, held by
   `tests/components/voicesShareSilent.test.jsx`, "the shared page and the player view print no quote" (named, not run
   here). The look's `Voice` primitive keeps its DM note in an owner-only form; tested on owner pages only.
6. The closed features: `src/lib/underDevelopment.js` is NOT in the look's tree. On the join, inside the dossier, it
   withholds the Faith upsell (`FaithSection.jsx`), the deity panel's custom content (`DeityAssignmentPanel.jsx`), the
   ladder's realm mark (`DossierLadderModal.jsx`), the charter road card, the neighbour road and the action rail's realm
   verb; held by the join's own tests (e.g. `tests/components/charterRoadCard.test.jsx`,
   `deityAssignmentPanel.test.jsx`, named by grep, not run). The launch marks (`AvailableAtLaunchPill`) on Rumors, War
   and Faith stand by the roadmap's "launch state untouched". A sweep that redraws Faith, Power's deity panel or the
   frame's actions must keep every `doorClosed` ask; no test of the look's holds that today.

WHAT IS NOT GUARANTEED YET (owed before a tab switches; W-90's first condition): a players' look page exists for
Economics alone. For Overview, Institutions, People, History and the notes, the list by group labels and by category
runs, a run's category once, one name and a card saying a thing once are untested on any page that withholds. The
frame's search slip is drawn only; the live search's reader rules were not read here.

FINDINGS OF THE COMMON FILE'S POINT 7 KIND: none found by this reader.

## Q7. THE SIZE OF THE SWEEP (A READING, NOT A VERDICT)

WHAT EVERY FAMILY REUSES. The kit holds all fourteen devices, promoted at F1 and tested one by one
(`src/components/organic/Devices.jsx`: SheetHead, SectionHead, InfoPill, GroupLabel, Entry, ClerksWord, FieldList,
Account, Schedule, Roll, CommaLine, MarkKey, DeviceRule, IndexTabs, Rating, SituationRegister, Quotation, FeintField,
Timeline, Fold, SectionFold, Verb; `tests/ui/organicDevices.test.jsx`), the owner's open choices in one place
(`DEVICE_CHOICES`), the three guards over every tab (Q1), the proving-twin law and the sample bench with its two
fixture towns. NOT in the kit, only on the sample pages: the section list (`LookSectionList.jsx`, a page script the
sample harness inlines) and the voice (`LookPrimitives.jsx :: Voice`). The app may not import `samples/`, so each must
be built again as a live component before the first tab that uses it.

WHAT EVERY FAMILY BUILDS NEW, per tab, on Economics' pattern: a twin and its view module, guards (a) to (d), census
and mirror rows, its sample pages for BOTH audiences, the security reader's reading, the owner's look, then the switch
with its re-records. SCALE: Economics' live code is 1,233 lines (the tab, its glance, its prices); its twin and guards
took about 2,000 lines, 24 commits and about nine hours in three seats, and its switch is not built.

| Family (built together) | Tabs | Live lines | Holds today | New |
|---|---|---|---|---|
| A, the ledger | Economics, Resources | 1,233 + 320 | the twin, 13 pages | the merge and re-mirror (Q5), the first switch; Resources whole |
| B, the houses | Institutions, Services, Power, Defense, Magic, Outlook | about 3,470 | Institutions' 8 owner pages | six twins; every players' page; the criminal band; Power's strata, share bar and ladder; Defense's threat bars as ratings |
| C, the summary and the frame | Overview, Foundations, Plot Hooks; the frame | about 1,180 + the frame | Overview's 6 pages, the frame drawn | three twins; the index tabs live on every tab at once; the search slip |
| D, the people | People, Relationships | about 1,300 | People's 4 owner pages | two twins; the schedule (device 6) on Relationships, the tab with the most boxes on the city (255); the live card's one name (shared with the session view and the PDF) |
| E, the annals and the notebook | History, Chronicle, DM Notes, AI Notes | about 630 | History's 4, the notes' 2 | the Timeline notes; feint rules on a text area |
| F, prose and launch state | Daily Life, Traditions (Rumors, War, Faith untouched) | about 450 (+ 1,850 untouched) | nothing | the reading column; the Georgia defect |

SIZE, by that scale: B about three Economics, C about one and the frame, D about one, A's Resources, E and F about half
each: some six Economics in all, near fifty to sixty builder hours of twin work at F2's pace, plus seven or eight
switches, the owner's looks and a security reading per players' face. UNVERIFIED: F2's pace held for a tab whose live
code was read whole by one seat.

THE ORDER I WOULD SWEEP IN. (1) A, Economics: the only built tab; its switch is unpriced until done, and it prices
every later switch (the code move, the re-records, the gallery's five conditions). (2) C's frame with the first switch's
lead seat (the roadmap's section 7.5): the index tabs change every tab's top at once. (3) B, the hardest, as the
seventeenth chair advises, with Institutions first, since its samples and rulings exist. (4) D. (5) E and F. I differ
from the seventeenth chair's opinion only in putting Economics' switch before B: B's six twins should not be built
before one switch has proven what a switch costs.

WHAT THE OWNER MUST DECIDE BEFORE A FAMILY IS BUILT.
- ALL: the label size, 12.5 px at a desk and 12 px on a phone (T-68 point 10), under the site's floor of 14 for
  working text; the accents (A, B or C; the chair's 'b' removes every left stripe, 229 on the 22 tabs); the rating's
  measure; the head's order; sentence case; his veto on the lane's word tables (STATE: some forty old-to-new lines,
  "Connection" first). None is answered in the lane's files.
- B: a long tab's length. Institutions for a city is 11,840 px at 1440 (about 13 screens of 900) and 13,073 px at 390
  after a run's category is printed once (the chair's own measure, T-68 point 10; the lane's STATE agrees to the pixel).
- C: the row of sub-tabs on a phone (Systems and World hold eight each); the terrain word's place (L5).
- D: one name on the live card, which the session view and the PDF also print.
- A: Food security's labels (L7, built on the twin as the chair's); "Total"; the neighbours' rows.
- E: the timeline's kind words and their colour key.

## Q8. WHAT IS MISSING FROM THIS LIST

What a chair should know before it seats the sweep's first builder, beyond Q1 to Q7:
1. THE LANE HAS NEVER TAKEN A JOIN. It was cut from the pdf-cure tip of 2026-12-05 and the fifteenth chair's standing
   line (each join merged in, by a merge commit) was not kept. Its twin and samples were built against a live product
   that has since moved (Q5): the first builder's first commit is the merge.
2. THE PLANT NUMBERS CLASH with the join (143 to 154, Q5): a joiner's call to make once.
3. THE LOOK'S OWN PIECES ARE SAMPLE-SIDE. The section list, the voice, one name, one form for a label, a card says a
   thing once and a run's category once live in `samples/look/` and on the twin; none is a live component, and the
   section list is an inline page script. Their promotion is unbuilt and was never sized.
4. THREE TABS HAVE NO ROW IN THE PLAN: Crisis (the owner's black and bold red), DM Compass and Versions. The counter
   holds Crisis; the roadmap's section 4 names none of them.
5. THE SAME CARDS PRINT OUTSIDE THE DOSSIER: the session view (`SessionMode.jsx`), Table View and the PDF share the
   People card's voice and byline (STATE's table). The roadmap puts the PDF after the release (its section 6.6); the
   session view and Table View are named nowhere.
6. THE SIGNING LIST IS ALREADY LONG BEFORE ANY SWITCH: the estate file count (4,047 against the pinned 3,996), the
   observedShapeReaders re-freeze, the tuning inventory's dependents, the six mirror rows on his list, the words hold
   and the counter re-taken at each switch. Each is the owner's; none is signed.
7. THE LAYOUT LAWS RUN OUTSIDE THE SUITE. The mark at the page's foot is tested as a pure function in jsdom; the
   measures that proved it (the reach line, heights, docking, fonts) are Chromium tools under
   `dossier-look/tools/`, not tests. A live tab's layout laws need a Chromium arm or stay a builder's tool.
8. THE STANDING WORDS RULES bind every visible line the sweep changes
   (`site-look-research/words/WORDS-RULES.md` on the record, not read by this reader); the lane's word tables were
   written before or beside them.
9. THE OWNER'S WORD ON WHAT HE WAS SHOWN is still awaited (Q3), and T-67's order puts his pictures old beside new
   BEFORE any sweep is built. Those pictures are not taken (this file's head).
10. SIZES OF THE DOSSIER'S LAZY CHUNK were never measured for a routed twin; first paint was proven only unrouted.
11. TWO DEFECTS NOT THE LOOK'S travel with it: the Surveyor door's blank square (LOOK-AUDIT item 14, with the chrome)
    and the purple launch skin's violet residue (item 13).
12. THE PICTURES' METHOD, for the successor who takes them: the live tab from a pipeline-born town on a local build
    (`dossier-look/tools/look-live-town.cjs`, the dev server in e2e mode on port 5173), the sample from
    `docs/samples/organic-craft/` served with `public/fonts` at `/fonts` (without it the pages fall back to another
    face), both at 1440 and 390, each looked at before it is pushed alone with a README saying which tree each pane is
    of and that the new pane is a sample page, not a live tab.
