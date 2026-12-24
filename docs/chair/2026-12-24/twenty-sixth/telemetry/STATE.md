# TELEMETRY: STATE

STEP ONE STANDS (A to E). Step two, every button, is not begun: it waits for the word.
- A: `settlement_measured`, EVENTS_REV 18, through src/lib/balanceCodes.js: once a forge, once at each Save of the six change pages.
- B: 262 in place: the kinds `place` and `balance`, the reports `place` and `balance`; the lists of admin-actions with them.
- C: the tab "Balance"; on "What people do" what is changed in a settlement itself; a plain name for every job of the database.
- D: the fixture holds both reports; "Balance" looked at 1440, 820 and 390 wide: nothing cut, no table scrolls sideways.
- E: tests/security/settlementMeasuredWholeWay.pglite.test.js: sixty settlements from the forge to the report, seven questions.
THE AIMS OF TIME: B6 is met on the median. A is met for most forges of a metropolis and not for all: the first in a page's life,
  before anything is kept, can go over. The figures are in the report to the chair, as none goes into a pushed file.

FOR THE PRIVACY POLICY, what an event says now that it did not before
- `settlement_measured`: that a settlement was forged or changed; its size, culture, terrain, trade route and crises; and how it stands:
  bands of the share of prices above and below the usual, the highest price step, bands of how many institutions are stopped, short or
  trade dependent and of how many conflicts there are, the words for prosperity, health, food, safety, defence and legitimacy, the kind
  of the strongest power, a band of its lead, and whether its people's unity gains or loses by it. No name, seed, ID or number of people.
- `place_changed` says nothing new. What it said is now counted in the totals of a day and read by the staff.

WHERE A WORD OR A CODE DID NOT FIT, and what was done
- picks (262 :: report_usage): it has only "added" and "removed", so `place` is a report of its own: part, value, n.
- "Added and removed" stands on "Suggestions" (SuggestionsTab.jsx :: Picks), not on "What people do". The new tables stand on "What people
  do", as ordered; the old one was not moved. Their headings are mine: "Changed in the settlement itself", "Resources changed"; so is
  the line beneath the second, that a dash stands where nobody did it or fewer than three people.
- unity: the record holds a row only where a figure moved, so no row is said as `even`. "Not held" cannot be told from it.
- top_price: a highest price below the usual has no code in the list and is said as `other`.
- strongest: the kind as the Power page says it, so a craft power is a craft and not a merchant. For that the page's rule moved from
  powerView.js to src/domain/dossier/powerSupport.js :: kindOnPageOf; the page calls it there.
- place_changed says that the resources of the new land were taken, with no list of them; the report does not say it.
- the page for what stands behind the powers (TownBacksPage) is not in the order's list and sends nothing new.
- the commit messages end with this session's own link, as each lane's do.
- the first column of the new tables is headed "Value": the headings are too long to repeat there.
- the first paint: the event's own name and class stand in src/lib/analyticsEvents.js, which loads first, so it grows by those few bytes.
  All else of this lane is in the late parts.
- `settlement-versions-daily`, scheduled by 266, has its name already, though 266 is not on this lane.
- usage_day_totals groups by one joined key, and usage_value reads its list without a regular expression, to keep the night short.
  On the same data every total of the older kinds is the same as before.

RED AND WHY
- tests/edgeFunctions/analyticsEventsBundle.freshness.test.js: the server's copy is built at the join. Until then the ingest function
  refuses `settlement_measured` as unknown.
- tests/architecture/factHomesLazy.test.js (2) and powerKindNameReads.test.js (2) are red at the base too. The second names one file of
  this lane, src/lib/balanceCodes.js, 1 read: it hands the first power's name to kindOnPageOf. The register is left to the chair.
- tests/lint, all but the closed file: 39 files are red here and at the base. New by this lane, each a row of a register, left to the chair:
  economyReadModelCoverage (src/components/admin/usage/valueNames.js, a name for the word "prosperity": FROZEN_DEFERRED fits, it prints no
  figure of a settlement); mutationCoverageManifest (the test of E has no entry); presumedThings ("forge" in the first line of "Balance"
  is taken for a smith's); observedShapeReaders (powerView.js, "test on craft": the read moved to powerSupport.js, it is not lost).
- of the 133 test files that touch what this lane changed, 12 are red, with the same 20 cases at the base; so is the golden master, with
  the same output on both sides.
LEFT
- the Privacy policy, the server's copies, the registers; then step two.
- the pictures' script named in the order was not found in the repository; the look was taken with a script outside it.
