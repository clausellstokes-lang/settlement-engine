# OLD REDS, PAGES: STATE (lane/old-reds-pages-2026-12-25, cut from lane/join-7-2026-12-25 at 073c3e9ae)

The list is pages.md beside this file: 89 cases in 55 files. On the lane as cut 21 of them were green already and 68 were red, with one new one
(pageCensus, r2s-succession_void-city-0). lane/join-7-2026-12-25 is merged in at 3d721b8ad8 (power-says and audit), and the whole list was run again on that tree.

Now: two real faults are cured, one larger one is left and keeps one case red, 11 cases in 8 files wait for the records of the close, and the rest is green.
The last run, on the merged tree: the 55 files, the three that read the cured lines and the fence, 452 green and 12 red, each of the 12 named here.

## Real faults, cured

1. The line that says who stands for each power in a conflict printed the powers as bare words, where every other name on a settlement's page is a link.
   Settlements links-village and links-own, pages Overview and Power. Before: "... for the Manor", bare. After: the same words, "Manor" a link to that power.
   Cure: src/components/new/tabs/PointPeopleLine.jsx, the words go through the page's one linker (MentionText).
2. The same fault in what the merge brought: under "What they say" the power each line is about stood as a bare word at the left (30 on links-own, page Power).
   Before: "Gentry", bare. After: "Gentry", a link. Cure: src/components/new/tabs/power/PowerSays.jsx, one line, the page's own linker.
No word was written or changed on any page. Both are held by tests/ui/everyNameIsALink.test.jsx, red before and green after.

## Real faults left

1. AN INSTITUTION HAS TWO NAMES ON ONE PAGE, wherever the culture gives it a name of its own. The Institutions page, the links and the headings print the culture's name; the
   sentences about people (what somebody wants, their constraint, their place, their secret) name it by the common label, because a birth writes them so.
   - Kottadih (sa1r-village-hills-12, a South Asian-inspired village), page NPCs, Ashoka son of Nidhidatta: "Keeping the druid circle in repair takes alms, and alms come slowly
     when nothing troubles people." The same village prints "Grove circle" everywhere else.
   - Stavvoll (r2r-village-0): "Leave more money at the house of worship than there was when they took charge." The village's house prints as "Temple".
   How often: 101 of 150 settlements (r2r village, town and city, 0 to 49) hold at least one such sentence, 181 in all.
   Where: src/generators/people/goals.js :: houseFill, asked nine times there and once in src/generators/npcStructure.js (line 692); src/data holds the secrets' own words. The one door for
   the name is src/domain/display/churchLinesElsewhere.js :: houseNameShownIn(house, record).
   Proposed: houseFill asks that door with the settlement at birth, or npcGoalShownOf and npcOnImportsOf (src/domain/display/npcInteriorityRead.js) read their sentences
   through it at print, which reaches saved settlements too. It moves no draw but many sentences, and lies in files the forge's and the people's builders hold, so it was not done here.
   Two readings are possible: "house of worship" may be meant as the plain word for any of them. "Druid circle" beside "Grove circle" cannot be read so.
   Keeps red: tests/components/groveCircleSixSurfaces.test.jsx, "the South-Asian-inspired town" (the control beside it is green).

Seen on the way, not proven a fault, for whoever holds the conflicts: r2r-city-27 has a quarrel between the Military and Organized Crime over "Military conscription of guild apprentices".

## For the close

Take these once, when the forge stands still. Each difference was read; none hides a fault.

| file | door | what moves, and why that is right |
|---|---|---|
| tests/ui/dossierWordsHold.base.json | DOSSIER_WORDS_RECORD=1 npx vitest run tests/ui/dossierWordsHold.test.jsx | 1081 of 1386 cells: births and words moved since the record. No tab came or went for any audience, none lost more than 60 in 100 of its characters, and the sums by audience differ by 0 to 3 in 100 |
| tests/ui/safetyReaderBytes.base.json | SAFETY_READER_BYTES_RECORD=1 npx vitest run tests/ui/safetyReaderBytes.test.jsx | 3289 of 3300 hashes, for the same reason. Read on 84 of the 300 settlements: the line beside the Safety label that is the maker's alone stands on none of the readers' pages. The Foundry journal, the maker's own file, says it since fb9f5b3966, so the head of that test should say so |
| tests/components/__fixtures__ of createFirstScreen.guards (2 files) | npx vitest run tests/components/createFirstScreen.guards.test.jsx -u | two sentences in each: the first lines of Mossgate and Black Crag, by the wording pass (6b022ba5f1). The builder of the examples may change them once more |
| tests/components/dossierPhoneFloorAllViews.test.jsx, MOBILE_BASELINE and DESKTOP_BASELINE | by hand, from the test's own message | Notes/Chronicle is new and Notes/Versions falls 3 to 1 (the Chronicle moved, 92dbd4f13a); nine views move by the births: Overview 19 to 21, Plot hooks 86 to 87, Defence 40 to 39, Economics 40 to 34, Institutions 221 to 223, Services 105 to 102, History 21 to 20, NPCs 413 to 400, Relationships 214 to 212, Rumours 12 to 11. Every count under a floor is still nought |
| tests/components/magicAudience.test.jsx | by hand, the last line | 66 to 63 (3 times 21 of the 300). The list of failures above it is empty |
| tests/components/magicMeasuresApart.test.jsx | by hand, the last lines | 28 to 27 of the 300. The list of failures above it is empty |
| scripts/census/page-census.register.json, grid | node scripts/census/page-census.mjs --grid --shrink lowers a row; it refuses one that rose, so the second goes in by hand, with the chair's word | r2s-succession_void-city-0 loses P16three (a finding gone). r2r-metropolis-0 gains P18, "a count range": the instrument reads a chain's stored list of institutions ("Craft guilds (5-15)" for Bowyer & fletcher), which the page prints without its count; the Economics page of that metropolis was drawn and holds no such range |
| tests/lib/instantWorld/mundaneRealmAcceptance.test.js, the RECORDED-CENSUS line, and the MG-4 block of docs/DESIGN_REALM_MAGIC_TOGGLE.md | by hand, both | institutions 102 and 105 to 103 and 106; services 123 and 134 to 135 and 142; members, powers and events stand. The realm without magic is still no thinner by the test's own bounds, which are green |

Two more hold figures of one birth and may move again before the close: tests/pdf/pdfCureFoodBalanceImports (five figures of one city) and tests/components/defenseUnderworldLine (one figure).

## The table

Kinds: R real fault, S the sample moved, W the words or the page were changed by a decision, N a record, G green on the lane as cut.

| file | cases | kind | what was done |
|---|---|---|---|
| components/bar3LabelWords2 | L1c | S | village-13 to village-8, town-44 to town-16 |
| components/bar3LabelWords3 | item 0; L3b | S | town-29 to town-71; besieged city-2 to city-1; the two that keep, hamlet-0 to hamlet-7 and village-7 to village-40 |
| components/bar3ServicesRows | CURTAILED; KEEP_STOPPED | W | a marked house is described as in ordinary times (1a01cedf90); a control holds that this line tells no siege |
| components/createAdvancedCensus | free; premium | W | one row more, the Household levy (b04432ed7a) |
| components/createFirstScreen.guards | idle; refusal | N | for the close |
| components/crisisStoppedRows | S5; S6; batch 2 | S | five rows keyed again; the salt row has its new words (d3583ad1a8). A toll needs a taker since b04432ed7a |
| components/defenseUnderworldLine | the premise | S | rand-34 to rand-60 |
| components/displayEconCrisisMarks | NOT; TWIN | S | tolls: plague thorp-2 to town-4, hamlet-0 to besieged town-19 |
| components/doorSites.walker | every row's file | W | the row of OutputContainer.jsx leaves tests/helpers/doorSites/works.js (92dbd4f13a) |
| components/dossierPhoneFloorAllViews | desktop; phone | N | for the close |
| components/economicsImportsAreArrivals | item 15 | S | besieged city-0 to city-3 |
| components/economyPostureShown | non-vacuity | S | ar-village-38 besieged to ar-village-25; the sample is kept whole |
| components/goalNotCrossed | 3 | S | cast again as handlerNotCrossed is: the town is found by what the case needs, and throws if none has it |
| components/governmentNameTwinPage127 | city-134; town-7 | W | the possessive (1eff59dd9b), one line for one reason (b4233b9ec0); after the merge also what a power says, chosen by its first name (59b80f109d) |
| components/groveCircleSixSurfaces | the town; the control | R left; S | -609 to -12; the first stays red, see "Real faults left" |
| components/handlerNotCrossed | 6 | G | |
| components/historyTab | dp-city-47 | S | to dp-city-188 |
| components/kindClaimNotFlat | 3 | S | kinds-2 to kinds-121 |
| components/leftChainCards | L7 | S | one metropolis of the three left; no other town of the 900 shows it |
| components/magicAudience; magicMeasuresApart | the 300, one each | N | for the close |
| components/magicRoleFoodProvision | KEEP | S | thorp-0 to village-7 (no thorp of 150, no hamlet of 100) |
| components/npcCardAllegianceHandler | the town | S | another person of the same town |
| components/pageCensus.walker | metropolis-0; succession_void-city-0 (new) | N | for the close |
| components/pdfCureRoutes3 | the rail | W | the label's one reader (c8e0549f97), held in both files |
| components/pdfCureStampServedExports | 2 | S | -438 and -330 to -240; no thorp of 1,400 sends out contraband alone, so that one is made from -240 by taking the other good off |
| components/publicProseVeilInvariance; publicProseVeilOnce | one each | S | soak1k-40 to soak1k-15 |
| components/sectionSearch | 3 | W | one row more, the Household levy (b04432ed7a) |
| components/tailCrisisK26 | 1 | G | |
| components/tailDisplayCivicBatch1 | true siblings | S | the same hamlet's name today |
| components/tailDisplayCivicBatch2 | cured; true | S | city-1 to city-35, city-10 to city-13, besieged metropolis-18 to r2r-metropolis-234 |
| lib/instantWorld/mundaneRealmAcceptance | recorded census | N | for the close |
| pdf/chainStateThreeSurfaces | under a siege | S | r2r-hamlet-0 is born under today's law, which stores the lack; the tab's side asks the tab's own reader of today (cdd74740ca) |
| pdf/cultureBlockTwoSurfaces | r2r-town-6 | S | a birth deals the lordly row only under a lord (42af2fc9ea), so the case is a town saved before; a control prints the row where a lord rules |
| pdf/foodFiguresEverySurface | the guard town | S | town-44 to town-9 |
| pdf/governmentInPrint | the head | W | "One family keeps the seat." is not said twice (7772bd93b1); a line holds that it is gone |
| pdf/headlinesTrueToSection | Uaxachuitz | W | "precious metal veins", the ground's one name (ed390b7f50) |
| pdf/pdfCureFoodBalanceImports | Uaxachuitz | S | the same city's figures today |
| pdf/pdfCureGoalResourceKeys | Golemiposad | S | no birth stores a key (854 read), so the case is a town saved before, and a line holds that a birth stores none |
| pdf/recordBatteryReceiptOnly | 1 | S | soak1k-3 to soak1k-67 |
| pdf/tailDisplayCivic4V11 | 2 | W | "Available" and "Depleted" where "Nearby resources" stood (b4233b9ec0) |
| pdf/tradePillWordEverySurface | 1 | G | |
| ui/curlyMark | 2 | G | |
| ui/defenseTabFlow | magicDependency false | S | magic brings this port some of its food now, so that is set aside with its chains |
| ui/dossierWordsHold; safetyReaderBytes | one each | N | for the close |
| ui/everyNameIsALink | village; own | R cured | above |
| ui/hamperInstitutionWord | 1 | G | |
| ui/newCampaignSwitch | 1 | G | |
| ui/pricesOnPages | PDF; journal | S | bread to grinding, beds to bread: in none of 200 besieged towns have the bakers anything to bake with |
| ui/relationshipsLookMount | 3 | G | |
| ui/shareSheetClosesServed.pglite | 1 | S | -27 to -29, and the fourth hidden holder |
| ui/suggestionTallyTownPages | the powers' page | W | Save waits until what follows is worked out (802ab1eb3a). It was no matter of time: the press fell on a closed button |
| ui/whatChangesFollows | 6 | G | |

Count of the 89: G 21, S 39, W 16, N 10, R 3 (two cured, one left). T none.

## How to run the proof again

npx vitest run --maxWorkers=4 <the files named in pages.md> (nine minutes on four cores; the two hash records take most of it).
Also tests/components/powerSaysRows.test.jsx, tests/components/powerSaysServed.test.jsx and tests/ui/conflictPointPeople.test.jsx, which read the two cured lines, and
tests/property/espionageRiderDormancyFence.test.js: green, its number unmoved.
