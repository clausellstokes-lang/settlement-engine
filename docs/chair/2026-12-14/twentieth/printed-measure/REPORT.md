# PRINTED MEASURE 1: REPORT

A MEASURE seat of the twentieth chair, BY GUARANTEE (N-145 point 5; T-1 point 5; T-4 point 10). It changes no line of
the product. It says which prints of a dossier the app makes, which record each reads, and what each would gain by the
owner's order of 2026-12-14: the roots' line, the bond's line and a chapter of rumors. The build is another seat's,
after the chair rules on this report.

STATE LINE: branch `lane/printed-measure-2026-12-14`, made at `4fca7c8dc6f9f8bf68b4d260c71777b23abbe811` (the tip of
`lane/fifth-join-2026-12-13`, merge 46, read by name at 17:09 UTC on 2026-12-14, equal letter for letter). The chair's
record stood at `890807cc9121`; the start file's sha256 there is `6fff7043...78a0`, equal to the seating message's.
`npm ci`: exit 0. No pull request, ever. Files of this lane: this report and `tools/` beside it (the measuring tool,
run by its own config; no suite of the repository picks it up). Written 17:22 UTC on 2026-12-14.

## 1. WHICH PRINTS EXIST (the start file's point 2)

Read by the code's call chain and by one execution of each on three born towns (part 2). The earlier exports reader
(EXPORTS CHECK 1, `lane/exports-check-2026-12-13` at `d181eadc9`) listed every export; its table was read again on
the joined tree and holds. A print that carries no person's card and no rumor (the JSON files, the share card) is
named and not measured further.

| # | the print, as the app words it | who makes it, from which page | which record it reads, through which door | its chapters today |
|---|---|---|---|---|
| P1 | "Draft Brief", "Canon Dossier", "Timeline Packet", "Campaign State / War Room" (the settlement's PDF, "PDF Dossier") | the owner of the save it prints, from the save's page ("Export", the variant sheet) and the Library card; the maker of a draft on the Create page; the buyer of one dossier, on the purchase page, of their own town. No reader's page offers it | THE MAKER'S RECORD: `generateSettlementPDF` prints `printRecordOf(record, { audience: 'owner' })`; every variant declares `audience: 'owner'` (`src/pdf/variants.js`) | by variant (`src/pdf/variants.js`, `SettlementPDF.jsx` lines 162 to 183): Overview, Tonight at the table, Current State, Plot Hooks & Quests, Services, Institutions, Economics & Trade, Resources & Production, Power Structure, Defense & Security, Viability Assessment, NPC Quick Reference, Notable NPCs, Relationships, Identity & Daily Life, Traditions, History & Founding, Faith & War, Timeline, AI Appendix. Notable NPCs (the person cards) stands in Draft Brief and Canon Dossier; not in Timeline Packet or Campaign State |
| P2 | "Foundry VTT Module" ("A module zip: the dossier as journal pages.") | the maker, from the same variant sheet | THE MAKER'S RECORD: `printRecordOf(settlement, { audience: 'owner' })` (`SettlementDetail.jsx` line 19) | Overview, Settlement State, Tonight, NPC Quick Reference, one page a notable person ("NPC" and the name), Plot Hooks, Power, Identity & Daily Life, Services, Institutions, Economics & Trade, Resources & Production, Defense & Security, History & Founding, Viability Assessment, Relationships & Neighbours. It prints no quote |
| P3 | "Campaign PDF" ("a printable dossier") | the maker, from a campaign folder's "Books and export" | THE MAKER'S RECORD, each save through `printRecordOf(..., { audience: 'owner' })` (`CampaignFolder.jsx` line 10) | Campaign Dossier cover, Overview, Roster, By Tier, Cultures, Links, Legend, and a contact sheet a town; no person card, no quote |
| P4 | "World Book" ("the full record, for the DM") | the maker, from the same menu | THE MAKER'S RECORD, as P3 | cover, The Chronicle, a dossier a town (its overview, Institutions, Notable Figures as name and office, hooks), The Realm Map, receipts. No person card, no quote |
| P5 | "Player Book" ("safe to hand across the table") | the maker, from the same menu; it is the one print MADE FOR READERS | THE PLAYERS' RECORD AT REST: `playersRecordAtRest` (`src/domain/display/playersRecordAtRest.js`: the public projection under the resting share veil), applied in `generateWorldBook.js` line 218; its feed through `playersFeedAtRest`. Pinned by `tests/security/playerFilesAtRest.test.js` | cover, The Chronicle (covert entries out), a dossier a town (overview, Institutions, Notable Figures as name and office; no hooks), The Realm Map |
| - | the Library's "Export JSON", the Account's "Export my data", the share card, the import-recovery file | the maker | stored or summary data | no chapter; named, not measured further |
| - | a reader's page sent to the browser's own print | any reader | the record the page is handed, by construction: the app has no print control and no print view; its print styles only hide the page's rails | the page as shown |
| - | the world export's player file (`src/lib/worldExport.js`), the briefs (`src/domain/briefs/`), the Chronicler's Letter | no control reaches the first; the second is no file; the third stands behind the Realm's closed door | not reached | named, not measured |

## 2. THE THREE THINGS, PRINT BY PRINT, BESIDE THE PAGE EACH PRINTS (the start file's point 3)

### What the page shows today, on the joined tree

| | the maker's own page | a reader's page (the shared page, the players' link, the maker's player view) |
|---|---|---|
| the roots' line | on the person card's face, under the role line, above the card's quote (`CardRoots`, `npcComponents.jsx` lines 469 and 473; `PeopleRoll.jsx` line 146) | none (`CardVoice.jsx :: CardRoots`, the owner's audience alone; N-96 point 2 (e)) |
| the bond's line | under the roots' line, same terms | none (N-108 point 1 (b)) |
| the town's rumors | the Rumors & News tab, a section headed "Rumors in <town>": each rumor's telling, where it is heard, and a fold "DM truth" holding its kind, what is so, and the card (`RumorsTab.jsx :: TownRumors`) | none (`includeGroundTruth` is false on every reader's face) |

### What each print shows today: NONE OF THE THREE, IN ANY PRINT

Executed by the tool (`tools/printedMeasure.tool.jsx`, arm `prints`) on three towns born today (seeds
`pm1-print-village`, `pm1-print-metropolis`, `pm1-print-thorp`: Waldberg, Lagocivitas, Bergdal), canon, in one campaign,
each print made by its own entry point as its caller hands it the record. For each town, how many of the lines the
maker's page prints stand in each print's text:

| print | roots' lines | bond's lines | rumors' tellings | where heard | what is so | control: the dossier's quotes |
|---|---|---|---|---|---|---|
| P1 Draft Brief (Library card, draft) | 0 of 4, 55, 1 | 0 of 2, 20, 0 | 0 of 4, 10, 2 | 0 | 0 | 3 of 3, 6 of 10, 1 of 1 |
| P1 Canon Dossier | 0 | 0 | 0 | 0 | 0 | 3 of 3, 6 of 10, 1 of 1 |
| P1 Draft Brief (saved page) | 0 | 0 | 0 | 0 | 0 | 3 of 3, 6 of 10, 1 of 1 |
| P1 Timeline Packet | 0 | 0 | 0 | 0 | 0 | 0 |
| P1 Campaign State | 0 | 0 | 0 | 0 | 0 | 1 of 3, 3 of 10, 0 of 1 |
| P2 Foundry module | 0 | 0 | 0 | 0 | 0 | 0 |
| P3 Campaign PDF | 0 | 0 | 0 | 0 | 0 | 0 |
| P4 World Book | 0 | 0 | 0 | 0 | 0 | 0 |
| P5 Player Book | 0 | 0 | 0 | 0 | 0 | 0 |

The control shows the matcher finds a printed line where one stands (a quote rides only on cards of the chapters a
variant holds). By the source: no file under `src/pdf/`, `src/utils/` or `src/foundry/` imports `rootsLineOf`,
`bondLineOf`, `townRumorsOf` or `townRumorWordsOf`.

WHERE PAGE AND PRINT DIFFER TODAY: on the maker's side, every print lacks all three (the page has them). On the readers'
side, the Player Book and the reader's page agree: neither carries any of the three.

### The field (arm `field`): 528 born towns on the joined tree

The players' gain measure's recipe (its 528 towns), seeds `pm1-<tier>-<culture>-<p|d>-<0..3>`: each of the six tiers,
each of the eleven cultures, plain and with the dial (`priorityCriminal: 80`, the stress `infiltrated`), four seeds;
`generateSettlementPipeline(birthConfig(cfg))` after `loadGenerationLawPayloads()`, normalized as a save is. 112 s.

| over 88 towns a tier | thorp | hamlet | village | town | city | metropolis | all |
|---|---|---|---|---|---|---|---|
| cards | 116 | 295 | 716 | 2,032 | 4,803 | 7,318 | 15,280 |
| cards with a roots' line | 104 | 281 | 711 | 2,011 | 4,743 | 7,206 | 15,056 |
| cards with a bond's line | 17 | 72 | 187 | 517 | 1,266 | 1,740 | 3,799 |
| the town's rumors | 98 | 207 | 351 | 528 | 704 | 880 | 2,768 |
| a town's rumors, fewest to most | 1 to 2 | 1 to 3 | 3 to 4 | 6 | 8 | 10 | 1 to 10 |
| of them true / half right / dead wrong | 86 / 10 / 2 | 91 / 62 / 54 | 184 / 88 / 79 | 176 / 176 / 176 | 264 / 219 / 221 | 352 / 264 / 264 | 1,153 / 819 / 796 |

Every rumor of the set is told (2,768 told of 2,768). These are the joined tree's figures, before the rumors' redesign
is joined; the redesign moves no kind and no count (T-4 point 6).

## 3. WHAT THE TWO SECURITY LANES OF THIS DAY CHANGE OF IT (the start file's point 4)

READ AT 17:11 UTC: `lane/rumors-redesign-2026-12-14` at `8127fa931b97a17089112450f3486839315a4fcd` (T-4's sha);
`lane/players-gain-build-2026-12-14` DOES NOT EXIST on the remote (its builder had pushed nothing). So this part reads
the redesign's lane and the players' gain's ruled brief (`START-PLAYERS-GAIN-BUILD-1.txt` by pointer, as amended by
`START-PLAYERS-GAIN-BUILD-2.txt`), not its code.

- THE REDESIGN changes the words of the rumors (blind to the kind) and adds the one predicate `rumorLiftable`
  (`src/domain/rumors/rumorWords.js` on its lane). It adds no reader's surface and no print. Once joined, the maker's
  print reads the same `townRumorWordsOf` the tab reads, so it prints the redesigned words with no change of its own.
- THE PLAYERS' GAIN, as ruled: the two lines reach a reader's page ONLY in the record the page is handed, as one site
  more of the stamp of composed words (`publicProse`), drawn on the maker's side at every save, with the readers' cuts
  made in the composer (rules (b) to (h)); a lifted rumor reaches it ONLY as the site `town:rumors`, its telling and
  where it is heard, never its kind, its truth or its card (rule (n)); the kind `rumor` is hidden whole by default
  (rule (m)). Its rule (i) says the two exports carry the site.
- THEREFORE, FOR A PRINT FOR READERS once both are joined: the roots' line, the bond's line and a lifted rumor would
  be read from THE STAMP'S SITES of the players' record, and from nowhere else: never from `rootsLineOf`,
  `bondLineOf` or `townRumorWordsOf`, which are the maker's functions and know none of the readers' cuts. The stamp
  rides in the record the Player Book is cut from (`publicProse` is a kept key of the projection, `publicSafe.js` line
  73), so the sites would be in reach of P5 without a new door.
- WHETHER ANY PRINT READS PAST THAT RECORD TODAY: P5 reads the players' record at rest and nothing past it. Its input
  is the maker's print record (`CampaignFolder.jsx` line 16) before its projection; of the fields P5 prints (a town's
  name, tier, population, culture and overview; its houses' names; its people's names and offices), none differs
  between the two audiences of `printRecordOf`. P1 to P4 are the maker's and read the maker's record, as ruled.
- WHICH RECORD THE PLAYER BOOK FOLLOWS ONCE THE MAKER'S CHOICES ARE MADE SHARE BY SHARE: the players' gain stores the
  maker's eyes and lifts in a share's own veil; P5 is cut under the resting veil (its own file's sentence: "A share's
  own deltas are not read"). That choice is the chair's to rule before P5 gains anything; see part 4, ROW P5.
- A FIND WAS SENT TO THE CHAIR BY MESSAGE AT 17:20 UTC. Its particulars are in the message alone.

## 4. THE PLAN PROPOSED FOR THE BUILDER, FOR THE CHAIR'S RULING (the start file's point 5)

THE PRINT FOLLOWS THE PAGE IT PRINTS; IT WRITES NO SENTENCE OF ITS OWN (N-90). Under the release bar (N-77): the order
names THE PRINTED DOSSIER, and P1 is the one print that prints the page's person cards with their quotes. So:

### ROW P1, THE SETTLEMENT'S PDF: BUILT

- (a) THE TWO LINES. On each person card of the Notable NPCs chapter (`src/pdf/sections/NotableNPCs.jsx`, both card
  forms, the quote at lines 192 and 410 today), directly above the card's quote, as the page stands them: the roots' line, then
  the bond's line, each one plain line, letter for letter what `rootsLineOf` and `bondLineOf` give the maker's page
  for that person, or none. Set as the quote's slot is set, in plain (not italic) type, no label, nothing beside them.
  The NPC Quick Reference (a table) gains nothing.
- (b) THE CHAPTER OF RUMORS. A chapter headed with the page's own label, "Rumors in <town>" (the head is a label, no
  sentence: N-145 point 5 (c)), in the place the page gives the tab: after History & Founding and before Faith & War
  (the World group's order: history, rumors, war, faith). One entry a rumor, in the tab's order: the telling (as the
  card's head); where it is heard; then, as the tab's fold holds them, "DM truth" over "<kind>. <what is so>" and
  "<tab>: <card's name>". A town with no rumor prints no chapter and no line in the contents.
- (c) WHICH VARIANTS: the chapter row `rumors` stands where `notableNpcs` stands: Draft Brief and Canon Dossier true;
  Timeline Packet and Campaign State false (those variants hold no person cards; the release bar adds nothing to
  them). The contents gain one row, "Rumors in <town>" or the plain title the contents already use for the tab, as the
  chair rules.
- (d) THE WORKER CARRIES NO TABLE (the rule of `tests/build/pdfWorkerNoVoices.test.js`): the lines and the rumors'
  words are made on the CALLER's thread in `src/utils/generateSettlementPDF.js`, beside `printedQuotesOf`, and posted
  to the worker as plain strings: a map from the person card's id to `{ roots, bond }`, and a list of
  `{ telling, heard, kind, so, card }` strings. The render worker's closure reaches nothing under `src/data/rumors/`,
  `src/domain/rumors/` or of `roots.js` and `bonds.js`. Nothing passes through the view model, so its golden
  (`tests/pdf/__snapshots__/goldenViewModel.test.js.snap`) does not move.
- (e) FILES (the builder measures them again): `src/utils/generateSettlementPDF.js`, `src/pdf/SettlementPDF.jsx`,
  `src/pdf/variants.js`, `src/pdf/sections/NotableNPCs.jsx`, one new section file under `src/pdf/sections/`, and
  `src/utils/pdfRender.worker.js` only if it must pass the two new props; the tests named in (f).
- (f) THE CASES, RED FIRST ON THE BASE, ONE PLANT EACH:
  1. THE LINES: for every person card the printed Canon Dossier carries, the roots' line and the bond's line the
     maker's page prints for that person stand on that card, letter for letter, or none; over a field of towns. Red
     today (none printed).
  2. THE CHAPTER: every rumor the maker's tab shows stands in the chapter with its telling, where it is heard, its
     kind, what is so and the card, in the tab's order; a town with no rumor has no chapter. Red today.
  3. THE VARIANTS: Timeline Packet and Campaign State carry no line and no chapter. Green today; a plant that sets the
     row true reds it.
  4. THE WORKER: its closure reaches none of the modules of (d). Green today; a plant that imports one into the
     section reds it.
  5. THE GUARANTEE FOR READERS, THE KEPT ONE: A THING THE READERS' RECORD WITHHOLDS STANDS ON NO PRINT FOR READERS.
     Over the field, the Player Book carries no roots' line, no bond's line, no rumor's telling and no rumor's kind,
     truth or card of the maker's. Green today; a plant that hands the Player Book the maker's lines reds it. It
     stands beside `tests/security/playerFilesAtRest.test.js`.
- (g) FOR THE CHAIR'S SIGNING, IF THE BUILD MEETS THEM (each a kept stop of COMMON point 16 if it moves): the
  contents' numbers 18 to 20 move by one where a chapter is inserted before Faith & War (a pin that moves by the rows
  of the change is the seat's to sign, N-96 (a); a golden is not); any register of the fields the PDF reads
  (`tests/pdf/pdfFieldManifest.walker.test.js`) gains rows for what the section reads; no byte ceiling of the PDF
  render worker was found by name under `tests/build` (the generation worker's is another bundle): the builder
  confirms before its push.

### ROW P5, THE PLAYER BOOK: NOT BUILT NOW; ITS GUARANTEE HELD (case 5 above)

It prints no person card and no rumor today, so it withholds nothing by being silent, and an absence is neither false
nor broken (N-77 (a) and (b)). WHEN THE PLAYERS' GAIN IS JOINED, if the chair orders it to follow the readers' page:
it would print, under a person's name and office, the lines AS THE PLAYERS' RECORD'S STAMP HOLDS THEM, and a section
of lifted rumors as words alone (the telling and where it is heard), read from the stamp's sites and never from a
maker's function; and only after the chair rules WHICH VEIL IT IS CUT UNDER (the resting veil, as today, or a named
share's own), since the maker's eyes and lifts live in a share. NAMED, NOT BUILT until both stand.

### ROWS P2, P3, P4: NOT BUILT (N-77 (e))

The Foundry module prints no quote and is no printed dossier; the campaign PDF and the World Book print no person card
(a name and an office) and no rumor. Each is named in one line and not built: the lines and the chapter on the
Foundry module's person pages; a rumors' entry in the World Book's town dossier.

### OLD BESIDE NEW, FOR THE OWNER: one town's printed Canon Dossier (Waldberg, a village, seed `pm1-print-village`)

THE PERSON CARD of Regina Lehmann, the Elder, in Notable NPCs:

| old (today) | new (by the plan) |
|---|---|
| Regina Lehmann; Elder; the card's pills; then the quote: "Volkera Koch and I have made each other better at the work." | Regina Lehmann; Elder; the card's pills; then "Of an old family here." and "Married to Pilgrim Klein."; then the quote as before |

Pilgrim Klein's card gains "Of an old family here." and "Married to Regina Lehmann."; the five other cards each gain
their roots' line alone ("Family here for generations.", "Of an old family here." twice, "Old family in the place.",
"Born and raised here.").

THE CHAPTER, new (no old: the print has none today), between History & Founding and Faith & War:

> Rumors in Waldberg
>
> Christoph Richter gives short weight, if you do not watch the scales.
> Picked up at the house of worship, from a bell-ringer.
> DM truth: False. Not this. What Christoph Richter does keep is on their card. NPCs: Christoph Richter
>
> Heinrich Lange crosses the street when Christoph Richter comes by; money is owed.
> Picked up at the citizen militia, from a watch sergeant.
> DM truth: Half right. It runs the other way: Christoph Richter owes Heinrich Lange. NPCs: Christoph Richter
>
> Heinrich Lange owes Christoph Richter, and has owed for a long while.
> Heard at the graveyard, from a gravedigger.
> DM truth: True. Heinrich Lange owes Christoph Richter. NPCs: Heinrich Lange
>
> Regina Lehmann and Pilgrim Klein keep each other close, and do not hide it.
> A gatekeeper at the citizen militia tells it.
> DM truth: True. Regina Lehmann and Pilgrim Klein are a pair. NPCs: Regina Lehmann

(The words are the joined tree's. Once the rumors' redesign is joined the print prints its words, since it reads the
tab's own function. The Player Book of the same campaign stays as it is: none of the above.)

## SIGNED BY THE SEAT (N-96)

- THE TOOL'S FORM: the measuring tool is kept in this lane's folder with its own config, as EXPORTS CHECK 1 kept
  its, so a successor runs it again alone; it is no test and no suite picks it up. The probe of the find was written
  under `tests/`, run by name and deleted before any commit; it is in no file.
- THE FIELD'S RECORD: the 528 towns are normalized as a save is (the players' gain measure counted them unnormalized);
  so its card counts differ slightly from that measure's on its older tip (15,280 cards here, 15,640 there).
- THE CHAPTER'S PLACE between History & Founding and Faith & War, by the page's own order of tabs; the cheaper of two
  honest readings (the other: last before the appendix).

## FOR THE OWNER'S SIGNING

Nothing from this seat. What the build may bring is listed in part 4, ROW P1 (g).

## FINDS

ONE FIND WAS SENT TO THE CHAIR BY MESSAGE AT 17:20 UTC. Nothing of it is in any file.

## RESUME PLAN (for a successor on another account, alone)

Nothing of the brief is owed after this report's push. If the chair asks for more:
1. Read COMMON-TWENTIETH, the start file `prompts/START-PRINTED-MEASURE-1.txt` and this report; fetch the record and
   read every entry of `CHAIR-HANDOFF-TWENTIETH.md` that names PRINTED MEASURE or this lane.
2. `npm ci`; `pdftotext` (poppler) and `python3` on the PATH. Run the tool from the repository's root:
   `PM_OUT=<scratch outside the repository> PM_ONLY=field,prints,sample npx vitest run --config
   docs/chair/2026-12-14/twentieth/printed-measure/tools/vitest.tools.config.mjs` (about three minutes). It writes
   `FIELD.json`, `PRINTS.json` and `SAMPLE.json`; part 2's tables are read from them.
3. If `lane/players-gain-build-2026-12-14` stands by then, read its composer's two sites (the lines and `town:rumors`)
   and say for ROW P5 which keys of the players' record carry them; nothing else of part 3 moves.
4. The find's particulars are the chair's; a successor learns them only from the chair.

## CLOSE

`PRINTED MEASURE 1 MEASURED <the sha of this report's commit>`, said to the chair by message.
