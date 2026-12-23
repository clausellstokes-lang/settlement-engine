# RUN 21: STATE

REPORT
- 32 files, 86 red cases: 81 are green, 5 stay red in 4 files, each for a reason named below. No expect was taken out, no case skipped.
- Five findings on the site. Two cured in the town editor (F3 a repeated tell, F4 agents left with a removed handler). Three open:
  F1 "more weight than whoever holds the seat" is untrue in 25 of 200 slave revolts; F2 renaming the ruling power moves who the houses back,
  in saved places of the older law; F5 a poor place at a plague's onset has no line under its prosperity header (11 of 1,800).
- F1 and F2 are read by the forge and F5 wants words, so none of the three was touched; the smallest cure of each is written down.
- Still red: powerRename (F2); removalLeavesNoWords and voicePlan's variety case (FOR THE CHAIR); two of townCartographyCalibration (DIAL 5's).
- To be ruled: the armoury's siege line; whether the older variety case follows V-8 (7); whether the test's causeOf follows V-4 C-2.
- Last run of the 32 files by name: 5 red, as above. typecheck:ratchet and lint: exit 0. Neither the whole suite nor a browser was run.

FINDINGS

F1. A stored stake says a power "already carries more weight than whoever holds the seat" where the record's own shares say
it does not. (Crisis tab, print and journal: "The Rebels gain: already carry more weight than whoever holds the seat".)
- Seeds: r2s-slave_revolt-town-3 (The Rebels 19, the Artisans in the seat 20), r2s-slave_revolt-town-0 (19 and 19),
  r2s-slave_revolt-hamlet-1 (The Rebels 35, the Merchants in the seat 52). And the other way round: r2s-slave_revolt-city-1
  (The Rebels 26, the Officials in the seat 15) is told only that they lead the revolt.
- Measured: of 200 slave revolts (50 each of hamlet, village, town, city) 89 say it and 25 of those are untrue; of 300 r2r
  towns and cities, 3. It was so before the tuning too (79 and 26 at bfd3bae1dd).
- Written by: src/generators/steps/resolveCrisisCast.js (src/domain/crisis/crisisCast.js, deriveStakes) reads the shares;
  src/generators/power/crisisBonds.js (settleCrisisMoves) moves the shares after it.
- Smallest cure: the stakes alone are derived again on the shares settleCrisisMoves hands back. A forge writes it: not touched.

F2. Renaming the power that rules moves who every house backs, and in a town where a maker pushed a house it moves the
powers' shares.
- Seed: ts5-hamlet-0 of tests/domain/townEdit/powerRename.test.js, the Lord's steward pushed wholly to the Manor, then the
  Feudal Stewardship renamed: 44 becomes 50 and the Manor's 39 becomes 33, though a rename may move no figure.
- Where: only a place from before the law of the governments (the case forges one; saved places are such). 13 of 40 of those
  move; of 40 born today one house in one town moves by a point (ts5-town-6, the Vintner, 53 and 47 to 52 and 48: the odd
  point of a half goes by the A to Z order of the names).
- Written by: src/domain/institutions/backingBase.js, baseContextOf: the form of rule is read off the ruling row's NAME
  (ruleFormOf(ruleNameOf(...))), and a new name has none, so the part owed to the seat falls away.
- Smallest cure: read the stored verdict first, as the other readers do (the renamed row keeps kind.form; the family above,
  one kind or representation would stand beside it at the rename). The forge's readers read this file: not touched.
- tests/domain/townEdit/powerRename.test.js, "through the door, on towns plain and pushed", stays red for it.

F3. CURED. A person added by the drawn add could carry a tell another person of the town already has, though free ones were left.
- Seed: amend-m2-10 (metropolis, riverside, port): the new fishmonger "speaks of himself in the third person when angry", as another
  does; twelve lines were free.
- Written by: src/domain/townEdit/addPerson.js (heldLinesOf, heldSecrets): the drawn line says "themselves", the held ones "himself"
  or "herself", and they were compared letter for letter. Now both are read in one form (heldCardLine).

F4. CURED. Remove the only person who could handle a criminal power's secret agents, and the agents' cards still pointed at the
removed person; the list of what the removal left did not say so.
- Seeds: amend-m2-4 (Adelhart Krause, the gang boss: two agents), amend-m2-5 (Winbolt Wegdorfer, the gang boss: four agents).
- Written by: src/domain/townEdit/removePerson.js (R-4): the old handler was not taken off before the rule was asked, and where the
  rule has no one it writes nothing. Now it is taken off first, and the editor's own line for it ("who still answers to someone in
  secret, with nobody between them") is listed.

F5. A poor place at the onset of a plague has no line under its prosperity header: the page prints "Poor" and nothing that says how.
- Seeds: dp-village-13 (settType alone), and ten more of 1,800 (C dp-thorp-129, dp-city-5, dp-metropolis-65; with the form's own
  settings dp-hamlet-49, dp-village-13, -111, dp-town-28, -99, dp-city-10, -72). It was so before the tuning too (3 of 720).
- Written by: src/data/dossierStateProse/economy.generated.js, DS-ECO-1, "COMBINATION C4: a low rung on a working approach": five of
  its eight lines refuse the plague's onset, the other three need a siege.
- Smallest cure: one line more in that pool for `crisis: plague_onset`. The words are the chair's or the owner's: not built.

FOR THE CHAIR
- tests/domain/townEdit/removalLeavesNoWords.test.js, "a siege removed takes its words along" (rm-words-1) stays red. The siege
  leaves; the person whose siege secret leaves with it is dealt another from their own trade's lines, and that one says "In a siege,
  the stores would come up short, and the books would show where the weapons went"
  (src/data/people/titleSecretsPresentations.js, line 584: the citadel's armoury). The line is told in peace as well and is true
  there, but right after a maker removes a siege it reads as a word left behind. Either the line is said without the word
  ("If the stores were counted ..."; it is forged text) or the case is told that this one line is no siege's. I changed neither.
- tests/domain/voices/voicePlan.test.js, "THE VARIETY RULE (ruling 9)", stays red on dp-village-5. The Military's card is signed by its own
  village watch (transactional, a temper already heard on the tab) while four people of other powers, welcoming, were still free. Ruling V-8 (7)
  orders exactly that: the card's own tier first, then an unheard temper; tests/domain/voices/voicesRulesHeld.test.js holds that order and is
  green. This older case still asks the rule as it stood before V-8 (7), over every tier. The site is right. To be ruled: the case asks among
  the people of the drawn speaker's own tier (one filter), or it is struck as held elsewhere. That narrows its question, so I did not.
- The same file, the helper causeOf of ruling V-2: it counts every member of an instigator's gaining power as the cause; ruling V-4 C-2 (later the
  same day) leaves out the instigators alone, and the site does so (src/domain/voices/cardsOf.js, line 273). They agree wherever that power
  has one member (dp-village-98) and differ at dp-village-69 and at dp-village-98 under the older law. To be ruled: the helper follows C-2.
- voicePlan V-9 (12): no town of 400 each (village, town, hamlet of V; village, town of C) holds two inn-family houses without beds any more. The
  case went to V dp-city-40, the same rule in the watch's family of houses, with a plant that shows the premise.
- hxd-town-0 to -1199 quote no true bond in a whisper, false ones alone; wd-town quotes its first at -772. No bar is broken; said for the record.

RE-KEYED (file: old seed to new seed; the causes stand in each commit and beside each case)
- bf247dcf8
  - tailCrisisBatch7: slave_revolt town-0, -3 to -1, -2; city-1, -2 to -9, -12; metropolis-0, -5 to -6, -8; village-9 to -0; town-7 to -19
  - tailCrisisBatch8: plague town-1 to -5, metropolis-0 to -48; indebted metropolis-3 to -8, city-1 to -0; infiltrated village-0 to -4;
    succession_void town-3 to -4; wartime village-0 to -30, city-6 to -12; famine city-0 to -89
  - tailDefeconDisplayLines: occupied town-15 to -16; r2r-town-58 to -17
  - tailDisplayCivic2Batch1: plague city-0 to -10; famine town-0 to -1
  - tailDisplayCivic3V1: r2r-town-7 to -145; r2r-city-37 to -62 and -1; r2r-metropolis-8 to r2s-succession_void-city-55
  - tailDisplayCivic4BatchA: r2r-town-1 to -0, -149 to -25, -0 to -11
  - tailDisplayCivic4BatchB: r2r-city-33 to -74, -15 to -5, -58 to -107; r2r-thorp-12 to -2; r2r-town-18 to -33
  - tailDisplayCivicBatch3: r2r-city-12 to -3; r2r-metropolis-44 to -8; city-72 the same seed, its people renamed
  - tonightOwnGoal: village-politically_fractured-2 the same seed, the instigator renamed
  - tonightSheetCast: the same seed, the house's label as printed
- e4ad56360
  - houseAbsorb: amend-m2-10 to -34; setQuarrel: k-13 to k-69
  - personAttributeSecret: amend-m2-66 joins the fourteen; addPersonOverlay: amend-m2-74 joins them
- b76a6770f
  - undercityConnectivity: uc5-acc-town-plains-9 to -14; undercityMonotoneComponents: uc2-acc-town-mountain-36 to -45
  - troubleLawSavedTown: visitor-city-3 to -0
- 7e6d7dd07
  - viabilityTruePage: r7x-town-68 to -145; C dp-town-101 to -5; dp-thorp-99 to -264 and -6; dp-village-141 to -295 and -9; dp-thorp-105 to -8;
    dp-town-83 to -23 and -13; V dp-city-2 to -7; dp-village-5, -13 to dp-thorp-306, dp-hamlet-190; dp-thorp-13 to -24; dp-metropolis-138 to -0;
    dp-village-19 to -82; dp-town-16 to -52; dp-village-94 to V dp-village-94, C dp-village-299, dp-town-141; dp-thorp-17 to dp-hamlet-19;
    V dp-metropolis-121 to -85
  - viabilityRenderedPage: soak1k-361 to -326; dp-thorp-17, -99, -106, -113, -145 to -6, -23, -41, -203, -244
- f8514ef39
  - traditionNeedsHeld: dp-hamlet-7 to -16; dp-town-1, -8, -11, -24, -27 to -38, -52, -78, -82, -146; dp-city-5, -27 to -52, -70;
    dp-metropolis-121 to -61
  - verySafeWaveLine: V dp-city-8, -104, -143 to -26, -82, -90; dp-metropolis-8, -89 to -88, -98
- 82df9a5e5
  - voicePlan: dp-village-98 from the older law to today's, dp-village-69 added beside it; dp-hamlet-12 the same seed, the governor's new card;
    dp-village-67 and -86 to -116; dp-thorp-70 to -320 (two cases); dp-village-27 to -234; V dp-village-80 to V dp-city-40; dp-hamlet-64 to -147
    (two cases); V dp-hamlet-98 to -179; dp-town-405 to -533 (a split seat: both rows are asked)
  - voicesRulesHeld: dp-village-116 joins the sample
  - voicesWhisper: hxd-town-163 to wd-town-772; hxd-town-348 to -847
  - voicesRoots: the same towns; the test's own reader of a family merged two fathers of two-word names (Samra Krestos, Gabra Krestos)
- Recordings no door signs, a commit each
  - e9d4d4652 goodFit: 236 to 216; 06ce62c83 personAttributeName: [487, 5] to [491, 4]; adce207e1 removePerson: 492 to 495

CURED ON THE SITE
- 97a368d6d src/domain/townEdit/addPerson.js (F3); 4544c7987 src/domain/townEdit/removePerson.js (F4)

LEFT
- tests/domain/townCartographyCalibration.test.js, 2 cases: its manifest is written through the signed door and DIAL 5's STATE names it. Looked at
  for the site's sake: no building stands on another in the six largest towns; only the recorded counts moved.
- powerRename (F2), removalLeavesNoWords and voicePlan's variety case (FOR THE CHAIR): 1 red each.

RESUME PLAN
- Nothing is in hand. When F2 is cured in backingBase.js, powerRename is green as it stands.
- When the chair rules on the variety case and causeOf: both are in tests/domain/voices/voicePlan.test.js, one line each.
- When the armoury's line is ruled on: removalLeavesNoWords, rm-words-1.
