# USAGE 1: STATE

BUILT, by sha
- d443504ba3: 95ab3c5682 merged in; proseNumerics at both sides' cures together (142), its baseline taken again (same 142 rows, 3 at a new line).
- a0a420d39d: the names: suggestions_seen and names_picked in analyticsEvents.js (essential, as tool_used), EVENTS_REV 16,
  src/lib/suggestionWords.js with its signature and an empty list. USAGE 2 merges this commit.
- 944b119446: point 1, the forge's event says chosen, age, content, neighbour, resources, on closed lists.
- 12f9930643: points 2 and 3, 262 with its new rows and the reports combos, chosen, suggestions, picks; the allow-list of admin-actions.

MEASURED (a made-up year: 200 visits a day, 144,000 raw events of 90 days, 1.28 million stored totals; the tests' own engine)
- one day rolled up: 0.15 s.
- over 30 days: combos 0.8 s, with all twelve fields 0.8 s, chosen 0.8 s, suggestions 0.4 s, the lines of one field 1.2 s, picks 0.4 s.
- over 360 days: combos 3.0 s, with all twelve fields 3.5 s, chosen 2.8 s, suggestions 1.5 s, the lines of one field 5.1 s, picks 1.5 s.
- the first writing took 41 s and 117 s for combos over 360 days (a join of the rows with the rows that may be shown); it is one pass now.

RED AND WHY
- tests/edgeFunctions/analyticsEventsBundle.freshness.test.js: the edge bundle is not rebuilt here; the join builds it.

GAPS CLOSED WITH THE SMALLEST THING
- a sample opened from its card says sample: true and makes no forged, chosen or combo row; the headline count of forges is as it was.
- a settlement grown from a promoted sketch: size, culture and terrain the sketch brought are not chosen.
- signed out, nothing is chosen, as the settings are not open there.
- the age is said as a band; the exact number of years is in no event.
- the default content setting and the untouched Balanced priorities are not chosen.
- combos, suggestions and picks leave the device and version filters aside; the size and culture filters apply to suggestions and picks.
- people of the raw 90 days and person-days of the older days are not added: the greater of the two is held against three.

NOT BUILT
- again (how often the die was pressed) is in the event and in no total: the order names no row for it.
- terrain, trade route and crisis stand in suggestion_end and no report asks by them.

FOR THE CHAIR
- the edge bundle is to be built again at the join.
- the Deno case of the new allow-list (admin-actions/index.test.ts) was not run here, there is no deno; the function alone passed the same checks.
- on days older than 90 days three person-days may be one person on three days: the order's own rule.

TESTS RE-AIMED
- tests/components/referralFunnelTelemetry.test.jsx: EVENTS_REV 15 -> 16.
- tests/lint/proseNumerics.test.js: ceilings, both lanes' cures together (total 142, floatInterpolation 99, percentToken 31, multiplier 4).
- tests/lib/forgedValues.test.js: the lists of 262 are read from usage_value, where they stand now.
- tests/security/usageTotals.pglite.test.js: fourteen -> eighteen reports; one plain function -> a list of two.

RESUME PLAN
1. the developer page: Forged (combinations, chosen by hand, the size's own word), then Suggestions, Added and removed.
2. its tests in a file of their own: tests/ui/adminUsageChoices.test.jsx.
3. the last commit begins "USAGE 1 ENDS:".
