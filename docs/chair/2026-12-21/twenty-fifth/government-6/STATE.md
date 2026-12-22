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
  { audience })` gives `{ government, seat, ruler, desc, why }`, null for a record without `powerStructure.seat`: such a
  record prints as it did. FOR GOVERNMENT 4: the same reading for the head of the page.
  `blocRows.js :: blocsUnderTheirPowers(rows, seatKind, { occupied })`: the list of powers with each bloc under its power.
  The export's entry carries `government` (the head, read off the record it serves); the standalone module prints it.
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
  The reasons: every line of `REASON_LINES` in `src/data/governmentWhyLines.js`.
  A crisis: "A war council governs until the siege is lifted." "... until the war is over." "A quarantine council governs
  until the sickness passes." "A regent governs until an heir is agreed."
- "The Merchants rule because the town is used to it, though the Military is stronger." (`old_order_over`; "though ..." only
  where the page shows a stronger power).
- The print. Old: "GOVERNING" with the marked row's name and category; the tag "Governing"; "Governing power". New, for a
  record with a seat: "GOVERNMENT", "THE SEAT", "RULER", a line each; under them the government's own sentence and the line
  why; the tag "The seat"; the headline "The Merchants (Merchant Council) govern ..."; the cover "GOVERNED BY Merchant Council
  . Merchants". The module: "Government:", "The seat:", "Ruler:", and "(the seat)" for "(governing)".
- Not as the map's draft: the powers stand in capitals, as every sentence of the site has them ("The Mages rule"); `bad_name`
  names no earlier holder, because the record keeps none; a wild magic "taught them not to trust one voice alone".

- The 71 names of blocs and movements: `was` beside `name`, row by row, in `src/data/blocNames.js`, letter for letter those of
  `GOVERNMENTS.json`.

## TESTS RE-AIMED
- tests/architecture/powerKindNameReads.test.js: one row added, `src/domain/seat/blocRows.js`, 1 read: my new file.

## CHOICES NOT BUILT
- none

## RESUME PLAN
1. Take the lane at its tip; `npm ci`.
2. E is built. Next: C, TWO 10 (needs GOVERNMENT 2's grid); F.
