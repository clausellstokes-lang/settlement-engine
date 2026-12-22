# FIX 8: STATE of lane/fix-lists-8-2026-12-22

Seat: FIX 8, a builder of the second chair, under the twenty-fifth chair (SEAT-FIX-8.txt). Base: e7f18fd251 (lane/server-base-2026-12-22).
Files: 244, 250, 252, 256, 257, and 228 to 242 by the chair's word. All of it is HELD for READER 1 (252: READER 4 beside it).

## BUILT
- 244_limits.sql, each unit a commit, red on the base and green with its line; limits.pglite.test.js.
  60b14c6cd4 (1) a free account's active settlements are counted one call after the other.
  39f270c291 (2) a settlement is looked up among the caller's own.
  d88ca31e81 (3) a referral is asked ten times an hour at most.
  d9dddae6ba (6) a public name passes the word guard.
  3ca766a262 (7) the end of a Surveyor plan locks the profile first.
  b5249e7a59, f1d33cce33 (4) a stored key has a known provider, a length and an active account; its re-aim first.
  e9aaedc254, 8a17cd8ca9, 1087ec4523 (5) the count of a map's imports is the server's own; its two re-aims after it.
  227bad051b (1, more; READER 4 beside READER 1) a settlement made active is answered with the true count.
  25e0159d36 (3, more; READER 4) two cases: a stopped account's number, and the fifty-first referral.
- (1), (3) and (7) tried with sessions at once on a scratch Postgres 16 holding the whole chain.
- 250_the_counts.sql, each unit a commit, red on the base and green with its lines; theCounts.pglite.test.js.
  d85162d8a3 (1) the night's count is grouped by the word it writes.
  349a7970e2 (2) the trend reports read numbers alone where they add and average.
  ae9f3050b9 (3) the saves and the credit spends are counted where they are kept.
  737383d652 (4) a limit in the settings is read whatever its size.
- 252_seats_transfers.sql, HELD for READER 1 and READER 4, each unit a commit, red on the base and green with its lines; seatsTransfers.pglite.test.js
  (37 cases). No switch is touched.
  cc2bc1a08d (A) the invited person sees the invitation.
  0c398d69c2 (B) an ended pay page puts the transfer back where it can begin again.
  388b8a365c (B2) so does a pay page that never opened.
  2519b12f5d (C) a code is marked as given by the right code alone.
  95cf5dcd35 (D) a seat passes to an active account that holds none.
  964a04a5b2 (D2) a seat keeps the day its holder paid for it.
  64f3663a4e (E) a reversal gives back what the transfer moved.
  109fbec3ba (F) the calls of one buyer are answered one after the other.
  ee85dd7fce (G) the payout of a finished transfer alone, and a held one in credits once a day.
  0c4618e0aa (H) the payout of a finished transfer alone is chosen again.
  95298f8f5d (I) a seat sold back is paid when its payment stands, and a held one once a day.
  fb02ad33fc (K) every seat of the person is released.
  7d475ca6c0 (L) a seat given back for abandonment ends its plan.
  44d54dea17 (M) an address is named by one open transfer.
  a16f4c2899 (D3, the chair's word) a transfer ends only where its giver still holds the seat; the seat is held while that is asked.
- 252 with sessions at once on a scratch Postgres 16: one buyer's two calls, a transfer's end beside its buyer's own purchase in both orders, and ends,
  purchases, reversals and refunds of nine transfers together: one seat to a person, and no session stops another.
- 256_staffs_doors.sql (it goes live with the payment function's three filters, EDGE 1's), HELD for READER 4 and READER 1: the staff's doors ask for the second key and leave a line; staffsDoors.pglite.test.js
  (87 cases, thirteen sign-ins at every door; 63 red without it).
  f5c7426b73 requests and tickets.
  b5a802a952 credits and roles.
  299d90be9d the older table.
  0cc47b4c15 the account and the sign-in.
  d45deb6c83 the line each leaves.
  43015e5f22 a letter to every account goes once.
- 8b9d741dfd (252, E2, the chair's word; READER 1 and READER 4) a payout is stopped where the seat has gone on, and the case's record says so once.
- 9dad5a7d63 (228; READER 1 and READER 4) a hide moves with its own card alone; hidesCarriedWithTheirCard.pglite.test.js: the list of what the world
  writes on a card is held to its writers' code, so that a new key goes red.
- 2eab952eff 257_small_cures.sql (READER 1): every view is counted; a settlement whose picture's address is no web address can be saved again.
  smallCures.pglite.test.js; the views tried with twelve sessions beside the maker's own on a scratch Postgres 16.
- 2d9f539da0 (READER 1 and READER 4) a share that is served, of an income or of a power, is a share of the rows that are served, by the page's
  own rule, on every road and in an import; servedSharesAddUp.pglite.test.js. Two register rows NOBODY.
  It stands at the end of 250 (moved there from 257, letter for letter), so that 254 lays its own step round it. Tried once with 254
  after it: the shares add to 100 on every road, and 254's own 14 cases are green.
- 5b2149de42 (256, more) 253's line in queue_operator_broadcast, which both files state.
- (250) 20,000 ordinary events of eight kinds: the night's count and every report answer the same rows before and after.
- Every line of the three files has a plant that reds its case, taken out.
- f9a6d5071b and the merge after it: the server ground (7db15a069c, 071a692849). No clash; none of its files states a function of 244, 250 or 252.

## WAITING
- What a reader sends back.
- 232 to 242 are this lane's from now on (FIX 5 is closed), each cure a commit of its own.

## RED AND WHY
- migrationSequenceAll "gapless", docCounts, architectureFreshness, migrationRehearsal: by the migrations' number; the holes close at the join.
- On the bare ground (071a692849) as here: terrainReadSingleSource, moduleScopeCwdRatchet A4, netCurrentExtractorAnchor, testRatchet's owner-gated row.

## FOR STRIKING
- 244 (1), (6): the two functions' search path gains pg_temp in the text of the file (111 set it on the live ones already).
- 244 (3) an empty number is no try. (6) a refused name reads "That name is reserved", which the page already reads.
- 250 (1) a word is written to 200 letters at most in the night's count. (3) a save is a settlement put in the Library that day; one deleted
  since leaves the count. (4) a limit past an integer is read as the largest one.
- 252, four lines beside READER 1's draft: (B2) the move is written in the transfer's record; (D) the new holder's profile is held first, as (F) holds
  it; (D2) a reversal gives the first holder the day of their own payment back; (K) the line of descent carries the name of its own seat.
- 257: the settlements whose picture's address is emptied take that day as their last change.
- 250: the import's road is _shared_veil_whole (226), so that function is stated again as well.

## RE-AIMED, BY THE CHAIR'S WORD
- b5249e7a59 surveyorProbeTierSql: a stand-in for account_is_active in its own small schema; no assertion moved.
- 8a17cd8ca9 serverOwnedColumns: a map's import is counted by the server's call; the count stays 1.
- 1087ec4523 hostedDefaultGrants, the list to 212: one row more, bump_map_import(text).
- a95d852974 hostedDefaultGrants, the visitor's USER set: 54 to 53, digest 00d084a9ef11.
- 767faa2bad referralFunnelTelemetry, the migrations that write the referral tables: 244_limits.sql beside 107 (red from d88ca31e81 to it).
- 38843cf85e migration213AccessClosures, three functions and one rule fewer for a client.
- f9130a5c21 hostedDefaultGrants, two functions and one rule fewer for a client, ANYONE 60 to 58.
- 0f39a39f77 profileRpcs: the account's three columns, and a stand-in for is_current_session, in its own small schema; no assertion moved.
- 4f068e7827 sharedCopyFollowsThePage: what stays holds the shares the page deals; 913dcb099b servedHeldCopies: the expected copy with
  its shares dealt (sent to the chair with this push).

## SIGNED BY THE SEAT
- tests/lint/.migration-searchpath-baseline.json: two rows out (reactivate_free_settlement, update_external_name), five by 256 and one by 257, as the guard asks.
- functionGrantClasses.js: bump_map_import(text) USER to SERVER (the chair's word).

## NOT BUILT
- The two buckets (avatars, map-backdrops): after the opening, by the chair's word.

## RESUME PLAN
1. Read SEAT-FIX-8.txt, COMMON-TWENTY-FIFTH.md and this file; `npm ci`; work at this lane's tip.
2. The words of A, B and C are in the second chair's and READER 1's messages; ask the second chair for them again.
3. Every unit is built and pushed; cure what READER 1 and READER 4 find, in 232 to 242 as well, each in a commit of its own.
