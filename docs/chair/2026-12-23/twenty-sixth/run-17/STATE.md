# RUN 17, THE STATE

## REPORT

- 36 files, 90 red cases. 51 of them, in 24 files, are DIAL 5's by its page of 19:06; I left them. 39, in 12 files, are mine: 38 green, 1 red for you.
- The red one: tailDefeconSafetyLines #16568 r2r-hamlet-54 (FOR THE CHAIR 1).
- One finding about the site, not cured because it moves forged places: an occupied place is told of "the ailing ruler" it does not have (FINDINGS 1).
- No question was softened, no case deleted or skipped, no list shortened, no floor moved. A new seed has its premise asserted first, or the case's own anchor says it.
- My 12 files run by name: 206 cases, 205 green. The type ratchet and the linter: exit 0 each.
- DIAL 5's versions of the other 24, run at its tip 46ec17a8c2: 133 cases, all green.
- Nothing on the site was changed: no file under src/ is in this lane.

## FINDINGS

1. MEDIUM. An occupied place is told of a ruler it does not have. Seeds: r2r-city-228, r2r-village-181, r2s-occupied-metropolis-10 (37, 46, 50, 62, 91).
   - Lines, on the current succession quarrel: "The ailing ruler wants a final errand completed before naming a successor" and "Someone is poisoning the
     ruler slowly, and someone in the household knows".
   - Why untrue: the same page says the government is the Occupation Authority, held by The Occupiers, "External administrative body; all significant
     decisions require approval or reversal". No one person rules there, has a household there, or names a successor.
   - Written by: src/data/historyData.js:1146-1147 (the two rows) and src/data/troubleHooks.js, succession_crisis, at 1 and at 2 (their second home).
     Both refuse a council, an elder and an empty seat, and not an occupier.
   - Measured: 8 of the 277 occupied places in my cache (27 of random crises, 150 hamlets, 100 metropolises).
   - Smallest cure: 'ruler: occupier' added to the excludes of the two rows in both homes; the next line of the pool prints. It moves letters of forged
     places, so it is not cured here.

## RE-KEYED (file, old seed, new seed)

- tailCrisisIronHooks: r2r-town-113 to 2, -1 to 15, -31 to 1, -64 to r2r-city-181; KEEP r2r-town-26 to r2r-city-8.
- tailDefecon5RecordCures (recorded again, same seeds): r2s-succession_void-metropolis-3, 2034 to 6330; r2s-wartime-metropolis-2, 20281 to 20519.
- tailDefeconBatch3Lines: r2s-politically_fractured-city-2 to 53; r2r-metropolis-9 to 12; r2s-famine-city-0 to 30; KEEP r2r-town-1 to 15, r2r-city-49 to 13.
- tailDefeconBatch4Lines: r2r-city-1 to 17.
- tailDefeconSafetyLines: r2r-village-49 to 79, -53 to 23; r2s-wartime-town-154 to 117; KEEP r2r-village-10 to r2r-city-9 (no village and no town of 400),
  r2s-recently_betrayed-town-3 to 1.
- stressFactionsClaimWhatTheRecordHolds: r2r-town-96 to 50; r2s-recently_betrayed-town-160 to 234; r2r-city-259 to 31; KEEP r2s-religious_conversion-town-8 to 4.
- troubleHooksPools: hxd-metropolis-61 to 22.
- upkeepCapacityGaps: cold-hamlet-123 to 5 (the lowest where a church of its own would count); cold-wartime-town-75 to 1.
- upkeepHired: agree-village-30, -40, -45 to 17, 102, 120; cold-village-130, -139, -168, -193, -220, -46, -65, -73, -98 to 248, 287, 368, 370, 378, 407, 418, 441, 443.
- w2FixData2History: review-w2b-1 (thorp) to 9, -11 (village) to 7, -24 (city) to 5: the lowest with a surge told with its ground named.
- w2FixDataHistoryItems: rww-city-calm-1 to 23; rpf-thorp-occupied-13 to 0 (its detail only); rr2s-village-calm-port-1 to 22; rww-village-religious_conversion-1 to 19;
  rpf-village-occupied-13 to 59; rww-village-under_siege-1 to 4; rpf-hamlet-occupied-13 to rww-hamlet-calm-6 (occupiers rule every occupied hamlet now, never a
  council); rww-metropolis-infiltrated-1 stands, its anchor the tension it carries today.
- wartimeForgesSmith: presume-town-655, -743, -975 to 64, 195, 398 with the war set by the form's own setting (none of presume-town-0 to 3999 shows it by itself).

## CURED ON THE SITE

None.

## GATES

- npm run typecheck:ratchet: exit 0
- npm run lint: exit 0

## FOR THE CHAIR

1. tailDefeconSafetyLines #16568 r2r-hamlet-54 stays red. A thorp or a hamlet can no longer read Dangerous: since d2c40b09df its neighbours' hold gives at least
   0.75 and the band begins under 0.6 (src/generators/safetyProfile.js, communityOrderBonus). None of 400 thorps, 400 hamlets and 150 hamlets under each of
   fifteen crises prints the small places' line, and none with the form's own settings (no force, crime at its highest, a plagued land). The sentence
   "Residents protect themselves through their neighbours, or by paying whoever is strongest." is out of reach at birth. To rule: the row goes, or the band moves.
2. FINDINGS 1 asks for a change under src/data, which moves letters of forged places. DIAL 5 waits for the forge's last tip: if you want it, before that tip.

## LEFT, AND WHY

- 24 files are DIAL 5's (named under RE-AIMED on its page): stewardNoteReadsWhole, stressLateReRead, tailDefeconExportSide, tailDefeconMadeListTableRows,
  tailDefeconMadeListWhole, tailDefeconServiceLines, tailDisplayCivic3V3, tailNarrativeRows, tailTies2Batch1, tailTies3Batch1, tailTies4Batch1, tailTies4Batch2,
  tailTies4Batch3, tailTiesBatch1, tailTiesBatch2, tensionTemplateDeclaration, terrainPoolsHookLines, timberHookForestHeld, timberManagedFelling,
  tollNamePrintedEverywhere, truceRowAndOneDominant, urbanBandInstitutions, warContractsSecretProsperity, worstEventLine.
  I had pushed 15 of them before its page came (4560661ea, 20f4013d4). They are put back as they stood at f86e58fae, so that its lane joins clean. On this lane
  alone they are red.
- lane/dial-7-2026-12-23 has no page yet and touches none of my files. lane/dial-6-2026-12-23 is not on GitHub.
- tests/security and the rider's fence: not run, not touched.
