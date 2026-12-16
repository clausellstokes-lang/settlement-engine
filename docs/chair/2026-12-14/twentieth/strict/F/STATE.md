# STRICT F 1: STATE (the Library and the DM Screen, the strict word pass)

Seat: STRICT F 1, a builder of the twenty-first chair (session session_019yED1Q88q87QZZumdG6rAK). Lane
`lane/strict-f-2026-12-16`, made at `495d06e12fc2e5ebfe31d9e8d95f475a71c91dfd` (THE FOURTH MERGE). Security class, by
guarantee. Seating message: `docs/chair/2026-12-15/twenty-first/seats/` on the record; start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-F-LIBRARY.txt` (sha256 c3b78f95..., matched) with
`START-STRICT-PASS.txt` beside it.

## Done

- The table, `TABLE.md` beside this file: 164 rows; KEPT 78, REWRITTEN 71, GONE 12, HELD 3 (100, 148, 150); another's
  5 (32, 65, 71, 123, 162); its second pen read and answered (part 4); the letters measured (part 2, 17 places, none
  changed); part 3 names what is unreachable and what is not built (the import's reconciliation; the regional system).

## Not yet built

- The build of the table's rows (REWRITTEN and GONE), waiting for the fifth merge's sha from the chair (seating point 5
  (x)): merge it first, then build, quoting each control as it prints after it.

## SIGNED BY THE SEAT (N-96)

(none yet)

## FOR THE OWNER'S SIGNING

(none yet)

## TO FIX AFTERWARDS (reds not mine)

(none met yet)

## RESUME PLAN (for a successor on another account, holding none of this session)

1. Fetch the record (`lane/chair-2026-11-08`) and read COMMON-TWENTIETH, COMMON-TWENTY-FIRST, the seating message in
   `docs/chair/2026-12-15/twenty-first/seats/`, the start file and START-STRICT-PASS, then X-7 and every newer entry of
   `CHAIR-HANDOFF-TWENTY-FIRST.md` that names STRICT F.
2. Check out `lane/strict-f-2026-12-16` at its remote tip; `npm ci`.
3. If the chair has sent the fifth merge's sha and this lane does not hold it, merge it (git merge, no edits beyond
   conflicts in the files named below).
4. Build the table's REWRITTEN and GONE rows in: `src/components/SettlementsPanel.jsx`,
   `src/components/settlements/{SaveQuotaMeter,SampleDashboard,SampleCard,SettlementCard,CampaignFolder,BulkActionBar,DestroySettlementControl}.jsx`,
   `src/components/library/LibraryToolbar.jsx`, `src/components/DeleteConfirmation.jsx` (new optional props only; its
   defaults stay for the Compendium and the Gallery's comments), `src/components/CampaignSyncBanner.jsx`,
   `src/components/screen/DmScreen.jsx`, `src/components/tableLedger/TableLedgerPanel.jsx`, the DM Screen's row of
   `src/lib/routes.js`, and the four Library keys of `src/copy/en.js` (`errors.libraryLoadFail`,
   `errors.reactivateNeedsSlot`, `errors.reactivateSlotsFull`, `errors.persistFail`). Every test that pins a moved string
   moves with it in the same commit, listed old beside new under SIGNED BY THE SEAT.
5. Gates: the pinning tests by name; `tests/lint/appVoice.walker.test.js`; `npm run check:tail` once; the security
   folder's run once; then push by `git push origin HEAD:refs/heads/lane/strict-f-2026-12-16`; close line `STRICT F 1
   BUILT <sha>`.
