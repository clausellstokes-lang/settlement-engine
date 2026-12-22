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

### SC-3. TWO LISTS CLOSED, EDGE 3 BUILT IN THE SECOND CHAIR'S OWN SESSION, THE RULINGS UP TO 04:56 (2026-12-22, UTC)

- 1. SEATS. CLOSED, their lists built whole: FIX 5 (d9964c425a), FIX 7 (17bd735b0c). BUILT WHOLE: FIX 8 (82b8cdb419: 244, 250 and 252), one
  ruled line still to come. RUNNING: FIX 6 (253, then 243, then 255), EDGE 1 (its nine units whole; the cures of its readers), EDGE 2 (its list whole; the last cases), EDGE 4 (since 04:47), OWN WORDS 1 (since
  04:24). EDGE 3 found no place to run: by the chair's word its list is built inside the second chair's session, on `lane/edge-3-2026-12-22`, by its page
  and under the same laws and readers. What READER 1 still finds in 232 to 242 goes to FIX 8.
- 2. DECIDED BY THE CHAIR, told to the owner. When a payment is returned, whole or in part, or disputed, the credits that came with it are taken back: a pack,
  a code, an automatic reload, and a month of a subscription. The unspent part of a month is taken from that month's own credits; no other month's credits
  move; a plain cancellation takes nothing. It stands in 246.
- 3. 255 IS TAKEN: the two functions the Founders' Hall reads and writes, FIX 6, after 243, for READER 4 and READER 1. The next free number is 256.
- 4. RULED BY THE SECOND CHAIR. 247: a developer or an admin has the larger amount, as an account that has paid has. A person whose own day is full reads:
  "You have reached today's limit for narration. Try again tomorrow." (for striking). Whether a plan stands is asked of the payment service, and a person
  who is refused because one stands is led to the page where it is managed. The row of a paid one-time purchase stays as a mark after its settlement is swept.
  A redeem code is minted with the second key. A Founder's chair that is no longer the seller's is not moved by an older transfer (252, behind its switch).
- 5. ROW 1223, HOW IT IS BUILT (OWN WORDS 1). At the press the copy holds both wordings of an edited field, every step of a read runs over both, and the last
  step gives the maker's words or leaves the field out. A field that cannot be shown leaves; neither wording stands in its place. A closed event keeps its
  name alone, the maker's. The served field stays a string, with one sign at its head for the look. An import takes the words as plain text; the print and
  the Foundry module print them as plain text. A shared map's member has no press and stays as forged, for the day its door opens. The quill's mark stays
  "Edited by you". An edit's text has a longest length in all.
- 6. ORDER OF NUMBERS AND BODIES. 248 states again the press and the last step of each read; 253 comes after it, and 254 after both: whichever function two
  of them state, the later one holds the earlier one's lines. Asked of FIX 6 and OWN WORDS 1; to be settled before either is read.
- 7. STANDING, READ BY READER 4, beside SC-2 point 6: EDGE 1's a98fc41d1f, 13931ae56d, e8adb48b73, 79c04ed51b, a78535dee9; bf8db476ae but for two cures;
  96587d5c4a, its one cure built; EDGE 2's c5ee09e18b (247), 89e58a4f1b, 51b45d0ab1, 53ddf21ebf, 0bee5bd871 and
  3a766eed9e but for one cure; FIX 8's 39f270c291, d88ca31e81, d9dddae6ba; FIX 5's e5531e2d5a, 287cfd698b,
  ec9b2876e1, b1e2e147e5, b71c988501 and the six of 242. READER 1: 235 stands on a real database.
- 8. HELD, WITH THE READERS: EDGE 1's f4c638e217, cd27cc3dcd, 53affffa98, 4c8f470ceb; EDGE 2's 1cfcf73497, ba6eba2a32, d0420231a5; EDGE 4's
  8dacc0d7a3; FIX 8's f1d33cce33, e9aaedc254, 227bad051b, the four of 250 and the fourteen of 252 (cc2bc1a08d to 44d54dea17); FIX 7's 4715ba1ffa, 0ba91238dc, b514569322; FIX 5's 83e0a5086f,
  dbd8ba0cd0, 5cb16b48e5; for READER 1 also 245, 246, 247, 249, 251.
- 9. NAMED RE-AIMS SINCE SC-2: `referralFunnelTelemetry.test.jsx`, the list of the writers gains 244 (FIX 8); EDGE 3's: the stubs of its function's own cases
  and the walker of its second key; row 1223's cases marked "(5b)" in `editModeSharedCopy.pglite.test.js`, which boot the whole chain from now on.

### SC-4. THE NUMBERS TO 257, ONE NEW SEAT FOR THE PAGE'S HALF, WHAT STANDS, THE RULINGS UP TO 05:20 (2026-12-22, UTC)

- 1. NUMBERS. 243 and 253 changed places: 243 is the shared copy read faster (FIX 6), 253 the staff's lists and maps (FIX 6). 255 the Founders' Hall
  (FIX 6). 256 the staff's doors in the database: they ask for the second key and leave a line (FIX 8, in work before its other points). 257 four small
  cures (FIX 8). THE NEXT FREE NUMBER IS 258. 248 is written on 243's bodies; 254 (GOVERNMENT 3) comes last of all and holds the lines of 243, 248 and 253
  wherever it states one of their functions. 246 states again, each from its last body: the reversal of a payment's credits, `system_grant_credits`,
  the sweep of paid PDF tokens, and, in work, `service_adjust_credits` and `claim_auto_reload_attempt`. No other file states these.
- 2. SEATS. A NEW ONE, PAGES 1 (`lane/pages-1-2026-12-22`, its page `seats/SEAT-PAGES-1.txt`): the pages a person buys on, the keeping of a campaign, and
  small things beside them; the chair's yes of 05:20. FIX 8: 244, 250 and 252 whole (252's last line a16f4c2899), then 256, a line in 252, the carry in 228,
  257. FIX 6: 243 at its last runs, 253 written, then 255. EDGE 1: its list whole; six small things and a last list on the notices follow. EDGE 2: its list
  whole; one last part (four more doors say truly whether credits came back), then it closes. EDGE 3: built whole in the second chair's session, seven units on
  the staff's function and three beside it, now being read before they are pushed; a second list follows on the same lane (the founder transfer's road, the
  staff's purchase list, the warning letters read page by page). EDGE 4: A to E and the deep probe built; then the bounds of a posted town once more, a page of
  the site for leaving our letters, and a body held to its size while it is read. OWN WORDS 1: 248 at its last runs.
- 3. THE GROUND STAYS ONE LANE. `lane/server-base-2026-12-22` takes each closed seat's tip as its readers let it stand, and the whole chain is run on a real
  database each time. Run so at 05:16: 001 to 252, every statement passes but those of 13 files that ask for the platform's own scheduler, which stands on the
  hosted project and not here. No function is stated twice between 243 and 252.
- 4. RULED SINCE SC-3. What an account owes after a returned payment is paid once, by the first credits it has that end (246). A transfer ends only where its
  giver still holds the seat; where the seat has gone on, a payout that still waits is stopped, with a line in the case's record. An address is named by one open
  transfer. A narration's request holds 2 MiB, a paid PDF's settlement 1024 KiB. A person whose own day is full reads it in their own sentence, at every
  AI task. Featuring, curating and the answers to reports ask for the account and the sign-in and leave their line; they ask for no fresh password. A signed-out
  caller names no letter: the open list is empty. The words of a code's minting: the typed phrase "MINT A CODE" (for striking). Research answers are not
  joined to an account before the opening; it stands on the launch list (the chair).
- 5. STANDING, READ BY READER 4, beside SC-3 point 7: EDGE 1 whole to e39041ffaa, the credits of 246 apart: f4c638e217, cd27cc3dcd, 53affffa98, 98feea4e10,
  1c07ca7da0, be324fb05b, e39041ffaa, 880e143775, 441789622e with f96d182071, 7375e531ca, 841aba27b0, 20dd6d6c22, e7973c2dd5, da3713e817, 107063ef41,
  762eadfefa, b64ae54897, 84a644c169; and with them bf8db476ae. READER 1, on a real database: 251 (934880bf10, 4715ba1ffa); 247 (57b6448984 with 89e58a4f1b);
  245 (2337cf8989); 238 (6ba6bc0661); EDGE 2's 2342427d99, 3a38f274b1, bbfc219f50, 27548bf53e, 1c5a0ed3a9, 2c42e07f35, 171cc1f9cc; EDGE 4's 60f2d0152a.
- 6. WITH THE READERS. Both: 246 whole (ffdf033e91, 4c8f470ceb, 441789622e); 252 whole (cc2bc1a08d to a16f4c2899). READER 4: EDGE 2's 57b6448984, 7f0ad97c34,
  171cc1f9cc, d0420231a5, 1cfcf73497, ba6eba2a32, 570d80d751, 27548bf53e, 1c5a0ed3a9, fa32922307, 2342427d99, 3a38f274b1, bbfc219f50; FIX 7's b514569322,
  51cacfa268, f97a5aae71, 2607e1282d, 0ba91238dc, 608960ec97; FIX 8's f1d33cce33, 227bad051b; FIX 5's 83e0a5086f, dbd8ba0cd0, 5cb16b48e5. READER 1: 250
  (d85162d8a3, 349a7970e2, ae9f3050b9, 737383d652), 249 (608960ec97), 244; EDGE 4's 8dacc0d7a3, ef17f57221, 902e782770, 94630ff47d, 8d5af6cd95, 39eab647af.
- 7. NAMED RE-AIMS SINCE SC-3. `closeHead214.pglite.test.js`: the presence list's file for the moved functions, 233 to 243. `partyLiveVersion.pglite.test.js`: the
  same, 227 to 243, then 248, then 254; and its case of the signed-in owner's save, which now asks that a save leaves the stamp and the press moves it
  (HELD for READER 4). EDGE 3: the census of the functions that ask for a standing session gains the staff's; the second key's walker gains the
  mint's own set; four mint cases and three stubs. EDGE 4: `tests/lib/emailTemplates.test.js`, the pin of the open list, one name to none; the leaving page's
  function, 200 to 303. FIX 8: the register's rows for 256.
- 8. FOR THE JOIN. The edge bundle is rebuilt once there: EDGE 4 changes one reading of the engine (a deal's need list worked out once, the same answer to the
  byte), beside FORM 1's. `create-checkout`: a code held by an older open checkout keeps the server lane's sentence; its case is not re-aimed to NEW WORDS 9's
  words, and two others only move to "This account has used that code." `send-email`'s two cases of the daily letter: NEW WORDS 1's words, EDGE 4's answer.
  The payment functions go out only after the database holds 246.
- 9. THE LIGHT LAW ON TESTS (the owner's question of 04:56, the chair's word of 05:06) was passed on to every seat of the second chair at 05:07 and stands in
  the page of PAGES 1.

### SC-5. THE CLOSING ENTRY OF THE SECOND CHAIR (11:53, 2026-12-22, UTC)

- 1. THE LIST IS BUILT AND CLOSED, ON TWO LANES, THE SECOND HOLDING THE FIRST. The server's lane, `lane/server-base-2026-12-22` at 9c066dba23: the files 001
  to 253 and 255 to 257. THE JOIN TAKES `lane/server-with-254-2026-12-22` at 0ea99c7fc0: it holds the server's lane whole, file 254 (the seat wears one face),
  file 258 (a name with accents and its plain letters compare as one) and the governments' one lane at fafc0881b8. Nothing of it is applied by anybody. What
  the merges met and what is red stands in `server-base/STATE.md` and `server-with-254/STATE.md` there. Files 259, 260 and 261 belong to FIX 9, a seat of the
  chair's, on `lane/words-and-eyes-2026-12-22`, whose tip cb164ec45c holds this one. THE NEXT FREE NUMBER IS 262.
- 2. THE CLOSED TIPS IN IT, by plain merges: FIX 5 d9964c425a; FIX 6 a03ab29193 (243, 253, 255); FIX 7 17bd735b0c (245, 249, 251); FIX 8 f0850b30aa (228's
  carry, 244, 250, 252, 256, 257); EDGE 1 03ceafd8b1 (246, the payment functions); EDGE 2 fea2f8b1cc (247, the AI tasks); EDGE 3 89cec14b4a (the staff's
  function and three beside it); EDGE 4 c0dd0c6dbf (the open doors); OWN WORDS 1 ac04f56858 (248, row 1223); PAGES 1 355a946eb2 (the pages a person buys on, the
  keeping of a campaign; it holds NEW WORDS 9, 13 and 14); GOVERNMENT 3 102675b387 (254), with its end built in the second chair's own session.
- 3. READ AND STANDING, every commit of a money, sign-in, sharing or security line: READER 4 and READER 1. THE WHOLE CHAIN, 001 to 258, from nothing on a real
  database, by READER 1 and once more on the last tip by the second chair: no number missing, none twice, clean but for the 13 lines that ask for the
  platform's own scheduler; each file from 226 on also laid as one transaction, the same database. What 254 and 258 add is open to nobody and holds no right
  of the owner's; they move no policy, table, trigger or index. A forge of 93 new and 53 old places on every road and 12,000 texts with accents were read
  against it; what they found, and what three checks of the second chair's own found after them, is cured in 95ccd8f494, 0e525c43e8 and e96fadd55e. A town of
  518 kB with a hidden ruler, the maker's words in 240 parts and 39 closed cards is read in 1.1 to 1.3 seconds, the slowest single read 1.7, where the chain
  without 254 and 258 took up to 3.5 (READER 1, at 0862afbfd2; the cases that hold the cost of a read are green above it). THE NAMED RUN, each file on one
  of the lane's last commits: 45 files, 801 cases, green but for the last case of `oldRosterShapeOnPlayersPage`, which is the chair's own re-aim; the shared
  copy's own 163 are among them. The whole suite and the golden towns were run by nobody here: they belong to the joined copy.
- 4. LAST BODIES, for whoever states a function again. 246: `system_grant_credits`, `system_clawback_credits`, `service_adjust_credits`,
  `service_set_credits`, `claim_auto_reload_attempt`, `apply_redemption`. 248: `update_shared_page`, `import_gallery_dossier` and every function of the
  maker's own words. 250: `_page_door_cut`. 256: `queue_operator_broadcast`. 254: `get_gallery_map`, `_eye_press`, and the wrappers of eight older ones, whose
  bodies live on under the names `..._as_laid`: a later file states the one or the other, never both by accident. 258: `_gallery_fold_case`,
  `_gallery_fold_near`, `_gallery_mask_text`, `_closed_strings_cut`, `_closed_names_cut`, `_page_fold`. Above them FIX 9's 259 and 260 state again or wrap
  several of these, `get_gallery_map`, `_eye_press`, `_reader_face_ids` and `_reader_face_told` among them: a late change to 248 or 254 is carried there too,
  or it is undone (the last one, e96fadd55e, is: b8b99f18fd).
- 5. RULED SINCE SC-4, each told to the chair. A returned automatic reload switches automatic reload off for that account (told to the owner). A bank's question
  takes nothing; the money taken does, once. A plan whose purchase was never heard is taken up by a paid bill alone. "This account already has a plan." stands
  with "Manage subscription", and nothing opens by itself. A share that is served is a share of the rows that are served. The maker's own words are held back
  exactly as the forged words are, in any casing, with or without accents, whatever sign a keyboard writes for an apostrophe or a dash; and the seat's one face
  tells them as it tells the rest of the record. A hide goes where its card goes, and what closes the government closes it on a copy shared before the
  governments too. A house is found in forged words by its own capitals.
- 6. NAMED RE-AIMS SINCE SC-4, each a commit of its own or named in its commit: 38843cf85e, f9130a5c21, 253's pins (9cdf86b7a8 to fcbbad9053), 4991d67490 (the
  presence list's file, 227 to 243 to 248), 4f068e7827, 913dcb099b, 0f39a39f77; on the server's lane 3aed6aebcb, a679c07ca9, f44645b1f5, 5244268160, d2f8d9e60d,
  7465bb407a, 38d16b165a, 021b8e6eb2, 4a2bec7cd2, 2c1b294cb4, the two files that asked for shares as they were before 250, and `tests/lib/picturesFull.test.js`;
  on the lane with 254 those its STATE names, four of them cases of an old place whose council the page now folds. Those of PAGES 1 and EDGE 3 stand in their
  STATE.
- 7. FOR THE JOIN, beside SC-4 point 8. The edge bundles are rebuilt once. The mirrors (the head of the migrations and the counts in the docs) are set once.
  `create-checkout`: its second sentence for a code that rode an ended page is the chair's to word. The database goes first, whole: every file after the live
  head, 205 on (the master's record gives the live head as 204; it is read once more before anything is applied), in the order of their numbers; then the
  pages, the staff's page before the staff's function; then the functions, `create-checkout` and `stripe-webhook` in one go. The launch list sent at 07:15
  said 225 there, by mistake; it is corrected by message.
- 8. NOT BUILT, by the owner's word of 05:18: two lists, "for the launch" and "after the opening", went to the chair by message, with their additions.
  `lane/edge-4-aside-2026-12-22` (dc819a9383) holds four commits of the second list, read by nobody and joined by nobody.
- 9. ONE PUSH OF THE SECOND CHAIR'S WENT OUT WITHOUT ITS CHECKS, against the law of the seat's page: 6c56d54b7e, to `lane/server-with-254-2026-12-22`, shortly
  before 07:39. Nobody switched the checks off; a new worktree had been made without its hooks, and git ran none. It was seen at once: the same three checks (the
  types, the strict domain, the lint) were run by hand on that very commit from 07:39 and were green at 07:45:08; the hooks were set, and every push since has gone
  through them.
- 10. EVERY SEAT OF THE SECOND CHAIR IS CLOSED AND PUT AWAY, but READER 4, who stays with the chair until the join. This seat closes with this
  entry.
