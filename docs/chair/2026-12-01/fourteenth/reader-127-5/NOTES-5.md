# READER 127, FIFTH SEAT: NOTES (every hour from `date -u`; scratch outside the repository, /home/user/s5 -> the session scratchpad)

## SET-UP (04:34 to 04:37 UTC 2026-12-02)
`git fetch --unshallow origin` exit 0; the ledger ref, the chair, the line 08bbea4e7, the tip c89b504dc (exact), the fourth seat
7d90d3658, the third 797cf2e32, master db832c892 fetched. Worktrees outside the tree: line, tip, last (61c58ed56), off (the tip with
`src/data/holderTitleForms.js`'s `...CULTURE_TRUE_127_FORMS,` spread removed: 127's forms switched off, never committed), master,
r3, r4, chair. `npm ci` exit 0 in each of line, tip, last (one lockfile on every tree; off and master link the tip's modules).
Notifications read after set-up: none.

## THE BIRTHS (my births5.sh / birthsplan5.sh / soak5.sh; the births entry is the third seat's births.jsx, unchanged; master's
## entry births-master.jsx is the same without the public-prose stamp, which master does not have)
- C 900 + V 900 (the eleventh chair's plans): line 04:39:10-04:42:02, tip -04:44:57, off -04:47:59, last -04:51:06, master
  04:56:51-04:57:32: every worker exit 0, 0 errors.
- The soak 1,000 (`scripts/audit/soak-review/corpus.mjs :: birth`, EVERY town written): line, tip, off, last, each exit 0 0 0 0.
- H (the fourth seat's harvest plan, 528: thorp/hamlet/village x 11 cultures x 16 crisis settings, priorityReligion 92): line,
  tip, off, last, exit 0. H2 (the same configs, my seeds `r5h2-*`): line, tip.

## (1) STORED ROLE LEAVES (roleleaves5.mjs: every key ending "role", paths keyed by identity: a card by id, a tie by from>to#n)
- line vs tip, C+V (1,800; 162,775 leaves a side): 0 values differ; 596 leaves on one side only, ALL in 39 of the 45 towns that
  hold a government name (298 ties re-dealt by 127-11); every person's own `role` equal by id in all 45.
- tip vs off, C+V: 0 of 162,775 (all 1,800, the 45 included).
- the soak 1,000: line vs tip 0 values; 770 one-side leaves, all in 48 of its 56 re-dealt towns (ties, and 8 crisis-cast rows keyed by
  the renamed government); tip vs off 0. H 528: line vs tip 0, tip vs off 0 (8,818 leaves).
- 61c58ed56 vs tip, C+V: 5,471 leaves in 1,105 towns differ: her forms in `role` at 61c58ed56 (1,722 people), all 127's forms
  (the senior priestess 1,470, the senior priest 1,228, the granary keeper 1,058, ...; Elder Priestess 29).

## (8) BIRTHS, LINE vs TIP (bdiff5.mjs: every leaf by identity; a string leaf's difference as word spans)
- Born record (stamp stripped): 1,115 differ = 45 re-dealt (2 by the name and 127's phrases only: V dp-town-134, -59; 43 beyond) +
  1,070 by 19 word pairs only, all on the veto list (dean => senior priestess 476 towns, dean => senior priest 379, reeve => keeper
  263 [the granary keeper], bishop => chief priestess 176, priest => priestess 140, great cathedral => grand temple 134, bishop =>
  chief priest 129, peat-reeve => peat-master 54, ... monastery or friary => monastic house 27, hospitaller => keeper of the sick
  22); 0 non-string leaves outside the 45; 685 equal.
- With the stamp: 1,138 differ (23 by the stamp alone); the stamp differs in 399 towns (traditions 234, warFaith:faith 128,
  power:governance 100, overview:identity 45, power:desk 45, general:overview 8), by 22 pairs: the 19 plus parish church(es) =>
  house(s) of worship (U4) and "and Headman =>" (the seven boat-master seat phrases, 127-20).
- tip vs off: 1,115 differ, by 16 title-form pairs only.

## (1) F1 SEED FOR SEED AGAINST THE LINE (reroll5.jsx; my seeds r5-edit-0..99; each tree its own births and code; 05:01-05:07)
- C/V/soak/H 158 holders: women 77 x 100 = 7,700, men 81 x 100 = 8,100; H2 111 holders: women 67 x 100 = 6,700, men 44 x 100 =
  4,400. Every seed: her landing index, id, stored role, the office's holders, her house's cards, and the whole rerolled record
  hashed with 127's words masked: IDENTICAL to the line (0 of 26,900). Two holders of the office: women 13 + 10, men 8 + 5, at
  the line and at the tip on the same seeds (the line's own reroll).
- The title-role reroll (titleroll6.jsx; the fourth seat's 60 towns, the same person by id; my seeds r5-title-0..19): duplicates
  11 of 1,200 at the line and 11 at the tip, 0 towns worse, 0 better; structure identical on all 1,200; the masked record differs
  on 20 seeds, all in V dp-town-132 (one of the 45).

## (1) THE TWIN (twin5.jsx, 36 arms, each output hashed with mask5.mjs on both sides; 489 towns: 158 + 111 office towns, the 60,
## 100 more title-role towns, 60 others; twincmp5.mjs)
- T2 tip x tip against T1 line x line: 0 differ outside the re-dealt towns on: the people reroll, the history regen (the only two
  section regenerations the product has), the rare deal (100 seeds), crisis casting and its hooks under each of 15 types, the
  hooks/structured/clocks/origins, export -> import -> re-export, per person (archetype, role class, office test, cardOfficeOf, seat
  rank, stand-in, envoy identity, role facet), the envoy draw, Tonight-at-the-table, the AI grounding, system and causal state,
  sovereign, the ruling chain, the name searches, the "Elder Priest" search, the PDF model, Foundry, the World Book, Tonight.
  Differ: the fingerprint 71 towns (only `npc.fallback_title_count`: FINAL 4's F5); the word searches (by design).
- T3 tip x LINE-SAVED against T1: 0 on every arm incl. prints (masked), the re-dealt towns included; the "reeve"/"overseer"
  searches 4 towns (U5's house label).
- T4 LINE x TIP-SAVED (the roll-back) against T1: rules equal but npcRules 146 towns (the archetype), npcPrint 145, rulingChain
  138, fingerprint 71. Measured on all C+V (rollback5.jsx): 1,199 cards in 900 towns change campaign archetype at the line (dean
  civic->religious 882, bishop religious->ruler 308, peat-reeve ruler->civic 5, 4 others); 18 seat phrases ("the priestess and
  Elder Priest" for the 8 office women; "the dean" beside a name holding "(the senior priestess)"); the Connection line "Elder
  Priest Eadgyth Klein, the priestess".
- T5 tip x 61c58ed56-SAVED against T2: the rare deal 20 towns (V dp-village-127: 2 of 100 seeds deal her another secret), the
  seat phrase doubled "the priestess and Elder Priestess" (npcPrint 77, rulingChain 73).
- MASTER (120 master-born towns, line x master against tip x master): 0 on every arm; the reeve/overseer searches 5 (U5).

## THE ENVOY ROAD INTO THE LEDGER (ledger5.jsx, 975 towns, line and tip)
- `envoyCasting.js :: rosterIdentity` prints through the door; `envoyDiplomacy.js:466` graduates the envoy with that identity, so
  the npc ledger STORES her printed form: in 122 of 975 towns the envoy draw picks a person whose print differs; 122 of 122
  stored ledger roles differ from the line's ("Elder Priestess" against "Elder Priest"); the circulation road
  (`npcCirculation.js:672`) stores the base word (0 differ). No rule reads the ledger's role (names only; the projection prints it).

## (6) THE NARRATOR (narr5-run.mjs: prompts.ts bundled, 20 tip-born towns; no model called)
- Handed the stored word in every pass (summary, npcs, frictionPoints, connectionsMap, dmCompass, tabNotes ...): 20 of the 25
  people whose page prints a 127 form (5 not in any payload), in 19 of 20 towns; the form 0. The prebuilt edge grounding bundle
  (2026-11-19) prints the base word for 20 of 20. The owner's rebuild gains `src/data/officeHolderForms.js` (and U6b's
  `governmentNameAliases.js`); the committed meta's 189 inputs are 36 behind the line's own closure (225; the tip's 227).

## (1) F2 AND THE HAND-OVER (hand5.jsx = the fourth seat's hand4.jsx with the prompt's payload as stored, both trees; 05:27-05:28)
- Every holder (77 women, 81 men): linked to her house by the DM's assign, killed as a pillar, filled through the prompt: the wound
  HEALS 77 of 77 and 81 of 81 at the line AND at the tip; the stamp is the line's bytes ("Lost key staff member: Eadgyth Klein
  (Elder Priest)"). Site 1 (transferRulingPower, every second power, winner and cause), site 2 (the pulse's successor), site 3 (the
  prompt to a man and to a woman) and the chain: 158 of 158 equal to the line, masked; written roles "Elder Priest" / "the priest".

## (1) THE ADVANCE (pulse5.jsx; 18 campaigns of 8 towns, 50 weekly ticks, every seat's holder ousted at tick 20)
- 900 ticks, 6,850 town updates, the pulse writes 0 roles: 850 ticks equal to the line (world state, updates, selections,
  auto-applied, news, saves; masked); 50 differ, ALL in the campaign holding V dp-town-132 (one of the 45), from tick 0.

## (3) THE STORED-RECORD CLASS BY REROLL (reroll5 / titleroll6 on another tree's code)
- LINE-SAVED at the tip: office 15,800 seeds identical to the line's own reroll; title-roles 1,200 identical (dup 11 = 11).
- TIP-SAVED at the line (roll-back): office 15,800 identical; title-roles 11 = 11.
- 61c58ed56-SAVED at the tip: office women: her landing differs on 7,700 of 7,700 seeds, TWO HOLDERS on 811 (tip-born 13); men 0.
  Title-roles: duplicate faces 702 of 1,200 (tip-born 11), 36 towns worse. (F1's class on a role stored in her form.)

## (2) THE RENDER ARM, MY ORACLE (oracle5.mjs: my table from OWNER-VETO-127.md; a word-bounded window around every mention)
- R1, the office, EVERY woman holder of my corpora (144: C/V 8, soak 6, H 63, H2 67; all 11 cultures, thorp to village, 16 crisis
  settings), the tip: owner's page, players' share, DM's share (every tab walked), PDF model, PDF as rendered, Foundry draft and
  full, World Book DM and players, Tonight owner and players, the grounding, voices, search, the session: 10,486 surfaces,
  1,726,003 lines; 34,447 windows naming her; her form shown 4,399; the man's office word or form, the line's word, her form for a
  man: 0; doubled 0; her tie rows 445 of 445 as my table prints them (12 in the keeper's form "Acting Elder Priestess", §5b3).
  (First pass flagged 12 + 262 by MY tool's faults: a 70-character window cut "priestess" to "priest", and `includes()` matched
  "· Elder Priest" inside "· Elder Priestess"; both fixed, re-run.)
- R1 extra surfaces (surfaces5.jsx): the jsPDF CAMPAIGN BOOK painted to a file and read back (both towns' contacts), the owner's
  Relationships tab, the quick guide, the template narrator's context, the persona slice, the event log ("Npc parish church took up
  Elder Priestess." / "Popular new Elder Priestess Eadgyth Klein is widely accepted."), the successor prompt ("Eadgyth Klein -
  Elder Priestess is gone."; payload `outgoingRole` "Elder Priest"), the gallery list, the names editor, the chronicle modal: 0
  wrong. THE PLAYERS' Relationships tab: the linked partner prints "(Elder Priest)" in 144 of 144 while the stored contact
  sentence on the same card prints "(Elder Priestess)" (H1: two words for one woman on one screen).
- R2, the seat empty (54 towns): "Acting Elder Priestess" in all 54 (680 lines), 0 wrong, 0 doubled.
- H2 (h2plant5.jsx, NeighbourLinkCard, planted: no writer in src): the page's own woman prints her form; a neighbour's prints the
  stored "Elder Priest". H6 prints an archetype noun (NPC_ROLE_NOUN), never an office word. H4/H5 follow the ledger's road.
- (10) printed words, line vs tip, 93 non-re-dealt towns, PDF model/Foundry/World Book/Tonight/grounding/voices (printwords5 +
  pwcmp5): every changed word is a veto-list word (forms, honorifics, "Priest => Priestess" inside the office, house labels,
  Faith words, Temple Tithes); none unlisted.
- R3, the title-roles, pages (368 C+V towns; 408 women and 78 men of the dean/bishop/priest, 101 holders of the sexless faces, 8
  office women; owner's, players' and DM-shared pages, every tab walked): 21,924 surfaces, 1,856,985 lines, 16,087 windows naming
  a woman: wrong 0, doubled 0; tie rows 1,269 of 1,269 as my table prints them.
- R3all, the surfaces, EVERY C+V town holding a woman of the dean, bishop or priest (714 towns: 813 women, 146 men, 205 sexless-face
  holders; PDF model, PDF, Foundry draft and full, World Book DM and players, Tonight both, grounding, voices, search, session):
  8,568 surfaces, 26,444,876 lines, 78,410 windows naming a woman: wrong 0, doubled 0.

## (3) THE STORED-RECORD CLASS RENDERED (harness3 pages + surfaces3 on another tree's code; my oracle5s.mjs; 06:04-06:22)
- R4, 80 LINE-SAVED towns (the office and title-role towns) opened at the TIP: 917 named page-surfaces for 107 people: faults 0
  (no 127 form or new honorific beside anyone: the tip prints the line's pairs, Elder Priest / Priest / the priest; the dean /
  Dean; the bishop / Bishop), two words 0.
- R5, the same 80 towns SAVED AT 61c58ed56 (her form IN `role`) opened at the TIP: faults 0 (she prints her stored forms, never the
  man's), BUT the seat phrase doubles on 38 of the 40 office-woman towns: "Eadgyth Klein, the priestess and Elder Priestess" (152
  page lines + 38 governance surfaces; the other two seats stand empty and print the keeper "Acting Elder Priestess …, the
  priestess"). Cause: `domain/people/cardPowers.js :: cardHatsOf` decides "the same office" by the last word of the house's
  face ("priest") against the stored role's ("priestess"): a stored form fails the test, so title and office both print.
- R6, 80 TIP-SAVED towns opened at the LINE (the roll-back): faults 0, but TWO WORDS for one person on one page: 324 of 917
  named page-surfaces, 84 of 107 people, 77 of 80 towns (office women 238: "the priestess" beside "Elder Priest" and "Priest";
  deans 48: "the dean" beside "the senior priestess"; bishops 20; priest-face women 13; granary 5). At the tip the same records
  print one word (R1/R3: doubled 0).
- No 127 commit is an ancestor of the line or of production master db832c892; neither holds 127's tables (git grep): records of
  R5's class exist only where a lane tip ran.
- R7, 40 towns SAVED AT PRODUCTION MASTER (db832c892; master's own people model: "High Priest", "Priest", "Village Priest", no
  127 faces) rendered at the LINE and at the TIP (owner's, players', DM-shared pages, every tab): 448 lines differ in 40 of 40
  towns, ALL veto-list rows (§3 Faith prose "no church of its own" / "the church's name"; §4 house labels by their catalogue key
  "Cathedral" -> "Great temple", "Great cathedral" -> "Grand temple"; §5 "Church Tithes" -> "Temple Tithes"); with those rows
  masked: 0 lines in 0 towns (`r7cmp5.mjs`, `r7cmp5b.mjs`). No person line moves (the door prints a master person's stored word).

## (5) BOTH SEARCHES (search5.jsx on the tip, 975 towns: C/V 1,800's office and title-role towns, soak, H, H2; 06:24)
- Every person whose printed role differs from her stored word by MY table: 1,303 people in 857 towns (Elder Priest -> Elder
  Priestess 144; the dean -> the senior priestess 478 / the senior priest 77; the bishop -> the chief priestess 177 / the chief
  priest 68; the priest -> the priestess 132; the granary reeve -> the granary keeper 178; the peat-reeve -> the peat-master 31;
  the hospitaller -> the keeper of the sick 18). The dossier search (`searchDossier`) and the people list's box (its own filter:
  name, `roleSearchWordsOf`, power names, house) each find her by the printed form AND by the stored word: misses 0 / 0 / 0 / 0;
  the control word 0. Where the base word is a prefix of the form ("Elder Priest" in "Elder Priestess", "priest" in
  "priestess") the stored-word search is satisfied by the form's own letters; the dean, bishop and reeve rows discriminate.

## (4) THE DM'S OWN WORDS (17 plants on each tree's own birth, every page and surface; plantcmp5 + plantjudge5; 06:24-06:28)
Planted on C dp-city-10 (Lakin Tzuc, woman dean; Yax Koh, woman bishop), C dp-city-2 (Klaus Ritter, man dean), V dp-village-126
(Eadgyth Klein, the office woman). Words printed beside her, every surface (tip | line):
- P0/P0b/P0c controls: her form and honorific at the tip, the line's words at the line (as R1/R3).
- P1 free title "Mother Superior" (woman) / P2 "Father Abbot" (man) / P4 title emptied / P6a "The Senior Priestess" / P6b
  "the senior  priestess" / P7 "die Oberpriesterin": the role's place prints the stored role "the dean" (2-4 surfaces) and the
  title prints as typed, at the tip as at the line: THE DOOR NEVER PUT THE DM'S TITLE IN A ROLE'S PLACE. But the honorific
  prints the MAN's "Senior Priest" (3 surfaces each, "Connection: Senior Priest Lakin Tzuc") where the line printed "Dean":
  the builder's named limit (TIP-127 "A DM-edited woman dean prints 'Senior Priest'"), counted here on 5 plants.
- P3 the office woman given another face's form ("the senior priestess"): the office prints "Elder Priestess" (7) by the door's
  face-free office branch (tested as designed: any of 127's four women's titles); the line "Elder Priest" (12).
- P5 a woman bishop given the dean's form: the role's place "the bishop" (World Book "Yax Koh - the bishop", as the line); the
  honorific the MAN's "Chief Priest" (line "Bishop"); AND the tradition prose "Its keeping falls to the great temple; Yax Koh,
  the senior priestess, presides." (line: "…; Yax Koh, the bishop, presides."): `traditions/traditionDescription.js ::
  presiderOf` reads the card's TITLE outside the door (127 at the merge, fa9b574c5; tested by traditionPresiderTitle127): the
  template's slot is {title}, so the DM's typed word prints as typed where the line printed the house's face.
- P8 a man given her form by hand: "Klaus Ritter - the senior priestess" in the role's place and "Senior Priestess" honorific
  (the pair is 127's own on his face; the door reads no sex, as 127-33 rules and the test (b) asserts).
- P9 a woman given the man's form: "the senior priest" in the role's place, "Senior Priest" honorific (as typed).
- P10 gender changed after birth (male, title "the senior priestess" kept): her minted form everywhere (title, role's place,
  honorific "Senior Priestess"); the line prints "the dean"/"Dean" whatever the gender. No product editor writes a gender or a
  title (`edit/fieldDeclarations.js`: a person's name, role, status, note), so only an import or a hand-edited record reaches it.
- P11 her printed office typed into her role ("Elder Priestess"): the seat phrase doubles at the tip "the priestess and Elder
  Priestess" AND at the line "the priest and Elder Priestess" (`cardHatsOf`'s last-word test, the same at both); the card
  editor's role pool (`edit/pools.js` 'npc.role': the institutions' own role/name rows) does not offer the form.
- P12 the office woman with a free title: the office prints the base "Elder Priest" (a free title holds no sex) and the seat
  phrase keeps the title alone (127-20's named edge: the office drops from the phrase where the line printed both).
- P13 the base office typed into a woman dean's role ("Elder Priest", title "the senior priestess"): prints "Elder Priestess"
  (World Book, Connection); the stored role stays "Elder Priest". The product reaches this by ASSIGN_NPC_TO_ROLE (its select
  offers the catalogue's base word).
VERDICT (4): in a role's place the door printed only a pair 127 mints (or the stored role); it never printed a free, re-cased,
re-spaced, foreign or emptied title there, and never wrote to the record. Two readers of the TITLE outside the door print the
DM's word or the man's: the honorific (named) and the tradition presider (not named as a DM-title case).

## (9) THE COST (stepA.sh, 07:19-07:21: `npm run build` on each tree, exit 0 and 0; `closure.mjs` the entry's static closure; then
## VERIFY_DIST=1 vendorPdfLazy.test.js on each dist)
- THE LINE 08bbea4e7: 1,211,785 raw / 386,830 gzip / 324,619 Brotli (8 files): the chair's held figure, to the byte (a second
  measure). Its register (CLOSURE_BUDGET_BYTES and twins 1,175,492 / 373,999 / 313,994): past by +36,293 / +12,831 / +10,625.
- THE TIP c89b504dc: 1,213,986 / 387,702 / 325,447: **+2,201 raw / +872 gzip / +828 Brotli** over the line; per chunk data +1,690,
  engine-core +398, index +113 (the builder's attribution, exact in raw). The builder's +855 gzip / +801 Brotli were measured at
  3af273ef5: since then three files changed by comments and types only and `dossierSearch.js` (its own lazy chunk) by code; the
  raw is unchanged, the compressed figures move by +17 / +27 (the chunks' content-hash names). Within the signed +2,250 raw.
- VERIFY_DIST=1 vendorPdfLazy: 4 red of 55 at the LINE and the SAME 4 at the tip: the three first-paint budgets (the line's +36,293)
  AND "the engine chunk still exists (lazy) and remains large": its ceiling 909,928 (moved 2026-11-19, LASTCLOSE-SIGN) reads
  938,024 at the line (+28,096) and 938,445 at the tip (+421, 127's code in the lazy engine). NAMED BY NEITHER the builder nor 127-38.
  Nothing re-recorded (rule 5).

## (7) THE MUTANTS (runmut5.mjs on /home/user/mut, each alone, the file restored byte for byte; set F = the twelve 127 unit
## tests, set H = officeOneWord127 + seatWordsOnce; X = every test importing the module unmocked + the page and grid tests;
## control 14 files / 91 tests green; 07:23-08:09)
- M01 KILLED (Test Files 6 failed | 6 passed (12) / Tests 12 failed | 69 passed (81)) by tests/domain/titleKeyDoor127.test.js, tests/generators/people/styledTitleOnRows.test.js: the door disabled: officeAsHeld returns the stored word
- M02 KILLED (Test Files 3 failed | 9 passed (12) / Tests 4 failed | 77 passed (81)) by tests/domain/seatHatsFace127.test.js, tests/domain/storedTitleHonorific127.test.js, tests/domain/titleKeyDoor127.test.js: the door reads the drawn sex for the office (never `gender`, 127-33)
- M03 KILLED (Test Files 1 failed | 11 passed (12) / Tests 2) by tests/domain/titleKeyDoor127.test.js: the title-role branch prints ANY stored title in a role's place (the pairs check dropped: 127-36's caught fault)
- M04 KILLED (Test Files 2 failed | 10 passed (12) / Tests 4 failed | 77 passed (81)) by tests/domain/seatHatsFace127.test.js, tests/domain/titleKeyDoor127.test.js: the title-role branch drops its FACE check: a role the DM typed on a 127 face's card prints as her title
- M05 KILLED (Test Files 3 failed | 9 passed (12) / Tests 5 failed | 76 passed (81)) by tests/domain/titleKeyDoor127.test.js, tests/generators/people/styledTitleOnRows.test.js: the pairs table loses one pair (the dean | the senior priestess)
- M06 KILLED (Test Files 1 failed | 11 passed (12) / Tests 2) by tests/domain/titleKeyDoor127.test.js: the pairs table gains a pair 127 does not mint (the priest | the senior priestess)
- M07 KILLED (Test Files 4 failed | 8 passed (12) / Tests 6 failed | 75 passed (81)) by tests/domain/seatHatsFace127.test.js, tests/domain/titleKeyDoor127.test.js: the office form misspelled in src's table (the oracle's independence)
- M08 KILLED (Test Files 4 failed | 8 passed (12) / Tests 9 failed | 72 passed (81)) by tests/domain/seatHatsFace127.test.js, tests/domain/titleKeyDoor127.test.js: src's office table emptied (the oracle's independence)
- M09 KILLED (Test Files 1 failed (1) / Tests 1) by tests/components/officeOneWord127.test.jsx: the searches index the STORED word only
- M10 KILLED (Test Files 1 failed (1) / Tests 1) by tests/components/officeOneWord127.test.jsx: the searches index the PRINTED word only
- M11 KILLED (Test Files 1 failed (1) / Tests 1) by tests/components/officeOneWord127.test.jsx: the dossier search drops the printed word from its people index
- M12 KILLED (Test Files 1 failed | 11 passed (12) / Tests 1) by tests/domain/titleKeyDoor127.test.js: titleWordKey loses the office row (Elder Priestess no longer maps back)
- M13 KILLED (Test Files 1 failed | 11 passed (12) / Tests 1) by tests/domain/roleHandOver127.test.js: the kill stamp written through the door (F2's road)
- M14 KILLED (Test Files 1 failed | 11 passed (12) / Tests 1) by tests/domain/roleHandOver127.test.js: pending.outgoingRole written through the door
- M15 KILLED (Test Files 4 failed | 8 passed (12) / Tests 9 failed | 72 passed (81)) by tests/domain/seatHatsFace127.test.js, tests/generators/people/representatives.test.js: the office mint restored at birth (role written in her form)
- M16 KILLED (Test Files 2 failed | 10 passed (12) / Tests 3 failed | 78 passed (81)) by tests/generators/people/representatives.test.js, tests/domain/dossier/seatHolder.test.js: the title-role mint restored at the representatives (a 127 face's role takes her form)
- M17 KILLED (Test Files 2 failed | 10 passed (12) / Tests 2) by tests/generators/regenPreservesUserCanon.test.js, tests/generators/people/styledTitleOnRows.test.js: a tie's stored copy keyed on the TITLE (a FACES_127 lookup the title-door guard cannot see)
- M18 KILLED (Test Files 2 failed | 10 passed (12) / Tests 2) by tests/generators/regenPreservesUserCanon.test.js, tests/generators/people/styledTitleOnRows.test.js: a tie's stored copy keyed on the PRINTED role through the door (FACES_127 beside officeAsHeld: the guard's blind shape)
- M19 SURVIVED (Test Files 12 passed (12) / Tests 81 passed (81)): the display-name qualifier reads the STORED word again (the composer off the door)
- M20 SURVIVED (Test Files 12 passed (12) / Tests 81 passed (81)): the template narrator handed the STORED word (aiLayer off the door)
- M21 SURVIVED (Test Files 12 passed (12) / Tests 81 passed (81)): the hand-over writes her printed form at the kept seat (rulingPower.js: the FACES_127 lookup on the printed title)
- M22 KILLED (Test Files 1 failed | 11 passed (12) / Tests 3) by tests/domain/titleKeyDoor127.test.js: titleWordKey loses one face row (the overseer no longer maps back; the mint untouched)
- M01H KILLED (Test Files 1 failed | 1 passed (2) / Tests 2) by tests/components/officeOneWord127.test.jsx: the door disabled: officeAsHeld returns the stored word
- M03H SURVIVED (Test Files 2 passed (2) / Tests 10 passed (10)): the title-role branch prints ANY stored title in a role's place (the pairs check dropped: 127-36's caught fault)
- M05H KILLED (Test Files 1 failed | 1 passed (2) / Tests 1) by tests/components/officeOneWord127.test.jsx: the pairs table loses one pair (the dean | the senior priestess)
- M07H KILLED (Test Files 1 failed | 1 passed (2) / Tests 2) by tests/components/officeOneWord127.test.jsx: the office form misspelled in src's table (the oracle's independence)
- M08H KILLED (Test Files 1 failed | 1 passed (2) / Tests 2) by tests/components/officeOneWord127.test.jsx: src's office table emptied (the oracle's independence)
- M12H SURVIVED (Test Files 2 passed (2) / Tests 10 passed (10)): titleWordKey loses the office row (Elder Priestess no longer maps back)
- M22H SURVIVED (Test Files 2 passed (2) / Tests 10 passed (10)): titleWordKey loses one face row (the overseer no longer maps back; the mint untouched)
- M19X SURVIVED (Test Files 6 passed (6) / Tests 90 passed (90)): the display-name qualifier reads the STORED word again (the composer off the door)
- M20X SURVIVED (Test Files 6 passed (6) / Tests 69 passed (69)): the template narrator handed the STORED word (aiLayer off the door)
- M21 OBSERVABLE BY EXECUTION (08:43, stepM21.sh): my hand-over plant on a scratch copy of the tip with M21 applied
  (hand5.m21.mjs), all 158 holders, 0 errors: site 1 writes her FORM into `role` for 7 of the 77 women, 0 men (V dp-village-126
  Eadgyth Klein -> role "the priestess"; S soak1k-524 Diya Acharya; H r4h-village-arabic-politically_fractured Khadija al-Aziz;
  H r4h-village-east_asian-mass_migration Juan Xie; ...) where the tip writes "the priest" (the line's word).

## (8) THE GATES (stepB.sh, 08:09-08:43)
- `tests/lint` WHOLE at the tip (in /home/user/mut) and at the line: 852 files, 3,462 tests each; 4 red at each, THE SAME FOUR BY
  NAME AND BY MESSAGE (proseComposed A0b "expected 20 to be <= 19", proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1), all
  four among the line's 60 known reds (LAND129). The lighting census green at the tip (moved by its door, last).
- Typechecks at the tip: ratchet 167 / 167, domain strict 1,113 / 1,113 (exit 0 and 0).

## (10) EVERY FORM ON OWNER-VETO-127.md PRINTED? (my tip renders R1, R2, R3 pages and R3all surfaces: towns printing each)
the senior priestess 750, the senior priest 120, the chief priestess 267, the chief priest 104, the keeper of the sick 27, the
overseer 4, the granary keeper 267, the peat-master 29, the priestess 410, Senior Priestess 254, Chief Priestess 90, Elder Priestess
214, Acting Elder Priestess 60, Overseer 22, Granary Keeper 89, Peat-Master 20, Great temple 61, Grand temple 310, Monastic house 41,
Village overseer 23, Temple Tithes 489, house of worship 808, Temple Council 21, the boat-master's seat phrase 19; "Lord's overseer"
(its 30 houses stand in thorps I had not rendered): two rendered (C dp-thorp-102, -110): 24 lines, "Lord's reeve" 0. NOT PRINTED:
"the elder priestess" (the list itself: 0 in the corpora) and the honorific "Keeper of the Sick X" (§2 lists it beside "Infirmarian
X"; at the pinned pick (§2a) the hospitaller prints "Infirmarian" only: 9 page towns).

## (8) THE SLICE AT THE TIP (stepD.sh, four parts, 08:43-10:27; in /home/user/mut, unmutated) AND A STOPPER
- 1,259 files (every test importing or reading by path one of the 87 src files the branch changed, plus every changed test), 14,051
  tests: 13,956 passed, 44 red in 25 files. 42 of the 44 are among the line's 60 known reds (LAND129), by name. 2 ARE NOT:
- **tests/build/landingFixtureFreshness.test.js** (both tests: the byte-for-byte derivation and its --check arm). At the LINE a
  fresh `node scripts/generate-landing-fixture.mjs --seed lf-033 --emit` equals the committed fixture byte for byte (GREEN). At the
  TIP it differs in ONE field: the committed fixture (77630bc7a, 127-22) says `"lead": "Étaín Sullivan, the priestess"`; the tip's
  engine derives `"Étaín Sullivan, the priest"`. CAUSE: `scripts/generate-landing-fixture.mjs` :599 and :602 compose the NPC card's
  `lead` from the stored `role` outside the door; under 127-35 her role is the face word. The test's own cure (re-emit) would
  print the MAN's word for her on the landing page; the cure is the door at those two lines. The builder's import-graph slice
  could not see the test (it spawns the script). STOPPER sent to the chair at 10:28 (by message).
- THE TIP'S 25 RED FILES RE-RUN AT THE LINE BY NAME (stepE.sh, 10:27-10:43): 309 tests, 42 red: exactly the 42 known; red at the line
  and not at the tip 0; red at the tip and not at the line: landingFixtureFreshness's 2 only. Same red, other figure: 2 (the fork
  census A1 control hash, line 992a6d… / tip b2d45c… against the pinned 71ea4d…: 127's births; safetyReaderBytes 3,172 at the line,
  3,173 at the tip: the builder's named surface, measured below).

## ADDENDUM ON 9220b607e (the chair's message; 11:37-12:10 UTC; ADDENDUM-5-READER-127.md)
- Worktree /home/user/tip2 at 9220b607e (the remote tip checked; no package change). (a) landingFixtureFreshness 3 / 3 green,
  fixture unchanged; the seven named sites read (one latent: foundry-module build-journals, the world export unwired). (b)
  ledger6.jsx 975 towns both tips: ledger stores base 122 / 122 at 9220b607e (form 122 / 122 at c89b504dc); npctab6.jsx renders
  her home town's NPCs tab: card form above "(former <base>)" 122 / 122, owner and players (c89b504dc: one word). (c) rel6.jsx 144
  pairs: one word per person per page; DM-edited sentence as typed 144 / 144. (d) P0 / P1 / P5 / P7 rendered: "Yax Koh, the bishop,
  presides" for the typed other-face title. (e) M21 reds roleHandOver127; control green; file restored. (f) births = c89b504dc
  1,800 / 1,800; role leaves vs line 0 (596 one-side in 39 of the 45); F1 2,000 seeds = the line; first paint 1,213,986 / 387,700 /
  325,517 (+2,201 / +870 / +898; two builds identical; the budget test's own count agrees); lint 4 = 4; delta slice 55 files 0 red.

## CONFIRMATION ON e123fd768 (12:45-13:10 UTC; CONFIRMATION-5-READER-127.md)
- npctab7.jsx (owner = record, players = the shared projection; plus HeraldWanderers rendered): e123fd768 one word 122 / 122 on
  each view, 9220b607e 0 / 122; the register: the line's word for all 122, no form on screen. Births tip3 = tip2 1,800 / 1,800.
  ledger6 at tip3: base 122 / 122. Build: 1,213,986 / 387,691 / 325,573 (+2,201 / +861 / +954; vendorPdfLazy's own count agrees).
  tests/lint whole 4 = 4 by name and message.

