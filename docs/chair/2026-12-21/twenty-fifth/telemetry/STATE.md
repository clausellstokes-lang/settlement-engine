# THE TELEMETRY (R118, R124), STATE at the owner's pause, 2026-12-23

Lane `lane/telemetry-2026-12-23` at d276726373, cut from `lane/quills-3-2026-12-22` at 9e1e55b881 (861e03d7ed and
f829cd2ad8 came after it: merge them in first). NOT FINISHED, NOT TO BE JOINED before the list below is done. The plan
(CONTRACT), the survey of what was there (SURVEY) and the builders' orders are private files of the owner's zip,
folder `telemetry/`.

## The owner's bounds
- Totals only, never one person. No word a person writes and no name in a settlement is ever recorded. A person's own
  records go with their account; the totals made from them are kept. Counting starts when it goes live. The developer
  pages need not wear the look; they have to be practical.
- One shape for all parts: five general events (`tool_used`, `action_ended`, `page_viewed`, `page_left`, `speed`) sent
  by the helpers of `src/lib/usage.js`; every code stands in `src/lib/usageCodes.js`; one admin call
  `get_usage_report` reads one server function, `report_usage`, with fourteen reports: headline, days, errors,
  actions, speed, tools, pages, road, forged, returns, ai, jobs, versions, lost.

## What stands
1. THE PIPE, f406f3a830: done, reported, read by the chair, stands. Every batch says the visit, the device, the
   sign-in where there is one, the version, the kind of device and of account, the browser; at most 50 events and
   under 64 KB, a batch that is too large is halved; what is refused or dropped is counted. 34 names nothing sent are
   gone, five came in: 104 names, revision 15. The research lanes stay closed by a switch (`VITE_RESEARCH_LANES_OPEN`,
   which stays unset). 230 of 233 cases green when it was handed in.
2. THE SERVER'S FILE 262, 13f459a726: whole, NOT YET READ BY A SECOND READER, which it owes before any join, with the
   new case in `admin-actions`. `tests/security/usageTotals.pglite.test.js` 19 of 19.
3. WHAT IS COUNTED, d276726373: the bookmark, the eyes, the quills, the search, the "#" names, the suggestions, the
   adding, changing and editing pages, Undo, notes, versions, sharing, the Gallery, the Forge form, the pages with the
   time they were seen, every action with how it ended. Its builder was stopped before its report.
4. THE DEVELOPER PAGE, ee73527b65: done and reported, 47 cases green, NOT YET READ by the chair and never tried in the
   running site (in a development build `window.__USAGE_FIXTURE__` feeds it).
5. THE PRIVACY PAGE, 240951a0ec: the four sentences the owner was shown (P16 to P19) with the page's pin; the chair's
   own hand. P18 as built: the ID of the visit goes with a crash report only while "Product analytics" is on.

## Red now (named files run once at the stop: 204 of 206 cases green, 18 files)
- `tests/lib/usePageCount.test.jsx`, two cases, both red the same way: the hook of the case before still listens and
  sends its own "left". Either the hook is not taken down between two cases (then the case takes it down) or two of
  them can stand at once in the site (then the hook is cured). Read it first.
- `analyticsEventsBundle.freshness` (2): green after `npm run build:edge-shared`.
- `docs/CURRENT_STATE.md`, the head sentence: must say 262 (the chair's line). `phoneChromeFloor.census`: two counts
  to be recorded again. `negativeAssertionAnchor` and the extractor's anchor walker: two "create or replace function"
  patterns in the tests of 262 want an anchor.
- The types of the whole tree were read at the stop (`npx tsc --noEmit -p tsconfig.full.json`): 167 errors, every one
  of them old and under `src/domain/worldPulse` or `src/domain/region`; none in a file of this lane.

## Left, in this order
1. A second reader for 262 and the admin case: every earlier call of the nightly job word for word; the prune at 90
   days, never of a day that has no totals; no row of fewer than three people alone under a filter; no ID of anybody
   in a total; the grants.
2. The reports under a filter take 2 to 8 seconds on a large table: the builder was making them faster (`usage_people`
   was its last step). The report of what is forged has no crisis yet.
3. The red ones above. The older Trends panel (three files under `src/components/admin/`) is on disk though nothing
   opens it: delete it, re-aim `referralFunnelTelemetry` A7 and take its rows out of the lists (`noGreenWords`, the
   numerics of prose, the readers of observed shapes).
4. Types, lint, the tests that name the changed components, then the named tests of the plan's part 8.
5. A case that the 90 days of the Privacy page are the file's own 90 days. The first load weighed again
   (`batchFacts.js` and `consent.js` are in it now). The words of the two switches on the Account page read beside the
   new sentences.
6. The page looked at in the running site, then one picture of it with test figures to the owner.
7. Then it joins `lane/quills-3-2026-12-22`. ON THE OPENING DAY: file 262, then the two functions (`ingest-events`,
   `log-client-error`) with `admin-actions`, then the pages; in another order events are lost.

## Re-aimed tests, each by the order of R118
`analytics.test` (the schema), `analyticsTaxonomy` (three research names; the constant form),
`referralFunnelTelemetry` A5 (15), `analyticsQueue` (four cases of size and overflow; the research cases open the
switch first), `errorReporter`, `snapshotCapContract`, `adminMobileGate`, `adminEngineGenerationsLine`,
`admintrends.smoke`, `migrationRehearsal`, `functionGrantClasses`. The panels AdminAnalyticsPanel and
AdminClientErrorsPanel are gone: the new page holds what they showed.
