# STATE of SECTIONS (lane/pdf-sections-2026-12-26)

Merged so far: FRAME to a8f104c9, CHOICES to ceaa9ca9.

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
