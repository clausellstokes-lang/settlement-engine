# NEW WORDS 21: STATE

Lane `lane/new-words-21-2026-12-21`, cut from fac3d07657 (the tip of `lane/lists-3-2026-12-22`).
Rows 1646 to 1692 of `second-pass/sheet-13.json`: the Realm's map and its rules, and "Between your settlements".

Counts: built 47, not built 0, elsewhere 5, held 0. The list is done.

## NOT BUILT

- None.

## HELD

- None. No row of the 47 carries a `held`.

## STORED

- None. No word here is written into a settlement.

## HOW A PRESS WAS MADE TRUE (point 3 L), each with a case red on the old source

- 1647: Clear Map empties the working map and the frame's placements, by the one function that empties them when a
  campaign is let go; the autosave then finds nothing to write. `tests/ui/worldMap.smoke.test.jsx`.
- 1652: the button is gone. `tests/ui/worldMapInWords.test.jsx`.
- 1663: the button opens the question "Advance the realm?", where the realm is canonized.
  `tests/hooks/useAdvanceSessionRouting.test.jsx`.
- 1670: the undo marks its session as an undo; the Advance button of the bar and the strip of the Herald say
  "Undoing the last advance..." while it runs. `tests/components/advanceMultiTickToolbar.test.jsx`, and the hook's file.
- 1673: the box is gone; the planner's data for it stays unread. `tests/components/autoplacementConsent.test.jsx`.
- 1688, 1689: `tests/components/simulationRulesDialog.test.jsx`.
- 1690, 1691, 1692: `tests/ui/regionalSecondPassWords.test.jsx`.
- The raw messages (1649, 1654, 1656, 1664, 1665, 1667, 1668, 1672, 1674): the row's sentence is printed always, the
  message goes to the console.

## FOR STRIKING (the smallest reading, old beside new)

- 1692: the row's new words hold the event's name alone, so the count beside it is gone too. Old: "DEPLETE RESOURCE, 2
  changes". New: "Deplete resource". An event with no stored type reads "Event" (old: "event").
- 1692, by point C: the same stored word stood in All changes, Details, under "Cause"; it prints the event's name as well.
- 1679: an envoy on the way home is "bound for" its home; on the way out, or on a visit, for the place it was sent to.
- 1690: "public" prints "known to all"; "gm" and "hidden" both print "for the DM only".
- 1670: the words stand on the Advance button, because the bar with its figures is not drawn during an undo.

## ELSEWHERE (not mine, left)

- `src/components/session/SessionMode.jsx:118`: "Mobilizing" beside the same phrase as rows 1677 and 1680.
- `src/components/admin/AdminSimTuningPanel.jsx:200`: "Mobilizing (incl. covert)".
- `src/components/map/WhileYouWereAway.jsx:145`: "in the World Pulse panel", which row 1661 says does not exist.
- `src/components/map/AssignDeityFromMap.jsx` (line 134 then): the same name.
- `src/components/map/WorldPulsePanel.jsx:339`: "Advancing the realm... the pulse below updates when it settles".

## SEEN (one line each, not built)

- `src/components/map/WorldMapToolbar.jsx:251`: the help of the bar says "waits in the World Pulse panel"; no row names it.
- The button in the More menu is spelled "Clear Image"; rows 1650 and 1655 name it "Clear image".
- `src/components/map/WorldMapStage.jsx`, the map in words with nothing placed: it still says "palette".
- Row 1682's option is printed "Rumor and lies"; its row spells it "Rumour".
- The simulation rules: with "Who decides" on "Your word only" the War line still shows "On its own" as chosen
  (`simulationProfile.js`, `domainState`), though row 1683 says war does ask then.

## RE-AIMED (the same line moved to its new value, under the owner's signing of 19:28:49 UTC on 2026-12-20)

- With their rows' commits: `advanceMultiTickToolbar` (1661), `gatheredDocketSession` (1662; now the whole sentence),
  `useAdvanceSessionRouting` (1662), `useMapBridgeOrigin` (1654), `autoplacementConsent` (1673: the box was asked for, now
  its absence beside the row that stays), `listsClosedDoorsOrder` (1677: the legend's row takes its new place A to Z),
  `settlementPalette.a11y` (1659), `worldMapTourSteps` (1671), `travelersLayer` (1679), `simulationRulesDialog` (1683),
  `realmMagicWizardDefault` (1684).
- 1deeb749b6, alone: `tests/lint/presumedThings.widened.register.json`. The siege line of the map's marks re-keyed to row
  1681's words, under the reason that stands there for a ruled rewording; one row more for row 1657's sentence, which
  names the site's own Library page, under the reason that stands there for that page.

## RED, NOT SORTED (none names a line of mine)

- `tests/components/libraryDetailNoApplyRegenerate.test.js`: the other verbs stay, each printed by its file (NextActionRail).
- `tests/components/campaignFolderAdvanceInterval.test.jsx`: a premium, canonized, populated folder ("Books and export").
- `tests/copy/voiceMechanics.test.js`: per-file debt (`veilHeldHouseFormerLines.js`).
- `tests/lint/loadingNarrationRatchet.test.js`: bare "Loading" literals, 30 for 29.
- `tests/lint/lucideTotality.test.js`: every frozen offender still offends (`npcComponents.jsx`).
- `tests/lint/proseNumerics.test.js`: three cases, the lines of the committed baseline.
- `tests/lint/styleLaw.walker.test.js`: no struck phrase rises (`npcData.js`, `conflictIssues.js` and others).
- `tests/lint/presumedThings.walker.test.js`: arm 1 (two cases), arm 2 (one), arm 3 (two).

## BUILT

| Row | Commit |
| --- | --- |
| 1646 | 29baa427a1 |
| 1647 | 29baa427a1 |
| 1648 | 29baa427a1 |
| 1649 | 29baa427a1 |
| 1650 | a7d3125976 |
| 1651 | a7d3125976 |
| 1652 | a7d3125976 |
| 1653 | a7d3125976 |
| 1654 | a7d3125976 |
| 1655 | a7d3125976 |
| 1656 | a7d3125976 |
| 1657 | a7d3125976 |
| 1658 | a7d3125976 |
| 1659 | a7d3125976 |
| 1660 | a7d3125976 |
| 1661 | 29baa427a1 |
| 1662 | 29baa427a1 |
| 1663 | 29baa427a1 |
| 1664 | 29baa427a1 |
| 1665 | 29baa427a1 |
| 1666 | 29baa427a1 |
| 1667 | 29baa427a1 |
| 1668 | 29baa427a1 |
| 1669 | 29baa427a1 |
| 1670 | 29baa427a1 |
| 1671 | a7d3125976 |
| 1672 | a7d3125976 |
| 1673 | a7d3125976 |
| 1674 | a7d3125976 |
| 1675 | a7d3125976 |
| 1676 | a7d3125976 |
| 1677 | a7d3125976 |
| 1678 | a7d3125976 |
| 1679 | a7d3125976 |
| 1680 | a7d3125976 |
| 1681 | a7d3125976 |
| 1682 | 9a16061cb4 |
| 1683 | 9a16061cb4 |
| 1684 | 9a16061cb4 |
| 1685 | 9a16061cb4 |
| 1686 | 9a16061cb4 |
| 1687 | 9a16061cb4 |
| 1688 | 9a16061cb4 |
| 1689 | 9a16061cb4 |
| 1690 | 3234c74ba9 |
| 1691 | 3234c74ba9 |
| 1692 | 3234c74ba9 |

## RESUME PLAN

- Nothing is left to build. The chair reads FOR STRIKING; a struck row is taken back by its number.
