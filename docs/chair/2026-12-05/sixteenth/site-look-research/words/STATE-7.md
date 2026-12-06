# STATE-7: SITE-WORDS 7

- Seat: SITE-WORDS 7, writer of the sixteenth chair (session_01ACmDYYQmmXkaPJsNmz7sMx).
- Branch: lane/site-words-7-2026-12-06.
- HEAD at start: f1c589b9c35f8013377697cb69a2407b759c2088. It holds the chair's record f1c589b9c3.
- Code read at: the release's join, 582b51b569 (lane/fourth-join-2026-12-06). The doors' census read from lane/doors-2026-12-06.
- Hour of this state: 2026-12-06 22:46 UTC.
- Table: words/PAGE-library.md.

## Where it stands

STOP AT PART 4. Parts 1, 2, 3 and 5 (for what is tabled) are done. Part 4, the campaign dialogs, is listed by
file only (PAGE-library.md, section 4). Also not tabled: region/RegionalGraphSummary.jsx. I stopped at my
context line, about 150k tokens.

## Files read

Binding: CLAUDE.md; docs/OPERATING_STANDARD.md; docs/chair/2026-12-01/fourteenth/COMMON-FOURTEENTH.md;
WORDS-RULES.md; KILL-LIST.md; RULED-4.md sections 1 and 2; PAGE-account-2.md sections 0 to 2; TELLS-V2.md
section 3 W and A; roadmap/SITE-ROADMAP-DRAFT.md 4.C and 4.B1; the doors' CENSUS.md (rows 8, 10, 30, 32, 54).

Product, at 582b51b569, read round each quoted line: SettlementsPanel.jsx (render, errors, reactivation);
library/LibraryToolbar.jsx (all faces); settlements/SaveQuotaMeter.jsx (whole); SettlementCard.jsx (render
and handlers); HealthPip.jsx; BulkActionBar.jsx; CampaignFolder.jsx; UnassignedLedger.jsx;
DestroySettlementControl.jsx (whole); libraryDeleteHandlers.js (whole but 1-59); helpers.js (strings);
SampleDashboard.jsx; SampleCard.jsx; guidance/SurveyorNote.jsx (its sign-off); screen/DmScreen.jsx (whole);
auspice/AuspicePanel.jsx; temperament/TemperamentPicker.jsx; tableLedger/TableLedgerPanel.jsx;
src/lib/tableClerk.js (head); src/lib/routes.js; src/copy/en.js (930-1000, 1197-1201, 1955-1956);
src/config/pricing.js; src/config/tierFacts.js; src/store/authSlice.js (TIER_GATE, maxSaves);
src/store/campaignSlice.js (deleteCampaign); src/store/operationRegistry.js:104; src/lib/saves.js
(delete); supabase/migrations 001, 108, 179 (the delete paths); src/lib/analytics.js (head).

## Counts (PAGE-library.md 5.1)

| Page | Rows | Kept | Changed | Cut | Door | By message | Not tabled |
|---|---|---|---|---|---|---|---|
| Library, signed in | 74 | 47 | 18 | 2 | 6 | 2 | 1 |
| DM Screen | 23 | 9 | 9 | 2 | 3 | 1 | 0 |
| Library, signed out | 9 | 2 | 5 | 0 | 0 | 0 | 1 |
| Total | 106 | 58 | 32 | 4 | 9 | 3 | 2 |

## Deletion lines, each checked

- One settlement and many (SC:671-672; BB:191): the row is deleted (src/lib/saves.js:858-866; migration
  179:294); the neighbour links are scrubbed from the other saves (LDH:147-181), CONFIRMED; no undo. Both rows
  are ruled by message.
- A campaign (CF:321): the settlements stay, CONFIRMED (campaignSlice.js:691-712); the campaign's world state
  and undo stacks go, more than the map the line names, CONFIRMED in the store; the server's row delete
  PLAUSIBLE. Row F11.
- A destruction (DestroySettlementControl.jsx): "cannot be undone" is CONFIRMED (operationRegistry.js:104,
  undoState 'irreversible'); the save stays and is marked. Row X2, kept.

## PLAUSIBLE, not proven

N3 (nothing else reads the /settlements path); C8 (a frozen row's export needs no plan); C12 (the timeline);
B5 (a single JSON export in the dossier); B7 (the advance refusals print only with the Realm); D6 (opening a
town fills the screen); L2 ("on the receipt"); L10 (what the commit writes); V4 (which note line prints);
the server half of a campaign delete.

## Rows ruled by message

C17, B6, L11. Their new lines and particulars are in this seat's final message only.

## Door lines

By census row: H5 (row 30, B); C13 (row 32, L); F4 and F14 (row 54, L).
Not in the census: H4 (SaveQuotaMeter.jsx:76); B7 (libraryDeleteHandlers.js:126, :129); D10 (DmScreen.jsx:92,
the Chronicler's Letter); D11 (AuspicePanel.jsx:91, :100, :151); D12 (TemperamentPicker.jsx:42, :47, :65).

## Context

About 150k tokens at this state.
