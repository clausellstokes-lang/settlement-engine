# RENAME CHAIN: STATE (lane/rename-chain-2026-12-21)

Lists alone. Each row is named by its label alone (S1, S3, S7, P2); its particulars are in the chair's private messages and
nowhere in this repository. Each row says what is guaranteed, never how or where a withheld thing could be seen.
CHAIN 3 seated 17:57 UTC on 2026-12-21.

## BASE

- lane cut at 763d63ccc36610dd1eb9a58a5db954a1bb2eabbe, as ordered; lane/limits-cure-2026-12-21 had moved on to c36c72c3dc
  (three HIDING 3 commits); not taken
- npm ci green

## RED ON THE BASE, BEFORE ANYTHING WAS TOUCHED

- tests/security/editModeSharedCopy.pglite: green (163 cases)
- tests/security/hostedDefaultGrants.pglite: green (53 cases)
- tests/security/capturedHiddenPowerIds.pglite: 1 red of 8 on the base (the liveness anchor of its first case); the same case
  red with 228; not this lane's
- tests/security/partyLiveVersion.pglite: 1 red of 35 on the base (its PRESENCE case); the same case red with 228; not this lane's

## RUN BY NAME WITH 228 (S3 and S7), one file at a time

- green: servedStaleAddresses, servedFormerNames, editModeSharedCopy (163), cardEyeBeforePress, cardEyeEveryDrawnId,
  editPagePressedSignal, editPagePreview, editPageSharing, editTabsAgreement, editTabsBookmarkActions, hiddenPowerAnyCase,
  hiddenPowerAnyCaseOnHistoryTab, oldRosterShapeOnPlayersPage, servedHeldCopies, servedPageDoorParity, servedPageDoorReads,
  servedRefsKept, servedUnmarkedShare, servedVeilAddresses, servedVeilWhole (73), townPagesConnectionsReaders,
  townPagesSecretLineReaders, veilNamesInCampaignRecord, serverOwnedColumns, hostedDefaultGrants (53, with the register row),
  pgliteHookTimeoutRatchet
- red: capturedHiddenPowerIds, partyLiveVersion: the same case as on the base (above)

## BUILT, BY SHA (all in supabase/migrations/228_rename_chain_database_half.sql, written 2026-12-21, applied nowhere)

| label | sha | guaranteed | case (added under tests/security) |
| --- | --- | --- | --- |
| S3 | f0b8ec87e0 | one eye press over several addresses lands whole or not at all (a new list door, the maker alone) | chainEyePressWhole.pglite: red on the base 7 of 7, green 7 of 7; a plant that lands part of a list reds both roads, taken out byte for byte |
| S3, the register | 167fd71d5b | the list door's row in the grants register, USER and signed-in only; the signed-in-only pin 9 to 10 (the chair's ruling (1)) | hostedDefaultGrants.pglite: 31 red without the row (every one the row), green with it |
| S7 | 49f251f10e | at the press, a hide that no copy holds any longer is taken away; never one a copy holds, under its true id or the id the page draws it by; a hide it cannot judge is kept | chainPressRetiresStale.pglite: red on the base 2 of 6, green 6 of 6; a plant that reads true ids alone reds both roads, a plant that takes nothing away reds both roads; each taken out byte for byte |
| S7, READER 3's fault | e22689fc1e | the narrated copy counts as a copy that holds cards whenever the row holds one, whatever the narration switch reads (the chair's ruling): a hide only it holds is kept at the press | chainPressRetiresStale.pglite, one case added: red on 49f251f10e on both roads, green 8 of 8; the switch test put back reds both roads, taken out byte for byte. HELD for READER 3 |

## NOT FOUND

- none

## NOT BUILT

- none

## FOR STRIKING

- S3: the list door holds 1 to 64 addresses (the order names no bound)
- S7: a person's hide, a shown writing and an event's hide where a copy holds an event with no id of its own are never taken
  away at the press (kept where the press cannot judge them: hides more only)
- S7: only the press takes away; a first share takes nothing away

## THE TESTS RE-AIMED

- tests/security/hostedDefaultGrants.pglite.test.js, the signed-in-only case: the list and the count of names, 9 to 10, the
  list door added. Cause: S3, by the chair's ruling (1) of 2026-12-21
- tests/security/functionGrantClasses.js (the register, not a case): the list door's row, USER and signed-in only. Same cause

## WHAT THE RENAMING PAGE OWES ON ITS OWN LANE (by label)

- S3: the kit's eye press over several addresses calls the list door once, in place of one call per address

## QUESTIONS, BY LABEL

- the register: RULED (1)
- S1: RULED (2)

## RESUME PLAN

1. THE CHAIR'S RULINGS (2026-12-21, after 18:08 UTC), standing: (1) each new function's row in the grants register with the
   class its grants say on the hosted default grants (the case passes on the real grants); a USER row also signed-in only, that
   pin moves by exactly the names added; a commit of its own per unit, HELD with its unit for READER 3.
2. (2) S1 (a): by a trigger, in the record write's own step; the match keeps a stable key wherever one exists (the record
   names the old and the new names: use it), else fails closed (carries only to hide more, never less, never by position
   alone where a key exists); cases for a reorder and a swap of same-count cards: no hidden card is shown; the over-hide named
   here as a limit. Follow HIDING 3's S8b rule on lane/limits-cure once pushed; until then build to this rule and say so.
   REFINED (the chair, S8b-1): with no stable key, a card's own id is trusted only where its whole kind is unchanged since the
   press (the same ids, the same words at each id), else fail closed for that kind; add the case of two powers trading names,
   each keeping its words, one closed: the closed one withheld.
3. (2) S1 (b): up to the next press by the in-place match against the pressed copy; after it NO new table: the door refuses a
   hide at an address neither the town nor any copy holds; a kind that cannot be refused so: STOP, one line to the chair.
4. READER 3: S3 and its register row STAND; S7's fault CURED at e22689fc1e (HELD). Order left: S1 (a) and (b), then P2 (the door takes a power's field address as a card's; S1's late field hide then
   carries; more than the door's list and the carry: STOP). Its case is drafted: chainPowerFieldEye.pglite (not yet run).
5. 228 restates no function 227 restates; no supabase command; nothing applied; POWERS_PAGE_OPEN stays false.
6. Run by name the pglite cases that reach the press or the doors, one file at a time; a red under tests/security: STOP.
