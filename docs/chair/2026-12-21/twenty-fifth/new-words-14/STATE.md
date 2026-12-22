# NEW WORDS 14: STATE

Lane `lane/new-words-14-2026-12-21`, cut from 7d322e6ac9 (the tip of `lane/words-base-2026-12-21`); its first commit,
6555226488, merges `lane/mend-2026-12-21` at c1316c5c40. Rows 1010 to 1076.

| row | commit |
| --- | --- |
| 1010 | 6ba6fb3854 |
| 1011 | 6ba6fb3854 |
| 1012 | 6ba6fb3854 |
| 1013 | 14cda96d88 |
| 1014 | 01cf50adbd HELD |
| 1015 | 66174eb9e8 HELD |
| 1016 | 3a284ec2ff HELD |
| 1017 | 19993a97e3 |
| 1026 | a596cf9115 HELD |
| 1027 | 19993a97e3 |
| 1028 | 19993a97e3 |
| 1029 | 19993a97e3 |
| 1030 | a6c31fbc9c HELD |
| 1031 | 19993a97e3, 118456cd3e |
| 1032 | a81c49d115 HELD |
| 1033 | b64eda5fc6 HELD |
| 1034 | d7b9a9ad53 HELD |
| 1035 | 374e438b5a HELD |
| 1036 | f8323885b8 HELD |
| 1037 | 19993a97e3 |
| 1038 | 19993a97e3 |
| 1039 | 19993a97e3 |
| 1040 | 19993a97e3 |
| 1041 | cee22037db |
| 1042 | 5583920003 HELD |
| 1044 | 19993a97e3 |
| 1045 | bbb56448cd |
| 1046 | 19993a97e3 |
| 1047 | dc1d712b8e HELD |

LEFT: 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1043, 1048, 1049, 1050, 1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058, 1059, 1060, 1061, 1062, 1063, 1064, 1065, 1066, 1067, 1068, 1069, 1070, 1071, 1072, 1073, 1074, 1075, 1076

HELD (for the second reader): 1014 01cf50adbd, 1015 66174eb9e8, 1016 3a284ec2ff, 1026 a596cf9115, 1030 a6c31fbc9c, 1032 a81c49d115, 1033 b64eda5fc6, 1034 d7b9a9ad53, 1035 374e438b5a, 1036 f8323885b8, 1042 5583920003, 1047 dc1d712b8e

CHANGED BY THE CHAIR: row 1039 says "restored", not "reverted".

NOT BUILT: none so far.

ELSEWHERE: none so far.

STORED: none.

FOR STRIKING
- 1013: `/map` and `/map/`, on the map's own host too, go to `/realm` (a kept bookmark holds that host's address).
- 1015: an unread count is `null`, not 0; a press of "Narrate" with no count read says the same sentence, without the
  plans' press beside it.
- 1031: the plain failed forge reads "Not forged / Try again." wherever that notice stands (the first screen and the form).
- 1036: until the right is read for the first time the unlock question draws nothing; a read that fails says the sentence.
- 1047: a signed-out press of a like in the Gallery's lists opened nothing; it now opens the sign-in, as the row says.

RED ON THE BASE (6555226488, before any row)
- tests/store/aiDataOutboxConvergence (4), tests/store/campaignRuntimeCallerCoverage (1), tests/ui/dossier.smoke (2),
  tests/components/engineAbsentContentSample (2), tests/components/dossierPhoneFloorAllViews (3),
  tests/components/npcAuthoringScope (all), tests/components/createFirstScreen.guards (2),
  tests/components/saveToLibraryImportFailure (1), tests/copy/voiceMechanics (1), tests/config/viewPages (1),
  tests/lint/siteCoherenceRatchet (C1).

RE-AIMED (each in its row's commit, under the owner's signing of 19:28:49 UTC on 2026-12-20)
- 1010 to 1012, 1044: feedbackWidget. 1014: checkoutNoticeInPlace, dossierNotSoldTwice, paidBuyerReturn, wordsBuildC.pins.
- 1015: creditsAndNarrateSignal (0 to null, unread). 1016: campaignEntryParity (a failed fetch is told).
- 1017, 1027 to 1046: wordsBuildC.pins, refusalNotice, onePassFailureLines, settlementsPanelDelete, homeHeroInstantOrigin,
  foundingWorldsForkRefusal, firstHundredToggle, firstHundredToggleWindow; scripts/mutation-sweep.sh plant 169.
- 1033, 1034: anonPreGenLocked, refusalSaysItOnce, refusalNotice, foundingWorldsForkRefusal, anonCapWords, signInUnlocks
  (the sentences that name the sizes: at least 4 to exactly 3).
- 1030: engineAccountInactive. 1035: saveToLibraryFullLibrary. 1032: checkoutNoticeInPlace.
- 1036: launchLock.dossier, actionsPanelRelocation, dossierNotSoldTwice start from a right that was read.
- 1045: galleryHubs 14 to 13, sitemap 14 to 13, galleryHubForm 13 to 12, galleryHubPage 13 to 12. 1047: galleryHubPage.

CHOICES NOT BUILT
- "Sign in to react." and "Sign in to report." (src/hooks/useGalleryPageState.js) stand as they were: no row names them.
- config/tierFacts.js accountHolderPhrase and the refusal's `holder`, `max`, `min` are printed by no sentence since 1034.

RESUME PLAN
1. `git fetch origin lane/new-words-14-2026-12-21`, `npm ci`; the rows are in second-pass/sheet-9.json on the record lane.
2. Take the rows under LEFT in the order: words, looks (pictures at 1440 and 390), then the closed doors' 1049 to 1076.
3. Money and account rows alone in HELD commits. One line to the chair when LEFT is none.
