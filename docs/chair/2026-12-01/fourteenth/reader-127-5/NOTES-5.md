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
