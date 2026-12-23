# USAGE 2: STATE

BUILT, by sha
- 8ac68282be: 95ab3c5682 merged in; proseNumerics as both sides' cures together (142).
- 95f0fb99ca: src/lib/suggestionTally.js, editKit/useSuggestionTally.js, townPages/pickedNames.js, and the pages that ask them
  (EditingPage, TownPersonPage, TownRumoursPage through ReadyTexts; TownAddingPage, TownPowersPage). At Save, at Cancel and when the page is left, once.
- 0b0d893671: src/lib/suggestionWords.js in full, and the tests.
- USAGE 1's a0a420d39d and 15d33cefd6 are merged in.

MEASURED (60 forged settlements, six sizes, ten cultures, one part of each kind, tests/lib/suggestionWords.test.js)
- 12,106 of 13,588 codes of shown lines find their words: 89 in a hundred. The list holds about 31,900 codes and is made in about 0.4 s.
- every line, or all but three in a hundred, of: hooks, founder, founding reason, income, crime, origin, stress note, quarrels, recent conflict, tensions, lasting effects,
  rumours, temperament, flaw, secret, how they deal, role.
- the rest are composed by the forge, by kind: arrival scene (none of it is found); character line, a past event's telling, a power
  (its place today follows the line), a tie (a person named again by office): half to two thirds; pressure line, limits, Defence's hook: seven in ten;
  two powers' tie, goals, early trial, how it survived, public order, the guard: eight in ten or more.

RED AND WHY (none by this lane: the same cases are red on 15d33cefd6, which holds nothing of it)
- observedShapeReaders.walker (5 cases): AdminTrendsPanel.jsx left on the telemetry branch, its row stands in the baseline.
- 21 cases of 15 files: engineChunkLazy, chooserTotality, contractTestAntiVacuity, economyReadModelCoverage, loadingNarrationRatchet,
  netCurrentExtractorAnchor, presumedThings (3), presumptionClasses, proseDrawnAnchors, proseWiringCensus (2), rawColorLiteral,
  ruinFilterRoster, samenessHideable (3), slugifyIdiomBaseline, sovereigntyLightingContract (2).
- no case under tests/security that names these pages is red.

NOT BUILT
- the closing of the whole browser tab is not told: the event queue empties before the pages hear of it. Leaving the page inside the site is.

FOR STRIKING: GAPS CLOSED WITH THE SMALLEST THING
- the code is 11 characters (the order: 6 to 12): the totals leave out twelve that could be an id.
- the settlement's size is one sign in a code, as its names are: a line is one line in a village and in a city.
- a field's code begins with its part: event_description, npc_hook, rumour_words.
- a field emptied and saved is "own"; words the forge would write there again are "unchanged".
- an NPC's page draws a list before anybody comes to a line: it is counted only once somebody does. A new NPC's role, once it holds something.
- the deletion of a whole entry, rumour or NPC is no Save of its lines: the page is told as left.
- goods sold and bought are both "good"; of several rulers or governments chosen in one Save the last one stands.
- a government named by hand is "other"; new names of powers are not counted.
- the names are counted at a Save that landed, never at one refused.
- a hook that a tension and a past event share is filed under the event.

FOR THE CHAIR
- the observed-shape baseline is to be taken again at the join (its own script, on a clean tree): the row of AdminTrendsPanel.jsx.
- the powers' page is closed for release; its count stands and is tested with the page opened by a double.
- the pages' import lines were joined to a neighbour's line, so that no cited line moves.

TESTS RE-AIMED
- tests/lint/proseNumerics.test.js and its baseline: at the merge alone, 148 -> 142, rows at new lines.
- new: tests/lib/suggestionTally, tests/lib/suggestionWords, tests/components/suggestionTallyEditPage, tests/ui/suggestionTallyTownPages.

RESUME PLAN
1. nothing is left to build.
