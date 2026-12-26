# STATE of SECTIONS (lane/pdf-sections-2026-12-26)

## STOPPED 07:25 UTC, 2026-12-26

Stopped on the chair's word, before THE END. No half-done file and no patch: the tree is whole, and all of it is on this lane.

### Done
Every file of `src/pdf/sections/` that is this lane's stands in the new look, at a8527f17 and unchanged since: CrisisSections, TonightAtTheTable, Overview,
Institutions, Services, EconomicsTrade, SupplyChainFlow, ResourcesProduction, PowerStructure, WhoRunsThisTown, DefenseSecurity, ViabilityAssessment,
NotableNPCs, NPCQuickRef, Relationships, IdentityDailyLife, HistoryFounding, FaithWar, Timeline, AIAppendix, and the shared `Register.jsx`.
Printed and looked at on the three lanes together: a thorpe, a metropolis, three crises, the record with every state (A4 narrated, US Letter plain).
Proved only in part on the merged tree; see "Red, or not proved".

### Not done, in the order it was to be done
1. Merge FRAME's 5bd45818. It conflicts in `tests/domain/tonightSheetCast.test.js`, `textsOf`: both lanes cured the same red the same way. Take FRAME's.
2. Run the named tests of tests.md on the merged tree. Of 288 files 63 were run at 46a3fefc when the stop came: one red (below). On 5c344e83, before
   the last merges, all but the files of `tests/lint` had been run; those files as a whole list never ended.
3. Types, strict types, lint, `npm run build`, `node scripts/boot-smoke.mjs --dist dist` on the end state. The push hook ran the first three; build and
   boot were never run on this lane.
4. The last commit, "SECTIONS END: ...".

### Red, or not proved
- `tests/ui/safetyReaderBytes.test.jsx`, "each town's every reader surface hashes as pinned": red at 46a3fefc. The pinned hashes of the chapters printed
  here (`pdf.overview`, `pdf.defense`; the cover is FRAME's) changed on purpose and are not recorded anew. Not looked into: whether any surface outside the
  print moved. Advice: list the surfaces that differ first, and record anew only if they are the print's own.
- `tests/lint/presumedThings.walker.test.js`: 5 red, the same names on the start commit. The rows behind them were not compared, so the four new rows the chair
  names are open. Advice: compare the lists of both commits, take each new strip through a door or give it its row.
- `tests/architecture/layerBoundaries.test.js`, the positive anchor: cured (EconomicsTrade, goodsMarksShown.js), green at 46a3fefc.
- `tests/lint/proseNumerics.test.js`: 3 red as on the start commit, from rows outside `src/pdf`. The rows of PowerStructure, SupplyChainFlow, Relationships
  and Tonight may have moved by a line since they were recorded at 57971175. Advice: record the rows of `src/pdf` again at the end.
- One run of 21 files ended with exit 1 and no red test in its report. Seen in an earlier run of the kind: a page script outlives its test page
  (`requestAnimationFrame is not defined`, `src/lib/blotReach.js`). Not looked into, not compared with the start commit.
- The other old reds stand under "The tests" below.
- One early commit of this lane, 566a0038, has no attribution lines; its hooks ran.

### Open questions, with advice
- Under 117 points left on Tonight, the notes take a sheet of their own. Advice: leave it; the field to type in must not be cut.
- The primitives nobody calls (below, "Asked of FRAME"). Advice: take them out after the release, with the four tests that read them.

Merged so far: FRAME to 2cd450b8, CHOICES to its end, 005847b6.

## What stands
- In the new look, no box, coloured bullet, bar or typed capital left: the crisis blocks, Tonight, Faith and war, Timeline, Guidance, Outlook,
  Defence's crisis and weak points, the neighbours, contacts, conflicts and conditions of Relationships, Economics' food account, trade with
  neighbours, shadow economy, issues and custom chains, Resources' lists, Rule and succession and Who runs this town in Power, the hours of
  Daily life, the absences in Services.
- `sections/Register.jsx`: the forms the chapters share (`KindRow`, `PlainLines`, `NamedLine`, `Fixes`, `KeyLine`, `CUSTOM_MARK`).
- Tonight: one head for notes; the field `tonight.scratch` lies over the ruled lines.
- The star for a maker's own content is explained once under the list on Services, Resources and the custom chains.

- The content the draft dropped: Institutions (mark, counts, chain, "Notable:", pressures), NPCs (a personality kept as one string, the power
  beside the name where the line of standing does not name it, the link to the power on the group's name, everybody of the view even without a
  match in the record, long entries wrap), the quick reference (heads again on every sheet, race and sex under their own head, the house by the
  name NPCs prints), Overview (the pointer to History for every tension, crises, notes), History (founding with its full stops, years that do
  not run into each other, "Founding (N years ago)").
- Marks on goods: star, dagger, double dagger, section sign, each explained only where it stands.

## What was compared
Seven settlements (a thorpe to a metropolis, one, two and three crises, one with every state states.md names, that one also on US Letter, plain),
the start commit's export against this one, word by word: nothing of today's print is gone but the numbers of chapters and of lines, "Each tension is
described in chapter N" (now "Described in History" at each), the head "Notes for tonight", the three heads over the people.

## The tests
- Set to the new truth, each with its reason in a line: the pdf, ui, lint, data, domain and architecture files of tests.md that read these chapters.
- `.prose-numerics-baseline.json`: the rows of `src/pdf` follow the files, seven fewer than before; every other row is as it stood.
- Red, and red on the start commit by the same names: goldenViewModel (2), recordBatteryReceiptOnly (1), cultureTrueGrid.owner,
  groveCircleSixSurfaces, storedHookShown (3), finalRecordCensus (1), oneSpelling (2), presumedThings (5), proseNumerics (3), styleLaw (1).

## Asked of FRAME
- Primitives without a caller now: `Callout`, `Section`, `BarMeter`, `StatTile`, `Visuals`, the print's `Pill`; in `Dense` the GoldRule, HairRule,
  BulletList, KeyValRow, TwoCol, ThreeCol, FieldRow, InlineMeta, Tag; in `Editable` EditableLine and NotesField. Four tests still read some of them.

## Known, and left
- Where fewer than 117 points are left under Tonight, its notes stand on a sheet of their own: the field to type in is never cut, as before.

## How to run the proof again
`npx vitest run tests/pdf` and the files under "Set to the new truth" (`git diff --name-only c2ecf2ea -- tests`).

## Decided here
- A government that has ended stands in a small register: Government, Ended by, When.
- The numbers 01, 02 before the lines of Guidance are gone: they counted nothing.
- Tonight's notes keep the word every page has, "Notes", drawn; "Notes for tonight" is the head that went (ruling 4).
- An arrival scene that opens on a quotation mark has no tall first letter.
- The three heads "The most influential", "Others with influence", "Everyone else" stay out: the people stand under their powers, as the tab
  groups them and as the draft was accepted.
- Trade with a neighbour reads "Buys from it: ... Sells to it: ..." beside the neighbour's name.
- A power with more than four lines under "What they say" runs on to the next sheet, its name said again there; a shorter one stands whole.
