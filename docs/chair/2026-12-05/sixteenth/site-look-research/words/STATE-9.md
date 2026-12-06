# STATE-9, SITE-WORDS 9

- Seat: SITE-WORDS 9, writer of the sixteenth chair.
- Branch: lane/site-words-9-2026-12-06.
- HEAD at start: 2ebf333aa3 (first commit; it sits on the chair's record abd5aa2ac6).
- Started: 2026-12-06 23:23 UTC. This state written: 2026-12-06 23:30 UTC.

## Part 1: DONE, `PAGE-library-2.md`

- Files read whole at 582b51b569: CampaignImportPanel.jsx, StructuredCampaignReconciliation.jsx,
  StructuredCampaignReconciliationParts.jsx, region/RegionalGraphSummary.jsx, region/RegionalCausalChainViewer.jsx
  (mounted by the summary; tabled beside it). TableLedgerPanel.jsx :80-176 read round the two lines.
  Read round the lines quoted: src/lib/campaignImport.js, src/lib/importReconciliationRecovery.js,
  src/lib/importReconciliationAdmission.js :380-410, src/lib/accountTransferContract.js, src/store/campaignSlice.js
  :895-930, screen/DmScreen.jsx :60-125, the doors' CENSUS.md (lane/doors-2026-12-06).
- Counts: 72 rows. kept 31, changed 36, cut 1, NEW 1, by message 1 (R2), door 1 (G7), listed 1 (G14).
  Words 754 today, 680 after.
- Lines the code does not keep: R6 (the export's size limit), G1 (every confirmed channel counted as a trade route).
- PLAUSIBLE: the name "chronicle" for the news feed; R6's "campaign prose"; R18's second branch reachable; R28's
  partial write; I21 whether one entry can be removed elsewhere; S1 failed entries staying; G7 the tick's tie to the
  realm's advance.
- By message: R2. Door, not in the census: G7 (RG:218, :226-228; CC:146).


## PAUSED, 2026-12-06 23:32 UTC, on the owner's order relayed by the chair (weekly usage at 95%)

PROVEN: part 1 whole, pushed (PAGE-library-2.md). Part 3 for part 1 (its section 5).

PART 2 (the frame), UNFINISHED. No PAGE-frame.md written yet. Read so far at 582b51b569 (notes for the resume, not ruled):
- Nav: six labels from `src/lib/routes.js` (`nav.label`, :44-95); the phone bar drops Realm (`PHONE_NAV_EXCLUDED`).
  The owner's ruled header (roadmap 4.J1): kept. "Sign In" (`src/components/AccountMenu.jsx:306-307`) is W11, held by
  `tests/components/accountMenuRows.test.jsx:77-98` and `tests/components/arrowHeader.test.jsx:248-255`: to list for him.
  User menu (`AccountMenu.jsx`, rows from :438): Account; Messages (+ "{n} unread message(s)",
  `account/UnreadMessageBadge.jsx:12-16`); Manage subscription & credits (RULED-8 SB1, his); Upgrade with the
  "Available at launch" pill (RULED-8 SB7, his); "Account menu, {name}".
- Footer (`src/copy/footer.js:29-44`, `footer/LegalRibbonRow.jsx:62-173`): Pricing, Feedback & support, Terms, Privacy,
  About, Guide, Roadmap; "SettlementForge home"; the mark is RULED-1 row F. ONE THING, TWO NAMES to table:
  "Feedback & support" (footer; pins `tests/components/feedbackWidget.test.jsx:56`, `civilityBlockWiring.test.jsx:57`)
  against "Customer Support" (RULED-8 PS5). Whether the footer form and the Account desk are one desk: not read.
- Errors: the route boundary (`src/App.jsx:754-777`): "This page couldn't be loaded." / "This can happen after an update.
  Reload to pull the latest, or try again." (pin `tests/components/appShellResilience.test.jsx:177`). The default
  boundary (`src/components/FeatureErrorBoundary.jsx:87`, :106): "This page would not open." / "The rest of the realm
  stands. Try again, or turn elsewhere." (a figure; names the Realm). The root boundary (`src/main.jsx:152-170`): heading
  "Render Error" and the raw stack shown to a visitor (W11; a defect). `settlementDetail/DetailErrorBoundary.jsx:27`:
  "Error loading settlement output." The not-found notice (`src/copy/en.js:550-553`, shown by `src/AppViews.jsx:154`):
  "No such page" / "There is no page at {path}, so this is the Create page instead. The address may be mistyped, or the
  link that sent you here may have gone stale." Titles passed to the boundary: `en.js:1173-1175`, `:1209`, and
  `errors.dossierSection`. ONE ROW BY MESSAGE found among the error boundaries: given in the seat's final message only.
- Loading: `src/AppViews.jsx:107-112`, "Loading..." under the house mark.
- LEFT, not read: the banners (`CampaignSyncBanner`, `SessionEvictedBanner`, `StaleDeployNotice` in `src/main.jsx`);
  the route titles in `routes.js` (Title Case: "Create a Settlement", "What this Is", "World Map"); the empty states
  sweep; `primitives/AvailableAtLaunchDialog.jsx`; part 3 for part 2.

RESUME: `git fetch origin lane/site-words-9-2026-12-06 lane/fourth-join-2026-12-06 lane/doors-2026-12-06`; read this
file; write `words/PAGE-frame.md` in PAGE-library-2.md's form from the notes above, then the left items in order:
banners, route titles, empty states (`git grep -n -iE "no .* yet|nothing (here|to)|empty" 582b51b569 -- src/components`,
checked against the filed tables), then part 3 for part 2; close with `SITE-WORDS 9 BUILT <sha>`.
Context used at the pause: about 135k tokens by the seat's own count.
