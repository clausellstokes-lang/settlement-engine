# STATE: GOVERNMENT 6 (the words of the governments)

Lane `lane/government-6-2026-12-22`, cut from cb1d721e76. The chair: session_01FbPLbfh7dQQL1Kuspv9seL.
The order: seats/SEAT-GOVERNMENT-6.txt of the record; plan GOVERNMENT-PLAN.md, units TWO 4, TWO 9, TWO 10, ONE 13, of
ONE 9 the print, the Foundry module and the exports, ONE 15.

## BUILT
- A. TWO 4, the past before the government, and R-11, the siege's sentence (the first commit of the lane).
  - `src/generators/history/pastBeforeTheGovernment.js :: pastBeforeTheGovernment({ seed, tier, config, institutions,
    economicState, powerStructure, generationContext })` gives `{ houses, events, reasons }`. FOR GOVERNMENT 2: call it in
    `powerEconomyReconcilePass` just before the roll, with `ctx._seed` and the houses BEFORE the swap; return it as
    `ctx.past` (declare `past` in the step's `provides`, and in `reads` of `generateNarratives`, which hands it on).
  - `src/domain/seat/pastReasons.js :: pastReasonsOf(events)` gives `{ key, years, type }` rows for tyranny, siege_held,
    magic_disaster (the nearest of each); `eventOfReason(events, reason)` is null where the town does not print it.
  - Reroll history keeps the events that `powerStructure.seat.why.way` names.
  - `src/generators/history/siegeEnding.js`: only for a law above 2.
- B. TWO 9, the line that says why (the second commit). `src/data/governmentWhyLines.js` (the words),
  `src/domain/seat/whyThisGovernment.js`:
  - `whyLineOf(settlement, { audience })`, FOR GOVERNMENT 4: the owner's record, or for a reader the SERVED record (the
    face laid). '' where no line is owed.
  - `reasonsWorthNaming({ way, holding, oddsOfTheWay })`, FOR GOVERNMENT 2: which leanings to store in `why.way`.
  - `whyTheRecordBears(settlement, why)`, FOR GOVERNMENT 2: at the assembly, once the last share stands; strikes what the
    record denies.
  - The kinds read are those of factionArchetypes.js: noble, merchant, religious, military, arcane, craft, criminal,
    government, occupation. The crisis keys: under_siege, wartime, plague_onset, succession_void.
  - One key more by the chair's rule of the seat: `old_order_over`. What the page's figures deny is not said: with a
    stronger power on the page `strongest`, `none_stronger` and `old_order` say nothing, and the way's sentence stands alone.
- D. ONE 13, the blocs and movements: `src/data/blocNames.js` (212 rows, 71 new names, the power each leans on),
  `src/domain/seat/blocRows.js`. A place born under a law above 2 writes the new name and `of` (an archetype; the folk's
  is `government`), and `movement: true`, on each bloc's row: the crisis powers, the neighbour's, the second claimant of a
  niche, the Realm's risen houses, the list a maker adds from. Older places keep name and row, byte for byte.
  - FOR GOVERNMENT 4 AND 5: `blocLeansOn(row, { occupied })` gives the power a row leans on, stored or told by an old name;
    null for a power. Such a row takes no slider and stands under its power.
  - A reader of an old name's words reads the new name through `bornNameOf` (`basePowerNames.js`, one line changed there).
  - Seen with the law's number let in on a copy of my own: 150 places with every crisis forged under law 3, no throw, no old
    name left anywhere in the record, no membership that names no row.
- E. The print, the Foundry module, the exports. `src/domain/display/governmentHead.js :: governmentHeadOf(settlement,
  { audience })` gives `{ government, seat, ruler, how, why }`, null for a record without `powerStructure.seat`: such a
  record prints as it did. FOR GOVERNMENT 4: the same reading for the head of the page.
  `blocRows.js :: blocsUnderTheirPowers(rows, seatKind, { occupied })`: the list of powers with each bloc under its power.
  The export's entry carries `government` (the head, read off the record it serves); the standalone module prints it.
- C. TWO 10, the titles: `src/data/cultureOfficeTitles.js :: officeTitleOfSeat(seat, sex)`, and `officeTitleIn({ ..., seat })`
  asks it first. FOR GOVERNMENT 4 (ONE 7): hand the record's seat in; it gives a council's first member's title too. The
  owner's standing case (the widow under "Wizard Queen") is `tests/data/titleOfTheSeat.test.js`: the count of those who work
  magic and the head of the page; the cast's own half waits for ONE 7.
- F, first half. ONE 15, the Compendium: "Governments" on the Powers page (each power, its ways A to Z, their names by size,
  read from the grid by `scripts/generate-compendium-data.mjs`, none under Organized Crime), the note on the seat in the
  chair's words, and Part 22 of `LISTS.md`: rows 102, 104 (inside each category), 105, 106, 107, 108.
- F, second half. The founding seeds' one sentence on a quarantine council (`foundingSeeds.js`); the soak's two readers of the
  marked row read `seat.kind` first (`scripts/audit/soak-review/checks.mjs`, `features.mjs`). Read and right as they stand, since
  after the fold `governingName` is the power and one row is marked: `behavioral-observation`, `simulate-world`, the three
  religion soaks (towns written by hand in the old shape), `observed-shape-corpus`, the two e2e files (they list the
  record's own rows). `renderHarness.mjs` and `readerCorpus.mjs` are GOVERNMENT 1's (ONE 3).
- Taken in: GOVERNMENT 1 at 0fa49d2e9b, GOVERNMENT 5 at 68ee92b766.
- Bytes: 150 places of laws 1 and 2 and their rerolled histories hash the same as on cb1d721e76.

## RED WITHOUT MY CHANGE (seen on cb1d721e76, left)
- tests/domain/governmentNameClassifiers127.test.js, "a file that reads a power's name holds no more ..." (townRumors.js)
- tests/joins/labelJoins.test.js, "no file gains a label-join site" (veilHeldHouseLines.js)
- tests/lint/tradeListWriters.walker.test.js, "no file writes a trade list outside the census" (goodFit.js, houseWorking.js)
- tests/property/generatorGoldenMaster.test.js, two cases (609 keys where 525 are stored)
- tests/generators/pipelinePinnedMode.test.js (A1, A2, A4, A5, A7); tests/generators/bar3People2Rows.test.js (9);
  tests/domain/voices/voicePlan.test.js (2); tests/domain/powerKindKeepsOnRename.test.js (1);
  tests/domain/traditionDescription.test.js (2); tests/data/categoryGovernance.test.js (1);
  tests/lib/instantWorld/mundaneRealmAcceptance.test.js (1); tests/copy/voiceMechanics.test.js (1);
  tests/lint/sovereigntyLightingContract.walker.test.js (2); tests/lint/writerReach.walker.test.js (its set-up);
  tests/architecture/powerKindNameReads.test.js (2, of other files' rows)
- tests/generators/powerEconomyFreshness.test.js; tests/property/statecraftExposureBand.test.js (1);
  tests/domain/bar7OrderUnderTheLaw.test.js (3); tests/domain/powerProseNameInSentences.test.js (2);
  tests/domain/tailCrisisBatch8.test.js (2); tests/lint/proseWiringCensus.walker.test.js (10);
  tests/lint/finalLinesPrintGate.walker.test.js (ARM 3b); tests/ui/compendiumGrammar.test.jsx ("prints the words the pass
  ruled", "has an index by class")
- tests/data/foundingSeeds.probe.test.js (4): the showcase "The Crown That Will Not Hold" says the thieves' guild outweighs
  the guild council; its seed forges the guild at 13 and the council at 23. The story needs another seed.
- `check-observed-shape-readers.mjs` and `generate-landing-fixture.mjs --check`: both stale on cb1d721e76 already.

## FOR STRIKING (new sentences, old beside new)
- The Siege, an event of history, for a place born under the law of the governments. Old: "News of approaching danger
  divided the community on how to respond". New: the same, then one of: "The siege came, and the walls held"; "The siege
  came, and the walls did not hold"; where no walls stand: "The siege came, and the town held"; "The siege came, and the
  town fell". "town" becomes the place's own word (a thorp, a hamlet).
- The line that says why, all new (old: none). The seat: "The Merchants rule because no other power here is as strong."
  "... because no other power here is stronger." "... because the town is used to it, and no other power here is
  stronger." "... because the town still trusts them, though the Military is stronger." "... because the town lost its
  trust in those who held the seat before." "The Elders rule because no other power stands here." "The Occupiers rule
  because they took the town by force."
  The way: "One family keeps the seat." "One old family leads." "One of the merchants holds the seat." (nobles: "is
  appointed to the seat"; clergy, commanders, mages, guildmasters, officials; elders: "One of them is trusted to decide.")
  "They rule as a council." "They decide by open vote." "A steward rules here for a lord elsewhere." (a company, a temple,
  an army, a mages' tower, a guild, an owner, a ruler). With no reason and the power's own favourite way: ", as merchants
  like it" (nobles, temples, soldiers, mages, guilds, elders, officials).
  Beside a stronger power the reason `near_equal` reads "a power that strong cannot be left out".
  The reasons: every line of `REASON_LINES` in `src/data/governmentWhyLines.js`.
  A crisis: "A war council governs until the siege is lifted." "... until the war is over." "A quarantine council governs
  until the sickness passes." "A regent governs until an heir is agreed."
- "The Merchants rule because the town is used to it, though the Military is stronger." (`old_order_over`; "though ..." only
  where the page shows a stronger power).
- The print. Old: "GOVERNING" with the marked row's name and category; the tag "Governing"; "Governing power". New, for a
  record with a seat: "GOVERNMENT", "THE SEAT", "RULER", a line each; under them the government's own sentence and the line
  why; the tag "The seat"; the headline "The Merchants (Merchant Council) govern ..."; the cover "GOVERNED BY Merchant Council
  . Merchants". The module: "Government:", "The seat:", "Ruler:", and "(the seat)" for "(governing)".
- The Compendium. Old: "A settlement's government type is the name of the power that governs it. Rule changes hands by one of
  these causes, ...". New: "Power and government are two things: a power holds the seat, and its government is how it rules.
  Rule changes hands by one of these causes, ...". New, over "Governments": "The strongest power often holds the seat, but
  not always. Whoever held it before keeps it while the people trust them, even when another power has grown stronger; that
  costs the ruler legitimacy." Under "Kinds of power", old: "Government", "The ruling administration and its offices."; new:
  "Elders and Officials", "The elders of a small place, the officials of a larger one."
- The founding seed "The Crown That Will Not Hold". Old: "A quarantine council sits among its powers."; "Plague is at its onset,
  and a quarantine council sits among its powers." New: "A quarantine council governs until the sickness passes."; "Plague is
  at its onset, and a quarantine council governs until it passes."
- Not as the map's draft: the powers stand in capitals, as every sentence of the site has them ("The Mages rule"); `bad_name`
  names no earlier holder, because the record keeps none; a wild magic "taught them not to trust one voice alone".

- The 71 names of blocs and movements: `was` beside `name`, row by row, in `src/data/blocNames.js`, letter for letter those of
  `GOVERNMENTS.json`.

## TESTS RE-AIMED
- tests/architecture/powerKindNameReads.test.js: one row added, `src/domain/seat/blocRows.js`, 1 read: my new file.
- tests/ui/compendiumGrammar.test.jsx, the Powers section: the order of Part 22, "Governments" added; under a search a
  ladder now stands by its own words ("crime" no longer brings the other ladder), in the new order.

## CHOICES NOT BUILT
- NOT MADE AGAIN, because each would move once more on the day the dial goes to 3, and is best made then, once, by its own
  script: `landingFixture.js` (with its narration), `src/components/organic/samples/towns/*`, the baselines
  `.observed-shape-readers-baseline.json`, `.writer-reach-baseline.json`, `mutation-coverage-manifest.json`, the four server
  bundles, and the seed of "The Crown That Will Not Hold".
- `scripts/prose-rate-corpus.mjs:261` hands the desks `governingName` as the page does (`generalDeskRead.js:290`): it follows
  the page on the day that one reads the government's name (GOVERNMENT 5).
- Part 22, rows 102, 103 and 104, name headings and a second list ("When priorities combine", "Crime and the hall") that
  stand on no page of this base: the six categories of archetypes stay first, the row of buttons stays (All, then A to Z).
- The governments of a crisis stand on no list of the Compendium: the order names the five ways alone.

## READ ON FORGED PLACES (a scratch copy of the lanes 1 to 6 as they stood at 04:59 UTC, 210 places under `_seatLawVersion: 3`)
- Every place has its line, print, headline and export; none throws. Keys: strongest 62, alone 57, old_order_over 23,
  good_name 22, old_order 20, bad_name 14, occupied 12.
- FOR GOVERNMENT 2: 29 of the 57 places that store `alone` (7 thorps, 22 hamlets) show another power on the finished list, and in
  a few that power is the stronger ("Religion 47, Elders 28"): the contest does not count it, the list keeps it. My line no
  longer says "no other power stands here" there; where the other is stronger only the way's sentence is left. Either
  the list or the contest is to give way.
- FOR GOVERNMENT 4 (ONE 7): under a council the ruler's own post still reads "Mayor" (a Guild Council's first).
- AT THE JOIN of 4 and 6: `src/foundry/journalPages.js`, the head of `powerPage`: my three rows of the head and 4's
  `stabilityPrinted` both stand. `playersCardCategoryWithheld.test.jsx` meets between 3 and 4, not here.

## THE TWO NEWEST SHEETS: SHEET 11, ROWS 1295 AND 1376 TO 1389; SHEET 12, ROWS 1502 TO 1507
BUILT
- 1295, 1376 to 1389, the Compendium's Powers page: Priorities first, then the parts A to Z, How power changes hands last (LISTS 3,
  Part 22). The words stand in `src/domain/compendium/catalogData.js`, `bandLadders.js`, `glossary.js` and
  `scripts/generate-compendium-data.mjs`; the data and `docs/glossary.md` are generated from them.
- 1502 to 1507, the print's Power chapter: `src/pdf/lib/headlines.js`, `src/pdf/sections/PowerStructure.jsx`.
NOT BUILT, OR OVERTAKEN
- 1389's own order of the links: LISTS 3's Part 22 orders the parts A to Z.
- 1384: the note of the seat stays over "Their governments", with my table of governments.
- 1385's line on labour: row 1380 takes that kind of power out.
- 1505's reason (a council of war's share stands with the power in the seat): the rule of the seat gives the seat no points.
- 1507 on a record with no seat: "Government: Town Council (strong)" on one line, with no line for the seat or the ruler, for there the
  government is still the power's own name. How the government rules and the line why stay under the head (my built words).
- The words of the priorities themselves (row 1294) are another builder's; only the heading "Priorities" and the place are mine here.
  At the join take that builder's words with `tab: 'power', anchor: 'class-priorities'`. The search cases in compendiumGrammar "the
  Powers section" list what holds "military" or "crime" and may take or lose the five steps of the priorities then.
RE-AIMED TO THE NEW WORDS (no case left out): compendiumGrammar, compendiumEntryCensus.base.json (the Powers entries alone), compendiumSearch,
  compendiumGlobalSearch, compendiumPower, compendiumPowerExtras, compendiumBandLadders, compendiumFiltersOneLine, catalogTabsRestore,
  compendiumMonsterThreat, governmentInPrint, headlinesStanding, restoredSubsections, statePrintParity (the governance paragraph has no
  box), tailExportsPdfBatch1, basePowerNamesWords, legitimacyPlainWords; proseNumerics falls by two rows (165 to 163).
RED, NOT SORTED
- compendiumGrammar: "has an index by class" (Institutions, Defence) and "prints the words the pass ruled" (2,135 for 2,134).
- compendiumEntryCensus: "reaches the same entries" (the Operations entries).
- proseNumerics: "path + line + category", "the reviewed post-sweep total", "a regenerated exact baseline" (no row of the live scan is in a
  file of these rows).
- restoredSubsections: "every backed house prints its powers" (Coaching inn). dossierLabelCase: "the sweep saw a real page".

## RESUME PLAN
Nothing is left on this lane. The one copy of all six lanes is `lane/governments-2026-12-22`, GOVERNMENT 1's from d79895a829 on; the rows above
stand on this lane alone.
