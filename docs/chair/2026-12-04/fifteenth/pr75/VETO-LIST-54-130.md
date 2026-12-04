# THE VETO LIST: points 54 to 130 and the close (for pull request #75)

**What this is.** Every line of text a reader of the product can see that is new or changed in points 54 to 130 of the
release line and in its close of 2026-12-04: page sentences, marks, labels, twins, headings, buttons, PDF lines, server
messages, the new words a rule now reads, and the rulings that changed what prints. For each: old → new, where it prints,
how often where the record gives a count, the source (`path :: symbol`, line at the tip) and its status. The owner signed
this list unseen on 2026-12-04 ("your veto list of wordings"); it is written down so that any wording can still be struck.
The list for points 33 to 53 is `docs/chair/2026-11-18/close/VETO-LIST-33-53.md`; points 48 to 70 were first listed in
`docs/chair/2026-11-18/lastclose/VETO-LIST-48-70.md` (re-checked here for 54 to 70).

**How this was checked.** Compiled on 2026-12-04 (20:26 to 21:00 UTC by `date -u`) from the chairs' records
(`docs/chair/2026-11-17/sixth/` to `docs/chair/2026-12-04/fifteenth/` on the branch `lane/chair-2026-11-08` at
ade51b7402), the landing ledger `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`, the owner-veto files of points 127 to 129,
and the hand-backs and STATE files those records name. Eight compilers worked in parallel, one slice each; every quoted
sentence was searched for (`grep -F`) in the release line `lane/close-2026-12-02` at **691ea8fdf4** (its `src/`, and
`supabase/functions/` for server messages).
- **CONFIRMED**: the words (or a slot-free stretch of at least eight of them) were found at 691ea8fdf4.
- **PLAUSIBLE**: the record says so, but the words were not confirmed in code (a rule with no words, a line built from slots,
  a guarantee kept in the database); each row says why.
- A unit of the close BUILT ON A SEAT'S BRANCH but not yet joined to the line is marked so, and was confirmed by grep on
  that branch.
- A sentence a record claimed was printed but which the search did not find is listed in **NOT FOUND AT THE TIP**, with
  where the record claimed it. None was dropped silently and none was quoted from memory.

**Honest counts.** The long chair handoffs (the seventh is 750 KB, the ninth 411 KB, the fourteenth 363 KB) were searched
around each point's landing, not read whole; the ledgers, the owner-veto files, the rulings of points 121 to 130 and the
fifteenth chair's handoff were read whole. Each slice's own statement of what it read whole and what it searched is under
**WHAT WAS READ** at the end. Large new pools (Daily Life, people cards, safety lines, arrival lines, the voices) are listed
line by line where the compiler confirmed each line; where a pool runs to hundreds of versions (the voices of point 126b) it
is counted and sampled, and says so.

**Slots.** `{settlement}`, `{season}` and the like appear as the source writes them; where the source has a code slot
(`${n}`), the row writes `{name}` and says so.

**Security.** Work on what a shared or visitor's page may carry is described here only by what is now guaranteed.

---

## INDEX
- Points 54 to 73 (the sixth chair's last points)
- Points 74 to 88 (the seventh chair; 87 and 88 landed under the eighth)
- Points 89 to 105 (the eighth chair)
- Points 106 to 112 (the ninth chair)
- Points 113 to 120 (the tenth chair)
- Points 121 to 125 (the eleventh and twelfth chairs)
- Points 126 to 130 (the thirteenth and fourteenth chairs)
- The close (the fifteenth chair, 2026-12-04): CL, U and AR units
- NOT FOUND AT THE TIP
- WHAT WAS READ

---

## Points 54 to 73 (the sixth chair's last points)

### How this part was checked (points 54 to 73)

- Every quoted sentence was grepped with `grep -rn -F` at the line's tip, 691ea8fdf4, under `/home/user/line/src`. A line number given below is the line at 691ea8fdf4. Many line numbers have moved since the older list (`docs/chair/2026-11-18/lastclose/VETO-LIST-48-70.md`, read at d1fea7192). Where they differ, the number here is the one at the tip.
- **Slots.** In the desk files (`src/data/dossierStateProse/*.generated.js`) and the goal file, `{settlement}`, `{good}`, `{house}` and `{resource}` are written exactly as the source writes them. In code files a slot is code (`${lawRef}`, `${r.name}`). Where the source puts code in a slot, I write `{name}`-style words and say "code slot".
- **Populations.** "The thirty", "the 150" and "the 720" are the three sets of seeded towns the seats measured. "The 900" is all three together. "The 180" is the thirty and the 150. "The 525" is the reference configurations of the stored golden file. Every count is copied from the hand-back or the older list it is cited to. I made no new count.
- **Record paths.** `bar8/` means `docs/chair/2026-11-17/bar8/`, `faults/` means `docs/chair/2026-11-18/faults/`, `last/` means `docs/chair/2026-11-18/last/` and `lastclose/` means `docs/chair/2026-11-18/lastclose/`. All of these are on the line. "VL48-70" means the older list `lastclose/VETO-LIST-48-70.md`, and its item names (S12, C7, T3, ...) are given so a reader can cross-check. "LANDINGS" means `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`.

---

### Point 54 · J-INCOME-2 (rulings BR26, BR33)
Record: bar8/BAR8-J-INCOME-HANDBACK.md §3 "Lines a reader can see (no new text: every line printed is a line that exists)" (:46-61), §7 (:177-199), §8 (:214-235); VL48-70 A22-A25, C9-C12, T3; LANDINGS row 54. The seat wrote no new words. Every row below is an existing line that now prints in a new place, or a line taken away.

1. **"The fishery here is fished out; the fish sold now is salted and bought in."**
   - Old: in place of the rites line (row 2) wherever every fishery is fished out and salted fish is on the imports.
   - Where: the Economics tab's income share, and the PDF's Economics section. 13 shares of the 720 and 2 of the thirty (e.g. bar0-metropolis-calm-rand-45, bar0-city-wartime-rand-47, r2r-city-35).
   - Kind: RULE (an existing line in a new case).
   - Source: `src/generators/economy/incomeLineSiblings.js :: FISH_BOUGHT_LINE` :66 (the case is chosen at :219).
   - Status: **CONFIRMED**.
2. **"The waters here are worked thin; rites keep the catch coming, and it is landed and sold here."** TAKEN AWAY.
   - Old: printed on 21 shares of the 720 and 3 of the thirty. It now prints nowhere: no writer returns it. The text is still declared in the file, kept on purpose as a "dead line" for the close's list.
   - Kind: LINE taken away (ruling BR33 retired the rule that printed it, BAR4-CORPUS-ECO FS1 (a)).
   - Source: `src/generators/economy/incomeLineSiblings.js :: FISH_RITES_LINE` :69; J-INCOME §7 :74-78 of that section ("A DEAD LINE, NAMED FOR THE CLOSE'S LIST, NOT DELETED").
   - Status: **CONFIRMED** (the declared text is present, and the record says no writer returns it).
3. **"Needed, and not brought in: {goods}."** (code slot: the list of goods). The list now drops a need that a gap row of kind "imported" answers, or that a live house's printed service row deals in ("Livestock auction(s)", "Livestock management"). The failed venture's own material is the exception.
   - Example: "Needed, and not brought in: copper ore." (r2r-metropolis-12; before, "livestock for meat and draft, copper ore."). r2s-under_siege-city-2 loses "iron ore", and r2r-village-47 loses "livestock". r2r-village-47 gets "livestock" back at point 61.
   - Where: the Economics tab's need line, and the PDF's two need lists. 10 need lines of the 720, and 10 of the 150 and the thirty together.
   - Kind: RULE (no new words).
   - Source: the frame is `src/components/new/tabs/EconomicsTab.jsx` :829. The row labels are `src/data/institutionServices.js` :720 ("Livestock auction"), :1090 ("Livestock auctions") and :1279 ("Livestock management").
   - Status: **CONFIRMED** (the frame and the labels; the town's example is the record's).
4. **"Outputs" · "Armed escort"**: the escort chain card fed only by a veteran's lodge now lists "Armed escort" alone.
   - Old: the lodge was also named as the maker of "monster hunting services" and "dungeon clearance".
   - Where: the Economics tab's chain card (e.g. r2r-town-45, r2r-town-50, bar0-town-calm-rand-47), and the PDF's Services row "Veteran's lodge » Armed escort". 7 cards of the 720.
   - Kind: RULE (a word taken off a card).
   - Source: `src/components/new/tabs/EconomicsTab.jsx` :205 ("Outputs"); `src/data/institutionServices.js` :337 ("Armed escort").
   - Status: **CONFIRMED** (the label and the output word).
5. **"Cloth is woven or finished here."** and **"Metal is smelted or worked here."** now print only where a live (not ruined) weaving or fulling house, or a live house that smelts or works metal, stands. Otherwise the share prints no sentence. A ruined forge prints no metal line.
   - Where: the Economics tab's income share, and the PDF (through point 55).
   - Kind: RULE.
   - Source: `src/domain/display/incomeOrdinaryLines.js` :16, :23 (a new shared file that both the tab and the PDF read: VL48-70 A22).
   - Status: **CONFIRMED**.

### Point 55 · PDF-2b
Record: bar8/BAR8-PDF-2-HANDBACK.md :173-221 ("SECOND BRANCH · lane/bar8-pdf-2b"); VL48-70 A26-A28, C10, T5; LANDINGS row 55.

1. **"A row marked short is what its house makes when supplied."** This head line is now left out where the only mark on the page is a failed venture's.
   - Where: the PDF's Services and Institutions chapters. It is gone in 9 towns (e.g. r2r-hamlet-26, r2r-town-13, r2s-wartime-city-3). Of the 720, 154 towns printed it before and 145 after.
   - Kind: LINE taken away (in those towns).
   - Source: `src/domain/display/crisisStoppedRow.js :: SUPPLIED_LINE` :632.
   - Status: **CONFIRMED**.
2. **"Metal is smelted or worked here."** / **"Cloth is woven or finished here."** now print in the PDF's income row.
   - Old: the stored short twin, **"Little metal is worked here while the metal trade is short of what it needs."** / **"Little cloth is made here while the cloth trade is short of what it needs."** (e.g. r2r-town-8, r2r-town-16, r2r-town-20).
   - Where: the PDF's income row, read through point 54's shared file. 95 towns of the 720 (108 shares), 16 of the 150, 3 of the thirty.
   - Kind: RULE (existing lines; the PDF now says what the tab says).
   - Source: `src/domain/display/incomeOrdinaryLines.js` :15, :16, :23, :25.
   - Status: **CONFIRMED**.
3. No wording: the Foundry journal's chain row now reads its own record. The record says "no printed line moves" (VL48-70 A28).

### Point 56 · MARKS-2 (rulings BR16, BR31)
Record: bar8/BAR8-MARKS-2-HANDBACK.md §3 (:45-61; "the page's existing mark words; no new prose") and §6 (:92-130); VL48-70 C13, T6, T8, V8, D2, D3; LANDINGS row 56.

1. **"Curtailed by the siege."** now stands on houses whose bought material the siege cuts: the dyer, the furrier's district, the river boatyard and the mint, and their rows.
   - Where: the house cards and service rows, the PDF and the journal (e.g. "Coin production: Curtailed by the siege. …" in a PDF). Towns: r2s-under_siege-city-2, r2s-under_siege-metropolis-1, r2s-under_siege-town-0, and six more named in §3. The shipyards of two besieged towns are marked too.
   - Kind: MARK (an existing mark, in new houses).
   - Source: `src/domain/display/crisisStoppedRow.js` :113 (the mark); :300 and :341 (the new readings). New table rows: `src/data/crisisDependence.js :: INPUT_IMPORTED_AS` :1579.
   - Status: **CONFIRMED** (the mark's words).
2. **"Short of medicinal herbs."** on the alchemist's shop of r2s-religious_conversion-town-2.
   - Where: that house's card, its Services row and the PDF.
   - Kind: MARK, built from the existing form `Short of ${input}.`.
   - Source: the form is `src/domain/display/crisisStoppedRow.js` :784. The new table row is `src/data/crisisDependence.js :: HOUSE_NEED_INPUT` :1636 (`alchemist_shop: 'herbs'`).
   - Status: **PLAUSIBLE**. The form and the table row are found, but the whole literal is put together at run time, so grep cannot find it.
3. **"Short of iron."**, the forges' scene, and the war hook **"War has taken the iron: the metal suppliers sell to the armies first, …"** are TAKEN AWAY in occupied towns that are not at war. An occupation alone now counts as peace (BR16).
   - Where: every card, row, income-share mark, person card, PDF and journal page of the six occupied towns of the three populations (r2s-occupied-city-1, r2s-occupied-town-3, bar0-town-occupied-rand-27, -31, -35, -46). Those towns print one plot hook fewer ("3 plot hooks available" becomes "2").
   - Kind: MARK, HOOK and SCENE taken away.
   - Source: `src/domain/facts/warIronHook.js :: OCCUPATION_TYPES, ironWarState` :24, :35; the hook's text is `src/generators/economy/foodBalance.js` :827 and `src/generators/economy/outlookHookSiblings.js` :31.
   - Status: **CONFIRMED** for the hook's words. "Short of iron." is built from the form at crisisStoppedRow.js:784 (PLAUSIBLE as a literal).
4. **" · supplied by {source}"** (code slot) is taken away in four besieged towns: the Magic tab's "· supplied by Access to a house of worship" (r2s-under_siege-thorp-1, -thorp-2, -hamlet-2, bar0-hamlet-under_siege-rand-47). The reliance line itself still prints.
   - Kind: WORDS taken away.
   - Source: `src/components/new/tabs/MagicTab.jsx` :176.
   - Status: **CONFIRMED** (the frame).
5. **"Salted fish"** is now written on the imports of three fishmongers' towns (r2r-village-36, r2s-indebted-village-2, r2s-religious_conversion-village-0).
   - Kind: LABEL (the birth's existing word for fish).
   - Source: `src/generators/resourceGenerator.js :: importWordsOfImportedGaps` :825; the label is in `src/generators/services/serviceCategoryTables.js` :458.
   - Status: **CONFIRMED** (the label).
6. **"Little spellwork is done in {name} these days, for want of the stuff it takes."** (code slot) now prints in the arrival scene of r2s-religious_conversion-town-2, where the alchemist's herbs run short. Elsewhere (1 of the 150, 1 of the thirty) the forges' quiet scene gives way to the pool's other line.
   - Kind: RULE (an existing twin in a new place).
   - Source: `src/data/arrivalProse.js` :394.
   - Status: **CONFIRMED**.
7. RULING-MADE (D2, for the owner): BAR7-ECON's KEEP of C7539 is overturned. A besieged shipyard's "Ship construction" is now curtailed, so the stopped harbour chain's "Normally yields" names that row again (MARKS-2 §6, :112-117).
   - Kind: RULE.
   - Status: **PLAUSIBLE** (a record of a ruling; there are no words to grep).

### Point 57 · K-WATCH-2 (rulings BR29, BR30)
Record: bar8/BAR8-K-WATCH-2-HANDBACK.md Item 5 (:71-86), Item 2 (:87-157); VL48-70 S7, T1, A7-A9, V1; LANDINGS row "48, 49, 57".

1. **"A rival bloc that wants a say over the decisions made here, and disputes the outside administration's hold on them."**
   - Old: **"A second body sent in from outside, which claims a share of the say over every decision made here."** (point 49's twin, reworded by name under BR30 (2)).
   - Where: the Power tab, the PDF's power chapter and the journal's Power page: the rival bloc of the occupation's administrative body. 2 towns of the 720 (r2s-occupied-city-0, r2s-occupied-metropolis-3), the same two as the old words. No third town.
   - Kind: TWIN (reworded).
   - Source: `src/generators/density/applyDensityLaw.js :: RIVAL_DESC_OF_HOST` :587. The host's line: `src/generators/power/stressFactions.js` :93.
   - Status: **CONFIRMED**. The old words are absent at the tip, as the record says.
2. **"You will see the {lawRef} on the rounds most hours of the day; they catch the careless and miss the careful."** (code slots: the force's name; "it catches … misses" for one body). This frame needs the atom `force walks by day`, which now reads only the forces on the Defense tab's live roster (garrison, watch, militia). A warden's lodge no longer counts. A household levy or a second garrison now does.
   - Where: the Defense tab's patrol line. 1 town of the 720 (r2r-town-4) and 1 of a further 1,300 (bar0-town-calm-rand-437) take another frame. 0 of the 525.
   - Kind: RULE and VOCABULARY (the atom reworked).
   - Source: `src/generators/safetyProfile.js` :1020 (the frame), :426 (the draw); `src/domain/facts/factVocabulary.js` :405; `src/domain/facts/forceHours.js`.
   - Status: **CONFIRMED** (8+ slot-free words: "on the rounds most hours of the day").
3. No wording: the lawless row's description moves to another file, byte for byte the same (0 of 180, 0 of 525).

### Point 58 · PEOPLE-2 (ruling BR27)
No wording. The record's guarantee, in plain words: a town that has been saved is never rewritten. A stored handler who names a person still on the roster is never changed (bar8/BAR8-PEOPLE-2-HANDBACK.md :50-69). The changes are to tests only.

### Point 59 · DESKS-2 (rulings BR28, BR32, BR34, BR35)
Record: bar8/BAR8-DESKS-2-HANDBACK.md "The new and the changed lines, for the owner's veto list" (:162-169: "NO NEW LINE OF TEXT"), A6 (:44-60), A7 (:89-110), "After the second reader" (:254-261); VL48-70 S12, A18-A21, C7, V4, D5-D7. Points 51, 52 and 59 landed in one merge (LANDINGS row "51, 52, 59").

1. **"Some of {settlement}'s work needs more {good} than the country around it gives, and none of it is brought in."** (DS-ECO-12 CRITICAL IMPORT v4)
   - Old: the words first written for it, "… needs {good} that the country around it does not give, …". BR35 (1) corrected them by name before landing; the line itself is point 51's.
   - Where: the Economics tab's income-sources desk line. At DESKS-ECO's tip: 2 of the thirty, 8 of the 150, 24 of the 720. VL48-70 notes that the counts were not taken again after the rewording.
   - Kind: CHANGED (a twin's words corrected).
   - Source: `src/data/dossierStateProse/economy.generated.js` :7335.
   - Status: **CONFIRMED**. The first words are absent.
2. **"In {settlement} the old buildings are patched and kept standing, and nothing new goes up."** (DS-ECO-8 POOR v3) is now refused where a building house works (the new key `trade at work: building`). The slot then prints POOR v4 **"Money is short in {settlement}, and most households spend what they earn as soon as it comes in."**, v5, or v1.
   - Where: the Economics tab's prosperity line. 10 towns of the 180 and 17 of the 720. In 16 towns of the 180 and 42 of the 720, POOR is left with two admitted lines, and no twin was given (a breach of the three-line rule, named).
   - Kind: RULE.
   - Source: `src/data/dossierStateProse/economy.generated.js` :2921, :2932.
   - Status: **CONFIRMED**.
3. VOCABULARY **`trade at work: building`**. The building houses are listed by catalogue id: carpenter (three sizes), thatcher, golem workforce, and the brickmaker, which is IN BY NAME and vetoable. The brickmaker's own card says **"Talks about who is building what and where; knows every new wall going up."**
   - Kind: WORD (a vocabulary atom).
   - Source: `src/domain/facts/tradeAtWork.js :: BUILDING_HOUSE_IDS` :235; `src/domain/facts/factVocabulary.js` :436; the card is `src/data/people/titleSecretsPresentations.js` :235.
   - Status: **CONFIRMED**.
4. The Defense tab's internal-security row now picks its pool by the Legal row's own court, not by a town-hall name test. Towns whose Legal row reads "Prison only" now draw **"{settlement} can hold people and has no settled way of deciding whether it should, …"**, **"{settlement} locks people up with no court to say why, and people have stopped asking who gave the order."** or **"At {settlement} people can be locked up without a trial, and visitors soon learn to keep their voices down."** Towns whose Legal row reads "None" draw **"The town settles things itself, quickly, and does not always settle them well."**, **"{settlement} keeps no court and no gaol, and no wrong done there is written down; …"** or **"If you are wronged at {settlement}, there is no court to take it to, and no local is surprised."**
   - Where: the Defense tab's threat-assessment row (DS-DEF-2). 11 of the 180 and 38 of the 720.
   - Kind: RULE (existing lines).
   - Source: `src/domain/display/stateProse/defenseStateProse.js :: internalRowPoolKey` :548; the lines are `src/data/dossierStateProse/defense.generated.js` :1442, :1458, :1450, :1476, :1468, :1482.
   - Status: **CONFIRMED**.
5. **"{settlement} eats well, but on food grown elsewhere; if the carts stop, so do the meals."** (DS-GEN-3 Import-Dependent v4) is restored as it stood. It is never admitted, and the general desk's health lines are not mounted, so no page moves.
   - Kind: RULE (a retirement undone).
   - Source: `src/data/dossierStateProse/general.generated.js` :3617.
   - Status: **CONFIRMED**.

### Point 60 · FAULTS-TOOLS (rulings FR8, FR10)
No wording: the checking tools were repaired, and no page changes (faults/FAULTS-TOOLS-HANDBACK.md :187; LANDINGS row 60).

### Point 61 · FAULTS-NEED (rulings FR1, FR2, FR13, FR15, FR16)
Record: faults/FAULTS-NEED-HANDBACK.md §4 (:167-177); VL48-70 S21, A29-A31, C14, V5.

1. **"{settlement} feeds itself and has nothing to spare. Some of what its work needs does not reach it, and there is no line for anything else."** (DS-ECO-8 POOR v6)
   - Old: new. It is the twin of POOR v1, **"{settlement} covers what it must and nothing beyond. Every essential is accounted for and there is no line for anything else."**, which is now refused wherever a need on the list does not arrive.
   - Where: the Economics tab's prosperity line. 35 towns of the 900 (e.g. r2r-hamlet-21, r2s-religious_conversion-town-3, bar0-town-occupied-rand-27).
   - Kind: NEW LINE (TWIN).
   - Source: `src/data/dossierStateProse/economy.generated.js` :2957 (v6), :2899 (v1).
   - Status: **CONFIRMED**.
2. **"Needed, and not brought in: {goods}."** (code slot) now keeps a need where a live house is marked short of it. "Needed, and not brought in: salt, livestock." prints in r2r-village-47 (before, "salt"), and "Needed, and not brought in: livestock." prints in bar0-village-calm-rand-29 (before, no line). Exactly two need lists of the 900 move.
   - Kind: RULE.
   - Source: `src/components/new/tabs/EconomicsTab.jsx` :829.
   - Status: **CONFIRMED** (the frame).
3. VOCABULARY **`need not brought in: <key>`**, with the keys luxury, spice, silk, precious, salt, fuel, livestock and any. It equals the page's need list on 900 of 900 towns.
   - Kind: WORD (a vocabulary atom).
   - Source: `src/domain/facts/factVocabulary.js` :567; `src/domain/facts/needNotBroughtIn.js`.
   - Status: **CONFIRMED**.
4. RULE: a person's dependency goal no longer presumes a supply of a good that is on the need list. The card takes the family's next admitted line (existing lines). Cards move in 1 town of the thirty, 3 of the 150 and 37 of the 720; 13 of the 525 rows move.
   - Status: **PLAUSIBLE** (no words to grep).

### Point 62 · FAULTS-PEOPLE (rulings FR5, FR6)
Record: faults/FAULTS-PEOPLE-HANDBACK.md §3 (:109-124); VL48-70 S22, A32, C15.

1. **"Talks about the price of fish, where any can be had and who has been in today; a good ear for news."**
   - Old: **"Talks about the boats, the catch and who has been in today; a good ear for market news."** This is kept where fish is taken here.
   - Where: the master fishmonger's welcoming line on the person's card, where no catch is landed. 7 of the 720 and 3 of the thirty (e.g. r2r-town-29, r2r-metropolis-28, bar0-town-occupied-rand-45); 48 of the 525. Point 66 adds two more towns under a siege.
   - Kind: TWIN.
   - Source: `src/data/people/titleSecretsPresentations.js` :2391 (twin), :140 (old).
   - Status: **CONFIRMED**.
2. RULE (14e): a soldier on no trade seat no longer holds a trade hook. Each such card takes an existing line of its own military or title pool, for example **"A recruit they turned away has since joined a different outfit. …"**, **"Three guards have gone missing in the same district on night patrol. …"**, **"They signed for supplies that never arrived, …"**, **"The pay chest came up short again this month, …"** and **"One of their best people has asked to be released, …"**. Six economy hooks are named true of any holder. 21 cards in 20 towns move.
   - Kind: RULE (existing lines).
   - Source: `src/data/npcData.js` :1200, :1208, :1213, :1219, :1221; the named set `ECONOMY_HOOKS_TRUE_OF_ANY_HOLDER` :2674.
   - Status: **CONFIRMED** (each example).

### Point 63 · FAULTS-BIRTH (rulings FR3, FR17, FR21)
Record: faults/FAULTS-BIRTH-HANDBACK.md "NEW OR CHANGED LINES: NONE WRITTEN" (:146-170); VL48-70 A34-A36, C16, C17. Every row is an existing line printing for more houses.

1. **"{The house} is worked out: its own ground is depleted ({ground})."** (code slots), now also for the woodcutter, shepherd, fisher, hunter and wildfowler (the "second ring", `SECOND_RING`, vetoable). Examples: "(Open grazing land)." in 9 towns, "(Hunting grounds)." in 5, "(Managed woodland)." in 4.
   - Where: the Resources tab's gap list, and the PDF.
   - Kind: RULE (an existing line form).
   - Source: `src/domain/display/validationOnPage.js` :536; `src/domain/facts/houseKinds.js :: SECOND_RING` :199.
   - Status: **CONFIRMED** (the form).
2. Marks **"Short of livestock."**, **"Short of timber."**, **"Short of game."**, and their siege forms **"Curtailed by the siege. Short of livestock."** and **"Stopped by the siege. Short of game."**, on those houses.
   - Kind: MARK (existing forms).
   - Source: `src/domain/display/crisisStoppedRow.js` :784 (`Short of ${input}.`), :109, :113.
   - Status: **PLAUSIBLE** as literals (built from the form at run time; the form and the siege words are found).
3. Proven grounds on the land list: **"Fishing Grounds"** (57 towns), **"Hunting Grounds"** (27), **"Managed Woodland"** (23), **"Open Grazing Land"** (15). Used-up grounds go under **"Depleted"**, with **"The nearby {grounds} is used up"** (code slot): river clay 12, managed woodland 11, glass sand 9, iron deposits 7, open grazing land 9, hunting grounds 6, vineyards 6.
   - Where: the Resources tab, and the PDF.
   - Kind: LABEL (existing labels in new towns).
   - Source: `src/domain/display/resourceDisplayName.js` :65, :78; `src/components/new/tabs/ResourcesTab.jsx` :251 ("Depleted"); `src/pdf/lib/headlines.js` :358 ("The nearby … used up").
   - Status: **CONFIRMED** (the labels and the frame).
4. **"Military focus highlights gap: {resource} processing is incomplete, strategic vulnerability."** (code slot) prints in r2r-village-20 ("timber").
   - Kind: RULE (an existing line).
   - Source: `src/generators/resourceGenerator.js` :960.
   - Status: **CONFIRMED**.
5. TAKEN AWAY: **"The dairy farmer is failing: no livestock lies near and none is brought in."** and its mark **"Failing: a failed venture."** (r2r-hamlet-27, r2s-politically_fractured-hamlet-0). Those two stop being failed ventures, and ventures over the 720 go from 11 to 9. The odds stay (FR17). The owner's band of "10 to 20 of the 720" is now breached (D18, for the owner).
   - Kind: LINE and MARK taken away.
   - Source: `src/domain/facts/supplyStory.js` :487 (the mark), :157 ("is failing").
   - Status: **CONFIRMED** (the mark and the sentence's parts).
6. RULE: isolated buyers' used-up grounds are shown (37 houses in 23 towns of the 720 tell the "used up, bought in" story). There are no new words.

### Point 64 · FAULTS-DESKS (rulings FR6, FR7, FR18)
Record: faults/FAULTS-DESKS-HANDBACK.md §8 (:181-222), FR18 (:223-260); VL48-70 S23, A37-A39, C18, V6.

1. **"{settlement} has no court and no gaol. Custom and neighbours answer what they can, and the rest goes unanswered."** (DS-DEF-3 Unsafe v4)
   - Old: new. The chair's first words, "Wrongs at {settlement} are piling up …", were corrected in place by FR18 (1) because they were contradicted on each town's own page.
   - Where: the Defense tab's public-order line, and its PDF copy. Only three towns of the 900 admit it (bar0-hamlet-calm-rand-27, bar0-hamlet-calm-rand-29, r2r-thorp-30). Since point 70 it prints in no town of the 900: it is admitted but out-drawn.
   - Kind: NEW LINE (TWIN).
   - Source: `src/data/dossierStateProse/defense.generated.js` :3316.
   - Status: **CONFIRMED**. The first words are absent.
2. The record-of-crimes lines, **"The town's record of crimes at {settlement} is short: …"** (two lines), now need **`court or gaol`**. Where they are refused, another line of the same pool prints, for example **"{settlement} has people who keep order, and order holds about as well as anyone here expects."**, **"Visitors to {settlement} are told which few streets to avoid, and the advice turns out to be right."**, **"Crime at {settlement} stays small: …"**, **"Visitors feel safe at {settlement}, and it is plain that somebody keeps it that way."** or **"You can walk {settlement} at any hour without trouble, …"**.
   - Where: the Defense tab's public-order line. 2 towns of the thirty, 13 of the 150, 20 of the 720.
   - Kind: RULE (existing lines).
   - Source: `src/data/dossierStateProse/defense.generated.js` :2973, :3001, :3235, :3188, :3054, :3096, :2959.
   - Status: **CONFIRMED**.
3. VOCABULARY **`court or gaol`**: true where a court sits or a gaol stands, as the Legal row reads them.
   - Source: `src/domain/facts/factVocabulary.js` :332.
   - Status: **CONFIRMED**.
4. RULE: the numbering guard is armed. A pool's line numbers never move; a correction in place needs a named ruling. No words.

### Point 65 · FAULTS-ROWS (rulings FR3, FR4, FR12, FR14, FR20)
Record: faults/FAULTS-ROWS-HANDBACK.md §3 (:135-148), FR20 (:229-304); VL48-70 S24-S31, A40-A43, C19, C20, V7. Every twin prints on the house's Institutions tab, its card and the PDF. All are in `src/data/institutionDescVariants.js`.

1. **"A yearly fair for regional merchants. The luxuries the town wants do not reach it."**
   - Old: "Regional merchants. Luxury goods available." (:2089).
   - Where: the Annual fair, where luxuries are needed and not brought in (not under a siege). 6 of the 720 and 1 of the thirty.
   - Kind: TWIN.
   - Source: :2431.
   - Status: **CONFIRMED**.
2. **"A yearly gathering of the region's merchants, though the luxuries the town wants do not come with them."**
   - Old: "Merchants from across the region, and luxuries to be had."
   - Where: e.g. r2r-town-10, r2s-monster_pressure-town-3, r2s-wartime-town-2.
   - Kind: TWIN.
   - Source: :2435.
   - Status: **CONFIRMED**.
3. **"A yearly draw for regional traders, though the fine goods the town wants do not reach it."**
   - Old: "A yearly draw for regional traders, with fine goods on offer."
   - Where: 3 of the thirty, 1 of the 150, 4 of the 720.
   - Kind: TWIN.
   - Source: :2442.
   - Status: **CONFIRMED**.
4. **"Fine goods of every kind, though the spice or silk the town wants never arrives."**
   - Old: "Silks, spices, and other precious goods."
   - Where: the Luxury goods quarter. 1 of the 150, 16 of the 720.
   - Kind: TWIN.
   - Source: :2451.
   - Status: **CONFIRMED**.
5. **"Fine things are traded here, though the spice or silk the town wants does not reach it."**
   - Old: "The trade in silk, spice, and precious things."
   - Where: 2 of the 150, 7 of the 720.
   - Kind: TWIN.
   - Source: :2455.
   - Status: **CONFIRMED**.
6. **"Salted and dried fish is sold here, from an open stall or under a small roof. No fresh catch comes in."**
   - Old: "Where the day's catch is sold, from an open stall or a small covered market. Prices sink fast. Fish will not wait."
   - Where: the Fish market where the fish is bought in. 1 town of the populations (bar0-village-calm-rand-47).
   - Kind: TWIN.
   - Source: :2464.
   - Status: **CONFIRMED**.
7. **"An open-air stall or small covered market where salted and dried fish is sold. No fresh catch is landed here."**
   - Old: "An open-air stall or small covered market where the day's catch is sold. Prices drop fast. Fish doesn't wait."
   - Where: r2r-village-11.
   - Kind: TWIN.
   - Source: :2471.
   - Status: **CONFIRMED**.
8. **"An open stall or small roofed market for salted and dried fish, brought in from elsewhere. The catch is no longer landed here."**
   - Old: "An open stall or small roofed market for selling the day's catch. The price falls quickly, for fish keeps no better than a day."
   - Where: no town of the populations at the seat's measure.
   - Kind: TWIN.
   - Source: :2475.
   - Status: **CONFIRMED**.
9. RULE (FR20 (3)): the house descriptions are now read again on the final record, so a crisis the dice rolled is read by them. Over the 900, 6 houses move; over 600 fresh births, 19. Of these, 12 are existing siege or famine twins (the toll bridge, the burial grounds, the annual fair, the granary). 13 are corrections, for example:
   - **"Organized sellsword companies. Real forces, a few score to a few hundred blades apiece."** in place of "Organized sellsword companies. Major forces (hundreds to thousands)." (9 towns);
   - **"Turf-covered kilns for burning wood slowly down to charcoal whenever wood can be had: …"** in place of "Kiln crews in the surrounding woodland …";
   - **"Levies duties on goods entering and leaving by the main roads. …"** in place of "… via the port or main roads. …".
   - Kind: RULE (existing lines).
   - Source: :2025, :1949, :1985.
   - Status: **CONFIRMED**.
10. VOCABULARY **`fish bought in`**: true where the fish ground is used up and the imports hold the fish word.
    - Source: `src/domain/facts/factVocabulary.js` :443; `src/domain/facts/fishBoughtIn.js`.
    - Status: **CONFIRMED**.
11. RULING-MADE (FR12 (2)): the colour marks on two luxury-quarter lines are struck. There are no reader words.

### Point 66 · FAULTS-WATCH (rulings FR9, FR19, FR22)
Record: faults/FAULTS-WATCH-HANDBACK.md :44-122 and :193-266 ("NEW TEXT (the chair's words, on the owner's veto list)" in item 7); VL48-70 S32, A44-A50, C1-C3.

1. **"Short-term detention until a fine is paid."** (the chair's own words)
   - Old: "Short-term detention pending trial or payment of fines.", kept where a court or a bench sits.
   - Where: the Small prison/stocks' "Holding cells" row on the Services tab and the PDF's Institutions chapter. It prints in exactly the 11 of the 900 whose Legal row reads "Prison only" (2 of the thirty, 1 of the 150, 8 of the 720); 1 of the 525.
   - Kind: NEW LINE (TWIN, a stored field).
   - Source: `src/generators/servicesGenerator.js` :33 (new), :32 (old); `src/data/institutionServices.js` :1686.
   - Status: **CONFIRMED**.
2. The threat assessment now reads the court and the prison through the Legal row's function. **"Arrest, trial and gaol all work here."** gives way to **"People are locked up without trial."** in 11 towns, and **"Cases are heard here, but there is almost nowhere to hold anyone."** gives way to **"No court and no gaol; order rests on whoever is armed."** in 38 towns. That is 49 lines of the 900 (3 of the thirty, 8 of the 150, 38 of the 720).
   - Where: the PDF's Defense & Security chapter only.
   - Kind: RULE (existing lines).
   - Source: `src/domain/display/threatAssessment.js` :347-353.
   - Status: **CONFIRMED**.
3. The crime-type "(lawless)" row reads the Legal row's court. r2r-city-41, where a court sits and a gaol holds, now prints **"The court sits and the gaol holds, but both are slow, and coin buys a quicker answer."** in place of **"The law here is slow and easily outbid. Disputes end with whoever can apply more violence or pay more for protection."** 1 town of the 720.
   - Kind: RULE.
   - Source: `src/generators/services/serviceRollMaterialization.js` :96, :85.
   - Status: **CONFIRMED**.
4. FR9: a gate that is held is a post, not a round, and a levy raised at need walks no round. The frame "You will see the {lawRef} on the rounds most hours of the day; …" (point 57, row 2) is refused there. 11 towns move (e.g. bar0-town-calm-rand-36, -37, -40); 2 of the 525.
   - Kind: RULE.
   - Source: `src/generators/safetyProfile.js` :1020.
   - Status: **CONFIRMED**.
5. RULE: the true line lost at bar0-city-under_siege+famine-rand-31 is back. A power that the power step gave no standing takes the final roster's sentence (17 towns, 18 descriptions). No new words.
6. No wording (A47, A48): the atom `trade at work` reads a siege's stop, and the Legal row's prison is read from the live roster. No printed line of the 900 moves.

### Point 67 · FAULTS-WATCH's FR25 (rulings FR25, LR3)
Record: faults/FAULTS-WATCH-HANDBACK.md :267-304; VL48-70 S33, A51, C21.

1. **"… keeps enough rights of its own (land, levies) to bargain, not simply obey."**
   - Source's form: `` `… keep(s) enough rights of ${its/their} own (${courtSits === false ? 'land, levies' : 'land, courts, levies'}) to bargain, not simply obey.` ``
   - Old: "(land, courts, levies)". The word "courts" is struck, and nothing else is changed (the chair's wording rule).
   - Where: the power standing in `powerStructure.factionRelationships[].narrative`, where no court sits. r2s-plague_onset-town-0, plus two fresh towns.
   - Kind: TWIN.
   - Source: `src/generators/factionDynamics.js` :794.
   - Status: **CONFIRMED** (every literal part, on one source line).
2. **"{name} has been appointed to judge a case in which {name} is a party."** and **"{name} has a witness willing to name {name} before a magistrate. {name} knows where the witness lives."** (code slots) now need `court sits`. They no longer print where no court sits (8 + 4 + 1 towns of the 900). In four "bench" towns a true tie is passed over; this is declared.
   - Kind: RULE.
   - Source: `src/data/npcData.js` :2426, :1856.
   - Status: **CONFIRMED**.

### Point 68 · FAULTS-BIRTH's follow-ups (rulings FR21, FR23, FR24)
Record: faults/FAULTS-BIRTH-HANDBACK.md FR21 (:276-402), FR23 (:403-459), FR24 (:460-560); VL48-70 A52-A57, C16; LANDINGS row 68 ("existing lines"). No new words.

1. The Common grazing land now proves its pasture (FR24 (2), which replaced FR21 (2)). 139 towns of the 720 newly print **"Open Grazing Land"** as proven. The seat counts 174 newly proven pastures over the 900, and the reader counts 190. 36 of the 525 rows move.
   - Kind: RULE and LABEL.
   - Source: `src/domain/facts/houseKinds.js` :98; `src/domain/display/resourceDisplayName.js` :78.
   - Status: **CONFIRMED** (the label).
2. A common whose pasture is stored as spent now reads as a house on a spent ground (FR23 (2)): the card "Shared pasture …" becomes "Short of livestock. Shared pasture …". The row **"Grazing on the common for a traveller's beasts, for a small fee."** takes the mark, and the gap list gains "The common grazing land is worked out: its own ground is depleted (Open grazing land)." 13 towns.
   - Where: the Institutions and Services tabs, the PDF and the journal.
   - Kind: MARK (existing words).
   - Source: `src/data/institutionalCatalog.js` :145-146; `src/data/institutionServices.js` :1772; `src/domain/display/validationOnPage.js` :536.
   - Status: **CONFIRMED** (the card text, the row and the line form). The joined mark is PLAUSIBLE as a literal.
3. RULE: wool and hides read their grounds. 44 houses are marked short of hides or wool, each beside a used-up ground of its material under "Depleted".
4. RULE: a river's fishing ground gives no salt. Six river towns' salt works read as local, and "desert_salt" is back on their need lists.
   - Status: **PLAUSIBLE** (the printed name of that good is not quoted in the record).
5. RULE: an export proves no implied ground (built, measured, then removed). r2r-village-2 and r2r-town-34 are spent again by their seed.
6. No wording: a transit pill counts as passing trade (a test claim).

### Point 69 · LAST-DECLARE (rulings LR1, LR3, LR4, LR5)
Record: last/LAST-DECLARE-HANDBACK.md Item 1 (:22-45: "no new text; each declaration is vetoable"), Item 2 (:89-123), Item 3 (:124-); VL48-70 A58-A60, C22, C23.

1. **"Sells green planks as seasoned and the buildings made from them warp within a year"** (the sawyer's secret) now needs `trade at work: building`. Where no building house works, the card takes another sawyer secret. In 6 towns that is **"A sawyer's boy lost an arm at the blade, and the family was paid to say it happened somewhere else"**. 18 towns of the 900 change this secret (12 false prints cured, and 6 where a true line was passed over); 3 of the 525.
   - Where: the person's card (NPCs tab, PDF, journal).
   - Kind: RULE.
   - Source: `src/data/people/titleSecretsPresentations.js` :375, :377.
   - Status: **CONFIRMED**.
2. Eighteen lines are declared on what they presume, and each prints exactly where it printed before. Examples are the mercenary halls' siege twins, the bowyers' twins, the cathedral lines, the chaplains, **"The streets are unusually quiet."** (twin **"The place is unusually quiet."**), the roadside origin row, and **" A court and a prison stand, but few offenders …"**.
   - Kind: RULE (no new words). The two `garrison` rows stay recorded (LR1, the owner's "record the four").
   - Source: `src/generators/safetyProfile.js` :927; `src/domain/display/guardLineUnderTheLaw.js` :43.
   - Status: **CONFIRMED**.
3. RULE (LR5): the siege's reading of a chain follows the state the card shows. In 2 of 700 fresh besieged births the arrival scene's arcane line takes its twin. 0 printed lines change in the 900.

### Point 70 · LAST-VARIETY (rulings LR2, LR6)
Record: last/LAST-VARIETY-HANDBACK.md §1 (:22-65), §2 (:66-149), LR6 (:150-198); VL48-70 S34-S47, A61, A62.

The DS-DEF-3 lines (1 to 10) print on the Defense tab's public-order line and its PDF copy. Each sits at its pool's end in `src/data/dossierStateProse/defense.generated.js`. The page moves in 4 of the thirty, 27 of the 150 and 67 of the 720. Every town of these four pools now admits at least three lines.

1. **"What trouble {settlement} sees is mostly quarrels, and they seldom outlast the week."** Very Safe v6. NEW LINE. 5 towns. :3015. **CONFIRMED**.
2. **"{settlement} has no watch; its neighbours notice anything out of place, and are quick to say so."** Very Safe v7. NEW LINE. Drawn in 2 towns. :3028. **CONFIRMED**.
3. **"{settlement} has no gaol, and has so far had little use for one."** Safe v6. NEW LINE. 12 towns. :3122. **CONFIRMED**.
4. **"Visitors to {settlement} see nobody keeping watch, and come to no harm all the same."** Safe v7. NEW LINE. It is refused under a crime wave (LR6 (3)). :3136. **CONFIRMED**.
5. **"At {settlement}, people who never used to bar their doors at night have started to."** Safe v8. NEW LINE (LR6 (3)). It prints only under a crime wave (bar0-thorp-calm-rand-28 and one fresh town). :3150. **CONFIRMED**.
6. **"At {settlement} old wrongs are remembered for years, and some are still being argued over."** Moderate v9. The first words were "Whatever trouble {settlement} has is soon known to everyone in it." and were corrected in place by LR6 (1). 66 towns of the 1,500. :3258. **CONFIRMED**; the first words are absent.
7. **"With no gaol at {settlement}, nobody who does wrong here can be locked away; most go on living beside the people they wronged."** Moderate v10. NEW LINE. 39 towns. :3269. **CONFIRMED**.
8. **"Theft at {settlement} grows each season, and with nobody under arms, every household guards its own."** Unsafe v5. NEW LINE. Drawn in bar0-hamlet-calm-rand-29. :3328. **CONFIRMED**.
9. **"Neighbours at {settlement} have begun to suspect one another, and few will lend a tool or a coin now."** Unsafe v6. The first words were "There is no watch at {settlement}, and visitors are warned to keep their belongings close." and were corrected in place by LR6 (2). :3339. **CONFIRMED**; the first words are absent.
10. **"{settlement} calls its people out against raiders and beasts, but nobody is called out over a theft."** Unsafe v7. NEW LINE (LR6 (4)). Only r2r-thorp-5005, a fresh town; none of the 900. :3351. **CONFIRMED**.
11. to 14. The SUPPLY goal family's new `want` lines. The rule: they are dealt only where the page's need list says the good is needed and not brought in, and `{resource}` names only goods that list prints. Where: the person's goal on the NPCs tab, the summary, the PDF and the journal. 82 cards in 41 towns move; 13 of the 525. Source: `src/data/people/goalFamilies.js` :530-535. Kind: NEW LINE, with a new vocabulary cell `want` (LR2).
    - **"Find something the work at {house} can use in place of {resource}."** (short). **CONFIRMED**.
    - **"Gather what {resource} can be found close to home for the work at {house}."** (short). **CONFIRMED**.
    - **"Open a lasting way to bring {resource} in for the work at {house}."** (long). **CONFIRMED**.
    - **"Win those who govern here over to bringing {resource} in for the work at {house}."** (long). **CONFIRMED**.
    - Named LOWs: the slot can read stiffly ("livestock for meat and draft"), and "the work at the citizen militia" reads as a duty, not a trade (VL48-70 F9, F10).

### Point 71 · LASTCLOSE-DOORS (rulings CL26, FR16, FR17, LC1, LC2, LC3), with its wording follow-up
No wording. Stored figures were taken again, and one code comment and one register row were changed under `src/` (lastclose/LASTCLOSE-DOORS-HANDBACK.md :28, :37; LANDINGS rows 71 and "71 (its wording follow-up)"). The follow-up's "known-wrong wording" is in detector sources and the hand-back, not on any page (:39).

### Point 72 · LASTCLOSE-SIGN
No wording. The golden file was signed, the stored bundle and size ceilings were re-recorded, and every moved row was laid to a landed point (lastclose/LASTCLOSE-SIGN-HANDBACK.md; LANDINGS row 72). The new size ceilings are recorded as the owner's to veto (:129). They are not words.

### Point 73 · the last close's whole check and its follow-up
No wording. Four reds were classed and cured by re-keying test anchors and one variant pin, and five test budgets were added (LANDINGS row 73; handoff :2786-2793).

---

---

## Points 74 to 88 (the seventh chair; 87 and 88 landed under the eighth)

**How this was checked.** Every quoted line below was searched for with `grep -rn -F` in the release tree at commit
691ea8fdf4 (`/home/user/line/src`). Where a line has slots, I searched for the whole line with its slots written as
the source writes them, or else for its longest slot-free stretch. To confirm that a line was NEW at its point, I also
ran read-only `git grep` on the point's landing commit and on its first parent (both are in that tree's object store).
Paths are shortened: `src/...` means `/home/user/line/src/...`. "The landings table" is
`/home/user/line/docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`, one row a point (rows 74 to 88 are its lines 47 to 61). "The seventh record" is
`/home/user/chair/docs/chair/2026-11-20/seventh/CHAIR-HANDOFF-SEVENTH.md`; "the eighth record" is
`/home/user/chair/docs/chair/2026-11-21/eighth/CHAIR-HANDOFF-EIGHTH.md`. Hand-backs are under
`/home/user/line/docs/chair/2026-11-20/content/`.

**Slots.**
- `{power}`, `{rival}`, `{house}`, `{other}`, `{town}`, `{income}` and the like are written in the source exactly so.
  `{power|it is|they are}` is the source's agreement form: the words take the power's number.
- `{name}` is a CODE slot: the source writes `${r}`, `${n}` or `${r.name}`. `{A}` and `{B}` in a tie line are the code
  slots `${r.name}` and `${s.name}`. For these I searched for the line with the code slots, or for the slot-free words.

**Where the points landed.** 74 to 86 landed under the seventh chair: 86 was pushed at a64619510. 87 landed at
89ab44e34 (merge 5dff29db5, 2026-11-21 23:39 UTC). 88 landed in the eighth chair's first stack (merge f26e934c6,
pushed with 89 to 91 at 5fca4362d, 2026-11-22 01:31 UTC). Sources: the eighth record :2075-2083 and :2128-2131; the
landings table rows 87 and 88.

---

### Point 74 · CI-SHARD
No wording. CI runs the test ratchet as six shards and is judged once; only the workflow and scripts changed. `git diff
8f3b8bf4b 9fe7e0da4 -- src supabase` is empty. (Landings table row 74.)

### Point 75 · CI-FIT
No wording. Four slow tests got budgets measured from CI, sixteen more got budgets of their own, and the browser jobs
run inside Playwright's image. Tests and the workflow only: `git diff 29ec255fe 741c595a0 -- src supabase` is empty.
(Landings table row 75.)

### Point 76 · GIT-DOOR
No wording. A test's git now goes through one helper, so a test can no longer act on the repository being pushed.
Tests, setup and the pre-push hook only: `git diff 85fccf898 4b9ca37e0 -- src supabase` is empty. (Landings table
row 76.)

### Point 77 · NAMES (a power takes its article; a person's second mention)
Sources: landings table row 77; NAMES-1-HANDBACK.md:8-33; NAMES-2-HANDBACK.md:203-208;
NAMES-2-TEN-SENTENCES.txt; the chair's rulings CN1 to CN6 in the seventh record :3277-3283.

1. **A power named inside a sentence takes its article: "The" when it opens the sentence, "the" inside it.**
   - Examples, before and after (NAMES-2-TEN-SENTENCES.txt items 1-6 and 10): "Merchant oligarchy filed a formal
     protest." became **"The Merchant oligarchy filed a formal protest."**; "Stop Craft Guilds from taking anything more
     from Merchant Guilds this season." became **"Stop the Craft Guilds from taking anything more from the Merchant
     Guilds this season."**; "…as strong as Elder Council. The hall asks for The Guard's agreement…" became "…as strong
     as the Elder Council. The hall asks for the Guard's agreement…".
   - The templates behind those examples, found at the tip:
     **"Stop {rival} from taking anything more from {power} this season."** (`src/data/people/goalFamilies.js:293`);
     **"Ask: which specific officials have arrangements with {criminals}? The answer drives dozens of plot hooks."**
     (code slot; `src/generators/factionDynamics.js:349`); **"{name}'s ruler is old and the succession is disputed;
     {power} already has its candidate ready."** (code slots; `src/generators/power/settlementNarrative.js:111`);
     **"… filed a formal protest. The protest was returned unread."** (`src/generators/power/governanceNarrative.js:606`);
     **"{power} is now about as strong as {power}. The hall asks for {power}'s agreement instead of giving orders, and
     less and less is decided without it."** (code slots; `src/generators/factionDynamics.js:633`).
   - Where: every stored or composed sentence that names a power. That covers the Overview's pressure sentence, the
     Power tab, people's wants and ties, the DM's notes and the history. How often: in the 720 census towns, bare power
     labels in a sentence went from 20,449 (in 617 towns) to 0. A mid-sentence capital "The" went from 1,802 to 0
     (NAMES-1-HANDBACK.md:10-15). 521 of the 525 golden towns changed (NAMES-2-HANDBACK.md, the stored-figures table).
   - Untouched: labels, chips and headings. "Governed by X · Stable" stays a label. The chair's ruling left
     `crisisHooks.js` as it was: it still composes 92 bare-label sentences on the 120 rendered towns.
     `tonightSheet.js` was not touched (NAMES-1-HANDBACK.md:17-19).
   - Kind: RULE (the only word added is the article).
   - Source: `src/data/people/powerSentenceName.js :: powerNameWithArticle` (:63);
     `src/domain/display/governanceAccount.js :: powerNameInProse` (:58).
   - Status: **CONFIRMED** (every template above found at the tip).
2. **A person's second mention in one sentence becomes a pronoun from their own gender, or else their role, their
   surname or their given name.**
   - Examples (NAMES-2-TEN-SENTENCES.txt items 7-9): "…as Drusilla Cato's own." became "…as her own."; "…and
     Arslankhan Jalayir has been paying it back…" became "…and he has been paying it back…"; with two men in the
     sentence, "…and Laevinus Scipio rarely says so." became "…and the mayor rarely says so.".
   - How often: a full name twice in one sentence went from 12,054 (in 584 towns of the 720) to 0
     (NAMES-1-HANDBACK.md:13).
   - The lines in the source still name both people in full, and the change is made when the line is composed. For
     example **"{B} has begun teaching {A}'s methods as {B}'s own."** is at `src/data/npcData.js:2169` and **"Years ago
     {B} did {A} a favour too large to repay, and {A} has been paying it back in small ways ever since."** is at
     `src/data/npcData.js:2327` (both use code slots).
   - Kind: RULE.
   - Source: `src/data/people/personMention.js :: secondMentions` (:344), applied in `src/data/npcData.js ::
     pairProse` (:1680) and `src/generators/people/goals.js :: cellCandidates` (:477).
   - Status: **CONFIRMED**.
3. **"The occupiers of {name} are careful to leave the forms of local rule in place: {power} still meets, still
   signs, still presides, which fools no one and is not meant to."**
   - Old: "The occupiers of {name} are careful to leave the forms of local rule in place ({power} still meets, still
     signs, still presides) which fools no one and is not meant to." (`git grep` at 7e0c77ae2, point 76's tree;
     NAMES-3-HANDBACK.md:155-159).
   - Where: an occupied town's stored narrative.
   - Kind: CHANGED LINE (the brackets became a colon, and the power takes "the"). At the tip the three verbs also take
     the power's number (point 82).
   - Source: `src/generators/narrativeText.js:135`.
   - Status: **CONFIRMED** (code slots).

### Point 78 · TITLES (an office's title by size and culture)
No wording printed at this point. `src/data/cultureOfficeTitles.js` is new: thirteen families of office over the 58
government names, six sizes by eleven cultures, with 174 cells authored and 552 of 726 falling back to today's word.
The owner's example was "a jarl instead of a mayor". **"Jarl"** is in the table (`src/data/cultureOfficeTitles.js:169-171`;
CONFIRMED). The landings table says it is "CALLED BY NOBODY YET: no page, no stored string and no born town changes at
this point". Checked: no file under `src/` other than the table names it at 5fca4362d. At 691ea8fdf4 it is read only
by `src/domain/seat/holderOfSeat.js`, which is a later point's work and outside this slice. (Landings table row 78.)

### Point 79 · NAMES-2's last three commits (a power's verb takes its number)
Sources: landings table row 79; NAMES-2-HANDBACK.md item 5; NAMES-2-TEN-SENTENCES.txt (the added kind).

1. **"{name} heads {ruler} and also holds {share} in {power}, so what {power} want from {ruler} goes straight to the
   top."** (code slots; "wants" for a singular power, "want" for a plural one)
   - Old: "…so what the Merchant Guilds wants from the Guild Council goes straight to the top."
   - Where: the Power tab, on the line printed for a ruling head who holds a share in a guild.
   - Kind: RULE (the verb's number).
   - Source: `src/data/people/dmPowerLines.js:193` (`powerVerb`).
   - Status: **CONFIRMED**.
2. **The verb right after a power takes its number in two more places:** the pressure sentence's "controls" and a
   secret's "considers".
   - How often: 5 stored strings (3 secrets and 2 pressure sentences) and 139 rendered lines in the 720 census towns.
     The golden 525 were untouched (landings table row 79).
   - Kind: RULE.
   - Source: `src/data/people/powerSentenceName.js :: withPowerVerb` (:125), called at
     `src/generators/narrativeGenerator.js:861` and `src/generators/npcGenerator.js:610-612`.
   - Status: **CONFIRMED** (the calls).
3. Two pinned sentences of the famine secret now read "decisions taken by the Guard" and "decisions taken by the Elder
   Council" (NAMES-2-HANDBACK.md, the note under the stored-figures table). The template is **"Has documentation proving
   the famine was made worse by decisions taken by {faction}, and has been paid to lose it"**
   (`src/data/stressInstitutionEffects.js:146`).
   - Kind: RULE (point 77's article, in a test pin).
   - Status: **CONFIRMED**.
- Survivors named at this point: "…and the Religious Authorities is taking over the offices" was cured at point 82.
  The generated pool `src/data/dossierStateProse/power.generated.js` has no agreement form and is left for after the
  deploy.

### Point 80 · TITLES-2 (the second pass of sourced words)
No wording printed at this point; it is "CALLED BY NOBODY" (landings table row 80). New words in the table, each found
in `src/data/cultureOfficeTitles.js` at the tip:
**Golova, Toshiyori, Tairo, Biy, Ra'is, Sarpanch, Gost, Zunftmeister, Jetthaka, Praetor, Beg/Begim, Marschall,
Penteulu, Kumigashira, Obangashira, Tlacateccatl, Amir al-Juyush, Stallari, Vilicus/Vilica, Maer, Tiun.**
- Kind: WORD (in the table, not yet printed).
- The chair's rulings (vetoable): Otona was struck, Ra'is stands in two rows, Vilicus was kept, Praetor was chosen
  over Podestà for the Latin town's chief magistrate, and Gost was kept. Each word's source is listed in
  `titles/TITLES-2-HANDBACK.md`.
- Status: **CONFIRMED** (each word is in the table; "Otona" appears only in a comment saying it was struck).

### Point 81 · TITLES-3 (the third pass: the smallest places' heads)
No wording printed at this point; it is "CALLED BY NOBODY" (landings table row 81). New words:
**Bauermeister, Komarch, Pencenedl, Calpullec, Huehue, Ilama.**
- Kind: WORD (in the table, not yet printed).
- The chair's rulings: Pencenedl kept; "Geron" kept and then withdrawn (no female form of the office is attested).
  26 cells stay "Elder" or "Headman". The owner was told in chat that in five cultures the smallest places' elders stay
  "Elder".
- Source: `src/data/cultureOfficeTitles.js` (e.g. :138).
- Status: **CONFIRMED** (each word is in the table; "Geron" is not, as ruled).

### Point 82 · NAMES-4 (number agreement after a power, read cold)
Sources: landings table row 82; NAMES-3-HANDBACK.md §1 (rulings CV1 to CV7 and item 8) and §4; NAMES-4-HANDBACK.md §8
(ten sentences, the line before and the tip after).

1. **A verb or pronoun that follows a power agrees with the power's number: "it/its" of a plural-named power becomes
   "they/them/their".**
   - Examples (NAMES-4-HANDBACK.md:114-122): "…until it is → they are beyond the reach of the Elder Council";
     "Leave the Craft Guilds stronger than they found it → them"; "the Religious Authorities is → are taking over the
     offices"; "…helped cause and has → have been concealing".
   - The templates, found at the tip:
     **"Build {power} up until {power|it is|they are} beyond the reach of {rival}."** (`src/data/people/goalFamilies.js:304`);
     **"Make {power} so much their own that {power|it|they} could not run a week without them."** (:263);
     **"Leave {power} stronger than they found {power|it|them}, with {below} still second and content."** (:265);
     **"Do one thing for {power} this season that the people who lead {power|it|them} cannot ignore."** (:271);
     **"Be given the secrets of {power} to keep, as well as {power|its|their} errands to run."** (:284);
     **"The last thing {power} and {its/their} rivals agreed on in {name} was that the disagreement should not be
     allowed to reach the streets."** (code slots; `src/generators/narrativeText.js:145`);
     **"{name}'s last strong leader died {n} weeks ago, and {power} {is/are} taking over the offices…"**
     (`src/generators/narrativeText.js:186`);
     **"…that {faction} helped cause and {has} been concealing"** (`src/data/stressInstitutionEffects.js:497`).
   - How often: on the 720 census towns, 971 strings changed (918 by number only, 53 by the possessive); on the golden
     525, 899 strings changed (891 and 8). Wrong verbs stored went from 5 to 0, out of 2,311 readings (NAMES-3-HANDBACK.md:83-95).
   - Stands by ruling CV7: "they/their" after a singular-named power ("a power is a body of people").
   - Kind: RULE.
   - Source: `src/data/people/powerSentenceName.js :: powerVerb` (:103), `fillAgreement` (:115).
   - Status: **CONFIRMED**.
2. **The possessive of a name with its role in brackets opens the bracket: "Anuradha Basu (the tavern keeper)'s"
   becomes "the tavern keeper's", and a first mention reads "Masao Deng the brewer's".**
   - Example (NAMES-4-HANDBACK.md:123): "Dhara Kumar kept Anuradha Basu (the tavern keeper)'s name out of a scandal…"
     became "…kept the tavern keeper's name out of a scandal…". The template **"{B} kept {A}'s name out of a scandal
     that ruined two others."** is at `src/data/npcData.js:2336` (code slots).
   - How often: stored "(the role)'s" went from 54 in 33 census towns to 1, and from 8 golden towns to 0
     (NAMES-3-HANDBACK.md:132). The one left is the crime-knowledge secret "Has been reading {name}'s correspondence
     through an intermediary" (the cure was tried and reverted).
   - Kind: RULE.
   - Source: `src/data/people/personMention.js :: qualifiedPossessiveOf` (:199), `qualifiedPossessives` (:319).
   - Status: **CONFIRMED**.
- Survivors named: the generated state-prose pool's "{counterpart} has not yet moved" (6 rendered on the 720), and
  `dmPowerLines.js`'s "{ruler} still rules, and {criminals} still works the streets" (no plural one is born on the 720).

### Point 83 · THE KERNEL'S MIXED KEYED PICK
No wording. A new way to pick a line (`src/kernel/proseHash.js :: pickVariantMixed`) is added for new prose pools. The
old pick is unchanged and no line moves at this point (landings table row 83: "births in production draw with it").
`git diff 43ab0f5eb 0a4edcff3 -- src` shows only `src/kernel/proseHash.js`.

### Point 84 · GOALS (no goal or tie wording twice in one town)
Sources: landings table row 84; GOALS-3-HANDBACK.md §0-§2; GOALS-3-FOR-THE-OWNER.md (every new line, each beside two
existing lines of its kind, "for your veto"); `goals/GOALS-3-PERSONALITY-RESERVE-DRAFT.md`. I checked every line below
with `git grep`: it is absent at 0a4edcff3 (point 83) and present at 31a053445 (point 84's merge).

**What all the new lines share.** They are RESERVE lines: "None is ever DRAWN … reached only when a town would
otherwise print a wording twice, so a town that had no repeat reads exactly as before" (GOALS-3-FOR-THE-OWNER.md:3).
- Old: new (none replaces an existing line).
- Kind: NEW LINE (reserve).
- Where: a person's card. Goal lines print as the card's wants (People tab, the PDF's people pages, the journal).
  Tie lines print as the tie's description (D) and tension (T) between two people.
- How often: the cure that brings them in moved goal strings in 80 of the 525 golden towns (223 strings) and 153
  of the 720 census towns (873 strings). Only pass-two repeats moved (GOALS-3-HANDBACK.md, the confinement row).
- Status: **CONFIRMED** for every line, by the whole line with its slots, unless the line says otherwise.

Rows that change what prints but add no words:
1. **No town prints the same goal sentence twice.** On the 300 test towns, identical sentences in one town went from 3
   to 0 at every size. A sentence beside its mirror went from 306 to 83, a wording used more than twice from 1,165
   to 14, and repeated tie lines from 2,053 to 1,131 (GOALS-3-HANDBACK.md §0). Kind: RULE (rotation, no new draw).
   Source: `src/generators/people/goals.js :: cellCandidates` (:477). Status: **CONFIRMED** (the function).
2. **A person whose own secret is taking money to betray their office or trade no longer also wants something of
   conviction or duty.** That was 55 people in the 300 towns before and none after (GOALS-3-FOR-THE-OWNER.md:8).
   Kind: RULE. Source: `src/data/people/goalSecretRefusals.js`. Status: **CONFIRMED** (the file is at the tip).
3. **"A gentle line is never held on a harsh tie".** Two TIES lines are refused on an enemy tie that is serious or
   mortal, and on a bitter rivalry: "Earn {other}'s respect, if never their friendship." and "Keep the rivalry with
   {other} a fair one, fought in the open, for as long as it lasts.". Kind: RULE. Source:
   `src/data/people/goalFamilies.js :: GOAL_LINE_NOT_ON_TIES` (:218-221). Status: **CONFIRMED**.

The new goal lines (`src/data/people/goalFamilies.js :: GOAL_RESERVE_LINES`, from :1147):
- **TIES / rival_enemy / long (4)**
  - **"Earn {other}'s respect, if never their friendship."** `src/data/people/goalFamilies.js:1202`.
  - **"Leave a name that will be remembered longer than {other}'s."** `src/data/people/goalFamilies.js:1203`.
  - **"Come through the rivalry with {other} no meaner than they went into it."** `src/data/people/goalFamilies.js:1204`.
  - **"Keep the rivalry with {other} a fair one, fought in the open, for as long as it lasts."** `src/data/people/goalFamilies.js:1205`.
- **TIES / rival_enemy / short (2)**
  - **"Keep out of {other}'s way this season, and get on with their own work in peace."** `src/data/people/goalFamilies.js:1198`.
  - **"Quietly learn one thing this season from watching {other} at work."** `src/data/people/goalFamilies.js:1199`.
- **INSTITUTION / solvency / long (4)**
  - **"Make {house} known to every supplier as a house that pays on the day."** `src/data/people/goalFamilies.js:1183`.
  - **"Let {house} grow only as fast as the money comes in, and no faster."** `src/data/people/goalFamilies.js:1184`.
  - **"Leave the accounts of {house} so plain that whoever comes next could take them up."** `src/data/people/goalFamilies.js:1185`. Reworded at the chair's R4 ("accounts" for "books"; GOALS-3-HANDBACK.md §2).
  - **"Deal fairly with everyone {house} deals with, in good years and bad, and be trusted for it."** `src/data/people/goalFamilies.js:1186`.
- **INSTITUTION / solvency / short (2)**
  - **"Put a little by at {house} every week this season, however small the sum."** `src/data/people/goalFamilies.js:1179`.
  - **"Win better terms from one of those who supply {house}, before the season is out."** `src/data/people/goalFamilies.js:1180`. It is not used under a siege (`crisis: siege`).
- **INSTITUTION / charter / long (1)**
  - **"Win rights for every house that does the same work as {house}, not for {house} alone."** `src/data/people/goalFamilies.js:1191`.
- **RANK / enter / short (4)**
  - **"Learn how decisions are really made in {power}, and whose word settles them."** `src/data/people/goalFamilies.js:1151`.
  - **"Have their name put forward for the next place that opens in {power}."** `src/data/people/goalFamilies.js:1152`.
  - **"Keep every promise they make inside {power} this season, however small."** `src/data/people/goalFamilies.js:1153`.
  - **"Speak up for {power} once this season when it costs them something to do so."** `src/data/people/goalFamilies.js:1154`.
- **RANK / enter / long (3)**
  - **"Be given a rank in {power} one day for years of faithful service, and ask for nothing sooner."** `src/data/people/goalFamilies.js:1157`.
  - **"Be trusted by every side inside {power}, so that a quarrel there is brought to them to settle."** `src/data/people/goalFamilies.js:1158`.
  - **"Change one thing about the way things are done in {power}, from the inside."** `src/data/people/goalFamilies.js:1159`.
- **POWER / tense / long (3)**
  - **"Be the one person in {power} that {rival} will always agree to hear."** `src/data/people/goalFamilies.js:1170`.
  - **"Keep {power} out of every quarrel with {rival} that is not truly {power|its|their} own."** `src/data/people/goalFamilies.js:1171`.
  - **"Free {power} of any need for what only {rival} can give."** `src/data/people/goalFamilies.js:1172`.
- **POWER / tense / short (2)**
  - **"Find one matter this season on which {power} and {rival} want the same thing."** `src/data/people/goalFamilies.js:1166`.
  - **"Give {rival} no fair cause for complaint against {power} this season."** `src/data/people/goalFamilies.js:1167`.

The new tie pairs (`src/data/npcData.js :: STRESS_ECONOMIC_EFFECTS`, each pool's reserve). In print, a
person's second mention in one sentence becomes a pronoun or role (point 77):
- **mutual_leverage (5) · type `political`**
  - D **"{A} cannot finish what they have started without {B}'s help, and {B} cannot finish theirs without {A}'s. Neither lets the other forget it."** `src/data/npcData.js:2201`
    T **"{A} wants the arrangement with {B} written down and witnessed. {B} would rather keep it a matter of word."** `src/data/npcData.js:2230`
  - D **"{A} needs {B}'s goodwill this year, and {B} will need {A}'s the next. Both of them have counted the years."** `src/data/npcData.js:2203`
    T **"{A}'s year of need has come early, and {B} has not yet decided how generous to be."** `src/data/npcData.js:2232`
  - D **"{A} hears of trouble early and {B} hears of opportunity early, and each passes the word to the other a day before anyone else."** `src/data/npcData.js:2205`
    T **"{A} learned of something last week and told {B} a day late. {B} has noticed the day."** `src/data/npcData.js:2234`
  - D **"{A} and {B} know exactly what each would refuse the other, and so neither ever asks for it."** `src/data/npcData.js:2207`
    T **"{B} needs something this season that lies just past what {A} has always refused."** `src/data/npcData.js:2236`
  - D **"{A} can open doors for {B} that {B} could never open alone, and {B} does the same for {A} in other places. Each uses the other sparingly."** `src/data/npcData.js:2209`
    T **"{A} has asked {B} for an introduction {B} would rather keep to themselves."**. **PLAUSIBLE, in a later form.** At the tip the line ends "…would rather keep to
    {reflexive}." (`src/data/npcData.js:2238`, a later ruling's reflexive slot, "E8 (WORDS-1)"), so the words
    "…keep to themselves." are not at the tip as point 84 wrote them. See NOT FOUND.
- **old_debt (2) · type `debtor_creditor`, debtor first ({A} owes {B})**
  - D **"{B} once spoke up for {A} when it cost {B} something to do it. {A} has never been asked for anything in return."** `src/data/npcData.js:2342`
    T **"{B} has asked {A} to speak up for someone else, as {B} once spoke up for {A}."** `src/data/npcData.js:2362`
  - D **"{B} stood surety for {A} once, and {A} has kept every term since so that {B} would never have to pay."** `src/data/npcData.js:2344`
    T **"{B}'s surety for {A} still stands, and {B} would like to be released from it."** `src/data/npcData.js:2364`
- **peer_rivalry (2) · type `rival`**
  - D **"{A} and {B} have made each other better by the contest, and each would admit it, though never to the other."** `src/data/npcData.js:2108`
    T **"{B} has come out ahead three times running. {A} has said nothing and started earlier each morning."** `src/data/npcData.js:2125`
  - D **"{A} and {B} were friends before they were rivals, and still are on the days the contest rests."** `src/data/npcData.js:2110`
    T **"{A} needs {B}'s help with something outside the contest, and has not yet found a way to ask."** `src/data/npcData.js:2127`
- **wary_alliance (2) · type `ally`**
  - D **"{A} and {B} want the same thing for the settlement, for different reasons, and keep their reasons to themselves."** `src/data/npcData.js:2262`
    T **"{B} has asked {A} for those reasons at last, and {A} has not decided how much to say."** `src/data/npcData.js:2282`
  - D **"{A} and {B} are allies on one matter only, agreed in plain terms, and never stretch it to anything else."** `src/data/npcData.js:2264`
    T **"{B} has asked {A} to stretch the alliance to a second matter. {A} has not said yes or no."** `src/data/npcData.js:2284`
- **mentor_legacy (2) · type `mentor_student` ({A} the teacher)**
  - D **"{A} still gives {B} advice now and then, unasked, and {B} still hears out every word of it."** `src/data/npcData.js:2154`
    T **"{B} has stopped answering {A}'s advice, though {B} still follows most of it."** `src/data/npcData.js:2172`
  - D **"{A} taught {B} patience, which {A} never managed to learn."** `src/data/npcData.js:2156`
    T **"{B} means to take a pupil this year and has not yet asked {A}'s blessing."** `src/data/npcData.js:2174`

The new PERSONALITY reserve lines (16, for 13 cells that had run out of lines; approved at 13:32 UTC. Line 7 was
reworded by the chair. `src/data/people/goalFamilies.js :: GOAL_RESERVE_LINES.PERSONALITY`):
- greed / short: **"Spend nothing this season that someone else could be made to pay for."** `src/data/people/goalFamilies.js:1214`
- greed / long: **"Have half the people here owing them money."** `src/data/people/goalFamilies.js:1217`
- hunger_for_status / long: **"Live in the finest house here, and have everyone know whose it is."** `src/data/people/goalFamilies.js:1222`
- fear / long: **"Never again owe anything to someone who could use it against them."** `src/data/people/goalFamilies.js:1227`
- forbidden_patron / long: **"Be everyone's confidant, and no one's friend."** `src/data/people/goalFamilies.js:1232`; **"Keep a foot in every camp here, and let each camp think it is the only one."** `src/data/people/goalFamilies.js:1233`
- kindness / short: **"Keep company this season with someone who is grieving."** `src/data/people/goalFamilies.js:1238`
- kindness / long: **"Forgive everyone who has ever wronged them, and mean it."** `src/data/people/goalFamilies.js:1241`
- sway / short: **"Be proved right this season about something everyone else doubted."** `src/data/people/goalFamilies.js:1246`
- sway / long: **"Never once be seen to back down."** `src/data/people/goalFamilies.js:1249`; **"Have a following who would go wherever they lead."** `src/data/people/goalFamilies.js:1250`
- grudge / short: **"Spoil one good thing this season for someone who once slighted them."** `src/data/people/goalFamilies.js:1255`
- grudge / long: **"See the people who looked down on them come asking for their help."** `src/data/people/goalFamilies.js:1258`; **"Never let a single wrong done to them be forgotten."** `src/data/people/goalFamilies.js:1259`
- impulse / short: **"Slip away for a few days this season, and tell no one where."** `src/data/people/goalFamilies.js:1264`
- impulse / long: **"Never do a day's work they do not feel like doing."** `src/data/people/goalFamilies.js:1267`

### Point 85 · THE PAGE ROUND'S PEOPLE-AND-PLACE HALF (L2, the arrival paragraph's thin pools deepened; S9, a secret that fits its holder)
Sources: landings table row 85; page/PAGE-6-HANDBACK.md §00, §3, §4; page/OWNER-ARRIVAL-LINES.md ("the 79 lines beside
their pools"). It landed at 062504aa8 (seventh record :5464). I checked every line below with `git grep`: it is absent at 8196e5712
(the line before) and present at c7687030b (point 85's merge).

**What all the new arrival lines share.**
- Old: new. 76 lines were appended to the thinnest pools and three are the fish lines' "lean years" twins. "0 existing
  lines moved or reworded" (OWNER-ARRIVAL-LINES.md:20).
- Kind: NEW LINE (the last three in the fish pool are TWINS).
- Where: the arrival paragraph, printed on the Overview tab (every audience), in the PDF's Overview and in the
  journal. How often: the arrival paragraph changed in 517 of the 525 golden towns and 654 of the 720 census towns
  (PAGE-6-HANDBACK.md §00). On the 300 test places, three places made one after another share a sentence 14.2% of
  the time, down from 22.9%.
- Source: `src/data/narrativeData.js :: ARRIVAL_SCENES` (from :14) and `src/data/arrivalProse.js ::
  ARRIVAL_PEOPLE` (:413), `ARRIVAL_TENSIONS` (:552) and `ARRIVAL_SENSES` (:54).
- Status: **CONFIRMED** for every line. I searched for its longest slot-free stretch, at least nine words; `{name}` is
  a code slot.
- Declarations: a line marked "needs …" prints only where the place has it, and one marked "not under …" does not
  print under that crisis. They are quoted from the record's italics.

- **ARRIVAL_SCENES.market (4 lines at the base, +3)**
  - **"Every path into {name} seems to lead to the same place, and you follow the people carrying baskets until it does."** `src/data/narrativeData.js:27`
  - **"Awnings of every colour cover the middle of {name}, and the buying and selling under them has settled into a steady hum."** `src/data/narrativeData.js:29`
  - **"Someone on the road into {name} asks whether you are buying or selling, and seems satisfied with either answer."** `src/data/narrativeData.js:31`
- **ARRIVAL_SCENES.river (4 lines at the base, +4)**
  - **"The road into {name} follows the river for the last mile, and the settlement grows along the bank before it grows away from it."** `src/data/narrativeData.js:44`
  - **"You come into {name} along the riverbank, where steps go down to the water and someone is filling a bucket at the bottom of them."** `src/data/narrativeData.js:46`
  - **"Trees lean over the river on the way into {name}, and the first houses stand just above the line where the bank turns to mud."** `src/data/narrativeData.js:48`
  - **"The river bends around {name}, so that you see the settlement twice on the way in: once across the water, and once on arriving."** `src/data/narrativeData.js:50`
- **ARRIVAL_SCENES.port (6 lines at the base, +3)**
  - **"The last stretch of road into {name} runs beside the sea, and the sound of the surf keeps you company the whole way."** (needs coast) `src/data/narrativeData.js:69`
  - **"Gulls ride the wind above {name}, and the roofs nearest the water are crusted pale with salt."** (needs coast) `src/data/narrativeData.js:71`
  - **"Boats ride at their moorings in the harbour below {name}, and the smell of tar and rope comes up the road to meet you."** (needs docks) `src/data/narrativeData.js:73`
- **ARRIVAL_SCENES.smoke (4 lines at the base, +3)**
  - **"Smoke on the skyline is all you see of {name} for the last hour of the road, and then the roofs are suddenly there."** `src/data/narrativeData.js:84`
  - **"The wind brings you the smoke of {name} in gusts, now strong, now gone, as the road winds toward it."** `src/data/narrativeData.js:85`
  - **"Woodsmoke hangs low over {name} in the morning air, and the roofs show through it one at a time as you come closer."** `src/data/narrativeData.js:86`
- **ARRIVAL_SCENES.ordinary (7 lines at the base, +6)**
  - **"The first building you pass on the way into {name} is somebody's house, and so is the second, and so, it turns out, is most of the rest."** `src/data/narrativeData.js:115`
  - **"A dog trots out to look you over on the road into {name}, decides you are of no interest, and trots back."** `src/data/narrativeData.js:117`
  - **"Washing hangs in the yards along the road into {name}, and someone calls a greeting from behind it without looking to see who you are."** `src/data/narrativeData.js:119`
  - **"A cart has stopped half across the road into {name} while its driver talks to someone over a fence, and nobody minds going round it."** `src/data/narrativeData.js:121`
  - **"{name} does not announce itself: the road simply gathers more doors, then a well, and then you are in it."** `src/data/narrativeData.js:123`
  - **"{name} has no one thing to look at as you come in, only a great many small ones: a mended fence, a painted door, a bench beside a house."** `src/data/narrativeData.js:125`
- **ARRIVAL_PEOPLE.germanic (4 lines at the base, +3)**
  - **"A pedlar has opened his pack on a doorstep, and a household gathers round to look before anyone admits to wanting anything."** (not under a siege) `src/data/arrivalProse.js:420`
  - **"A neighbour turns up unasked to help with a roof, and the household makes a note of it, because the day will be owed back."** `src/data/arrivalProse.js:421`
  - **"Loaves of dark rye are carried home under arms, still warm from somebody's oven."** (not under hunger) `src/data/arrivalProse.js:422`
- **ARRIVAL_PEOPLE.latin (4 lines at the base, +3)**
  - **"A small lamp burns in a niche beside a doorway, with an offering set before it."** `src/data/arrivalProse.js:430`
  - **"Two men shake hands on a bargain and then, to be sure, have it written down."** `src/data/arrivalProse.js:431`
  - **"A family's name is painted on a new bench by the road, so that everyone who sits on it knows whom to thank."** `src/data/arrivalProse.js:432`
- **ARRIVAL_PEOPLE.celtic (4 lines at the base, +3)**
  - **"A boy is introduced to a neighbour as the household's foster-son, and is treated in every way as one of its own."** `src/data/arrivalProse.js:440`
  - **"Two neighbours clasp hands on a promise at the roadside, and both make sure someone sees them do it."** `src/data/arrivalProse.js:441`
  - **"A covered dish is carried to a neighbour's door as a gift, and the neighbour is already looking for something to send back."** (not under hunger) `src/data/arrivalProse.js:442`
- **ARRIVAL_PEOPLE.arabic (5 lines at the base, +3)**
  - **"Bread is set out at a doorway for whoever needs it, and the household that set it there does not wait to be thanked."** (not under hunger) `src/data/arrivalProse.js:452`
  - **"Neighbours gather in a courtyard to hear an older man talk two of them out of a disagreement."** `src/data/arrivalProse.js:453`
  - **"A buyer short of coin leaves with his goods anyway, on a neighbour's word that he is good for it."** `src/data/arrivalProse.js:454`
- **ARRIVAL_PEOPLE.norse (5 lines at the base, +3)**
  - **"A household counts its winter stores aloud at the door of its storehouse, and the neighbours listen to the count."** (not under hunger) `src/data/arrivalProse.js:463`
  - **"An old man recites a point of law from memory, and nobody listening needs to ask where he learned it."** `src/data/arrivalProse.js:464`
  - **"A silver ring is cut in two to settle a bargain, and each side weighs his piece in his palm."** `src/data/arrivalProse.js:465`
- **ARRIVAL_PEOPLE.slavic (5 lines at the base, +3)**
  - **"An elder of the household stands at the door and sends each of the younger ones off to their share of the day's work."** `src/data/arrivalProse.js:474`
  - **"Neighbours sit together on a bench, shredding cabbage into one tub to be salted down for the winter."** (not under hunger) `src/data/arrivalProse.js:475`
  - **"A cup of water stands on a windowsill for the household's dead, and nobody touches it."** `src/data/arrivalProse.js:476`
- **ARRIVAL_PEOPLE.east_asian (5 lines at the base, +3)**
  - **"A boy recites his lessons on a doorstep while an older relative listens for mistakes."** `src/data/arrivalProse.js:485`
  - **"The younger members of a household stand aside at a doorway to let the eldest through first."** `src/data/arrivalProse.js:486`
  - **"Inside an open door, tablets bearing the names of the household's dead stand on a shelf, with a small offering before them."** `src/data/arrivalProse.js:487`
- **ARRIVAL_PEOPLE.mesoamerican (5 lines at the base, +3)**
  - **"The scrape of a grinding stone comes from a doorway, where someone is making the day's maize dough."** (not under hunger) `src/data/arrivalProse.js:496`
  - **"A household sets a small offering of flowers at its threshold and lights a pinch of resin beside it."** `src/data/arrivalProse.js:497`
  - **"Neighbours are counted off by name for their turn of work on the common ground, and nobody's name is skipped."** `src/data/arrivalProse.js:498`
- **ARRIVAL_PEOPLE.south_asian (5 lines at the base, +3)**
  - **"A doorstep has been washed and marked with a pattern in white powder, and people step around it."** `src/data/arrivalProse.js:507`
  - **"Three generations of one family sit at the same work in one doorway, the youngest watching the oldest."** `src/data/arrivalProse.js:508`
  - **"Two neighbours disagree over whose turn it is at the water, and a third reminds them both of the order."** `src/data/arrivalProse.js:509`
- **ARRIVAL_PEOPLE.steppe (5 lines at the base, +3)**
  - **"A rider comes in from the open country with news, and a knot of people gathers before he has dismounted."** (not under a siege) `src/data/arrivalProse.js:518`
  - **"A family loads its belongings for the season's move, and the neighbours who are staying help tie the load."** (not under a siege) `src/data/arrivalProse.js:519`
  - **"An old woman flicks a few drops from her cup toward the sky before she drinks."** (not under hunger) `src/data/arrivalProse.js:520`
- **ARRIVAL_PEOPLE.greek (5 lines at the base, +3)**
  - **"A young man practises a speech under his breath as he walks, stopping now and then to try a line again."** `src/data/arrivalProse.js:530`
  - **"Members of some association walk together, each wearing the same small badge, and greet one another by it."** `src/data/arrivalProse.js:531`
  - **"A list of who paid for the last festival is painted on a wall, the largest givers first."** `src/data/arrivalProse.js:532`
- **ARRIVAL_PEOPLE.mixed (4 lines at the base, +3)**
  - **"Two doorways side by side hang the charms of two different traditions, and both households seem content with the arrangement."** `src/data/arrivalProse.js:540`
  - **"A girl answers her mother in one tongue and her grandmother in another without missing a step."** `src/data/arrivalProse.js:541`
  - **"Houses along the lane are built in two different manners, and a few have borrowed a little of each."** `src/data/arrivalProse.js:542`
- **ARRIVAL_TENSIONS.poor (4 lines at the base, +4)**
  - **"Roofs sag in places, and the repairs that have been made were made with whatever came to hand."** `src/data/arrivalProse.js:577`
  - **"Shoes here are worn until they are mostly mending."** `src/data/arrivalProse.js:578`
  - **"Doors and shutters here have been mended more often than they have been painted."** `src/data/arrivalProse.js:579`
  - **"People count their coins carefully before parting with any of them."** `src/data/arrivalProse.js:580`
- **ARRIVAL_TENSIONS.prosperous (4 lines at the base, +5)**
  - **"Doorsteps are swept, shutters are painted, and the brass on more than one door has been polished."** `src/data/arrivalProse.js:589`
  - **"Here and there a house has been added to lately, the new timber still pale beside the old."** `src/data/arrivalProse.js:590`
  - **"People here dress a little better than the work in front of them requires."** `src/data/arrivalProse.js:591`
  - **"A new cart stands in a yard with its paint barely dry, and its owner keeps finding reasons to walk past it."** `src/data/arrivalProse.js:592`
  - **"Window boxes of flowers hang below more than one sill."** `src/data/arrivalProse.js:593`
- **ARRIVAL_SENSES[smiths].dominant (8 lines at the base, +3)**
  - **"Soot from the forges has darkened the house fronts of {name} nearest the smithies."** (needs institution: smith,tier: ≥ town) `src/data/arrivalProse.js:83`
  - **"More than one person you pass has the burn-scarred hands of someone who works at a forge."** (needs institution: smith,tier: ≥ town) `src/data/arrivalProse.js:84`
  - **"Old horseshoes and broken tools lie in a pile behind a smithy, waiting to go back into the fire."** (needs institution: smith,tier: ≥ town) `src/data/arrivalProse.js:85`
- **ARRIVAL_SENSES[fish].dominant (6 lines at the base, +6)**
  - **"Talk in {name} turns to fish sooner or later, whatever it started on."** (needs trade at work: fish; not under hunger) `src/data/arrivalProse.js:192`
  - **"A gutting knife hangs by more than one doorway, its blade worn thin with use."** (needs trade at work: fish; not under hunger) `src/data/arrivalProse.js:193`
  - **"Even the dogs here smell faintly of fish, and nobody but you seems to notice."** (needs trade at work: fish; not under hunger) `src/data/arrivalProse.js:194`
  - **"Talk in {name} turns to fish sooner or later, and lately to how few there are."** (twin of "Talk in {name} turns to fish sooner or later, whatever it started on.") `src/data/arrivalProse.js:197`
  - **"A gutting knife hangs by more than one doorway, and few of them have seen much use of late."** (twin of "A gutting knife hangs by more than one doorway, its blade worn thin with use.") `src/data/arrivalProse.js:198`
  - **"The dogs here still run to meet anyone coming up from the water, and get little for it these days."** (twin of "Even the dogs here smell faintly of fish, and nobody but you seems to notice.") `src/data/arrivalProse.js:199`
- **ARRIVAL_SENSES[livestock].lines (5 lines at the base, +3)**
  - **"Hoofprints and dung mark the lane, and you learn quickly to watch where you step."** `src/data/arrivalProse.js:235`
  - **"An animal bawls from a byre somewhere close, and another answers it."** `src/data/arrivalProse.js:236`
  - **"Someone leads a single beast along the lane on a halter, talking to it the whole way."** (colour line) `src/data/arrivalProse.js:237`
- **ARRIVAL_SENSES[arcane].dominant (7 lines at the base, +3)**
  - **"Sigils are scratched into door frames here and there, and not all of them are for show."** (needs trade at work: arcane) `src/data/arrivalProse.js:400`
  - **"People in {name} step around a chalked circle on the ground without looking down, the way people elsewhere step around a puddle."** (needs trade at work: arcane) `src/data/arrivalProse.js:401`
  - **"Snatches of talk in the lanes of {name} are full of spellwork's own words, used as plainly as talk of the weather."** (needs trade at work: arcane) `src/data/arrivalProse.js:402`

The fish twins were approved by the chair at 17:13 UTC. Each is the twin of its original, and needs what the original
needs minus the fish (PAGE-6-HANDBACK.md §4).

**S9: a secret that fits its holder.** No new words.
- Rule: a person holding another calling's wrong (for example, a priest running a protection racket on the merchants)
  is given, without a new draw, the next secret of their own pool that fits them. In a town with no market, the
  merchants' secret is rewritten for "households" after the settling, so the no-market rewrite gap is closed.
- How often: on the 300 places, 120 people's secrets moved. Clergy holding such a secret fell from 9.8% to 4.5%,
  justice from 9.9% to 7.7%, and the watch from 1.1% to 0.4%. 41 keep theirs (OWNER-ARRIVAL-LINES.md:3-12).
  Stored: npcs[].secret.what and .stakes moved in 167 golden and 171 census documents (PAGE-6-HANDBACK.md §00).
- Kind: RULE. Source: `src/generators/npc/factionLeaderSecret.js :: settleMisfitSecrets`, called once at
  `src/generators/narrativeGenerator.js:977`. Status: **CONFIRMED** (the call).
- Not in this point: L4, the F5 cure (A-NARROW), ARRIVAL-LINES-2 and SECRET-LINES all passed to PAGE-8 (landings
  table row 85, "CARRIED").

### Point 86 · THE PAGE ROUND'S DISPLAY HALF, FIRST LANDING (render only: CARD, CARD-SERVED, MAGIC, MAGIC-AUDIENCE, OUTPUT with OUTPUT-FIX, SAFETY, SAFETY-MOUNT, PIN-FIX)
Sources: landings table row 86; page/PAGE-1-HANDBACK.md (rulings 4 and 5: S1 to S5); page/words/PAGE-1-WORDS.md (the
words "beside what it replaces", sent to the chair before the merge); page/PAGE-4-HANDBACK.md (rulings 10, 12, 13 and
16, and the merges); page/briefs/OUTPUT-FIX.md (the chair's words of 15:16 UTC, verbatim); page/build/SAFETY/tally.out.txt.
Nothing under `src/generators/` or `src/data/` changed, and no stored field of a born town moved. I checked with
`git grep` that each new phrase below is absent at 062504aa8 (the line before) and present at a64619510 (point 86).

1. **"Standing first of {power}, {weight}"**. Two powers are joined by "; ". A card first of no power has no row.
   - Example from the source: "first of Council, the strongest power here".
   - Old: "Standing marginal" / "established" / "commanding" (the stored influence band, which had been misread).
   - Where: a person's card (People tab) and the PDF's people pages (label "Standing").
   - Kind: LABEL and a NEW LINE.
   - Source: `src/domain/display/cardStandingRead.js :: cardStandingLine` (:76), shown at
     `src/components/new/npcComponents.jsx:581`, `src/pdf/sections/NotableNPCs.jsx:200` and `src/pdf/lib/viewModel.js:760`.
   - Status: **CONFIRMED**.
2. **The weight words**: **"the only power here"**, **"the strongest power here"**, **"the second strongest power
   here"**, **"the third strongest power here"**, **"the joint strongest power here"** (and "joint second" and "joint
   third"), **"the stronger power here"**, **"the weaker power here"**, **"as strong as the other power here"**,
   **"the weakest power here"**, **"the joint weakest power here"**, **"one of the lesser powers here"**.
   - Each power is ranked by its own figure among the powers of the page in hand. On a shared or public page, only the
     powers that page shows are ranked (PAGE-1-WORDS.md:15-19).
   - Kind: WORD (vocabulary).
   - Source: `src/domain/display/cardStandingRead.js :: powerWeightHere` (:33-51).
   - Status: **CONFIRMED** (the ordinal and "joint " words are joined in code at :26 and :47-48).
3. **"First of: {power}, {weight}"** (the journal's row).
   - Old: "Influence: {band}".
   - Where: the journal's person page.
   - Kind: LABEL.
   - Source: `src/foundry/journalPages.js:229` (`kv('First of', …)`).
   - Status: **CONFIRMED**.
4. **"{name} holds a tie to them: {kind}"**, or **"{name} holds a tie to them"** where the tie has no kind.
   - Old: "CALLED BY {name} · {kind}".
   - Where: the tie header on a person's card.
   - Kind: HEADING.
   - Source: `src/components/new/npcComponents.jsx:550`.
   - Status: **CONFIRMED**.
5. **Three things taken away:** the card header's ●/●●/●●● dots; the People tab's tally "N high influence · M
   moderate"; and its "●●● High / ●● Moderate / ● Low" filter. All three printed the misread band.
   - Old: as quoted. The chair accepted removing the filter (PAGE-4 ruling 10 (2)).
   - Kind: MARK, LABEL and button taken away.
   - Source: `src/components/new/npcComponents.jsx:292`, `src/components/new/tabs/NPCsTab.jsx:78` and :110 (each the
     removal note).
   - Status: **CONFIRMED** (the notes; the old words no longer print).
6. **CARD-SERVED: a power on the page that has no figure prints "first of {power}" with no weight.** The Standing row
   names only powers that the page in hand holds.
   - Kind: RULE.
   - Source: `src/domain/display/cardStandingRead.js :: cardFirstOfWeights` (:60-70) and `cardStandingLine` (:76).
   - Status: **CONFIRMED**.
7. **"The {place} leans on magic for {chains}, but its arcane strength is {strength}."** and **"Nothing in the {place}
   depends on magic, though its arcane strength is {strength}."**
   - The strength words: **"very weak"**, **"weak"**, **"fair"**, **"strong"**.
   - Old: nothing.
   - Where: the Overview, as the note on the reliance tag, only where the two measures stand two steps apart: 26 of the
     chair's 300 towns (build/MAGIC/measure.out.txt:1). It prints to every audience and names only the chains that the
     same audience's Magic tab prints (PAGE-4 ruling 12; MAGIC-AUDIENCE).
   - Kind: NEW LINE and WORD.
   - Source: `src/domain/display/magicMeasuresApart.js :: magicMeasuresApartLine` (:130; the lines at :148 and :151; the words at :48).
   - Status: **CONFIRMED**.
8. **"Magic in the world at large, not the {place}'s own:"**
   - Old: nothing (the headline word, e.g. "Medium", stood alone).
   - Where: the Magic tab, a caption over the headline. PIN-FIX raised its size to the phone's prose floor and changed
     no words.
   - Kind: HEADING.
   - Source: `src/domain/display/magicMeasuresApart.js:117`.
   - Status: **CONFIRMED**.
9. **"It gets {fraction} of what its work could yield."**, **"It gets {fraction} of what its work could yield, held back
   by having no market."**, **"It gets all its work could yield."** and **"It gets more than its work alone could
   yield."**
   - The fractions: **"very little"**, **"about a fifth"**, **"about a quarter"**, **"about a third"**, **"about
     half"**, **"about two thirds"**, **"about three quarters"**, **"about four fifths"**, **"nearly all"**.
   - Old: "{n}/100" beside the prosperity word on the Economics header, and the bare figure in the PDF's Economics strip.
     OUTPUT-FIX reworded three fractions before the merge ("about two parts in three", "about three parts in four",
     "about four parts in five"), so those never reached the line.
   - The market clause prints only below "nearly all" and only where the place has no market. It is declared
     `excludes: ['market']`, and no other drag is ever named (PAGE-4 ruling 13; OUTPUT-FIX).
   - Where: the Economics tab's header and the PDF's Economics strip, wherever the record holds the figure.
   - Kind: NEW LINE (it replaces a figure) and WORD.
   - Source: `src/domain/display/outputInWords.js :: outputInWords` (:92-102; fractions :53-63), shown at
     `src/components/new/tabs/EconomicsGlance.jsx:113` and `src/pdf/lib/viewModelBodySlices.js:78`.
   - Status: **CONFIRMED**.
10. **"{Label} day to day; {clauses}."**, and in the PDF **"Safety: {Label} day to day; {clauses}."**
    - The clauses, joined with ", and": **"the law has broken down"**, **"the law is weak"**, **"the law is stretched
      but standing"**, **"the law holds"**, **"the law is strong"**, **"the ruling seat is partly in criminal hands"**,
      **"the ruling seat is run by the criminals"**, **"crime is rising faster than those in charge can answer it"**.
    - Example: "Moderate day to day; crime is rising faster than those in charge can answer it." (49 of the 300).
    - Old: nothing (the Safety word alone).
    - Where: beside the Safety word on the Overview and Defense tabs, on the owner's page only, and in the DM's own PDF
      (Overview and Defense chapters). It prints where the Safety word and Law & order stand two or more steps apart
      (either way up), where the seat is in criminal hands under a calm word, or under a crime wave. How often: 107 of
      the chair's 300 towns and 251 of the 720 census towns (build/SAFETY/tally.out.txt:1-2 and :19-20).
    - Public, player and shared pages print the Safety word exactly as before (PAGE-1 ruling S4; the chair approved the
      words at 15:16 UTC, PAGE-4 ruling 16).
    - Kind: NEW LINE and WORD.
    - Source: `src/domain/display/safetyShown.js :: safetyQualifierOf` (:94-104; words :53-65), `safetyQualifierLed`
      (:133); shown at `src/components/new/tabs/OverviewTab.jsx:207`, `DefenseTab.jsx:322`,
      `src/pdf/sections/Overview.jsx:108` and `DefenseSecurity.jsx:93`.
    - Status: **CONFIRMED**.
- SAFETY-MOUNT and PIN-FIX added no words. SAFETY-MOUNT is the tabs' audience; PIN-FIX is the caption's size and the
  re-taken pins.

### Point 87 · THE SAMENESS DOOR (the measuring tool)
No wording. It landed 2026-11-21 23:39 UTC at 89ab44e34 (merge 5dff29db5; eighth record :2075). There is no file under
`src/`: `git diff a64619510 5dff29db5 -- src` is empty. It adds a measuring script and two lint walkers.

### Point 88 · THE TRADITIONS CARD'S DESCRIPTIONS (TRAD cf5b24079)
Sources: landings table row 88; the eighth record :2128-2131 ("POINTS 88 TO 91 ARE LANDED AND PUSHED", merge f26e934c6);
traditions/TRAD-5-HANDBACK.md §1-§3; traditions/TRAD-5-MEASURES.txt; traditions/TRAD-5-SAMPLES-30.txt;
traditions/TRAD-5-FOR-THE-OWNER-SHARED-PAGE.txt. The owner's words: "give appropriate descriptions per tradition that
draws from coherently the history, power, economy, institutions" and "Don't invent drama" (TRAD-5-HANDBACK.md §1.1).

**What all the rows below share.**
- Old: new. Before this point a tradition had no description. The traditions themselves are unchanged.
- Where: under each tradition on the Traditions card, in the PDF, and on the shared page. In the 432 sample towns,
  1,232 rites print a description. 633 name a house that keeps the rite, 474 the ruling power and 125 no keeper. 387
  go back to the founding, and 45 rites of the dead are kept in memory of a disaster the town's history holds
  (TRAD-5-MEASURES.txt). No town prints a sentence twice (it was 94 of 432 at the first cut).
- Kind: NEW LINE, built from the pools below. Its first sentence is **"{lead} that {gloss}."** (or **"{lead}."**),
  followed by a keeper sentence and then a sentence of where it comes from or who pays.
  Example (TRAD-5-SAMPLES-30.txt, 2): "A feast kept as of old that remembers the charter. The Elder Council oversees
  it. Xingang has kept it since its founding 129 years ago by a discharged soldier who liked the view and had nowhere
  better to be."
- Source: the composer `src/domain/traditions/traditionDescription.js` (the first sentence at :523) and the table
  `src/data/traditionDescriptionTable.js` (each block's line is given below).
- Status: **CONFIRMED** for every phrase. Each is quoted from the table at 691ea8fdf4. Comparing the table at f26e934c6
  (point 88's merge) with the tip, only the lines' ids were added later (point 121); no text changed.
- The shared page's description prints the founding without the founder (the "bare" founding frames below) and
  names a remembered disaster by its kind (TRAD-5-FOR-THE-OWNER-SHARED-PAGE.txt).

- **The leads, by act (WORD; a feast or fair lead that cannot stand under a crisis yields to its twin)**: `ACT_LEADS` (:64)
  - feast: **"A common feast"** (not under hunger); **"A feast eaten in common"** (not under hunger); **"A feast at long tables"** (not under hunger); **"A feast shared among neighbours"** (not under hunger); **"A feast day"** (twin of "A common feast"); **"A feast day kept by custom"** (twin of "A feast eaten in common"); **"A feast kept as of old"** (twin of "A feast at long tables"); **"A feast day kept as of old"** (twin of "A feast shared among neighbours")
  - procession: **"A procession"**; **"A walking procession"**; **"A procession on foot"**; **"A slow procession"**
  - vigil: **"A vigil"**; **"A night's vigil"**; **"A quiet vigil"**; **"A vigil kept through the night"**
  - contest: **"A day of contests"**; **"A contest"**; **"A day of games and contests"**; **"A friendly contest"**
  - fair: **"A fair"**; **"A fair of stalls and trading"** (not under a threat); **"A fair with traders from outside"** (not under a threat); **"A fair day"**; **"A fair kept by custom"** (twin of "A fair of stalls and trading"); **"A fair kept as of old"** (twin of "A fair with traders from outside")
  - offering: **"A day of offerings"**; **"An offering"**; **"An offering made in common"**; **"A day of small offerings"**
- **The glosses after "that", by element (WORD)**: `ELEMENT_GLOSS` (:111)
  - founding: **"marks the founding"**; **"honours the founding"**; **"remembers the founding days"**
  - first-landing: **"marks the first landing"** (needs navigable); **"remembers the first landing"** (needs navigable); **"honours the first boats to come ashore"** (needs navigable)
  - charter: **"honours the charter"**; **"marks the granting of the charter"**; **"remembers the charter"**
  - hearth: **"honours hearth and household"**; **"blesses hearth and home"**; **"honours home and family"**
  - harvest: **"gives thanks for the harvest"** (not under hunger); **"is held for the harvest"** (twin of "gives thanks for the harvest"); **"marks the gathering of the harvest"**; **"gives thanks for what the fields have given"** (not under hunger); **"is held for what the fields give"** (twin of "gives thanks for what the fields have given")
  - river: **"honours the river"** (needs river); **"blesses the river"** (needs river); **"honours the river and its waters"** (needs river)
  - stone: **"honours the standing stones"**; **"honours the old standing stones"**; **"stays true to the standing stones"**
  - the-dead: **"remembers the dead"**; **"honours the dead"**; **"remembers those who came before"**
  - field: **"blesses the fields"**; **"honours the fields"**; **"blesses the furrows"**
  - forge: **"honours the forge"** (needs institution: smith); **"blesses the forge"** (needs institution: smith); **"honours the smith's craft"** (needs institution: smith)
  - market: **"celebrates the market"** (needs market); **"honours the market"** (needs market); **"blesses the market and its trade"** (needs market)
  - hunt: **"honours the hunt"**; **"blesses the hunt"**; **"marks the hunting season"**
  - long-sun: **"marks the long days of high summer"**; **"marks midsummer"**; **"honours the long summer sun"**
  - tide: **"honours the tide"** (needs coast); **"blesses the tide"** (needs coast); **"honours the sea and its tides"** (needs coast)
  - greening: **"welcomes the year's new growth"**; **"marks the coming of spring"**; **"honours the first green of the year"**
  - stars: **"is held under the stars"**; **"honours the stars"**; **"marks the courses of the stars"**
- **The keeper sentences, by a house (NEW LINE; {house} and {person}, {title} are slots)**: `HOUSE_FRAMES` (:197)
  - body: **"It is kept by {house}."**; **"Its keeping falls to {house}."**; **"It is in the keeping of {house}."**
  - bodyPerson: **"It is kept by {house}, and {person}, {title}, presides."**; **"Its keeping falls to {house}; {person}, {title}, presides."**; **"It is in the keeping of {house}, with {person}, {title}, presiding."**
  - place: **"It is held at {house}."**; **"It is kept at {house}."**; **"It takes place at {house}."**
  - placePerson: **"It is held at {house}, where {person}, {title}, presides."**; **"It is kept at {house}, where {person}, {title}, presides."**; **"It takes place at {house}, with {person}, {title}, presiding."**
  - placePower: **"It is held at {house}, in the keeping of {power}."**; **"It is kept at {house} and falls to {power}."**; **"It takes place at {house}; it falls to {power}."**
- **The keeper sentences, by a power (NEW LINE; {Power} {oversees} etc. take the power's number)**: `POWER_FRAMES` (:220)
  - seat: **"It is overseen by {power}."**; **"It falls to {power}."**; **"{Power} {oversees} it."**
  - religious: **"It falls to {power}."**; **"It is in the keeping of {power}."**; **"{Power} {keeps} it."**
  - merchantry: **"Its cost is met by {power}."**; **"It is paid for by {power}."**; **"{Power} {meets} its cost."**
- **The "too" sentences for a keeper's fourth or fifth rite in one town (NEW LINE; 8 rites of the 1,232)**: `KEEPER_FRAMES_TOO` (:245)
  - body: **"It too is in the keeping of {house}."**; **"This one, too, is kept by {house}."**
  - bodyPerson: **"Its keeping, too, falls to {house}."**; **"It, too, is kept by {house}."**
  - place: **"It too is held at {house}."**; **"This one, too, is kept at {house}."**
  - placePerson: **"It too takes place at {house}."**; **"This one, too, is held at {house}."**
  - placePower: **"It too is held at {house}, in the keeping of {power}."**; **"This one, too, is kept at {house} and falls to {power}."**
  - seat: **"It too falls to {power}."**; **"{Power} {oversees} this one as well."**
  - religious: **"It too is in the keeping of {power}."**; **"{Power} {keeps} this one as well."**
  - merchantry: **"Its cost too is met by {power}."**; **"{Power} {meets} the cost of this one as well."**
  - owner: **"It too is kept now by {owner}."**; **"This one, too, falls now to {owner}."**
- **Where it comes from (NEW LINE; "founding" names the founder; "foundingBare" does not)**: `CAUSE_FRAMES` (:260)
  - founding: **"It has been kept since {town} was founded, {age} years ago, by {foundedBy}."**; **"{Town} has kept it since its founding {age} years ago by {foundedBy}."**; **"It goes back {age} years, to the founding of {town} by {foundedBy}."**
  - foundingBare: **"It has been kept since {town} was founded, {age} years ago."**; **"{Town} has kept it since its founding, {age} years ago."**; **"It goes back to the founding of {town}, {age} years ago, and has been kept since."**
  - dead: **"It is kept in memory of {event}, {when}."**; **"{Town} keeps it in memory of {event}, {when}."**; **"It has been kept in memory of {event} since then, {when}."**
- **Who pays: the town's income by its rank (NEW LINE; {brings} and {is} take the income's number)**: `ECONOMY_FRAMES` (:317)
  - chief: **"Nothing brings {town} more than {income}."**; **"{Income} {brings} {town} more than anything else."**; **"{Town} takes in more from {income} than from anything else."**
  - lesser: **"A good share of what {town} takes in comes from {income}."**; **"{Income} {is} one of the mainstays of {town}."**; **"{Town} takes in a good part of its living from {income}."**
  - only: **"All that {town} takes in comes from {income}."**; **"{Town} lives by {income} alone."**; **"{Income} {is} all {town} lives by."**
- **The keeper sentences, by the rite's owner** (NEW LINE): `OWNER_FRAMES` (:234): **"It is kept now by {owner}."**; **"Its keeping falls now to {owner}."**; **"It is in the keeping of {owner} now."**
- **The disaster words** (WORD; only a siege, fire, flood or plague the record grades major or catastrophic): `DEAD_EVENT_PHRASES` (:288): **"the great fire"**, **"the flood"**, **"the years of sickness"**, **"the siege"**
- **The income words** (WORD; read from the town's own income rows, by name): `ECONOMY_FIT` (:302) and the rows above it: **"the harvest"**, **"grain sales"**, **"farm rents"**, **"market taxes"**, **"river tolls"**, **"fish and maritime produce"**, **"fish and preserved produce"**, **"port duties"**, **"iron and metalwork"**, **"coal sales"**

---

## Points 89 to 105 (the eighth chair)

**How this was checked.** Each point's merge on the line was diffed against the point before it (`git diff` of the two merge commits named in `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md` rows 89 to 105, on the line at 691ea8fdf4), every added string of four words or more was listed, and each was then looked for under `/home/user/line/src` at 691ea8fdf4 (691ea8fdf4 is the checkout's HEAD). A line marked CONFIRMED was found there word for word (the whole template, slots as written), at the file and line given. Line numbers are at 691ea8fdf4. The decisions are in the eighth chair's handoff, `/home/user/chair/docs/chair/2026-11-21/eighth/CHAIR-HANDOFF-EIGHTH.md` ("the handoff" below, cited by its entry number E1 to E136), and in the lanes' hand-backs under `/home/user/line/docs/chair/2026-11-20/content/`.

**Slots.** In the state-sentence desks (`src/data/dossierStateProse/*.generated.js`) and in the data files the slots appear exactly as written: `{settlement}`, `{market}`, `{house}`, `{holder}`. A slot like `{holder|sits|sit}` is the verb that agrees with the holder. Where a row says `{name}` (code slot), the source holds a code slot such as `${winnerName}`, and the rest of the sentence was grepped word for word.

**What "dark" meant then and what is true at the tip.** Points 97, 98, 100 and 102 landed "built dark" (behind their law's switch). At 691ea8fdf4 both laws are lit: `src/domain/density/densityCreateBoundary.js:572-595` says the mint writes `_seatLawVersion: 2` and `_fortuneLawVersion: 2` ("both laws landed and lit"). So their lines print on new places at the tip.

---

### Point 89 · THE STATE SENTENCES, BUILD-1 WITH ITS CURE (PROSE-3; merge e7096fe96)
Sources: the handoff E6 (a), E13, E14; `content/prose/PROSE-3-HANDBACK.md` rulings 10, 11, 12, 28 (c), 29, 34. The lane appended **122 new lines** to the state-sentence pools (3,054 to 3,176 members, E14) and reworded **one** existing line. My diff counts the same: 122 new and 1 changed. Each new line is a sibling in an existing pool: it is drawn by the place's own key only where the pool's needs hold, and it takes about one draw in (n+1) of that pool (ruling 4 of PROSE-3). No dm-only line landed: they were taken out of all four pools and parked, unprinted (ruling 34).
Kind for every line below: NEW LINE (a sibling in its pool). Old: new, unless the row says otherwise. Source: the desk file and block named in each heading, at the line given.
Six of these lines were reworded at point 94 and one after point 105. Each one is marked here, and its first wording is listed under NOT FOUND.

Status: **CONFIRMED** for every line below shown in bold (the whole template found at the line given).

**DS-DEF-1 · Defense › Defensive posture header**, pool "readiness WEAK". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-1"].
- **"People at {settlement} do not count on the place's defences for much, and say so without alarm."** (v5, :224)
- **"There is no reserve behind {settlement}'s defence; what the place can field is all of it, and it is not much."** (v6, :236)
- **"{settlement} is weakly defended, not undefended: there is something to meet trouble with, and not much more than something."** (v7, :248)
- **"A visitor sees little at {settlement} that is kept for fighting; the place looks after its ordinary business and not much else."** (v8, :260)
- **"Counted up, the people {settlement} could put under arms make a thin defence."** (v9, :272)

**DS-DEF-2 · Defense › Threat assessment (the five readiness rows)**, pool "Internal Security: no legal infrastructure". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-2"].
- **"No court sits at {settlement} to decide a quarrel, and the place gets along without one."** (v4, :1490)
- **"{settlement} manages its quarrels without a court, so long as they stay small enough for the people in them to settle."** (v5, :1498)
- **"A quarrel at {settlement} is settled without a court, by the people in it or by whoever they both heed."** (v6, :1506)
- **"{settlement} spends nothing on judgement: it pays no one to hear a case and keeps nowhere to hold an offender."** (v7, :1514)

**DS-DEF-3 · Defense › Public order banner**, pool "First-Survey qualification (the reading is a first look)". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-3"].
- **"Nothing in this reading of {settlement}'s safety has been tested by a long stay: it is what a first look could see, and no more."** (v4, :3996)
- **"This is {settlement}'s safety at first acquaintance, and a longer acquaintance could bear it out or overturn it."** (v5, :4004)
- **"A newcomer reads {settlement}'s safety from a few days in the place, and this account is a newcomer's reading."** (v6, :4012)
- **"{settlement}'s safety is set down here as first found, and what later days bring is not part of it."** (v7, :4020)

**DS-DEF-5 · Defense › Armed forces & fortifications**, pool "walls PRESENT". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-5"].
- **"The wall around {settlement} brings every road in through its gates."** (v10, :5331)
- **"{settlement}'s wall is only as good as its gates, and its gates are only as good as whoever shuts them."** (v11, :5343)
- **"The upkeep of {settlement}'s wall is a standing charge on the place."** (v12, :5355)
- **"Coming up to {settlement}, a traveller sees the wall before anything behind it."** (v13, :5367)

**DS-DEF-5 · Defense › Armed forces & fortifications**, pool "garrison PRESENT". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-5"].
- **"{settlement} does not wait to raise its defenders when trouble comes: they are already standing."** (v4, :5444)
- **"{settlement}'s standing force is ready for what it is sized for, and the place's defence beyond that rests on whatever else it keeps."** (v5, :5455)
- **"The standing force at {settlement} drills, stands its posts and is relieved in turn, day in and day out."** (v6, :5466)
- **"A visitor at {settlement} can tell its standing force from its other folk at a glance: soldiering is their whole work."** (v7, :5477)

**DS-DEF-5 · Defense › Armed forces & fortifications**, pool "arcane defense ABSENT". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-5"].
- **"Whatever defence {settlement} keeps, a visitor would find nothing arcane in it."** (v4, :5769)
- **"{settlement}'s protection reaches as far as ordinary eyes and hands reach, and no further."** (v5, :5777)
- **"Ask at {settlement} who would answer a threat worked by magic, and the answer is that nobody would."** (v6, :5785)
- **"Whoever defends {settlement}, none of them works with magic."** (v7, :5793)

**DS-DEF-5 · Defense › Armed forces & fortifications**, pool "FIXTURE: charter hall". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-5"].
- **"A visitor walking into {settlement}'s charter hall finds the place's paid work posted up where anyone can read it."** (v3, :5876)
- **"The charter hall at {settlement} is where the place and those who take its contracts meet, and neither has to go looking for the other."** (v4, :5884)
- **"Contracts go up at {settlement}'s charter hall and come down again as they are taken, and what is posted there is never the same for long."** (v5, :5892)
- **"The charter hall at {settlement} takes up only what is posted there; a trouble nobody posts is a trouble the hall never hears of."** (v6, :5900)
- **"What is posted at the charter hall is common talk at {settlement}, and people read the notices whether or not they mean to take any."** (v7, :5908)

**DS-DEF-5 · Defense › Armed forces & fortifications**, pool "ARCANE: alchemists". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-5"].
- **"Ask at {settlement} who makes for its defence, and those who practise alchemy are among the names given."** (v3, :5988)
- **"Those who practise alchemy at {settlement} hold no rank in its defence and stand no watch; they make, and whoever defends the place takes what is made."** (v4, :5996)
- **"{settlement}'s defence can call on only as much alchemy as has already been made, and nothing alchemical is to hand that a workbench has not finished."** (v5, :6004)
- **"Alchemy at {settlement} goes on at its own pace, and the share of it kept for the place's defence comes off the workbench as it is made."** (v6, :6012)
- **"People at {settlement} speak of the place's alchemy as part of its defence, though few could say what it supplies."** (v7, :6020)

**DS-DEF-9 · Viability › Magic dependency**, pool "magicDependency false". Source: `src/data/dossierStateProse/defense.generated.js` :: DOSSIER_STATE_PROSE_DEFENSE["DS-DEF-9"].
- **"A visitor may meet magic at {settlement}, but nothing the place needs in order to live is waiting on it."** (v5, :9271)
- **"Without any magic at all, {settlement} would still keep its living."** (v6, :9282)
- **"The work that keeps {settlement} fed and busy is done by ordinary labour, whatever magic is about the place."** (v7, :9293)
- **"Set {settlement}'s trades against the help they draw on, and magic is not a thing any of them needs."** (v8, :9304)

**DS-ECO-1 · Economics › Prosperity header**, pool "COMBINATION C1: a high rung on a working approach". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-1"].
- **"{settlement} is neither out of the way nor poor: its approach serves it, and the place does well on it."** (v5, :67)
- **"{settlement} does well enough that a lean year would cost it comfort, not bread."** (v6, :79)
- **"{settlement} goes on doing well, and nobody there counts the margin closely."** (v7, :91)

**DS-ECO-2 · Economics › At-a-glance tiles**, pool "FOOD: deficit". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-2"].
- **"Set what {settlement} raises against what it eats and the place comes out short."** (v4, :480)
- **"The gap between what {settlement} raises and what it eats is there every day, and every day it has to be filled."** (v5, :491)

**DS-ECO-2 · Economics › At-a-glance tiles**, pool "FOOD: surplus". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-2"].
- **"Nobody at {settlement} goes short of food, and the place has more than it needs besides."** (v7, :569)
- **"{settlement} does more than feed itself: what it raises leaves something over."** (v8, :580)
- **"What {settlement} raises keeps coming in ahead of what it eats, and the spare goes into store or out to buyers."** (v9, :591)

**DS-ECO-8 · LADDER › prosperity tier**, pool "PROSPEROUS". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-8"].
- **"Nothing at {settlement} is left to fall into disrepair for want of money."** (v5, :3141)
- **"{settlement} is well past getting by and short of the deepest wealth: it spends freely on itself, and keeps no great hoard."** (v6, :3152)
- "Money keeps going into {settlement}'s halls, works and defences, and the upkeep never waits on it." (v7): reworded point 94; at the tip v7 reads "Money keeps going into what {settlement} has built, and the upkeep never waits on it." (:3164). See NOT FOUND.

**DS-ECO-9 · LADDER › food security + the food ledger + the siege interaction**, pool "SECURE". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-9"].
- **"Nothing on {settlement}'s tables suggests to a visitor that food is a worry here."** (v8, :3713)
- **"Food is not what keeps {settlement}'s people awake: whether the place grows it or buys it, the need is met."** (v9, :3724)
- **"Food reaches {settlement}'s tables as fast as it is eaten, and nobody has to think about the pace."** (v10, :3735)

**DS-SUP-2 · LADDER › canonical supply-chain status + the break-cause clause library**, pool "UPSTREAM WEAK: a chain the town's work draws on is failing". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-SUP-2"].
- **"A visitor asking after {settlement}'s trades hears the {chain} named as the worry."** (v3, :4944)
- **"While its {chain} is failing, the work at {settlement} that draws on it stands exposed."** (v4, :4956)
- **"The fault is not in {settlement}'s own work: it lies upstream, in the {chain} that work draws on."** (v5, :4968)
- **"Some of {settlement}'s work is still going, and it goes only as long as its {chain} can keep feeding it."** (v6, :4980)

**DS-ECO-11 · Resources/Overview › Terrain identity, economic strengths, and the exploitation ladder**, pool "TERRAIN: Plains". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-11"].
- **"No hill or ridge gives {settlement} a shape it must work around, and nothing in the lie of the land decides where the place ends."** (v4, :5798)

**DS-ECO-11 · Resources/Overview › Terrain identity, economic strengths, and the exploitation ladder**, pool "ECONOMIC STRENGTHS: the roster is populated". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-11"].
- **"{settlement} does not live by plain work alone; it has strengths of its own, and the place leans on them."** (v4, :6060)
- **"Each of {settlement}'s strengths stands on something its own country or its approach supplies, and holds for as long as that does."** (v5, :6071)
- **"{settlement}'s strengths are in daily use, worked by the place's own hands and not kept as a boast."** (v6, :6082)

**DS-ECO-11 · Resources/Overview › Terrain identity, economic strengths, and the exploitation ladder**, pool "RESOURCE CONDITION: worked out, recovers in time". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-11"].
- **"A visitor finds little being taken from the {resource} around {settlement}: what was there has been worked out."** (v3, :6439)
- "The {resource} at {settlement} is worked out and coming back on its own, at the ground's own pace." (v4): reworded point 94; at the tip v4 reads "Little is being taken from the {resource} at {settlement} now, and what was taken is coming back on its own, in its own time." (:6451). See NOT FOUND.
- **"Nobody at {settlement} needs to spend labour or money to bring the {resource} back; left alone, it returns."** (v5, :6463)
- "The {resource} at {settlement} is spent for the present and not for good: the ground still holds the means to give it again." (v6): reworded point 94; at the tip v6 reads "Nothing more can be taken from the {resource} at {settlement} for the present, but not for good; given time, there will be something to take again." (:6475). See NOT FOUND.

**DS-ECO-12 · Economics › Income sources and the trade profile**, pool "INCOME MIX: one source carries the town". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-12"].
- **"A visitor to {settlement} can tell within a day what the place lives on, because so much of it turns on the one thing."** (v4, :6908)
- **"{settlement} does not spread its living across many trades: one carries the place, and the rest are small beside it."** (v5, :6919)
- **"Whatever the one source brings in at {settlement} passes from hand to hand through the place, and most of what people earn there began as that."** (v6, :6930)
- **"Ask at {settlement} what the place lives on and everyone gives the same answer."** (v7, :6941)
- **"In {settlement}'s reckoning one source stands far above the rest."** (v8, :6952)

**DS-ECO-12 · Economics › Income sources and the trade profile**, pool "TRADE PROFILE: exports and imports both present". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-12"].
- **"What {settlement} sends out and what it brings in both show in its dealings, and neither side of the account stands empty."** (v4, :7120)
- **"{settlement} is not a place that only buys or only sells: things go out of it and things come into it, and it lives by both."** (v5, :7131)
- **"A visitor at {settlement} soon sees that the place both sells to the world beyond it and buys from it."** (v6, :7142)
- **"In the ordinary run of things, goods are leaving {settlement} and goods are arriving in it."** (v7, :7153)
- **"People at {settlement} speak of trade as give and take: something goes out of the place, and something comes back for it."** (v8, :7164)

**DS-ECO-12 · Economics › Income sources and the trade profile**, pool "CRITICAL IMPORT: a house needs what the land lacks". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-12"].
- **"Everyone at {settlement} who works with {good} knows the country here does not give enough of it, and that the rest must come from outside."** (v5, :7347)
- **"No amount of work in the country around {settlement} brings up enough {good} for what the place does with it: the shortfall is in the land, not in the hands."** (v6, :7359)
- **"Some of {settlement}'s work goes only as far as its {good} goes, and the country around the place cannot make it go far enough."** (v7, :7371)
- **"What {good} {settlement}'s work needs comes in from outside, because the country around the place cannot supply enough of it."** (v8, :7384)
- **"{settlement}'s accounts carry {good} as a standing purchase: the work needs it, and the land around the place does not give it."** (v9, :7397)

**DS-ECO-12 · Economics › Income sources and the trade profile**, pool "CRITICAL IMPORT: the land cannot give it". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-12"].
- "A visitor looking over the country around {settlement} sees little sign of the {good} the place needs." (v4): reworded point 94; at the tip v4 reads "A visitor who asks at {settlement} about {good} is told that the country around never yields enough." (:7447). See NOT FOUND.
- **"However the people of {settlement} work their land, it does not yield the {good} the place needs in full."** (v5, :7459)
- **"{settlement} is short of {good} by its own land alone; whether the place goes short in fact depends on what it brings in."** (v6, :7471)
- **"{settlement}'s need for {good} keeps running ahead of what its own country yields."** (v7, :7483)

**DS-ECO-12 · Economics › Income sources and the trade profile**, pool "INCOME WEIGHT: the practice of magic". Source: `src/data/dossierStateProse/economy.generated.js` :: DOSSIER_STATE_PROSE_ECONOMY["DS-ECO-12"].
- **"A visitor trading at {settlement} soon finds that the place's dealers take magic into account as a matter of course."** (v3, :7569)
- **"At {settlement} no large undertaking is reckoned up without asking what magic could add to it or take from it."** (v4, :7580)
- **"Magic's weight at {settlement} lies in what it can do, not in what it earns, and the place's dealings would look different without it."** (v5, :7591)
- **"In {settlement}'s dealings, the question of what magic can do comes up again with each new bargain."** (v6, :7602)

**DS-GEN-11 · Viability › The coherence verdict**, pool "criticalIssueCount: critical contradictions on the record". Source: `src/data/dossierStateProse/general.generated.js` :: DOSSIER_STATE_PROSE_GENERAL["DS-GEN-11"].
- **"Not every account of {settlement} squares with every other, and the points on which they differ are not small ones."** (v4, :9092)
- **"{settlement}'s story has more than loose ends: on some points it contradicts itself outright."** (v5, :9100)
- **"Set side by side, the accounts of {settlement} disagree on points that matter, and no one of them settles the rest."** (v6, :9108)
- **"A visitor who asks about {settlement} in more than one place will come away with answers that do not fit together."** (v7, :9116)

**DS-GEN-13 · Overview/Economics › The market and the roads (where the town trades, and why there)**, pool "NO-MARKET". Source: `src/data/dossierStateProse/general.generated.js` :: DOSSIER_STATE_PROSE_GENERAL["DS-GEN-13"].
- **"{settlement} keeps no market of any kind, so no stall fee or market due is taken there."** (v7, :9788)
- **"A visitor with goods to sell at {settlement} finds no stall to take and no market day to wait for; a buyer here is found by asking."** (v8, :9800)
- "No market day sets the rhythm of {settlement}'s week; buying and selling happen whenever one neighbour has something another wants." (v9): reworded point 94; at the tip v9 reads "{settlement} keeps no market and no market day; goods change hands whenever one neighbour has something another wants." (:9812). See NOT FOUND.
- "Trade at {settlement} goes as far as neighbours can carry it between themselves, and there is no market to take it beyond that." (v10): reworded after point 105 (commit 678d8d255); at the tip v10 reads "There is no market at {settlement} to gather its trade in one place, so a buyer deals with each seller at their own door." (:9824). See NOT FOUND.
- **"{settlement} keeps no market, so nobody here speaks of going to one."** (v11, :9836)
- "{settlement} trades in the small way of a place without a market: a sack here, a bundle there, and nothing set out for sale." (v12): reworded point 94; at the tip v12 reads "{settlement} has no market, and trades in a small way: a sack here, a bundle there, carried between neighbours." (:9848). See NOT FOUND.

**DS-GEN-18 · Economics/Services › Why these workshops (the crafts explained by their feed)**, pool "STALLED". Source: `src/data/dossierStateProse/general.generated.js` :: DOSSIER_STATE_PROSE_GENERAL["DS-GEN-18"].
- **"A visitor at {settlement} may find a workshop ready to work and waiting on goods that no trade in the place makes."** (v5, :11932)
- **"{settlement} has the hands for some of its work and not the goods that work starts from, and the hands alone cannot supply them."** (v6, :11943)
- **"Some of {settlement}'s work goes only as far as the goods it needs from elsewhere allow, and stops where they stop."** (v7, :11954)
- **"Some of {settlement}'s work is held up for want of a supply that nothing in the place provides, and it stays held up until that supply is found."** (v8, :11965)

**DS-POW-2 · Power › Stability + governing authority header**, pool "recentConflict present". Source: `src/data/dossierStateProse/power.generated.js` :: DOSSIER_STATE_PROSE_POWER["DS-POW-2"].
- **"A visitor at {settlement} does not have to ask long before someone mentions the quarrel."** (v4, :1096)
- **"The quarrel at {settlement} belongs to the place's present, not to its history, and people speak of it that way."** (v5, :1104)
- **"Nobody at {settlement} treats the quarrel as somebody else's business; it is the place's own, whoever is at the heart of it."** (v6, :1112)
- **"Whoever decides things at {settlement} decides them with the quarrel in view."** (v7, :1120)
- **"Most people at {settlement} have something to say about the quarrel, whatever their own part in it."** (v8, :1128)

**DS-POW-4 · Power › Rule and succession**, pool "riskLabel: Holding". Source: `src/data/dossierStateProse/power.generated.js` :: DOSSIER_STATE_PROSE_POWER["DS-POW-4"].
- **"A visitor at {settlement} hears more than one name spoken about the hall, and the one with the most weight behind it is {faction}."** (v4, :1733)
- **"Nobody at {settlement} has moved against {faction}, because nobody who wants the hall is heavy enough to take it."** (v5, :1742)
- **"Should a rival at {settlement} come to outweigh {faction}, the hall would be contested; none does."** (v6, :1751)

**DS-POW-5 · POWER: ruling structure, governing body, and the ruling-power lens**, pool "governing body name: a SLOT, never a baked noun". Source: `src/data/dossierStateProse/power.generated.js` :: DOSSIER_STATE_PROSE_POWER["DS-POW-5"].
- **"The {seat} is what {settlement}'s government is called, no grander and no humbler than the place that keeps it."** (v4, :2635)
- **"Official business at {settlement} is done in the name of the {seat}."** (v5, :2644)
- **"The {seat} is the one name {settlement}'s authority answers to; a petition addressed to any other has gone to the wrong door."** (v6, :2653)
- **"A visitor at {settlement} hears the {seat} named long before meeting anyone who speaks for it."** (v7, :2662)

**DS-STR-1 · Overview › Active crisis banners**, pool "Overview's own section framing". Source: `src/data/dossierStateProse/stressors.generated.js` :: DOSSIER_STATE_PROSE_STRESSORS["DS-STR-1"].
- **"Nothing at {settlement} stands at the pitch of an emergency; whatever the place has to deal with, it deals with in the ordinary way."** (v4, :969)
- **"A visitor at {settlement} sees none of the signs of an emergency: nothing rationed and nothing shut against trouble."** (v5, :977)

**DS-FTH-2 · War & Faith › Faith teaser (free / anon; names no deity)**, pool "PRIVATE DOSSIER". Source: `src/data/dossierStateProse/warFaith.generated.js` :: DOSSIER_STATE_PROSE_WAR_FAITH["DS-FTH-2"].
- **"{settlement} holds to its rites {observance}."** (v5, :5146)
- **"The rites are kept at {settlement} {observance}."** (v6, :5155)
- **"{settlement} marks its rites {observance}."** (v7, :5164)
- **"Folk at {settlement} turn to their rites {observance}."** (v8, :5173)
- **"The people here gather for their rites {observance}."** (v9, :5182)
- **"{settlement} keeps its observances {observance}."** (v10, :5190)

**A changed line (ruling 11 of PROSE-3, the one existing line changed):**
- **"{settlement} is still living with its recent quarrel, and the hall is run with it in mind."**
  - Old: "{settlement} is still living with its recent quarrel, and the hall is run the way it is because of who won it."
  - Where: Power › Stability header, a place with a recent quarrel (DS-POW-2, pool "recentConflict present", v1).
  - Kind: CHANGED LINE (by a WORD_CORRECTIONS row).
  - Source: `src/data/dossierStateProse/power.generated.js` :: DOSSIER_STATE_PROSE_POWER["DS-POW-2"] :1071
  - Status: **CONFIRMED**.

**Rules, no new words:**
- **The faith teaser's word licence gains four words: "are", "marks", "turn", "gather"** (ruling 12 of PROSE-3). They let the six new private-dossier faith lines above print.
  - Kind: WORDS ADDED TO A LIST.
  - Source: `tests/lint/faithTeaserLicence.test.js`.
  - Status: PLAUSIBLE (taken from the hand-back; I did not open the test).
- **A sentence that names walls, soldiers or a garrison without claiming anything about this place's defence is no longer read as a claim.** The record's examples: "A walled plot gated against livestock", "a discharged soldier who liked the view", "Hire trained soldiers for … garrison duty".
  - Kind: RULE. Fewer false defence findings; no new words.
  - Source: `src/domain/coherence/defenseWordsFindings.js :: NOT_A_CLAIM` (added at this point).
  - Status: **CONFIRMED** in code. Which pages print differently because of it is PLAUSIBLE: the record gives no count.

### Point 90 · DAILY LIFE: THREE SLOTS TRUE AND VARIED (DAILY-2; merge d50e8c0e9)
Source: `content/daily/DAILY-2-HANDBACK.md` §1, §3 rulings 3, 8, 9, 12, 14, 15, §4, §5. The handoff E6 (a).
- Three Daily Life slots, "how the day starts" (`dawn_work`), "where people gather" (`gathering_places`) and "what children are warned about" (`child_warnings`), each moved from one fixed line per branch to a pool.
- Each line names only a house the place has, from the live roster. A slot with no true line prints nothing (ruling 3).
- Where: the Daily Life tab. At this point the page still showed a button. The lines print by themselves from point 95, and in the PDF's Daily Life chapter from a later point (`src/pdf/sections/IdentityDailyLife.jsx:310`).
- Measured on 900 places (DAILY-2 §1): the commonest sentence by size, thorp to metropolis, is gathering 11/7/12/8/8/9%, dawn 9/7/11/9/9/13%, child 7/4/3/5/12/13%. Empty 0, false lines 0.
- The first line of each branch is the old fixed line, moved into the pool file. It is marked "(old line, moved)". In all, 150 lines are new and 16 are old (one of them, N0 of gathering, reworded).
- Kind: NEW LINE for every other line. Source: the data file and line given. Status: **CONFIRMED** for every line below (whole line found at the line given).

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `food`**
- "Dawn work is the search for food. Foragers leave before light, and the granary queue forms before the ovens are warm." (F0, :60) (old line, moved)
- **"Dawn work is the search for food: people are out before light to see what can be found."** (F1, :61)
- **"Those who fish are out before light, and what they bring back decides what is eaten that day."** (F2, :62)
- **"Hunters are out before light, and the rest of the day waits on what they bring home."** (F3, :63)
- **"People are at {market} before light, waiting to see what food comes in and what it will cost."** (F4, :64)
- **"The beasts are seen to before light, and nothing they give is wasted."** (F5, :65)
- **"Every hand that can be spared is in the fields at first light, looking for anything left to gather."** (F6, :66)

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `defence`**
- "The walls claim the first hours: the watch musters thin at first light, and ordinary work waits until the rounds are walked." (W0, :72) (old line, moved)
- **"Before any other work, someone walks the length of the walls at first light and looks for gaps."** (W1, :73)
- **"Those who keep guard are out at first light, and the rest wait for their word before going out to work."** (W2, :74)
- **"Those sworn to turn out in danger meet briefly at first light before going to their own work."** (W3, :75)
- **"The gates stay shut until it is fully light, and the day's work waits on them."** (W4, :76)
- **"Before anyone goes out to work, each household looks to its own door and sees that all is as it was left."** (W5, :77)
- **"The first light goes to walking the edges of the fields; the ordinary work begins once that is done."** (W6, :78)
- **"Water is fetched at first light in company, never alone, and the day's work starts after."** (W7, :79)
- **"People go out to their work together at dawn, and no one strays far from the houses alone."** (W8, :80)
- **"The first hour is spent seeing that nothing was disturbed in the night; only then does the ordinary work begin."** (W9, :81)
- **"Everyone keeps within call of the houses in the first hours, and the farther work waits until later in the day."** (W10, :82)
- **"The elder is asked at first light whether all is well before anyone goes out to work."** (W11, :83)
- **"The beasts are let out at first light and kept close to the houses through the day."** (W13, :84)
- **"Doors are opened late and with care, and the day's work starts a little after first light."** (W14, :85)

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `craft`**
- "Smithy fires light before sunrise; guild-callers move from shop to shop, and apprentices haul water before the bell." (C0, :91) (old line, moved)
- **"The forges are lit before sunrise, and the first hammering is heard as it grows light."** (C1, :92)
- **"The workshops open before sunrise, and the day's making is well under way by first light."** (C2, :93)

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `merchant_siege`**
- "The merchants count their stock before light, and the porters wait for loads that do not come; dawn brings the smell of woodsmoke and grain." (S0, :98) (old line, moved)
- **"The merchants are up before light, counting what is left and waiting for goods that cannot reach them."** (S1, :99)

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `merchant`**
- "Merchant caravans roll before light; porters and apprentices queue at the warehouses, and dawn brings the smell of woodsmoke and grain." (M0, :104) (old line, moved)
- **"Traders are setting out their goods at {market} before light, and the first buyers come as it grows light."** (M1, :105)
- **"Before light, goods are carried out of the warehouses to where they will be sold."** (M2, :106)
- **"Loads are made ready before light for the journey out, and the merchants see them off themselves."** (M3, :107)
- **"Boats are loaded and unloaded at {docks} from first light, and the merchants are there to watch."** (M4, :108)
- **"The merchants are at their stalls before first light, and the first bargains of the day are struck early."** (M5, :109)
- **"The merchants are up before anyone else, and their business is under way by first light."** (M6, :110)

**`src/data/dailyLife/dawnWork.js` · dawn_work (how the day starts) · branch `default`**
- "Bakers light their ovens first, then the smiths; the watch changes as the gates open." (B0, :115) (old line, moved)
- **"The bakers have their ovens lit before first light, and the first bread is out as people wake."** (B1, :116)
- **"The forge is lit early, and its hammering is the first sound of most mornings."** (B2, :117)
- **"The first grain of the day is carried to {mill} at first light."** (B3, :118)
- **"Stalls go up at {market} at first light, and the first buyers come soon after."** (B4, :119)
- **"Those who kept guard through the night hand over at first light and go home to sleep."** (B5, :120)
- **"The gates are opened at first light, and the first of the day's comings and goings begin."** (B6, :121)
- **"Water is drawn early, and the day's work begins once the households have what they need."** (B7, :122)
- **"Those who fish are out before first light and back with the catch by mid-morning."** (B8, :123)
- **"The beasts are seen to first, before the rest of the day begins."** (B9, :124)
- **"Most people are in the fields by first light; the rest of the work fits around them."** (B10, :125)
- **"The workshops open their doors early, and work is under way at the benches by first light."** (B11, :126)
- **"At {inn}, breakfast is already being served to those who mean to set out early."** (B12, :127)
- **"At first light the beasts are driven out to graze on the common."** (B13, :128)
- **"The first boats are being unloaded at {docks} as it grows light."** (B14, :129)
- **"The granary doors are opened at first light, and the first grain goes out to be ground."** (B15, :130)
- **"The fires under {bathhouse} are lit before dawn, so the water is hot when the first bathers come."** (B16, :131)
- **"The night's guard comes down off the walls at first light, and the day's guard goes up."** (B17, :132)
- **"The first light goes to walking the fields to see how they stand, and then the day's work begins."** (B18, :133)
- **"People stop at the elder's door at first light, and the day's work is talked over there."** (B19, :134)
- **"The beasts are let out at first light, and the day's other work begins after."** (B20, :135)
- **"The households are up at first light, and the day's work starts close to home."** (B21, :136)
- **"Fires are lit and the households fed before anyone goes out to the day's work."** (B22, :137)
- **"The first water of the day is fetched at first light, before anything else is done."** (B23, :138)
- **"The day begins with the walk out to the fields, and the work there runs on until midday."** (B24, :139)
- **"Some go out at first light to cut and carry wood, and the rest turn to the day's other work."** (B25, :140)
- **"The boats go out from the landing at first light, and the catch decides the rest of the day."** (B26, :141)

**`src/data/dailyLife/gatheringPlaces.js` · gathering_places (where people gather) · branch `GATHERING_NAMED`**
- **"By midday people are gathered on the steps of {church}, at {market} and at {inn}: talking, trading, and watching."** (N0, :39) CHANGED. Old: "By midday people are gathered at {places}: talking, trading, and watching." (the places built from a list; ruling 14 of DAILY-2 rewords it).
- **"Most days people stop to talk by {sacred} on their way to and from their work."** (N1, :40)
- **"People meet where the water is drawn and again by {sacred}, and most news passes between them."** (N2, :41)
- **"In the evenings people gather at {inn}, where the day's news is passed around."** (N3, :42)
- **"People gather at {market} as much to talk as to buy."** (N4, :43)
- **"People meet at {market} by day and at {inn} once the work is done."** (N5, :44)
- **"Between {sacred} and {inn}, most people cross paths at some point in the day."** (N6, :45)
- **"People gather in {square} at midday to talk, to trade a little, and to watch the day go by."** (N7, :46)
- **"Many go to {bathhouse} as much for the talk as for the water."** (N8, :47)
- **"People meet while they wait their turn at {mill}, and again by {sacred}."** (N9, :48)
- **"People stop to talk on {bridge} and at {market}, where most comings and goings pass."** (N10, :49)
- **"When the boats come in, people gather at {docks} to see what has been landed."** (N11, :50)
- **"In the evenings people gather at {theater}, and the talk carries on afterwards at {inn}."** (N12, :51)
- **"People gather on the steps of {cathedral}, where there is always someone to talk to."** (N13, :52)
- **"In the evenings people gather at {inn} or out on the common."** (N14, :53)
- **"People meet on the common and by {sacred}, where most of the talk of the place goes on."** (N15, :54)
- **"After a service people linger on the steps of {church}; on other days they meet where the water is drawn."** (N16, :55)
- **"People talk in the fields while they work, and gather by {sacred} when the work is done."** (N17, :56)
- **"Of an evening people sit out at their doors, and by day they meet by {sacred}."** (N18, :57)
- **"People meet while they wait their turn at {mill}, and again where the water is drawn."** (N19, :58)
- **"People meet at {mill} and at {market}, and the talk at each is of prices and of one another."** (N20, :59)
- **"People cross {square} on their way to {sacred}, and many stop to talk on the way."** (N21, :60)
- **"People meet where the water is drawn by day, and at {inn} in the evening."** (N22, :61)
- **"After the day in the fields, people gather at {inn} to talk it over."** (N23, :62)
- **"People meet at {market} and where the water is drawn, and between them most news gets about."** (N24, :63)
- **"People meet at {market} and out on the common, where there is always someone about."** (N25, :64)
- **"Of an evening people drift from their doors to {inn} to talk the day over."** (N28, :65)

**`src/data/dailyLife/gatheringPlaces.js` · gathering_places (where people gather) · branch `GATHERING_PLAIN`**
- "People gather where they can: the well, the bridge, the open square." (P0, :76) (old line, moved)
- **"People meet where the water is drawn, and most of the day's news is passed on there."** (P1, :77)
- **"Morning and evening, people stop to talk where the water is drawn."** (P2, :78)
- **"People talk where the water is drawn and over one another's doorsteps, morning and evening."** (P3, :79)
- **"People gather at one another's doors in the evening, and by day where the water is drawn."** (P4, :80)
- **"Most talk happens in the fields while the work goes on, and again where the water is drawn."** (P5, :81)
- **"Where the water is drawn is where people meet and pass on their news."** (P6, :82)
- **"Of an evening people sit out by their doors and talk across to their neighbours."** (P7, :83)
- **"People meet at the field edges at midday, when the work stops for a while."** (P8, :84)
- **"People see most of one another where the water is drawn, and the talk there is of the work and of each other."** (P9, :85)
- **"When the boats are drawn up, people gather at the landing to sort the catch and talk."** (P10, :86)
- **"People meet on the common, where the beasts graze and there is always someone about."** (P11, :87)
- **"Matters of any weight are talked over at the elder's door, where people gather of an evening."** (P13, :88)
- **"People meet at the communal root cellar, where the stores are kept and the news is passed along."** (P14, :89)
- **"When the flocks are brought in, people gather to help and to talk."** (P15, :90)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `unrest`**
- "crowds that gather quickly" (U0, :37) (old line, moved)
- **"getting mixed up in the grown-ups' quarrels"** (U1, :38)
- **"repeating what they hear said at home about those in charge"** (U2, :39)
- **"hanging about {market} when tempers are short"** (U3, :40)
- **"loitering by {inn} when voices are raised"** (U4, :41)
- **"taking sides in arguments that are not theirs"** (U5, :42)
- **"carrying tales from one household to another"** (U6, :43)
- **"getting caught up when people gather in the streets"** (U7, :44)
- **"joining in when the grown-ups' talk turns angry"** (U8, :45)
- **"wandering into other households while feelings are running high"** (U9, :46)
- **"picking quarrels of their own while their elders have quarrels enough"** (U10, :47)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `economic_collapse`**
- **"asking for what the household cannot spare"** (E1, :52)
- **"wasting anything that could still be mended or used again"** (E2, :53)
- **"losing anything, however small, that the household paid for"** (E3, :54)
- **"handling goods at {market} that there is no coin to buy"** (E4, :55)
- **"begging favours from neighbours who have little enough themselves"** (E5, :56)
- **"breaking or spoiling what cannot easily be replaced"** (E6, :57)
- **"giving anything away without asking first"** (E7, :58)
- **"grumbling about going without"** (E8, :59)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `monster_pressure`**
- "the road past sundown" (P0, :63) (old line, moved)
- **"straying out of sight of the houses once the light starts to go"** (P1, :64)
- **"the woods once the light goes"** (P2, :65)
- **"the far edges of the fields after dark"** (P3, :66)
- **"going anywhere alone after dark"** (P4, :67)
- **"going out to look for whatever is heard in the night"** (P5, :68)
- **"following the beasts out beyond calling distance"** (P6, :69)
- **"going down for water alone after dark"** (P7, :70)
- **"being outside the walls once the gates are shut"** (P8, :71)
- **"wandering beyond the last streets after dark"** (P9, :72)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `plague`**
- "the sick-house and unfamiliar coughs" (L0, :80) (old line, moved)
- **"going near any house where someone has fallen sick"** (L1, :81)
- **"sharing cups and spoons with anyone outside the household"** (L2, :82)
- **"unfamiliar coughs, and anyone who has one"** (L3, :83)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `siege`**
- "staying close when the bells ring" (S0, :87) (old line, moved)
- **"climbing up to look out over the walls"** (S1, :88)
- **"straying far from home while there is danger outside"** (S2, :89)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `famine`**
- "wandering off: bread is short" (A0, :93) (old line, moved)
- **"eating anything they find without asking first"** (A1, :94)
- **"wasting so much as a crust"** (A2, :95)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `bandit_raids`**
- "strangers who linger at the gates" (R0, :99) (old line, moved)
- **"riders they do not know"** (R1, :100)
- **"going out along the road alone"** (R2, :101)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `rival_neighbor`**
- **"strangers who ask questions about the place"** (N2, :105)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `arcane_instability`**
- "shimmering air and unfamiliar lights" (Z0, :109) (old line, moved)
- **"touching anything that glows, hums or moves on its own"** (Z1, :110)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `default`**
- **"straying far from home on their own"** (D0, :115)

**`src/data/dailyLife/childWarnings.js` · child_warnings (what children are warned about; each line fills the frame "Children are warned about …") · branch `none`**
- "Children are warned about the usual things: the deep well, the strangers' road, the woods at twilight." (X0, :120) (old line, moved)
- **"Children are warned about the usual things: getting lost among the stalls at {market}, and keeping close in a crowd."** (X1, :121)
- **"Children are warned about the usual things: the forge and its sparks, and straying too far from home."** (X2, :122)
- **"Children are warned about the usual things: playing too near the water, and straying too far from home."** (X3, :123)
- **"Children are warned to keep away from the edge of {docks}, and to be home before dark."** (X4, :124)
- **"Children are warned not to climb about on {bridge}, and to be home before dark."** (X5, :125)
- **"Children are warned about the usual things: straying too far from home, and talking to strangers."** (X6, :126)
- **"Children are warned to keep clear of the turning stones at {mill}, and to be home before dark."** (X7, :127)
- **"Children are warned about the usual things: going down to the water alone, and wandering out of sight of the houses."** (X8, :128)
- **"Children are warned about the usual things: trampling the young crops, and straying past the last of the fields."** (X9, :129)
- **"Children are warned about the usual things: getting under the feet of the beasts, and letting any of them stray."** (X10, :130)
- **"Children are warned about the usual things: going into the woods alone, and being out after dark."** (X11, :131)
- **"Children are warned about the usual things: the road and the strangers on it, and being home before dark."** (X12, :132)
- **"Children are warned about the usual things: the boats and the water's edge, and being home before dark."** (X13, :133)
- **"Children are warned about the usual things: straying out of call of the houses, and playing with fire."** (X14, :134)
- **"Children are warned about the usual things: the water's edge, the far fields, and being home before dark."** (X15, :135)
- **"Children are warned about the usual things: talking to strangers, and getting under the grown-ups' feet at work."** (X16, :136)
- **"Children are warned about the usual things: leaning over the water to look in, and straying far from home."** (X17, :137)

**The child-warnings sentence frame (changed):**
- **"Children are warned about {warning}, and about {warning}."** (code slot: `${parts.join(', and about ')}`).
  - Old: "Children are warned about {warning}; {warning}."
  - Where: the Daily Life tab, a place with a real threat.
  - Kind: CHANGED FRAME.
  - Source: `src/domain/dailyLife.js` :537
  - Status: **CONFIRMED**.

**New vocabulary atoms (DAILY-2 §4; ruling 10). Each reads a house's printed name:**
- Thirteen house kinds: waterSource ("well", "water source", "aqueduct"), dwellings, farmland, commonGrazing ("common grazing"), bridge, square, bakery, warehouse ("warehouse", "storehouse"), theatre ("theatre", "opera house"), fishingLanding ("fisher's landing"), rootCellar ("root cellar"), shepherd, craftGuild ("craft guild").
  - Source: `src/domain/facts/institutions.js:50-62 :: INSTITUTION_KIND_PATTERNS` and `src/domain/facts/factVocabulary.js:178-179 :: INSTITUTION_WORDS`.
- Four facts: "sick house" (`factVocabulary.js:313`), "grain imported" (:554), "government named" (:583), "route open" (:628).
- Kind: WORD A RULE NOW READS. Status: **CONFIRMED** (grepped at those lines).

### Point 91 · THE SAFETY LINE (PLACE-1, with the chair's manifest row; merge 822d514b6)
Sources: `content/place/PLACE-1-HANDBACK.md` "State of each field", row safetyDesc; the handoff E7, E9, E12. The handoff E12 says the chair read the four Unsafe and garrison lines: "no veto: they follow the place's safety rating and need no house but the garrison".
- The safety line (`safetyProfile.safetyDesc`) was one fixed sentence per rating, built from a few parts. Each part is now drawn from a pool of its own, keyed by the place, and each line names only a force or a house the place has.
- Where: wherever the safety line prints. The Defense tab's Public order banner reads it (the state-sentence block DS-DEF-3 cites `safetyProfile.{safetyLabel,safetyDesc}`).
- Moved: 489 of 525 golden-master places and 198 of 720 census places. The commonest whole line fell from 48/48/56/43/58/66% to 6/8/5/5/5/7% by size, thorp to metropolis (PLACE-1, that row).
- The first line of each pool is the old part, kept. It is marked "(old line, kept)". Counted that way, 86 lines are new and 12 are old.
- Kind: NEW LINE for every other line. Source: `src/data/safetyDescLines.js` at the line given; the pools are drawn in `src/generators/safetyProfile.js :: safetyDescSlot`. Status: **CONFIRMED** for every line below.
- A wall note starts with a space because it follows the sentence before it.

**`src/data/safetyDescLines.js` :: TINY_MODERATE**
- "The neighbours keep an eye on one another, and what trouble there is, everyone soon hears of." (:23) (old line, kept)
- **"Everyone here knows everyone, so what trouble there is is hard to hide."** (:24)
- **"In a place this small, a wrong done is known to all by nightfall."** (:25)
- **"Order here rests with the neighbours: little happens that someone does not see."** (:26)
- **"The households look out for one another, and a quarrel or a theft is soon talked of."** (:27)
- **"Strangers are noticed here, and so is anything that goes missing."** (:28)
- **"People here watch over one another's doors, and word of any trouble travels fast."** (:29)
- **"If real trouble comes, the militia turns out; day to day, the neighbours watch one another."** (:30)
- **"Few strangers come this far, and the neighbours keep an eye on one another."** (:31)
- **"A place this size has few secrets, and what trouble there is soon comes out."** (:32)
- **"A wrong done here is a wrong done to neighbours, and it is not soon forgotten."** (:33)
- **"Every household knows the others' business, which keeps most quarrels small."** (:34)
- **"Little here goes unnoticed for long; the neighbours see to that."** (:35)
- **"Trouble here is settled among neighbours, mostly before it grows."** (:36)
- **"Folk here look in on one another, and what one household sees, the next soon hears."** (:37)
- **"There are few places here to do wrong unseen."** (:38)

**`src/data/safetyDescLines.js` :: MIXED_OPENING**
- "A mix of safer and more exposed areas." (:43) (old line, kept)
- **"Some parts of the place are safer than others."** (:44)
- **"Safety here depends on where you are, and when."** (:45)
- **"Most of the place is safe enough, though not all of it."** (:46)
- **"The busy ways are safe enough; the edges less so."** (:47)
- **"Some quarters are safer than others."** (:48)
- **"The market and the busy streets are safe enough; other parts less so."** (:49)
- **"Order holds in most of the place, but not everywhere."** (:50)
- **"It is safer here by day than by night."** (:51)
- **"The well-used parts of the place are the better kept; the outskirts less so."** (:52)
- **"Most trouble here keeps to the edges and the late hours."** (:53)

**`src/data/safetyDescLines.js` :: MIXED_FORCE.garrison**
- "The garrison patrols the main paths; quieter spots after dark carry genuine risk." (:59) (old line, kept: the old sentence built from its parts, "{force} the main paths; quieter spots after dark carry genuine risk.")
- **"The garrison patrols the main streets; the quiet ones after dark carry real risk."** (:60)
- **"Soldiers of the garrison walk the main streets; the back ways are riskier after dark."** (:61)
- **"The garrison keeps the main thoroughfares; away from them, after dark, the risk is real."** (:62)
- **"The garrison and the watch share the main streets; the quiet ones after dark are less safe."** (:63)
- **"The garrison holds the gates and patrols the main streets; quieter spots after dark carry real risk."** (:64)
- **"By day the garrison is seen on every main street; after dark, the quieter spots carry genuine risk."** (:65)
- **"The garrison patrols the market and the main streets; elsewhere, after dark, there is genuine risk."** (:66)
- **"Garrison soldiers keep to the main streets; the side lanes after dark are riskier."** (:67)
- **"The garrison's presence is felt on the main ways; off them, after dark, the risk is real."** (:68)

**`src/data/safetyDescLines.js` :: MIXED_FORCE.watch**
- "The watch covers the main paths; quieter spots after dark carry genuine risk." (:71) (old line, kept: the old sentence built from its parts, "{force} the main paths; quieter spots after dark carry genuine risk.")
- **"The watch covers the main streets; the quiet ones after dark carry real risk."** (:72)
- **"The watch keeps to the main streets; the side lanes after dark are another matter."** (:73)
- **"Watchmen walk the main streets; away from them, after dark, the risk is real."** (:74)
- **"The watch holds the gates and walks the main streets; quieter spots after dark carry real risk."** (:75)
- **"The watch is seen on the main streets by day; quieter spots after dark carry genuine risk."** (:76)
- **"The watch keeps an eye on the market and the main streets; quieter spots after dark carry genuine risk."** (:77)
- **"The watch makes its rounds of the main streets; past them, after dark, the risk is real."** (:78)
- **"The main ways are the watch's; the lanes beside them after dark are not."** (:79)

**`src/data/safetyDescLines.js` :: MIXED_FORCE.militia**
- "Militia volunteers patrol the main paths; quieter spots after dark carry genuine risk." (:82) (old line, kept: the old sentence built from its parts, "{force} the main paths; quieter spots after dark carry genuine risk.")
- **"Volunteers of the militia walk the main paths; the quieter spots after dark are riskier."** (:83)
- **"The militia keeps an eye on the main paths; away from them, after dark, the risk is real."** (:84)
- **"Militia volunteers look out along the main paths; quieter spots after dark carry real risk."** (:85)

**`src/data/safetyDescLines.js` :: MIXED_FORCE.none**
- "Locals watch over the main paths; quieter spots after dark carry genuine risk." (:88) (old line, kept: the old sentence built from its parts, "{force} the main paths; quieter spots after dark carry genuine risk.")
- **"Neighbours look out along the main paths; away from them, after dark, there is real risk."** (:89)
- **"The people who live along the main paths watch them; quieter spots after dark are less safe."** (:90)
- **"Locals watch over the main ways themselves; after dark, the quieter spots carry genuine risk."** (:91)
- **"The villagers keep an eye on the main paths; the quiet spots after dark carry real risk."** (:92)
- **"Stallholders and neighbours keep an eye on the market and the main paths; quieter spots after dark carry genuine risk."** (:93)
- **"Locals keep an eye on the road through and the main paths; quieter spots after dark carry real risk."** (:94)
- **"Locals keep an eye on the crossroads and the main paths; quieter spots after dark carry real risk."** (:95)
- **"Most comings and goings on the main paths are seen by someone; the quieter spots after dark are less safe."** (:96)
- **"Doors and windows face the main paths, and someone is usually looking out; the dark spots off them are another matter."** (:97)
- **"By day little passes on the main paths unseen; after dark, the quieter spots carry real risk."** (:98)

**`src/data/safetyDescLines.js` :: MIXED_CORNERS**
- "Residents know which corners to avoid." (:104) (old line, kept)
- **"People who live here know where not to go."** (:105)
- **"Locals know which lanes to keep out of."** (:106)
- **"Those who live here soon learn where not to linger."** (:107)
- **"Most people here know where trouble is likely, and keep clear of it."** (:108)
- **"The people here know their own streets, and which to keep away from."** (:109)
- **"Residents give the worst corners a wide berth."** (:110)
- **"Anyone who lives here can say which ways are best avoided."** (:111)
- **"Locals can tell a newcomer which places to steer clear of."** (:112)
- **"Those born here know which turnings to leave alone after dark."** (:113)
- **"Residents keep to the places they know once night falls."** (:114)
- **"Ask anyone who lives here, and they will name the spots to avoid."** (:115)
- **"Long-time residents know the risky spots, and keep away from them."** (:116)

**`src/data/safetyDescLines.js` :: MODERATE_WALLS**
- " The walls keep the trouble inside, off the roads beyond." (:121) (old line, kept)
- **" The palisade keeps out what comes from beyond; what trouble there is starts within."** (:122)
- **" Behind the palisade, what trouble there is comes from within."** (:123)
- **" The walls see to what comes from outside; what trouble there is starts at home."** (:124)
- **" The walls keep the outside out; the trouble there is starts within."** (:125)
- **" The gates are watched, so trouble from outside rarely gets in; what there is starts within."** (:126)
- **" The walls see to the approaches; the risk that remains is within."** (:127)
- **" Whoever comes in passes the gates; the trouble that remains is the place's own."** (:128)
- **" The garrison keeps the walls; within them, the risk is the place's own."** (:129)

**`src/data/safetyDescLines.js` :: UNSAFE_OPENING**
- "Crime is a persistent and visible problem." (:134) (old line, kept)
- **"Crime here is common, and nobody pretends otherwise."** (:135)
- **"Crime here is common and out in the open."** (:136)
- **"Crime here is steady and out in the open."** (:137)

**`src/data/safetyDescLines.js` :: UNSAFE_GARRISON**
- "The garrison is overwhelmed or corrupt." (:142) (old line, kept)
- **"The garrison cannot keep up with it, or has stopped trying."** (:143)
- **"The garrison is too stretched, or too easily bought, to stop it."** (:144)
- **"Neither the garrison nor the watch keeps pace with it."** (:145)

**`src/data/safetyDescLines.js` :: UNSAFE_ADVICE**
- "Travelers are advised to move in groups and keep valuables hidden." (:150) (old line, kept)
- **"Visitors are told to keep together and keep their purses out of sight."** (:151)
- **"Newcomers learn quickly to go about in company and show nothing worth taking."** (:152)
- **"In the market, people keep a hand on their purses and go in company."** (:153)

**`src/data/safetyDescLines.js` :: UNSAFE_WALLS**
- " Walls slow entry but don't solve what happens inside them." (:158) (old line, kept)
- **" The walls keep out what comes from beyond, not what is already within."** (:159)
- **" The gates are kept, but the trouble is already inside."** (:160)

### Point 92 · THE SAMENESS DOOR'S JOIN
No wording: no file under `src/` (LANDINGS-SIXTH row 92: 27 pool tables on a test's hand list).

### Point 93 · THE PEOPLE CARD'S POSITION LINE AND ITS CONSTRAINT (PEOPLE-1's first half; merge bd7933433)
Source: `content/people/PEOPLE-1-HANDBACK.md`, the table at :18-27 and the lines at :8 and :84. The handoff E9.
- A person's place in the order (`npcs[].structuralPosition`) prints on the people card. Their constraint (`npcs[].activeConstraint`) prints on World › NPCs as "Constraint: …".
- Each was one line per row of the people table. Each row now has a pool: the row's own old line first, then the new lines below. Each new line is drawn only where the record holds what it names.
- Shares by the sentence, 150 places a size, thorp to metropolis (PEOPLE-1 :84): position 45/35/38/67/72/70% to 11/12/11/17/22/22%; constraint 46/35/38/73/92/89% to 12/11/13/18/15/18%.
- Slots: `{house}` is the person's own house; `{export}` and `{import}` are a good the place sends out or buys in.
- The record names "the place" for a pool key such as `government__stable__dominant`: the ruler of a stable place.
- Kind: NEW LINE (a sibling in its row's pool): 137 lines. Old: the row's single line, which stays as the pool's first: it is composed from the people table's own row and is not in this file. Source: `src/data/npcStructureVariants.js` :: POSITION_VARIANTS and CONSTRAINT_VARIANTS, at the line given. Status: **CONFIRMED** for every line below.

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["government__stable__dominant"]**
- **"Holds the seat with the council beside it; in quiet times the work is the ordinary business."** (:35)
- **"Holds the seat; the market days run and the dues come in."** (:36)
- **"Holds the seat; quarrels that need judging go to the court."** (:37)
- **"Holds the seat, and in a place this small everyone knows it; most quarrels end at its door."** (:38)
- **"Holds the seat in good years; the place is comfortable, and the seat's costs are met."** (:39)
- **"Holds the seat; there is enough coin for the everyday work, if little over."** (:40)
- **"Holds the seat while the place sends out {export} and coin comes back; there is room to act."** (:41)
- **"Holds the seat in a quiet season; there is time to act."** (:42)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["military__stable__dominant"]**
- **"Commands {house} in quiet times: the drill, the roster and the gear kept ready."** (:45)
- **"Commands those under arms in quiet times; the walls are walked, and little more is asked."** (:46)
- **"Commands those under arms in quiet times; most days the work is the market crowds and the odd brawl."** (:47)
- **"Commands those under arms in a large place at peace; the work is many small quarrels, not one big one."** (:48)
- **"Keeps those under arms ready in a quiet season; nothing calls on them but routine."** (:49)
- **"Commands those under arms while the place is quiet; the work is the rounds, the roll and the pay."** (:50)
- **"Commands those under arms in quiet times; the hard part is keeping idle hands sharp."** (:51)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["religious__stable__dominant"]**
- **"Leads the faith from {house}; in quiet times the work is the services, the feast days and the burials."** (:54)
- **"Leads the faith across a large place, where its people are too many for one priest to know."** (:56)
- **"Leads the faith in a small place, where the priest knows every family by name."** (:57)
- **"Leads the faith in an ordinary year: services, feast days, weddings and burials."** (:58)
- **"Leads the faith while the place is at peace; the work is the round of services and the needs of the poor."** (:59)
- **"Leads the faith in a settled season, with no crisis to call the faithful together."** (:60)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["economy__stable__subordinate"]**
- **"Keeps {house} going in quiet times, a smaller house behind the leading one in the trade."** (:63)
- **"Runs a smaller house behind the leading one, in a place that sends out {export}."** (:64)
- **"Runs a smaller house in the trade, second to the leading one, in a steady season."** (:65)
- **"Runs one of the many smaller houses of a large place, behind the leading one in the trade."** (:66)
- **"Runs a smaller house behind the leading one; it keeps its own regulars on market days."** (:67)
- **"Runs a smaller house in the guild, behind the leading one, in a steady season."** (:68)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["economy__stable__dominant"]**
- **"Heads {house}, the leading house in the trade, in a steady season."** (:72)
- **"Heads the leading house in a trade that sends {export} out of the place."** (:73)
- **"Heads the leading house in the trade of a large place, with many smaller houses behind it."** (:74)
- **"Heads the leading house in the trade while business is steady and no one presses it."** (:75)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["government__stable__subordinate"]**
- **"Keeps {house} for the seat, day to day, with no crisis to answer."** (:78)
- **"Holds a post under the council; the work is the daily round, and the round is quiet."** (:79)
- **"Holds a small post of the seat and does its daily work; nothing out of the ordinary is asked of it."** (:80)
- **"Holds a post of the seat whose busiest days are market days."** (:81)
- **"Holds a post of the seat in good years, when the work is steady and the purse sound."** (:82)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["magic__stable__dominant"]**
- **"Heads {house} in quiet times; the work is the ordinary run of spellwork."** (:86)
- **"Heads the casters of a large place, where there is call for spells every day."** (:87)
- **"Heads the casters in good years, when people can afford to pay for spellwork."** (:88)
- **"Heads the casters in a quiet season; the work is the ordinary run of charms and wards."** (:89)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["other__stable__dominant"]**
- **"Heads an old family whose name still opens doors here."** (:93)
- **"Heads an old family among many in a large place, where an old name opens doors but does not rule."** (:94)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["government__governance_fractured__dominant"]**
- **"Holds the seat, but the council no longer moves when it asks, and some orders go unanswered."** (:98)
- **"Holds the seat in name; in a place this small everyone sees who no longer comes when called."** (:99)
- **"Holds the seat in name; when it calls the neighbours out, fewer come than used to."** (:100)
- **"Holds the seat, but its word now carries only as far as people choose to let it."** (:101)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["government__economic_stress__dominant"]**
- **"Holds the seat while money is short, in a place that lives on what it gets for its {export}."** (:104)
- **"Holds the seat while money is short, and {import} must still be bought in at whatever it costs."** (:105)
- **"Holds the seat in a small place gone short of coin, where everyone knows what has gone unpaid."** (:106)
- **"Holds the seat while money is short, and every council meeting comes back to the same few coins."** (:107)
- **"Holds the seat in lean years, and every cost it asks is counted."** (:108)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["religious__economic_stress__dominant"]**
- **"Leads the faith from {house} while money is short, and more people come to its door for alms."** (:111)
- **"Leads the faith in a small place gone short of coin, where the priest knows which households are going without."** (:112)
- **"Leads the faith through lean years, when people lean on it more and give it less."** (:113)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["religious__governance_fractured__dominant"]**
- **"Leads the faith while the seat fails; more disputes now end at {house} than at the seat's door."** (:116)
- **"Leads the faith while fewer heed the seat, and more ask the faith to settle what the seat once did."** (:117)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["religious__contested__dominant"]**
- **"Leads the faith from {house} while many doubt the seat's right; both sides listen for what is said there."** (:120)
- **"Leads the faith while the seat's right is in doubt, and people wait to hear which way it leans."** (:121)

**`src/data/npcStructureVariants.js` :: POSITION_VARIANTS["government__contested__dominant"]**
- **"Holds the seat while many question its right, and the questions are asked openly."** (:124)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["government__stable__dominant"]**
- **"Cannot act alone: nothing is done here until the rest of the council agrees."** (:143)
- **"Does not set the prices or the wages of the trades; for anything touching them, the seat must deal with the guild."** (:144)
- **"Has no say over the church or its clergy; whatever the seat wants from the faith, it must ask for."** (:145)
- **"There is coin for the everyday work and little over; any new building or hire means asking the households for more."** (:146)
- **"The coffers bear the everyday work and more, but every new cost must still be argued for before those who pay it."** (:147)
- **"Has no paid hands to see its word kept; what the seat decides, the neighbours must be willing to carry out."** (:148)
- **"Its word is kept by the paid watch, and every extra round the watch walks comes out of the same purse."** (:149)
- **"Rules by custom alone; a household that will not listen must be talked round, not made to."** (:150)
- **"Cannot push through anything the strongest power in the place sets itself against; here that power outweighs the seat."** (:151)
- **"Needs the other powers of the place on its side for anything large; the seat leads, but not alone."** (:152)
- **"Does not judge the hard cases itself; those go to the court, and the court decides them in its own way."** (:153)
- **"Can set the market days and the tolls, but cannot make buyers come or sellers stay."** (:154)
- **"In a place this large the seat sees little for itself; it must act on what its people bring it."** (:155)
- **"Cannot please everyone at once; whatever the seat gives one side, another asks for next."** (:156)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["military__stable__dominant"]**
- **"Cannot raise more hands or more pay without the council, and in quiet years the council is careful with coin."** (:159)
- **"Must keep {house} fed and paid out of what the seat allows, and the seat allows what quiet years seem to need."** (:160)
- **"The walls want upkeep every year; the coin for it has to be asked for, and in quiet years it comes slowly."** (:161)
- **"The place can afford its guard, but while nothing threatens, every extra hand must be argued for."** (:162)
- **"There is enough for the hands already under arms and little over; a larger force would mean new dues."** (:163)
- **"Much of its strength is neighbours who turn out when called, and they have fields and trades to get back to."** (:164)
- **"Hired companies are paid by the season, and keeping them on when nothing threatens is hard to argue for."** (:165)
- **"Answers to the seat for every hand and every coin; it cannot set its own numbers."** (:166)
- **"Must share the coin for keeping order with the paid watch, and it is the watch that people see every day."** (:167)
- **"In a place this large, those under arms are spread thin across many streets."** (:168)
- **"Drill keeps hands ready but not keen; quiet years wear on discipline."** (:169)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["religious__stable__dominant"]**
- **"Keeping {house} in repair takes alms, and alms come slowly when nothing troubles people."** (:172)
- **"Does not rule here; whatever the faith wants of the council, it must ask for."** (:173)
- **"Has few hands to help; in a place this small most of the faith's work falls to one person."** (:174)
- **"The priests under it answer in name, but each keeps their own flock and their own ways."** (:175)
- **"The faithful give well in good years, but gifts come with the givers' wishes attached."** (:176)
- **"Cannot command belief, only ask for it; what it has is what people choose to give."** (:177)
- **"The work is the same each week and each year, and doing it well earns thanks but little say."** (:178)
- **"Oaths and marriages are the faith's to bless, but quarrels over them go before the court."** (:179)
- **"Must see to the faith's own people as well as its flock, and both expect the same patience."** (:180)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["economy__stable__subordinate"]**
- **"What {house} can take on is limited to what the leading house leaves alone."** (:183)
- **"The best of the {export} trade is already spoken for; the smaller houses take what is left."** (:184)
- **"Must keep to the guild's rules on prices and hands, rules the bigger houses had more say in writing."** (:185)
- **"Sells on the same market days as the leading house, and buyers go to the bigger name first."** (:186)
- **"Has less coin than the bigger houses to wait on a slow buyer, so it takes smaller, quicker deals."** (:187)
- **"In good years there is custom enough for all, but the best of it goes to the leading house first."** (:188)
- **"In a place this large there are many small houses after the same custom."** (:189)
- **"Has little voice when the council sets the dues on trade; the leading house speaks first."** (:190)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["economy__stable__dominant"]**
- **"Does not set the dues on trade; the council does, and the council hears every house."** (:193)
- **"Lives on the place's trade in {export}; whatever cuts that trade cuts this house first."** (:194)
- **"Must buy in {import} like everyone else, at prices set somewhere else."** (:195)
- **"Being first in the trade means being the one every complaint about prices is brought to."** (:196)
- **"Must keep the smaller houses of the guild content; the guild's rules bind the leading house too."** (:197)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["government__stable__subordinate"]**
- **"Runs {house} on what the seat allots it, and must ask before spending more."** (:200)
- **"Answers to the council for every coin and every choice; little is left to the post's own judgment."** (:201)
- **"Can do only what the seat has given the post to do; anything more must be asked for."** (:202)
- **"The purse is sound in good years, but every coin the post spends is counted by someone above it."** (:203)
- **"Has enough to do the work and no more; there is nothing spare for doing it better."** (:204)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["magic__stable__dominant"]**
- **"Must keep {house} paid for out of fees and patrons, and patrons want a say in the work."** (:207)
- **"Must answer to the council for what is cast within the place."** (:208)
- **"A spell gone wrong is remembered longer than a hundred done right; the casters' good name is always at stake."** (:209)
- **"Some people here will not buy a spell at any price, and no fair dealing changes their minds."** (:210)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["other__stable__dominant"]**
- **"Has no seat on the council by right; what the family wants, it must win through friends there."** (:215)
- **"The old honours of {house} still stand, but the seat decides what those honours are worth."** (:217)
- **"Old rights count only as far as people still honour them, and fewer remember why they should."** (:218)
- **"The family's wealth is in land and name, and neither turns into coin quickly."** (:219)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["government__governance_fractured__dominant"]**
- **"Cannot get the council to agree on any remedy, and cannot act without it."** (:223)
- **"Has no paid hands to make its word stick; it must win people back one household at a time."** (:224)
- **"In a place this small, every attempt to take charge again is watched and talked over by everyone."** (:225)
- **"Every order that goes unanswered makes the next one easier to ignore."** (:226)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["government__economic_stress__dominant"]**
- **"Every coin spent on the walls is a coin not spent on relief, and both are wanted."** (:229)
- **"Cannot raise the dues without the council, and the council knows the households cannot pay more."** (:230)
- **"Must still buy in {import}, and that comes first, before any repair or relief."** (:231)
- **"Can promise little and pay for less, and every refusal is remembered."** (:232)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["religious__economic_stress__dominant"]**
- **"Keeping {house} in repair and feeding the poor draw on the same thin purse."** (:235)
- **"Can give only what it is given, and in lean years less is given."** (:236)
- **"In a place this small, everyone knows who the alms went to and who went without."** (:237)
- **"The church's roof and the poor box both want coin, and there is not enough for both."** (:238)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["religious__governance_fractured__dominant"]**
- **"Has no hands to enforce anything it settles; its word holds only while people choose to keep it."** (:241)
- **"Every quarrel it settles is one the council failed to settle, and the council knows it."** (:242)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["religious__contested__dominant"]**
- **"Whatever it says of the seat, part of the congregation will have hoped for the other answer."** (:245)
- **"The council wants its word on the seat; giving it, or holding it back, both cost the faith friends."** (:246)

**`src/data/npcStructureVariants.js` :: CONSTRAINT_VARIANTS["government__contested__dominant"]**
- **"Cannot carry the council on anything hard while so many doubt the seat's right."** (:249)
- **"Must answer for every choice twice: once to those who back the seat, once to those who doubt it."** (:250)

**New vocabulary atoms (the chair allowed three, PEOPLE-1 :30):**
- "own house" (the person's own house stands); "export good" (the place sends out a good); "import good" (the place buys a good in).
- Source: `src/domain/facts/factVocabulary.js:687-689`.
- Kind: WORD A RULE NOW READS. Status: **CONFIRMED**.
- With them came a rule: a service, a right or a trade ("Transit trade", "Ship passage") never fills `{export}` or `{import}` (`src/generators/npcStructure.js :: NOT_A_GOOD`). Kind: RULE. Status: **CONFIRMED** in code.

### Point 94 · THE STATE-SENTENCE LANDING'S OWN REDS: SIX APPENDED LINES REWORDED (the chair's builder; merge 66c46de37)
Source: the handoff E14 (the sort and the six rewordings) and its log entry of 04:06 UTC on 2026-11-22 (the six "as generated"). Every Old below is a point-89 line that never reached a deploy.
- Kind: CHANGED LINE. Source: the desk file and the line given at 691ea8fdf4.

1. **"Money keeps going into what {settlement} has built, and the upkeep never waits on it."**
   - Old: "Money keeps going into {settlement}'s halls, works and defences, and the upkeep never waits on it." It presumed halls and defences, yet could be drawn at a thorp with neither (E14).
   - Where: DS-ECO-8 "LADDER › prosperity tier", pool PROSPEROUS, v7.
   - Source: `src/data/dossierStateProse/economy.generated.js` :3164
   - Status: **CONFIRMED**.
2. **"Little is being taken from the {resource} at {settlement} now, and what was taken is coming back on its own, in its own time."**
   - Old: "The {resource} at {settlement} is worked out and coming back on its own, at the ground's own pace." It was faulty with a plural resource (E14).
   - Where: DS-ECO-11 Resources/Overview, pool "RESOURCE CONDITION: worked out, recovers in time", v4.
   - Source: `economy.generated.js` :6451
   - Status: **CONFIRMED**.
3. **"Nothing more can be taken from the {resource} at {settlement} for the present, but not for good; given time, there will be something to take again."**
   - Old: "The {resource} at {settlement} is spent for the present and not for good: the ground still holds the means to give it again."
   - Where: the same pool, v6.
   - E14 quotes this line without ", but not for good". The built line (and E60, "the seat's wording as written") has those words.
   - Source: `economy.generated.js` :6475
   - Status: **CONFIRMED** (as built).
4. **"A visitor who asks at {settlement} about {good} is told that the country around never yields enough."**
   - Old: "A visitor looking over the country around {settlement} sees little sign of the {good} the place needs." That line was drawn in two places whose own land lists the good, a claim the record contradicts (E14).
   - Where: DS-ECO-12 Economics › Income sources, pool "CRITICAL IMPORT: the land cannot give it", v4.
   - Source: `economy.generated.js` :7447
   - Status: **CONFIRMED**.
5. **"{settlement} keeps no market and no market day; goods change hands whenever one neighbour has something another wants."**
   - Old: "No market day sets the rhythm of {settlement}'s week; buying and selling happen whenever one neighbour has something another wants."
   - Where: DS-GEN-13 Overview/Economics › The market and the roads, pool NO-MARKET, v9.
   - Source: `src/data/dossierStateProse/general.generated.js` :9812
   - Status: **CONFIRMED**.
6. **"{settlement} has no market, and trades in a small way: a sack here, a bundle there, carried between neighbours."**
   - Old: "{settlement} trades in the small way of a place without a market: a sack here, a bundle there, and nothing set out for sale."
   - Where: the same pool, v12.
   - Source: `general.generated.js` :9848
   - Status: **CONFIRMED**.

The rest of point 94 is tests: 25 guards re-pointed to towns where the guarded line still draws (E14). No wording.

### Point 95 · THE DAILY LIFE PAGE: THE BUTTON GONE, THE ENGINE'S OWN LINES PRINTED BY THEMSELVES (the owner's order of 2026-11-22; merge 1fb3ef17b)
Sources: the handoff E24 and E36. The owner's words, quoted in the source comment: "remove the button prompt for Daily life and simply generate it automatically" (`src/components/new/tabs/DailyLifeTab.jsx`, the DAILY-PAGE-1 comment).
1. **The three lines of point 90 print on the Daily Life tab by themselves**: how the day starts, where people gather, and what children are warned about.
   - They print with no heading and no label, as paragraphs in the narrative's box. An empty slot prints nothing; where all three are empty the box is absent.
   - A shared page prints what its own shared document derives (E24). On six places the shared lines equal the owner's (E36).
   - A Daily Life account saved earlier still prints below, read-only.
   - Kind: RULE (lines already written, now printed).
   - Source: `src/components/new/tabs/DailyLifeTab.jsx :: ENGINE_SLOTS` (:59; at the tip it reads `DAILY_LIFE_PAGE_SLOTS`, which later points widened to eight slots, E110 and E133).
   - Status: **CONFIRMED** in code.
2. **WORDS TAKEN AWAY**, all gone from `src/` at 691ea8fdf4 (each grepped and not found):
   - the button labels "Generate Daily Life ({cost} credits)", "↺ Regenerate Daily Life ({cost} credits)", "Generate Daily Life: Narrative refinement", "↺ Regenerate Daily Life: Narrative refinement" and "Save settlement to enable Daily Life narrative";
   - the offer line "Ordinary life here in prose: dawn, {the market, the tavern, the watch}." and "Save this settlement to write its ordinary life in prose…" (the old `dailyLifeLogic.js :: dailyLifeOfferLine`);
   - the button's hover text "Regenerate replaces the current daily-life prose with a fresh narrative pass against the simulator output. Spends {cost} credits." and "… Refine the simulator output into daily-life prose for this settlement. Spends {cost} credits.";
   - the loading lines "Walking the streets…", "Listening at the alehouse…", "Watching the market open…", "Asking the locals…" and "Reading the mood…", the overlay's "Regenerating…" and the "Error:" box.
   - Kind: WORDS taken away. Status: **CONFIRMED** absent.

### Point 96 · THE TROUBLE HALF: WHY A TROUBLE IS HERE, AND ITS HOOKS FROM A POOL BY NEED (PAGE-12; merge c35847792)
Sources: `content/page/PAGE-12-HANDBACK.md` §1 (cure C), §4 and §5 (the landing line). The handoff E21, E23, E35.
1. **The trouble hooks: each kind of trouble now draws three hooks (`TROUBLE_HOOK_COUNT = 3`) from a pool of its own**, keyed by the place.
   - Each hook is drawn only where the record holds what it names: a market, a guild, a watch, a court, walls, or the crisis it speaks of.
   - The 65 lines below are the pools at this point: 63 new and 2 that were already hook lines (marked).
   - Where: the Plot Hooks list of each current trouble (`history.currentTensions[].plotHooks`), on the owner's pages. The Plot Hooks tab collects them at `src/domain/dossier/plotHooks.js:568`.
   - Moved: plot-hook strings changed in 643 of 900 places in the two-tree proof. The golden master moved in 422 of 525 places, by `plotHooks` only (PAGE-12 §1, §4).
   - The commonest hook by size, after: city "A guard captain is on the payroll of the criminal network" 16.0%, metropolis 15.3%. Every top share is under 20%.
   - Still over its bar: the share of places that share a second hook (city 32.4%, metropolis 36.5%; 53.7% and 61.0% before; §5 "THE BARS"). The record says this "does NOT hold the landing" (ruling 16 (2)).
   - Kind: NEW LINE (a hook in a pool). Source: `src/data/troubleHooks.js :: TROUBLE_HOOKS` at the line given, drawn by `src/generators/history/troubleHooksOf.js`. Status: **CONFIRMED** for every line below.

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["crime_wave"]**
- "Those who would take the law into their own hands have picked out a culprit on bad information" (:33) (old line, kept from the trouble's template)
- **"A household woke to find its door forced and nothing taken, and wants to know what the thieves were looking for"** (:34)
- **"A boy who runs errands for half the place has started carrying more coin than any errand pays"** (:35)
- **"Those who talk of taking the law into their own hands meet tonight, and they want someone who can fight"** (:36)
- **"A household robbed in the night swears the robber knew which chest held the money"** (:37)
- **"A stallholder at the market has stopped reporting thefts, and will not say why"** (:38)
- **"A watchman afraid of the night round is looking for someone to walk it with him, and will pay from his own purse"** (:39)
- **"A shopkeeper has been told to close by the end of the week, by people who did not give their names"** (:40)
- **"Two crews have been seen arguing over the same ground, and a fight between them looks a night away"** (:41)
- **"A thief caught in the act is being held in a cellar by the household that caught him, and nobody knows what to do with him next"** (:42)
- **"A cart left loaded overnight was emptied before dawn, and the carter wants to know who was awake"** (:43)
- **"An old woman's savings have gone from under her floor, and only her family knew where they were kept"** (:44)
- **"A pedlar is selling goods cheap that several households swear were taken from them"** (:45)
- **"Chalk marks have appeared on several doors overnight, and the households behind them are frightened"** (:46)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["guild_conflict"]**
- "Someone is sabotaging both sides to destabilize the market for a third party" (:49) (old line, kept from the trouble's template)
- **"A trader selling outside the rules has had a cart overturned in the night, and has a fair idea who did it"** (:50)
- **"A craftsman working from home has been told to stop selling, and means to carry on"** (:51)
- **"Both sides of the quarrel over trade are counting heads before the next gathering, and each is a few short"** (:52)
- **"A family that sells to both sides is being pressed to choose, and has asked for a few more days"** (:53)
- **"A stall at the market has been promised to two traders at once, and both will turn up at dawn"** (:54)
- **"The guild is about to fine a member for buying from an outsider, and the member has threatened to name who else does it"** (:55)
- **"A trader turned away from selling is taking the matter to the court, and needs a witness who saw it"** (:56)
- **"A boat's cargo sits unloaded at the water's edge while the two sides argue over who may sell it"** (:57)
- **"A trader outside the guild has been offered protection by people outside the law, and is tempted"** (:58)
- **"An apprentice has run from one side of the quarrel to the other, and taken a master's tools along"** (:59)
- **"A craftsman has made goods for a trader who is not allowed to sell them, and wants paying regardless"** (:60)
- **"A trader at the market has been selling under the agreed price, and a crowd is expected at the stall tomorrow"** (:61)
- **"A guild master has quietly bought from a trader outside the guild, and someone saw it happen"** (:62)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["resource_scarcity"]**
- **"A household caught hoarding is about to be turned out by its neighbours, and swears it was keeping the goods for others"** (:65)
- **"A carter offers to fetch what is short from elsewhere, if someone will pay half the price before he sets out"** (:66)
- **"A family that cannot pay the prices asked is selling its last good tools to buy what it needs"** (:67)
- **"With the place going hungry, a sack of food has gone missing from a household that had little to spare"** (:68)
- **"A party sent to take supplies for the war is due tomorrow, and households are hiding what they can"** (:69)
- **"A boat has come in loaded with what is short, and its master is asking twice what anyone here can pay"** (:70)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["external_threat"]**
- **"The threat is being exaggerated by someone who profits from selling to the fearful"** (:73)
- **"A way to come to terms exists, and those who want a fight are keeping it quiet"** (:74)
- **"A rider brings fresh news of the danger tonight, and it does not match what the last one said"** (:75)
- **"A family is packing to leave before dawn, and the neighbours are trying to stop them spreading panic"** (:76)
- **"Someone nobody here knows has been asking about the paths in and out, and has asked for a bed for the night"** (:77)
- **"A stretch of the wall has been found crumbling, and mending it needs more hands than there are"** (:78)
- **"Those who keep order are calling for volunteers, and the first to come forward is the last one anyone expected"** (:79)
- **"Tracks of the beasts that press on this place have been found beside a well-used path, closer than ever"** (:80)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["succession_crisis"]**
- **"One of the would-be successors is giving a feast tonight, and every guest will be counted"** (:83)
- **"A would-be successor wants a rival's supporters watched, quietly, and is offering coin for it"** (:84)
- **"A letter meant for one would-be successor has reached another, and both now know what it says"** (:85)
- **"A household that has backed no one is visited by each side in turn, and has asked for protection from both"** (:86)
- **"A council member has not yet said whom they back, and their house was broken into last night"** (:87)
- **"With the seat empty, the seal used on the place's business has gone missing"** (:88)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["outside_debt"]**
- **"The one who kept the accounts of the loans has gone missing a week before the collectors are due"** (:91)
- **"A family that would bear the cost is quietly moving its goods out of the place, cart by cart"** (:92)
- **"The outside power has sent word of the day it will collect, and wants to know who will meet its people"** (:93)
- **"The creditors have taken a household's goods against the debt, and the household wants them back before they leave"** (:94)
- **"A wealthy household offers to pay the debt itself, in return for a say in how the place is run"** (:95)
- **"A trader at the market is selling off stock cheap before the collectors arrive, and seems to know the day"** (:96)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["legitimacy_crisis"]**
- **"Someone has painted a challenge to the authority's right to rule where everyone will see it at dawn, and those in charge want the hand found"** (:99)
- **"A speaker who questions the right to rule is due at a gathering tonight, and those in charge mean to stop the gathering"** (:100)
- **"One of those who deny the mandate has been offered a post by those in charge, and has not yet answered"** (:101)
- **"Those risen against the authority have seized a store of supplies, and the keeper of it is missing"** (:102)
- **"A preacher of the new faith is telling crowds that those in charge rule without blessing"** (:103)

**`src/data/troubleHooks.js` :: TROUBLE_HOOKS["corruption_scandal"]**
- **"A copy of the evidence is being passed from hand to hand, and one copy differs from the rest"** (:106)
- **"An official named in the evidence is selling property in a hurry"** (:107)
- **"Someone has offered to buy the evidence outright, for more than it seems worth"** (:108)
- **"The hearing on the evidence is set for next week, and the clerk who was to read it out has fallen ill"** (:109)
- **"One of those who betrayed the place is named in the evidence, under another name"** (:110)
- **"A trader who paid dues to the corrupt has kept every receipt, and is deciding whom to give them to"** (:111)

2. **"Someone has been testing how quickly the place answers an alarm, and nobody ordered a drill"**
   - Old: new. It is one line the timeline's event can say at peace (the chair's ruling (i) of 20:49 UTC on 2026-11-20, in the source comment).
   - Where: the History tab's timeline hooks.
   - Kind: NEW LINE.
   - Source: `src/data/historyData.js` :1216
   - Status: **CONFIRMED**.
3. **A live trouble's description now uses its spare wordings**: one of the canonical sentence and its spares from `src/data/historyDescVariants.js`, chosen by the place's key. Before, the canonical sentence always printed.
   - The legitimacy trouble keeps its canonical sentence.
   - Where: each current trouble's description, on every page that prints it.
   - Kind: RULE (existing spare lines now print).
   - Source: `src/data/historyData.js :: tensionWording`, called at `src/generators/historyGenerator.js:586`.
   - Status: **CONFIRMED** in code. No count in the record.
4. **The cause sentences ("why a trouble is here") and what each side means: built, and printed nowhere at the tip.**
   - The point brought `src/data/tensionCauses.js` (150 new lines by my diff), `src/data/tensionSideMeanings.js` (86) and `src/data/tensionSidePower.js`, read by `src/domain/display/tensionCause.js`.
   - At 691ea8fdf4 no page, PDF or journal imports `tensionCause.js` or `tensionSideMeanings.js`. Only their own files and tests read them. PAGE-12 §1 calls the sides table "UNREAD_ON_THIS_LINE"; the display lane was to wire the cause sentence later (the handoff's log, 04:06 UTC, "PAGE-DISPLAY").
   - So no line of either file is listed here as printed.
   - Kind: no printed wording at the tip. Status: **CONFIRMED** (grepped importers).

### Point 97 · WHO RULES: THE LAW OF THE SEAT (SEAT-10; built dark, lit at the tip; merge 840020b9b, joined by ed7a43ab0)
Sources: LANDINGS-SIXTH row 97; the handoff E17, E20, E42; `content/seat/SEAT-10-HANDBACK.md`.
- Under the seat law the seat can change hands while the form of government stays as it was (a "kept form"). Three sentences are new for that case.
- The list of every transfer wording is kept in `src/domain/seat/holderOfSeat.js :: TRANSFER_WORDINGS` (:163-171).
- No new name of a government: every form name in the new table `src/domain/seat/seatTable.js` was already in `src/` at point 96 (I checked each of the 18 not in the old table).

1. **"{name} seized the {form} and left the government as it stood."** (code slots: `${winnerName}`, `${fromSlot}`).
   - Old: new. The old coup line, "… overthrew the {from} and reshaped the government as a {form}.", stays for a changed form.
   - Where: the recent quarrel line (`powerStructure.recentConflict`), printed on the Power, Relationships and Summary tabs and in the PDF (those four files read the field).
   - Kind: NEW LINE.
   - Source: `src/domain/rulingPower.js :: transferRulingPower` :773
   - Status: **CONFIRMED**.
2. **"Power passed to {name} by {cause}; the {form} stands as it was."**
   - Old: new. A lawful passage with the form kept; "… the government now sits as a {form}." stays for a changed form.
   - Where: as 1.
   - Kind: NEW LINE.
   - Source: `rulingPower.js` :774
   - Status: **CONFIRMED**.
3. **"{name} held the {form} until {name} took it."** (code slots: `${other}`, `${fromSlot}`, `${winnerName}`).
   - Old: "{name} is the power behind the {form}. The seat answers to them now." That line stays for every other case. This one replaces it on the edge between the old holder and the taker, so a loser is never read as the taker.
   - Where: the Power tab's relation lines between powers (`PowerStrata.jsx:460` prints `e.narrative`).
   - Kind: TWIN.
   - Source: `rulingPower.js` :678
   - Status: **CONFIRMED**.
4. **Rule:** a person's power level and band are read from the seat's law the place was born under (E17, the cure of UK-LEGACY: a legacy save keeps law 1).
   - Kind: RULE.
   - Source: `src/generators/npc/powerBand.js :: powerBandOfRole`.
   - Status: PLAUSIBLE (from E17; I did not trace the change).

### Point 98 · FORTUNE: A RULER'S STANDING AGAINST PLACES OF ITS OWN SIZE, WITH ONE MERIT OF RULE (FORTUNE-6; built dark, lit at the tip; merge 93fca9a8f)
Sources: the handoff E15, E18 (the three wordings, "kind-neutral"), E31 and E85; LANDINGS-SIXTH row 98.
- Under the fortune law a ruler's standing (its legitimacy label) is judged against places of its own size, and one merit counts in its favour: the place came through a catastrophe.
- E15's lit re-measure: 33 of 900 places merited, 11 newly Endorsed and 16 newly Approved. No new label word: the labels are the existing ones.

1. **"{event} is {past} at {place}; the place came through it, and its people hold the more firmly to {seat}."** (A)
2. **"{event} is {past} at {place}; having come through it, people there are slower to turn on {seat}."** (B)
3. **"{event} is {past} at {place}, and coming through it has left its people readier to stand by {seat}."** (C)
   - For 1 to 3: Old: new. The record's example: "The Tyranny is only a few years past at Cobamal, and coming through it has left its people readier to stand by the Elder Council." (the handoff's log, 04:31 UTC).
   - Where: the governance paragraph of the Power tab, after the standing sentence, on screen and in print. It prints only where the merit credits.
   - Kind: NEW LINE (a pool of three, keyed by place, event and years).
   - E15 first ruled that A and C say "hit" only of a striking event. E18 withdrew that: no line says "hit".
   - Source: `src/data/fortuneMeritLines.js :: FORTUNE_MERIT_LINES` :31 to :33; drawn in `src/domain/display/governanceAccount.js`.
   - Status: **CONFIRMED**.
4. **"only a few years past"** (an event 10 years ago or less) and **"within living memory"** (older, inside the law's window).
   - Old: new. These fill `{past}`; the older `{ago}` forms were retired (E18).
   - Kind: WORDS.
   - Source: `fortuneMeritLines.js :: FORTUNE_MERIT_TIME_WORDS` :41
   - Status: **CONFIRMED**.
5. **"Trade is brisk, and the settlement's coffers fill steadily."**
   - Twin of: "Trade is brisk, the guilds are well run, and the settlement's coffers fill steadily." That line now needs a guild; before, it printed at small places that hold none (FS7 F2, the source comment).
   - Where: the prosperity line (`economicState.situationDesc`), a Prosperous place with no guild, under the fortune law only.
   - Kind: TWIN.
   - Source: `src/generators/economy/prosperity.js :: FORTUNE_LAW_LINE_SIBLINGS` :530
   - Status: **CONFIRMED**.
6. **"left trouble that has never been put right"**: the same words, moved into a list of their own so the merit can read them.
   - Source: `src/data/legacyUnresolvedWordings.js :: UNRESOLVED_LEGACY_WORDINGS`, used at `src/generators/legacyGenerator.js:87`.
   - Kind: no change of wording.
   - Status: **CONFIRMED**.

### Point 99 · THE LANDING'S SAMPLE TOWN IS BORN ON THE BUTTON'S ROAD (CLOSE-1)
No wording: a fixture script and its test (`scripts/generate-landing-fixture.mjs`). The home page's sample town itself was not re-made at this point (LANDINGS-SIXTH row 99).

### Point 100 · FORTUNE'S SECOND MERIT, LASTING (FORTUNE-7; built dark, lit at the tip; merge 044427246)
Sources: the handoff E29 (the owner's own decision, "got number 4 build it"), E32, E57 (the three lines are the chair's), E62 (the fourth line) and E68.
- A place that has stood long for its size (`history.age` at or above the 90th percentile of its size; ages in a DRAFT table for the owner's signing, E32) counts that in favour of its seat.
- Places merited rose from 33 to 76 of 900 on the visitor's pool (E32).

1. **"{place} has lasted {span}, and its people count that in favour of {seat}."** (A)
2. **"{place} has been here {span}, and people there are loath to see {seat} unsettled."** (B)
3. **"{place} has endured {span}, and its people give {seat} some of the credit."** (C)
   - For 1 to 3: Old: new.
   - Where: the governance paragraph, after the standing sentence and after the first merit's sentence where that prints. Drawn where this merit credits alone.
   - Where the sentence just before opens on the place's name, the drawn line opens on "It" (E62).
   - Kind: NEW LINE (pool of three).
   - Source: `src/data/fortuneLastingLines.js :: FORTUNE_LASTING_LINES` :35 to :37
   - Status: **CONFIRMED**.
4. **"{place} has also lasted {span}, and that too counts for {seat}."**
   - Old: new.
   - Where: where both merits credit and the first merit's sentence printed: 3 of 46 places (E62). One fixed line, so the two sentences do not say one claim twice.
   - Kind: NEW LINE.
   - Source: `fortuneLastingLines.js` :38
   - Status: **CONFIRMED**.
5. **"for generations"** (under 200 years) and **"for centuries"**.
   - Old: new. These fill `{span}`.
   - Kind: WORDS.
   - Source: `fortuneLastingLines.js :: FORTUNE_LASTING_TIME_WORDS` :46
   - Status: **CONFIRMED**.

### Point 101 · THE GUARD LINE NAMES THE OLD FAMILIES ONLY WHERE THE RECORD HOLDS THEM AS A PARTY (PAGE-12, "PAGE-BAR7"; merge d757f3a55)
Sources: the handoff E88 (ruled: cure (B) alone) and E102; LANDINGS-SIXTH row 101.
No new words. **A RULE that changed what prints:** a trouble's hooks no longer decide whether the guard line names "the old families". Only the trouble's description, issue, sides and lasting effects decide it.
- Since point 96, six Collapsed places had printed the families' lines because of one hook: "A family that cannot pay the prices asked is selling its last good tools…".
  - Five printed "The old families once kept the peace; they have fallen out among themselves…": r2r-hamlet-0, r2r-hamlet-24, r2s-famine-hamlet-3, bar0-village-famine-rand-38 and -39.
  - bar0-hamlet-under_siege-rand-29 printed "…the heads of the oldest families".
- Now all six print again the lines every place bears:
  - **"There is no watch. The neighbours once kept the peace together; they have fallen out among themselves, and nobody keeps it now."**
  - and the quarrel line with **"the heads of households"** in place of "the heads of the oldest families".
- The one true holder, r2r-village-58, keeps the families' line (E102).
- The five hook lines that say "a family" keep their words (E88: "a hook is a lead, not the record's party").
- Where: the Defense tab's guard line.
- Kind: RULE (existing twins chosen in new cases).
- Source: `src/domain/display/guardLineUnderTheLaw.js :: familiesHeldOf`; the twins at :198 and :202-203.
- Status: **CONFIRMED** (both twins found at those lines).

### Point 102 · WHO RULES, THE SECOND HALF: THE PAGE AND THE PROSE NAME WHO HOLDS THE SEAT (SEAT-10, "SEAT-B"; built dark, lit at the tip; merge 9d3a95a6f)
Sources: the handoff E44 (the wordings are the chair's, "the verb agrees in number"), E65, E70, E76, E77, E81 and E103; LANDINGS-SIXTH row 102.
- Where a power holds the seat apart from the form of government it sits in, the page and the prose now say so.
- None of these lines prints for a holder the reader is not shown: such a holder keeps the lines it had before (E44).
- Coverage on 150 lit births: the relation line on 63 of 63 rows, the standing line on 78 of 78, the trade line on none (E70). The commonest relation and standing sentence is at most 10.0% (SEAT-10 hand-back :87; its :103 says "at most 16%").
- Source for 1 to 3: `src/data/seatHolderLines.js :: SEAT_HOLDER_LINES`, drawn in `src/generators/factionDynamics.js :: seatHolderLineOf`.

1. **The form-and-holder relation line, a pool of six** (W1). Old: new. Where: the relation between the form and its holder, on the Power tab. Kind: NEW LINE.
   - **"The {form} is the office here, and {holder} {holder|holds|hold} it."** :49
   - **"{holder} {holder|sits|sit} in the {form} and {holder|makes|make} its rulings."** :50
   - **"The {form's} seats are filled by {holder}."** :51
   - **"Whoever comes before the {form} comes before {holder}."** :52
   - **"The {form} is how this place is ruled, and {holder} {holder|rules|rule} through it."** :53
   - **"It is {holder} who {holder|sits|sit} in the {form}."** :54
   - Status: **CONFIRMED** (each whole template).
2. **"They came to it by trade, and the money that runs this place passes through their hands."** (W2)
   - Old: new. The draft's "the town's trade" was struck (E44).
   - Where: only a merchant holder in Royal Authority or Ducal Governorship. It was born in none of the 150 places; a planted pair proves it.
   - Kind: NEW LINE.
   - Source: :57
   - Status: **CONFIRMED**.
3. **The holder's standing line, a pool of five** (W3).
   - Old: the rank line that set the holder below the seat ("They operate in the shadow of {name}, …", "The gap between them and {name} is narrow. …", "Behind {name} by too much to challenge openly, …"). Those lines stay for every other power: they were moved byte for byte into `src/generators/power/factionStanding.js :: LADDER`, not reworded.
   - Where: the holder's power card.
   - Kind: NEW LINE (in place of a rank line).
   - **"They hold the {form's} seat, and answer for what it does."** :60
   - **"They sit in the {form} themselves, and its rulings are their own."** :61
   - **"They govern through the {form}, and what it orders is their order."** :62
   - **"They hold the {form}, and nothing it decides is decided without them."** :63
   - **"They are the ones who sit in the {form}, and its word is theirs."** :64
   - Status: **CONFIRMED**.
4. **"Holds the seat of {form}."** (code slot: `${powerNameInProse(p.seatOf)}`).
   - Old: new.
   - Where: under the ruler's card in the Power tab's strata, only where the holder stands apart from the form (E70 (4): "the ruler card's caption … accepted").
   - Kind: LABEL.
   - Source: `src/components/new/tabs/power/PowerStrata.jsx` :215
   - Status: **CONFIRMED**.
5. **Rule:** where the holder stands apart from the form, the chain's faction and the Power tab's ruler are the holder, at birth too: 112 of 160 lit births (E70 (1)). The record says the owner was told the same hour, with an example. Kind: RULE. Status: PLAUSIBLE (from E70; not traced in code).
6. **After point 105 (not this slice):** `seatHolderLines.js` at the tip also holds two pools for a seat that stands empty, "relationVacant" and "standingVacant" (:66-75). They came from the handoff E131's unit "VACANT", ruled because "No one holds the seat" printed beside "They sit in the {form} themselves…" on 10 of 600 lit pages. They belong to a later point's list.

### Point 103 · THE LAWS' JOIN (CLOSE-1, proved by CLOSE-2; merge e21c4032e)
No wording. Test only: one test proves a saved place is untouched by all four generation laws. The src tree is point 102's own (LANDINGS-SIXTH row 103).

### Point 104 · FORTUNE: THE DUAL-HAT GUARD'S LIT ARM RE-SEATED (FORTUNE-7, "FORTUNE-C"; merge 5f57b9cad)
No wording. Test and docs only (LANDINGS-SIXTH row 104).
- The measure it carries: one old sentence names an absent crisis power in 35 of 900 places, the same claim master prints. The handoff E118 rules this not a blocker.
- The cure of the case is a proposal for the owner, not on the line.

### Point 105 · CI-FIT-2: THE CITY TESTS OF `distribution.test.js` TAKE THE FILE'S DECLARED BUDGET (the chair's own test cure; merge 80b41eef7, joined by 7a9431320)
No wording. One test file: fourteen city tests take a 120-second budget with their measured figures, and nothing they assert moves (LANDINGS-SIXTH row 105; the handoff E123, E130).
- Final landing: the line was pushed at 244fa84ef. CI's run on it, read by name (run 45069602146), had 62 failing rows, every one on the known list, and the two timeouts were gone (the handoff's NET 22 entry, 21:56 UTC on 2026-11-22).
- The ninth chair found the line at 244fa84ef ("point 105") at its takeover (`/home/user/chair/docs/chair/2026-11-23/ninth/CHAIR-HANDOFF-NINTH.md:406`).
- At 691ea8fdf4 the budget comment is at `tests/domain/distribution.test.js:85`.

---

---

## Points 106 to 112 (the ninth chair)

**How this was checked.** The seven points landed together on 2026-11-23 as the line's commit 9b0ffaa97 (STACK-106's tip 739e4a0c4; the seven merges are named in the chair's record, N73). I read each point's row in the landings table, the chair's entries for each landing, and the hand-backs those name. I took every pool line of points 106 and 108 from the merge commits themselves (`git show`), and then searched for each one, word for word, under `/home/user/line/src` at 691ea8fdf4. Every quoted line below was found there unless it is listed under NOT FOUND AT THE TIP.

**Paths.** `src/...` is `/home/user/line/src/...` at 691ea8fdf4, and line numbers are at that commit. Short names for the records:
- LANDINGS = `/home/user/line/docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`, lines 79 to 85 (one row a point) and 117 (the stack's gate).
- HANDOFF = `/home/user/chair/docs/chair/2026-11-23/ninth/CHAIR-HANDOFF-NINTH.md`. Its entries are cited by number (N25, N34 and so on).
- DAILY-4, DAILY-5, OWNER-FILE, DAILY-C = `/home/user/line/docs/chair/2026-11-20/content/daily/` `DAILY-4-HANDBACK.md`, `DAILY-5-HANDBACK.md`, `owner/OWNER-FILE.md`, `owner/DAILY-C.md`.
- CLOSE-4 = `docs/chair/2026-11-21/eighth/close/CLOSE-4-HANDBACK.md` as at commit e5d1ca80a (the hand-back the chair names in N42), with `close-3/FLIP-LIST-VACANT.md` and `briefs/VACANT.md` from the same commit.
- DISAGREE = `/home/user/line/docs/chair/2026-11-20/content/prose/DISAGREE-REPORT.md` (PROSE-6's builder's report).

**Slots.** Slots are written as the source writes them:
- `{settlement}` is the place's name.
- `{form}` and `{form's}` are the governing office's name (for example "Elected Reeve"). `{holder}` is the name of the power that held its seat.
- In the Daily Life pools: `{power}` / `{Power}` is the leading power's name with its article, and `{gov}` is the government's name with its article. `{sacred}` names a house of worship. `{event}` / `{Event}` is a past event's name with its article.
- `{power|has|have}`, `{gov|it|them}` and the like are code that picks the verb or pronoun that agrees with the name.
- In the source, a `\'` inside a pool line is a plain apostrophe. Below it is written as `'`.

---

### Point 106 · DAILY-B: THE DAILY LIFE PAGE PRINTS ITS EIGHT LINES
Records: LANDINGS:79; HANDOFF N34 (the merge 2f3d614ac), N56, N73; DAILY-4 sections 0.1 and 1; OWNER-FILE. The page prints these lines when it is drawn. They are not stored with the place: "No generated place changed" (the dark proof EQUAL over 900 places, DAILY-4 section 1).

1. **The page's eight lines, in this order:** how the place strikes a newcomer; how the day starts; what people eat; where they gather; what children are warned about; what ordinary people resent; what is not talked about; what has changed lately.
   - Old: the page printed three lines: how the day starts, where people gather, and what children are warned about. OWNER-FILE: "The button went at point 95, and the page printed three lines."
   - Each line is a plain sentence with no heading or label. A line the place has nothing true to say is left out ("never filled with a stock sentence", OWNER-FILE). A calm place prints fewer lines: in the record's six-place sample, the thorp prints 7 and the town 6.
   - Where: the Daily Life tab, on every place.
   - Kind: RULE and LAYOUT (the five new lines' words are in the pool tables below).
   - Source: `src/domain/dailyLife.js :: DAILY_LIFE_PAGE_SLOTS` (:1041); `src/components/new/tabs/DailyLifeTab.jsx`.
   - Status: **CONFIRMED** (the order list read in code).
2. **The PDF's chapter 15, "Identity & Daily Life", now prints the same eight public lines.**
   - Old: the chapter printed none of the Daily Life lines. The heading itself is old: it was already at 244fa84ef.
   - Where: the PDF. The owner-only line (row 3) is never printed there.
   - Kind: existing lines in a new place.
   - Source: `src/pdf/sections/IdentityDailyLife.jsx :: dailyLifeLinesOf`; `src/pdf/SettlementPDF.jsx:177`.
   - Status: **CONFIRMED**.
3. **"For the DM only. Nothing here appears on a player view or a shared page."**
   - This is the caption of a box around one more line, about what people resent that players should not be told (crime and the law). That line's words are in the owner-only table below.
   - Old: new on this page. The same caption already stood on the Power page (`src/components/new/tabs/WhoRunsThisTownPanel.jsx:59`).
   - Where: the Daily Life tab, on the owner's own page only, right after the resentment line, and only where the place gives cause (in the record's sample, the city). It never prints on a shared page, on a player's view or in the PDF (OWNER-FILE).
   - Kind: LABEL (an existing one, in a new place).
   - Source: `src/components/new/tabs/DailyLifeTab.jsx:189`.
   - Status: **CONFIRMED**.
4. **Taken away: the compendium entry "Request a daily-life account"**, with its description "Requests an AI daily-life account for the settlement. It can be reverted to the raw generated text."
   - The AI request for the page was retired. The entry's own page, `/compendium/op-requestdailylife`, left the sitemap in point 108 (DAILY-5 section 0.3 item 5; HANDOFF N40, N41).
   - Where: the compendium (158 operations, was 159).
   - Kind: WORDS and PAGE taken away.
   - Source (old): `src/store/operationRegistry.js` and `src/domain/compendium/generated/compendiumData.generated.js` at 244fa84ef.
   - Status: **CONFIRMED** (absent at the tip by grep, in `src` and in `public`).
5. **Six new pools, 412 lines** (each one is in the tables below): what a newcomer notices (87 lines), what people eat (56), what ordinary people resent (24), the owner-only resentments (13), what is not talked about (78), and what has changed lately (154).
   - Old: new (none of these slots printed on the page before).
   - Kind: NEW LINE (pool lines).
   - Source: `src/data/dailyLife/*.js`.
6. **New vocabulary: `office: elders`, `office: headman`, `office: mayor`, `office: reeve`, `office: lord's steward`.** Each means "the place is governed by that office's form":
   - elders: Elder Council, Free Elder Council, Elder Consensus or Household Council;
   - headman: Headman's Authority;
   - mayor: Town Mayor;
   - reeve: Elected Reeve;
   - lord's steward: Feudal Stewardship.
   - The source comment calls the atoms "vetoable by the owner, new vocabulary".
   - The words "headman" and "reeve" in a pool line are now answered by the office, not by a building (`src/domain/facts/registeredWords.js`).
   - `office: lord's steward` is held but read by no line (DAILY-4 section 1).
   - Kind: WORD a rule now reads.
   - Source: `src/domain/facts/factVocabulary.js:594-602`; `src/domain/facts/officeForms.js :: OFFICE_FORMS`.
   - Status: **CONFIRMED**.
7. **Cut before the landing (never on the line): "The lord's steward is obeyed, but not much liked."**
   - It is named in OWNER-FILE ("What the chair saw" item 3) for after the first deploy. At the tip it stands only in a source comment (`src/data/dailyLife/commonerResentments.js:35`).
   - No reader sees it.
8. **The record's counts for this point** (DAILY-4 section 1, 900 places, 150 of each size):
   - Each slot's commonest sentence prints in at most 14% of a size's places (the metropolis resentments).
   - The resentment line L5, filled as "People do as the Headman's Authority says, but few of them think well of it.", prints in 0, 2, 1, 0, 0, 0 % (thorp to metropolis).
   - The newcomer line V0, "Ask who decides things here, and a visitor hears more than one name.", prints in 0, 1, 11, 9, 11, 5 %.
   - Point 108 changed these shares (see point 108, row 4).

**THE POOL LINES OF POINT 106 (412 lines; every one CONFIRMED unless its Status says otherwise)**
The slot words are explained at the top. "Needs" is the condition each line declares, in the source's own words: the line prints only where the place has that.

**Point 106 pool · What a newcomer notices (the first line) · 87 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Each line is one part of the newcomer's line, which says up to three parts, each its own sentence: the leading power (`power` when one power clearly leads, `power.level` when none does), the most severe open threat a visitor can see (`threat.*`), and one strained service or an ordinary note (`services.*`, `ordinary`). A hidden or rumoured threat, and a veiled power, are never said (the file's header).
- Source: `src/data/dailyLife/outsiderImpressions.js :: OUTSIDER_IMPRESSIONS`, by branch and id; Tip line = the line at 691ea8fdf4.
- The record's counts (DAILY-C, families between 15 and 22 of a size's 150 places, after point 108): power P4 19, P0 17, P5 16, P6 15 (thorp); P8 19, P4 17, P5 17, P1 15 (hamlet). (P0 as point 108 re-worded it.)

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `power` | P0 | **"Outsiders notice {power's} mark is on every door that matters."** | — | — | CHANGED by point 108 (its row 1): gone at the tip, as meant |
| `power` | P1 | **"A visitor soon learns that little happens here without {power}."** | — | outsiderImpressions.js:66 | **CONFIRMED** |
| `power` | P2 | **"Ask who decides things here, and the answer is {power}."** | — | outsiderImpressions.js:67 | **CONFIRMED** |
| `power` | P3 | **"Strangers with business here are sent to {power} sooner or later."** | — | outsiderImpressions.js:68 | **CONFIRMED** |
| `power` | P4 | **"It does not take a visitor long to see who holds sway here: {power}."** | — | outsiderImpressions.js:69 | **CONFIRMED** |
| `power` | P5 | **"Whatever a visitor wants done, {power} {power\|has\|have} a say in it."** | — | outsiderImpressions.js:70 | **CONFIRMED** |
| `power` | P6 | **"Visitors learn early that it pays to stay on good terms with {power}."** | — | outsiderImpressions.js:71 | **CONFIRMED** |
| `power` | P8 | **"{Power} {power\|carries\|carry} the most weight here, and nobody pretends otherwise."** | — | outsiderImpressions.js:72 | **CONFIRMED** |
| `power.level` | V0 | **"Ask who decides things here, and a visitor hears more than one name."** | — | outsiderImpressions.js:79 | **CONFIRMED** |
| `power.level` | V1 | **"No single name comes up first when a visitor asks who holds sway here."** | — | outsiderImpressions.js:80 | **CONFIRMED** |
| `power.level` | V2 | **"Several powers carry weight here, and a visitor soon learns not to assume which one matters most."** | — | outsiderImpressions.js:81 | **CONFIRMED** |
| `power.level` | V3 | **"A visitor finds more than one door to knock on before anything is decided here."** | — | outsiderImpressions.js:82 | **CONFIRMED** |
| `threat.unrest.void` | UV0 | **"The place has lost a leading figure, and visitors hear a good deal about who comes next."** | — | outsiderImpressions.js:88 | **CONFIRMED** |
| `threat.unrest.void` | UV1 | **"With a leading figure gone, a visitor finds people unsure whose word counts now."** | — | outsiderImpressions.js:89 | **CONFIRMED** |
| `threat.unrest.stressor` | US0 | **"The place is unsettled, and a visitor feels it in the way people talk."** | — | outsiderImpressions.js:93 | **CONFIRMED** |
| `threat.unrest.stressor` | US1 | **"Tempers are short here, and strangers are watched with some care."** | — | outsiderImpressions.js:94 | **CONFIRMED** |
| `threat.economic_collapse.route` | ER0 | **"A trade route the place relies on has been cut, and visitors hear about it at once."** | route open | outsiderImpressions.js:98 | **CONFIRMED** |
| `threat.economic_collapse.route` | ER1 | **"With a trade route cut, goods are scarce and a visitor notices the gaps."** | route open | outsiderImpressions.js:99 | **CONFIRMED** |
| `threat.economic_collapse.stressor` | ES0 | **"Trade here is in a bad way, and a visitor can hear it in the quiet."** | — | outsiderImpressions.js:103 | **CONFIRMED** |
| `threat.economic_collapse.stressor` | ES1 | **"Money is tight and business is slow, and it shows."** | — | outsiderImpressions.js:104 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO0 | **"Every traveller who arrives here has something to say about the beasts in the country around."** | route open | outsiderImpressions.js:108 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO1 | **"People here do not travel the country around alone, and they warn visitors not to either."** | — | outsiderImpressions.js:109 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO2 | **"The country around is overrun with beasts, and visitors are told so almost at once."** | — | outsiderImpressions.js:110 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO3 | **"Talk of beasts on the roads is the first thing a visitor hears."** | — | outsiderImpressions.js:111 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO4 | **"Visitors are asked which way they came, and whether they met anything on the way."** | — | outsiderImpressions.js:112 | **CONFIRMED** |
| `threat.monster_pressure.overrun` | MO5 | **"People keep close to home here, for the country around is thick with beasts."** | — | outsiderImpressions.js:113 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF0 | **"This is frontier country, and people speak of the wild beyond as close at hand."** | — | outsiderImpressions.js:117 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF1 | **"Visitors are told to keep to the roads and not to wander off them."** | — | outsiderImpressions.js:118 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF2 | **"People here keep an eye on the wild country and mention it often."** | — | outsiderImpressions.js:119 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF3 | **"The wild is not far off, and visitors hear stories of what comes out of it."** | — | outsiderImpressions.js:120 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF4 | **"Travellers here talk of beasts seen at the edge of the settled land."** | route open | outsiderImpressions.js:121 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF5 | **"A visitor soon learns that the country beyond is not to be walked carelessly."** | — | outsiderImpressions.js:122 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF6 | **"Frontier habits show here: people go out in company and come back before dark."** | — | outsiderImpressions.js:123 | **CONFIRMED** |
| `threat.monster_pressure.stressor` | MS0 | **"There are beasts and raiders about, and visitors are warned to travel in company."** | — | outsiderImpressions.js:130 | **CONFIRMED** |
| `threat.monster_pressure.stressor` | MS1 | **"People are wary of the roads, where beasts and raiders have both been seen."** | — | outsiderImpressions.js:131 | **CONFIRMED** |
| `threat.plague.any` | PL0 | **"There is sickness in the place, and visitors are kept at a polite distance."** | — | outsiderImpressions.js:134 | **CONFIRMED** |
| `threat.plague.any` | PL1 | **"People here are wary of fevers, and a visitor who coughs is watched."** | — | outsiderImpressions.js:135 | **CONFIRMED** |
| `threat.plague.any` | PL2 | **"A visitor notices doors kept shut and people keeping apart for fear of sickness."** | — | outsiderImpressions.js:136 | **CONFIRMED** |
| `threat.plague.any` | PL3 | **"Sickness is about, and the healers have their hands full."** | sick house | outsiderImpressions.js:137 | **CONFIRMED** |
| `threat.famine.any` | FA0 | **"Hunger is in the place, and a visitor sees it in thin faces."** | — | outsiderImpressions.js:140 | **CONFIRMED** |
| `threat.famine.any` | FA2 | **"Food is scarce, and a visitor is offered little and asked to pay well for it."** | market | outsiderImpressions.js:141 | **CONFIRMED** |
| `threat.siege.any` | SI0 | **"The place is under siege, and every stranger is looked at twice."** | crisis: under_siege | outsiderImpressions.js:144 | **CONFIRMED** |
| `threat.siege.any` | SI1 | **"With enemies at hand, people here are tense and slow to trust a newcomer."** | — | outsiderImpressions.js:145 | **CONFIRMED** |
| `threat.siege.any` | SI2 | **"The siege is the first thing anyone talks about, and the last."** | crisis: under_siege | outsiderImpressions.js:146 | **CONFIRMED** |
| `threat.bandit_raids.any` | BR0 | **"People are wary of the roads, where raiders have been at work."** | — | outsiderImpressions.js:149 | **CONFIRMED** |
| `threat.bandit_raids.any` | BR1 | **"Visitors are asked about the road and whether anyone followed them."** | — | outsiderImpressions.js:150 | **CONFIRMED** |
| `threat.rival_neighbor.any` | RN0 | **"There is bad blood with a neighbouring place, and it comes up in conversation soon enough."** | — | outsiderImpressions.js:153 | **CONFIRMED** |
| `threat.rival_neighbor.any` | RN1 | **"People here speak sharply of their neighbours, and visitors learn not to take sides."** | — | outsiderImpressions.js:154 | **CONFIRMED** |
| `threat.arcane_instability.any` | AI0 | **"People here are uneasy about magic, and a visitor notices how they speak of it."** | magic | outsiderImpressions.js:157 | **CONFIRMED** |
| `threat.arcane_instability.any` | AI1 | **"Something is wrong with the magic here, and people would rather a visitor did not ask."** | magic | outsiderImpressions.js:158 | **CONFIRMED** |
| `services.healing` | H0 | **"Anyone who falls ill here waits a long while to be seen."** | sick house | outsiderImpressions.js:165 | **CONFIRMED** |
| `services.healing` | H1 | **"The healers have more sick to see than they can manage."** | sick house | outsiderImpressions.js:166 | **CONFIRMED** |
| `services.healing` | H2 | **"There is no healer here, and the sick are nursed at home."** | —; excludes sick house | outsiderImpressions.js:167 | **CONFIRMED** |
| `services.healing` | H3 | **"Nobody here heals by trade, and a visitor who falls ill must make do."** | —; excludes sick house | outsiderImpressions.js:168 | **CONFIRMED** |
| `services.healing` | H4 | **"Care for the sick is short here, and people know better than to fall ill."** | — | outsiderImpressions.js:169 | **CONFIRMED** |
| `services.healing` | H5 | **"The sick are not well provided for here, and a visitor notices it."** | — | outsiderImpressions.js:170 | **CONFIRMED** |
| `services.healing` | H6 | **"Those who fall ill here cannot count on much care."** | — | outsiderImpressions.js:171 | **CONFIRMED** |
| `services.healing` | H7 | **"Anyone who falls ill here is nursed by family, for there is no healer to send for."** | —; excludes sick house | outsiderImpressions.js:172 | **CONFIRMED** |
| `services.healing` | H8 | **"A visitor who falls sick here will find no healer to call on."** | —; excludes sick house | outsiderImpressions.js:173 | **CONFIRMED** |
| `services.healing` | H9 | **"Sickness is something people here deal with at home, as best they can."** | —; excludes sick house | outsiderImpressions.js:174 | **CONFIRMED** |
| `services.administrative` | A1 | **"Business with {gov} moves slowly; there are more matters than hands to deal with them."** | government named | outsiderImpressions.js:178 | **CONFIRMED** |
| `services.administrative` | A2 | **"Petitions and permissions take a long time here, and visitors are told to wait."** | — | outsiderImpressions.js:179 | **CONFIRMED** |
| `services.administrative` | A3 | **"Any business with {gov} means a long wait, and visitors are warned of it."** | government named | outsiderImpressions.js:180 | **CONFIRMED** |
| `services.administrative` | A4 | **"Matters brought to {gov} pile up faster than they are settled."** | government named | outsiderImpressions.js:181 | **CONFIRMED** |
| `services.administrative` | A5 | **"Getting anything decided here takes time, for those who decide are few and busy."** | — | outsiderImpressions.js:182 | **CONFIRMED** |
| `services.administrative` | A6 | **"A visitor who needs a ruling or a permission should expect to wait for it."** | — | outsiderImpressions.js:183 | **CONFIRMED** |
| `services.food_production` | F0 | **"Food is not plentiful, and a visitor is fed but not feasted."** | — | outsiderImpressions.js:187 | **CONFIRMED** |
| `services.food_production` | F1 | **"A visitor notices that food is counted carefully here."** | — | outsiderImpressions.js:188 | **CONFIRMED** |
| `services.food_production` | F2 | **"Visitors find food dear here, and portions smaller than they expected."** | market | outsiderImpressions.js:189 | **CONFIRMED** |
| `services.defense` | D0 | **"The watch is stretched thin, and a visitor can tell."** | watch | outsiderImpressions.js:194 | **CONFIRMED** |
| `services.defense` | D1 | **"Nobody stands guard here, and a visitor walks in unchallenged."** | —; excludes guardPresence | outsiderImpressions.js:195 | **CONFIRMED** |
| `services.defense` | D2 | **"Its defences are thin, and a visitor sees how little stands ready."** | — | outsiderImpressions.js:196 | **CONFIRMED** |
| `services.defense` | D3 | **"There is little here to keep order, and a visitor can see it."** | — | outsiderImpressions.js:197 | **CONFIRMED** |
| `services.defense` | D4 | **"Keeping the peace here rests on goodwill more than on any force."** | — | outsiderImpressions.js:198 | **CONFIRMED** |
| `services.defense` | D6 | **"Order here depends on people keeping it among themselves."** | — | outsiderImpressions.js:199 | **CONFIRMED** |
| `services.defense` | D7 | **"The means of keeping order here are slight, and a visitor sees it soon enough."** | — | outsiderImpressions.js:200 | **CONFIRMED** |
| `services.defense` | D10 | **"A visitor sees no one whose task it is to keep order."** | —; excludes guardPresence | outsiderImpressions.js:201 | **CONFIRMED** |
| `services.defense` | D11 | **"Nobody here is paid to keep the peace, and it shows."** | —; excludes guardPresence | outsiderImpressions.js:202 | **CONFIRMED** |
| `services.defense` | D12 | **"The watch is small for the ground it has to cover."** | watch | outsiderImpressions.js:203 | **CONFIRMED** |
| `services.defense` | D13 | **"Few of the watch are about, and a visitor wonders how they keep order with so few."** | watch | outsiderImpressions.js:204 | **CONFIRMED** |
| `services.defense` | D14 | **"Those who keep order here are spread thin, and a visitor can tell."** | guardPresence | outsiderImpressions.js:205 | **CONFIRMED** |
| `services.magical` | G0 | **"Those who work magic here have more asked of them than they can give."** | magic | outsiderImpressions.js:210 | **CONFIRMED** |
| `services.magical` | G1 | **"Magical help is hard to come by here, however much it is wanted."** | magic | outsiderImpressions.js:211 | **CONFIRMED** |
| `ordinary` | O0 | **"The settlement reads to outsiders as ordinary. Quiet streets, predictable bells, faces that don't yet know yours."** | tier: ≥ village, sacredHouse | outsiderImpressions.js:215 | **CONFIRMED** |
| `ordinary` | O1 | **"Outsiders find the place ordinary: quiet, unremarkable, and in no hurry."** | — | outsiderImpressions.js:216 | **CONFIRMED** |
| `ordinary` | O2 | **"Nothing about the place strikes a visitor as out of the way."** | — | outsiderImpressions.js:217 | **CONFIRMED** |
| `ordinary` | O3 | **"A visitor finds nothing much to remark on, which suits the people here."** | — | outsiderImpressions.js:218 | **CONFIRMED** |

**Point 106 pool · What people eat (the third line) · 56 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. One line by the place's food band (`surplus`, `adequate`, `strained`, `critical`, `collapsed`); a surplus place under a famine or siege threat takes `surplus.wanting`.
- Source: `src/data/dailyLife/foodCulture.js :: FOOD_CULTURE`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `surplus.wanting` | W0 | **"The stores still hold: bread and broth reach most tables, and the households count what is left."** | grain, stores: > 0 | foodCulture.js:52 | **CONFIRMED** |
| `surplus.wanting` | W1 | **"There is still enough in store for now, but every household is careful with what it has."** | stores: > 0 | foodCulture.js:53 | **CONFIRMED** |
| `surplus.wanting` | W2 | **"The place still eats from what was put by, and nobody wastes a crumb of it."** | stores: > 0 | foodCulture.js:54 | **CONFIRMED** |
| `surplus.wanting` | W3 | **"Food is not short yet, but people eat as if it soon might be."** | — | foodCulture.js:55 | **CONFIRMED** |
| `surplus.wanting` | W4 | **"Most households still eat their fill, though talk always turns to how long that will last."** | — | foodCulture.js:56 | **CONFIRMED** |
| `surplus` | S0 | **"Bread and broth are plentiful; few households go to bed hungry."** | grain | foodCulture.js:59 | **CONFIRMED** |
| `surplus` | S1 | **"There is more than enough to eat, and nobody here goes to bed hungry."** | — | foodCulture.js:60 | **CONFIRMED** |
| `surplus` | S2 | **"Food is plentiful, and a guest is fed without anyone counting the cost."** | —; excludes famine | foodCulture.js:61 | **CONFIRMED** |
| `surplus` | S3 | **"Plain food is plentiful here, and second helpings are not begrudged."** | —; excludes famine | foodCulture.js:62 | **CONFIRMED** |
| `surplus` | S4 | **"Most households eat well, and what is left over is shared or put by."** | — | foodCulture.js:63 | **CONFIRMED** |
| `surplus` | S5 | **"The place grows more than it eats, and it shows in every household."** | food surplus | foodCulture.js:64 | **CONFIRMED** |
| `surplus` | S6 | **"Fish is eaten fresh most days, and there is plenty of it."** | fish | foodCulture.js:65 | **CONFIRMED** |
| `surplus` | S7 | **"There is fresh bread every day, and plenty of it to go round."** | grain | foodCulture.js:66 | **CONFIRMED** |
| `surplus` | S8 | **"Meat is common fare here, and there is no shortage of it."** | livestock | foodCulture.js:67 | **CONFIRMED** |
| `surplus` | S9 | **"The hunters bring in more than enough, and game is often in the pot."** | game | foodCulture.js:68 | **CONFIRMED** |
| `surplus` | S11 | **"The place eats well and can afford to; even an ordinary supper has something extra in it."** | prosperity: ≥ comfortable | foodCulture.js:69 | **CONFIRMED** |
| `surplus` | S12 | **"Money is not plentiful here, but food is, and nobody goes short."** | prosperity: ≤ poor | foodCulture.js:70 | **CONFIRMED** |
| `adequate` | A0 | **"Hearty grain bread and turnip-and-onion stews dominate the table; meat appears at festivals and on the wealthier streets."** | grain, livestock, tier: ≥ village | foodCulture.js:73 | **CONFIRMED** |
| `adequate` | A1 | **"There is enough to eat, if nobody asks for much more than the day needs."** | — | foodCulture.js:74 | **CONFIRMED** |
| `adequate` | A2 | **"Meals are plain and filling, and little goes to waste."** | — | foodCulture.js:75 | **CONFIRMED** |
| `adequate` | A3 | **"Most households eat simply, and they eat enough."** | — | foodCulture.js:76 | **CONFIRMED** |
| `adequate` | A4 | **"Food is steady here, if not generous, and every household has enough with little left over."** | — | foodCulture.js:77 | **CONFIRMED** |
| `adequate` | A5 | **"The everyday fare is a simple stew and whatever else the day provides."** | — | foodCulture.js:78 | **CONFIRMED** |
| `adequate` | A6 | **"A pot of stew over the fire is the usual supper, and there is usually enough to go round."** | — | foodCulture.js:79 | **CONFIRMED** |
| `adequate` | A7 | **"Nobody here goes hungry, though few eat richly."** | prosperity: < comfortable | foodCulture.js:80 | **CONFIRMED** |
| `adequate` | A8 | **"Fish, fresh or dried, is the mainstay of most meals."** | fish | foodCulture.js:81 | **CONFIRMED** |
| `adequate` | A9 | **"Bread is the mainstay of the table, with whatever else the household can add to it."** | grain | foodCulture.js:82 | **CONFIRMED** |
| `adequate` | A10 | **"What the hunters bring home goes into the common pot, and it stretches a long way."** | game | foodCulture.js:83 | **CONFIRMED** |
| `adequate` | A11 | **"What the herds give fills out plain meals."** | livestock | foodCulture.js:84 | **CONFIRMED** |
| `adequate` | A12 | **"The grain is bought in, not grown here, so bread is never wasted."** | grain imported | foodCulture.js:85 | **CONFIRMED** |
| `adequate` | A14 | **"The better-off eat well, and the rest eat plainly but enough."** | tier: ≥ village | foodCulture.js:86 | **CONFIRMED** |
| `adequate` | A15 | **"Ordinary suppers here have a little more in them than plain fare elsewhere."** | prosperity: ≥ comfortable | foodCulture.js:87 | **CONFIRMED** |
| `adequate` | A16 | **"Money is short, so meals are plain, but nobody goes without."** | prosperity: ≤ poor | foodCulture.js:88 | **CONFIRMED** |
| `strained` | T1 | **"Food is tighter than it should be, and households stretch what they have."** | — | foodCulture.js:91 | **CONFIRMED** |
| `strained` | T2 | **"There is less to eat than people would like, and nothing is thrown away."** | — | foodCulture.js:92 | **CONFIRMED** |
| `strained` | T3 | **"Portions are small, and the stew is often thinner than anyone would like."** | — | foodCulture.js:93 | **CONFIRMED** |
| `strained` | T4 | **"Most households get by, but few have anything to spare at the end of the day."** | —; excludes famine | foodCulture.js:94 | **CONFIRMED** |
| `strained` | T5 | **"People make do with plain stew and whatever can be found to put in it."** | — | foodCulture.js:95 | **CONFIRMED** |
| `strained` | T6 | **"There is enough to keep going, but not enough to feel easy."** | — | foodCulture.js:96 | **CONFIRMED** |
| `strained` | T7 | **"Food costs more than most people can comfortably pay, so they buy less of it."** | market | foodCulture.js:97 | **CONFIRMED** |
| `strained` | T8 | **"The catch does not go as far as it needs to, and fish is eaten sparingly."** | fish | foodCulture.js:98 | **CONFIRMED** |
| `strained` | T9 | **"Bread is eaten carefully, and not even the heel of the loaf is wasted."** | grain | foodCulture.js:99 | **CONFIRMED** |
| `strained` | T10 | **"Even in comfortable households, the cooks count what goes into the pot."** | prosperity: ≥ comfortable | foodCulture.js:100 | **CONFIRMED** |
| `strained` | T11 | **"Families here have little money, and they eat less than they would like."** | prosperity: ≤ poor | foodCulture.js:101 | **CONFIRMED** |
| `critical` | C0 | **"Rations are tight, and the poor eat watered stew."** | — | foodCulture.js:104 | **CONFIRMED** |
| `critical` | C1 | **"Food is short, and many households go to bed hungry."** | — | foodCulture.js:105 | **CONFIRMED** |
| `critical` | C2 | **"Every meal is measured out, and the poorest eat least."** | — | foodCulture.js:106 | **CONFIRMED** |
| `critical` | C3 | **"There is not enough food to go round, and everyone knows it."** | — | foodCulture.js:107 | **CONFIRMED** |
| `critical` | C4 | **"Most households eat less than they need, and the children are fed first."** | — | foodCulture.js:108 | **CONFIRMED** |
| `critical` | C5 | **"The stew is thin and the bread is thinner."** | grain | foodCulture.js:109 | **CONFIRMED** |
| `critical` | C6 | **"Food is short, and what can be bought costs more than most can pay."** | market | foodCulture.js:110 | **CONFIRMED** |
| `critical` | C7 | **"The catch is too small to feed everyone, and fish is shared out carefully."** | fish | foodCulture.js:111 | **CONFIRMED** |
| `collapsed` | X0 | **"Hunger is everywhere. People queue at temple kitchens; rumors fly about caravans that never arrived."** | sacredHouse, church, route open | foodCulture.js:115 | **CONFIRMED** |
| `collapsed` | X1 | **"Hunger is everywhere, and every household is looking for its next meal."** | — | foodCulture.js:116 | **CONFIRMED** |
| `collapsed` | X2 | **"There is almost nothing left to eat, and the whole place is hungry."** | — | foodCulture.js:117 | **CONFIRMED** |
| `collapsed` | X3 | **"Food has all but run out, and people eat whatever they can find."** | — | foodCulture.js:118 | **CONFIRMED** |

**Point 106 pool · What ordinary people resent (the sixth line) · 24 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. One sentence for each grievance the place holds, in this order: `legitimacy` (the government's standing strained or worse), `food` (the food band strained or worse), `uprising` (a live uprising). A place with none of the three prints no line.
- Source: `src/data/dailyLife/commonerResentments.js :: COMMONER_RESENTMENTS`, by branch and id; Tip line = the line at 691ea8fdf4.
- The record's counts (DAILY-C, as above): legitimacy L3 15 (thorp), L3 15 and L6 15 (hamlet), L5 18 and L6 16 (village).

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `legitimacy` | L0 | **"Commoners resent the council's indifference to ordinary complaints."** | ruling body | commonerResentments.js:58 | **CONFIRMED** |
| `legitimacy` | L1 | **"Many here feel that {gov} no longer listens to people like them."** | government named | commonerResentments.js:59 | **CONFIRMED** |
| `legitimacy` | L2 | **"Ordinary people grumble that {gov} {gov\|looks\|look} after {gov\|its\|their} own first."** | government named | commonerResentments.js:60 | **CONFIRMED** |
| `legitimacy` | L3 | **"People bring their complaints to {gov} and expect little to come of them."** | government named | commonerResentments.js:61 | **CONFIRMED** |
| `legitimacy` | L5 | **"People do as {gov} {gov\|says\|say}, but few of them think well of {gov\|it\|them}."** | government named | commonerResentments.js:62 | **CONFIRMED** |
| `legitimacy` | L6 | **"Few here would say that {gov} {gov\|speaks\|speak} for them."** | government named | commonerResentments.js:63 | **CONFIRMED** |
| `legitimacy` | L7 | **"Talk among neighbours turns, sooner or later, to what {gov} {gov\|has\|have} got wrong lately."** | government named | commonerResentments.js:64 | **CONFIRMED** |
| `legitimacy` | L8 | **"Common folk say the elders decide among themselves and tell everyone else afterwards."** | office: elders | commonerResentments.js:65 | **CONFIRMED** |
| `legitimacy` | L9 | **"People grumble that the headman listens to friends first and everyone else last."** | office: headman | commonerResentments.js:66 | **CONFIRMED** |
| `legitimacy` | L10 | **"The mayor is blamed for most of what goes wrong, fairly or not."** | office: mayor | commonerResentments.js:67 | **CONFIRMED** |
| `legitimacy` | L11 | **"People say the reeve they chose has forgotten who chose them."** | office: reeve | commonerResentments.js:68 | **CONFIRMED** |
| `legitimacy` | L13 | **"People say the council is slow to listen and quick to decide without them."** | ruling body | commonerResentments.js:70 | **CONFIRMED** |
| `food` | F0 | **"Commoners resent rising bread prices and merchants who claim they cannot help it."** | grain, market | commonerResentments.js:76 | **CONFIRMED** |
| `food` | F1 | **"People grumble that there is less food to go round than there ought to be."** | — | commonerResentments.js:77 | **CONFIRMED** |
| `food` | F2 | **"Many feel that those in charge should be doing more to see everyone fed."** | — | commonerResentments.js:78 | **CONFIRMED** |
| `food` | F3 | **"Households that go short look hard at the ones that do not."** | — | commonerResentments.js:79 | **CONFIRMED** |
| `food` | F4 | **"Thin meals and short portions are the grievance nearly everyone shares."** | — | commonerResentments.js:80 | **CONFIRMED** |
| `food` | F5 | **"Nobody likes to see the pot so thin, and everyone has someone to blame for it."** | — | commonerResentments.js:81 | **CONFIRMED** |
| `food` | F6 | **"The price of food is the first complaint on everyone's lips."** | market | commonerResentments.js:82 | **CONFIRMED** |
| `food` | F7 | **"People resent paying more for less, and they say so at the stalls."** | market | commonerResentments.js:83 | **CONFIRMED** |
| `food` | F8 | **"People ask why {gov} cannot do more about the price of food."** | government named, market | commonerResentments.js:84 | **CONFIRMED** |
| `uprising` | U0 | **"Working people are pressing {gov} for a fairer deal, and they do not keep quiet about it."** | government named | commonerResentments.js:93 | **CONFIRMED** |
| `uprising` | U1 | **"The common people have demands of {gov}, and they want them heard."** | government named | commonerResentments.js:94 | **CONFIRMED** |
| `uprising` | U2 | **"Many here feel they have asked {gov} for fair treatment for long enough."** | government named | commonerResentments.js:95 | **CONFIRMED** |

**Point 106 pool · The owner-only resentment (inside the "For the DM only." box) · 13 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab (owner only). On the owner's own page only, right after the public resentment; never on a shared page, a player's view or the PDF (OWNER-FILE). One line by how much crime the place invites (`crime55`, `crime70`); below that, nothing.
- Source: `src/data/dailyLife/commonerResentmentsDm.js :: COMMONER_RESENTMENTS_DM`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `crime70` | K70_0 | **"Commoners resent the watch turning a blind eye to the right pockets."** | watch | commonerResentmentsDm.js:38 | **CONFIRMED** |
| `crime70` | K70_1 | **"Commoners grumble that the watch looks the other way when the right purse is opened."** | watch | commonerResentmentsDm.js:39 | **CONFIRMED** |
| `crime70` | K70_2 | **"People resent that those who keep order here seem to see only what suits them."** | guardPresence | commonerResentmentsDm.js:40 | **CONFIRMED** |
| `crime70` | K70_3 | **"Commoners say that wrongdoing goes unpunished here if the wrongdoer has the right friends."** | — | commonerResentmentsDm.js:41 | **CONFIRMED** |
| `crime70` | K70_4 | **"Ordinary folk resent that the law here bends for anyone who can pay."** | — | commonerResentmentsDm.js:42 | **CONFIRMED** |
| `crime70` | K70_5 | **"People grumble that honest folk are pressed hard while lawbreakers with money walk free."** | — | commonerResentmentsDm.js:43 | **CONFIRMED** |
| `crime55` | K55_0 | **"Commoners resent the smugglers who pay no tax while honest carts queue."** | house: smuggling, gate, route open | commonerResentmentsDm.js:48 | **CONFIRMED** |
| `crime55` | K55_1 | **"Commoners resent the smugglers who slip goods past while honest traders pay their dues."** | house: smuggling, market | commonerResentmentsDm.js:49 | **CONFIRMED** |
| `crime55` | K55_2 | **"People grumble that smuggled goods undercut honest sellers at the market."** | house: smuggling, market | commonerResentmentsDm.js:50 | **CONFIRMED** |
| `crime55` | K55_3 | **"Honest carriers resent waiting their turn while smugglers come and go as they please."** | house: smuggling, route open | commonerResentmentsDm.js:51 | **CONFIRMED** |
| `crime55` | K55_4 | **"People grumble that those who break the rules do better here than those who keep them."** | — | commonerResentmentsDm.js:52 | **CONFIRMED** |
| `crime55` | K55_5 | **"Honest folk say that crime pays better here than work."** | — | commonerResentmentsDm.js:53 | **CONFIRMED** |
| `crime55` | K55_6 | **"People resent how little is done about wrongdoing that everyone knows of."** | — | commonerResentmentsDm.js:54 | **CONFIRMED** |

**Point 106 pool · What is not talked about (the seventh line) · 78 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. One line by the place's oldest open wound (its first recorded tension, by type). A wound with no pool says nothing; no hidden threat is said.
- Source: `src/data/dailyLife/unspokenTopics.js :: UNSPOKEN_TOPICS`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `wound.succession_crisis` | W0 | **"Who should lead next is not something people discuss in front of strangers."** | — | unspokenTopics.js:39 | **CONFIRMED** |
| `wound.succession_crisis` | W1 | **"Nobody raises the succession in company; everyone already has a side."** | — | unspokenTopics.js:40 | **CONFIRMED** |
| `wound.succession_crisis` | W2 | **"Ask who will lead after the present rulers, and the talk turns to something else."** | — | unspokenTopics.js:41 | **CONFIRMED** |
| `wound.succession_crisis` | W3 | **"The old quarrel over who should rule is not aired before outsiders."** | — | unspokenTopics.js:42 | **CONFIRMED** |
| `wound.economic_disparity` | W0 | **"How much richer the merchants have grown than the labourers is not a thing to raise in mixed company."** | market | unspokenTopics.js:45 | **CONFIRMED** |
| `wound.economic_disparity` | W1 | **"People keep quiet about who is getting richer and who is not, at least where they can be overheard."** | — | unspokenTopics.js:46 | **CONFIRMED** |
| `wound.economic_disparity` | W2 | **"The gap between those who prosper and those who labour is felt by all and spoken of by few."** | — | unspokenTopics.js:47 | **CONFIRMED** |
| `wound.religious_tension` | W0 | **"Which faith is the true one is a question people here keep to themselves."** | — | unspokenTopics.js:50 | **CONFIRMED** |
| `wound.religious_tension` | W1 | **"Nobody argues about faith in company; the rivalry between the faiths runs too deep."** | — | unspokenTopics.js:51 | **CONFIRMED** |
| `wound.religious_tension` | W2 | **"Matters of faith are left alone in mixed company, and for good reason."** | — | unspokenTopics.js:52 | **CONFIRMED** |
| `wound.guild_conflict` | W0 | **"The quarrel between the guilds and those outside them is not raised where both can hear."** | guild | unspokenTopics.js:55 | **CONFIRMED** |
| `wound.guild_conflict` | W1 | **"Who may sell what, and who gets a say in how the place is run, is argued in private, not in public."** | — | unspokenTopics.js:56 | **CONFIRMED** |
| `wound.guild_conflict` | W2 | **"Traders here do not discuss the guild quarrel with customers, or with each other in public."** | guild | unspokenTopics.js:57 | **CONFIRMED** |
| `wound.guild_conflict` | W4 | **"Nobody mentions the guilds' quarrel in company unless they want an argument."** | guild | unspokenTopics.js:58 | **CONFIRMED** |
| `wound.guild_conflict` | W5 | **"Ask a trader here who may sell what, and the conversation goes quiet."** | — | unspokenTopics.js:59 | **CONFIRMED** |
| `wound.external_threat` | W0 | **"How the place should answer the danger it has been warned of is argued in private, not before strangers."** | — | unspokenTopics.js:62 | **CONFIRMED** |
| `wound.external_threat` | W1 | **"Nobody here talks openly about whether to stand, bargain or leave if the danger comes."** | — | unspokenTopics.js:63 | **CONFIRMED** |
| `wound.external_threat` | W2 | **"The warning of danger has split people, and they do not air the split in company."** | — | unspokenTopics.js:64 | **CONFIRMED** |
| `wound.resource_scarcity` | W0 | **"What the place is short of, and who is to blame for it, is not discussed with strangers."** | — | unspokenTopics.js:67 | **CONFIRMED** |
| `wound.resource_scarcity` | W1 | **"People do not talk openly about the shortage, least of all with outsiders."** | — | unspokenTopics.js:68 | **CONFIRMED** |
| `wound.resource_scarcity` | W3 | **"Nobody asks a neighbour how they are managing for supplies; it is not a question to ask."** | — | unspokenTopics.js:69 | **CONFIRMED** |
| `wound.resource_scarcity` | W4 | **"What is running short here is a sore subject, and visitors are not told much about it."** | — | unspokenTopics.js:70 | **CONFIRMED** |
| `wound.magical_controversy` | W0 | **"How far magic should be allowed is a question people do not raise in company."** | — | unspokenTopics.js:73 | **CONFIRMED** |
| `wound.magical_controversy` | W1 | **"Nobody wants to start the argument over magic again, so nobody mentions it."** | — | unspokenTopics.js:74 | **CONFIRMED** |
| `wound.magical_controversy` | W2 | **"Talk of magic, and of who should be allowed to use it, is kept away from strangers."** | — | unspokenTopics.js:75 | **CONFIRMED** |
| `wound.generational_divide` | W0 | **"The young and the old disagree about how things should be done, and they keep the quarrel at home."** | — | unspokenTopics.js:78 | **CONFIRMED** |
| `wound.generational_divide` | W1 | **"Nobody sets the old ways against the new in mixed company; it only starts the quarrel again."** | — | unspokenTopics.js:79 | **CONFIRMED** |
| `wound.generational_divide` | W2 | **"What the young want to change is a sore subject, and the old do not discuss it with outsiders."** | — | unspokenTopics.js:80 | **CONFIRMED** |
| `wound.outside_debt` | W0 | **"The debt owed to an outside power is not mentioned in front of visitors."** | — | unspokenTopics.js:83 | **CONFIRMED** |
| `wound.outside_debt` | W1 | **"Nobody here likes to talk about what the place owes, or about who is coming to collect it."** | — | unspokenTopics.js:84 | **CONFIRMED** |
| `wound.outside_debt` | W2 | **"What is owed to outsiders, and what happens when it is called in, is spoken of quietly if at all."** | — | unspokenTopics.js:85 | **CONFIRMED** |
| `wound.infiltration_fear` | W0 | **"Talk of enemy agents in the place is kept low, since nobody knows who is listening."** | — | unspokenTopics.js:88 | **CONFIRMED** |
| `wound.infiltration_fear` | W1 | **"People are careful what they say about spies, and to whom."** | — | unspokenTopics.js:89 | **CONFIRMED** |
| `wound.infiltration_fear` | W2 | **"Suspicion of hidden enemies runs deep, and nobody voices it in front of strangers."** | — | unspokenTopics.js:90 | **CONFIRMED** |
| `wound.disputed_land` | W0 | **"The old charter and the land it claims are not discussed with outsiders."** | — | unspokenTopics.js:93 | **CONFIRMED** |
| `wound.disputed_land` | W1 | **"Whose land is whose, under the old charter or the present holding, is a question nobody raises lightly."** | — | unspokenTopics.js:94 | **CONFIRMED** |
| `wound.disputed_land` | W2 | **"Nobody brings up the disputed land in company; both sides have a case and both know it."** | — | unspokenTopics.js:95 | **CONFIRMED** |
| `wound.population_friction` | W0 | **"The bad feeling between newcomers and the old families is not discussed in front of either."** | — | unspokenTopics.js:98 | **CONFIRMED** |
| `wound.population_friction` | W1 | **"People here keep quiet about the newcomers, at least where the newcomers can hear."** | — | unspokenTopics.js:99 | **CONFIRMED** |
| `wound.population_friction` | W2 | **"The friction between the established folk and the newer arrivals is felt more than it is spoken of."** | — | unspokenTopics.js:100 | **CONFIRMED** |
| `wound.leadership_vacuum` | W0 | **"Who will take a firm hold of the leadership is not a question asked aloud."** | — | unspokenTopics.js:103 | **CONFIRMED** |
| `wound.leadership_vacuum` | W1 | **"Nobody here talks openly about the lack of anyone firmly in charge."** | — | unspokenTopics.js:104 | **CONFIRMED** |
| `wound.leadership_vacuum` | W2 | **"The want of a strong hand at the top is felt by everyone and mentioned by few."** | — | unspokenTopics.js:105 | **CONFIRMED** |
| `wound.market_crash` | W0 | **"Talk of a coming crash is kept quiet, for fear that talk alone might bring it on."** | — | unspokenTopics.js:108 | **CONFIRMED** |
| `wound.market_crash` | W1 | **"Nobody wants to be heard talking about the crash, in case the talk itself sets it off."** | — | unspokenTopics.js:109 | **CONFIRMED** |
| `wound.market_crash` | W2 | **"Whether prices are about to fall is argued in private, never in front of buyers."** | market | unspokenTopics.js:110 | **CONFIRMED** |
| `wound.trade_collapse` | W0 | **"The fate of the trade the place was built on is a sore subject, and strangers are not told much."** | — | unspokenTopics.js:113 | **CONFIRMED** |
| `wound.trade_collapse` | W1 | **"Nobody here likes to talk about the trade the place has lived by, or how it has fared."** | — | unspokenTopics.js:114 | **CONFIRMED** |
| `wound.great_fire` | W0 | **"Fire is the fear here, and people would rather not speak of it."** | — | unspokenTopics.js:117 | **CONFIRMED** |
| `wound.great_fire` | W1 | **"The old argument over fire, and who should bear the cost of preventing it, is not aired in company."** | — | unspokenTopics.js:118 | **CONFIRMED** |
| `wound.great_fire` | W2 | **"Nobody here talks lightly about fire, or about the damage it can do."** | — | unspokenTopics.js:119 | **CONFIRMED** |
| `wound.plague_years` | W0 | **"Sickness, and who should be shut away when it comes, is not talked of before strangers."** | — | unspokenTopics.js:122 | **CONFIRMED** |
| `wound.plague_years` | W1 | **"People here would rather not discuss fevers, or the quarrels they bring."** | — | unspokenTopics.js:123 | **CONFIRMED** |
| `wound.plague_years` | W2 | **"The fear of sickness is real, but nobody speaks of it in company."** | — | unspokenTopics.js:124 | **CONFIRMED** |
| `wound.great_flood` | W0 | **"The water, and who must keep it back, is a quarrel nobody airs in front of outsiders."** | — | unspokenTopics.js:127 | **CONFIRMED** |
| `wound.great_flood` | W1 | **"People here do not talk about the water if they can help it."** | — | unspokenTopics.js:128 | **CONFIRMED** |
| `wound.great_flood` | W2 | **"Who lost what to the water, and who should pay to keep it back, is left unsaid in company."** | — | unspokenTopics.js:129 | **CONFIRMED** |
| `wound.heresy_trial` | W0 | **"The charge of heresy against a prominent figure is not discussed where the faithful can hear."** | — | unspokenTopics.js:132 | **CONFIRMED** |
| `wound.heresy_trial` | W1 | **"Nobody takes sides on the heresy charge in public, whatever they think in private."** | — | unspokenTopics.js:133 | **CONFIRMED** |
| `wound.heresy_trial` | W2 | **"The heresy accusation has split the faithful, and people keep their opinions to themselves."** | — | unspokenTopics.js:134 | **CONFIRMED** |
| `wound.pilgrimage_surge` | W0 | **"Whether the miracle was real is a question people do not raise with strangers."** | — | unspokenTopics.js:137 | **CONFIRMED** |
| `wound.pilgrimage_surge` | W1 | **"Nobody here argues about the miracle in company; feelings run too high."** | — | unspokenTopics.js:138 | **CONFIRMED** |
| `wound.pilgrimage_surge` | W2 | **"The claimed miracle is a sore subject here, and strangers are not told much about it."** | — | unspokenTopics.js:139 | **CONFIRMED** |
| `wound.popular_uprising` | W0 | **"How hard the common people should press those in charge is argued in private, not in public."** | — | unspokenTopics.js:142 | **CONFIRMED** |
| `wound.popular_uprising` | W1 | **"Nobody talks openly about the people's grievances against those in charge, least of all to strangers."** | — | unspokenTopics.js:143 | **CONFIRMED** |
| `wound.popular_uprising` | W2 | **"The quarrel between the common people and those who rule them is not aired in public."** | — | unspokenTopics.js:144 | **CONFIRMED** |
| `wound.tyranny` | W0 | **"Whether one person is taking too much power is said only behind closed doors."** | — | unspokenTopics.js:147 | **CONFIRMED** |
| `wound.tyranny` | W1 | **"People here are careful how they speak of power and of who holds it."** | — | unspokenTopics.js:148 | **CONFIRMED** |
| `wound.tyranny` | W2 | **"Talk of tyranny is kept low, and never in front of strangers."** | — | unspokenTopics.js:149 | **CONFIRMED** |
| `wound.legitimacy_crisis` | W0 | **"Whether those in charge have any right to rule is not argued in front of outsiders."** | — | unspokenTopics.js:152 | **CONFIRMED** |
| `wound.legitimacy_crisis` | W1 | **"People keep their doubts about the present rulers to themselves when strangers are near."** | — | unspokenTopics.js:153 | **CONFIRMED** |
| `wound.legitimacy_crisis` | W2 | **"The question of who has the right to rule here is not one to put to a local."** | — | unspokenTopics.js:154 | **CONFIRMED** |
| `wound.demographic_pressure` | W0 | **"The newcomers, and the work and housing they compete for, are not discussed in front of them."** | — | unspokenTopics.js:157 | **CONFIRMED** |
| `wound.demographic_pressure` | W1 | **"Nobody here says aloud what they think of the newcomers and the work they take."** | — | unspokenTopics.js:158 | **CONFIRMED** |
| `wound.trade_dispute` | W0 | **"The quarrel over trade with the partner settlement is not discussed in front of its people."** | — | unspokenTopics.js:161 | **CONFIRMED** |
| `wound.trade_dispute` | W1 | **"Nobody here talks openly about the terms of trade with their partner, or whether they are fair."** | — | unspokenTopics.js:162 | **CONFIRMED** |
| `wound.wild_magic` | W0 | **"The wild magic, and what it has done to the people it touched, is not spoken of with strangers."** | — | unspokenTopics.js:165 | **CONFIRMED** |
| `wound.wild_magic` | W1 | **"People here do not talk about the wild magic, and they do not like being asked."** | — | unspokenTopics.js:166 | **CONFIRMED** |

**Point 106 pool · What has changed lately (the eighth line) · 154 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Up to three parts, each its own sentence: the recent event by its name (`beat`), a condition new this turn (`condition.*`), an acute open threat (`threat.*`); `calm` only where the place holds none of the three.
- Source: `src/data/dailyLife/recentChanges.js :: RECENT_CHANGES`, by branch and id; Tip line = the line at 691ea8fdf4.
- The record's counts (DAILY-C, as above): beat B5 21 (14.0%), B3 18, B6 16 (hamlet); B4 17, B7 15 (village); B1 16, B7 15, B6 15 (town); B4 17 (city); B1 16 (metropolis).

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `condition.plague` | K0 | **"A sickness has taken hold here, and it is still spreading."** | — | recentChanges.js:67 | **CONFIRMED** |
| `condition.plague` | K1 | **"Sickness has broken out in the place, and more people are falling ill."** | — | recentChanges.js:68 | **CONFIRMED** |
| `condition.plague` | K2 | **"A fever has begun to go round, and people are keeping their distance."** | — | recentChanges.js:69 | **CONFIRMED** |
| `condition.famine` | K0 | **"Food has become a public worry here, not just a private one."** | — | recentChanges.js:72 | **CONFIRMED** |
| `condition.famine` | K1 | **"The shortage of food has grown into a trouble the whole place shares."** | — | recentChanges.js:73 | **CONFIRMED** |
| `condition.famine` | K2 | **"Going hungry is no longer a private matter here; the whole place feels it."** | — | recentChanges.js:74 | **CONFIRMED** |
| `condition.war_pressure` | K2 | **"War is close enough now to be felt in everyday business and in the mood of the place."** | — | recentChanges.js:77 | **CONFIRMED** |
| `condition.alliance_burden` | K0 | **"Help sent to an ally has left the place short of what it needs at home."** | — | recentChanges.js:80 | **CONFIRMED** |
| `condition.alliance_burden` | K1 | **"Aid for an ally is costing the place more than people expected."** | — | recentChanges.js:81 | **CONFIRMED** |
| `condition.vassal_extraction` | K0 | **"A stronger power has begun to draw wealth or men from the place, and the loss is felt."** | — | recentChanges.js:84 | **CONFIRMED** |
| `condition.vassal_extraction` | K1 | **"An overlord's demands have grown, and the place feels the draw on its purse."** | sovereign | recentChanges.js:85 | **CONFIRMED** |
| `condition.vassal_extraction` | K2 | **"More of what the place earns now goes to the power above it."** | — | recentChanges.js:86 | **CONFIRMED** |
| `condition.rebellion` | K0 | **"Resistance to an overlord has begun to organise here."** | sovereign | recentChanges.js:89 | **CONFIRMED** |
| `condition.rebellion` | K1 | **"Some here have begun to organise against those who hold power over them."** | — | recentChanges.js:90 | **CONFIRMED** |
| `condition.rebellion` | K2 | **"Open talk of resistance has started, and people are choosing sides."** | — | recentChanges.js:91 | **CONFIRMED** |
| `condition.faction_challenge` | K0 | **"A strong party has begun working to change who holds sway here."** | — | recentChanges.js:94 | **CONFIRMED** |
| `condition.faction_challenge` | K1 | **"A challenge to the present rulers is under way, and people are watching to see how it goes."** | — | recentChanges.js:95 | **CONFIRMED** |
| `condition.faction_challenge` | K2 | **"A major power in the place has begun moving against the present rulers."** | — | recentChanges.js:96 | **CONFIRMED** |
| `condition.government_overthrown` | K0 | **"Those who ruled here have been overthrown, and new masters are settling in."** | — | recentChanges.js:99 | **CONFIRMED** |
| `condition.government_overthrown` | K1 | **"Power has just changed hands, and the new rulers are still finding their feet."** | — | recentChanges.js:100 | **CONFIRMED** |
| `condition.coup_suppressed` | K0 | **"An attempt to seize power has failed, and old scores are being settled."** | — | recentChanges.js:103 | **CONFIRMED** |
| `condition.coup_suppressed` | K1 | **"A grab for power was put down, and those who backed it are being rooted out."** | — | recentChanges.js:104 | **CONFIRMED** |
| `condition.stressor_residual` | K0 | **"A trouble that has passed has still left its marks on the place."** | — | recentChanges.js:107 | **CONFIRMED** |
| `condition.stressor_residual` | K1 | **"The worst is over, but the place is still feeling the after-effects."** | — | recentChanges.js:108 | **CONFIRMED** |
| `condition.custom_crisis` | K0 | **"A crisis of its own has taken hold of the place."** | — | recentChanges.js:111 | **CONFIRMED** |
| `condition.custom_crisis` | K1 | **"Something has gone badly wrong here, and the whole place is caught up in it."** | — | recentChanges.js:112 | **CONFIRMED** |
| `condition.magical_instability` | K0 | **"Magic here has started to misbehave, and nobody trusts it to work as it should."** | — | recentChanges.js:115 | **CONFIRMED** |
| `condition.magical_instability` | K1 | **"Magic in the place has begun to behave strangely, and nobody is sure why."** | — | recentChanges.js:116 | **CONFIRMED** |
| `condition.trade_route_cut` | K0 | **"A trade route the place depends on is no longer passable."** | route open | recentChanges.js:119 | **CONFIRMED** |
| `condition.trade_route_cut` | K1 | **"One of the trade routes has been cut, and goods have stopped coming that way."** | route open | recentChanges.js:120 | **CONFIRMED** |
| `condition.regional_import_shortage` | K0 | **"A supplier in the region can no longer send what the place needs."** | — | recentChanges.js:123 | **CONFIRMED** |
| `condition.regional_import_shortage` | K1 | **"Goods the place relies on from elsewhere have become hard to get."** | — | recentChanges.js:124 | **CONFIRMED** |
| `condition.regional_export_market_loss` | K0 | **"A place that bought from here has stopped buying as much as it did."** | — | recentChanges.js:127 | **CONFIRMED** |
| `condition.regional_export_market_loss` | K1 | **"Buyers elsewhere are taking less of what the place sells."** | — | recentChanges.js:128 | **CONFIRMED** |
| `condition.regional_route_disruption` | K0 | **"Trouble along a connected route has begun to disrupt trade here."** | — | recentChanges.js:131 | **CONFIRMED** |
| `condition.regional_route_disruption` | K1 | **"Trade coming in along the routes of the region has been disturbed."** | — | recentChanges.js:132 | **CONFIRMED** |
| `condition.regional_authority_instability` | K0 | **"Trouble in the place that governs this one is beginning to be felt here."** | — | recentChanges.js:135 | **CONFIRMED** |
| `condition.regional_authority_instability` | K1 | **"The powers above the place are unsettled, and the uncertainty has reached here."** | — | recentChanges.js:136 | **CONFIRMED** |
| `condition.regional_authority_instability` | K2 | **"Political trouble in a patron place has spilled over into local affairs."** | — | recentChanges.js:137 | **CONFIRMED** |
| `condition.regional_tax_revenue_disruption` | K0 | **"A place that owes dues here has stopped paying them reliably."** | — | recentChanges.js:140 | **CONFIRMED** |
| `condition.regional_tax_revenue_disruption` | K1 | **"Payments owed by a dependent place have become uncertain."** | — | recentChanges.js:141 | **CONFIRMED** |
| `condition.regional_tax_revenue_disruption` | K2 | **"Revenue the place counted on from a client has begun to fall short."** | — | recentChanges.js:142 | **CONFIRMED** |
| `condition.regional_protection_gap` | K0 | **"A protector the place relied on can no longer send help as it did."** | — | recentChanges.js:145 | **CONFIRMED** |
| `condition.regional_protection_gap` | K1 | **"The ally that guarded the place is less able to do so."** | — | recentChanges.js:146 | **CONFIRMED** |
| `condition.regional_service_disruption` | K0 | **"A nearby place that provides services is under strain, and the effects reach here."** | — | recentChanges.js:149 | **CONFIRMED** |
| `condition.regional_service_disruption` | K1 | **"Services the place gets from a neighbour have become unreliable."** | — | recentChanges.js:150 | **CONFIRMED** |
| `condition.cold_war_sanctions` | K0 | **"Inspections and embargoes have begun to squeeze everyday trade."** | — | recentChanges.js:153 | **CONFIRMED** |
| `condition.cold_war_sanctions` | K1 | **"Trade is being choked by sanctions and inspections."** | — | recentChanges.js:154 | **CONFIRMED** |
| `condition.regional_conflict_pressure` | K0 | **"Fighting elsewhere in the region has begun to spill over."** | — | recentChanges.js:157 | **CONFIRMED** |
| `condition.regional_conflict_pressure` | K1 | **"Conflict nearby is putting pressure on the place."** | — | recentChanges.js:158 | **CONFIRMED** |
| `condition.regional_migration_pressure` | K0 | **"People driven from their homes elsewhere have started arriving here."** | — | recentChanges.js:161 | **CONFIRMED** |
| `condition.regional_migration_pressure` | K1 | **"A trouble nearby is sending people this way."** | — | recentChanges.js:162 | **CONFIRMED** |
| `condition.regional_migration_pressure` | K2 | **"Newcomers fleeing trouble elsewhere have begun to arrive."** | — | recentChanges.js:163 | **CONFIRMED** |
| `condition.regional_information_shock` | K0 | **"News and rumour from a neighbouring place have stirred up local politics."** | — | recentChanges.js:166 | **CONFIRMED** |
| `condition.regional_information_shock` | K1 | **"Word from a neighbouring place has unsettled opinion here."** | — | recentChanges.js:167 | **CONFIRMED** |
| `condition.regional_religious_pressure` | K0 | **"Religious trouble elsewhere is being felt in the place's own faith."** | — | recentChanges.js:170 | **CONFIRMED** |
| `condition.regional_religious_pressure` | K1 | **"Disputes of faith from elsewhere have reached here."** | — | recentChanges.js:171 | **CONFIRMED** |
| `condition.regional_religious_pressure` | K2 | **"What is happening in the faith elsewhere is being argued over here too."** | — | recentChanges.js:172 | **CONFIRMED** |
| `condition.food_anchor_lost` | K0 | **"A house the place depended on for food is gone."** | — | recentChanges.js:175 | **CONFIRMED** |
| `condition.food_anchor_lost` | K1 | **"The place has lost one of the houses that fed it."** | — | recentChanges.js:176 | **CONFIRMED** |
| `condition.dominant_npc_removed` | K0 | **"A leading figure is gone, and who takes their place is not settled."** | — | recentChanges.js:179 | **CONFIRMED** |
| `condition.dominant_npc_removed` | K1 | **"The place has lost a leading figure, and nobody has yet filled the gap."** | — | recentChanges.js:180 | **CONFIRMED** |
| `condition.dominant_npc_removed` | K2 | **"With a leading figure gone, the question of who comes next is open."** | — | recentChanges.js:181 | **CONFIRMED** |
| `condition.war_exhaustion` | K0 | **"A long war has left the place tired of fighting and short of means."** | — | recentChanges.js:184 | **CONFIRMED** |
| `condition.war_exhaustion` | K1 | **"The long war has worn the place down, and the will to fight is low."** | — | recentChanges.js:185 | **CONFIRMED** |
| `condition.war_mobilization` | K0 | **"The place has begun to put itself on a war footing."** | — | recentChanges.js:188 | **CONFIRMED** |
| `condition.war_mobilization` | K1 | **"Work and money are being turned toward the coming campaign."** | — | recentChanges.js:189 | **CONFIRMED** |
| `condition.reinforcement_cost` | K0 | **"More men, coin and supplies are being sent to keep the army in the field."** | — | recentChanges.js:192 | **CONFIRMED** |
| `condition.reinforcement_cost` | K1 | **"Keeping the army supplied at the front is draining the place."** | — | recentChanges.js:193 | **CONFIRMED** |
| `condition.trade_realignment` | K0 | **"A new main supplier is changing how goods come into the place."** | — | recentChanges.js:196 | **CONFIRMED** |
| `condition.trade_realignment` | K1 | **"Trade has begun to shift toward a new supplier."** | — | recentChanges.js:197 | **CONFIRMED** |
| `condition.vassal_trade_coercion` | K0 | **"The overlord now dictates what the place may trade, and the local economy feels it."** | sovereign | recentChanges.js:200 | **CONFIRMED** |
| `condition.vassal_trade_coercion` | K1 | **"Trade here is now set by the overlord's orders, not by the place itself."** | sovereign | recentChanges.js:201 | **CONFIRMED** |
| `condition.trade_embargo` | K0 | **"A key supplier has stopped trading with the place, and the loss is felt everywhere."** | — | recentChanges.js:204 | **CONFIRMED** |
| `condition.trade_embargo` | K1 | **"An embargo has cut off goods the place depends on."** | — | recentChanges.js:205 | **CONFIRMED** |
| `condition.occupation_burden` | K0 | **"Holding on to conquered places is tying down the strength of this one."** | — | recentChanges.js:208 | **CONFIRMED** |
| `condition.occupation_burden` | K1 | **"Keeping hold of conquered places is beginning to tell on the place."** | — | recentChanges.js:209 | **CONFIRMED** |
| `condition.war_spoils` | K0 | **"Tribute and spoils from conquered places have started coming in."** | — | recentChanges.js:212 | **CONFIRMED** |
| `condition.reconstruction` | K0 | **"Rebuilding has begun after the calamity, and the work is going on everywhere."** | — | recentChanges.js:215 | **CONFIRMED** |
| `condition.reconstruction` | K1 | **"The work of rebuilding is under way, and everyone has a hand in it."** | — | recentChanges.js:216 | **CONFIRMED** |
| `condition.boom` | K1 | **"Business is booming, and the place is busier than it has been."** | — | recentChanges.js:219 | **CONFIRMED** |
| `condition.flourishing` | K0 | **"A long peace has let the place settle into a quiet golden age."** | — | recentChanges.js:222 | **CONFIRMED** |
| `condition.flourishing` | K1 | **"Times are good, and people have the leisure to make and enjoy fine things."** | — | recentChanges.js:223 | **CONFIRMED** |
| `threat.unrest.void.imminent` | T0 | **"With a leading figure gone, order is under strain."** | — | recentChanges.js:226 | **CONFIRMED** |
| `threat.unrest.void.imminent` | T1 | **"The loss of a leading figure has left a gap nobody has filled, and it shows."** | — | recentChanges.js:227 | **CONFIRMED** |
| `threat.unrest.void.realized` | T0 | **"With a leading figure gone, nobody is quite in control of things."** | — | recentChanges.js:230 | **CONFIRMED** |
| `threat.unrest.void.realized` | T1 | **"The gap left by a leading figure has thrown the place into confusion."** | — | recentChanges.js:231 | **CONFIRMED** |
| `threat.unrest.stressor.imminent` | T0 | **"The place is unsettled, and tempers are short."** | — | recentChanges.js:234 | **CONFIRMED** |
| `threat.unrest.stressor.imminent` | T1 | **"Unrest is stirring, and people expect trouble before long."** | — | recentChanges.js:235 | **CONFIRMED** |
| `threat.unrest.stressor.realized` | T0 | **"Unrest has broken out, and it has not yet died down."** | — | recentChanges.js:238 | **CONFIRMED** |
| `threat.unrest.stressor.realized` | T1 | **"The place is in uproar, and those in charge are struggling to calm it."** | — | recentChanges.js:239 | **CONFIRMED** |
| `threat.economic_collapse.route.imminent` | T0 | **"Trade is close to breaking down, and money is getting scarce."** | — | recentChanges.js:242 | **CONFIRMED** |
| `threat.economic_collapse.route.imminent` | T1 | **"The trade the place relies on is faltering badly."** | — | recentChanges.js:243 | **CONFIRMED** |
| `threat.economic_collapse.route.realized` | T0 | **"Trade has all but stopped, and money is short everywhere."** | — | recentChanges.js:246 | **CONFIRMED** |
| `threat.economic_collapse.route.realized` | T1 | **"The trade the place relied on has broken down."** | — | recentChanges.js:247 | **CONFIRMED** |
| `threat.economic_collapse.stressor.imminent` | T0 | **"Trade is close to breaking down, and money is getting scarce."** | — | recentChanges.js:242 | **CONFIRMED** |
| `threat.economic_collapse.stressor.imminent` | T1 | **"Business is failing, and people fear for their livelihoods."** | — | recentChanges.js:251 | **CONFIRMED** |
| `threat.economic_collapse.stressor.realized` | T0 | **"Trade has all but stopped, and money is short everywhere."** | — | recentChanges.js:246 | **CONFIRMED** |
| `threat.economic_collapse.stressor.realized` | T1 | **"The trade the place lives by has collapsed."** | — | recentChanges.js:255 | **CONFIRMED** |
| `threat.monster_pressure.overrun.imminent` | T0 | **"Beasts are pressing close to the place, and people are uneasy."** | — | recentChanges.js:258 | **CONFIRMED** |
| `threat.monster_pressure.overrun.imminent` | T1 | **"More beasts are being seen near the place than anyone likes."** | — | recentChanges.js:259 | **CONFIRMED** |
| `threat.monster_pressure.overrun.realized` | T0 | **"Beasts have overrun the country around, and nobody travels alone any more."** | — | recentChanges.js:262 | **CONFIRMED** |
| `threat.monster_pressure.overrun.realized` | T1 | **"The country around is overrun with beasts, and the roads are dangerous."** | — | recentChanges.js:263 | **CONFIRMED** |
| `threat.monster_pressure.overrun.realized` | T2 | **"Beasts now roam the country around, and people keep close to home."** | — | recentChanges.js:264 | **CONFIRMED** |
| `threat.monster_pressure.overrun.realized` | T3 | **"Travel has become dangerous: the land around is thick with beasts."** | — | recentChanges.js:265 | **CONFIRMED** |
| `threat.monster_pressure.overrun.realized` | T4 | **"People go out only in company now, for the beasts are everywhere."** | — | recentChanges.js:266 | **CONFIRMED** |
| `threat.monster_pressure.frontier.imminent` | T0 | **"Beasts from the wild are coming closer, and people are uneasy."** | — | recentChanges.js:269 | **CONFIRMED** |
| `threat.monster_pressure.frontier.imminent` | T1 | **"More beasts are being seen at the edge of the settled land than anyone likes."** | — | recentChanges.js:270 | **CONFIRMED** |
| `threat.monster_pressure.frontier.realized` | T0 | **"Beasts from the wild have come right up to the place."** | — | recentChanges.js:273 | **CONFIRMED** |
| `threat.monster_pressure.frontier.realized` | T1 | **"The wild has pressed in, and beasts are seen close by."** | — | recentChanges.js:274 | **CONFIRMED** |
| `threat.monster_pressure.stressor.imminent` | T0 | **"Beasts and raiders are pressing close, and people are uneasy."** | — | recentChanges.js:277 | **CONFIRMED** |
| `threat.monster_pressure.stressor.imminent` | T1 | **"More beasts and raiders are about than anyone likes."** | — | recentChanges.js:278 | **CONFIRMED** |
| `threat.monster_pressure.stressor.realized` | T0 | **"Beasts and raiders have struck, and the roads are no longer safe."** | — | recentChanges.js:281 | **CONFIRMED** |
| `threat.monster_pressure.stressor.realized` | T1 | **"The country around is in the hands of beasts and raiders."** | — | recentChanges.js:282 | **CONFIRMED** |
| `threat.plague.any.imminent` | T0 | **"A sickness is close to taking hold, and people are wary of every fever."** | — | recentChanges.js:285 | **CONFIRMED** |
| `threat.plague.any.imminent` | T1 | **"There is sickness about, and it is getting close to a real outbreak."** | — | recentChanges.js:286 | **CONFIRMED** |
| `threat.plague.any.imminent` | T2 | **"Sickness is spreading, and the healers fear it will get worse."** | sick house | recentChanges.js:287 | **CONFIRMED** |
| `threat.plague.any.realized` | T0 | **"Sickness has broken out in earnest, and few households are untouched."** | — | recentChanges.js:290 | **CONFIRMED** |
| `threat.plague.any.realized` | T1 | **"The sickness is everywhere now, and the sick are many."** | — | recentChanges.js:291 | **CONFIRMED** |
| `threat.famine.any.imminent` | T0 | **"Food is close to running out, and every household is counting what it has."** | — | recentChanges.js:294 | **CONFIRMED** |
| `threat.famine.any.imminent` | T1 | **"Hunger is close, and people are eating as little as they can."** | — | recentChanges.js:295 | **CONFIRMED** |
| `threat.famine.any.realized` | T0 | **"Hunger has arrived, and many households now go without."** | — | recentChanges.js:298 | **CONFIRMED** |
| `threat.famine.any.realized` | T1 | **"There is no longer enough food, and people are going hungry."** | — | recentChanges.js:299 | **CONFIRMED** |
| `threat.siege.any.imminent` | T0 | **"An enemy is close, and the place is preparing for a siege."** | — | recentChanges.js:302 | **CONFIRMED** |
| `threat.siege.any.imminent` | T1 | **"A siege is expected, and people are getting ready for it."** | — | recentChanges.js:303 | **CONFIRMED** |
| `threat.siege.any.realized` | T0 | **"The place is under siege, and nothing comes in or goes out freely."** | crisis: under_siege | recentChanges.js:306 | **CONFIRMED** |
| `threat.siege.any.realized` | T1 | **"The enemy is at hand, and the place is shut in."** | — | recentChanges.js:307 | **CONFIRMED** |
| `threat.bandit_raids.any.imminent` | T0 | **"Raiders have been seen nearby, and people are wary."** | — | recentChanges.js:310 | **CONFIRMED** |
| `threat.bandit_raids.any.imminent` | T1 | **"Raiders are close, and the roads are being watched."** | — | recentChanges.js:311 | **CONFIRMED** |
| `threat.bandit_raids.any.realized` | T0 | **"Raiders have struck the place, and people are counting the cost."** | — | recentChanges.js:314 | **CONFIRMED** |
| `threat.bandit_raids.any.realized` | T1 | **"The raiders have come, and the roads are no longer safe."** | — | recentChanges.js:315 | **CONFIRMED** |
| `threat.rival_neighbor.any.imminent` | T0 | **"Relations with a neighbouring place have soured to the edge of open conflict."** | — | recentChanges.js:318 | **CONFIRMED** |
| `threat.rival_neighbor.any.imminent` | T1 | **"The quarrel with a neighbour is close to breaking into the open."** | — | recentChanges.js:319 | **CONFIRMED** |
| `threat.rival_neighbor.any.realized` | T0 | **"The quarrel with a neighbouring place has broken into the open."** | — | recentChanges.js:322 | **CONFIRMED** |
| `threat.rival_neighbor.any.realized` | T1 | **"Hostility with a neighbour is now open and acknowledged."** | — | recentChanges.js:323 | **CONFIRMED** |
| `threat.arcane_instability.any.imminent` | T0 | **"Magic in the place is close to going badly wrong."** | magic | recentChanges.js:326 | **CONFIRMED** |
| `threat.arcane_instability.any.imminent` | T1 | **"The magic here has grown unsteady, and people are wary of it."** | magic | recentChanges.js:327 | **CONFIRMED** |
| `threat.arcane_instability.any.realized` | T0 | **"Magic in the place has gone badly wrong."** | magic | recentChanges.js:330 | **CONFIRMED** |
| `threat.arcane_instability.any.realized` | T1 | **"The magic here has broken loose, and nobody knows how to settle it."** | magic | recentChanges.js:331 | **CONFIRMED** |
| `beat` | B0 | **"The place still lives with what {event} left behind."** | — | recentChanges.js:334 | **CONFIRMED** |
| `beat` | B1 | **"People here still talk of {event}, and of what it changed."** | — | recentChanges.js:335 | **CONFIRMED** |
| `beat` | B2 | **"What {event} left behind is still part of daily life here."** | — | recentChanges.js:336 | **CONFIRMED** |
| `beat` | B3 | **"{Event} still shapes how people here go about things."** | — | recentChanges.js:337 | **CONFIRMED** |
| `beat` | B4 | **"Talk here still comes back, sooner or later, to {event}."** | — | recentChanges.js:338 | **CONFIRMED** |
| `beat` | B5 | **"Much of how the place works now goes back to {event}."** | — | recentChanges.js:339 | **CONFIRMED** |
| `beat` | B6 | **"The mark {event} left on the place has not faded."** | — | recentChanges.js:340 | **CONFIRMED** |
| `beat` | B7 | **"Ask how things came to be as they are here, and {event} soon comes up."** | — | recentChanges.js:341 | **CONFIRMED** |
| `calm` | C1 | **"Nothing much has changed here lately; the days go on as they always have."** | — | recentChanges.js:345 | **CONFIRMED** |
| `calm` | C2 | **"Life goes on as usual, and nobody can point to anything new."** | crisis: calm | recentChanges.js:346 | **CONFIRMED** |
| `calm` | C3 | **"It has been a quiet stretch, with nothing out of the ordinary to report."** | — | recentChanges.js:347 | **CONFIRMED** |
| `calm` | C4 | **"Little has changed of late, and nobody is asking for it to."** | — | recentChanges.js:348 | **CONFIRMED** |
| `calm` | C5 | **"The place has gone about its business without upset for some while now."** | — | recentChanges.js:349 | **CONFIRMED** |
| `calm` | C6 | **"There is no news to speak of; things go on much as before."** | — | recentChanges.js:350 | **CONFIRMED** |
| `calm` | C7 | **"Nothing new has disturbed the ordinary run of things."** | — | recentChanges.js:351 | **CONFIRMED** |


### Point 107 · VACANT: WHERE A SEAT STANDS EMPTY, ITS HOLDER'S LINES SAY SO (lit only)
Records: LANDINGS:80; HANDOFF N5, N25, N34 (the merge 0fbb255f6); CLOSE-4 section (1); FLIP-LIST-VACANT; briefs/VACANT.md section 4 (a) ("the chair's wordings VERBATIM").

The fault it cures (VACANT brief section 1): the page said "No one holds the seat at {place}." (`src/domain/display/governanceAccount.js:358`), while the power that had held the seat still read as sitting in it.

- Where: the Power tab, on the card of the power that held the seat, and on the relation row between the governing office and that power.
- These lines print only when the seat law is switched on (lit). Dark: nothing moves (900 of 900 places equal).
- Lit: 9 of 900 places move (1 in 100): thorp 1, town 3, city 2, metropolis 3. All nine are under the trouble "succession void". In all nine the holder's card line changes; in six the relation row changes too (FLIP-LIST-VACANT).
- Kind: TWIN, each the empty-seat twin of the held-seat pool named.

| # | New words | Twin of (the held-seat pool) | Source (`src/data/seatHolderLines.js`) | Status |
|---|---|---|---|---|
| 1 | **"The {form} is the office here, and the seat {holder} held in it stands empty."** | the relation lines, e.g. "The {form} is the office here, and {holder} {holder\|holds\|hold} it." (:49) | `relationVacant` :67 | **CONFIRMED** |
| 2 | **"{holder} sat in the {form} until its seat fell empty."** | the same relation pool (six lines, :48-55) | `relationVacant` :68 | **CONFIRMED** |
| 3 | **"The {form's} seat was filled by {holder}, and no one fills it now."** | "The {form's} seats are filled by {holder}." | `relationVacant` :69 | **CONFIRMED** |
| 4 | **"They held the {form's} seat, and it stands empty now."** | the standing lines, e.g. "They hold the {form's} seat, and answer for what it does." | `standingVacant` :72 | **CONFIRMED** |
| 5 | **"They sat in the {form} until its seat fell empty."** | "They sit in the {form} themselves, and its rulings are their own." | `standingVacant` :73 | **CONFIRMED** |
| 6 | **"The {form} was theirs, and no one sits in its seat today."** | the same standing pool (five lines) | `standingVacant` :74 | **CONFIRMED** |

- The line that follows on a trade-licensed pair, "They came to it by trade, and the money that runs this place passes through their hands.", is unchanged and still follows the relation line, vacant or not (VACANT brief section 4 (a)).
- RULE (no new words):
  - Where the seat stands empty, the draw takes the twin pool through the same key (`src/generators/factionDynamics.js :: VACANT_TWIN`, :528).
  - The place's final record keeps one holder line on one row (`src/generators/power/factionStanding.js`).
  - A check now flags either pool printing on the wrong kind of seat (`src/domain/coherence/seatHolderFindings.js`).

### Point 108 · DAILY-C: THE DAILY LIFE PAGE'S THREE CURES (the owner's "Fix all:" of 2026-11-22)
Records: LANDINGS:81; HANDOFF N40, N41 (the merge e85971dcc); DAILY-5 sections 0.3 and 1; DAILY-C; DAILY-4 section 0.4. The chair read "THE 34 LINES AND P0" in the pools' diff and "TAKEN AS BUILT" (N40).

1. **"Outsiders notice the mark of {power} on every door that matters."**
   - Old: "Outsiders notice {power's} mark is on every door that matters." It was filled, for example, as "the Headman's Authority's mark …" (OWNER-FILE "What the chair saw" item 2).
   - Where: the Daily Life tab and the PDF chapter, in the newcomer's line, where one power clearly leads.
   - Kind: CHANGED LINE (the chair's E133 (3): no "'s" on a power's name).
   - Source: `src/data/dailyLife/outsiderImpressions.js :: OUTSIDER_IMPRESSIONS.power` P0 (:66).
   - Status: **CONFIRMED**.
   - The record's count (DAILY-C): over 900 places the page holds 0 possessives on a power's name (99 before) and 0 double possessives (4 before).
2. **34 new pool lines** (the tables below). They were drafted for the sameness bar, and the chair took them as drafted except one: F9 became "Short rations are the talk of every household, and patience is wearing thin." (DAILY-4 section 0.1; DAILY-5 section 1).
   - Old: new.
   - Kind: NEW LINE.
3. **RULE (no new words): no fact said twice on a page.**
   - Where another line on the page already says the same thing (beasts in the country, short food, an open threat, a weak watch), the newcomer's line drops that part and takes its next one. Its owner's example (DAILY-C): the city's "The country around is overrun with beasts" no longer sits above "Beasts now roam the country around".
   - The record's counts (DAILY-4 section 0.4): the pair of the newcomer's line and recent changes on a threat stood on 163 of 900 pages; the pair with what people eat, on short food, on 95.
   - Source: `src/domain/dailyLife.js` (each pool's `*_DOES` declaration, e.g. `src/data/dailyLife/outsiderImpressions.js :: OUTSIDER_IMPRESSIONS_DOES`).
4. **RULE: the sameness bar.** No sentence prints in more than 14 of a size's 150 places; no line family in more than 22.
   - The record's counts (DAILY-C): sentences seen in 15 or more places of one size, 34 before and 0 after; families seen in 23 or more, 5 before and 0 after.
   - The largest share of one sentence was 16, 17, 18, 15, 18, 21 of 150 (thorp to metropolis) before, and 14, 13, 14, 14, 14, 14 after.
   - Two places of one size now share 0.299 identical Daily Life sentences on average (0.363 before).
   - 35 families stand between 15 and 22 of 150; they are listed in DAILY-C and not cured.
5. **RULE: two gathering lines, P16 and P20, need the place's dwellings** (the chair's ruling (b); HANDOFF N27). The words are unchanged, and on the 900 every place holds dwellings (DAILY-5 section 0.3).

**THE 34 NEW POOL LINES OF POINT 108 (34 lines; P0's change is row 1 above)**

**Point 108 pool · What a newcomer notices (the first line) · 9 lines**
- The record's counts (DAILY-C, families 15 to 22 of 150): power P13 16 (thorp), 16 (town).
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Each line is one part of the newcomer's line, which says up to three parts, each its own sentence: the leading power (`power` when one power clearly leads, `power.level` when none does), the most severe open threat a visitor can see (`threat.*`), and one strained service or an ordinary note (`services.*`, `ordinary`). A hidden or rumoured threat, and a veiled power, are never said (the file's header).
- Source: `src/data/dailyLife/outsiderImpressions.js :: OUTSIDER_IMPRESSIONS`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `power` | P12 | **"A visitor who wants anything settled here is told to speak to {power} first."** | — | outsiderImpressions.js:73 | **CONFIRMED** |
| `power` | P13 | **"Nothing of weight is agreed here without the leave of {power}."** | — | outsiderImpressions.js:74 | **CONFIRMED** |
| `power` | P14 | **"Newcomers soon notice how often talk here comes round to {power}."** | — | outsiderImpressions.js:75 | **CONFIRMED** |
| `power.level` | V4 | **"Power here does not sit in one pair of hands, and a visitor learns to ask around."** | — | outsiderImpressions.js:83 | **CONFIRMED** |
| `power.level` | V5 | **"There is no single master here, and getting anything done means winning over more than one side."** | — | outsiderImpressions.js:84 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF7 | **"People here are used to living close to the wild, and they tell a visitor where not to go."** | — | outsiderImpressions.js:124 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF8 | **"Living this near the wild has made people watchful, and a visitor notices it."** | — | outsiderImpressions.js:125 | **CONFIRMED** |
| `threat.monster_pressure.frontier` | MF9 | **"People here know the wild country well, and they warn a visitor not to go far into it."** | — | outsiderImpressions.js:126 | **CONFIRMED** |
| `services.defense` | D15 | **"There is not much here to stop trouble once it starts, and people know it."** | — | outsiderImpressions.js:206 | **CONFIRMED** |

**Point 108 pool · How the day starts (the second line) · 2 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Pool already on the page before point 106; new lines only.
- Source: `src/data/dailyLife/dawnWork.js :: DAWN_WORK`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `defence` | W15 | **"Before the day's work begins, someone looks out over the country around to see that nothing is stirring."** | — | dawnWork.js:86 | **CONFIRMED** |
| `default` | B27 | **"Carts are already coming in at the gates as it grows light, bringing the day's goods."** | gate; excludes crisis: under_siege | dawnWork.js:142 | **CONFIRMED** |

**Point 108 pool · Where people gather (the fourth line) · 11 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Pool already on the page before point 106; new lines only. The branch `named` is taken where the place has a house of worship, a market or an inn a line may name; `plain` where it has none.
- Source: `src/data/dailyLife/gatheringPlaces.js :: (the named list GATHERING_NAMED / the plain list GATHERING_PLAIN)`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `GATHERING_NAMED` | N29 | **"People pass the time of day by {sacred}, and the talk there is of the work and of one another."** | sacredHouse | gatheringPlaces.js:66 | **CONFIRMED** |
| `GATHERING_NAMED` | N30 | **"News goes round by {sacred} and from door to door, and little stays private for long."** | sacredHouse, institution: dwellings | gatheringPlaces.js:67 | **CONFIRMED** |
| `GATHERING_NAMED` | N31 | **"People meet out on the common by day, and at one another's doors of an evening."** | institution: commonGrazing, institution: dwellings | gatheringPlaces.js:68 | **CONFIRMED** |
| `GATHERING_NAMED` | N32 | **"Where the water is drawn and out on the common, people stop to talk as they pass."** | institution: waterSource, institution: commonGrazing | gatheringPlaces.js:69 | **CONFIRMED** |
| `GATHERING_NAMED` | N33 | **"Most of the news is passed on in the fields and where the water is drawn."** | institution: farmland, institution: waterSource, tier: ≤ village | gatheringPlaces.js:70 | **CONFIRMED** |
| `GATHERING_NAMED` | N34 | **"People talk at one another's doors and where the water is drawn, and little news is missed."** | institution: dwellings, institution: waterSource | gatheringPlaces.js:71 | **CONFIRMED** |
| `GATHERING_PLAIN` | P16 | **"People talk wherever the day's work brings them together, and the news goes round with them."** | institution: dwellings | gatheringPlaces.js:91 | **CONFIRMED** |
| `GATHERING_PLAIN` | P17 | **"News is passed from door to door here, and most of it is known by nightfall."** | institution: dwellings | gatheringPlaces.js:92 | **CONFIRMED** |
| `GATHERING_PLAIN` | P18 | **"People meet in the fields and on the paths between the houses, and talk as they go."** | institution: farmland, institution: dwellings, tier: ≤ village | gatheringPlaces.js:93 | **CONFIRMED** |
| `GATHERING_PLAIN` | P19 | **"Most news here is passed on at the doorstep, a few words at a time."** | institution: dwellings | gatheringPlaces.js:94 | **CONFIRMED** |
| `GATHERING_PLAIN` | P20 | **"Most of the talk here goes on out of doors, wherever people are at work."** | institution: dwellings | gatheringPlaces.js:95 | **CONFIRMED** |

**Point 108 pool · What children are warned about (the fifth line) · 4 lines**
- Old: new. Kind: NEW LINE (fragment). Where: the Daily Life tab, and the PDF chapter 15. Pool already on the page before point 106; new lines only. These are FRAGMENTS: the page's existing frame joins two of them into "Children are warned about …, and about …" (e.g. the record's "Children are warned about wandering beyond the last streets after dark, and about taking sides in arguments that are not theirs.").
- Source: `src/data/dailyLife/childWarnings.js :: CHILD_WARNINGS`, by branch and id; Tip line = the line at 691ea8fdf4.
- The record's counts (DAILY-C, families 15 to 22 of 150): monster_pressure P10 16 (thorp).

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `monster_pressure` | P10 | **"slipping out of doors once it is dark"** | — | childWarnings.js:73 | **CONFIRMED** |
| `monster_pressure` | P11 | **"answering any call that comes out of the dark"** | — | childWarnings.js:74 | **CONFIRMED** |
| `monster_pressure` | P12 | **"staying out once the evening comes on"** | — | childWarnings.js:75 | **CONFIRMED** |
| `monster_pressure` | P13 | **"leaving a door unbarred at night"** | — | childWarnings.js:76 | **CONFIRMED** |

**Point 108 pool · What ordinary people resent (the sixth line) · 7 lines**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. One sentence for each grievance the place holds, in this order: `legitimacy` (the government's standing strained or worse), `food` (the food band strained or worse), `uprising` (a live uprising). A place with none of the three prints no line.
- Source: `src/data/dailyLife/commonerResentments.js :: COMMONER_RESENTMENTS`, by branch and id; Tip line = the line at 691ea8fdf4.

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `legitimacy` | L14 | **"There is little trust here that {gov} will do right by ordinary people."** | government named | commonerResentments.js:71 | **CONFIRMED** |
| `legitimacy` | L15 | **"People put up with {gov}, but they expect little of {gov\|it\|them}."** | government named | commonerResentments.js:72 | **CONFIRMED** |
| `food` | F9 | **"Short rations are the talk of every household, and patience is wearing thin."** | — | commonerResentments.js:85 | **CONFIRMED** |
| `food` | F10 | **"There is grumbling in every kitchen about how little there is to put on the table."** | — | commonerResentments.js:86 | **CONFIRMED** |
| `food` | F11 | **"People complain that a day's work does not buy a day's food."** | market | commonerResentments.js:87 | **CONFIRMED** |
| `food` | F12 | **"Going short at table is the complaint heard most often here."** | — | commonerResentments.js:88 | **CONFIRMED** |
| `food` | F13 | **"Many households are eating less than they would like, and they say so."** | — | commonerResentments.js:89 | **CONFIRMED** |

**Point 108 pool · What has changed lately (the eighth line) · 1 line**
- Old: new. Kind: NEW LINE. Where: the Daily Life tab, and the PDF chapter 15. Up to three parts, each its own sentence: the recent event by its name (`beat`), a condition new this turn (`condition.*`), an acute open threat (`threat.*`); `calm` only where the place holds none of the three.
- Source: `src/data/dailyLife/recentChanges.js :: RECENT_CHANGES`, by branch and id; Tip line = the line at 691ea8fdf4.
- The record's counts (DAILY-C, families 15 to 22 of 150): beat B8 15 (town).

| Branch | Id | Words | Needs | Tip line | Status |
|---|---|---|---|---|---|
| `beat` | B8 | **"{Event} is still remembered here, and not lightly."** | — | recentChanges.js:342 | **CONFIRMED** |


### Point 109 · PRONOUN: A LATER MENTION'S PRONOUN TAKES ITS CASE FROM THE WORD AFTER IT
Records: LANDINGS:82; HANDOFF N26, N28, N42 (the merge 4fa51f422); CLOSE-4 section (2). No new words. "WHAT MOVES, WORDS ONLY" (N42).

1. **RULE: the pronoun's case is taken from the word after it.**
   - Old: "a candidate her distrusts". New: "a candidate she distrusts" (LANDINGS:82).
   - The template is "… has asked {name} to back a candidate {name} distrusts. Refusing would cost the alliance its majority." (`src/data/npcData.js:2279`; `{name}` is a code slot), so a later mention prints as a pronoun.
   - Where: in the people's tie lines. CLOSE-4 (2) names the fields: a tie's tension and description, the prominent tie, and the pressure sentence. Which tab prints each was not checked: PLAUSIBLE as to the page.
   - Counts (N42; CLOSE-4 (2)): 390 of 900 places change (city 138, metropolis 147, town 69, village 26, hamlet 10, thorp 0); 919 strings differ only by a pronoun's case.
   - Kind: RULE (no new words).
   - Source: `src/data/people/personMention.js :: SUBJECT_FOLLOWERS` (:62), `OBJECT_FOLLOWERS` (:66), `FOLLOWER_BY_BEFORE` (:79).
   - Status: **CONFIRMED** (the template and the word tables grepped).
2. **RULE: no pronoun just before a "they"-form that binds the same person.** That mention takes the next form the code has: the person's role, else surname, else given name, else full name.
   - The chair's ruling (A), N28: "an introduction the reeve would rather keep to themselves".
   - The two tails are "would rather keep to themselves" and "cannot finish theirs" (`src/data/people/personMention.js :: NO_PRONOUN_TAILS`, :89).
   - The second is still in use at the tip: "… cannot finish what they have started without {name}'s help, and {name} cannot finish theirs without {name}'s." (`src/data/npcData.js:2201`).
   - The first no longer occurs at the tip (see NOT FOUND).
   - Counts: 188 strings take the role in place of a pronoun (900 places); in the golden reference, 238 of 525 rows move, 136 of them by this rule (216 strings).
   - Kind: RULE.
   - Status: **CONFIRMED** for the tail table and the "theirs" template; the "themselves" example is in NOT FOUND.

### Point 110 · PROSE-D: THE STATE SENTENCES THAT DISAGREED NOW AGREE (the owner's "Can you fix these:" of 2026-11-22)
Records: LANDINGS:83; HANDOFF N16, N43, N56 (the merge ab6e2f53f), N57; DISAGREE (all of it).

- Where: the Defense tab, "Threat assessment (the five readiness rows)" (the desk DS-DEF-2, its title at `src/data/dossierStateProse/defense.generated.js:622`).
- The six F lines are in the cell "CHAIN: food trades failing" (:1977). They print where the food trades fail but the tables are full ("food" secure or better), and never under a siege.
- The two re-worded lines are in the cell "Economic Survival: WEAK" (:1715).

Six new lines: each one says both truths, failing food trades and a full table. FOOD on the 900 places: 68 pages disagreed before, and 0 after (N56).

| # | New words | Needs (besides no siege) | Prints in (DISAGREE (b), of 150 a size: village, town, city, metropolis) | Source line | Status |
|---|---|---|---|---|---|
| F1 | **"{settlement} eats well enough today, but its food trades are failing, and less is being put by than it would need if it were cut off."** | stores under 12 | 1, 2, 6, 0 | :2060 (vid 7) | **CONFIRMED** |
| F2 | **"There is food enough on the tables at {settlement}, though its food trades are failing and its stores are thinner for it."** | stores under 12 | 2, 1, 2, 0 | :2073 (vid 8) | **CONFIRMED** |
| F3 | **"{settlement}'s tables are full for now, but its food trades are failing, and what they fail to put by would be missed only if it were cut off."** | stores under 12 | 0, 3, 2, 0 | :2086 (vid 9) | **CONFIRMED** |
| F4 | **"The tables at {settlement} are full, but the trades that put food by against hard times are failing."** | none more | 0, 3, 2, 20 (13.3%) | :2098 (vid 10) | **CONFIRMED** |
| F5 | **"{settlement} eats well and has stores laid by, though the trades that should go on putting food by are failing."** | stores 12 or more | 0, 0, 0, 14 | :2111 (vid 11) | **CONFIRMED** |
| F6 | **"There is enough on the tables at {settlement} and stores laid by besides, but its food trades are failing."** | stores 12 or more | 0, 0, 0, 10 | :2124 (vid 12) | **CONFIRMED** |

- Kind: NEW LINE (a line beside the old ones in the same cell; the chair worded F6, N16). No line is over 15% of a size (DISAGREE (b)).

Two lines re-worded in place (rows of `WORD_CORRECTIONS`, `scripts/generate-dossier-state-prose.mjs:594`; the chair's rulings of 03:45 and 03:55, N43). Over 900 places, WAGES pages that said both the money claim and "pays wages" went from 2 to 0 (DISAGREE (b)).

7. **"{settlement} has nothing laid by to pay for a long defence, and whoever is called to make one knows it."**
   - Old: "{settlement} is always short of money for its defence: no money is laid by to pay for a long one, and whoever is called to make one knows it."
   - Why (N43): beside "pays wages for its defense" a reader took "always short of money" as the opposite claim.
   - Example place: dz-town-2.
   - Kind: REWORDED.
   - Source: `src/data/dossierStateProse/defense.generated.js:1722`.
   - Status: **CONFIRMED** (and the old words are absent from `src`).
8. **"The people who would have to hold {settlement} through a long defence know there is nothing laid by to pay them for it."**
   - Old: "The people who would have to hold {settlement} through something know there is no money to pay them for it."
   - Example places: dz-town-36, dz-thorp-0.
   - Kind: REWORDED.
   - Source: `:1734`.
   - Status: **CONFIRMED** (the old words are absent).
9. **RULE (no new words): the four plain "food trades failing" lines now need a table that is pressured or worse.** They are:
   - "{settlement}'s food trades are failing, so less food is being put by than should be; if the town were cut off, it would have less to fall back on than it ought." (:1985)
   - "{settlement}'s food trades are failing, though its stores would still carry it if it were cut off." (:1998)
   - "The food trades at {settlement} are struggling to keep up, and less is being put by against the town being cut off than ought to be." (:2011)
   - "{settlement}'s food trades are failing, and what they fail to put by is food the town would miss if it were cut off." (:2024)
   - Status: **CONFIRMED**.
10. **Not landed, by ruling:** the three paid-guard lines (W1' to W3') and every `force: paid` mark of N16 were withdrawn (N43; DISAGREE "eed24a1cf"). The general desk's garrisoned line was left as it was ("nothing on the GEN-17 leaf", DISAGREE).
- The record's counts: the cell holds a line on 75 of 900 places with none left empty, and WEAK on 353 with none empty. One place has an empty garrison cell: dz-city-101, an occupied city, also empty before (DISAGREE (c2); HANDOFF N24).
- A size note, which is the owner's to sign: the prose byte figures move, the defense desk RAW 299,885 to 302,541 and GZIP 39,774 to 40,039 (LANDINGS:83). This is not wording.

### Point 111 · PRONOUN-2
No wording: the pronoun code's six stop marks are held as one pattern instead of six strings. No behaviour moves: 628,200 strings were compared and 0 differ (LANDINGS:84; HANDOFF N60).

### Point 112 · PROSE-D-2
No wording: test only. Two test pins follow point 110's re-worded line and its new count of lines (LANDINGS:85; HANDOFF N62).

---

---

## Points 113 to 120 (the tenth chair)

### Point 113 · THE FLIP (the two generation laws switched on, with PROSE-E and 13G)
Record: `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md` row 113 (on the line); the PROSE-E report `docs/chair/2026-11-20/content/prose/PROSE-E-REPORT.md` (on the line); the ninth chair's N97, N118, N121 (`/home/user/chair/docs/chair/2026-11-23/ninth/CHAIR-HANDOFF-NINTH.md`). The five PROSE-E lines arrive on the line with this point (commit 678d8d255 is not an ancestor of the line before it, 9b0ffaa97). Old words below are from that commit's own diff.

1. **"There is no market at {settlement} to gather its trade in one place, so a buyer deals with each seller at their own door."**
   - Old: "Trade at {settlement} goes as far as neighbours can carry it between themselves, and there is no market to take it beyond that."
   - Where: Overview/Economics › The market and the roads (DS-GEN-13, NO-MARKET v10). The page cuts it at ", so": it prints as "There is no market at {settlement} to gather its trade in one place." on 55 pages of the 900 (PROSE-E report).
   - Kind: CHANGED LINE (re-worded in place, same variant).
   - Source: `src/data/dossierStateProse/general.generated.js:9824`. Status: **CONFIRMED**.
2. **"Offenders brought in at {settlement} are heard and held, and each case is written down, so the accused can expect a hearing, not a beating."**
   - Old: "Offenders at {settlement} are arrested, heard and held, and each case is written down, so people expect a hearing, not a beating."
   - Where: Defense › Threat assessment (DS-DEF-2, full legal chain v1), 97 pages of the 900.
   - Kind: CHANGED LINE. Source: `src/data/dossierStateProse/defense.generated.js:1361`. Status: **CONFIRMED**.
3. **"A case that reaches the court at {settlement} gets a hearing, and it is settled there rather than by the watch's temper."**
   - Old: "A thing done wrong at {settlement} goes somewhere and takes time, and the town has come to rely on that rather than on the watch's temper."
   - Where: Defense › Threat assessment (full legal chain v2), 88 pages of the 900.
   - Kind: CHANGED LINE. Source: `defense.generated.js:1375`. Status: **CONFIRMED**.
4. **"{settlement}'s food trades are working, and what they put by would give it something to fall back on if it were cut off."**
   - Old: "{settlement}'s food trades are working, and what they put by means the town would not run short at once if it were cut off."
   - Where: Defense › Threat assessment (CHAIN working v1), 56 pages of the 900.
   - Kind: CHANGED LINE. Source: `defense.generated.js:1912`. Status: **CONFIRMED**.
5. **"{settlement} cannot fund a new response to trouble, and any sustained pressure exhausts what it has almost at once."**
   - Old: "{settlement} cannot fund a response to anything. Any sustained pressure exhausts the town's capacity almost immediately and then continues."
   - Where: Defense › Threat assessment (Economic Survival: CRITICAL v1); the subject prints as the tier noun ("The village …"), 23 pages of the 900.
   - Kind: CHANGED LINE. Source: `defense.generated.js:1791`. Status: **CONFIRMED**.
6. **The home page's second paragraph: "Then advance time. In its first week Cnocby turned to the faith of Vael, its patron creed after a long contest of devotion; by week three the village had gone onto a war footing, and soon the split between the faiths ended, leaving its sectarian memory behind; then Uathach O'Neill set out to shield their people as crime took hold of its streets; and by week twelve its trade routes had broken down, its traders with little to sell. Every one of those is a record the engine wrote, and every one carries its cause."**
   - Old: "Then advance time. In Cnocby's first twelve weeks the split between the faiths ended, leaving its sectarian memory behind, and the village went onto a war footing; by week nine control of the village's water was passing to the Elder Council; then … (as now)."
   - Where: the home page (`landing.realm.body2`), every visitor. The ninth chair named it the owner's first veto point on the home page (N118).
   - Kind: CHANGED LINE.
   - Source: `src/copy/landing.js:199`. Status: **CONFIRMED**.
7. **The home page's sample town, re-emitted with the laws on** (its card and the region band under "Beside it, the region: …"; the region band is the owner's second veto point, N121):
   - Arrival line: **"Cnocby has no one thing to look at as you come in, only a great many small ones: a mended fence, a painted door, a bench beside a house."** Old: "The first person you meet on the road into Cnocby wants to know your business, and the second already knows it."
   - Shift reasons: **"Vael (major) gives the priesthood its standing. Religious Authorities carries power 24."** (Old: "… power 30."); Social trust now "adequate" to "strained", **"Criminal pressure erodes communal trust. Public legitimacy 33 colors trust."** (Old: "strained" to "critical", "Public legitimacy 14 colors trust. Criminal pressure erodes communal trust.").
   - Timeline: **"Cnocby turns to the faith of Vael"** / **"After a long contest of devotion, Vael has become the patron creed of Cnocby."** (Week 1, new); "Cnocby goes onto a war footing" moves to Week 3; "Elder Council captures an institution" / "Control of Cnocby's water sources is passing to Elder Council." is gone.
   - Region band: the row "Skáloy, a town of Korl, has broken its faith pact with Keshigordu." (Week 4) is replaced by **"Cnocby is mustering its levies and doubling its watch."** (Week 3).
   - Where: the home page, every visitor.
   - Kind: CHANGED LINES (a re-emitted sample).
   - Source: `src/components/home/landingFixture.js:79` (arrival), `:130`, `:137` (shifts), `:142-151` (timeline), `:187-189` (region band). Status: **CONFIRMED** (each grepped at the tip). Point 118 later changed this card's pressure line (see point 118, item 16).
8. **13G: where the guild has bought the seat, no power card prints a war of arrests.**
   - Taken away there: "A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken." (Military/Guard card) and "They are roughly even with the military: the {force} can arrest their people, and the guild can make every investigation costly." (Thieves' Guild card). `{force}` is a code slot.
   - Where: Power tab cards. 3 of the 900 census births with the laws off, 4 with them on, and r2r-city-5 (commit 3b5a37a23's message).
   - Kind: WORD taken away (RULE; no new sentence).
   - Source: `src/generators/power/factionStanding.js:247`, `:262 :: annotateFactionStanding`; `src/generators/factionDynamics.js:924 :: tieReadsBought`. Both sentences **CONFIRMED** in source (they still print where the seat is not bought).
9. **The two generation laws switched on** (who rules: `NEW_SETTLEMENT_SEAT_LAW_VERSION`, `SEAT_CONTEST_LIT`; fortune: `NEW_SETTLEMENT_FORTUNE_LAW_VERSION`).
   - Every new town is born under them; the sentences the two laws own (the seat holder's lines, fortune's merit sentence and the like) start to print. Their words were landed dark at earlier points and are listed with those points, not here.
   - Kind: RULE (births move).
   - Source: `src/domain/seat/seatLaw.js:78`, `src/domain/seat/seatCircumstances.js:51`, `src/domain/fortune/fortuneLaw.js:86`. Status: **CONFIRMED** (the switches); the list of law-owned sentences is **PLAUSIBLE** (named by the ninth chair, not enumerated here).

### Point 114 · THE GRANTS FIX
No wording. A security change: what the database holds for the server alone is now reachable by the server alone. The migration file is applied to no database by this landing; applying it is the owner's hand (row 114).

### Point 115 · THE TROUBLES RULE, DARK
No wording: the rule landed switched off; no birth and no page moves (row 115).

### Point 116 · THE TROUBLES RULE, LIT
1. **A town's crime wave and guild quarrel are now weighed by what the town holds** (its own crime figure; how many trade and craft powers it holds; a small place by the strength of its thieves' house).
   - No new words: which existing troubles a new town is born with changes. A town saved before carries no marker and does not move.
   - Where: every tab that names a town's troubles, for towns born from this point.
   - Kind: RULE (births move; the numbers stay drafts until the owner's tuning signature).
   - Source: `src/domain/trouble/troubleLaw.js:89 :: NEW_SETTLEMENT_TROUBLE_LAW_VERSION`, `:108 :: TROUBLE_WEIGHT_TUNING`. Status: **CONFIRMED**.

### Point 117 · THE GUARD AND THE CLOSE'S FIRST CURES
Record: row 117; rulings R24 to R24u (`/home/user/chair/docs/chair/2026-11-24/tenth/read/RULING-R24.md`); CLOSE-7's hand-back (`docs/chair/2026-11-21/eighth/close/CLOSE-7-HANDBACK.md` on `origin/lane/close-7-2026-11-24`), whose veto list for this point is "sick care, K1, K2, food production ≥ adequate, and C1's three names".

1. **New names for three governing bodies at birth: "Council of Aldermen" (a town), "Council of Syndics" (a city), "Senate" (a metropolis).**
   - Old: "Corrupt Council", "Corrupt City Council", "Shadow Senate".
   - Where: wherever the governing body's name prints. 39 of the visitor 900 (18 towns, 14 cities, 7 metropolises; R24-C1).
   - Kind: LABEL (vocabulary: each new name joins every list that reads the old one, by exact name).
   - Source: `src/generators/power/rulingStructure.js:298`; `src/data/boughtHallNames.js:33-35`.
   - Status: "Council of Syndics" and "Senate" **CONFIRMED** as birth names. "Council of Aldermen" is **NOT A BIRTH NAME AT THE TIP**: a later point (127, CULTURE-TRUE) renamed it "Council of Notables" (`src/data/governmentNameAliases.js:30`). See NOT FOUND.
2. **"The Council of Syndics is …"** (singular), and its possessive **"the Council of Syndics' right to rule"**.
   - Old: the plural "are", taken from the name's last word (R24r item 3: "The Council of Syndics are playing the outbreak down").
   - Where: sentences that name a city's governing body; 12 births of the visitor 900 (R24t).
   - Kind: RULE (grammar of a new name).
   - Source: `src/data/people/powerSentenceName.js:89-97 :: pluralPowerName`; possessive by `powerPossessive` (:135). Status: **CONFIRMED** (rule in code); the two example sentences are the record's, **PLAUSIBLE**.
3. **"Every fish that comes in is counted, and the shares are measured out house by house."** (K2)
   - Old: in place of "The catch is too small to feed everyone, and fish is shared out carefully." (C7), which stays where the catch did fail.
   - Where: Daily Life, the fare, where the page prints Famine over full fields. Prints on no page of C or V (CLOSE-7 hand-back).
   - Kind: NEW LINE (ruled by R24d; on the owner's veto list).
   - Source: `src/data/dailyLife/foodCulture.js:112`. Status: **CONFIRMED**.
4. **"Every hand that can be spared is out at first light, and what comes in is counted before it is eaten."** (K1)
   - Old: in place of "Every hand that can be spared is in the fields at first light, looking for anything left to gather." (F6).
   - Where: Daily Life, Dawn Work, the same cell. 2 pages (C dp-hamlet-117, V dp-hamlet-139).
   - Kind: NEW LINE (R24d; veto list). Source: `src/data/dailyLife/dawnWork.js:67`. Status: **CONFIRMED**.
5. **Vocabulary atom `food production: ≥ adequate`** (the place's own fields are not short), read by K1, K2, C7, F6.
   - Kind: WORD (vocabulary atom; veto list). Source: `src/domain/facts/factVocabulary.js:650`; `src/domain/facts/foodProduction.js:26`. Status: **CONFIRMED**.
6. **Vocabulary atom `sick care`** ("someone here tends the sick or the injured": a sick house, or a resident service flagged as tending the sick; 25 names on 28 catalogue rows).
   - Rule it drives: the five lines that say there is no healer ("There is no healer here, and the sick are nursed at home." and four more) no longer print where someone resident tends the sick. 13 pages of C and 26 of V before, 0 after; 18 more pages swap one true line for another (handoff T34).
   - Kind: WORD (atom) and RULE (no new words).
   - Source: `src/domain/facts/factVocabulary.js:318`; `src/domain/facts/sickCare.js:57`; `src/data/dailyLife/outsiderImpressions.js:167-174`; `tendsSick` flags in `src/data/institutionServices.js` (e.g. :104, :136). Status: **CONFIRMED**.
7. **The food lines read the band the page prints** (R24a, R24c, R24d, R24h). A line that says people go short no longer prints beside a printed "Secure"; under a printed Famine the fare is at least critical; a place the page prints as fed has no food grievance.
   - No new words. C 197 and V 168 pages before, 0 after; pages moved C 211, V 223 (R24h).
   - Where: Daily Life (the fare, Dawn Work's food branch, the visitor's food line, the grievances).
   - Kind: RULE. Source: `src/domain/dailyLife.js:250 :: fareBandOf`, `:588`. Status: **CONFIRMED**.
8. **The desert no longer holds a house that lives on fish, timber or game unless a route or a native resource gives it** (B1(i)).
   - Taken away there: Fish market 24, Sawmill (commercial) 15, Charcoal burner 12, Hunter's lodge 2 (V's base draw); 27 records of the visitor 900 move, 0 of the census (R24e).
   - Where: the houses a desert place is born with, and every tab that lists them.
   - Kind: RULE (births move). Source: `src/domain/landWithholding.js:35 :: landWithholdsHouse`; `src/data/geographyData.js:724` (the desert's `withholds`, now with "furs" from point 119). Status: **CONFIRMED**.
9. **The magic reliance names a stopped supplier with its stop**, e.g. "Reliance on magic: Relied upon · for food (magical provision) · supplied by Access to parish church · Stopped by the siege."
   - Old: the reliance was stated with no named source where its one source was stopped by a siege.
   - Where: Magic tab, Roles. Three besieged places of the census 720 (handoff T34).
   - Kind: MARK on an existing row (the stop in the house card's own words).
   - Source: `src/domain/display/dossierViewModel.js:964 :: stoppedSupplyOf`; `src/components/new/tabs/MagicTab.jsx:173-177`. Status: the form **CONFIRMED** in code; the example line is the record's (R24g), **PLAUSIBLE**.
10. **The governing-body readers read each new name as its old one** (C1B): titles, kinds and the seat's passing ("City Council Ascendant") stay as they were for the renamed bodies. No new words; a differential of 36 born places against their old-named twins differs in nothing but the possessive above (R24t).
    - Kind: RULE. Source: `src/data/boughtHallNames.js`; `src/domain/rulingPower.js`. Status: **CONFIRMED** (files at the tip).
11. **The re-derivation's guard** (a saved town is rebuilt only by the engine that bore it). No wording: the engine's version is now '0.10.0' (`src/domain/settlement.schema.js:49`). The home page's sample town moved only in that stamp.

### Point 118 · HOW A PLACE IS BORN AND HOW ITS PAGE WORDS IT
Record: row 118; rulings G1 to G59 (`/home/user/chair/docs/chair/2026-11-24/tenth/gen/RULING-G.md`); the table `gen/HAND-INS.md`; handoff T125, whose veto list for this point is: the 70 "How they deal" sentences; "Could contend"; D7's crisis sentences; the viability lines 4 and 5; the home page's town's pressure sentence. Counts are on the two 900-birth proof sets, C (census) and V (visitor).

1. **"Could contend"** (card label) and **"Could contest the seat"** (roster).
   - Old: "Contender" / "Contests the seat" (kept for a power not bound to the ruler).
   - Where: Power tab, "The Seat and Its Contenders", on a power bound to the ruler (dependent, symbiotic or subordinate). Pages changed C 502, V 452 of 900 (G20).
   - Kind: LABEL (D6, G7; veto list).
   - Source: `src/components/new/tabs/power/PowerStrata.jsx:176`, `:351`. Status: **CONFIRMED**.
2. **70 new "How they deal" sentences** (E13b, G39, G41). Each of 52 pairs (4 dispositions by 12 trait families, and each disposition's own line) now holds two lines, and 18 pairs hold three. The first line of each pair is unchanged; within a town, cards of one pair take different lines where the pool allows. All 70 are listed under "THE 70 'HOW THEY DEAL' LINES" below.
   - Where: the person's card (NPCs tab, PDF), `presentation.behaviour`. Strings moved C 812 in 333 places, V 694 in 336.
   - Kind: TWIN lines (a pool widened; veto list).
   - Source: `src/data/people/dealingLines.js:26 :: NPC_DEALING_LINES`; `src/generators/people/dealingLinesOfTown.js:26`. Status: **CONFIRMED** (70 of 70 grepped; two carry an escaped apostrophe in source).
3. **"{town} feeds itself and pays its way, and buys in some of what it cannot make for itself."** (line 4)
   - Old: first written "… and buys in what it cannot make for itself." (G40); "some of" added before landing (G53 (K)).
   - Where: Overview › Outlook, Viability (and the PDF callout), a self-sufficient place that buys nothing to eat and has something arriving.
   - Kind: NEW LINE (E13a; veto list). `{town}` is a code slot.
   - Source: `src/domain/display/dossierViewModel.js:326`. Status: **CONFIRMED**.
4. **"What {town} eats it grows, and what it spends it earns; some of what it uses is bought in."** (line 5)
   - Old: first written "… some of what it needs is bought in." (G40); "uses" by RULING-CURE-118-4 (G50).
   - Where: as item 3. Lines 4 and 5 together: 211 summaries changed by the two words (G57).
   - Kind: NEW LINE (veto list). Source: `dossierViewModel.js:327`. Status: **CONFIRMED**.
5. **The viability line is drawn among the true lines** (E13a): each state holds at least three true lines and draws among them, where the first line used to win nearly every small place.
   - No new words beyond items 3 and 4. Pages C 240, V 116 (G40).
   - Kind: RULE. Source: `dossierViewModel.js:834 :: pickAdmitted`. Status: **CONFIRMED**.
6. **"Word from the creditor has blocked the money for repairs."** and **"In public those in charge talk of prudence; in private they point to a clause in the loan."**
   - Twin of: "The creditor's agent has blocked the money for repairs." / "In public they talk of prudence; in private they point to a clause in the loan." (kept where the creditor's own power stands in the place).
   - Where: the power step's crisis sentence (Power tab, Overview), an indebted place without the creditor's power. Births moved by D7: C 25, V 17.
   - Kind: TWIN (D7, G17; veto list). Source: `src/data/powerSiblings.js:186-193 :: CRISIS_BODY_SIBLINGS`. Status: **CONFIRMED**.
7. **"The split is now open: the converts keep their own register of births, deaths and marriages."**
   - Twin of: "The split is now open: two priests, two congregations, two registers of births, deaths and marriages." (which now needs the conversion's own power and a church: G25).
   - Where: the religious-conversion crisis sentence.
   - Kind: TWIN (D7; veto list). Source: `src/data/powerSiblings.js:196-197`. Status: **CONFIRMED**.
8. **"{name} owes more than it can repay; the creditor's letters began last month, and every civic decision since has been made with one eye on what the creditor might accept as partial satisfaction."**
   - Twin of: "… the creditor's representative arrived last month, and every civic decision since has been made with one eye on what they might accept as partial satisfaction."
   - Where: the indebted pressure line. The second reader showed it cannot print as built (a refused row takes the next admitted row first: G45 (7)).
   - Kind: TWIN (D7, G18). `{name}` is a code slot. Source: `src/generators/narrativeText.js:156`. Status: **CONFIRMED** in source; prints on no page (record).
9. **Vocabulary atom `crisis body: <kind>`** (indebted, religious_conversion): the crisis's own power stands in the place.
   - Kind: WORD (atom; veto list). Source: `src/domain/facts/factVocabulary.js:384`; `src/domain/facts/crisisBody.js:40`. Status: **CONFIRMED**.
10. **"Whatever its {access} brings goes on past {settlement}, and the town stays poor."**
    - Old: "There is no market at {settlement} to hold whatever its {access} brings, and the town stays poor."
    - Where: Economics › Prosperity header (DS-ECO-1, pool C4 v6). Expected 13 pages on C (G3). From the cures it no longer prints where the page prints exports (G47 (1)).
    - Kind: CHANGED LINE (E4, G3). Source: `src/data/dossierStateProse/economy.generated.js:268`. Status: **CONFIRMED**.
11. **The reflexive takes the person's own pronoun**: "themselves" becomes "himself" or "herself" where a line binds one person of stated gender, e.g. "… an introduction {name} would rather keep to herself." ("they" keeps "themselves").
    - Where: relationship lines and card lines (tells, impressions, secrets, a goal). Places moved C 390, V 381 (E8); card strings C 1,157 in 501 places, V 1,126 in 500 (E8b).
    - Kind: CHANGED WORD (E8, E8b; G5, G20).
    - Source: `src/data/people/personMention.js:99 :: reflexiveOf`; `src/generators/narrativeText.js` (the introduction line). Status: **CONFIRMED** (the rule); the example is the source's template.
12. **The council lines are marked `ruling body`**: "Decisions at {settlement} are slow because the whole {seat} must agree, and once made they are rarely undone." and two more no longer print for a one-holder office. Where a "The shape of authority" heading was left over nothing, it no longer prints (7 pages; G19).
    - Pages C 40, V 21 (G1).
    - Kind: WORD (atom `ruling body`) and RULE. Source: `src/domain/facts/factVocabulary.js:504`; `src/data/dossierStateProse/power.generated.js:2255`, `:2269`, `:2295` (marks). Status: **CONFIRMED**.
13. **Sections of one page that disagreed, cured** (G6; no new words):
    - "People no longer trust those in charge, and some of the work that depends on that trust has stopped." prints once, on the Crisis tab, not also on Defense (pages C 291, V 285). Source: `src/data/stressTypes.js:89`. **CONFIRMED** (the sentence).
    - "no stable governing authority" is not said a third time: Defense drops it (pages C 28, V 25). Source: `src/domain/display/guardLineUnderTheLaw.js:347 :: safetyLineSaidOnce`. **CONFIRMED**. The cures then made the Defense line print alike on every page that shows it (cures (6), (6b), (6c)).
    - "Law and order" takes its next word down ("strained") where the place's own crime makes it Unsafe (pages C 25, V 13). Source: `src/domain/facts/lawBand.js:96`. **CONFIRMED**.
    - Two no-wall lines no longer print on one tab (pages C 0, V 42). **PLAUSIBLE** (unit G9; the rule's file `src/domain/display/stateProse/wallYield.js` exists).
    - "Buyers from outside come" no longer beside "Little that comes past X stops there" (pages C 8, V 68). **PLAUSIBLE** (unit G6; marks in the generated leaves).
    - Kind: RULE / WORD taken away.
14. **Daily Life food lines refused under a printed "Pressured"**: "Nobody here goes hungry, though few eat richly." (A7), "Money is short, so meals are plain, but nobody goes without." (A16), "Food is steady here, if not generous, and every household has enough with little left over." (A4), "The better-off eat well, and the rest eat plainly but enough." (A14).
    - Pages C 7, V 52 for A7 and A16 (G8); A4 and A14 added by the cures.
    - Kind: RULE. Source: `src/data/dailyLife/foodCulture.js` (each line's `excludes: ['food: = pressured']`). Status: **CONFIRMED** (lines and marks grepped).
15. **"The lord's steward is obeyed, but not much liked."** (L12)
    - Old: none at point 117 (the line was cut earlier, at DAILY-4, and returns here).
    - Where: Daily Life, grievances, where a lord's steward holds the seat and the steward's own house stands (pages C 11, V 6; L12 on 3 pages).
    - Kind: NEW LINE (returning; E6). Source: `src/data/dailyLife/commonerResentments.js:69`. Status: **CONFIRMED**.
16. **The home page's sample town, pressure line: "A dispute over water access has run for two seasons, and those on each side of it no longer speak to one another."**
    - Old: "Étaín Sullivan and Lasair Hayes will both present proposals at the next council session. Only one will be accepted."
    - Where: the home page, every visitor (T122; veto list).
    - Kind: CHANGED LINE (an existing sentence now drawn). Source: `src/components/home/landingFixture.js:80`. Status: **CONFIRMED**.
17. **The grazing quarrel only where herding is what the place lives by** (E3, G13, G16): a calm place without it stores no quarrel, or a quarrel over water, marsh or shore that its land holds; "the thin harvest" and "the late frost" lines no longer print beside a printed "Secure".
    - The fall-through line affected: "A dispute over grazing rights and water access has run for two seasons, and the families on each side no longer speak to one another."
    - Records moved C 228, V 108 (thorps, hamlets, villages). G13 names it the owner's to veto ("it changes what most calm small places are born saying").
    - Kind: RULE (births move). Source: `src/generators/power/governanceLabelRoster.js:40 :: noGrazingQuarrelOfBirth`; `src/generators/power/governanceNarrative.js` (the fall-through). Status: **CONFIRMED** (sentence and symbol).
18. **The elder lines need the elders' own office**, never a headman's: "The elder is asked at first light whether all is well before anyone goes out to work." (W11), "People stop at the elder's door at first light, and the day's work is talked over there." (B19), "Matters of any weight are talked over at the elder's door, where people gather of an evening." (P13). Pages C 51, V 34 (E5).
    - Kind: RULE. Source: `src/data/dailyLife/dawnWork.js`, `gatheringPlaces.js` (`needs: ['office: elders']`). Status: **CONFIRMED**.
19. **The beasts grade in settled country is never below Adequate** (P9, G22): no "Critical" or "Weak" beasts grade over quiet heartland. The stored score does not move. Pages V 175 of 900, C 0. G22 names it for the owner's veto.
    - Kind: RULE (a printed grade word changes). Source: `src/domain/facts/beastsReadiness.js:35 :: beastsReadinessOf`. Status: **CONFIRMED** (symbol).
20. **The lead tie and the pressure line** (D2, D2b): the relationship a page leads with is never one kept for the game master, and the pressure sentence never repeats the tie's line word for word. Births moved C 13, V 9 (D2); C 18, V 19 (D2b). No new words.
    - Kind: RULE. Source: `src/domain/display/sharedSentence.js:18 :: sharesSentence`; `src/generators/power/settlementNarrative.js`. Status: **CONFIRMED** (files).
21. **The strongest power is named first** (D4) in the history's and the pressure sentence's picks; the power step's sentence is written over the settled roster (D3, V 4 births). No new words.
    - Kind: RULE. Source: `src/domain/display/powersStrongestFirst.js:18`; `src/generators/power/governanceLabelRoster.js`. Status: **CONFIRMED** (files).
22. No reader-visible wording: D5 (the defence bound), NEED-ATOM, goals I-13, ANCHORS-5, E7 (c) (unused text keys removed), E9 (a clause no page printed), E10 to E12 (tests). E1 was taken out before landing; D8 and A5 were not in.

THE 70 "HOW THEY DEAL" LINES (item 2). Old: none (each pair's existing first line is in the source file and unchanged). Source `src/data/people/dealingLines.js`; record `docs/chair/2026-11-24/tenth/gen/words-1/e13b/SENTENCES.md` on `origin/lane/words-1-2026-11-25`. All **CONFIRMED**.
- Welcoming (21): **"Shares what they know without being asked, and their questions feel friendly, not nosy."** · **"Talks openly and willingly; when they ask about you, it comes across as curiosity, not prying."** · **"Happy to help, and honest about where their knowledge ends."** · **"Greets you like a guest, sees you comfortable, and gives help freely."** · **"Warm enough, but in no hurry; lets you finish before they answer."** · **"Kindly and slow to reply; listens to everything you ask, then answers with care."** · **"Easy company and quick-witted; somehow you end the talk having told them more than they told you."** · **"Talks freely enough, but goes quiet the moment you ask about the people in their care."** · **"Generous with small kindnesses, and keeps count of each one for later."** · **"Hands out help and chatter freely, and calls in every favour when it suits them."** · **"Welcomes you graciously, as a favour granted, and waits for your thanks."** · **"Kind to you with an air of condescension, and wants the kindness acknowledged."** · **"Pleasant enough to talk to, but quick to ask who you are with and why you came."** · **"Smiles and chats, and in between wants to know where you have come from and who you know here."** · **"Agreeable to a fault; what they tell you depends on who is in the room."** · **"Warmly says whatever pleases you, and tells it differently to the next person."** · **"Warm with you while you stay on their good side, and cold for good once you leave it."** · **"Friendly until you cross them; after that the friendliness is gone and stays gone."** · **"Quick to say yes, and slow to turn up when the help is needed."** · **"Offers help freely, and is somewhere else when you come to collect it."** · **"Helpful and pleasant, and weighing all the while what you could do for them."**
- Transactional (18): **"Helps within set bounds; nothing they give is quite free."** · **"Asks an honest price, holds to it, and expects the same of you."** · **"Settles on terms, and adds something extra once the deal is done."** · **"Agrees nothing until every detail is set, and keeps a written record of it."** · **"A shrewd trader, who sees through a poor offer almost as soon as you start it."** · **"Trades honestly with you, so long as the deal does not cost the people they answer to."** · **"Puts a price on everything, and raises it when they see how badly you want it."** · **"Trades with you as if obliging you, and sets the terms without asking."** · **"Makes plain that dealing with you is a courtesy, and that they decide the terms."** · **"Keeps to the trade; asks nothing of your affairs and tells you nothing of theirs."** · **"Takes your coin and gives the goods, and the talk stops there on both sides."** · **"Says yes readily, and the deal shifts a little each time you go back to it."** · **"Quick to shake on a bargain, and later the bargain is not quite the one you made."** · **"Keeps you to the letter of any bargain and takes all that is owed, however it hurts."** · **"Collects every last coin a deal allows them, and has no pity for how you pay it."** · **"Agrees to the bargain, and gives the least it requires."** · **"Accepts the terms, then does the bare minimum they demand."** · **"Useful to you exactly as long as it profits them."**
- Cautious (18): **"Answers what is asked and nothing more, and watches where you go after."** · **"Gives answers but offers nothing, and notes who you speak to once you leave."** · **"Tells you the truth when asked, and stops there."** · **"Kindly, but wary at first; helps once they understand who you are and what you want."** · **"Slow to answer, weighs your words against what they already know, and shares little the first time."** · **"Quiet and watchful, and quick to spot what you do not say."** · **"Wants to know your business before anything else, and measures it against the people in their care."** · **"Keeps quiet until they know what is in it for them."** · **"Stays guarded until you show what you can give."** · **"Holds you at arm's length until you show you deserve their attention."** · **"Aloof and wary; you must earn their time before they give it."** · **"Says only what the question requires, and pays close attention to the company you keep."** · **"Answers with care, and every answer is true but leaves out most of it."** · **"Hears every question as a danger, and does not forget who put it."** · **"Takes each question as a warning sign, and keeps the face of whoever asked it in mind."** · **"Avoids you to stay clear of trouble, and passes you on to someone else whenever possible."** · **"Would rather not be involved, and sends you elsewhere at the first chance."** · **"Keeps their distance until they can tell what you might be good for."**
- Dismissive (13): **"Civil but short with you; lets you know they cannot spare long."** · **"Short and frank; gives you their view of what you want, then returns to their work."** · **"Too busy to help, but kind about it, and sends you to someone who can."** · **"Courteous but occupied; tells you to return when they are less busy."** · **"Gives you a moment's hearing, finds you not worth the time, and tells you as much."** · **"Puts their own people first, and has nothing to spare for anyone else."** · **"Ignores you until there is money on the table."** · **"Hardly glances your way; you are clearly not worth their attention."** · **"Ends the conversation quickly, without saying why."** · **"Says yes to whatever you ask, just to send you on your way."** · **"Short with you to the point of insult, and indifferent to how you take it."** · **"Brushes you aside; whatever you need, it is not their job."** · **"Has little time for you, until you offer something they can use."**

### Point 119 · WHAT THE PAGE SAYS IS TRUE OF ITS OWN PLACE
Record: row 119; rulings G60 to G75 (`gen/RULING-G.md`); `gen/HAND-INS.md` "POINT 119'S HAND-INS"; second reader `landing/119/SECOND-READER-119-E.txt` for the final counts (2,800 places).

1. **"{settlement} is poor, and being well placed for trade has not changed that."**
   - Old: none (a new eighth line for pool C4). Worded first "… and its {access} has not changed that." (G49), then "… and being easy to reach has not changed that." (G70), then this (G72 (5), because "easy to reach" stood beside "the roads are dangerous" on 8 of 119 pages).
   - Where: Economics › Prosperity header (DS-ECO-1), a poor place on a working route. 223 of 2,800 pages (reader 119-E); 119 of the soak 1,000 (HAND-INS).
   - Kind: NEW LINE (C4-SECOND-LINE; the owner's to veto).
   - Source: `src/data/dossierStateProse/economy.generated.js:292`. Status: **CONFIRMED**.
2. **"The people who run {settlement} are also the people who trade in it, and they do not keep the two apart."**
   - Old: "The people who run {settlement} are also the people it owes money to, and they do not keep the two apart." (G72 (2): it stated a debt no fact holds).
   - Where: Power tab, a merchant-league place. 133 of 2,800 pages (reader 119-E).
   - Kind: CHANGED LINE (vetoable, G72). Source: `src/data/dossierStateProse/power.generated.js:2385`. Status: **CONFIRMED** (old words found nowhere in src).
3. **"{town} gets through the year, buying in some of what its own land and trades do not provide."** (twin A)
   - Old: "… buying in what its own land and trades do not provide."
   - Where: Overview › Outlook, Viability, the self-sufficient fallback where something arrives. 346 of 2,800 pages.
   - Kind: CHANGED LINE ("some of"; VIABILITY-TRUE, G61; the owner's to veto). Source: `src/domain/display/dossierViewModel.js:329`. Status: **CONFIRMED**.
4. **"{settlement} buys in some of what it cannot make, and the trading keeps as many people busy as the making would."**
   - Old: "{settlement} buys in what it cannot make, …" (G56 (4), G61 (2)).
   - Where: Economics/Services › Why these workshops (DS-GEN-18 line 2). 67 of 2,800 pages.
   - Kind: CHANGED LINE (VIABILITY-TRUE; veto). Source: `src/data/dossierStateProse/general.generated.js:12021`. Status: **CONFIRMED**.
5. **Every viability line is true of its own page** (VIABILITY-TRUE, -2): "pays its way" and "owes no one" are not said beside a printed debt; "feeds itself" is not said beside food that arrives (provisions and game count as food, G72 (6)). No new words beyond items 3 and 4. Summaries moved C 33, V 73, soak 110 (HAND-INS); false prints 0 on every line over 2,800 places (reader 119-E).
   - Kind: RULE. Source: `src/domain/display/solvencyShown.js:28 :: owesDebtShown`; `src/domain/display/foodRowShown.js:98 :: foodBalanceShown`; `src/domain/display/commoditiesShown.js:54 :: isFoodSourceGood`. Status: **CONFIRMED** (symbols; `owesDebtShown` now lives in `solvencyShown.js`, not `dossierViewModel.js` as the row says).
6. **The Furrier's district stands only where furs reach the place**: its own hunting grounds, a route that makes it an entrepot, or the sea (B1(i)c, -2). Births move: 126 of 240 inland places on a road, a river, a pass or isolated lose the district (row 119). No new words.
   - Kind: RULE (a house taken away). Source: `src/data/geographyData.js:724` (desert withholds "furs"), `:745` (`furs` givers); `src/domain/tradeRouteSemantics.js :: routeMakesEntrepot`. Status: **CONFIRMED**.
7. **No tradition blesses fields the place does not have** (B1(ii)): a drawn field rite (e.g. "The Procession of the Fields") is replaced by the next draw where the place grows no grain and has no farmland; only for places born by this engine or later. C 29 places and 33 rows, V 35 and 39 (HAND-INS). No new words.
   - Kind: RULE. Source: `src/domain/traditions/genesis.js:196 :: FIELD_RITE_SINCE`, `:211 :: fieldRiteRefused`. Status: **CONFIRMED** (symbols; the rite's name is the record's example).
8. No reader-visible wording: E13d-3 (a check skips role titles and captions), P9b-2 (the Defense mean reads the scores as shown; nothing printed moves).

### Point 120 · A SAVED TOWN KEEPS ITS WORDS WHEN A POOL IS EDITED (STABLE PICKS)
Record: row 120; G62, G63, G76 to G81 (`gen/RULING-G.md`); the eleventh chair's E1 to E14 and its V18 (`/home/user/chair/docs/chair/2026-11-27/eleventh/CHAIR-HANDOFF-ELEVENTH.md`): "Vetoes open on point 120: none (no new sentence)". The final landing is 360e716c2 (LAND-120R), the line 682667fe2 (V18).
1. **Every town's page moves once at this point; later pool edits move only the towns that drew the edited line.** A town's Daily Life lines and its viability line are now picked by the highest hash of the slot's key and the line's own id. Keys, ids, admitted sets and every sentence's words are unchanged; no record moves. About 6.5 Daily Life lines a town and the viability line on about half the towns change, each to another admitted line (row 120).
   - Where: Daily Life tab; Overview › Outlook, Viability; every town, saved ones included, once.
   - Kind: RULE (no new words).
   - Source: `src/kernel/proseHash.js:109 :: pickRendezvous`; `src/domain/dailyLife.js:423 :: pickNameable`; `src/domain/display/dossierViewModel.js:221 :: deriveViability` (rows as `[id, sentence]` pairs, e.g. :323-327); guard `tests/lint/stablePickIds.shared.mjs`, `scripts/stable-pick-ids-door.mjs`. Status: **CONFIRMED**.
2. No other wording: the owed rows' four cures are test and ledger work.

---

## Points 121 to 125 (the eleventh and twelfth chairs)

**The tree.** Every quoted sentence was grepped in `/home/user/line` at 691ea8fdf4. `src/...` means `/home/user/line/src/...`.
Line numbers are at 691ea8fdf4.

**The records.** "LANDINGS" is `/home/user/line/docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`. Its rows are at :94 (121), :95 (122),
:96 (123), :97 (124), :98 (124c) and :100 (124b). "ELEVENTH" is `/home/user/chair/docs/chair/2026-11-27/eleventh/CHAIR-HANDOFF-ELEVENTH.md`,
"TWELFTH" is `/home/user/chair/docs/chair/2026-11-28/twelfth/CHAIR-HANDOFF-TWELFTH.md`, "FOURTEENTH" is
`/home/user/chair/docs/chair/2026-12-01/fourteenth/CHAIR-HANDOFF-FOURTEENTH.md`. The rulings of points 121 to 123 are under
`/home/user/chair/docs/chair/2026-11-27/eleventh/landing/`.

**The populations.** "C | V" are the records' two test populations of 900 born towns each. A count such as "12 | 9" means
12 towns of C and 9 of V.

**Slots.** `{settlement}`, `{complexity}`, `{field}`, `{name}`, `{who}` and `{holder}` are written as the source writes them. Where
the source has a code slot (`${good}`, `${held.name}`), I write `{good}` or `{name}` and say "a code slot". In those cases I
grepped the rest of the sentence word for word.

---

### Point 121 · "THE OTHER PICKS ON A TOWN'S PAGE STAND ON A LINE'S OWN ID" (TAIL-PICKS)
No new or changed words. LANDINGS:94 says "keys, admission and every sentence's words unchanged". One RULE row:

1. **Every town's page changes once at this point. Seven kinds of pick now come from a ranked draw over each line's own id.**
   - The seven: fortune's two draws, the tradition descriptions, Tonight's cast wants, the organised ring's note, the PDF's
     chapter heads, and the culture scope line. Governance lines also moved.
   - Old: the same lines, chosen by an older draw. A pool edited later no longer changes a saved town's choice.
   - Where it moved (the reader's count, C | V of 900): the scope line 723 | 723 towns; tradition descriptions 2,456 | 2,486;
     the ring's note 76 | 95; governance 64 | 63. It shows on the tabs, a fresh share, the PDF, Foundry, Tonight and search
     (ELEVENTH:536-541). No stored record moved.
   - Not converted (named): Daily Life's conflict hook and food-gap hook. They print in 1 town of 600 and 0 of 600
     (PRERELEASE-ADDED-ELEVENTH.md, "HOOKS-PICKS").
   - A shared page saved before this point keeps its old line at four sites until the owner saves again (the same file,
     "A18 GAINS FOUR SITES").
   - Kind: RULE (no new words).
   - Source: `src/domain/facts/drawDeclared.js :: rankKey` (:84); `src/kernel/proseHash.js :: rankRendezvous`; LANDINGS:94;
     `landing/RULING-121-1.txt` to `RULING-121-5.txt`.
   - Status: **CONFIRMED** (the ranked mode is at drawDeclared.js:84-85; no wording to grep).

### Point 122 · "THE WHOLE-TOWN CURES AT PRINT" (R-CURES-A, R-CURES-B, the traditions draw)
Source rulings: `landing/RULING-R.md` (the table, :10-26), `RULING-122-B-2.txt` (with its four addenda), `RULING-122-T.txt`,
and ELEVENTH V21 (:501-524). These cures change how saved towns print. No born town changes.

1. **"A critical resource, {good}, became scarce, causing hoarding and price gouging"** and **"A critical resource, {good}, is
   running short, and some are hoarding it while others cannot pay the prices asked"** (`{good}` is a code slot)
   - Old: the same two stored sentences without the good: "A critical resource became scarce, causing hoarding and price
     gouging" / "A critical resource is running short, and some are hoarding it while others cannot pay the prices asked".
     These still print where no good is named.
   - Where: a current scarcity tension's description, in four places: the History tab's tension row, the search row, the
     Overview's tension list and the PDF. Before this point the unnamed line printed in 12 | 14 towns where another tab named
     the good (RULING-R :16).
   - When it does not print:
     - where the page's own stores report that good (ruling 122-A-2: grain beside a full granary). That took the named twin
       from 45 to 34 towns of V; C stayed at 36 (ELEVENTH:842-846);
     - where the DM edited the description (ruling 122-A-3);
     - for a past event.
   - Kind: TWIN (the hand-back's "NEW SENTENCES FOR THE OWNER's VETO", ELEVENTH:509-511).
   - Source: `src/domain/display/tensionDescriptionShown.js :: tensionDescriptionShown` (the stored pair :54-56, the twin built at
     :76).
   - Status: **CONFIRMED** (both stored sentences at :54 and :56; the twin's frame at :76).
2. **A record label with a slash is said with "or": "gold/silver ore" prints as "gold or silver ore".**
   - Where: three fills. The scarcity twin above; the Economics desk's critical-import fill (DS-ECO-12, 41 pages of V); the
     exploitation lens (5 pages) (RULING-122-B-2.txt :20, :30).
   - Two sentences still print the slash. They were named and not cured in this point (LANDINGS:95): "No one here works
     the …" (`display/validationOnPage.js :: resourceGapLines`, 10 towns of V), and DS-GEN-18 "No house at {settlement} makes
     a trade of the {resource} around it." (general.generated.js:12112, 2 towns).
   - Kind: WORD FORM (a fill rule).
   - Source: `src/domain/display/criticalImportRow.js :: slashInProse` (:103-105).
   - Status: **CONFIRMED** (the function).
3. **"Debts run up in one house here are collected in another, and the two are the same concern."**
   - Old: "The town's debts start in one house…". The record gives only these opening words. The old line is no longer in src.
   - Where: the Power desk, DS-POW-6 vid 2. This line is held to the same debt rule as row 7.
   - Kind: REWORDED line (ELEVENTH:522-523, "RE-WORDED FOR THE OWNER's VETO").
   - Source: `src/data/dossierStateProse/power.generated.js:3689`.
   - Status: **CONFIRMED**.
4. **A WORD taken away: a builder's note no longer prints after a crisis role's reason.**
   - The words taken away: "; next in line, the first choice already holding a role that contradicts this one".
   - Where: the Crisis tab, the shared page through the crisis hook, and the PDF. 12 | 9 towns went to 0 (LANDINGS:95, A1).
   - The stored note is not reworded.
   - Kind: WORD taken away.
   - Source: `src/domain/crisis/crisisHooks.js:112-119` (the suffix dropped); the note's words at
     `src/domain/crisis/crisisCast.js:218`.
   - Status: **CONFIRMED**.
5. **The headings under "Threads to pull" are now capitalised as the Plot Hooks tab writes them**, e.g. "Zhong wu" now prints
   "Zhong Wu" and "Economic event" prints "Economic Event".
   - Where: the session sheet (Session mode). 892 | 893 sheets changed; the wrong case is now in 0 (LANDINGS:95, A2). The
     reader ruled it no fault: the two surfaces now agree (RULING-122-B-2.txt :12).
   - Kind: LABEL (case only).
   - Source: `src/components/session/SessionMode.jsx:469` (the heading), :476 (`nameOrTokenCase(hook.source)`).
   - Status: **CONFIRMED**.
6. **"Not every account of {settlement} squares with every other, and the points on which they differ are not small ones."**
   now prints only where the Outlook tab lists a contradiction by its title.
   - Where: the Overview desk (DS-GEN-11). Unexplained prints went from 94 | 78 towns to 0. It still prints on 23 | 40 pages,
     each of which lists the contradiction (ELEVENTH:503-504).
   - Kind: RULE (no new words).
   - Source: `src/data/dossierStateProse/general.generated.js:9092`; `src/domain/display/stateProse/generalStateProse.js ::
     criticalIssuePoolKey` (:785, read at :2190).
   - Status: **CONFIRMED**.
7. **Beside a place debt in force, the middle-rung money lines stand down.** A place debt in force means the indebted stress or
   the outside-debt tension. Examples of lines refused there:
   - **"With a little left over each year, {settlement} gets by on a {complexity}, and every year people argue over how to
     spend it."**
   - **"{settlement} pays its way from year to year, and nobody here calls the town poor."**
   - Also refused there: the Outlook's verdict row where it says "pays its way" or "owes no one". And no savings line prints
     beside "nothing laid by".
   - Where: the Economics desk (DS-ECO-1 C3; DS-ECO-8 MODERATE and COMFORTABLE) and the Outlook. The hard pair went from
     60 | 37 towns to 0 (ELEVENTH:512-514, on 300 births each).
   - A past Debt Crisis event never makes a present debt (ruling 122-B-5, the third addendum of RULING-122-B-2.txt).
   - What it leaves: empty slots. The Economics header prints nothing in 29 | 17 towns and the standing-of-living tile in
     2 | 17 (LANDINGS:95). The landing record names this "A RELEASE BLOCKER BY NAME until the survey's lines land".
   - Not cured here: the high rungs, and the Defense desk's money-in-hand lines (LANDINGS:95; RULING-122-B-2.txt :41).
   - At the tip, the rule no longer stands as point 122's code table. It stands as the declared atoms `no place debt` and
     `no nothing laid by`, which came with the survey (point 126).
   - Kind: RULE (no new words).
   - Source: `src/data/dossierStateProse/economy.generated.js:141`, :153 (each line carries "no place debt", e.g. :139);
     `src/domain/display/stateProse/economyStateProse.js:1408-1412` (the note that the table is retired);
     `src/domain/display/solvencyShown.js :: owesDebtShown` (:28).
   - Status: **CONFIRMED** (both lines and the rule's homes).
8. **The imminent-threat lines stand down where that very crisis is already in force**, e.g. **"There is sickness about, and
   it is getting close to a real outbreak."** under a plague.
   - Where: Daily Life's recent changes, the share and the PDF. 12 | 6 towns went to 0. The slot keeps the in-force line.
     Thirteen exclusions were declared; ids and words are unchanged (ELEVENTH:512-513).
   - Kind: RULE (no new words).
   - Source: `src/data/dailyLife/recentChanges.js:285-287` (`excludes: ['crisis: plague_onset']`).
   - Status: **CONFIRMED**.
9. **"the hunters' game" replaces "game from the woods" where the land holds no woodland**, e.g. "What it puts on the table
   itself is the hunters' game."
   - Where: the town's foodways line. 0 | 19 towns went to 0 (C always holds woodland) (RULING-R :18).
   - Kind: WORD (an existing sibling chosen in a new case).
   - Source: `src/domain/foodways.js:33` (the pair), :41 (the frame "What it puts on the table itself is {A}."),
     `huntersGameOf` :261.
   - Status: **CONFIRMED**.
10. **The traditions draw takes only rites the place can hold** (ruling 122-T). This applies to towns stamped with engine
    0.10.0 or later; a town made before draws exactly what it drew.
    - Where: the Traditions tab, the shared page and the PDF. The record's counts, from base to tip:
      - rows dropped at view: 261 | 226 to 0;
      - towns short of their size's band: 154 | 123 to 0;
      - towns showing no tradition: 57 | 47 to 0.
      No born record moved (LANDINGS:95).
    - What the owner hides on a shared page does not change which rites a town draws (ruling 122-B-3).
    - One reference output (a golden) moved. In one advanced test realm, Berghavn's founding rite is drawn as "The Long Vigil"
      in place of "The Long Contest" (ELEVENTH:771-776). Re-recording it is the owner's signing.
    - Kind: RULE (no new words).
    - Source: `src/domain/traditions/genesis.js:195-200`; `src/domain/traditions/traditionFloor.js`; `landing/RULING-122-T.txt`.
    - Status: **CONFIRMED** (the floors at genesis.js:196 and :200).

### Point 123 · "THE WHOLE-TOWN CURES AT BIRTH, AND AT PRINT" (R-BIRTH, and R-CURES-B's B4)
New towns change at birth: 261 | 226 of 900 (LANDINGS:96).

1. **"Pressed dates"** (a trade good of the date palms).
   - Old: "Desert grain" (ruling 123-1, ELEVENTH:557-559, "a word for the owner's veto").
   - Where: the made-here and trade (export) lists of a town with date palms. It held 0 | 14 towns at the measure (RULING-R :21).
   - On palm towns it also moves a critical grain import in 6 towns of V, "Grain Sales" in 3, and one gap row.
   - Saved palm towns keep their own stored grain: 21 of 21 print what they printed before (ruling 123-C2-1).
   - Kind: WORD (a catalogue label).
   - Source: `src/data/resourceData.js:306` (`tradeGoods: ["Date harvest", "Dried fruit", "Pressed dates"]`).
   - Status: **CONFIRMED** in src. "Desert grain" still stands in four server bundles at the tip (see the note at the end).
2. **A later mention of a person names them, where the page had a bare title.**
   - Old fault quoted by the record: "…has a hold on Elder too".
   - A role is used only where it reads as a description, with its article ("the miller"). A bare capitalised title falls to
     the surname rule.
   - Where: stored tie and secret strings of new towns, 243 | 210 towns. Saved towns keep theirs (RULING-R :23).
   - Kind: RULE at birth (no new words).
   - Source: `src/data/people/personMention.js:204`, `secondMentions` :344.
   - Status: **CONFIRMED** (the rule's home). The old example phrase is a fault quote and was not grepped.
3. **A need the place's own resources supply is no longer printed as unmet**, e.g. "luxury goods" beside gemstone deposits or
   precious metals.
   - Where: the need (imports) list. This also reaches saved towns at print: 120 | 37 (LANDINGS:96).
   - Kind: RULE (a row taken away).
   - Source: `src/domain/display/tradeListDisplay.js :: importsAsPrinted` (:163).
   - Status: **CONFIRMED** (the function).

### Point 124 · "A RENAME KEEPS THE PAGE" (with its later units 124b, 124c, 124d and 124e)
- Landed: 124 at d41511438 (TWELFTH:294); 124c on 2026-11-30 (LANDINGS:98); 124b on 2026-11-30 (LANDINGS:100); 124e and 124d
  in JOIN B at f4d5d3e1f on 2026-12-02 (FOURTEENTH:2616).
- 124e stands by the chair's ruling 124e-25, with the owner's veto open (FOURTEENTH:2256-2261, :2392).
- Rulings: `/home/user/chair/docs/chair/2026-11-27/eleventh/rename/RULINGS-RENAME-BUILD.md`.

**124 (the join)**
1. **A rename re-deals no line.** Every view-time pick that keyed on the town's name, a person's name or the seed now keys on
   the record's id. An imported copy prints its original's page.
   - Every page changes once at this point: 900 of 900 in C and in V. No stored record moves (LANDINGS:97, K1).
   - Kind: RULE.
   - Source: `src/domain/display/pickKey.js :: pickKeyOf` (:20).
   - Status: **CONFIRMED** (the function).
2. **A copy and a shared page show the owner's traditions.** For a record stamped 0.10.0 or later, the founding draw keys on the
   town's id. An older record keeps its chain (K1b).
   - Kind: RULE.
   - Source: `src/domain/traditions/genesis.js:200` (`FOUNDING_ID_KEY_SINCE`).
   - Status: **CONFIRMED**.
3. **A town's rename rewrites the old name in the record's own stored sentences**: the arrival scene, the pressure sentence and
   each crisis's summary.
   - It never rewrites inside a DM's edited words: 0 of 3,600 edited homes.
   - Renaming back restores every byte, 1,800 of 1,800.
   - On 200 V towns the old name printed 0 times after a rename.
   - The AI narrative follows a single committed rename (K2, LANDINGS:97).
   - Kind: RULE (the new name prints where the old one did).
   - Source: `src/domain/townRename.js :: renameTownInRecord` (:387).
   - Status: **CONFIRMED** (the function).

**124c (the rename's tail)**

4. **"{oldName} is now known as {newName}."** / **"The settlement is now known as {newName}."** (code slots)
   - These are not new words. The line dates from July 2026.
   - New at 124c (A): the town's event log follows the rename in the same act, and every rename record keeps its words.
   - Where: the town's event log (a canon town's history).
   - Kind: an existing line, RULE.
   - Source: `src/store/settlementRenameHelpers.js:117-118`; `src/domain/townRename.js :: renameTownInEventLog` (:338);
     LANDINGS:98.
   - Status: **CONFIRMED**.
5. **A town whose name opens on a non-ASCII capital (Ö, Á) prints its desk blocks again**, e.g. "The shape of authority" and
   "Rule and succession".
   - Before: C dp-thorp-21 "Ögedeidavan" and dp-hamlet-49 "Ögedeikum" printed none of these, and one History line and one
     Economics line fewer (PRERELEASE-ADDED-ELEVENTH.md).
   - Kind: RULE (lines restored; K5).
   - Source: `src/domain/display/stateProse/generalStateProse.js:166-172` (`properFill`, "K5 (point 124c)"), and the same
     helper in the other desks.
   - Status: **CONFIRMED** (the code, and both headings at `src/components/new/tabs/PowerTab.jsx:412` and
     `src/components/dossier/EngineSections.jsx:256`).
6. **A role prints once where a born name already holds it in brackets.**
   - Old fault quoted by the record: "held by Senggum Chagatai (the senior guild master), the senior guild master and First
     Magnate".
   - Doubled lines went from 17 to 0 in C and from 42 to 0 in V. Births are identical (K10, RULINGS-RENAME-BUILD.md:807-808).
   - Kind: RULE (a doubled word taken away).
   - Source: `src/domain/people/nameHoldsRole.js :: nameHoldsRole` (:16).
   - Status: **CONFIRMED** (the function). The old example is a fault quote and was not grepped.
7. **Other parts of the rename now follow it:**
   - two renames of one save reach the AI copy in order, and a person's rename too (K2-10);
   - a town the DM named at creation keeps the new name in its configuration (K2-11);
   - an id-less record renamed before its first save re-deals nothing (K6);
   - a map-imported town's rename survives "Apply Saved Configuration" (D).
   - Kind: RULE (no new words).
   - Source: LANDINGS:98; `src/components/SettlementsPanel.jsx:113`.
   - Status: **CONFIRMED** (the site comment).

**124b (a power's kind does not hang on its name)**

8. **A DM's rename of a power no longer changes what the engine takes it for.**
   - The kind is read from what the record stored. Ties between powers break on born position, never on the name.
   - No born town moves (1,800 of 1,800).
   - Named limit: a power born with its house's name becomes a link once renamed, in 29 towns of C and 33 of V (LANDINGS:100).
   - Kind: RULE.
   - Source: `src/domain/facts/powerKind.js`; `src/domain/facts/crisisBody.js :: crisisBodyOf` (:40).
   - Status: **CONFIRMED** (the files).
9. **A WORD taken away from the shared page: the line on how a leaderless body governs itself.**
   - The owner's page is unchanged. The record gives C 15 towns and V 9 (RULINGS-RENAME-BUILD.md:806).
   - Kind: WORD taken away (shared page only).
   - Source: `src/domain/facts/powerKind.js:34` ("the shared page prints no leaderless line").
   - Status: **CONFIRMED** (the rule's comment). The line's own words were not quoted by the record.

**124d (a person's rename)**

10. **A person's rename rewrites that person's name in the town's sentences** (the town's rule, K12).
    - Kind: RULE.
    - Source: `src/domain/factionRename.js :: applyPersonRename` (:1683); `src/domain/personRename.js`.
    - Status: **CONFIRMED** (the function).
11. **"{name} is already the name of {who}, so {field} is unchanged."**
    - `{who}` is one of: **"another person here"**, **"an institution here"**, **"a power here"**, **"a quarter here"**,
      **"this town"**.
    - `{field}` is "Name" in the card editor and "the name" in the Library's "Edit names" row.
    - Old: new. The Library row "said NOTHING before" (TIP-124d.md:400).
    - Where: the card editor's refusal box and the Library's "Edit names" row, when a DM renames a person to a name the town
      already uses.
    - How often: over 200 born towns, 42 of 59,998 born names tried were refused (0.07%), and 0 of 40,000 typed pairs
      (TIP-124d.md:486-487).
    - Kind: NEW LINE (on the owner's veto list, "words to his users", TIP-124d.md:396).
    - Source: `src/copy/en.js:1880`, :1891-1897.
    - Status: **CONFIRMED**.
12. **"{name} is already how this town names {holder}, so {field} is unchanged."**
    - Where: the same doors as row 11, when the new name is the bare base of a namesake's name (e.g. "Fang Sun" beside
      "Fang Sun (the stable keeper)").
    - Kind: NEW LINE.
    - Source: `src/copy/en.js:1881`.
    - Status: **CONFIRMED**.
13. **"{name} already appears in this town's text, so {field} is unchanged."** and **"{holder} would also read as {name}, so
    {field} is unchanged."**
    - The record's two later lines (TIP-124d.md:475-480). A service or a history event now takes the "text" line.
    - Kind: NEW LINE.
    - Source: `src/copy/en.js:1886`, :1889.
    - Status: **CONFIRMED**.
14. **The four lines above, for a NEW person, end "…, so the new person needs another name."**
    - Where: the add-person errand, the event composer's box (after "✕ The world refuses: ") and its batch cart, and a
      Surveyor proposal's veto detail.
    - The composer's fallback: **"That name is already one this town uses, so the new person needs another name."** The
      record says no composer path reaches it.
    - Kind: NEW LINE.
    - Source: `src/copy/en.js:1883-1884`, :1887, :1890; `src/domain/events/affordanceManifest.js:683`;
      `src/components/settlement/eventComposer/applyOutcome.js:33` (the existing prefix).
    - Status: **CONFIRMED**.

**124e (a power's rename, finished)**

15. **"Another power here is already called “{name}”. Choose a different name: powers that share one name would be merged into
    one."** (a code slot)
    - Old: new. Before this, the rename was a silent merge (TIP-124e.md:225).
    - Where: the Workbench's "Rename this power" field (the staged queue refuses it too) and the Library's "Edit Names" row.
    - How often: in the record's walk, 950 of 2,538 rename chains stop here (TIP-124e.md:241).
    - Kind: NEW LINE ("for the owner's veto list", TIP-124e.md:237, :318).
    - Source: `src/domain/powerNameHeld.js :: powerNameHeldSentence` (:229).
    - Status: **CONFIRMED**.
16. **"“{name}” is the name of a person here. Choose a different name, so this power is never mistaken for them."**
    - Where: as row 15. 988 of the 2,538 chains stop here.
    - Kind: NEW LINE.
    - Source: `src/domain/powerNameHeld.js:230`.
    - Status: **CONFIRMED**.
17. **"“{name}” is already {whole}. Choose a different name, so renaming this power never rewrites that name."**
    - `{whole}` is one of **"the name of a house here"**, **"the name of a part of this town"**, **"this town's name"**.
    - Sibling: **"“{name}” is written in the name “{carrier}” here. Choose a different name, so renaming this power never
      rewrites that name."**
    - Where: as row 15. A house's exact name is now refused (ruling 124e-13 (b)).
    - Kind: NEW LINE.
    - Source: `src/domain/powerNameHeld.js:221-226`.
    - Status: **CONFIRMED**.
18. **"“{name}” is already written in this town's text. Choose a different name, so renaming this power never rewrites it."**
    - From ruling 124e-19 (1): a new name must be new to the town's text.
    - Kind: NEW LINE.
    - Source: `src/domain/powerNameHeld.js:220`.
    - Status: **CONFIRMED**.
    - Named limit: in 116 towns a power is born under its government house's own name ("Merchant oligarchy" 82, "Democratic
      assembly" 34). There, a DM who renames the power cannot type the old name back; the door refuses it
      (TIP-124e.md:345-347).
19. **A power's rename writes the new name once.**
    - Old fault: "the Old Old Elder Council", "the The P". Before the cure, 9,954 of 13,402 renames on the line wrote the
      name twice in C and 8,959 of 12,356 in V (TIP-124e.md U1).
    - The rename now also reaches the tension sentences between powers, and the house labels (U2).
    - A power's voice card keeps its quote under a rename (U3, the card key).
    - Kind: RULE (a doubled word taken away).
    - Source: `src/domain/factionRename.js :: substituteName` (:747); `src/domain/voices/cardIds.js :: powerCardId` (:31).
    - Status: **CONFIRMED** (the functions).

Named and not cured (LANDINGS:97): a page shared before a rename prints the old name until it is shared again (the share lane's).

### Point 125 · "RANGE" (new lines for the most-printed wording slots)
**No wording at the tip.** The fourteenth chair cut point 125 from this release by decision CUT-1: "AFTER THE DEPLOY, in this
order: THE IDS first; point 125 (range); …" (FOURTEENTH:483-489).

What the records hold:
- 288 drafted lines for the 72 most-printed keys, on `lane/range-lines-2026-11-28` at 93a1bc3fd (documents only; TWELFTH:484-485).
- About 92 of them judged by the words reader. The first eight were ruled "IMPORTED … (the owner's to veto)" onto the range
  builder's branch (`/home/user/chair/docs/chair/2026-11-28/twelfth/range/RULINGS-RANGE.md`, R-3).
- None of the eight is at 691ea8fdf4; they are listed below.
- The cut was made for this release, so the owner has no line of point 125 to veto now.

---

---

## Points 126 to 130 (the thirteenth and fourteenth chairs)

**How this was checked.** Every quoted line below was searched with `grep -rn -F` in `/home/user/line` at 691ea8fdf4 (`src/`, `public/`, `supabase/functions/`). Line numbers are at that commit. "The chair" paths are on `/home/user/chair` (lane/chair-2026-11-08 at ade51b7402); "the line" paths are on `/home/user/line`. C and V are the two test populations of 900 towns each (1,800 in all).

**Slots.** `{settlement}`, `{force}`, `{holder}`, `{seat}`, `{faction}`, `{house}` are written so in the source. `{name}`, `{town}`, `{place}`, `{churchWords}` stand for a code slot (`${x.name}`, `${x.town}`, `${place}`, `${reading.churchWords}`); the rest of the sentence was grepped word for word.

---

### Point 126 · THE SURVEY: A SHARED PAGE SPEAKS AS THE SURVEYOR (and 126b, THE VOICES)
Sources: the line's `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md:99` (126) and `:101` (126b); the chair's `docs/chair/2026-11-27/eleventh/survey/RULINGS-SURVEY-BRANCHES.md` and `RULINGS-VOICES-ENGINE.md` (searched for "veto" only; see WHAT I READ). Point 126 landed at 04:37 UTC on 2026-11-30, before the thirteenth chair took over; 126b landed under the thirteenth chair at 10:38 UTC.

1. **The rule: "a shared page speaks as the surveyor, who knows only what is not hidden"** (the owner's principle).
   - Every line a shared page prints is decided by what the share does not hide.
   - Kind: RULE (no new words).
   - Source: LANDINGS-SIXTH.md:99. Status: PLAUSIBLE (a principle, not a sentence).
2. **"The {force} keeps order in the streets."** / no force named: **"Order holds in the streets."**; below a village, the twins **"The {force} keeps order here."** / **"Order holds here."**
   - Old: on a shared page, a Very Safe town's stored "Visitors can walk anywhere at any hour, and there is little crime; the {force} sees to that."
   - Where: a shared page, every Very Safe town (V 75 towns; C holds none). RULINGS-SURVEY-BRANCHES.md:180-193, :244-248.
   - Kind: NEW LINE, with TWIN. The chair's words, for the owner's veto.
   - Source: `src/data/verySafeLines.js :: VERY_SAFE_LINES.reader / readerNoForce` :22-27. Status: CONFIRMED.
3. **"The {force} keeps order in the streets, but crime is rising all the same."** / **"Order holds in the streets, but crime is rising all the same."**; twins **"The {force} keeps order, but crime is rising all the same."** / **"Order holds, but crime is rising all the same."**
   - Old: "…there is little crime" beside a crime wave.
   - Where: the owner's page (and a shared page where the wave stands), a Very Safe town with a crime wave.
   - Kind: NEW LINE, with TWIN. The chair's words.
   - Source: `src/data/verySafeLines.js :: VERY_SAFE_LINES.wave / waveNoForce` :30-35; RULINGS-SURVEY-BRANCHES.md:100-104, :244-248. Status: CONFIRMED.
4. **"Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; the {force} sees to the streets."**; twin **"…; the {force} sees to the rest."**; no force named **"Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms."**
   - Old: "…and there is little crime; the {force} sees to that." beside an organised criminal house.
   - Where: the owner's page, a Very Safe town with an organised criminal house and no wave.
   - Kind: NEW LINE, with TWIN. The chair's words.
   - Source: `src/data/verySafeLines.js :: VERY_SAFE_LINES.house / houseNoForce` :38-42. Status: CONFIRMED.
5. **"…, though little of it is kept for a bad year."** (the Economics food sentence's tail: "{name} grows more than it eats, though little of it is kept for a bad year.")
   - Old: "…, with some to put by against a bad year." printed even where the stores were under three months (408 | 283 pages of C | V).
   - Where: Economics tab. Not in the PDF or Foundry.
   - Kind: NEW LINE (a tail chosen by the stores). The chair's words.
   - Source: `src/components/new/tabs/EconomicsTab.jsx :: foodSentence` :787; RULINGS-SURVEY-BRANCHES.md:85-90. Status: CONFIRMED.
6. **"{settlement} is rich, and spends what it has as fast as it comes in."** and **"{settlement} is wealthy, but it owes a great deal."**
   - Old: new (the WEALTHY rung's fills, v4 and v5).
   - Where: the economy desk, DS-ECO-8's prosperity ladder, WEALTHY rung. Slots moved 33 | 25; empties 0 (RULINGS-SURVEY-BRANCHES.md:252-260).
   - Kind: NEW LINE. The chair's words.
   - Source: `src/data/dossierStateProse/economy.generated.js` :3213, :3225. Status: CONFIRMED.
7. **"{settlement} is still a safe place by any fair count, but there has been more theft and trouble of late than people here are used to."**
   - Old: new. Lines #1 to #3 of the pool now step aside for a crime wave.
   - Where: Defense, the public order banner (DS-DEF-3), a town with a crime wave.
   - Kind: NEW LINE. The chair's words.
   - Source: `src/data/dossierStateProse/defense.generated.js` :3040; RULINGS-SURVEY-BRANCHES.md:449-454. Status: CONFIRMED.
8. **"With the faith in dispute, nobody here is sure any more whose word settles a burial, an oath or a marriage. Someone is about to exploit that."**
   - Twin of: the stress hook "…left a gap in the institutions that depended on it: records, oaths, property, sanctuary" (it presumes a house of the faith).
   - Where: Crisis tab (owner only), a place with no temple. 8 notes on 4 pages to 0.
   - Kind: TWIN. FINAL's words, taken by the chair.
   - Source: `src/data/stressTypes.js` :264; RULINGS-SURVEY-BRANCHES.md:463-470. Status: CONFIRMED.
9. **"Little has changed of late, except that people lock up more carefully than they used to."**
   - Old: new (C8 of the calm pool; the other six calm lines now step aside for a crime wave).
   - Where: Daily Life, recent changes. 39 towns land on it (C 17 | V 22).
   - Kind: NEW LINE. The chair's words.
   - Source: `src/data/dailyLife/recentChanges.js :: RECENT_CHANGES.calm` :352; RULINGS-SURVEY-BRANCHES.md:614-620. Status: CONFIRMED.
10. **A new rule word: `deep reserves`.** It is read by the garrison lines in the safety profile; it is not printed.
    - Kind: RULE (a vocabulary atom, listed "for the owner").
    - Source: `src/generators/safetyProfile.js` :943-946; RULINGS-SURVEY-BRANCHES.md:260. Status: CONFIRMED.
11. **126b: a card carries a quote in one of its own people's words.** The whole pool is new:
    - 328 said lines with 1,312 versions (four tempers each), in `src/data/voices/saidLines.js`, and 53 liar's lines with 212 versions, in `src/data/voices/liarLines.js` (counted at the tip by `grep -c`).
    - Where: cards on the owner's page and in the PDF. C 4,764 quotes, V 4,563. No shared page holds a quote (LANDINGS-SIXTH.md:101).
    - Kind: NEW LINE (a pool). Status: CONFIRMED (the files and counts).
12. **The byline: "{name}, {role}"**, on its own line, with no dash; the same on screen and in print.
    - Kind: LABEL.
    - Source: `src/components/primitives/CardVoice.jsx` :83 (and `src/pdf/primitives/CardVoice.jsx`); ruling R3-8. Status: CONFIRMED (the code form `${name}, ${role}`).
13. **The liar's mark: "DM In truth, {inTruth}."**
    - Where: the owner's page only, on a liar's quote. About one town in three of C (314 of 900) and one in four of V (243 of 900) carries one.
    - Kind: MARK. The rule "the liar's card always speaks" is for the owner's veto, with the tuning values (RULINGS-VOICES-ENGINE.md:410-415).
    - Source: `src/components/primitives/CardVoice.jsx` :86. Status: CONFIRMED.
14. **"Prices are hard to guess these days."**
    - Old: "Prices are hard to judge these days."
    - Kind: a voice line changed (a false hit of the rule book). Listed "for the owner's veto list".
    - Source: `src/data/voices/saidLines.js` :778; RULINGS-VOICES-ENGINE.md:33-35. Status: CONFIRMED.
15. **"Nobody here shows an outsider how it's really done."** and **"Most people still welcome a newcomer who's open about their business."**
    - Old: "…shows a stranger…" and "…welcome a stranger…".
    - Kind: voice lines changed.
    - Source: `src/data/voices/saidLines.js` :764, :1434; RULINGS-VOICES-ENGINE.md:436-440. Status: CONFIRMED.
16. **`crisis.rising.6`, the chair's line:** **"People still help whoever's hurt, whichever side they're on."** / **"Nobody's buying much until it's settled."** / **"People keep their voices down in the street now."** / **"Trouble, every day."**
    - Old: new.
    - Where: the card of a rising (an insurgency or a slave revolt), any speaker.
    - Kind: NEW LINE, four tempers. The owner's to veto.
    - Source: `src/data/voices/saidLines.js` :1844-1850; RULINGS-VOICES-ENGINE.md:544-546. Status: CONFIRMED.
17. **`inn-ordinary.9`, the chair's line as it stands:** **"Strangers get the same welcome as anyone else here."** / **"Folk who only pass through rarely spend much."** / **"Not everyone passing through gives their real name."** / **"In, out, and never a thank-you."**
    - Old: new. A first draft about the road was withdrawn because the line also reaches a public bathhouse.
    - Where: an inn-family house's card, its keeper or someone who works there.
    - Kind: NEW LINE, four tempers. The owner's to veto.
    - Source: `src/data/voices/saidLines.js` :408-414; RULINGS-VOICES-ENGINE.md:556-558. Status: CONFIRMED.
18. **A new rule word for the voices: "an organised body".** It decides which power cards a line may reach; it is not printed.
    - Kind: RULE. Source: `src/data/voices/saidLines.js` :813 and others; RULINGS-VOICES-ENGINE.md:559-562. Status: CONFIRMED.

### Point 127 · CULTURE-TRUE TITLES
Source: the line's `docs/chair/2026-11-30/culture-titles/OWNER-VETO-127.md` (read whole; its section numbers are cited as §). Rulings 127-2 (10:16 UTC on 2026-11-30) and later, in the chair's thirteenth and fourteenth handoffs. These are only the culture-blind fallbacks; a culture's own words (Druid, Imam, Jarl, Burgomaster) are untouched.

1. **"Priest {name}"** / a woman **"Priestess {name}"**.
   - Old: the owner's own example "Connection: Pastor Robert Thomas". The old pool was Pastor, Father/Mother, Vicar and Reverend; only Vicar printed (7.9% / 7.6% of towns).
   - Where: the village house of worship's face, on the Institutions card ("Connection: …") and the NPC card. At the pinned pick: 70 men and 69 women's cards (§2a).
   - Kind: LABEL (honorific). Placed first on the list by the chair's order.
   - Source: `src/data/faceHonorifics.js` :91. Status: CONFIRMED.
2. **The other honorifics (§2, §2a, as printed at the pinned pick over 53,385 cards):**
   - **"Senior Priest" / "Senior Priestess"**. Old: "Dean". 404 / 496 cards. `faceHonorifics.js` :135.
   - **"Birth-Attendant"** (both sexes). Old: "Goodman" / "Goodwife". 292 / 260 cards. `faceHonorifics.js` :87.
   - **"Abbot" / "Abbess"** for the senior abbot. Old: "Lord Abbot" / "Lady Abbess". 224 / 215 cards. `faceHonorifics.js` :178.
   - **"Chief Priest" / "Chief Priestess"**. Old: "Bishop" / "Lord Bishop". 131 / 177 cards. `faceHonorifics.js` :179.
   - **"Granary Keeper"**. Old: "Granary Reeve". 145 / 140 cards. `faceHonorifics.js` :112.
   - **"Abbot" / "Abbess"** for the abbot. Old: "Father Abbot" / "Mother Abbess". 39 / 23 cards. `faceHonorifics.js` :136.
   - **"Peat-Master"**. Old: "Peat-Reeve". 37 / 17 cards. `faceHonorifics.js` :43.
   - **"Overseer"**. Old: "Reeve". 15 / 15 cards. `faceHonorifics.js` :37.
   - **"Infirmarian"**. Old: "Hospitaller". 14 / 13 cards. `faceHonorifics.js` :137.
   - **"Elder Priest" / "Elder Priestess"**. Old: "Father" / "Mother". `faceHonorifics.js` :222.
   - **"Householder"** (or "Elder", as before) for the eldest householder. Old: "Goodman" / "Goodwife". `faceHonorifics.js` :36.
   - Where: the face's line on the Institutions card and the NPC card. 0 cards of any other face differ.
   - Kind: LABEL. Status: CONFIRMED (each word in the pool at the line cited).
   - A saved town keeps its old honorific under its old stored title, except that 77 women priests now print the man's word (§2, 127-21).
3. **The Faith tab's sentences (§3):**
   - **"{churchWords} keeps the faith in {place}."**, where the words are now **"a house of worship" / "houses of worship"** and **"a great temple" / "a grand temple"**. Old: "A parish church keeps the faith in the village.", "Parish churches keep…", "A cathedral, parish churches and monasteries keep…", "A great cathedral, parish churches and monasteries keep…". Source: `src/domain/dossier/faithReading.js` :469, the words at :164-165 and :254.
   - **"{place} has no house of worship of its own; its people walk to the next village's house of worship for the rites."** Old: "The thorp has no church of its own; its people walk to the next village's parish church for the rites." `faithReading.js` :477.
   - **"{place} has no house of worship of its own, and the siege keeps its people from the next village's house of worship."** Old: "…no church of its own, and the siege keeps its people from the next village's parish church." `faithReading.js` :473.
   - **"No house of worship stands in {place}, but the faith is organised here."** Old: "No church building stands in the town, …". `faithReading.js` :481.
   - **"The faith's god and the name of its house of worship are yours to set."** Old: "The faith's god and the church's name are yours to set." `faithReading.js :: FAITH_YOURS_LINE` :368.
   - The source writes a curly apostrophe (’). A DM's own house named "… Chapel" is still called "a chapel".
   - Where: Faith tab. Kind: NEW LINE (re-worded). Status: CONFIRMED.
4. **House names (§4):** **"Great temple"** (old "Cathedral"), **"Grand temple"** (old "Great cathedral"), **"Monastic house"** (old "Monastery or friary"), **"Lord's overseer"** (old "Lord's reeve"), **"Village overseer"** (old "Village reeve").
   - The chair's "Monastery" and "Lord's steward" were refused by the guard against a label that names another house.
   - Where: every surface that labels a house. Three generators also write the label into people's goals at birth: 199 of 1,800 births move, e.g. "Keep the accounts of {house} balanced, and show them to anyone who asks." (`src/data/people/goalFamilies.js` :376) now names "the monastic house"; "Find {house} one more source of money." (:374).
   - Kind: LABEL. Source: `src/domain/display/institutionDisplayName.js` :107-111. Status: CONFIRMED.
5. **Income rows (§5):** **"Temple Tithes"** (old "Church Tithes") and **"Temple Tithes & Rents"** (old "Church Tithes & Rents").
   - Where: the income rows (Economics). Kind: LABEL.
   - Source: `src/domain/display/incomeDisplayName.js` :19-20. Status: CONFIRMED.
6. **Card titles (§5b):** **"the senior priest" / "the senior priestess"** (old "the dean"), **"the chief priest" / "the chief priestess"** (old "the bishop"), **"the keeper of the sick"** (old "the hospitaller"), **"the overseer"** (old "the reeve"), **"the granary keeper"** (old "the granary reeve"), **"the peat-master"** (old "the peat-reeve"), and a woman priest's **"the priestess"** (old "the priest"; 140 births, C 70, V 70).
   - Example: "Safiya al-Tusi, the senior priestess, leads its clergy."
   - Where: the card's printed title and role, on both pages (owner and players). 984 of 1,800 births move; 0 towns move beyond these words.
   - Kind: LABEL. Source: `src/data/holderTitleForms.js :: CULTURE_TRUE_127_FORMS` :22-32. Status: CONFIRMED.
   - The players' page now prints the same honorific as the owner's page ("Senior Priestess X", not "Senior Priest X", for a woman) (§5b2).
7. **The office in the holder's form: "Elder Priestess"**, and in an empty seat **"Acting Elder Priestess"**.
   - Example as printed: "Acting Elder Priestess Eadgyth Klein, the priestess, keeps the seat meanwhile." (template `${form} ${named} keeps the seat meanwhile.`).
   - Where: 8 V villages of C and V; Institutions card, Power tab, PDF, Foundry, session view, tie rows.
   - Kind: LABEL. "Acting Elder Priestess" is named on the list for the owner's veto.
   - Source: `src/data/faceHonorifics.js` :222; `src/data/officeHolderForms.js :: officeAsHeld`; `src/domain/people/seatKeeper.js` :102. Status: CONFIRMED.
8. **The seven boat-master seat phrases drop the office word:** "Dervla Brennan, the boat-master, holds its seat." (old "…the boat-master and Headman, holds its seat.").
   - Where: the governance line, 7 V hamlets and villages (listed in §5b3).
   - Kind: WORD taken away. Source: `src/domain/display/governanceAccount.js` :351-353 (the templates). Status: CONFIRMED (the templates; the names are town data).
9. **Government names (§5c):** **"Temple Council"** (old "Church Council"), **"High Temple Council"** (old "Ecclesiastical Council"), **"Council of Notables"** (old "Council of Aldermen").
   - Where: a village's, town's or city's religious seat; a town's bought hall. 45 of 1,800 births (all V) are re-dealt; the other 1,755 are byte-equal. A town saved earlier keeps and prints its old stored name.
   - Kind: LABEL (a birth rename). Source: `src/generators/power/rulingStructure.js` :191-192, :298. Status: CONFIRMED.
10. **Kept by ruling (§7), each the owner's to veto:** Abbot, Abbess; Almoner; the foundling home's "Mother X"; Bailiff; Mayor; monastery, monastic, monk, nun.
    - Kind: RULE (no new words). Status: PLAUSIBLE (a list of words kept, not new lines).
11. **For the release note (§8):** a roll-back to a tree without 127's title door would change saved deans', bishops' and peat-reeves' agency and print two words on some cards (1,199 cards in 900 towns).
    - Kind: RULE (no new words). Status: PLAUSIBLE (the record's measure).

### Point 128 · PAGE TRUTH (and 128b, the campaign-time party lines)
Sources: the chair's `docs/chair/2026-11-30/page-truth/RULINGS-128.md` (read whole); the line's `docs/chair/2026-11-30/page-truth/OWNER-VETO-128b.md` (read whole) and `UNIT-PROOFS.md` (sampled); rulings 128-S7 to 128-S14 in the fourteenth handoff.

1. **U1, the party clause dropped from crisis hooks** (the rule: where the rest of the line stands, delete the party clause; no new fact):
   - **"The settlement is surrounded. Someone in the leadership is considering terms. Someone else is considering a desperate sortie."** Old: "… The players arrive as this decision is being forced." `src/data/stressTypes.js` :30.
   - **"A grain merchant has stores laid in before the shortage, enough to matter. They will sell, but their price is not money."** Old: "… The players can intervene in how this plays out." `stressTypes.js` :46. Its twin **"Someone here still has food put by, enough to matter. They will sell it, but their price is not money."** :233.
   - **"Something important (a resource, a prisoner, a decision) falls into the contested space between the powers."** Old: "… The players can't avoid taking a side." :66.
   - **"The betrayal had consequences that are still unfolding. The betrayer may still be here."** Old: "… The players know something that could help identify them, …". :88.
   - **"Something is slightly wrong: a decision that doesn't make sense, a face seen in too many places, a piece of information that reached the wrong hands."** Old: "… The players can notice if they pay attention." :98.
   - **"The agents' handler is someone the town trusts"** Old: "…, and the players have already met them". `src/data/historyData.js` :1368.
   - **"Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is {crimeRef}."** Old: "Someone approached the party seeking legitimate authority …". `src/generators/safetyProfile.js` :737 (code slot).
   - **"A guild merchant is paying outsiders for something the guild forbids; the pay is good, and someone else in the guild already knows."** Old: "A guild merchant hired the party, then asked for something the guild forbids; …". `safetyProfile.js` :746.
   - Where: the crisis hooks (Overview, Summary and its copied text, quick guide, Crisis tab, PDF) and Plot Hooks. Births moved C 272 / V 299; the owner's page moved in C 283 / V 324 towns; players' page 0 (UNIT-PROOFS.md).
   - Kind: NEW LINE (re-worded). Status: CONFIRMED (each against the U1 diff and at the tip).
2. **F5, the occupation hook:** **"A resistance cell needs outside help: people who aren't known faces."**, and where a collaborator is cast, then **"The occupation's local collaborators include {holder}."**
   - Old: "… The occupation's local collaborators include someone the players will recognise." (U1's first draft "…someone everyone here knows" was refused as a new fact).
   - Where: an occupied town's crisis hook. Of the 21 occupied births of C and V, 6 print the second sentence; 15 omit it.
   - A town saved before this point keeps its stored hook as the line printed it (15 stored no-cast towns keep "…someone the players will recognise.", 128-S10 (2), 128-S14 (5)).
   - Kind: NEW LINE. Source: `src/data/stressTypes.js` :56 and `OCCUPIED_COLLABORATOR_SENTENCE` :272. Status: CONFIRMED.
3. **F5, the succession hook:** **"The would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right."**
   - Old: "The would-be successors have each approached the players for support, each believing …".
   - Kind: NEW LINE. Source: `src/data/stressTypes.js` :121. Status: CONFIRMED.
4. **DS-POW-6, the party clause dropped:** **"Some officials of the {seat} at {settlement} have an understanding with {faction}, and each owes it something different."**
   - Old: "…, and each owes it something different; every one of them is a thread the party can pull."
   - Where: the owner's Systems/Power tab and the PDF; 61 of the 1,800 towns. Drawn at print, so a saved town prints the new form too.
   - Kind: NEW LINE. Source: `src/data/dossierStateProse/power.generated.js` :3901. Status: CONFIRMED.
5. **128b, the 12 tradition hooks (T1 to T12)**, as printed (`{name}` is the rite, `{town}` the town):
   - T1 **"{name} failed badly this year, and the townsfolk are looking for someone to blame."** (:84)
   - T2 **"The failure of {name} has soured the mood in {town}; muttered blame is hardening into sides."** (:85)
   - T3 **"{name} came apart this year. Someone profited from the disgrace, or arranged it."** (:86)
   - T4 **"{town} set aside {name} this year, and the older folk call it an ill omen."** (:90)
   - T5 **"The setting-aside of {name} has emboldened those who always resented it and alarmed those who need it kept."** (:92)
   - T6 **"{name} was a triumph this year, and {town} is thick with visitors, coin, and the cut-purses who follow both."** (:96)
   - T7 **"The triumph of {name} has made {town} the envy of its neighbours; someone means to spoil it."** (:97)
   - T8 **"{name} was traded away under the overlord and now survives only in secret."** (:102)
   - T9 **"The banned rite of {name} is still kept behind closed doors in {town}, and word of it has reached the wrong ears."** (:103)
   - T10 **"{name} has returned to {town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted."** (:109)
   - T11 **"{name}, brought by newcomers, has taken root in {town}, and it chafes against the older custom."** (:114)
   - T12 **"The settlers' rite of {name} has grown too large for the old families of {town} to ignore."** (:115)
   - Old: each line with its party clause (the old texts are in the line's `INBOX-128b-WORDING.md`, not read here).
   - Where: a lit town's tradition plot hook after a keeping. Births moved 0; every page at birth moved 0.
   - Kind: NEW LINE (re-worded). Source: `src/data/traditionProse.js :: TRAD_HOOKS`, lines as given. Status: CONFIRMED (the slot-free stretches).
6. **128b, the 15 faction seeds (F1 to F15)**, as printed (`src/domain/events/factionResponses.js`, `hookSeed`):
   - F1 **"A junior factor is offering a fast-money proposition involving 'reorganized' goods."** (:121)
   - F2 **"A young acolyte is begging for someone to escort relief carts past hostile checkpoints."** (:230)
   - F3 **"A cleric is quietly offering evidence of similar corruption inside the temple itself."** (:271; amended by the chair)
   - F4 **"A captain is offering gold to whoever identifies the one who set the fire: accuracy not strictly required."** (:351)
   - F5 **"A rookie watch member is begging for help. They have evidence pointing higher up than anyone wants to look."** (:374)
   - F6 **"A wrongly-accused merchant is offering a fortune to whoever clears their name before the watch makes the charge stick."** (:385)
   - F7 **"A refugee family is offering shelter in exchange for help getting past the watch checkpoint."** (:400)
   - F8 **"The captain is offering a contract: track the raiders to their hideout."** (:415)
   - F9 **"A senior officer wants the new captain's background looked into."** (:434)
   - F10 **"A shop owner who used to be untouchable will pay anything for protection."** (:485)
   - F11 **"A cell leader is offering a cut to whoever silences a witness who saw too much during the granary fire."** (:493)
   - F12 **"A guild fixer is offering impossible coin for someone to escort a caravan along the secret route."** (:508)
   - F13 **"A guild contact is looking for someone to make sure a specific candidate becomes the next watch captain."** (:524; amended by the chair)
   - F14 **"A refugee elder is looking for help to free a young relative from the guild's grip."** (:532)
   - F15 **"Two guild houses are now openly bidding for anyone willing to source a substitute supply."** (:151; old "…bidding for any party willing to source a substitute supply.")
   - Where: past birth only: the event composer's preview and the PDF's Timeline.
   - Kind: NEW LINE (re-worded). 27 wordings in all with T1 to T12. Status: CONFIRMED (each in full; F9 and F14 are written with an escaped apostrophe in the source).
7. **The frozen card's export button: "Export this settlement as a PDF, yours to keep even while frozen."**
   - Old: the same words without the full stop. Two longer drafts (one naming "your own traditions as they are today") were accepted and then withdrawn (128-S9, 128-S14 (1)).
   - Where: the export button's title (tooltip) on a frozen settlement's card.
   - Kind: LABEL. Source: `src/components/settlements/SettlementCard.jsx` :513. Status: CONFIRMED.
8. **The Timeline Packet's description: "Lean recap: cover, current state, the timeline, and your own traditions where the town has none of its own. For reviewing what changed."**
   - Old: "Lean recap: cover, current state, timeline only. For reviewing what changed."
   - Where: the PDF export picker.
   - Kind: LABEL. Source: `src/pdf/variants.js :: PDF_VARIANTS.timeline_packet.description` :105. Status: CONFIRMED.
9. **U3, a DM's own rite has no season line.** A DM's rite no longer prints "Kept in …" (e.g. "Kept in Harvest, the eighth week."), since its form holds no date.
   - Where: the Traditions tab, the session view and the PDF. A generated rite is unchanged.
   - Kind: WORD taken away. Source: `src/domain/traditions/shownTraditions.js :: calendarLineOf` :138-140 (the line form, :42); RULINGS-128.md 06:42 (a). Status: CONFIRMED (the line form; the case is the record's).
10. **U3 and F6, where a DM's own rites print:** the session view lists them under the existing category word **"Traditions"** (no new words); an unlit town's PDF prints only the DM's rites; every owner export variant prints them, a players' variant none.
    - Kind: RULE. Source: `src/components/session/SessionMode.jsx` :198-205; `schema/custom-content.manifest.json` :1551. Status: CONFIRMED.
11. **U2, the players' trust grade** follows the players' own page (a head's house that is veiled no longer counts against it). The players' page moved in C 755 / V 705 towns; no words change.
    - Kind: RULE. Status: PLAUSIBLE (the record's measure, UNIT-PROOFS.md).
12. **U4, a "How they deal" line is never held by two people of one town** (before: C 84, V 65 towns). Births moved C 70 / V 54.
    - Kind: RULE. Status: PLAUSIBLE (the record's measure).
13. **Kept by decision (the owner deferred it to the chair):** the arrival scenes stay in the second person ("…sees your group, and is gone."), as a block to read aloud.
    - Kind: RULE (no change). Source: `src/data/narrativeData.js` :207. Status: CONFIRMED.

### Point 129 · THE SEED'S CUT
Sources: the line's `docs/chair/2026-12-01/fourteenth/seed-cut/OWNER-VETO-129.md` (read whole) and `TIP-129.md` (read whole); decisions SEED-3 and 129-S14 in the fourteenth handoff. The owner's rule of 2026-12-01: no seed shown to anyone, and no way to type or pass one in to generate.

1. **"Surprise me rerolls every unpinned knob. Kept knobs hold."**
   - Old: "Surprise me rerolls the seed and every unpinned knob. Kept knobs hold. Same seed always rebuilds the same realm."
   - Where: the realm's Surprise-me hint. Kind: LABEL.
   - Source: `src/components/instant/InstantWorldEntry.jsx` :199. Status: CONFIRMED (the old words are gone).
2. **The realm's "Seed" knob is gone.** Kind: WORD taken away (a control). Source: TIP-129.md U3; at 08bbea4e7 `InstantWorldEntry.jsx` :206 held `<Knob label="Seed" …>`. Status: CONFIRMED (absent at the tip).
3. **The exact-seed card is gone:** its field, **"Forge seed"**, **"Current draft seed"** and Copy.
   - Where: the generate page's configuration panel. Kind: WORD taken away.
   - Source: at 08bbea4e7 `src/components/generate/LayeredConfigurationPanel.jsx` :187, :194; absent at the tip. Status: CONFIRMED.
4. **A new realm's default name: "Instant Realm"**; a stored default prints plain, as "Instant Realm".
   - Old: a default name that held the seed (the record gives it by message only).
   - Where: the realm's name on every owner surface; the Library card's "name · world" line.
   - Kind: LABEL. Source: `src/lib/instantWorld/composeInstantWorld.js` :274; `src/domain/display/realmName.js :: realmNameOf`. Status: CONFIRMED.
5. **"Tell us what you were looking at, and send it from the feedback button inside that town."**
   - Old: "Include the world seed and what you were looking at, if you can. The seed is the world, bit for bit, so a seed lets us stand exactly where you stood."
   - Where: the Bounty page. Kind: NEW LINE (decision SEED-3).
   - Source: `src/components/legal/BountyPage.jsx` :44. Status: CONFIRMED.
6. **Terms: "Shared surfaces show a sanitized, public projection: the generation seed and private configuration are not shown on them."**
   - Old: "… are never exposed on them."
   - Kind: NEW LINE (129-S14, on the owner's deferral). Source: `src/components/legal/TermsPage.jsx` :95-96. Status: CONFIRMED (across a line break).
7. **Privacy: "Generation seeds and private configuration are not shown on shared or gallery pages."**
   - Old: "… are never exposed on shared or gallery surfaces."
   - Kind: NEW LINE. Source: `src/components/legal/PrivacyPage.jsx` :34-35. Status: CONFIRMED (across a line break).
8. **Covenant, "No lock-in": "The simulation is deterministic: a saved world rebuilds the same way, every time."** (the rest of the paragraph stands)
   - Old: "The simulation is deterministic: the same seed makes the same world, everywhere."
   - Kind: NEW LINE. Source: `src/components/legal/CovenantPage.jsx` :55. Status: CONFIRMED.
9. **The `/world/` page ("Shared World") is retired,** with its share card.
   - Kind: a page taken away. Source: TIP-129.md U5; at 08bbea4e7 `src/lib/routes.js` :122. Status: CONFIRMED (no `/world` route at the tip).
10. **No seed is shown:** the Provenance seed chip and the other display sites (D1 to D9, F1 in the record) show none.
    - Kind: WORD taken away. Source: TIP-129.md U1 and U3; held by `tests/lint/seedNeverRendered.walker.test.js`. Status: PLAUSIBLE (the record's list; each site not grepped one by one).
11. **A person's own export files carry no seed.**
    - Where: the account export and the structured export. An older file's version-history snapshots now import without their seed (what an honest DM loses is listed in OWNER-VETO-129.md).
    - Kind: RULE. Source: `src/lib/exportSeedStrip.js`. Status: CONFIRMED (the file).
12. **Left untouched, for the owner** (each promises determinism; none shows or asks for a seed), re-grepped at the tip:
    - "Same seed, same town. Every time." `src/copy/landing.js` :126.
    - "The same seed yields the same world, every time, so the town you prepped last week is byte-for-byte the town at the table tonight." `src/components/howto/AboutManifesto.jsx` :129 (across a line break).
    - "The same seed can never yield a different world." `AboutManifesto.jsx` :235.
    - "Your seed, your constraints, and the prior state feed one deterministic tick." `AboutManifesto.jsx` :275.
    - "… the same seed always yields the same result." `src/components/howto/aboutSchematics.jsx` :77.
    - "Same seed, same world. No re-roll behind your back." `src/components/howto/ForgeExactDemo.jsx` :73.
    - "… reproducible from its seed, and saved." `src/components/about/CompareSection.jsx` :81.
    - "Same seed, same world, forever" and "The same seed always builds the same place, down to the last street, so what you share is exactly what the table gets." `src/data/roadmapLedger.js` :45, :47.
    - "Your same seed still builds the same world once service returns." `public/status.html` :172.
    - "Same seed → the same town, forever." `public/landing-maps/k4-exhibit/index.html` (written `&rarr;`).
    - "Latent pantheon in every seed" and "Every settlement is generated with gods already latent in its seed, identical for every account. Tier never touches generation." `src/copy/deityAuthoring.js` :105-106.
    - "Forging a settlement from a seed." `public/status.html` :125.
    - "Unsaved sample settlement · same seed before and after" `src/components/contentStudio/ContentSampleReceipt.jsx` :208.
    - "Pick a config signature to see the output spread across seeds." (staff only) `src/components/admin/AdminTrendsPanel.jsx` :397.
    - Kind: RULE (no change; listed for his veto). Status: CONFIRMED (all found).
13. **Outside the product:** `docs/CREATOR_KIT.md` §1 and §2 drop the paste-a-seed promise (a maker's document; in OWNER-VETO-129.md). Kind: NEW LINE (a document, not a page). Status: PLAUSIBLE (outside `src`, not grepped).

### Point 130 · SEC-BUILD (security)
Sources: the fourteenth handoff (searched); the line's `docs/chair/2026-12-01/fourteenth/sec-build/TIP-130.md` (read whole). Point 130 changes nothing under `src/` (checked by `git log` on its commits). **What it now guarantees:**

1. **Only staff can feature or curate gallery work.** A visitor or a signed-in non-staff user is refused. Kind: RULE. Status: PLAUSIBLE (the record's tests; database rules are not in `src`).
2. **Gallery comments, votes, reactions and reports, and a founder seat, change only through the product's own actions.** Adding, listing, reporting and deleting a comment work as before. Kind: RULE. Status: PLAUSIBLE.
3. **Uploaded images (gallery, map backdrops, avatars) stay public at their links, and each account can add, replace or remove only its own.** Kind: RULE. Status: PLAUSIBLE.
4. **A support ticket starts as a new ticket** (status new, normal priority, unassigned), its owner can still read it, only staff change its status, and the pages' tickets keep consecutive numbers. Kind: RULE. Status: PLAUSIBLE.
5. **AI generation is charged fairly:** a repeat of a request already made is refused before any charge and nothing is generated; a run that delivered nothing is refunded, once; a run that delivered some text is charged.
   - For the owner's list (TIP-130.md): a user whose connection drops after some text has been sent now pays, and today's page keeps none of it; during a database hiccup a user who retries can be charged twice.
   - Kind: RULE. Status: PLAUSIBLE (the record's tests; the edge function was run under a Node shim, not Deno).
6. **Two new server messages** (printed by the narrative function on a refused repeat; no page sends a request key today, so no page shows them yet):
   - **"This request is already being generated or has finished. No credits were charged for this attempt."**
   - **"This request key was already used for a different request. No credits were charged."**
   - Old: new. Kind: NEW LINE (error message).
   - Source: `supabase/functions/generate-narrative/requestFingerprint.ts :: repeatRefusal` :23-27. Status: CONFIRMED.
7. **"Narration failed."** keeps its words; a paid daily-life run that already delivered its paragraphs now says it was not refunded. Kind: RULE (no new words). Source: `supabase/functions/generate-narrative/index.ts` :1618. Status: CONFIRMED.
8. **The ledger cure** (pull request #76, merged into master on 2026-12-02 at the owner's word; the line carries its own copy). It has no point number of its own and is listed here because the slice names its rulings. **A shared page shows nothing of a house, role or lever the owner hid, and nothing of the owner's editing history; the owner's own page is unchanged.** On a shared page no section prints empty or as "(0)".
   - Kind: RULE. Source: the chair's `docs/chair/2026-11-30/ledger-leak-rebuild/RULINGS.md` 06:11 and 06:42. Status: PLAUSIBLE (the record's measure over 272 and 50 towns; not grepped).

---

---

## The close (the fifteenth chair, 2026-12-04): CL, U and AR units

**What this part covers.** The fifteenth chair's close is recorded as units, not numbered points. CL-1 to CL-3 and the
U-units are CLOSE 2's. AR-1 to AR-25 are rulings on the stops the two acceptance reads found. Each unit below gives the old
and new forms as the record states them; whether it is BUILT (with its commit) or IN WORK, as of the record; and a Status.

**The trees.**
- THE LINE: `/home/user/line` at 691ea8fdf4. This is the tip of `lane/close-2026-12-02`, and it is AR-2's build.
- The cure branches are not yet joined to the line. Each unit built on one is marked **BUILT ON `<branch>` at `<sha>`, NOT
  YET ON THE LINE**, and its words were grepped on that branch with `git grep -F … origin/<branch> -- src`. The branch tips
  read were: `lane/headlines-2026-12-04` 3032ef30c8, `lane/faith-cure-2026-12-04` f9d4f55c9a, `lane/pdf-cure-2026-12-04`
  46a043cbf6, `lane/page-cure-2026-12-04` bc449d37b7. `git merge-base` shows that none of them is an ancestor of the line.

**Status words.**
- **CONFIRMED (on the line)**: the new words, or the new rule's code, were found by grep at 691ea8fdf4.
- **CONFIRMED ON THE BRANCH**: found on the seat's branch. I also checked that the line still holds the OLD words.
- **IN WORK**: ruled but not built, as of the record. There is nothing new to grep.

**Sources.**
- THE HANDOFF: `/home/user/chair/docs/chair/2026-12-04/fifteenth/CHAIR-HANDOFF-FIFTEENTH.md`, cited as `H:<line>`.
- The STATE files: `docs/chair/2026-12-04/fifteenth/<seat>/STATE.md`, each read on its own branch.
- **The HEADLINES veto table is final**: `headlines/STATE.md`, section "THE VETO-LIST TABLE".

**Slots.**
- `{settlement}` is written exactly as it appears in the prose files.
- `{X}`, `{n}`, `{town}` and `{label}` stand for code slots (`${…}`) in JavaScript.

---

### Unit CL-1 · THE SEVEN HELD REGISTER ROWS MOVE WITH THEIR CODE (CLOSE 2's U1)
No wording. Seven rows in three test registers now point at the file their code moved to. Each register's count is
unchanged and no new presumption was admitted (H:47-51, H:97-101).
- BUILT: commits 81fe21134, b19ee5956, 87285597c, 02f1eef4b and e38b53f9e. STATE at cead7ba52.
- Status: on the line (cead7ba525 is an ancestor of 691ea8fdf4). Source: `close2/STATE.md` § U1.

### Unit CL-2 · A SECURITY CURE ON THE PUBLIC READ PATH
No wording. What it guarantees, in the record's terms (H:106-110):
- What the product hides stays hidden in whatever a shared page is served, the game master's own words included.
- The server and the app's own copy of the same rule agree on this.
- BUILT: f2a243c71 on `lane/close-2026-12-02`. Status: on the line (an ancestor of 691ea8fdf4).
- By the builder's account, the security suite passed whole and a rehearsal of the database changes gave equal results on
  both paths. The independent reader's verdict on this unit ("DELTA CL-2") is still owed as of the record (H:602-603,
  H:940).

### Unit CL-3 · EVERY STEP OF THE PENDING DATABASE CHAIN KEEPS THE PUBLIC GUARANTEE
No wording. Guarantee (H:296-301, H:791-801): the protection that production's current database version gives shared
pages holds at every intermediate step of the unapplied chain 205..214, not only at the last one.
- BUILT: 899ce2795 ("CLOSE2 CL-2+CL-3") on `lane/close-2026-12-02`. Status: on the line (an ancestor of 691ea8fdf4).
- A standing test was added under `tests/security`.
- The reader's verdict ("DELTA CL-3") is still owed as of the record (H:803, H:940).

### Unit U1 · CL-1
See CL-1 above (H:77: "U1: CL-1").

### Unit U2 · THE PLAN AND DRY RUN OF EVERY STORED FIGURE'S DOOR
No wording. This is the plan and a scratch-only dry run of how each stored figure will be updated:
- the 60 red tests classed;
- their order;
- before and after, with causes;
- the two rows that stop by their own text;
- the sizes;
- `close2/DOORS-PLAN.md` and `close2/tools/doors.sh` (H:77).

Status: **IN WORK**. "door notes gathered (three read-only readers); dry run not started" (`close2/STATE.md` § U2).

### Unit U3 · HOLD FOR RULINGS AND THE WORD FOR THE REAL RUN
No wording. Status: **NOT STARTED** (H:77).

### Unit AR-1 · ON A PLAYERS' PAGE, NO SENTENCE NAMES A SEAT-HOLDER THE PAGE'S OWN SEAT ROW DOES NOT SHOW
1. **No new words. The rule is security-adjacent and is given here as a guarantee only:** on a players' page, every
   sentence that names who holds a seat, an office or a membership agrees with that page's seat row and people list, and
   names no holder the page hides (H:117-119).
   - Old: a players' page whose paragraph and seat row disagreed (ACCEPT A stop 1, a page that contradicts itself).
   - Where: players' page, Systems › Power, and one sibling note on the Defense tab.
   - How often, over 700 births a set (H:856-857):
     - 24 → 0 at the Create page's dials;
     - 119 → 0 with the criminal slider raised;
     - 0 → 0 with fixed sliders.
   - The owner's records are byte-equal in 700 of 700.
   - Kind: RULE (a sentence withheld or brought into agreement; no new words).
   - Source: `page-cure/STATE.md` § AR-1. Stored leaves moved (players' prose only): the governance paragraph in 25 + 124
     + 0 towns, the ring note in 17 + 39 + 4 towns.
   - **BUILT ON `lane/page-cure-2026-12-04` at bc449d37b, NOT YET ON THE LINE.**
   - Status: no words to grep. The reader's verdict ("DELTA AR-1") is still owed as of the record (H:862-865).

### Unit AR-2 · THE RESILIENCE EXPORT RISK AND DRIVER COUNT THE EXPORTS AS THE PAGE PRINTS THEM
1. **"Single-export dependency"** (an existing risk)
   - Old: printed by the record's export list. For example, a thorp whose only recorded export is "Transit trade" printed
     it, while its own Economics said "EXPORTS None significant" (ACCEPT A stop 2, H:127-129).
   - New: it prints only where the page prints exactly one export.
   - How often, of 600 births (`close2/STATE.md` § AR-2): it leaves 9 towns and joins 8.
   - Where: the owner's page (system-state bar, Resilience) and the PDF's State snapshot.
   - Kind: RULE (no new words).
2. **"Diversified exports ({n})"** (an existing driver; `{n}` is a code slot)
   - Old: `{n}` was the record's count. It was wrong in 287 of the 408 towns that print the driver.
   - New: `{n}` is the printed count. Of 600, it leaves 23 towns and is recounted in 264 (H:925, `close2/STATE.md`).
   - Where: the same two places. Kind: RULE (a figure recounted).
   - Sources (at 691ea8fdf4):
     - `src/domain/display/systemStateLinesShown.js :: dimensionLinesShown` (:29), the one reader of both print sites,
       used at `src/components/settlement/SystemStateBar.jsx`:94 and `src/pdf/sections/SystemStateSnapshot.jsx`:168;
     - the words at `src/domain/state/deriveSystemState.js`:79 and :81.
   - BUILT: 691ea8fdf (cure commit e37429213). **Status: CONFIRMED (on the line).**
   - Named and NOT cured here: NL-5.

### Unit AR-3 · "CRIMINAL OPPORTUNITY — CONTAINED" BESIDE "CRIME HERE IS COMMON"
1. Old: the players' page grades **"Criminal opportunity — Contained"** under Summary › Foundations, while its Defense tab
   says "Unsafe" and "Crime here is common, and nobody pretends otherwise." (ACCEPT B stop 1; production prints the same
   pair, H:134-144).
   - New: none yet. The unit is to measure every Foundations row over 600 births and propose at least three shapes. Nothing
     is built before the chair rules. Whether to cure it in this release or carry it as a named limit is the chair's open
     choice (said to the owner).
   - Status: **IN WORK** (PAGE-CURE's queue, last; H:936).
   - The old words exist: `src/data/safetyDescLines.js`:135.

### Unit AR-4 · ON A PLAYERS' PAGE, NO LABEL TELLS WHAT THE PAGE WITHHOLDS
1. **Guarantee only (rule 1):** on a players' page, no printed label (card, power label, chip, heading, count or PDF line)
   tells the category of a person or a power whose role, house or nature that page withholds. The owner's page stays
   byte-equal (H:148-153).
   - The powers half was ruled at 19:39 (H:871-876):
     - the chip beside a power on the players' page shows nothing the page withholds;
     - withholding the chip outright was refused;
     - the changed chips are to be counted old → new for the veto list.
   - Status: **IN WORK** (PAGE-CURE, H:936). No words yet.

### Unit AR-5 · THE WALL NOTE BESIDE A WALL WITH NO PROPER GATE
1. Old: **"The walls keep most trouble outside."** printed beside "{settlement} has a wall but no proper gate in it:
   people come and go by gaps everyone knows …", on the owner's and the players' page alike (Systems › Defense). This is
   new on the release (ACCEPT A stop 3, H:154-160).
   - New: the Safe band's wall note follows the same fact the Very-safe band's earlier cure reads. No new words.
   - Status: **IN WORK** (CLOSE 2's queue, H:935).
   - The old words are at `src/generators/safetyProfile.js`:324 and `src/data/dossierStateProse/defense.generated.js`:5259.

### Unit AR-6 · THE PDF'S "INTERNAL SECURITY" LINE NAMES ITS MEASURE
1. Old: the PDF's THREAT ASSESSMENT prints "Internal Security Weak" and, on the next line, **"Internal security: Safe.
   No court and no gaol; …"**: two measures under one name. Production does the same, in all 10 towns (H:162-168).
   - New: the second line's lead-in names the measure it prints, in the word the product already uses for that grade. No
     new vocabulary. The changed lead-in is NAMED FOR THE VETO LIST once built.
   - Status: **IN WORK** (CLOSE 2). The old lead-in is at `src/domain/display/threatAssessment.js`:336.

### Unit AR-7 · "MONEY IS ALREADY SHORT" IN A WELL-OFF TOWN
1. Old: **"Money is already short; a long crisis would empty the reserves."** printed in the PDF's Defense chapter (Economic
   Survival) for a Prosperous thorp, a page after "The thorp is well off …". In 3 of 10 towns this is worse than
   production (H:169-174, H:375).
   - New: the line asks the one reader the owner's Defense tab uses for its prosperity-aware line. No new words named.
   - Status: **IN WORK** (CLOSE 2). The old words are at `src/domain/display/threatAssessment.js`:378.

### Unit AR-8 · ANOTHER CULTURE'S WORSHIP WORDS PRINTED AS THE TOWN'S OWN (FAITH-CURE)
Where: the owner's Faith tab and the PDF's state-prose chapter (pool DS-FTH-4, "temple ground").
How often (`faithcure/STATE.md` § AR-8):
- the line prints in 73 of 600 towns at defaults and in 229 of 600 with religion high;
- a church, pulpit or crusader word in it falls from 51 and 128 towns to 0 and 0;
- 0 births moved.

Kind: TWIN (the same line in neutral words, for every town).
Source: `src/data/dossierStateProse/warFaith.generated.js` on the branch.
Status for every row below: **BUILT ON `lane/faith-cure-2026-12-04` at 6c83c5c29, NOT YET ON THE LINE; CONFIRMED ON THE
BRANCH.** The line still holds the old forms; for example, "armed men who call themselves crusaders" is in
warFaith.generated.js at the tip.

1. **"In {settlement} the temple has the garrison at its side: soldiers keep the feast days, priests stand at the musters,
   and an offence against the faith is answered by armed men sworn to defend it."**
   - Old: "In {settlement} the church has the garrison at its side: … answered by armed men who call themselves crusaders."
   - Source: :6495.
2. **"Soldiers in {settlement} keep the faith's feast days as if under holy vows, and the priests' word carries the weight
   of the garrison behind it."**
   - Old: "… keep the faith's feast days like crusaders, …". Source: :6507.
3. **"The temple in {settlement} hunts heresy openly: anyone suspected of working magic against the faith is denounced at
   the rites and handed to the authorities."**
   - Old: "The church in {settlement} hunts heresy openly: … denounced from the pulpit …". Source: :6520.
4. **"The temple in {settlement} watches for heresy: …"** (the rest unchanged)
   - Old: "The church in {settlement} watches for heresy: …". Source: :6532.
5. **"The temple in {settlement} preaches that magic is heresy …"** (the rest unchanged)
   - Old: "The church in {settlement} preaches …". Source: :6579.
6. **"Magic is called heresy at {settlement}'s rites, and …"** (the rest unchanged)
   - Old: "… from {settlement}'s pulpit, …". Source: :6591.
7. **"… The temple and the town's thieves share what their faith pays."**
   - Old: "… The church and the town's thieves …". Source: :6648.
8. **"… the temple blesses the mages' work, …"**
   - Old: "… the church blesses the mages' work, …". Source: :6662.
9. **"The faith and the town's other powers"** (the PDF section heading)
   - Old: "The church and the town's other powers".
   - Kind: HEADING. Source: `src/pdf/primitives/StateProse.jsx`:127 (`'faith.templeGround'`). The line still holds the old
     heading at :127.

### Unit AR-8b · NO LINE STATING THAT MAGIC IS WORKED, IN A TOWN WITHOUT MAGIC
1. No new words.
   - The 8 DS-FTH-4 variants that state magic is worked are no longer drawn with magic off: hunted v2 and v4; preached v1 to
     v4; mageTheocracy v1 and v2. The 4 suspicion-only lines stay.
   - Proof on one town's record, 400 draws a band (`faithcure/STATE.md` § AR-8b):
     - magic off: 154 → 0 (hunted), 328 → 0 (preached);
     - magic on: 400 of 400 draws identical.
   - Under magic off the "preached" band keeps one line: "A newcomer … soon hears that the faithful count magic a heresy…"
     (ruled acceptable, H:744-746).
   - Kind: RULE (lines withheld).
   - **BUILT ON `lane/faith-cure-2026-12-04` at 7e3ed3dd9, NOT YET ON THE LINE.** The commit touches
     `warFaith.generated.js` and adds `tests/domain/faithGroundMagicGate.test.js`. No words to grep.

### Unit AR-8c · THE REST OF THE WAR-AND-FAITH DOCUMENT
1. Old: **"{settlement} keeps no muster lists and no parish books: …"** (DS-WAR-3, the War tab). Found on the line at
   `src/data/dossierStateProse/warFaith.generated.js`:2444.
   - New: every pool of that document is walked and cured the same way as AR-8 (H:672-673). No new words in the record yet.
   - Status: **IN WORK** (FAITH-CURE, H:937).

### Unit AR-9 · "CRIME WELL-SUPPRESSED" BESIDE A TOWN RUN BY CRIMINALS
1. Old: the PDF's volatility driver **"Crime well-suppressed"** printed beside "{settlement} is run by criminals in all but
   name" (ACCEPT A stop 6, H:215-220).
   - New: the driver is withheld when the governing power is criminal or the Criminal-opportunity grade is Elevated or
     higher. No new words.
   - Status: **IN WORK** (CLOSE 2). The old words are at `src/domain/state/deriveSystemState.js`:231.

### Unit AR-10 (with AR-10a, AR-10c) · A HEADLINE CALLING A PRESENT HERESY HUNT PAST
1. Old: the landing headline says **"There is a wariness in how people here speak of doctrine. The {name} made it dangerous
   to be too certain out loud, and the habit of caution has outlived the danger that taught it"** (`{name}` is a code
   slot), while the Faith tab says heresy is hunted openly now (ACCEPT B stop 3).
   - New: that headline row is not drawn when the present faith reads as a heresy hunt. The words are unchanged.
   - How often: 6 of 600 births with religion high; 0 of 600 at defaults (H:355-356).
   - AR-10a: one fact atom is granted to read the heresy stance. Its three pins were granted at 19:20 (H:771-780).
   - Kind: RULE (a line withheld). Status: **IN WORK** (FAITH-CURE).
   - The old words are at `src/generators/narrativeText.js`:539.
2. AR-10c: **"The {event} ended, but the habits of occupation never fully left: …"** (`{name}` code slot,
   `src/generators/narrativeText.js`:400) gets the same exclusion for a town occupied now, if the atom exists and it is one
   declared line (H:677-678). Status: **IN WORK**.

### Unit AR-11 · THE OVERVIEW'S "NO CRISIS ON ITS HANDS" (HEADLINES; the final table)
1. **"{label}. {town}, a {tier} of {n}."** (with no place: **"{label}."**; the viability tail unchanged)
   - Old: "{label}. {town}, a {tier} of {n}, has no crisis on its hands this season." For example, "Poor. Kashikund, a
     hamlet of 93, has no crisis on its hands this season." → "Poor. Kashikund, a hamlet of 93."
   - Where: the PDF's Overview chapter head. The clause is withheld in every town; it was denied by its own section in 411
     of 616.
   - Kind: WORD taken away (a clause withheld).
   - Source: `src/pdf/lib/headlines.js :: overviewHeadline` on the branch, about :179-184 (the line keeps the old clause at
     :172).
   - **BUILT ON `lane/headlines-2026-12-04` at b19ab42f2, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH** (the clause is
     gone from the code; only its comment remains).

### Unit AR-12 · THE ECONOMICS HEAD CLAIMS NO SHARE FROM THE TOP EXPORT (HEADLINES)
1. **"Its top export is {X}"**, in all four rows of `ECONOMICS_HEADLINES` (ids kept). Each row's old form:
   - trade: "Most of what it sells is {X}";
   - local: "Its people make their living from {X}";
   - official: "Its income rests on {X}";
   - traveller: "What goes out of here is mostly {X}".
   - Where: the PDF's Economics chapter head. It was denied in 553 of the 557 of 616 that state a share.
   - The cover's own words are "Top export: {X}" (`src/pdf/sections/Cover.jsx`:265).
   - Kind: NEW LINE (four rows made one).
   - Source: `src/pdf/lib/headlines.js` :88, :90, :92, :94 on the branch. The line keeps the four old rows at :81-87.
   - **BUILT ON `lane/headlines-2026-12-04` at 95a237b7d, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-13 (with AR-13b, AR-13c) · THE SEAT-HOLDER TOLD IT STANDS OUTSIDE THE SEAT (FAITH-CURE)
1. **No new words.**
   - Old: on the card of the power that holds the governing seat, **"Magical practitioners outside the seat hold no office
     of their own; their influence is advisory and transactional."** (and the base advisory line). Found on the line at
     `src/generators/power/claimStanding.js`:85.
   - New: neither line prints on the holder's own card. It stays on every non-holder.
   - How often: 10 → 0 of 600 (Create defaults) and 48 → 0 of 600 (magic 75-95). Births moved: exactly those (H:912).
   - Where: the Power tab's power cards, on the owner's and the players' page.
   - Kind: RULE (a line withheld).
   - **BUILT ON `lane/faith-cure-2026-12-04` at f9d4f55c9, NOT YET ON THE LINE.** The cure is confirmed on the branch
     (`claimStanding.js`:21, :226, "FAITH-CURE AR-13").
2. AR-13b:
   - Ruled that "Mages govern…" stays, because its premise is the head (H:913).
   - Where none of the holder's members sits on the roster, the standing line keeps only the variants that claim no
     sitting. No new sentence. Towns that move: at least 12 and 13 of 600.
   - Status: **IN WORK**.
3. AR-13c: the holder's card also carries other "little say" lines ("at the margins", "little say", "carry little weight";
   create 42, arcane 36). These are to be withheld on the holder's own card. Status: **IN WORK** (H:914).

### Unit AR-14 (with AR-14b, AR-14c) · THE PDF SELLS WHAT IT SAYS IS ABANDONED (PDF-CURE)
1. **"{service} (Abandoned: a failed venture.)"** and **"{service} (Failing: a failed venture.)"** (the pill's
   "Name (mark)" form; `{service}` is a code slot)
   - Old: the pill printed bare. For example, "Fired brick" → "Fired brick (Abandoned: a failed venture.)".
   - Where: the PDF's Services section.
   - How often: 10 of 600 PDFs listed a marked row as plain buyable:
     - "Abandoned" in 4 rows in 3 towns;
     - "Failing" in 9 rows in 7 towns.
   - Kind: MARK (on the PDF pill; the marks' words already print on the owner's page).
   - Source: `src/pdf/sections/Services.jsx`:223 on the branch; the marks at `src/domain/facts/supplyStory.js`:487.
2. **"{n} buyable across {k} categories"** (an existing form; the figure now leaves out Abandoned rows)
   - Old figure counted every row. For example, Novoichi "34 buyable across 8 categories" → "32 buyable across 8
     categories" (H:647).
   - Kind: RULE (a figure recounted). Source: `Services.jsx`:96 on the branch; the line's is at :73.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at ac50831f5, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**
3. AR-14c: each category card's **"{n} options"** counts only buyable rows. A card left with none prints "0 options" over
   its marked rows; no wording is added (H:784-786).
   - Kind: RULE. Source: `Services.jsx`:190-196.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at 89b205508, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**
4. AR-14b: in 3 towns of 610, an abandoned house is the only house of a chain that prints as live and exporting.
   - Ruled: in the shared chain reader, an abandoned venture house leaves the chain's houses. A chain left with no house
     prints the venture's mark, with no running state, no export and no outputs.
   - Condition: measured before the build (H:905-906).
   - Status: **IN WORK** ("measured and proposed (nothing built)", `pdfcure/STATE.md`).

### Unit AR-15 (with AR-15b) · "NO HEALER" BESIDE CLERGY CARE; "THOSE WHO WORK MAGIC" WITH NO PRACTITIONER (FAITH-CURE)
1. Old: Daily Life prints **"A visitor who falls sick here will find no healer to call on."** while the Defense tab says
   "Medical Readiness: Clergy care" (ACCEPT A stop 11).
   - New: "sick care" counts as present whenever the Medical Readiness read prints any care. The words are unchanged.
   - Source on the line: `src/data/dailyLife/outsiderImpressions.js`:173 (H8; also H2, H3, H7, H9).
   - Status: **IN WORK**.
2. AR-15b: **"Those who work magic here have more asked of them than they can give."** printed while the Defense chapter
   says "Arcane Support None — No arcane practitioners on the rolls".
   - New: the line needs a practitioner, read through the reader that prints Arcane Support.
   - Source on the line: `outsiderImpressions.js`:210 (G0).
   - Status: **IN WORK** (H:520-524).

### Unit AR-16 (with AR-16b) · THE PDF'S INSTITUTIONS STRIP ALWAYS READ 0 / 0 / 0 (PDF-CURE)
1. **"Total {n} · Categories {n}"**
   - Old: "Total {n} · Categories {n} · Impaired 0 · Degraded 0 · Vulnerable 0". Production does the same.
   - The old strip printed 0 / 0 / 0 in 600 of 600 PDFs. In 323 of those, the owner's tab tags at least one house.
   - Examples: Palaiopetra "Total 35 · Categories 8", Novoichi "Total 24 · Categories 6".
   - Where: the PDF's 06 Institutions strip, every PDF.
   - Kind: LABEL removed (three counts withheld; ruled by the fallback, H:651-653).
   - Source: `src/pdf/sections/Institutions.jsx`:89-94 on the branch. The line still has Impaired, Degraded and Vulnerable
     at :89-99.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at ad376b2b3, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**
2. AR-16b: a test (`tests/pdf/labelLadderParity.test.jsx`) changed by ruling to pin the strip as it now prints. No
   wording. **BUILT at 304d1be7f** on the same branch.

### Unit AR-17 · A WOMAN GIVEN THE MAN'S FORM OF HER TITLE ON THE PLAYERS' PAGE
1. Old: the players' page prints **"Connection: King Fatima al-Umayyad"** where the owner's page prints "Connection: Queen
   Fatima al-Umayyad". This is new on the release: 7 of 10 towns, at least 10 women; production 0 of 10 (H:438-447).
   - New: with no sex in hand, the print never defaults to the man's form. It uses the title's sex-neutral form, or the name
     alone. No new words are named in the record.
   - Status: **IN WORK** (PAGE-CURE, H:936).

### Unit AR-18 · "THE SETTLEMENT FEEDS ITSELF" IN A TOWN THAT IMPORTS (PDF-CURE)
1. **"What is grown here and brought in meets what people eat each day, with nothing spare against a bad year."**
   - Old: "Production and need are in balance. The settlement feeds itself, with nothing spare against a bad year."
     Production does the same in 9 of 10.
   - Where: PDF section 15 (Identity & Daily Life), the level food-balance branch, only when the town imports.
   - How often: 200 of the 218 of 600 that print the level branch. The 18 that import nothing keep the old sentence.
   - Kind: NEW LINE (named for the owner's veto list, H:760-764).
   - Source: `src/pdf/sections/IdentityDailyLife.jsx`:290 on the branch; the line keeps the old sentence at :286.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at e37594de3, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-19 · THE VIABILITY HEAD TAKES THE BAND OF THE VERDICT UNDER IT (HEADLINES)
1. **"Viable: {the verdict line's first clause}."** (with no verdict line: **"Viable."**)
   - Old: "Viable: it feeds itself and needs no outside trade to survive."
   - Examples: "Viable: Novoichi gets through the year." and "Viable: Caercombe feeds itself and pays its own way." The
     clauses come from `src/domain/display/dossierViewModel.js`:323 and :329.
   - Where: the PDF's 11 Viability chapter head. The old line was denied in 206 of the 209 of 616 that printed it.
   - Kind: NEW LINE (built from the verdict).
   - Source: `src/pdf/lib/headlines.js :: viabilityHeadline`:449 on the branch; the line keeps the old line at :390.
   - **BUILT ON `lane/headlines-2026-12-04` at 8f9723517, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-20 · EXPORT POTENTIAL NAMED AS POTENTIAL (HEADLINES)
1. **"Export potential: {X} and {Y}."**
   - Old: "It sends out {X} and {Y}." For example, "It sends out pig iron and iron bars." → "Export potential: pig iron
     and iron bars."
   - Where: the PDF's 08 Resources chapter head. Denied in 207 of 616.
   - Kind: NEW LINE.
   - Source: `src/pdf/lib/headlines.js :: resourcesHeadline`:395 on the branch; the line keeps "It sends out" at :353.
   - **BUILT ON `lane/headlines-2026-12-04` at 22983e98a, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-21 (with AR-21a, b, c, d) · EVERY PDF CHAPTER HEAD HELD TO ITS OWN SECTION (HEADLINES)
- AR-21 itself (32993b1e4) is a standing test, `tests/pdf/headlinesStanding.walker.test.js`. It covers 616 births with 24
  arms, green at 7ed8b6e116. No wording.
- The three red arms and the fourth find were ruled and built as follows. All are **BUILT ON
  `lane/headlines-2026-12-04`, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH**.

1. AR-21a (9137a54f4): **"it grows less food than it eats, and imports make up {share} of the gap"** (existing words)
   - Now banded on the per cent the FOOD SECURITY row prints, not on the raw ratio. 1 of 616.
   - Kind: RULE. Source: `headlines.js`:262 on the branch.
2. AR-21b (e2312b34d): **"{label}: no walls."**
   - Old: "{label}: no walls; {force} is all that stands guard." where more than one force prints. 20 of 616.
   - Kind: WORD taken away. Source: `headlines.js`:316 on the branch; the line's old form is at :292.
3. AR-21c (821c25240): **"Viable: {the verdict line's first clause}."**
   - Old: "Viable, as long as the {n} trade route(s) it depends on stay(s) open." in an isolated town. 6 of 616.
   - Kind: RULE. Source: `headlines.js`:445-449 on the branch.
4. AR-21d (7ed8b6e116): **"{label}: no walls."**
   - Old: "{label}: no walls and no organized force." where any armed group prints (for example, a hedge wizard under
     Arcane Defense). 3 of 616: Prabhagarh, Navabari, Ulaanbuurt.
   - Kind: WORD taken away. Source: `headlines.js`:326 on the branch; the line's old form is at :293.
   - The handoff records it as "ruled" (H:920). The HEADLINES STATE records it built at 7ed8b6e116 (its commit is on the
     branch).

### Unit AR-22 · "WATCH TO POPULATION 0.4" BESIDE "ABOUT ONE FOR EVERY HUNDRED PEOPLE" (PDF-CURE)
1. **"Readiness · Safety · Food resilience {n}"**
   - Old: "Readiness · Safety · Watch to population {n} · Food resilience {n}". For example, Uaxachuitz "Fortress · Unsafe ·
     0.4 · 63" → "Fortress · Unsafe · 63".
   - Where: the PDF's Defense readiness strip. 600 of 600 → 0 of 600. Production prints it too.
   - Kind: LABEL removed (a stat absent).
   - Source: `src/pdf/sections/DefenseSecurity.jsx`:87 on the branch (the row is gone; a comment marks it). The line still
     has `label: 'Watch to population'` at :87.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at 18ac36918, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-23 · "IT LEANS ON MAGIC TO HOLD" ONLY WITH A PRACTITIONER AT THE DEFENCE (HEADLINES)
1. **"… It leans on magic to hold."** (existing words)
   - New: it now prints only where the chapter's Arcane Support row says Present. 150 of 616 lose it.
   - Example: Palaiopetra "Lightly defended: town walls, held by the town watch." with no clause.
   - Where: the PDF's 10 Defense chapter head. Kind: RULE (no new words).
   - Source: `headlines.js`:335 on the branch; the line's unconditional form is at :297.
   - **BUILT ON `lane/headlines-2026-12-04` at 4723032c3, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.**

### Unit AR-24 · MENTORS YOUNGER THAN THE PEOPLE THEY MADE (NL-2 reopened)
1. No wording yet. Measured over 600 births: mentor lines whose teacher is younger by 10 or more years:
   - the release, 982 of 2,754 tie lines;
   - production, 593 of 1,630;
   - the same rate on both, so the release prints 69% more such lines (`pdfcure/STATE.md` § AR-24).
   - Proposed: the line is written the other way round when the drawn teacher is younger. That would move 372 of 600 records
     (generation).
   - Status: **IN WORK** ("measured and proposed (nothing built)"). If it cannot be done without moving other towns' random
     stream, it stays NL-2 and the owner is told the count (H:617-620).

### Unit AR-25 (with AR-25a, AR-25b) · RAW KEYS IN THE PDF (PDF-CURE)
1. AR-25b: **"Active threat: {label}"**: each crisis name now prints as the stressor's own label. The labels: "Under Siege",
   "Disease Outbreak", "Under Occupation", "Wartime" (`src/data/stressTypesMeta.js`:27, :62, :37, :92).
   - Old: "Active threat: under_siege" (8) / "plague_onset" (9), in 17 of 600.
   - Where: the PDF's State snapshot. After the cure, 0 underscore tokens appear in any of the 600 PDFs.
   - Kind: LABEL.
   - Source: `src/pdf/sections/SystemStateSnapshot.jsx :: riskShown`:172-177 on the branch.
   - **BUILT ON `lane/pdf-cure-2026-12-04` at 46a043cbf6, NOT YET ON THE LINE; CONFIRMED ON THE BRANCH.** This was built
     after the handoff's last entry; it is recorded in `pdfcure/STATE.md`.
   - Still printed raw, named and not cured: the owner's page system-state bar (`SystemStateBar.jsx`, its risks list).
2. AR-25a: one person's goal prints a raw key ("…bringing mountain_timber in…", Palaiopetra; 0 of 600). It is to be cured
   at the read, where the PDF prints the motivation. Status: **IN WORK** (H:899).

---

#### THE NAMED LIMITS (for the owner's known-limits list in #75's description)
- **NL-1.** Under "Magical services", what can be bought and what the houses' descriptions, chains and exports say is sold
  come from two catalogues and do not agree. Production is the same. Not cured in this release (H:505-507).
- **NL-2.** Mentor lines whose mentor is decades younger than the one mentored, by the same document's ages. Production has
  no age check either. Reopened as AR-24 because the release prints more of them; it stays a limit only if AR-24 cannot be
  done without moving other towns (H:526-530, H:614-620).
- **NL-3.** Cards at the foot of a PDF page are overprinted and cannot be read (for example, Palaiopetra p.16's charter
  hall card). Production is the same or worse; the cure is the PDF's page layout (H:626-628).
- **NL-4.** The keeper of an abandoned house still appears in relationship or hook lines that presume live trade (2 clear
  cases of 610). The cure is at birth (H:907).
- **NL-5.** (i) The resilience value and band still count the record's export list (−5 / +5 of 600). (ii) The economy
  desk's export posture counts the record in 9 of 600. CLOSE 2 owes the exact sentences of (ii); the chair reopens it if
  one states a count beside a page that prints none (H:926).

#### THE AFTER-DEPLOY LIST (as the record gives it)

**From the release order** (FF-6, H:66):
- the IDs;
- point 125 (range);
- the share veil's in-bar list;
- the prerelease list;
- points 48 to 52.

**The named limits head the list** (H:532-537): NL-1 and NL-2 ("first on the list after deploy"), and NL-4.

**Left after deploy by ruling or by the seats' STATE files:**
- AR-16: the Institutions strip's true counts need the chain-set reader lifted below the components layer. Then the label
  ladder's rung 2 returns. The unused status totals in the PDF's services data stay until then (H:731-732, `pdfcure/STATE.md`).
- AR-12: the four economics heads get their separate voices back once the head can read the section's shares (H:844-845).
- AR-11, AR-19 and AR-20: each withheld claim can return in its true form once the head is handed the field it needs. The
  three claims are "no crisis this season", "needs no outside trade" and "It sends out X" (`headlines/STATE.md`).
- AR-8b: a second suspicion-only line for the "preached" band under magic off (H:744-746).
- AR-17: the sex field in the players' data stays a later point (H:447).
- AR-13b: the filling of councils is untouched in this release (H:493).

**Recorded for the list after deploy by the readers:**
- Novoichi's "It gets all its work could yield".
- Palaiopetra's "Care for the sick is short" (H:630-632).
- ACCEPT A's "DM text on the players' page": voice only (H:402-405).

**ACCEPT B's queue, "for the list after deploy unless a question below turns one"** (H:338-344):
- point 127's named residues:
  - church / parish in stored prose, 10 of 10;
  - Lord Burgomaster, 2 of 5;
  - the Overview's cathedral, 4 of 5;
  - a city called a village, 1;
- culture words in no 127 row:
  - druids, 4;
  - "sacramental services", 5 of 10;
  - Old-World food and animals, 5 of 5 Mesoamerican;
- genre words (adventurers' guilds), 8 of 10;
- past tense in the Tensions panel, 5 of 10;
- magic-adjacent lines with magic off, 3 of 5;
- nine single-town nits;
- sameness figures;
- veil notes, held for the share veil's list;
- the PDF's missing section 16 (contents skip from 15 to 17), cosmetic (H:545).

**ACCEPT A's queue, "NOT stops"** (H:385-390):
- "Healing (N)" over burial and rites, 10;
- culture-foreign titles, 6;
- a council of one, 4;
- history hooks in the present, about 6;
- grammar, 8;
- Thorpe / thorp, 2;
- duplicate items, 4;
- a founding fragment, 3;
- "Exile Return", 2;
- a blended disasters grade, 3;
- charter-hall genre, 2;
- small implausibilities, about 6;
- a players' honorific that loses gender, 1;
- sameness: 307 and 99 sentences in two or more towns.

**Named and not cured, in the cure seats' STATE files:**
- three church words written into the stored town at birth ("from the pulpit", "a cathedral raised", "the church court";
  point 127c's named residue, H:674-676);
- the owner's page's raw "Active threat:" key (`pdfcure/STATE.md` § AR-25b).

#### THE OWNER'S ORDER FOR THE DEPLOY (as the record gives it)

**The release's order up to his hand** (FF-6, H:61-65):
1. READER CLOSE's word and the four shards.
2. The cures.
3. The acceptance read's stops cured.
4. THE LAST CLOSE's real run: the doors that read `src/`, then the golden door, then the edge bundles, sizes, the mutation
   manifest, and the lighting census LAST.
5. The whole suite in four shards, 0 red.
6. The line fast-forwarded to that tip, so GitHub runs CI on #75.
7. CI green.
8. #75's description completed.
9. The owner's merge, the deploy, migrations 205..214, and the edge functions.

**His own steps, in order** (READER CLOSE finding 3, ruled 19:01 UTC, H:696-711; also H:303-305):
1. Read the public query (c) of 2026-12-02.
2. Push migrations 205..214 at a quiet hour; re-run at once on a stop. Migration 209 sets a short lock timeout and is the
   likely place for a stop.
3. Commit the applied head (204 → 214). This is what lets the site build.
4. The site.
5. The edge functions.

**The build guard's override (given to him for 204 on 2026-12-02) is NOT used for this release.** By default the guard
refuses a site build while the recorded applied head is behind the repository's migration head. The reader measured the
opposite state (the old site on the new database functions) as safe, and that is what makes this order possible.
- Where the merge of #75 falls among these steps is "in the order READER CLOSE's question (9) establishes" (H:92-93).
- The reader's final answer is still owed (H:713-715): after CL-3, is there any state on this road, a stop at any step
  included, in which a reader who is not the owner is served something production does not serve today.

#### THE QUESTIONS STILL OWED TO THE OWNER (as of the record)
1. His five UI notes of 2026-12-02: in this release or after it? These are the launch pill on hover, the Create page's
   header, the three first-dossier callouts removed, the texts between cards, and where the connections to institutions
   are. Asked at 17:23 UTC; no builder is seated until he says (H:89-91).
2. Pull request #74 (superseded by #78): his to close (H:94).
3. The repository's visibility (public): unanswered since 2026-11-30 (H:94).
4. The count of working seats is above the standard's four lanes and above the five he was told. It was said to him in chat
   as his to cut (H:476-478, H:585-587).
5. His veto, each item said to be his to veto:
   - the chair's decisions FF-1 to FF-6 and CL-1 (H:36);
   - the chair's rule for stops that production also prints (H:532-537);
   - every wording in this list (FF-5, H:59-60).
6. The sizes: if the final build measures above the figures he signed, that comes back to him (FF-4, H:55-56).
7. NL-2: if AR-24 cannot be cured without moving other towns, he is to be told the count (H:620).
8. AR-3: cure in this release or carry as a named limit. This is the chair's choice, said to him in chat (H:143-144).
9. His alone, in the order above: the merge of #75, the deploy, migrations 205..214, the edge functions (H:92-93).

---

## NOT FOUND AT THE TIP

### Points 54 to 73 (the sixth chair's last points)

**A. Words the records claim are printed, but grep could not find at 691ea8fdf4.**
- **"A thing done wrong at {settlement} goes somewhere and takes time, …"** (DS-DEF-2 full legal chain v2). It was in VL48-70 (C7, at defense.generated.js:1304) as the existing line that point 59 stopped drawing beside "Prison only". It is not in `src/` at the tip. `git log -S` shows it was reworded later, by commit 678d8d2554 ("PROSE-E cure, five lines re-worded in place"), which is outside these points.

**B. Records whose words are put together at run time, so the whole literal is not in the source** (each form found; marked PLAUSIBLE above):
- "Short of medicinal herbs." (point 56, VL48-70 C13)
- "Short of iron." (point 56, T6)
- "Short of livestock.", "Short of timber.", "Short of game.", "Short of hides." and "Short of wool." (points 63 and 68), all from `` `Short of ${input}.` `` at crisisStoppedRow.js:784
- "Curtailed by the siege. Short of livestock." and "Stopped by the siege. Short of game." (point 63: two found parts, joined at run time)
- "The nearby grazing land is used up." (point 68), from the frame at `src/pdf/lib/headlines.js` :358
- "Needed, and not brought in: copper ore." / "… salt, livestock." / "… livestock." (points 54 and 61), from the frame at EconomicsTab.jsx:829

**C. Words the records say were retired. They are absent, as the records say:**
- "A second body sent in from outside, which claims a share of the say over every decision made here." (VL48-70 T1, retired at point 57)
- "… needs {good} that the country around it does not give, …" (CRITICAL IMPORT v4's first words, T9)
- "Wrongs at {settlement} are piling up …" (Unsafe v4's first words)
- "Whatever trouble {settlement} has is soon known to everyone in it." (Moderate v9's first words)
- "There is no watch at {settlement}, and visitors are warned to keep their belongings close." (Unsafe v6's first words)

### Points 74 to 88 (the seventh chair; 87 and 88 landed under the eighth)

1. **"{A} has asked {B} for an introduction {B} would rather keep to themselves."** This is point 84's tie line
   (mutual_leverage, pair 5, T), recorded at GOALS-3-FOR-THE-OWNER.md:112 as landed. At 691ea8fdf4 the line ends "…would
   rather keep to {reflexive}." (`src/data/npcData.js:2238`, marked "E8 (WORDS-1)"), so "themselves" is now filled from the
   asked person's card. A later point changed it; the rest of the line is unchanged.
2. **"…for an introduction that has not yet been made"**. The seventh record (:5464, rulings of 20:30 to 20:31 UTC)
   says the chair reworded "a tie line's broken pronoun" so. `grep -rn -F "introduction that has not yet been made"
   src` finds nothing at the tip. That ruling came after point 84 landed and may belong to a later point; the tip
   carries the form in item 1.

No other sentence that the record says these points printed is missing at 691ea8fdf4. Every one was found, whole or by
a slot-free stretch of at least eight words. The forms these points replaced ("Standing marginal", "CALLED BY …",
"Influence: …", "{n}/100", the bracketed occupation line, the three "parts in" fractions) are gone, as the record says.

### Points 89 to 105 (the eighth chair)

Each of these was printed, or said by the record to print, at some point from 89 to 105. My grep did not find it at 691ea8fdf4.
1. "Money keeps going into {settlement}'s halls, works and defences, and the upkeep never waits on it." DS-ECO-8 PROSPEROUS v7, landed at point 89. Reworded at point 94 (see point 94, item 1).
2. "The {resource} at {settlement} is worked out and coming back on its own, at the ground's own pace." DS-ECO-11 v4, point 89. Reworded at point 94.
3. "The {resource} at {settlement} is spent for the present and not for good: the ground still holds the means to give it again." DS-ECO-11 v6, point 89. Reworded at point 94.
4. "A visitor looking over the country around {settlement} sees little sign of the {good} the place needs." DS-ECO-12 v4, point 89. Reworded at point 94.
5. "No market day sets the rhythm of {settlement}'s week; buying and selling happen whenever one neighbour has something another wants." DS-GEN-13 NO-MARKET v9, point 89. Reworded at point 94.
6. "{settlement} trades in the small way of a place without a market: a sack here, a bundle there, and nothing set out for sale." DS-GEN-13 NO-MARKET v12, point 89. Reworded at point 94.
7. "Trade at {settlement} goes as far as neighbours can carry it between themselves, and there is no market to take it beyond that." DS-GEN-13 NO-MARKET v10, landed at point 89 (Overview/Economics).
   - Reworded AFTER point 105 by commit 678d8d255 ("PROSE-E cure, five lines re-worded in place (CHAIR-2026-11-23-N70)").
   - At the tip it reads "There is no market at {settlement} to gather its trade in one place, so a buyer deals with each seller at their own door." (`general.generated.js:9824`).
8. "Nothing more can be taken from the {resource} at {settlement} for the present; given time, there will be something to take again." This is the form the handoff E14 quotes; it never landed in that form. The built and tip form adds ", but not for good" (point 94, item 3).
9. Point 95's taken-away words (the Daily Life button labels, the offer line, the hover text and the loading lines): absent by design. Listed in full under point 95.
10. Not a line, but noted: the record's examples of filled sentences cannot be grepped, because they are one place's output. One is "The Tyranny is only a few years past at Cobamal, and coming through it has left its people readier to stand by the Elder Council." Their templates are confirmed above.

Nothing else is missing. Every other string of four words or more that points 89 to 105 added under `src/` was found at 691ea8fdf4. The only other misses were comment-like notes inside `densityCreateBoundary.js` (points 97 and 98), which print nowhere.

### Points 106 to 112 (the ninth chair)

1. **"an introduction the reeve would rather keep to themselves"**: the chair's ruled example of point 109's second rule (HANDOFF N28; the source comment at `src/data/people/personMention.js:34` gives it as "… the factor would rather keep to themselves").
   - The template it comes from now reads "{name} has asked {name} for an introduction {name} would rather keep to {reflexive}." (`src/data/npcData.js:2238`; a later lane's reflexive slot, marked "E8 (WORDS-1)").
   - So the words "would rather keep to themselves" print from no template at 691ea8fdf4. The tail stays in `NO_PRONOUN_TAILS`.
   - The record claimed it for the relationship lines (`mutual_leverage`).
2. Point 108's **old** P0, "Outsiders notice {power's} mark is on every door that matters.", is gone, as point 108 intended. Listed only so that no line is dropped silently.

No other sentence the records for points 106 to 112 claim as printed was missing:
- all 412 pool lines of point 106 and all 34 lines of point 108, word for word;
- the six empty-seat twins;
- F1 to F6 and the two re-worded lines;
- the sample sentences of OWNER-FILE and DAILY-C that I searched (for example "Bakers light their ovens first, then the smiths; the watch changes as the gates open.", "Beasts now roam the country around, and people keep close to home.", "Commoners resent rising bread prices and merchants who claim they cannot help it.", and the owner-only "People resent how little is done about wrongdoing that everyone knows of.").

### Points 113 to 120 (the tenth chair)

- **"Council of Aldermen"** as the town's birth name (point 117; R24g (2), row 117). At 691ea8fdf4 a town is born "Council of Notables" (point 127, CULTURE-TRUE U6b); "Council of Aldermen" survives in src only as an old name read as the new one (`src/data/governmentNameAliases.js:30`, `src/data/boughtHallNames.js:4`, `src/generators/power/governanceNarrative.js` fixer table).
- **"the creditor's letters began last month …"** (point 118, D7's pressure twin): in source (`narrativeText.js:156`) but the record says it cannot print (G45 (7)).
- **"Every fish that comes in is counted, and the shares are measured out house by house."** (point 117, K2): in source, prints on no page of C or V (CLOSE-7 hand-back).
- Checked the other way: the replaced wordings "… are also the people it owes money to …", "… being easy to reach has not changed that." and "There is no market at {settlement} to hold whatever its {access} brings …" are gone from src, as the record says. Every other sentence the record claims prints was found.

### Points 121 to 125 (the eleventh and twelfth chairs)

- **Point 125, R-3's eight "IMPORTED" Daily Life lines.** RULINGS-RANGE.md R-3 says they were imported on the range builder's
  branch, not on the line. Each was grepped in `/home/user/line/src` with 0 hits; point 125 was cut by CUT-1.
  - "Those who fall out with {power} soon find doors closing to them." (`OUTSIDER_IMPRESSIONS.power`)
  - "People here keep a close eye on what {power} {power|does|do} next." (the same key)
  - "People here still disagree about what {event} meant for them." (`RECENT_CHANGES.beat`)
  - "Children here grow up hearing about {event}." (the same key)
  - "When the harvest or the weather goes wrong, {gov} gets the blame for that too." (`COMMONER_RESENTMENTS.legitimacy`)
  - "Some here have started taking their troubles to someone other than {gov}." (the same key)
  - "Jokes about {gov} go down well among neighbours here." (the same key)
  - "People here grudge {gov} whatever is asked of them." (the same key)
- **Point 122, unit D1 (ruled, never landed):** "Governed by <power>; <name> holds the seat". It was proposed for the Overview in
  RULING-R.md:24. It is not in point 122's landing row (LANDINGS:95) and not found under src.
- **A note, not a missing line: "Desert grain" (point 123).** The old word is gone from src. It still stands in four
  server-side engine bundles at the tip: `supabase/functions/_shared/engineBundle.js:12396`, `aiGroundingBundle.js:2958`,
  `aiOutputSchemaBundle.js:4996` and `aiCharterBundle.js:4999`. I did not check whether any page prints from them.

### Points 126 to 130 (the thirteenth and fourteenth chairs)

- **"Trade makes {settlement} prosperous, but it keeps nothing back."** The survey ruling (RULINGS-SURVEY-BRANCHES.md:68-69) named it as a fill for the PROSPEROUS rung "if the slot empties"; the build note (:257) says "'Trade makes…' not added (no PROSPEROUS empty)". Not found in `src`, which agrees with the record.
- **"Export this settlement as a PDF, yours to keep even while frozen; it prints your own traditions as they are today."** (and the earlier draft "…as they are in your library today."). Accepted by 128-S8 and 128-S9, withdrawn by 128-S14 (1). Not found, which agrees with the record.
- **"The occupation's local collaborators include someone everyone here knows."** U1's first draft (82e20ba4e), refused by 128-S7 as a new fact. Not found, which agrees with the record.
- The point 127 rows "the elder priestess" (a card title) and the honorific "Keeper of the Sick X" were taken off the list at 127-40 because no birth prints them. "Keeper of the Sick" still sits second in the hospitaller's pool (`faceHonorifics.js` :137), and "Midwife" in the midwife's (:87); the pinned pick prints "Infirmarian" and "Birth-Attendant".
- No sentence the record claims prints today is missing at 691ea8fdf4.

### The close (the fifteenth chair, 2026-12-04): CL, U and AR units

- **No sentence that the record claims is printed AT THE LINE (691ea8fdf4) is missing.** The only unit built on the line
  with reader-visible words is AR-2. Both its lines and its reader were found there.
- **Built on a seat branch, absent at the tip as expected** (the old words are still there). Every new form below was found
  by grep on its own branch:
  - AR-8 (8 lines and the heading) and AR-8b: `lane/faith-cure-2026-12-04`;
  - AR-11, AR-12, AR-19, AR-20, AR-21a to d and AR-23: `lane/headlines-2026-12-04`;
  - AR-14, AR-14c, AR-16, AR-18, AR-22 and AR-25b: `lane/pdf-cure-2026-12-04`;
  - AR-1 and AR-13 (no new words; rules only): `lane/page-cure-2026-12-04` and `lane/faith-cure-2026-12-04`.
- **Claimed by the record and not grepped word for word**, because they are slot-built and print from a draw:
  - "Viable: Novoichi gets through the year." Its clause source `{town} gets through the year, …` was found at
    `dossierViewModel.js`:329.
  - "Poor. Kashikund, a hamlet of 93."
  - "Lightly defended: town walls, held by the town watch."

---

## WHAT WAS READ

### Points 54 to 73 (the sixth chair's last points)

- **Read whole:** the brief; `/home/user/line/docs/chair/2026-11-18/lastclose/VETO-LIST-48-70.md` (all 601 lines, in parts); LANDINGS-SIXTH.md's header and the rows "48, 49, 57", "50, 58", "51, 52, 59", 71, "71 follow-up", 72 and 73.
- **Read in part:** rows 54 to 56 and 60 to 70 of LANDINGS-SIXTH.md (their "what" column, whole); the model `/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md`, lines 1-70 of Part A (the form) plus its heading list.
- **Hand-back sections read** (each section named above, not whole files):
  - BAR8-J-INCOME-HANDBACK.md :1-61 and a search of :120-235;
  - BAR8-MARKS-2-HANDBACK.md :45-61, :92-135;
  - BAR8-K-WATCH-2-HANDBACK.md :71-86;
  - BAR8-DESKS-2-HANDBACK.md :40-60, :89-110, :162-175, :254-274;
  - FAULTS-NEED §4; FAULTS-PEOPLE §3; FAULTS-BIRTH :146-170, :325-340, :418-432 and a search of :276-560;
  - FAULTS-WATCH :193-304 (searched);
  - LAST-DECLARE :22-48;
  - LASTCLOSE-DOORS and LASTCLOSE-SIGN hand-backs (searched only);
  - the heading lines of every other section cited.
- **Searched only:** the sixth chair's handoff `/home/user/chair/docs/chair/2026-11-17/sixth/CHAIR-HANDOFF-SIXTH.md` (for "veto list" and points 71 to 73; :1528-1537, :1080-1086 and :2786-2795 read).
- **Code:** every quoted sentence was grepped with `grep -rn -F` under `/home/user/line/src` (the engine bundle under `supabase/functions` was seen, not relied on). Short stretches of `safetyProfile.js`, `goalFamilies.js`, `factVocabulary.js`, `factionDynamics.js` and `defense.generated.js` were read around the matches.

### Points 74 to 88 (the seventh chair; 87 and 88 landed under the eighth)

Read WHOLE:
- `scratchpad/pr75/BRIEF.md`.
- Under `/home/user/line/docs/chair/2026-11-20/content/`: GOALS-3-FOR-THE-OWNER.md, GOALS-3-HANDBACK.md,
  NAMES-2-TEN-SENTENCES.txt, page/OWNER-ARRIVAL-LINES.md, page/PAGE-1-HANDBACK.md, page/PAGE-6-HANDBACK.md,
  page/words/PAGE-1-WORDS.md, page/briefs/OUTPUT-FIX.md, page/build/SAFETY/MEASURE.md,
  traditions/TRAD-5-FOR-THE-OWNER-SHARED-PAGE.txt.
- page/PAGE-4-HANDBACK.md and traditions/TRAD-5-HANDBACK.md: every line, but each line was cut at 600 or 700
  characters on screen.
- `src/data/traditionDescriptionTable.js` and `src/domain/display/outputInWords.js`.

Read IN PART:
- `/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md`: lines 1-120 only (the header and Part A, points 33
  to 37), read for the form.
- `/home/user/line/docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`: lines 1-10 and rows 74 to 89 (lines 47-62) whole.
- NAMES-1-HANDBACK.md:1-48; NAMES-2-HANDBACK.md:195-265; NAMES-3-HANDBACK.md:8-41, :72-146 and its §5 by search;
  NAMES-4-HANDBACK.md by search (its §8, the ten sentences).
- TRAD-5-MEASURES.txt:1-20 and TRAD-5-SAMPLES-30.txt:1-30.
- page/build/SAFETY/tally.out.txt:1-30 and page/build/MAGIC/measure.out.txt by search.
- In `src`: `src/domain/display/cardStandingRead.js:30-79`, `src/domain/display/safetyShown.js` by search,
  `src/domain/display/magicMeasuresApart.js` by search, `src/data/people/personMention.js:28-40`, :193-200 and
  :340-360, `src/data/people/goalFamilies.js:205-222` and :1147-1212, and `src/data/npcData.js:2228-2240`.

SEARCHED ONLY:
- The seventh record (5,523 lines; never read whole). I grepped it for points 74 to 88, "veto", "VETOABLE" and "CN1"
  to "CN6", and read the passages at :3270-3290, :5464, :5488-5489, :5503, :5513 and :5517-5518.
- The eighth record. I grepped it for points 85 to 88 and read :245-262, :2075-2100 and :2128-2135.
- The seventh chair's subfolders (`landing/`, `desk/`, `kinds/`): I listed them only. Their hand-backs live on the line
  under `docs/chair/2026-11-20/content/`.
- Every quoted line was searched with `grep -rn -F` under `/home/user/line/src` at 691ea8fdf4. Its presence before and
  at its point was checked with read-only `git grep` and `git diff --stat` on the landing commits named in the landings
  table.

### Points 89 to 105 (the eighth chair)

- READ WHOLE: `/tmp/claude-0/s/629398380424/scratchpad/pr75/BRIEF.md`; Part A of the model `/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md` (its points 33 to 45).
- READ WHOLE: `content/prose/PROSE-3-HANDBACK.md`; `content/daily/DAILY-2-HANDBACK.md` (to its §5).
- READ WHOLE: rows 89 to 105 of `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md` (on the line).
- READ WHOLE, from the handoff (`CHAIR-HANDOFF-EIGHTH.md`):
  - section 2's entries E1 to E18 (lines 175-346), E24, E32, E36, E44, E46, E57, E62, E65, E68, E70, E85, E88, E102, E117, E131 (opening);
  - section 3 from 23:14 UTC on 2026-11-21 to 06:29 UTC on 2026-11-22 (lines 2036-2380).
- SEARCHED, the rest of the handoff: grep for "POINT 8/9/10", "point 9", the E-entry headings, and every point's landing line.
- SAMPLED: `content/place/PLACE-1-HANDBACK.md` (its field table and rulings); `content/people/PEOPLE-1-HANDBACK.md` (:1-90); `content/page/PAGE-12-HANDBACK.md` (§1 to §5); `content/seat/SEAT-10-HANDBACK.md` (grepped only).
- SEARCHED, the ninth chair's handoff: grep for point 105 and the timeout cure (lines 400-410, 1176-1183, 1718-1728).
- NOT OPENED: the eighth chair's `briefs/`, `landing/` and `veil/` subfolders (no point 89 to 105 wording is decided there; the veil folder was left alone by design).
- CODE: `git diff` of each point's two merge commits under `src/` (all of points 89 to 105).
- CODE, read whole at the tip: `src/data/safetyDescLines.js` (to :162); `src/data/dailyLife/childWarnings.js` and `dawnWork.js` (their pools); `src/data/npcStructureVariants.js` (its pools); `src/data/troubleHooks.js` (its pools); `src/data/seatHolderLines.js` (:47-76); `src/data/fortuneMeritLines.js` and `fortuneLastingLines.js`.
- CODE, sampled at the tip: `src/domain/seat/holderOfSeat.js` (:150-175); `src/domain/display/guardLineUnderTheLaw.js` (by grep).
- CHECKING: every quoted line was grepped at 691ea8fdf4 (`grep -rnF` under `src/`, with the source's own escaping of an apostrophe), by a script that walked each point's added strings.

### Points 106 to 112 (the ninth chair)

- WHOLE:
  - the brief;
  - the model's Part A to Part H (`/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md`);
  - DAILY-4-HANDBACK.md, DAILY-5-HANDBACK.md, owner/OWNER-FILE.md, owner/DAILY-C.md;
  - CLOSE-4-HANDBACK.md at e5d1ca80a, with its FLIP-LIST-VACANT.md and briefs/VACANT.md;
  - DISAGREE-REPORT.md;
  - LANDINGS-SIXTH.md rows 79 to 85 and line 117;
  - `src/data/seatHolderLines.js` lines 46 to 75;
  - the source diffs of each point (244fa84ef..2f3d614ac, 2f3d614ac..0fbb255f6, cb598376f..e85971dcc, 244fa84ef..01ecf1e91).
- READ IN PART: the handoff, by grep for the points and then these passages: the READ THIS FIRST block (lines 100 to 200), sections 0 to 4 (404 to 560), and N24 to N30, N34, N40 to N45, N54 to N57, N60, N62 and N73. I did not read it whole (3,724 lines).
- READ IN PART: VEIL-PAUSED-HANDOFF.md, sections 0 and 1 and its grep for "veto". It says nothing of the share veil is on the working line, so none of it is in this slice.
- SEARCHED ONLY: the pool files' headers (`src/data/dailyLife/*.js`); `src/data/npcData.js`; `src/data/people/personMention.js`; `src/data/dossierStateProse/defense.generated.js`; `src/domain/dailyLife.js`; the PDF and tab files named above; `public/`.
- BY SCRIPT: every pool line at the merge commits, searched word for word in all of `src` at 691ea8fdf4.

### Points 113 to 120 (the tenth chair)

- WHOLE: the brief; the model's Part A (`/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md`, lines 1-240); rows 113 to 120 of `LANDINGS-SIXTH.md` and the gate paragraphs of points 113 and 114; `SCOPE-LINE.md`; `RULING-R24.md`; `gen/HAND-INS.md`; `gen/RULING-G.md` lines 1-800 (G1 to G63); `PROSE-E-REPORT.md`; `e13b/SENTENCES.md`; section 0 of CLOSE-7's hand-back; the eleventh chair's V18.
- SEARCHED OR SAMPLED: `CHAIR-HANDOFF-TENTH.md` (grepped for points, veto, sick care, K1/K2; read lines 300-400, 555-600, 965-985, 1011-1030, 1461-1696 in part); `PRERELEASE-LIST.md` (lines 77-90, 115-227); `RULING-G.md` lines 800-1059 (grepped for sentences and veto); the ninth chair's handoff (13G, N118, N121 passages); the second readers' notes under `landing/117` to `landing/120` (grepped for quoted sentences; 118's, 118-B's and 119-E's counts read); CLOSE-7's hand-back beyond section 0 (grepped); git diffs of src at each landing (9b0ffaa97..67fcf51de, f03e9a868..570854bd0, ddca5c7894..23d02f09f7, 09c29806b..88a070e97d) and commit messages of 678d8d255, 3b5a37a23, f530dce16d and the WORDS-2 unit branches. Every bold sentence above was grepped under `/home/user/line/src` at 691ea8fdf4.

### Points 121 to 125 (the eleventh and twelfth chairs)

- **Read whole:**
  - this slice's model, Part A of `/home/user/chair/docs/chair/2026-11-18/close/VETO-LIST-33-53.md` (:1-240);
  - `/home/user/chair/docs/chair/2026-11-27/eleventh/PRERELEASE-ADDED-ELEVENTH.md`;
  - `…/eleventh/survey/RULINGS-VOICES-LINES-2.md`;
  - `/home/user/chair/docs/chair/2026-11-28/twelfth/range/RULINGS-RANGE.md`;
  - `…/eleventh/landing/RULING-R.md`, `RULING-122-B-2.txt`, `RULING-122-T.txt` and `RULING-123-J-1.txt`;
  - LANDINGS rows 94 to 98 and 100 (each row whole).
- **Read in part:**
  - ELEVENTH: V21-V22 (:497-563), V27-V29 (:755-855) and V39's head; the rest found by grep;
  - TWELFTH: :1-420 whole; :420-706 by grep;
  - `/home/user/line/docs/chair/2026-11-28/twelfth/person-rename/TIP-124d.md`: :390-403 and :466-500;
  - `/home/user/line/docs/chair/2026-11-30/power-cascade/TIP-124e.md`: :1-30, :224-245 and :310-350;
  - `RULINGS-RENAME-BUILD.md`: :770-812, plus its outline and greps;
  - `landing/122/reader-notes.md`: :230-270, by grep.
- **Searched only, by grep:**
  - `/home/user/chair/docs/chair/2026-11-30/thirteenth/CHAIR-HANDOFF-THIRTEENTH.md` and FOURTEENTH (for 124b to 124e, 125 and
    CUT-1);
  - `…/eleventh/survey/RULINGS-SURVEY-BRANCHES.md` and `RULINGS-VOICES-ENGINE.md` (for points 121 to 125 only);
  - the 124d and 124e STATE files.
- **Not read:**
  - `…/eleventh/rename/RULINGS-RENAME-BUILD.md` beyond the above;
  - the hand-backs of TAIL-121, R-CURES-A and -B, R-BIRTH, TRAD-BUILD and RENAME-BUILD (only the rulings and landing rows
    that name them);
  - `landing/121/reader-notes.md`;
  - the range drafts themselves.
- **Code:** every Status above was checked by `grep -rn -F` under `/home/user/line/src` (and `supabase/functions` for the bundle
  note), with the cited lines read.

### Points 126 to 130 (the thirteenth and fourteenth chairs)

- **Read whole:** the brief; the line's `OWNER-VETO-127.md`, `OWNER-VETO-128b.md`, `OWNER-VETO-129.md`, `seed-cut/TIP-129.md`, `sec-build/TIP-130.md`; the chair's `page-truth/RULINGS-128.md`, `ledger-leak-rebuild/RULINGS.md`, `survey/RULINGS-VOICES-LINES-2.md`.
- **Read in part:** the model `VETO-LIST-33-53.md` (its head and Part A through point 39); the thirteenth handoff (lines 1-80, and a grep for 126 to 130); the fourteenth handoff (lines 360-380, 418-430, 470-560, 655-695, 1240-1250, 1277-1300, 1368-1426, 1610-1620, 2238-2253, and greps for the points, "veto", "twin" and late rulings); `LANDINGS-SIXTH.md` rows 126 and 126b; `RULINGS-SURVEY-BRANCHES.md` (lines 55-110, 180-195, 240-262, 408-475, 612-625, 780-800, found by grepping "veto"); `RULINGS-VOICES-ENGINE.md` (lines 28-40, 408-418, 436-444, 468-478, 540-562); `page-truth/UNIT-PROOFS.md` (lines 1-60).
- **Searched only:** `src/`, `public/` and `supabase/functions/` at 691ea8fdf4 for every quoted line; the U1 diff (b340f50a0..82e20ba4e) and point 130's edge-function diff (08bbea4e7..HEAD); the base 08bbea4e7 for the removed seed words.
- **Not read:** `INBOX-128b-WORDING.md` (the 128b old texts); the survey's and voices' full rulings files. Their chair-worded lines are listed only where the file says "veto". The 1,312 + 212 voice versions are counted, not listed.

### The close (the fifteenth chair, 2026-12-04): CL, U and AR units

- **Read WHOLE:**
  - the brief;
  - THE HANDOFF (`/home/user/chair/docs/chair/2026-12-04/fifteenth/CHAIR-HANDOFF-FIFTEENTH.md`, 942 lines);
  - `headlines/STATE.md` on `lane/headlines-2026-12-04` (3032ef30c8);
  - `close2/STATE.md` on `lane/close-2026-12-02` (691ea8fdf4);
  - `page-cure/STATE.md` on `lane/page-cure-2026-12-04`;
  - `faithcure/STATE.md` on `lane/faith-cure-2026-12-04`;
  - `pdfcure/STATE.md` on `lane/pdf-cure-2026-12-04`;
  - the model's Part A, points 33 to 37 (`VETO-LIST-33-53.md` lines 1-125).
- **Read in part:**
  - `src/pdf/lib/headlines.js` on the headlines branch (the overview, economics food, defense, resources and viability
    heads);
  - the AR-16 strip in `Institutions.jsx`;
  - the AR-25b function in `SystemStateSnapshot.jsx`;
  - the pill and figure lines of `Services.jsx` (the last three on the pdf-cure branch).
- **Searched only (grep):** the line's `src` for every old and new form cited; the cure branches' `src` by `git grep`; and
  commit lists and file lists of every seat branch since its base.
- **Not read:** `headlines/AR-21-TABLE.md`, the older copies of `close2/STATE.md` on the other branches, and the rest of the
  model file.
