# S-D CENSUS — the food and safety units, function level on all 1,800 births (SURVEY-FINAL, 2026-11-28)

Measured 18:00–18:53 UTC (`date -u`). BASE: the pre-S-D tree 07b024fd8 (the line merged, S-A-5 in); TIP: b99b16928 (F1, F2,
F3, Y2, Y1 and the two fixes after them). The harness (`tools/harness-sd.jsx`, bundled per tree by the S-A method,
`tools/run-sd.sh`) re-births each town of plan C and plan V (900 each) and reads, through the tree's own code: the record's
hash; the Economics tab's food sentence (EconomicsTab rendered); the Daily Life fare and recent-changes lines
(`deriveDailyLife`, owner); the Defense tab (owner) for DS-DEF-3 Safe#4 and Very Safe#5; the safety line for the owner and
for a reader's shared page (`deriveSafetyLine`). The census is the per-town diff BASE → TIP. CONFIRMED (executed).

| unit | what moves | C | V | examples |
|---|---|---|---|---|
| — | **records (the born record's hash)** | **0** | **0** | 0 of 1,800 moved; 0 errors |
| F1 | the Economics tail "…, with some to put by against a bad year." → "…, though little of it is kept for a bad year." (stores < 3) | 408 | 283 | C dp-thorp-0, dp-thorp-2, dp-thorp-3 |
| F2 | the fare's S4 "…what is left over is shared or put by." re-drawn in its branch (stores < 3) | 24 | 28 | C dp-thorp-27, dp-thorp-43, dp-hamlet-8 |
| F3 | DS-WAR-2 `economic · strained` #2 (draws only from a campaign's war picture) | 0 | 0 | held by the declaration |
| Y2 | DS-DEF-3 Safe#4 off the owner's Defense tab (a crime wave) | 0 | 2 | V dp-town-100, dp-metropolis-96 |
| Y2 | DS-DEF-3 Very Safe#5 | 0 | 0 | prints on no page of either corpus |
| Y2 | calm C3 "It has been a quiet stretch…" re-drawn (a crime wave) | 1 | 3 | C dp-metropolis-22; V dp-thorp-24, dp-city-133, dp-metropolis-107 |
| Y1 | (i) "The {force} keeps order in the streets, but crime is rising all the same." (owner) | 0 | 5 | V dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8 |
| Y1 | (ii) "Visitors can walk anywhere at any hour, though what crime there is keeps to the back rooms; …" (owner) | 0 | 15 | V dp-city-26, dp-city-61, dp-city-84, dp-city-89 |
| Y1 | the reader's safety line | 0 | 0 | the floor: no reader's line moves |
| Y1-b | the reader's Very Safe sentence → "The {force} keeps order in the streets." (no force: "Order holds in the streets."), every Very Safe town's shared page (`deriveSafetyLine` over the served record, the default veil) | 0 | 75 | of them 3 with no force named; C holds no Very Safe town |

Notes. Y2's Safe#4 and Very Safe#5 are read by a second pass over the crime-wave towns only (C 119, V 122; `tools/harness-sd2.jsx`):
the first harness did not open the collapsed "Criminal Architecture & Public Order" section, so it saw Safe#4 on 5 pages,
not 11 (the full render's count); an exclude on `crime wave` can move only a crime-wave town. Y1 (ii) moves 15 V pages, not
the 19 `crime: organized` towns of S-D-SAFETY.md: the ruled condition is an organised criminal HOUSE on the live roster
(`criminalStructureKeyOf` over the houses alone), and a town whose organised structure is a criminal POWER with no premises
is not one. Not counted: the shared pages' other lines (the reader's safety line is counted, 0), and Foundry (it prints
none of these lines).

**CORRECTION (2026-11-29; the survey's reader, finding 7; CONFIRMED by this seat's own render):** the sentence above said "the
PDF and Foundry (none prints the Economics tail, the fare, the recent changes or the safety line)". THAT WAS WRONG FOR THE PDF.
The PDF's Identity & Daily Life chapter (`pdf/sections/IdentityDailyLife.jsx :: dailyLifeLinesOf`) derives the page's public
slots itself (`domain/dailyLife.js :: deriveDailyLifeSlot` over `DAILY_LIFE_PAGE_SLOTS`, on the owner's gated print copy) and
passes NO audience, so it prints what the Daily Life tab prints for every audience (the owner-only `commoner_resentments_dm`
never prints in it): the fare's S4 and the recent change C3 among them. Counted by that function on every C and V birth
(`tools/harness-pdf.jsx.txt`): S4 in the PDF chapter, 07b024fd8 C 30 | V 32, the tip C 6 | V 4 (F2 moved C 24 | V 28, as the
tab); C3, 07b024fd8 C 18 | V 14, the tip C 17 | V 11 (Y2 moved C 1 | V 3, as the tab). The Economics tail (F1) and the safety
line print on no PDF page (true as written).

## THE CALM POOL BESIDE A CRIME WAVE (S-D-Y2-d, the chair's rulings of 04:03 and 04:39 UTC, 2026-11-29)

| unit | what moves | C | V | examples |
|---|---|---|---|---|
| Y2-d | a wave town's calm recent change (C1, C2, C4 to C7, each now `no crime wave`, as C3) → C8 "Little has changed of late, except that people lock up more carefully than they used to." (the chair's words; `needs: crime wave`); the owner's page, a shared page and the PDF chapter alike | 17 | 22 | C dp-thorp-62, dp-hamlet-75, dp-town-20; V dp-thorp-24, dp-city-143, dp-metropolis-107 |
| Y2-d | empties (a wave town left with no admitted calm line) | 0 | 0 | C8 admits every one |

Counted on 07b024fd8 and the tip by the owner's derivation (`tools/harness-rd.jsx.txt`: C 17 of 119 wave towns, V 22 of 122,
the same towns on both), then the 39 re-derived after the cure: 39 of 39 on C8 on all three surfaces. V dp-city-143, a Very
Safe wave town, prints both new lines and they read as two sentences: the Defense tab's "Jingang is still a safe place by any
fair count, but there has been more theft and trouble of late than people here are used to." and the Daily Life tab's "Little
has changed of late, except that people lock up more carefully than they used to." The other four Very Safe wave towns take
another branch for their recent change.
