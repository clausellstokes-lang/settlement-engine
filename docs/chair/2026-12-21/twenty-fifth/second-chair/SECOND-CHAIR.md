# THE SECOND CHAIR'S FILE (the server side of the program; the page is `seats/SEAT-SECOND-CHAIR.txt`)

### SC-1. THE GROUND, AND EIGHT SEATS IN PLACE OF SIX (about 04:05 UTC, 2026-12-22)

- 1. THE GROUND of every seat below: `lane/server-base-2026-12-22` at e7f18fd251, which holds FIX 5's built list (bfba1a23cc) and the closed tip of
  MEND 2 (6846ed8cbf), two plain merges without a clash, nothing else in it.
- 2. TWO SEATS ARE SPLIT, because their lists were long and their files apart. EDGE 1 keeps the payment functions; EDGE 3 has the staff's functions and
  the founder transfer's. EDGE 2 keeps the narration and the paid tasks; EDGE 4 has the counters of the open doors.
- 3. WHO HAS WHAT.

| seat | lane | files | second reader |
|---|---|---|---|
| FIX 5 | lane/fix-lists-2026-12-22 | 232, 233, 234, 236 to 238, 240 to 242: built, with its readers | READER 1, READER 4 |
| FIX 6 | lane/fix-lists-6-2026-12-22 | 253 faster reads; 243 staff's lists and maps | READER 1 |
| FIX 7 | lane/fix-lists-7-2026-12-22 | 245 the balance; 251 a maker's own key; 249 a count of pictures | READER 1; READER 4 for 245 |
| FIX 8 | lane/fix-lists-8-2026-12-22 | 244 limits; 250 the counts; 252 the seats' transfers | READER 1; READER 4 for 252 |
| EDGE 1 | lane/edge-1-2026-12-22 | the payment service's notices in any order; 246 | READER 4 and READER 1 |
| EDGE 2 | lane/edge-2-2026-12-22 | the narration, the paid tasks; 247 a day of its own | READER 4 and READER 1 |
| EDGE 3 | lane/edge-3-2026-12-22 | the staff's pages under the staff member's own sign-in; the founder transfer | READER 1; READER 4 for the second |
| EDGE 4 | lane/edge-4-2026-12-22 | the counters of the open doors | READER 1 |
| OWN WORDS 1 | lane/own-words-2026-12-22 | 248, row 1223 | READER 4 and READER 1 |

- 4. THE PRIVATE PART of every order goes to its builder by message. A successor asks the chair for it.
- 5. LAWS KEPT FOR THE JOIN. A later file that changes what a shared page serves states the tile's record of 234 again. A function is stated again by one
  seat only. A hole in the migrations' count on a lane is written in its STATE.

### SC-2. ONE GROUND WITH THE WHOLE CHAIN, THE SEATS THAT RUN, THE FIRST RULINGS (about 04:30 UTC, 2026-12-22)

- 1. THE GROUND MOVED. `lane/server-base-2026-12-22` stands at 7db15a069c, and one commit after it, 071a692849. It holds, beside SC-1 point 1, four
  closed lanes: `lane/limits-cure-2026-12-21` (c486479a90: 226, 227), `lane/rename-chain-2026-12-21` (e2302310d2: 228), `lane/first-hundred-2026-12-21`
  (93314f384c: 230) and `lane/mend-2026-12-21` (7dfe476b84: 229, 235 and the payment functions). The migrations run from 225 to 242 with no hole.
  Every seat of SC-1 takes it by one plain merge. ITS OWN RUN, by name, the 79 files the merges touched and the chain's registers: 1,189 cases green; four
  red that older lanes name (`createFormFrame` "Place in Region", `playerFilesAtRest` (f), `ledgerLeakSql` LL-6, and the pin 071a692849 has set); five
  ran out of time on a crowded machine and are green alone.
- 2. HOW THE CLASHES WERE MET, for the join. The end of `src/domain/display/publicSafe.js` and the head comment of
  `tests/security/functionGrantClasses.js`: both sides stay (AB-19 point 12). `src/components/FeedbackWidget.jsx` and its test: as
  `lane/new-words-9-2026-12-21` met them (41f847b930), letter for letter. `src/App.jsx`: both import lines. 071a692849 sets the grants' two pins to the
  merged register: the visitor's set 54 (239 closed one), the rows anybody may call 60 (230 adds one).
- 3. LAST BODIES THAT STAND IN ANOTHER FILE THAN 225, for whoever states a function again: 226 `import_gallery_dossier`, `_shared_veil_frozen`,
  `_closed_cards_cut` with two arguments; 227 `_shared_row`, `_party_link_served`, `_shared_veil_now`, `_page_door_cut`, `_closed_chronicle_cut`,
  `_closed_house_forms`; 228 `update_shared_page`; 229 `publish_settlement`; 233 `_closed_cards_cut` with three arguments; 235 the three functions of a
  bought dossier; 240 `system_grant_credits`.
- 4. TWO MORE CLOSED LANES CHANGE THE SERVER'S FUNCTIONS and are not in the ground: `lane/new-words-1-2026-12-21` (words in eight functions) and
  `lane/new-words-9-2026-12-21` (`create-checkout`, three places). EDGE 1, 3 and 4 write on none of their lines, so that both sides stay at the join.
- 5. CLOSED OR CLOSING: FIX 5's list is built whole (393dc01882, and three commits of tests after it) and stands by READER 4. FIX 7's list is built whole
  (9592e5b6af) and closes after four small rulings. READER 1's word on both is awaited.
- 6. HELD AND READ, STANDING by READER 4: EDGE 1's 32cecd2b66 (the notices of one subscription); 246's function in EDGE 1's bc802bfa84, one cure of
  the unit still being built; EDGE 2's 9cb51cf56b, f4c4291c1d, 2c42e07f35, c052a3bfd6; FIX 8's 60b14c6cd4 and 3ca766a262; FIX 7's 2337cf8989 (245).
  HELD AND NOT YET READ: EDGE 1's 96587d5c4a; FIX 8's 39f270c291, d88ca31e81, d9dddae6ba, f1d33cce33, e9aaedc254 (244) and d85162d8a3, 349a7970e2,
  ae9f3050b9, 737383d652 (250); FIX 7's 934880bf10 (251) and 608960ec97 (249).
- 7. RULED. A narration that has given its reader nothing costs nothing, whoever broke it off; a call that is cut short is still counted, at the longest
  answer it was allowed, in the site's day and in the account's own. A payment that is returned before it was heard of ends in the same place as one
  returned after. A sort "Most imported" stays as it is. A limit past the largest whole number reads as the largest. A second purchase of a plan that
  stands is refused, and the older open page of the same plan is ended before a new one is made. A closed account always reaches the page where it can
  end what it pays for. The count of pictures stands in all three buckets.
- 8. WAITING FOR THE OWNER, nothing built: whether the credits that came with a month of a subscription, or with a code used to buy one, are taken back
  when that month is refunded.
- 9. THE SECOND CHAIR'S NAMED RE-AIMS, each a commit of its own, HELD: `ledgerLeakSql.pglite.test.js` LL-6, line 214, the same value less what the
  default set takes (FIX 5); `surveyorProbeTierSql.pglite.test.js`, one stand-in in its beforeAll (FIX 8); `serverOwnedColumns.pglite.test.js`, the
  import's count asked as the server (FIX 8); `hostedDefaultGrants.pglite.test.js`, one row in the list to 212 and the visitor's set to 53 (FIX 8);
  the two pins of point 2; `creditLedgerHarness`, `feeSchedule` and `creditBalanceIdorGuard` load the real text of 245 (FIX 7).
- 10. PLACES. EDGE 3 and EDGE 4 are made and wait for a place to run; their faults are proved on the ground meanwhile.
