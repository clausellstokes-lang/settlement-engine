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
- with S1 (and S7's cure): the same 32 files and chainRenameCarry: 31 green, the same two red as on the base
- with P2: chainEyePressWhole 7, chainPressRetiresStale 8, chainRenameCarry 14, chainPowerFieldEye 7, hostedDefaultGrants 53,
  pgliteHookTimeoutRatchet 22, cardEyeBeforePress 2, cardEyeEveryDrawnId 2, editTabsAgreement 14, editModeSharedCopy 163: green

## BUILT, BY SHA (all in supabase/migrations/228_rename_chain_database_half.sql, written 2026-12-21, applied nowhere)

| label | sha | guaranteed | case (added under tests/security) |
| --- | --- | --- | --- |
| S3 | f0b8ec87e0 | one eye press over several addresses lands whole or not at all (a new list door, the maker alone) | chainEyePressWhole.pglite: red on the base 7 of 7, green 7 of 7; a plant that lands part of a list reds both roads, taken out byte for byte |
| S3, the register | 167fd71d5b | the list door's row in the grants register, USER and signed-in only; the signed-in-only pin 9 to 10 (the chair's ruling (1)) | hostedDefaultGrants.pglite: 31 red without the row (every one the row), green with it |
| S7 | 49f251f10e | at the press, a hide that no copy holds any longer is taken away; never one a copy holds, under its true id or the id the page draws it by; a hide it cannot judge is kept | chainPressRetiresStale.pglite: red on the base 2 of 6, green 6 of 6; a plant that reads true ids alone reds both roads, a plant that takes nothing away reds both roads; each taken out byte for byte |
| S7, READER 3's fault | e22689fc1e | the narrated copy counts as a copy that holds cards whenever the row holds one, whatever the narration switch reads (the chair's ruling): a hide only it holds is kept at the press | chainPressRetiresStale.pglite, one case added: red on 49f251f10e on both roads, green 8 of 8; the switch test put back reds both roads, taken out byte for byte. HELD for READER 3 |
| S1 | b68b1181ca | a hide set on a card while a rename is saved holds on the shared page whatever the order of the writes and wherever the maker stops: the record's own write carries every hide of a card it moved (a trigger; by the card's stored id, then a power's earlier names; with no key it fails closed onto every card of the kind the write made new or changed; never by place); a hide at a card's old address closes the card where the town holds it now, up to the next press; after it, an address neither the town nor any copy holds is refused, nothing written. The narrated copies count whatever the switch reads (the chair's ruling on S7) | chainRenameCarry.pglite: red before the cure 10 of 10 (the stored-key case added after, red 2 of 12 before the key), green 12 of 12; plants that each red both roads, taken out byte for byte: the trigger off, the door's old-address carry off, the door's refusal off, the fail-closed carry off, the stored-id key off |
| S1, the register | 5b80c68cb0 | three NOBODY rows and one TRIGGER row for S1's helpers and trigger (the chair's ruling (1)); no pin moves | hostedDefaultGrants.pglite: green 53 of 53 with the rows |
| S1, READER 3's nit | 2d97546964 | a power's earlier names are a key: the hide follows it, and another power changed in the same write stays open | chainRenameCarry.pglite, one case added: green 14 of 14; the earlier-names key off reds both roads, taken out. HELD for READER 3 |
| P2 | 726e87f085 | a hide at a power's field address (its description, goals, quarrels or members) is taken by the eye door and the list door as a card's is; S1's carry then takes a power's late field hide | chainPowerFieldEye.pglite: red 6 of 7 before the cure (the refusal of other kinds green, as on the base), green 7 of 7; a carry that drops field hides reds both roads, taken out byte for byte. No new function. HELD for READER 3 |

## NOT FOUND

- none

## NOT BUILT

- none

## FOR STRIKING

- S1 (LIMIT, named by the chair's ruling): where a moved card has no key, its hide fails closed onto every card of its kind the
  write made new or whose words it changed, so an open card of that kind may be withheld until the maker opens it; a reorder
  with no change of words carries nothing (each card keeps its own id)
- S1: the record's carry runs for a writer signed in or out (the roles 225's people carry runs for), as 225's does
- S1: the door's refusal names no card (one sentence: the address names no card the town or its shared page holds)
- S1: the stored key read is the card's own stored id (HIDING 3's S8b key, 227 at ddae9e6d06 on lane/limits-cure), then a power's
  earlier names; built to the chair's S8b-1 form before reading S8b's code; S8b read after (its key is the same stored id)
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
- S1: the page's hides-first close at the new addresses is refused once 228 is applied; the page drops it, because the record's own write carries. Built on the page's lane, which opens only after 228 is applied (the chair's ruling; the chair orders it to the page's builder)
- S1: the door's refusal of an address no copy holds reaches the page as a failed eye (its existing failure line)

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
4. READER 3: S3 and its register row STAND; S7's fault CURED e22689fc1e; S1's SQL b68b1181ca and register 5b80c68cb0 STAND; the
   STATE line on what the page owes corrected (ruled); the nit's case 2d97546964; P2 BUILT 726e87f085. ALL HELD for READER 3.
   THE LIST IS DONE: (1) to (4) whole. Next: wait for the chair; a successor reads this STATE and the chair's messages only.
5. 228 restates no function 227 restates; no supabase command; nothing applied; POWERS_PAGE_OPEN stays false.
6. Run by name the pglite cases that reach the press or the doors, one file at a time; a red under tests/security: STOP.
