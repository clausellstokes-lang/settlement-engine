# NAME FORMS B 1: STATE

A builder seat of the nineteenth chair on the SECOND LANE OF THE NAME FORMS (N-129 point 1 (b)), seated 09:40 UTC on
2026-12-14, session `session_01FbPLbeSSoa4BYwqvhPj3FM`. Its lane `lane/name-forms-b-2026-12-14`, made at
`2b07f17dfc158dce526eae92a44e1885adebefb8` (the name forms' own lane, the two signed rows of `bar3PeopleTies` built), read
by name and equal at seating. Start file `prompts/START-NAME-FORMS-B-1.txt` on the record at `8d16cbe78093`, its sha256
`9a189fc5...a663e` matched. Read: COMMON whole, the start files B-1, 8, 7, 6 (and 5 by pointer), the name forms' STATE
(NAME FORMS BUILD 7's and 8's parts whole), N-18 points 3 and 5, N-21 point 3, N-27 point 3, N-28 point 4, N-120 to N-134
where they name the name forms, NAME FORMS MEASURE 1's Celtic-inspired section, the peoples' count's `PEOPLES.tsv` for the
culture, `names-check/FOR-THE-BUILDER.md` at `b046a89f8cde` (the Gaels), and the other lane's STATE and row at `ffe9153c4f1e`
(read before this row's commit: its signed readings bind this row, below).

## STEP 1, THE BASE

- `npm ci` exit 0. THE BASE FIGURES ARE NAME FORMS BUILD 7's AND 8's by N-96 (d): this lane is cut at the tip their STATE
  names. Measured here only for the files this unit touched, base worktree beside tree (`git worktree add --detach`,
  `node_modules` linked): the 15 files the tree reds, 37 cases red at the base (below).

## UNIT 1, THE CELTIC-INSPIRED ROW (`8aa9364bf3`), with its pin (`b8024c79f9`) and the walker (`fcbe468f9c`)

THE ROW, as N-18 point 5 accepted NAME FORMS MEASURE 1's table and N-27 point 3 (a) to (e) amends it (N-28 point 4):
- C1 THE FATHER'S NAME: "Áed mac Cormac", a woman "Mór ingen Cormac" (N-18 point 5 (f)); the father's name undeclined.
- C2 A KINDRED'S NAME OF DESCENT: "Cathal O'Reilly", a woman "Mór Ní Reilly"; "MacCormack", "NicCormack" (N-27 (a)).
- C3 THE TOWN'S LORD'S KINDRED, by descent, only where the governing power is a noble lord (N-18 point 5 (b)).
- C4 THE CARD'S OWN TRADE AS A BYNAME IN PLAIN ENGLISH ("Donnchad the Smith"), else a craft's kindred, the craftsman's
  child's (MacGowan, MacIntyre, MacWard, MacTaggart, MacPherson), never the card's own trade (N-27 (c)).
- C5 AN EPITHET IN PLAIN ENGLISH (twelve). C6 A GREAT KINDRED for the noble, one per noble power, the sovereign too with
  no number; a quarter of the high and of the bishops (a great kindred's younger child).
- THE WELSH-NAMED (and the Breton) bear no Gaelic kindred, a noble too: "ap" or "ferch" with a Welsh father, or an
  epithet (N-27 (b)).
- ONE NAME ALONE of the countryfolk alone (N-27 (d)), by N-18 point 3 (c)'s shares: a thorp and a hamlet a half, a
  village a third, a town a fifth, a city and a metropolis a tenth; under the guard and the condition.
- "The Younger" on one man in twenty-five (N-18 point 5 (e)). No whole name twice at the draw.

FILES: NEW `src/data/people/nameFormPoolsCeltic.js` (the pools); `nameFormRows.js` (the row; two new form kinds,
`kindred` and `lordsKin`; the columns `particle`, `womanParticle`, `woman: 'daughter'`); `nameForms.js` (the row's given
names of two words joined to `compoundGiven`); `nameMaker.js`; `representatives.js` and `castPowers.js` (the lord's
kindred handed, one member on one line each); NEW `tests/generators/people/nameRowsCeltic.test.js` (8 cases).

RED FIRST: 6 of 7 red at the base (the seventh, the veiled card's, holds there by today's names). THE CASES: a woman's
form (kindred's daughter's, "ingen", "ferch"; never a man's on a woman nor a woman's on a man); one name alone by tier
and standing; a great kindred only with a noble house or seat, a quarter of the high, else only as the town's lord's
kindred; the given names the row's own and the held-out never; the Welsh-named; every name reads back (its given name,
its family by `familyNameOf`, a father's and a byname's later mention its given name whole); no whole name twice (red on
the tree before its cure, below); a veiled card. SIX PLANTS, each red and taken out: the daughter's form off (1 red); the
Welsh-named off (2); the own given names off (4); the veiled card's lord's kindred kept (1); the lord's kindred with no
lord (3); the re-pick of a taken name off (1). `nameMaker.js` sha256 `58b4426d73b3cf81` and `e27d400f7d7de734` before and
after each set.

A FIND OF THIS UNIT, CURED IN IT: a house's and the lord's kindred hold one second part each, so a whole name already
borne had no second pick and stood twice ("Saidhbhín NicCarthy" twice in r2r-city-59; "Cellach O'Mahony" twice in a
fresh city). Where a row draws its own given names, a taken whole name re-picks the given name by the next keyed label
(at most eight). The Germanic-inspired row draws no given names of its own, so nothing of it moves.

THE PROOFS BY EXECUTION (a births probe outside the repository, plain node: the census's banked 720 and five fresh a
culture and size, 1,080 births; every string of each record digested; base worktree beside tree):
- EVERY OTHER CULTURE'S AND THE BLEND'S BIRTHS STAY BYTE FOR BYTE, 989 of 989. EVERY CELTIC-INSPIRED BIRTH MOVES, 91 of 91:
  the same cards (title, sex, role and house by order, 2,461 of 2,461), the same town names.
- Of the 2,461 cards: a given name not the row's own 0; a man's form on a woman 0; a woman's form on a man 0; a whole name
  twice in a town 0. A great kindred on a commoner only under a noble governing lord.
- THE SHARES (the forms read back): thorp 35 father, 40 alone, 10 byname, 15 kindred; hamlet 38, 42, 11, 9; village 39
  father, 36 kindred, 14 alone, 9 byname, 2 great; town 43, 40, 15, 1 alone, 1 great; city 40, 42, 13, 2 alone, 4 great;
  metropolis 40, 42, 15, 1, 2 great (in hundredths).

THE NAMED FILES (the lane's 46, `doorFormsWithheld`, `familyNameOfForms`, `namingSignedSwaps` and this row's file: 50) on
the tree: 14 files, 37 cases red, EVERY ONE A CASE RED AT THE BASE (the 15 files run there: 37 cases). Before the pin and
the walker two more were red on the tree, both this row's: `holderTitleForms` KEEP (a name pin) and `namesInSentences`
CN3ii (the walker's premise of two words, N-132 point 2 (b)).

GATES: ratchet 167 (ceiling 167), strict domain 1113 (ceiling 1113), lint 0 errors on the changed files. THE EDGE GUARD
(N-120 point 2 (b)) by name: 2 of 3 red at the base and the same 2 on the tree, the same four edges: NO EDGE ADDED.

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/generators/people/holderTitleForms.test.js` KEEP (r2r-city-1) | "Ide O'Flaherty" | "Mugain ingen Pátraic" | the same card, its name moved by the row alone (N-96 (a)) |
| the row's given names (b) | a drawn entry kept where the pool holds it | every given name re-picked by the keyed hash | the other lane's signed reading in the same form (N-128 point 2 (c)): identical lines merge clean |
| the row's kindreds (b) | | the list's names whose count reads only "anglicized, a later age's form", in N-27 point 3 (a)'s one register; Norman-Irish, Lowland and later Scottish kindreds out | the count marks the register N-27 (a) rules the game prints; read strictly no kindred would stand and the ruled row could not be built |
| the six women the research names (b) | all six | the goddesses and the woman of the sídh out (Tailtiu, Tailte, Clíodhna, Tlachtga, Fuamnach); the women of the tales stand (Cesair, Scáthach) | N-125 point 4 (a) and (b) |
| the Welsh-named (b) | | the list's Welsh and Breton names read as Welsh-named; the fathers the list's three Welsh men | N-27 (b); the report's authored block of about twenty is not built |
| the servant, the bishop, the mark (b) | | the lord's servant the middling row without the lord's kindred; the bishop of the high (a quarter); "the Younger" at every standing that bears a second part | N-21 point 3 (b) amends the Germanic-inspired alone; the table names no standing for the mark |
| a veiled card (b) | | bears no lord's kindred, as no house | the cheaper of two readings on what a veiled card's name may say |

SIGNED BY THE CHAIR: `tests/lint/namesInSentences.walker.test.js`, the filter of two words leaves `peopleOf` (N-132 point 2
(b)).

## WORDS A VISITOR WILL READ (COMMON point 9): the owner's to strike

THE GIVEN NAMES IN ONE CONVENTION (the early medieval standard forms with accents; old, new): Cael Cáel; Declan Declán;
Malcolm Máel Coluim; Owen Owain; Patrick, Padraig Pátraic; Rory Ruaidrí; Tadhg Tadc; Aidan Áedán; Donal Domnall; Eoghan
Eógan; Fearghus Fergus; Gawain Gwalchmai; Ivor Ímar; Lorcan Lorcán; Rian Rían; Diarmuid Diarmait; Garbhán Garbán; Malachy
Máel Sechnaill; Naoise Noísiu; Ronan Rónán; Ultan Ultán; Vortigen Gwrtheyrn; Aengus, Oengus Óengus; Barra Bairre;
Donnchadh Donnchad; Eochaidh Eochaid; Kilian Cillíne; Laoghaire Lóegaire; Maolmhuire Máel Muire; Odhrán Odrán; Raghallach
Ragallach; Scannlán Scandlán; Tighearnach Tigernach; Amergin Amairgin; Baothghalach Báethgalach; Cairbre Coirpre; Daigh
Daig; Giollachríost Gilla Críst; Seanchán Senchán; Brigid Brigit; Ciara Ciar; Deirdre Derdriu; Grainne Gráinne; Niamh
Níam; Siobhan Siobhán; Una Úna; Aoife Aífe; Blathnaid Bláthnat; Finnuala, Fionnuala Finnguala; Ide Íte; Lasairfhiona
Lasairfhíona; Meadhbh Medb; Nessa Ness; Orlaith Órlaith; Rionach Rígnach; Aifric Affraic; Clothra Clothru; Deirbhile
Derbiled; Líadan Líadain; Sadhbh Sadb; Bebinn, Bé Bhinn Bé Binn; Credhe Créde; Mongfhind Mongfind. STAND AS SPELT, their
early form not known to this seat: Tormod, Uilleam, Alastair, Niamhan, Peadar, Eanán, Caoimhe, Saidhbhín, Yves, Isolde.
THE POOLS: men 76 (60 the list's, 16 the Gaels'), women 64 (42 the list's, 22 the Gaels'): THE WOMEN STAND SIX SHORT of
seventy, listed with the shortfall (N-123 point 6 (b)).
THE AUTHORED WORDS, each read by this seat's own eye for a modern derogatory sense (N-128 point 2 (d); none searched):
epithets the Red, the Dark, the Fair, the Little, the Tall, the Grey, the Brown, the Strong, the Quiet, the Swift, the
Generous, the Wise ("the Black" and "the Bald" left out); trades the Miller, the Smith, the Baker, the Carpenter, the
Tanner, the Weaver, the Brewer, the Cobbler, the Cooper, the Dyer, the Potter, the Tailor, the Thatcher, the Shepherd, the
Beekeeper, the Collier, the Ferryman, the Fisher ("the Butcher" left out for its modern sense).
TEN PEOPLE A TIER, OLD BESIDE NEW (the fresh and banked births, by title):

| tier | title | old | new |
|---|---|---|---|
| thorp | the head shepherd | Banbh Ryan | Muirenn ingen Irial |
| thorp | the eldest | Liber MacDonald | Dub Choblaig the Generous |
| thorp | the boat-master | Clothra O'Connor | Cacht ingen Garbán |
| thorp | the head shepherd | Keir Ryan | Cathal mac Diarmait |
| thorp | the fence | Diarmuid O'Brien | Eanán |
| thorp | the eldest householder | Naoise Ryan | Ciarán O'Gorman |
| thorp | the boat-master | Rónán Ryan | Aífe ingen Garbán |
| thorp | (none) | Réalt Sullivan | Sadb |
| thorp | the head shepherd | Aoife MacCarthy | Sláine |
| thorp | the boat-headman | Quinn MacDonald | Lóegaire |
| hamlet | the boat-headman | Daigh O'Connor | Pól O'Kelly |
| hamlet | the boat-headman | Baothghalach MacCarthy | Daig mac Eochaid |
| hamlet | the chief | Fiona Sullivan | Rígnach the Strong |
| hamlet | the militia captain | Seanchán Walsh | Cáel mac Ímar |
| hamlet | the militia captain | Rhiannon Lynch | Úallach |
| hamlet | the collier | Rhiannon Kelly | Derbiled |
| hamlet | the maltster | Tailtiu Ryan | Rónnat |
| hamlet | (none) | Eamon Doherty | Pátraic |
| hamlet | (none) | Uinseann Brennan | Declán mac Áed |
| hamlet | the alewife | Deirbhile O'Brien | Derbáil ingen Muiredach |
| village | the master of the hunt | Ide Doyle | Íte ingen Donnchad |
| village | the camp overseer | Kathleen Quinn | Rónnat |
| village | the priestess | Scáthach Byrne | Dáirine Ní Daly |
| village | the ferry keeper | Muirenn Brennan | Affraic Ní Reilly |
| village | the miller | Killian Kelly | Peadar |
| village | the steward | Liam Murphy | Eanán O'Daly |
| village | the ferry keeper | Ciara Burke | Lann ingen Lorcán |
| village | the cartographer | Hugh Kelly | Nechtan MacGowan |
| village | the priest | Oengus O'Brien | Amairgin O'Daly |
| village | the fence | Oengus MacDonald | Áedán MacPherson |
| town | the senior craft-guild master | Owen Power | Óengus O'Kelly |
| town | the bowyer | Fódla Gallagher | Clothru NicIntyre |
| town | the granary keeper | Fódla Walsh | Étaín Ní Meara |
| town | the house boss | Gareth Burke | Peadar O'Dwyer |
| town | the bowyer | Ciarán Larkin | Eógan O'Kelly |
| town | the master butcher | Laoghaire Shaughnessy | Niamhan O'Kelly |
| town | the watch captain | Inghean Sullivan | Lasair Ní Farrell |
| town | the warehouse factor | Tormod O'Mahony | Cathal O'Daly |
| town | the granary keeper | Keir Carey | Coirpre MacWard |
| town | the miller | Moira O'Mahony | Dúnlaith Ní Meara |
| city | the garrison commander | Murdoch MacAlister | Pátraic mac Oisín |
| city | the assayer | Caoilfhinn MacDonald | Fergus O'Quinn |
| city | the glassmaker | Honor Murray | Derbforgaill NicGowan |
| city | the senior priest | Proinsias Clifford | Tuathal O'Meara |
| city | the master of granaries | Réalt Hennessy | Mór Ní Hennessy |
| city | the alchemist | Muirenn Walsh | Níam Ní Meara |
| city | the college master | Peig Ryan | Uathach Ní Lynch |
| city | the master metalworker | Kilian MacIntyre | Feidlimid O'Quinn |
| city | the dyer | Eamon O'Dwyer | Owain the Dyer |
| city | the watcher | Hector Walsh | Rían the Generous |
| metropolis | the senior priestess | Isolde MacSween | Isolde ferch Owain |
| metropolis | the senior charter master | Kathleen MacTaggart | Lasairfhíona ingen Rían |
| metropolis | the master of granaries | Toirdelbach Grant | Daig mac Conall |
| metropolis | the glassmaker | Sorcha Dunbar | Finnguala Ní Daly |
| metropolis | the envoy | Mugain Colquhoun | Samthann Ní Byrne |
| metropolis | the master weaver | Étaín MacIntyre | Lann ingen Fergus |
| metropolis | the master weaver | Rionach MacPherson | Íte ingen Uilleam |
| metropolis | the master weaver | Cnoc MacDonald | Derdriu ingen Garbán |
| metropolis | the stable master | Réalt Reilly | Mugain ingen Odrán |
| metropolis | the smelt master | Uathach O'Gorman | Derbforgaill ingen Cormac |

## FOR THE OWNER'S SIGNING

Nothing new is signed by this seat. The goldens and manifests red at the base (`generatorGoldenMaster` 1 of 3,
`generatorGoldenMasterLit` 3 of 3, `dossierProseManifest` 3 of 20, `generationForkCensus` 2 of 7) stay red by the same
cases; this row moves the Celtic-inspired births inside them; none is taken again on any lane (the join's one signing).

## NAMED, NOT BUILT

- A given name of two words falls back, in a later mention, to its first word ("Dub" of "Dub Choblaig"): `nameParts.js`
  rule 6 reads it so today, and `nameParts.test.js` pins today's reading ("Bé" of "Bé Bhinn O'Brien"); this row reads its
  new forms exactly as today's. For the chair: the cure ("the given name whole") would re-aim that pinned case.
- A woman of a kindred and a man of it are not read as one family ("Ní Reilly" reads "Reilly", "O'Reilly" reads
  "O'Reilly"), as the Germanic-inspired "-in" is not: the lane's unit on kin.
- The tie line's "by surname" is said of a father's form and of a byname ("the Smith"), as it is of every second part.
- The report's authored Welsh block (about twenty names); MacLochlainn and O'Connor's age noted by N-27 (g) for the lists'
  reader (O'Connor is in the list and serves).

## FOR THE ONE WHO MERGES THE TWO LANES (start file (d)), NAME FORMS B 1's: superseded by NAME FORMS B 2's at the end of this file

FILES OUTSIDE DOCS CHANGED: `src/data/people/nameFormPoolsCeltic.js` (new, this lane's own);
`src/data/people/nameFormRows.js`; `src/data/people/nameForms.js`; `src/generators/people/nameMaker.js`;
`src/generators/people/representatives.js`; `src/generators/people/castPowers.js`;
`tests/generators/people/nameRowsCeltic.test.js` (new, own); `tests/generators/people/holderTitleForms.test.js`;
`tests/lint/namesInSentences.walker.test.js`.
HUNKS IN FILES THE OTHER LANE MAY CHANGE:
- `nameFormRows.js`: the import of `CELTIC_POOLS` beside the Germanic one; the `FormKind` typedef (adds `kindred`,
  `lordsKin`) and `FormColumns` (adds `particle`, `womanParticle`, `woman: 'daughter'`); the `CELTIC` row before
  `NAME_FORM_ROWS`; `NAME_FORM_ROWS` takes `celtic: CELTIC`. The other lane's Norse row sits in the same places: keep both.
- `nameMaker.js`: the `NameInput` typedef (`lordSeat`); the import adds `NOBLE_GOVERNING_POWERS`; after `withWomansEnding`,
  `withDaughtersForm` and `lordSeatOf`; in `secondOf`, the father's pool by the Welsh-named and two cases, `kindred` and
  `lordsKin`; `makeName` takes `retry`; THE GIVEN NAME LINE IS THE OTHER LANE'S OWN, LETTER FOR LETTER, save its label
  (`at(retry ? \`given:${retry}\` : 'given')`) and the `again` line after it; `input.given` to `given` in the guard, the one
  name alone, the sovereign and `whole`, as the other lane did; the veiled line deletes `lordsKin`; the lord's kindred and
  the Welsh-named block after the own-trade fold; `ending`, `womans` and `lead` before the house; the house's particle and
  daughter's form and its re-pick; the loop passes `{ ...input, given }` and joins `lead`; the last return's re-pick.
- `nameForms.js`: `celtic.compoundGiven` takes eight names.
- `representatives.js` and `castPowers.js`: one member `lordSeat: lordSeatOf(...)` in the naming line, and `lordSeatOf`
  in the import from `nameMaker.js`.
- `namesInSentences.walker.test.js`: the filter of two words leaves `peopleOf` (N-132 point 2 (b), which names the other
  lane's next builder for the same change: the same line leaves on both).
PINS BOTH LANES MAY MOVE: `holderTitleForms` KEEP r2r-city-1, "Ide O'Flaherty" to "Mugain ingen Pátraic": made again on
the merged tree. `bar3PeopleTies` KEEP rests on r2r-hamlet-21, a Slavic-inspired town: this lane's Slavic-inspired row
moves it (not yet built).

## RESUME PLAN (NAME FORMS B 1's: superseded by NAME FORMS B 2's at the end of this file)

Read COMMON, the start file B-1 (and by its pointer start files 8, 7, 6), this STATE whole, the other lane's newest STATE
part (`git show origin/lane/name-forms-build-2026-12-13:docs/chair/2026-12-13/nineteenth/name-forms-build/STATE.md`) and
every chair entry newer than N-134 naming this lane. Remake scratch: a base worktree at this lane's tip outside the
repository (`git worktree add --detach`, `node_modules` linked); the births probe (plain node: import the tree's
`generateSettlementPipeline`, `birthConfig` and `loadGenerationLawPayloads` from `densityCreateBoundary.js`,
`DEFAULT_CONFIG`, and `censusPlan`, `configOf` from `tests/components/pageCensusWalk.shared.mjs`; the banked 720 and five
fresh a culture and size, culture set in the config; a sha256 of every string of each record). THE EDGE GUARD before a
push that changes an import under `src`: 2 of 3 red at this base, four edges, none to be added.
1. UNIT 1 IS BUILT AND PUSHED: the Celtic-inspired row (`8aa9364bf3`), its pin (`b8024c79f9`), the walker (`fcbe468f9c`).
2. NEXT: THE SLAVIC-INSPIRED ROW, one commit, as NAME FORMS BUILD 5's RESUME PLAN item 2 words it (N-28 point 3, N-29; its
   table of every East block man's given name with its short and full form and the woman's of each), the Rus' of the
   second reading built in (`names-check/FOR-THE-BUILDER.md` at `b046a89f8cde`, 25 men and 22 women; their convention,
   modern English transliteration with "-ia"), the given names from the row's own pools in the other lane's form, red
   first, the readers proven, ten people a tier. It moves `bar3PeopleTies` KEEP (r2r-hamlet-21): re-pin it under N-96
   (a) and list it above. Read N-28 and N-29 first.
3. THEN THE GREEK-INSPIRED ROW (N-29 point 4, N-34 point 4, row GR-K2 at `0fba2221f8d3`), with the guard's rows (N-124
   point 5 (b): the swaps marked POINT 4 in LISTS CHECK 1's file, and N-41 point 7 (e)'s seven whole names).
4. Never the Norse- or the Latin-inspired rows, the strays' unit, one people a town, or the culture to be made two.

# NAME FORMS B 2: STATE, CARRIED ON

A builder seat of the nineteenth chair, the successor of NAME FORMS B 1 by pointer, seated 11:30 UTC on 2026-12-14, session
`session_01FbPLbciE1ehNKdfemV7uKb`. Its lane read by name at `009a1e649d0da1a694aeead60fe642b228486e09`, equal to the checkout.
Start file `prompts/START-NAME-FORMS-B-2.txt` on the record at `ac6412a944ea`, its sha256 `4dad2d52...0da4` matched. Read: COMMON
whole, the start files B-2 and B-1, this STATE whole, N-132, N-137 point 3, N-138, N-28 point 3, N-29 point 5, NAME FORMS MEASURE
1's Slavic-inspired section (`REPORT.md` lines 488 to 558 on `lane/name-forms-measure-2026-12-13`), `PEOPLES.tsv` for the culture
(`lane/peoples-count-2026-12-14`), `names-check/FOR-THE-BUILDER.md` (`lane/names-check-2026-12-14`, at `b046a89f8cde`), and the
other lane's STATE at `5f012b43e038` (NAME FORMS BUILD 9's part whole).

## STEP 1, THE BASE (by message at 11:35 UTC, asking nothing)

`npm ci` exit 0. The base figures are NAME FORMS B 1's close (N-96 (d)): ratchet 167, strict domain 1113, lint 0. A base worktree
at `009a1e649` outside the repository, `node_modules` linked.

## UNIT 1, RULING (b): A GIVEN NAME OF TWO WORDS IS READ WHOLE (N-138 point 4 (b))

THE CURE, one line of the reader of a name's parts (`src/data/people/nameParts.js` rule 6): a second part with no particle gives
its last word, then THE GIVEN NAME (`out.given`, whole where rule 3 read a declared given name of two words), where it gave the
first word. The reader knows a given name of two words only by the rows' declared `compoundGiven`; a new case holds that every
given name of two words in any row's own pools is declared (it guesses nothing).

RED FIRST (`tests/data/people/nameParts.test.js`): 2 cases red at the base, green on the tree: THE NEW CASE, a born person
(the maker's Celtic-inspired names whose given name is two words and whose second part has no particle) whose later mention
prints the given name whole and never its first word alone, through `secondMentions` too; and THE PINNED PARITY CASE re-aimed
(below). ONE PLANT: rule 6 given back its first word reds the same 2; taken out, `nameParts.js` sha256 `74821e91d91c131e` before
and after.

THE PIN RE-AIMED, SIGNED BY THE CHAIR (N-138 point 4 (b)): the parity arm of "a name of today's shape reads exactly as today"
held "Bé" of "Bé Bhinn O'Brien" (and every Celtic-inspired surname after "Bé Bhinn"); a declared given name of two words now
reads whole there: `[O'Brien, Bé Bhinn]`.

THE BIRTHS THAT MOVE (a births probe outside the repository, plain node, base worktree beside tree: the banked 720 and five fresh
a culture and size, 1,050 births, 4,008,049 strings): 1 STRING OF 1 BIRTH MOVES; every other string byte for byte; no name
moves. It is a later mention of such a person alone: nfb2-celtic-city-4, `relationships[2].description`, "the house boss keeps
Dub's purse" to "keeps Dub Choblaig's purse".

THE FILES THE CHANGE TOUCHES, run by name (the readers of `laterMentionWords`, `secondMentions` and `readNameParts`: 12 files,
137 cases): 1 red, `storedTitleHonorific127` 127-31 F3, red at the base by the same case. The edge guard is not owed: no import
under `src` changes. Lint 0 on the changed files.

NAMED, NOT BUILT: a later mention's check that no other person of the sentence bears the same word (`personMention.js ::
mentionOf`, `bareWords(q.name).includes(...)`) compares one word, so a given name of two words is never found there in another
name: two people of one sentence who share a given name of two words could both be named by it. It holds today for a father's
form ("Bé Bhinn ingen Murdoch") and now for a kindred's; no birth of the probe shows it.

UNIT 1 PUSHED: `73247abbc` (the hook's three gates: ratchet 167 of 167, strict domain 1113 of 1113, lint 0 errors).

## UNIT 2, THE SLAVIC-INSPIRED ROW: (i) ITS POOLS AND TABLE AS DATA, READ BY NOTHING

FILES: NEW `src/data/people/nameFormPoolsSlavic.js` (nothing imports it at this push: no birth moves); NEW
`tests/generators/people/nameRowsSlavic.test.js` (6 cases, its guard). THE POOLS, by block (N-28 point 3 (l)):
- THE EAST BLOCK'S GIVEN NAMES: men 73 (the list's Rus' 39 and "common to the Slavs" 9, the second reading's 25); women 44 (the
  list's Rus' 20 and "common to the Slavs" 2, the second reading's 22). THE SOUTH BLOCK'S: men 25, women 19 (15 and 4).
- THE ENDINGS' TABLE (N-28 point 3 (f)): 73 rows, one for every East man's given name: short, full, the woman's of each; the
  rule and its ten named readings in the file's header and held by the guard, row by row.
- SL2 THE NICKNAMES 22; SL4 THE FOUNDERS' HOUSES 20 of them; SL3 THE TRADES' SONS 8; SL4 THE PRINCELY "-sky", 15 prefixes by 3
  endings; SL6 THE SOUTH'S "-ić" 29; the card's own trade's byname in plain English, 22 titles.
RED FIRST: the guard is new with its file (red at the base: no file). ONE PLANT: "Wojciech" (a West Slav) set among the East
men reds 2 (the given names' case and the table's); taken out, the pools' sha256 `7e81a5ff8fde59cf` before and after.
THE SHORTFALL (N-115's bar, 70 given names a sex): East men 73 meet it; East women 44 (26 short); South men 25 (45 short);
South women 19 (51 short). Listed, not filled: no name is invented (N-123 point 6 (b)).

(i) PUSHED: `81fca1b73` (the hook's three gates: ratchet 167, strict domain 1113, lint 0 errors).

## UNIT 2, THE SLAVIC-INSPIRED ROW: (ii) THE ROW WIRED INTO THE MAKER

THE ROW (`nameFormRows.js` `SLAVIC`, two blocks; N-28 point 3 as the pools' section reads it): ONE BLOCK A TOWN, keyed by the
birth (the record's seed, which every seam of one birth hands), the East three in four. THE EAST: SL1 the father's name's short
form by the table (65), SL2 the nickname's son (15), SL3 the card's own trade as a byname in plain English, else the trade's
son (20; the countryfolk 70, 15, 15); SL4 a noble house, princely "-sky" or a founder's "-ov", one power in two; SL5 the ruler
his father's full name; a woman's form by the table ("-ova", "-eva", "-ina", "-skaya", "-ovna"). THE SOUTH: SL6 the father's
"-ić" (80), a woman of no house "daughter of" her father's given name; the card's own trade's byname (20); a great house its
founder's "-ić", borne by its women as by its men. One name alone: the East one in ten at every tier, the South N-18's shares,
the countryfolk alone. A noble house's name borne in its town by the house alone (`houseAlone`). "The Younger" one man in fifty.
THE MAKER (`nameMaker.js`): `rowOfTown` (a row with blocks read by the birth's block; a row without blocks is itself);
`withTableWoman`; `seatsFor` reads the town's block and draws a founder's house one power in two; the father's pool of a South
woman; the `ruler` form; the trade's share folds to the father's where a block has no inherited trade; the house-alone skip.
`nameForms.js`: the Slavic-inspired declares "daughter of" and "the" (each already read by the reader from other rows).
NOTHING OF ANOTHER ROW MOVES: each change is a no-op on a row without blocks, `founderHouses`, `womanFathers`, `houseAlone` or
`woman: 'table'`.

RED FIRST (`nameRowsSlavic.test.js`, 6 new cases, 12 in all): 6 of 6 red at `81fca1b73`, 12 of 12 after. THE CASES: one block a
town by the birth, the East about three in four; a woman's form and a man's ("-skaya", "-ovna", "daughter of", the South's
"-ić"); one name alone by block and tier, the countryfolk alone; a name that implies nobility only with a noble house or the
ruler, a quarter of the high; a house's name borne by the house alone, the seats one per power, the two kinds one in two;
every name reads back (its given name the block's own, its family by `familyNameOf`, a later mention). THREE PLANTS, each red and
taken out: the woman's form off (1 red); the blocks' shares misread (1); the house-alone skip off (1). `nameMaker.js` sha256
`552546d003995adc` before and after.

THE PROOFS BY EXECUTION (the births probe, base `81fca1b73` beside the tree, 1,050 births, 4,008,049 strings):
- EVERY OTHER CULTURE'S AND THE BLEND'S BIRTHS STAY BYTE FOR BYTE, 956 of 956. EVERY SLAVIC-INSPIRED BIRTH MOVES, 94 of 94,
  each with the same count of cards; 14,065 strings move (the cards' names, the ties that name them, the goals and secrets
  that print a name).
- Of the 94: 66 East, 28 South, none mixed; 2,387 cards: a given name not the block's own 0; a whole name twice in a town 0.
  THE FORMS read back: a short form 1,631, "-ić" 307, "daughter of" 289, a trade's byname 82, one name alone 46, "-sky" or
  "-skaya" 30, a ruler's full name 2.
THE EDGE GUARD (N-120 point 2 (b)) by name: 2 of 3 red at the base and the same 2 on the tree, the same four edges: NO EDGE
ADDED (the row's new import, `nameFormRows.js` to `nameFormPoolsSlavic.js`, is no edge out of engine-core).

THE NAMED FILES (51: NAME FORMS BUILD 4's 45, `nameSeatsByBirth`, `doorFormsWithheld`, `familyNameOfForms`,
`namingSignedSwaps`, `nameRowsCeltic`, `nameRowsSlavic`) ON THE TREE before the pins: 14 files, 41 cases red. AT THE BASE the
files whose count could move (`bar3People2Rows`, `bar3PeopleTies`, `handlerPoolAdmits`, `holderTitleForms`,
`personRenameGuardWide`, `personRenameHeldForms`, `goalSentencesOnceInTown`): 16 cases red, the tree's same 16 less the row's 4
below; the others' reds are the predecessor's 37 by file and count (the goldens, `dossierProseManifest`, `generationForkCensus`,
`proseWiringCensus.walker`, `personRenameAiCopyBar` 1 of 6, `personRenameAiCopyServerBar` 2 of 8). 37 + 4 = 41.
THE ROW MOVES 4 CASES, each a pin on a Slavic-inspired town:
- `holderTitleForms` KEEP r2r-village-2: RE-PINNED (the same card by id: "Boris Bykov" to "Gavril Nikolayev"); and in MOVE, the
  same cards' names re-pinned ("Alexei Volkov" to "Egor Tverdislavov", "Cveta Klimov" to "Raisa Sviatopolkova"). KEEP green;
  MOVE red as at the base, by its four Greek-inspired rows alone (the other lane's).
- `bar3PeopleTies` KEEP r2r-hamlet-26 and r2r-hamlet-21: RE-PICKED BY THE PREMISE, the lowest r2r-hamlet where each vote line
  prints: r2r-hamlet-58 (a Steppe-inspired town) and r2r-hamlet-25 (a Germanic-inspired town). Green; the file's 2 reds are the
  base's.
- `bar3People2Rows` r2s-mass_migration-thorp-2: RE-AIMED in the commit after the row's (pushed with this STATE). The same
  old-debt tie (the same two cards) draws another line of its pool; its drawn order is still exchanged by the secret, read on an
  instrumented scratch copy of the tree outside the repository (the exchange logged in `npcData.js :: pairProse`): "Irina
  Tarasova borrowed Ksenia Bondareva's good name to win a post" prints, the exchanged order does not. Green; the file's one red
  is the base's (r2s-religious_conversion-village-0).


## WORDS A VISITOR WILL READ (COMMON point 9; the owner's to strike): TEN PEOPLE A TIER, old beside new

The first Slavic-inspired fresh birth of each tier (a thorp has one card, a hamlet one); the first ten cards, old | new. The
thorp's and the town's births are of the South block, the rest of the East.

thorp (nfb2-slavic-thorp-0, 1 cards), old | new
| Ekaterina Kozlov | Cveta daughter of Milko |
hamlet (nfb2-slavic-hamlet-0, 1 cards), old | new
| Denis Petrov | Iziaslav Melnikov |
village (nfb2-slavic-village-0, 12 cards), old | new
| Vaclav Frolov | Mikhail Bondarev |
| Ivo Kiselev | Vadim Ostromirov |
| Olivija Fedorov | Eva Bondareva |
| Yuri Kovalev | Mstislav Vasilkov |
| Slavica Denisov | Milusha Grigoryeva |
| Oleg Gusev | Aleksander Vasilyev |
| Eva Kovalev | Ekaterina Golubeva |
| Gordanka Golubev | Agafia Askoldova |
| Stoycho Pavlov | Ostromir the Cooper |
| Evgeny Novikov | Danilo Volodarev |
town (nfb2-slavic-town-0, 16 cards), old | new
| Ivo Kozlov | Stoycho Jovanović |
| Dalibor Orlov | Slobodan Petrović |
| Milko Stepanov | Panayot Matić |
| Boleslav Loginov | Panayot Đurić |
| Natasha Komarov | Olivija daughter of Stoycho |
| Ivana Lazarev | Ivana daughter of Uroš |
| Eva Medvedev | Milena daughter of Milko |
| Dubravka Kudryavtsev | Radmila daughter of Uglješa |
| Vera Denisov | Elica daughter of Velko |
| Teodora Sokolov | Nataša daughter of Slobodan |
city (nfb2-slavic-city-0, 55 cards), old | new
| Fedor Obradović | Boris Evgenyev |
| Ivana Ilić | Malfrida Rurikova |
| Veronika Fedorov | Daria Tihomirskaya |
| Slavica Grbić | Galina Vadimova |
| Orlin Saveliev | Sviatoslav Aleksandrov |
| Sonya Kozlov | Rogneda Vasilkova |
| Wojciech Komarov | Bogdan Sveneldov |
| Anna Saveliev | Sofia Rurikova |
| Jelena Medvedev | Anastasia Lipodvorskaya |
| Pavel Vinogradov | Vadim Goncharov |
metropolis (nfb2-slavic-metropolis-0, 77 cards), old | new
| Aneta Nikolayev | Malusha Plotnikova |
| Yaroslava Matić | Fevronia Kudryavtseva |
| Darya Bogdanov | Tatiana Kiseleva |
| Viktoriya Hadžić | Sofia Sviatoslavova |
| Xeno Đorđević | Bogdan Kovalev |
| Oleg Titov | Onfim Rurikov |
| Jagoda Tarasov | Yaroslava Zavidova |
| Uroš Aleksandrov | Rurik Bykov |
| Oksana Stepanov | Ksenia Mikhailova |
| Gleb Aleksandrov | Bogdan Sveneldov |

## SIGNED BY THE SEAT (N-96) (NAME FORMS B 2)

| file | old | new | cause |
|---|---|---|---|
| `nameParts.test.js` parity arm | "Bé" of "Bé Bhinn O'Brien" | "Bé Bhinn" | SIGNED BY THE CHAIR (N-138 point 4 (b)); listed here for the merger |
| the Slavic-inspired given names (b) | | the entries `PEOPLES.tsv` marks Rus' or South Slavs with no mark or "common to the Slavs" | the predecessor's reading of "own" in the same form |
| the West Slavs' names (b) | drawn in the East block (N-28 point 3 (l), before the count) | out: neither block's people | the newer rule, a row drawn only from its people's own (N-122 and after) |
| the spellings (b) | Kseniya, Uljana, Darya | Ksenia, Ulyana; Darya out (Daria stands) | the second reading's one convention, "-ia" |
| the South block's "-ić" (b) | the count marks them "a family name fixed in a later age" | kept, as fathers' names already made | N-28 point 3 (g) rules them so; read strictly no South form could be built |
| the nicknames (b) | the list's 59 Rus' family names | 22 read as a nickname's; Romanov, Vinogradov, Kovalyov out, Zhukova folded | the measure's DATA line; the rest are fathers' names, made by the table instead |
| the founders' houses (b) | | the nicknames less Morozov and Orlov | N-28 point 3 (c), never a real house's |
| the trades' sons (b) | the measure's seven authored | five admitted by this seat's search; Kozhevnikov, Tkachev out | N-138 point 4 (a) (ii)'s rule in the same form: recall proposes, only search admits |
| the princely "-sky" (b) | | the Rus' "-o" prefixes by "gorod", "mir", "dvor"; "grad", "pol" and "Miro" out | "grad" the South's; "pol" another culture's; "Miromirsky" twice one word |
| the South block's trade (b) | | no inherited trade; the trade's share to the father's "-ić" where the card's face has no trade | the trade's "-ov" is the East's; the list's "-ić" names are fathers' names |
| the South block's ruler (b) | | a great house's "-ić" (the table's SL5 is the East's) | the cheaper of two readings: N-28 point 3 (g) names a great house and no ruler's form |
| the servant, the bishop (b) | | the servant the middling row; the bishop of the high, a quarter of a house | the predecessor's readings in the same form |
| a card with no birth handed (b) | | the East block | the larger block; every seam of a birth hands it today |
| the guard of one name alone (b) | | shorter than four letters, and Marina, Vera, Petra (English words) | the other rows' guard in the same form |
| the mark (b) | "the Younger" on about one man in fifty | at every standing that bears a second part | N-28 point 3 (j); the table names no standing |
| `holderTitleForms` KEEP r2r-village-2 | "Boris Bykov" | "Gavril Nikolayev" | the same card by id, its name moved by the row alone (N-96 (a)) |
| `holderTitleForms` MOVE r2r-hamlet-1, r2r-village-2 | "Alexei Volkov", "Cveta Klimov" | "Egor Tverdislavov", "Raisa Sviatopolkova" | the same cards by id |
| `bar3PeopleTies` KEEP | r2r-hamlet-26, r2r-hamlet-21 | r2r-hamlet-58, r2r-hamlet-25 | re-picked by the rows' own predicate, as N-127 point 2 (d) signed their siblings; the chair may overrule |
| the order of the work (b) | the row's moved pins re-aimed before its push | the row pushed (`f7e514af8`) with one moved pin named, re-aimed in the next commit | the owner's line may fall inside the sitting: what is not pushed is lost |
| `bar3People2Rows` r2s-mass_migration-thorp-2 | "Kateryna Kozlov kept Ivana Sidorov's name out of a scandal" | "Irina Tarasova borrowed Ksenia Bondareva's good name to win a post" | the same tie, another line of its pool, the premise held in its town (as NAME FORMS BUILD 9's r2r-village-29) |

## THE CLOSE (NAME FORMS B 2)

CLOSED before its line by its own estimate (about 245,000 of 300,000), after unit 2: the Greek-inspired row cannot close whole
within it. PUSHED: unit 1 (`73247abbc`); unit 2 (i) (`81fca1b73`), (ii) (`f7e514af8`) and the last pin with this STATE. Nothing is
signed for the owner: the goldens and manifests red at the base stay red by the same cases (the join's one signing).

## FOR THE ONE WHO MERGES THE TWO LANES (start file (d)), current at this push

FILES OUTSIDE DOCS CHANGED ON THIS LANE (NAME FORMS B 1 and 2): `src/data/people/nameFormPoolsCeltic.js` (new, this lane's
own); `src/data/people/nameFormRows.js`; `src/data/people/nameForms.js`; `src/data/people/nameParts.js`;
`src/generators/people/nameMaker.js`; `src/generators/people/representatives.js`; `src/generators/people/castPowers.js`;
`tests/generators/people/nameRowsCeltic.test.js` (new, own); `tests/data/people/nameParts.test.js`;
`tests/generators/people/holderTitleForms.test.js`; `tests/lint/namesInSentences.walker.test.js`;
`src/data/people/nameFormPoolsSlavic.js` and `tests/generators/people/nameRowsSlavic.test.js` (new, this lane's own).
HUNKS IN FILES THE OTHER LANE MAY CHANGE: NAME FORMS B 1's, in its section above, stand; and NAME FORMS B 2's:
- `nameFormRows.js`: the import of `SLAVIC_ENDINGS, SLAVIC_POOLS` beside the Celtic one; `FormKind` adds `ruler`;
  `FormColumns` `woman` adds `'table'` and its two lines of comment; `NameFormRow` adds `blocks` and `houseAlone`; the block
  `SLAVIC_WOMAN_OF` to `SLAVIC` before "THE ROWS, BY CULTURE"; `NAME_FORM_ROWS` takes `slavic: SLAVIC`. The other lane's rows
  sit in the same places: keep both.
- `nameMaker.js`: `rowOfTown` after `pickAt`; `withTableWoman` before `withDaughtersForm`; in `seatsFor`, `rowOfTown`, `formed`,
  `founders` and the per-power `all`; in `secondOf`, the father's `pool` (a South woman's) and the `ruler` case; in `makeName`,
  `rowOfTown` for `rows[input.culture]`, `fold` and the two lines that read it, `womans` with the `'table'` branch, and the
  house-alone skip in the loop. If the other lane changes these lines, keep both: each of mine is a no-op on a row that does
  not ask for it.
- `nameForms.js`: the `slavic` declarations take "daughter of" and "the".
- `tests/data/people/nameParts.test.js`: the new case reads every row's pools, the Slavic-inspired's too (no given name of
  two words there).
- `tests/generators/bar3PeopleTies.test.js`, `tests/generators/bar3People2Rows.test.js`,
  `tests/generators/people/holderTitleForms.test.js`: the pins of the list below, each with its comment.
- `nameParts.js`: rule 6's sentence in the header (the given name whole, N-138 point 4 (b)), and its one line
  `out.later = [rest[rest.length - 1], out.given];` with its comment. The other lane takes the same ruling: keep this line.
- `nameParts.test.js`: two imports (`makeName`, `NAME_FORM_ROWS`); `DECLARED_TWO_WORDS` and the describe "a given name of two
  words is read whole" before "a name of today's shape"; in the parity loop, `todays` and the two `expect` lines that read it.
  If the other lane adds a row whose pools hold a given name of two words, that row must declare it in `nameForms.js`
  `compoundGiven`, or the new case reds.
PINS BOTH LANES MAY MOVE (each made again on the merged tree): `holderTitleForms` KEEP r2r-city-1 (NAME FORMS B 1) and KEEP
r2r-village-2, MOVE r2r-hamlet-1 and r2r-village-2 (NAME FORMS B 2, the same cards renamed); `bar3PeopleTies` KEEP
r2r-hamlet-26 to r2r-hamlet-58 (a Steppe-inspired town: the other lane's Steppe-inspired row will move it again) and KEEP
r2r-hamlet-21 to r2r-hamlet-25 (Germanic-inspired); `bar3People2Rows` r2s-mass_migration-thorp-2, the same tie's other line.
`personRenameReachesSentences` C dp-metropolis-10, which the other lane's STATE names as resting on a Slavic-inspired town, is
GREEN on this lane's tree. Ruling (b)'s parity pin is the chair's, one form on both lanes.

## RESUME PLAN (NAME FORMS B 2's, current: a successor on another account starts here alone)

Read COMMON, the start file B-2 (and by its pointer B-1 and the files it names), this STATE whole, the other lane's newest STATE
part (`git show origin/lane/name-forms-build-2026-12-13:docs/chair/2026-12-13/nineteenth/name-forms-build/STATE.md`) and every
chair entry newer than N-138 naming this lane. Remake scratch: a base worktree at the lane's tip outside the repository; the
births probe (plain node: import the tree's `generateSettlementPipeline`, `birthConfig` and `loadGenerationLawPayloads` from
`src/domain/density/densityCreateBoundary.js`, `DEFAULT_CONFIG` from `src/store/configSlice.js`, `censusPlan` and `configOf`
from `tests/components/pageCensusWalk.shared.mjs`; the census's `r2` 720 and five fresh a culture and size with `cfg.culture`
set; call `generateSettlementPipeline(cfg, null, { seed })`; a sha256 of every string of each record, base beside tree).
1. UNIT 1, RULING (b), IS BUILT AND PUSHED (`73247abbc`).
2. THE SLAVIC-INSPIRED ROW, in two pushes: (i) its pools and table as data with their guard, read by nothing: PUSHED
   (`81fca1b73`); (ii) the row wired: PUSHED (`f7e514af8`), its four moved pins re-aimed (the last in the commit after). The named
   files are 51 (NAME FORMS BUILD 4's 45, `nameSeatsByBirth`, `doorFormsWithheld`, `familyNameOfForms`, `namingSignedSwaps`,
   `nameRowsCeltic`, `nameRowsSlavic`): run on the tree, then at the base only the files red on the tree.
3. NEXT: THE GREEK-INSPIRED ROW, NOT BEGUN (N-29 point 4 read: one age, the polis; the free "X son of Y", "X daughter of Y";
   "X of <city>" for a home elsewhere; no form implies nobility, the office does; the great kindred's name NOT BUILT until an
   entry says the check has read it; no trade form, its weight to the father's; one name alone by N-18 point 3 (c); no mark of a
   generation; the builder tables the weights in its push message). Read also N-34 point 4, row GR-K2 at `0fba2221f8d3`, and
   the guard's rows (N-124 point 5 (b), N-41 point 7 (e)'s seven whole names), and `PEOPLES.tsv` for greek. In two pushes as
   the Slavic-inspired: (i) the pools as data with their guard, read by nothing; (ii) the row wired. The maker's
   `woman: 'table'`, `rowOfTown` and `womanFathers` may serve; "son of", "daughter of", "of" and "the" are declared already.
4. Never the Norse- or the Latin-inspired rows, the strays' unit, one people a town, or the culture to be made two.

# NAME FORMS B 3: STATE, CARRIED ON

A builder seat of the nineteenth chair, seated on its predecessor's start file (N-139 point 6 (b)) at 12:38 UTC on 2026-12-14,
the order typed in its seating message: ONE ROW, THE GREEK-INSPIRED, IN TWO PUSHES. Its lane read by name at
`ee181fa7e6d59e8e4756b7861b6b26a7188d587f`, equal to the checkout. COMMON at the record's `9b404b6abe27` read whole; start file
`prompts/START-NAME-FORMS-B-2.txt` read whole, its sha256 `4dad2d52...0da4` matched. Read: this STATE's NAME FORMS B 2 part and
its RESUME PLAN; N-29 point 4, N-34 point 4, N-41 point 7, N-43 point 10 (by `lists-check/FOR-THE-BUILDER.md` at `f91673f4037f`),
N-124 point 5, N-18 point 3 (c), N-139 and N-140 point 6; NAME FORMS MEASURE 1's Greek-inspired section (`REPORT.md` lines 632 to
695 on `lane/name-forms-measure-2026-12-13`); GR-K2 (`name-forms-check/REPORT.md` at `0fba2221f8d3`).

## STEP 1, THE BASE

`npm ci` exit 0. The base figures are NAME FORMS B 2's close (N-96 (d)): ratchet 167, strict domain 1113, lint 0. A base worktree
at `ee181fa7e` outside the repository, `node_modules` linked.

## UNIT 3, THE GREEK-INSPIRED ROW: (i) ITS POOLS AND TABLE AS DATA, READ BY NOTHING

FILES: NEW `src/data/people/nameFormPoolsGreek.js` (nothing imports it at this push: no birth moves; no import under `src`
changes, so the edge guard is not owed); NEW `tests/generators/people/nameRowsGreek.test.js` (6 cases, its guard).
THE POOLS:
- THE MEN'S GIVEN NAMES 89: the culture's list as the lists' readers' table stands signed and built (N-41 point 7 (a) to (d):
  72 swaps, 17 standing), whole and in its order.
- THE WOMEN'S GIVEN NAMES 76: the culture's list as signed (N-43 point 10) WITHOUT ITS SIX NOT FOUND CELLS, which the chair left
  standing in the list (Drosida, Melane, Melanthi, Sophia, Xenodoche, Zosime): no search admitted them (N-138 point 4 (ii)); they
  stay in the culture's list, which this lane does not change.
- THE GUARD'S ROWS, NEVER DRAWN ALONE: the men's 27 (N-41 point 7 (e)), the women's 22 (N-43 point 10 (d)), each in its pool.
- THE KINDREDS 20: GR-K2's founders with the kindred as printed after "of the" (N-34 point 4); the founder never prints.
- THE WEIGHTS, TABLED (N-29 point 4 (g)): sovereign and noble the kindred (the father's form, then "of the" and the kindred);
  servant, high, bishop, middling father 80 and a home elsewhere 20 (the measure's 65 and 20 with the trade's 15 gone to the
  father); countryfolk father 90, a home elsewhere 10 (80, 10, the trade's 10 to the father); one name alone by N-18 point 3
  (c)'s shares (thorp and hamlet a half, village a third, town a fifth, city and metropolis a tenth), the countryfolk alone.
RED FIRST: the guard is new with its file (red at the base: no file; 6 of 6 green on the tree). ONE PLANT: "Sophia" (a NOT
FOUND cell) set at the end of the women's pool, and by the same line pattern at the end of the women's guard row, reds 2 (the
women's pool and the guard's rows); taken out, the pools' sha256 `c9a55dad139d1933` before and after. Lint 0 on both files.
THE SHORTFALL (N-115's bar, 70 given names a sex): none. Men 89, women 76. LISTED, LEFT OUT: the six women above.

## SIGNED BY THE SEAT (N-96) (NAME FORMS B 3)

- N-96 (b), two honest readings, the cheaper taken: THE SIX NOT FOUND WOMEN LEAVE THE ROW'S POOL (the list keeps them) rather
  than enter it unsearched; the pool still meets the bar.
- N-96 (b): THE KINDRED IS THE NOBLE STANDING'S AND THE SOVEREIGN'S ALONE, the high none (N-29 point 4 (c) "for the houses of
  the noble standing alone"; the measure's "+25" for a great house's younger child was the house's name, which left by (a)).
- N-96 (b): THE SERVANT AND THE BISHOP TAKE THE MIDDLING'S WEIGHTS (the measure tabled no row of their own).

## NAMED, NOT BUILT

- `nameForms.js` declares for `greek` the mark "the Younger" and the particle "the" (a byname). N-29 point 4 (d) and (f) take
  the trade's form and the mark of a generation out: the row wired must ask for neither (marks `[]`, no `tradeOwn`). The
  declarations themselves may stay (they are what the reader of a name's parts reads); the one who wires decides, listed.
- GR2's city: "by rule from the culture's own town halves" (the measure; N-29 point 4 (b)). The halves are the culture's
  `settlementPrefixes` and `settlementSuffixes` as LISTS CHECK 2 signed them; no city pool is tabled here: the row wired draws
  one prefix and one suffix, a town's name other than the card's own town.

UNIT 3 (i) PUSHED: the commit of this STATE (the hook's three gates).

## FOR THE ONE WHO MERGES THE LANES, NAME FORMS B 3's

NEW FILES, this lane's own: `src/data/people/nameFormPoolsGreek.js`, `tests/generators/people/nameRowsGreek.test.js`. No hunk
in a shared file at this push.

## RESUME PLAN (NAME FORMS B 3's, current: a successor on another account starts here alone)

Read COMMON, the start file B-2 (and by its pointer B-1 and the files it names), this STATE's NAME FORMS B 2 and B 3 parts whole,
the other name forms lanes' newest STATE parts, and every chair entry newer than N-140 naming this lane. Remake scratch as NAME
FORMS B 2's RESUME PLAN says (a base worktree at the lane's tip outside the repository; the births probe, plain node).
1. UNITS 1 AND 2 (NAME FORMS B 2) ARE BUILT AND PUSHED. UNIT 3 (i), THE GREEK-INSPIRED POOLS AS DATA, IS PUSHED.
2. NEXT, FIRST: UNIT 3 (ii), THE GREEK-INSPIRED ROW WIRED INTO THE MAKER, NOT BEGUN. One push, whole or not at all:
   - `nameFormRows.js`: a `GREEK` row reading `GREEK_POOLS` and `GREEK_WEIGHTS` (`standings`, `alone`); forms `alone`, `father`
     (particle "son of", a woman's "daughter of", the father's given name from the men's pool; `later: 'given'`), `origin` ("of"
     and a city made from the culture's own halves, never the card's own town; `later: 'given'`), and the kindred (the father's
     form, then "of the" and a kindred of `GREEK_KINDREDS`, one per noble power, the sovereign too, no number); `marks: []`;
     no `tradeOwn`, no `house`; `NAME_FORM_ROWS` takes `greek: GREEK`. Check whether the maker can print a second part of two
     particles ("Kallias son of Hipponikos of the Sostratids"); if it cannot, the smallest change, and the reader of a name's
     parts must read it back (the family's reader: the kindred, not the father).
   - THE GUARANTEE, red first, in `nameRowsGreek.test.js` as `nameRowsSlavic.test.js` has it: the given name the pool's own; a
     woman's "daughter of"; no name in `GREEK_NEVER_ALONE` ever drawn alone; one name alone the countryfolk's alone by the shares;
     the kindred the noble's and the sovereign's alone; no trade form, no house, no mark; every name read back through the one
     reader of a name's parts and the family's reader; plants.
   - The births probe, base beside tree: the other cultures' births byte for byte; the Greek-inspired births move by the row
     alone; ten people a tier old beside new for the owner; the moved pins re-aimed and listed (N-96 (a)), the named files (NAME
     FORMS B 2's 51 and `nameRowsGreek`) run on the tree, at the base only those red on the tree.
3. Never the Norse- or the Latin-inspired rows, the strays' unit, one people a town, or the culture to be made two.

# NAME FORMS B 4: STATE, CARRIED ON

A builder seat of the twentieth chair (session_01ACmDYYYmz4JBoaSY4q4gBe), the successor of NAME FORMS B 3 by pointer, seated
16:00 UTC on 2026-12-14 on another account. Its lane read by name at `84dbb44458883bfb4c778cbf35381376674ddb3e`, equal to the
checkout. COMMON-TWENTIETH at the record's `b00f8b576b8a` read whole; start file `prompts/START-NAME-FORMS-B-4.txt`, its sha256
`b14f2f9b...11d8` matched. Read: the start file B-2 by its pointer, this STATE's NAME FORMS B 2 and B 3 parts and the RESUME PLAN,
N-77, N-132, N-137 point 3, N-141 point 4, N-143 point 6 (d) and 7 (d), T-1.

## STEP 1, THE BASE (by message at 16:08 UTC, asking nothing)

`npm ci` exit 0. The base figures are NAME FORMS B 3's close (COMMON point 16 (d)): ratchet 167, strict domain 1113, lint 0. A base
worktree at `84dbb4445` outside the repository, `node_modules` linked.

## UNIT 3 (ii), THE GREEK-INSPIRED ROW WIRED INTO THE MAKER

THE ROW (`nameFormRows.js` `GREEK`, reading `GREEK_POOLS` and `GREEK_WEIGHTS` as NAME FORMS B 3 tabled them, read by the chair and
standing): GR1 "X son of Y", a woman "X daughter of Y", the father's given name of the men's pool; GR2 "X of <city>", the city one
prefix and one suffix of the culture's own town halves (`NAMING_DATA.greek.settlementPrefixes` and `settlementSuffixes`), never the
card's own town; THE KINDRED, the father's form then "of the" and a kindred ("Kallias son of Hipponikos of the Sostratids"), the
noble's and the sovereign's alone, one per noble power (a house's form whose seat is the kindred: `seatPrefixes` the twenty
kindreds, `seatEndings` ['']). No trade's form, no other house, no mark, no number. One name alone by N-18 point 3 (c)'s shares, the
countryfolk alone; the guard's rows (`GREEK_NEVER_ALONE`, 49 names) and any name shorter than four letters never alone. A later
mention prints the given name alone.
THE MAKER (`nameMaker.js`), two hunks, each a no-op on every other row: the origin prints the place itself where the pools say
`originBare` (the others keep their "-er"); a house's column with a particle bears the father's form before the house (no other
row's house column has a particle).
THE ONE READER OF A NAME'S PARTS (`nameParts.js`), FOR THE CHAIR'S LINE BY LINE READ (N-141 point 4 (d)): header lines 13 and 14
(rule 5's sentence); line 99 (rule 5 passes over a particle declared `after`); lines 105 to 114 (rule 5a: inside a father's second
part, a particle declared `after: 'father'` opens the house: `reads` 'house', `particle` 'of the', `second` the kindred; `later`
stays the father's form's, the given name alone). `nameForms.js`: the type's `after?: 'father'` (line 20), its sentence (line 12),
and for `greek` the particle `{ words: 'of the', reads: 'house', plain: true, after: 'father' }` (lines 72 and 73). WHY `after`:
declared plainly, "of the" was read at the head of a second part and moved the Norse case "Grim of the Fjords" (a place) to a
house; that red is cured by it, and a plant (rule 5 reading the `after` particle again) reds it.

RED FIRST (`nameRowsGreek.test.js`, 4 new cases, 10 in all): 4 of 4 red at `84dbb4445`, 10 of 10 on the tree. THE CASES: the given
name the pool's own, "son of" and "daughter of" with a father of the men's pool, "of" and a city of the halves never the card's
own town; no guarded name alone, one name alone the countryfolk's by the tier's share; the kindred "X son of Y of the Z", the
noble's and the sovereign's alone, one per noble power, no trade, house or mark on any other; every name read back (the given
name; `familyNameOf` the father for the father's form, none for a city, THE KINDRED for the kindred's; `laterMentionWords` the
given name alone, and for one name alone none: the name itself prints). FIVE PLANTS, each red and taken out, sha256 equal before
and after: rule 5a off (2 red; `nameParts.js` `e84af0682e65beef` at that step); `originBare` off (1; `nameMaker.js`
`61975c1dc9afc46a`); the father's form before the house off (2; the same); the guard's rows emptied (1; `nameFormRows.js`
`974a849261b2ff59`); rule 5 reading the `after` particle (1, `nameParts.test.js` "Grim of the Fjords"; `nameParts.js`
`2666c314de0e6eb2`, its final form).

THE PROOFS BY EXECUTION (the births probe, plain node, base `84dbb4445` beside the tree: the census's banked 720 and five fresh a
culture and size, 1,050 births, 4,006,067 strings):
- EVERY OTHER CULTURE'S BIRTHS STAY BYTE FOR BYTE, 953 of 953 (each banked birth's culture read from its record's
  `config.culture`). EVERY GREEK-INSPIRED BIRTH MOVES, 97 of 97, each with the same count of cards; 18,441 strings move.
- Of the 97: 3,133 cards: a given name not the row's own 0; a whole name twice in a town 0; a guarded name alone 0. THE FORMS
  read back: "son of" 1,263, "daughter of" 1,201, "of" a city 570, one name alone 71, the kindred 28 (every town's kindreds
  distinct).
- The tree re-probed after the reader's `after` cure: 1,050 of 1,050 births equal to the first tree probe.
THE EDGE GUARD (N-120 point 2 (b)) by name: 2 of 3 red at the base and the same 2 on the tree, the same four edges: NO EDGE ADDED
(`nameFormRows.js` now imports `nameFormPoolsGreek.js` and `namingData.js`, inside the data).

THE NAMED FILES (53: NAME FORMS BUILD 4's 45, `nameSeatsByBirth`, `doorFormsWithheld`, `familyNameOfForms`,
`namingSignedSwaps`, `nameRowsCeltic`, `nameRowsSlavic`, `nameRowsGreek`, `storedTitleHonorific127`) ON THE TREE before the cures:
16 files, 42 cases red; AT THE BASE the 16 files: 38 cases red. THE ROW MOVED 4 CASES, cured; after them the tree's reds are the
base's 38, case for case:
- `nameParts.test.js` "Grim of the Fjords": this seat's own declaration, cured in the reader (above), not a born name.
- `bar3People2Rows` r2r-city-3 (a Greek-inspired town): the same card (the city's luxury merchant, the 43rd card) renamed by the
  row: RE-PINNED, "Xenodoche Kataphloron" to "Theodora of Filopchorio" (N-96 (a)).
- `personRenameAiCopyBar` K12-S15's floor after the lost card: 181 people, was more than 200: FALLS TO 150 (N-132 point 2 (a),
  signed by the chair in advance within its bound).
- `personRenameHeldForms` C dp-city-15 (Makrokastro, a Greek-inspired town): no namesake holds the college master's base any more:
  THE RECORD AS SAVED BEFORE THE ROW (N-137 point 3 (a), N-141 point 4 (e) (1)), `savedBeforeGreekCity15`: the five cards' names,
  the three ties' lines and the prominent tie of the birth at `84dbb4445`, written from that birth's own record (the same ids,
  types and ends); the assertions unchanged.
FIGURES THAT MOVE INSIDE CASES RED AT THE BASE (held red by the same case, as NAME FORMS B 1 and B 2 held them; made again on the
merged tree): `personRenameAiCopyBar` and `personRenameAiCopyServerBar` "the 245": 214 at the base, 185 on the tree;
`personRenameAiCopyServerBar` the put-back "244": 213 to 184; `goalSentencesOnceInTown` (u) holdings moved: hamlet 51 to 56, town
204 to 208, city 336 to 343, metropolis 931 to 934. The goldens and the manifests red by the same cases.
GATES: lint 0 errors on the changed files. THE FIRST PUSH WAS REFUSED BY THE HOOK'S RATCHET (16:54 UTC, by its log's time): `nameFormPoolsGreek.js`
line 67, a type error latent while nothing read the file (the kindreds' JSDoc cast with no step through `unknown`, TS2352). CURED by
that step alone, no value moved (N-77 point 2 (a): a defect of a form, the cheapest honest move); the ratchet 167 of 167 again, the
row's file 10 of 10; the push made again.

## WORDS A VISITOR WILL READ (COMMON point 9; the owner's to strike): TEN PEOPLE A TIER, old beside new

The first Greek-inspired fresh birth of each tier (a thorp has one card, a hamlet one); the first ten cards, old | new. In plain
words: the free are named by their father ("son of", "daughter of"), about one in six by the city they came from ("of"), a few
countryfolk by one name alone, and the lords and the ruler by father and kindred ("of the Hipponicids").

thorp (nfb4-greek-thorp-0, 1 cards), old | new
| Lysimache Angelos | Timandra daughter of Xenophon |
hamlet (nfb4-greek-hamlet-0, 1 cards), old | new
| Herpyllis Botaneiates | Mnesarete |
village (nfb4-greek-village-0, 6 cards), old | new
| Pheretime Exazenos | Plangon daughter of Meletos |
| Eukrates Argyros | Andronikos son of Tolmides |
| Axiothea Comnenus | Phrasikleia daughter of Lykon |
| Sophia Chortasmenos | Nikarete daughter of Thrasyllos |
| Aristokleia Kamytzes | Myia daughter of Charmides |
| Kleonike Gabalas | Pythias |
town (nfb4-greek-town-0, 24 cards), old | new
| Dionysios Komnenos | Lysimachos son of Kallias |
| Demainete Kyriadotes | Theano daughter of Ariston of the Hipponicids |
| Hipparchia Alexios | Chrysis daughter of Kephalos |
| Periktione Chrysoberges | Lastheneia of Achilpolis |
| Sophanes Niketas | Aristoteles son of Agathon |
| Kleitophon Gregoraios | Nikomachos son of Leokrates |
| Kallippe Melas | Theodosia daughter of Pythodoros |
| Nikomachos Bryennios | Hermippos son of Ameinias |
| Leontios Kamytzes | Glaukon son of Gylippos |
| Aristokleia Melas | Philinna daughter of Kallistratos |
city (nfb4-greek-city-0, 58 cards), old | new
| Theano Angelos | Pythias daughter of Aristokles |
| Akoumenos Kontostephanos | Hierotheos son of Leontios |
| Aristarchos Makrembolites | Dionysios of Gerasrema |
| Dexileos Skleros | Androtion son of Androkles |
| Glaukon Kantakouzenos | Kynegeiros son of Ariston |
| Bacchis Skleraina | Plangon daughter of Thrasyboulos |
| Hippokrates Bryennios | Demetrios son of Lykon |
| Sophia Mosele | Kleis daughter of Philon |
| Androtion Alexios | Aristarchos son of Nikolaos |
| Apollodoros Nikerites | Diogenes son of Eryximachos |
metropolis (nfb4-greek-metropolis-0, 80 cards), old | new
| Theano Zonoras | Stratonike daughter of Ameinias |
| Archippe Laskaris | Kleoboulina daughter of Lamachos |
| Mnesarete Exazenos | Melitta daughter of Hermippos |
| Kriton Kontostephanos | Glaukon son of Aristarchos |
| Eirene Muzalon | Chrysis of Anotion |
| Sophanes Limniotes | Diodotos son of Aristoteles |
| Pythodoros Skleraina | Kephalos son of Eukrates |
| Kynegeiros Palaiologos | Hippokrates son of Nikolaos |
| Pythionike Laskaris | Kleoboule daughter of Hermippos |
| Deinomache Photeinopoulos | Ladike daughter of Kriton |

## THE CLOSE (NAME FORMS B 4)

PUSHED at 16:59 UTC: `25e5e4d86` (the row wired, its cures, STATE) and `bf64ce32c` (the pools' cast), by the hook's three gates:
ratchet 167 of 167, strict domain 1113 of 1113, lint 0 errors (40 warnings); then this STATE's close alone. Nothing is signed for
the owner: the goldens and manifests red at the base stay red by the same cases (the join's one signing). Closed well inside its
line, by its own estimate of about 185,000 of 300,000.

## SIGNED BY THE SEAT (N-96) (NAME FORMS B 4)

| file | old | new | cause |
|---|---|---|---|
| `bar3People2Rows` r2r-city-3 | "Xenodoche Kataphloron" | "Theodora of Filopchorio" | the same card renamed by the row alone (N-96 (a)) |
| `personRenameAiCopyBar` K12-S15 floor | more than 200 | more than 150 (181) | N-132 point 2 (a), the chair's in advance, within its bound |
| `personRenameHeldForms` C dp-city-15 | the birth | the birth as saved before the row | N-137 point 3 (a): the record's source moves, the assertions do not |
| the kindred's form (b) | | a house's form keyed `kindred`, its seat the kindred; the father's form before it | the cheaper of two readings: the maker's seats give one per power already |
| the kindred's later mention (b) | | the given name alone; the family the kindred | the father's form leads the name (N-29 point 4 (b)); "Sostratids" names no one person |
| "of the" in the reader (b) | | declared `after: 'father'`, read only inside a father's second part | declared plainly it misread "Grim of the Fjords" |
| the father's pool (b) | | the men's whole pool, the guard's rows too | a father's name is never a name alone (N-41 point 7 (e) guards the name alone) |
| the counts red at the base (b) | | held red by the same case, their figures listed | as NAME FORMS B 1 and B 2 held them |
| `nameForms.js` greek "the Younger", "the" (b) | | left declared, never asked by the row | NAME FORMS B 3 left it to the one who wires: no reading moves |

## NAMED, NOT BUILT

- THE TOWN HALVES the city of GR2 is made from are the culture's list as it stands: it holds "burg" and the later empire's "Agios",
  "Agii", "Hagio" and "Ioanno", so a person may be "of Hagiopolis" or "of Neaburg" (the town itself may bear such a name today).
  The lists are the cultures' builder's; one line here.
- NAME FORMS B 2's: a later mention's check that no other person of the sentence bears the same word compares one word.

## FOR THE ONE WHO MERGES THE LANES, NAME FORMS B 4's (NAME FORMS B 2's and B 3's sections above stand)

FILES OUTSIDE DOCS CHANGED BY THIS UNIT: `src/data/people/nameFormRows.js`; `src/data/people/nameFormPoolsGreek.js` (this lane's own: the cast's one step); `src/data/people/nameForms.js`;
`src/data/people/nameParts.js`; `src/generators/people/nameMaker.js`; `tests/generators/people/nameRowsGreek.test.js` (this lane's
own); `tests/generators/bar3People2Rows.test.js`; `tests/store/personRenameAiCopyBar.test.js`;
`tests/store/personRenameHeldForms.test.js`.
HUNKS IN FILES THE OTHER LANES MAY CHANGE:
- `nameFormRows.js`: two imports (`nameFormPoolsGreek.js`, `namingData.js`) after the Slavic one; the block `GREEK` before "THE
  ROWS, BY CULTURE"; `NAME_FORM_ROWS` takes `greek: GREEK`. Keep every lane's rows.
- `nameMaker.js`: in `secondOf`'s origin, `p.originBare ? place :` and its comment line; in `makeName`'s house branch, `sired` and
  `named` with their two comment lines. Each is a no-op on a row that does not ask for it: keep both lanes'.
- `nameForms.js`: the `NameParticle` type's `after?: 'father'`, its sentence in the header, and the greek "of the" with its comment.
- `nameParts.js`: rule 5's sentence; rule 5's `if (p.after) return false;`; rule 5a (ten lines). The third lane's declared
  leading part (N-141 point 4 (d)) touches the same function: keep both.
- `bar3People2Rows` r2r-city-3, `personRenameAiCopyBar` the floor, `personRenameHeldForms` `savedBeforeGreekCity15`: made again on
  the merged tree; the other lane fell the same floor to 150 in the same form (186 there).

## RESUME PLAN (NAME FORMS B 4's, current: a successor on another account starts here alone)

Read COMMON-TWENTIETH, the start file B-4 (and by its pointer B-2 and what it names), this STATE's B 2, B 3 and B 4 parts, and every
chair entry newer than T-1 naming this lane. Remake scratch as NAME FORMS B 2's RESUME PLAN says (a base worktree at the lane's tip
outside the repository; the births probe, plain node; a banked birth's culture is its record's `config.culture`).
1. UNITS 1 AND 2 (NAME FORMS B 2), UNIT 3 (i) (NAME FORMS B 3) AND UNIT 3 (ii), THE GREEK-INSPIRED ROW WIRED (NAME FORMS B 4), ARE
   BUILT AND PUSHED. The lane's start-file order is whole.
2. NEXT: only what the chair rules on this close (its read of the reader's hunk, the ten people a tier shown to the owner).
3. Never the Norse- or the Latin-inspired rows, the strays' unit, one people a town, or the culture to be made two.
