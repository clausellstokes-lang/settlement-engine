# NEW WORDS 22: STATE

Lane lane/new-words-22-2026-12-21, cut from fac3d07657 (lane/lists-3-2026-12-22). Rows 1693 to 1767. The list is done.

## ROWS AND COMMITS

| Rows | Commit |
|---|---|
| 1693, 1694, 1701 | 298d8aa336 |
| 1695, 1696, 1697, 1698, 1699, 1700, 1743, 1744, 1745, 1749, 1750 | 7ec7352049 |
| 1702 to 1718, 1741 | c78ff707b8 |
| 1719 (HELD, AI) | 4a155b7dd1 |
| 1720 to 1739, 1742 | 0be0b97a55 |
| 1740 | c78ff707b8, and the forecast's line in 0be0b97a55 |
| 1746 | 88e5440ebb; the two notes of the steadings and the two of the supply lines in 7ec7352049; the two kept on the record are left out by the leaf of 298d8aa336 |
| 1747, 1748, 1751 to 1767 | 88e5440ebb; the name of the crisis in 1754 in c2c3b6b3ae |
| pins moved to the new words | c2c3b6b3ae, d2f35697a2, a06b0bfde3 |
| two shrink-only word registers | 33e93cbb96 |
| three recorded digests, a commit alone | 7f8100eb4d |

Built 75, not built 0, held 1 (1719).

## MEASURED: NO DRAW MOVED

One realm of the reader's corpus, two years, on the base's source and on this lane's, by a script of my own: the same 426 pieces
of news by id, the same figures everywhere. All that differs, words aside, is the count of news that carries a note
(yearly addressChain.reason 349 to 343 and 391 to 371): the notes of 1746 and 1766 are gone.

## HELD

- 1719, 4a155b7dd1: src/lib/campaignChronicle.js, src/copy/en.js and three test files. Too few credits (the server's 402 with its
  balance) prints the credits line; every other failure the one plain line. The cost, 2, is a constant of the client held to
  the server's by a test. A daily limit, a closed service and a refunded failure print the plain line too: the row has no words for them.

## NOT BUILT

- None whole. Of 1728: a decree refused because its target is gone (missing_target, target_inactive) or malformed has no sentence on
  the settlement's page; the forecast prints the settlement and the decree's name alone. Three sentences would close it.

## FOR STRIKING (the smallest thing where a row was silent)

- 1698, 1749: the courses beside war: "peace with X", "raids on X", "part in the contest at X", "blockade of X", "worship of X"
  (src/domain/display/courseWords.js).
- 1749: the grievance's slot is filled by the clause the war's name already has ("an old wrong that was never answered").
- 1745: an empty place with nobody left at all has no note "Only 0 people are left."
- 1756: with nobody to move, the join ends at "part of the Town Council."; a power that is many "no longer count" and "take their place".
- 1765: a lost partner that is gone from the realm: "the trade has failed", and no name in the note. "It rested on too narrow a
  trade, Penshaw among them." is built as the row gives it, and reads crooked.
- 1766: a power that is itself criminal makes no news at any of the four turns, not at the first alone. The past event
  ("The Capture of ...") is still written for it, as before.
- 1758: the size is a small word in the sentence ("a thorpe") for growth as well as loss.
- 1759: a guild that is many, or a stuff ("town walls", "common grazing land"), is raised with no article.
- 1757: the resource has its page's own name in the lines of its running out too ("its iron ore deposits").
- 1694: Refuse is drawn as what removes and Allow as an ordinary press, with the two marks the button had.

## ELSEWHERE (not mine, left)

- src/components/map/WorldPulsePanel.jsx:379 and :380, the two lines of 1693, and its button of 1694; the panel is never drawn.
- src/components/map/WorldMapToolbar.jsx:217 and :251 name the "World Pulse panel".
- src/data/defenceWeights.js:162 says "Plagued country"; 1707 says "Embattled".
- 1707 reaches past the Herald: the word is one leaf, so "Embattled" stands on the settlement's bar, the gallery's page and the
  map's list as well.

## STORED

- 1766: the lasting effects kept with a past event are written into a settlement's History when it happens; a realm saved earlier keeps its old ones.

## AT THE JOIN

- src/domain/worldPulse/factionDensityKernel.js (1756): the governments change it too; the words of this lane stand.
- src/domain/worldPulse/factionCapture.js (1766): not changed there; the verbs follow powerVerb, which the governments also read.
- src/components/map/AdvanceReport.jsx: one import there, words here. src/domain/events/affordanceManifest.js: the export vetoSentence here.
- src/domain/worldPulse/simulationProfile.js now holds the switch names the two rules pages print (RULE_SWITCH_NAMES): NEW WORDS 21
  may change those names in SimulationRulesAxes.jsx and SimulationRulesDialog.jsx; its word goes into the table.

## TESTS RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)

- A sentence to its new sentence, in the commits above: every test file they touch that is not named below.
- Three recorded digests, 7f8100eb4d: pactRenewalGr5b, pactRenegotiationGr5c, pactRenewalOrganic. With the decree's three old sentences put
  back all three pass (executed).
- Reviewed lists that gained the leaf src/domain/display/buildersNotes.js: cascadeBraidCw1, heraldContaminationFence.
- .wizard-news-authoring-baseline.json: three rows follow their lines, still 19.
- .prose-numerics-baseline.json, its ceiling 165 to 161; proseLeak's two allowances go; negativeAssertionAnchor's counts of two files fall by one each.
- demographicsLifecycleGolden is red with the base's own kernel as well; its hashes also hold notes of 1746, so it is recorded
  once, at the one full run.

## RED, NOT SORTED (none names a line of this lane)

- build/domainGeneratorsBoundary; components/gatheredAdjudication (an empty docket); components/launchLock.upsells
- domain: composeStateProse, crisisRenameCascade, dossier/dossierSearchWords, governmentNameClassifiers127 (F3), personRenameReachesSentences,
  townEdit/removePerson
- generators/nameHeldThroughAssembly; joins/labelJoins; lib/instantWorld/mundaneRealmAcceptance; pdf/tradeListsThreeSurfaces
- lint: chainPrintSites, chooserTotality, lucideTotality, negativeAssertionAnchor, newsVoiceContract (403 pieces on the base's source too),
  observedShapeReaders, partyPlacingLines, proseFamilyContract, proseNumerics, proseWiringCensus, sovereigntyLightingContract, styleLaw, tradeListWriters,
  tuningRegister, worldPulseFateTotality
- property/heraldKnowledgeDeskGolden, property/demographicsLifecycleGolden; store/lifecycleRoundTrip, store/townRenameReachesCampaign
- the presumed-things door: three new lines are rows of this lane (1761, 1762, 1767: "the war", "its granaries"); the others are older.

## SEEN

- settlementStrategy.js still notes "X's strategy chooser selected hold."
- decreeTracker.js:237 and :313 say "this decree" and "your decrees" under the heading "Your decisions", and its joined story prints the stored verb.
- RealmForecast.jsx prints "Week {n}: " by the program's count; TimelapsePanel.jsx speaks of "Earlier tick" and "Later tick".
- realmManifest.js: "The dying thorp", the label over the list of an abandonment; settlementLifecycleFirstClass.js and heraldRegister.js say "thorp" in a past event.

## RESUME PLAN

- Nothing is left. The second reader reads 4a155b7dd1.
