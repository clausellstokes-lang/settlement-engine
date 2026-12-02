# READER 127 FINAL 5: [VERDICT PENDING THE GATES AND THE MUTANTS] on c89b504dc

**Seat:** READER 127, fifth seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus at max.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly c89b504dc807e1eced8c7e6cf50a1eca0ea8b4e1 (fetched from origin 04:35 UTC
2026-12-02), the NEW design (127-33 to 127-38), against the line `lane/join-2026-11-14` at 08bbea4e7. Nothing from 61c58ed56 carried
over: every figure below was re-run on my own births (C 900 + V 900, the soak 1,000, the fourth seat's harvest H 528 and a second
harvest H2 528 of my own seeds; on the line, the tip, the tip with 127's forms switched off, 61c58ed56 and production's master) by my
own tools (`tools/`), results in `results/`, the run log `NOTES-5.md`. CONFIRMED = executed or rendered. Times from `date -u`.

**What decides it:** [PENDING]

## FINDINGS (most severe first; each CONFIRMED by execution or render unless marked)

**N1. THE ROLL-BACK: A TOWN SAVED AT THE TIP AND OPENED AT THE LINE IS MISREAD BY THE LINE'S OWN RULES AND PRINTS TWO WORDS FOR
HER. Named nowhere (no "roll back" in TIP-127, STATE, RULINGS or OWNER-VETO).**
127 stores its forms in `title` (U3, 127-15; untouched by 127-33). The line has no title door, so its rules read "the senior
priestess" / "the chief priestess" by their words. `domain/worldPulse/npcAgency.js :: inferRoleArchetype` at the line, on tip-born
records against the line's own births of the same seeds, card by card (all C 900 + V 900, 53,609 cards; `tools/rollback5.jsx`):
**1,199 cards in 900 towns change campaign archetype** (the dean civic -> religious 882 [486 women, 396 men]; the bishop religious ->
RULER 308 by "chief"; the peat-reeve ruler -> civic 5; 4 others). Rendered (R6: 80 tip-saved towns, every page and surface on the
line's code; `tools/oracle5s.mjs rollback`): **two words for one person on one page on 324 of 917 named page-surfaces, 84 of 107
people, 77 of 80 towns** (the office woman 238: V dp-village-126 "Connection: Elder Priest Eadgyth Klein, the priestess", the seat
"the priestess and Elder Priest"; the dean 48: C dp-metropolis-101 "the dean" beside "Alfhild Leidolfsson (the senior priestess)";
the bishop 20; the priest's women 13; the granary 5). The tip prints one word for each of them (R1/R3: doubled 0). The rules the
twin reaches are otherwise equal (line code x tip-saved, 489 towns), and the people reroll of a tip-saved town at the line equals the
line's own (15,800 office seeds, 1,200 title-role seeds). Not a defect of the print door: it comes with 127's stored titles (U3).
FOR THE OWNER: a release rolled back to a tree without the title door changes the campaign agency of every saved dean, bishop and
peat-reeve and prints two words for her; the release note must say so, or the roll-back target must carry the title door.

**N2. A TOWN SAVED AT AN EARLIER 127 TIP (her form stored IN `role`: 61c58ed56, and every tip from U3 to 127-32) MISFIRES AT THIS TIP.**
No load-time migration maps a stored 127 form in `role` back to the line's word. Opened at the tip (my 61c58ed56 births; 1,722 people
per C+V hold a form in `role`): **F1 RETURNS** (`generators/regenerationPreservation.js :: chooseSlot`): the edited office woman
misses the office's slot on 7,700 of 7,700 rerolls and the town holds TWO holders on 811 (tip-born: 13); the edited dean/bishop
duplicates her house's face on 702 of 1,200 (tip-born 11), 36 towns worse. **The rare deal** (`rareSecrets.js`) deals another secret
in 20 of 378 towns (V dp-village-127: 2 of 100 seeds). **Printed** (R5, 80 such towns rendered at the tip): **the seat phrase doubles
on 38 of the 40 office-woman towns**, "Eadgyth Klein, the priestess and Elder Priestess" (152 page lines, 38 governance surfaces; the
other two seats stand empty and print the keeper's "Acting Elder Priestess …, the priestess"): `domain/people/cardPowers.js ::
cardHatsOf` decides "the same office" by the last word of the house's face ("priest") against the stored role's ("priestess"), so a
stored form fails it. Sex faults 0 (she prints her stored forms, never the man's). SCOPE: no 127 commit is an ancestor of the line or
of production master db832c892, and neither holds 127's tables (`git grep`): such records exist only where a lane tip ran. A load
migration (`role` := `titleWordKey(role)` for 127's forms) would close it; whether any such save exists outside a session I cannot
see (no request to anything hosted).

**N3. THE ENVOY ROAD WRITES HER PRINTED FORM INTO THE STORED NPC LEDGER: 127-35 (3) BROKEN ON ONE ROAD.**
`worldPulse/envoyCasting.js :: rosterIdentity` prints through the door (the line: `npc.role || npc.title`); the pulse dispatches an
envoy by `envoyCandidate` and graduates `candidate.identity` (`envoyDiplomacy.js:466`, from `applyWorldPulse.js:632`), so the ledger's
`identityFacets.role` STORES the printed form. Executed on 975 towns (`tools/ledger5.jsx`): the envoy drawn prints a word other than
her stored role in 122; the stored ledger role differs from the line's in **122 of 122** (96 office women "Elder Priestess", 22 priest
women "the priestess", 3 women bishops "the chief priestess", 1 man bishop "the chief priest"; V dp-village-127: line "Elder Priest",
tip "Elder Priestess"); the circulation road (`npcCirculation.js:672`) stores the base word (0 differ). So one office is stored two
ways by road, and the projection (`npcLedgerProjection.js :: projectRecord`, H5) and the herald (`heraldWanderers.js :: rowOf`,
"former <role>", H4) print whichever word the road stored. No rule reads the ledger's role (names only): no rule misfires. But 127-35
(3) "the door is never called where a string is written into the record" is broken here, and TIP-127's "(7) ... the herald's
wanderers and a ledger person ... each prints the LINE's word" is false as written for the envoy road.

**N4. THE PLAYERS' PAGE PRINTS TWO WORDS FOR ONE LINKED WOMAN ON ONE CARD.** `components/new/tabs/RelationshipsTab.jsx` (the
inter-settlement rows): with the partner's town not in the viewer's saved towns (every players' page), the partner prints her stored
word, while the stored contact sentence on the same card (composed through the door by `neighbourBackLink.js ::
buildInterSettlementNPCs` / `SettlementDetail.jsx`, and STORED in the link row: a door call whose output is written into the record,
printed only) prints her form: rendered on 144 of 144 linked pairs, e.g. V dp-village-126 "Eadgyth Klein(Elder Priestess)↔Matrona
Kamytzes(Elder Priest)" above "… with Matrona Kamytzes (Elder Priestess) in Athenadion." The builder named the first half (NAMED (a));
not the two words on one card. The owner's page (saved towns in the store) prints her form in both (0 wrong).

**N5. TWO READERS OF THE STORED TITLE OUTSIDE THE DOOR PRINT A DM'S TYPED TITLE, OR THE MAN'S WORD, FOR HER (plants).**
(a) `domain/traditions/traditionDescription.js :: presiderOf` reads `card.title` (127 at the merge, fa9b574c5; tested by
traditionPresiderTitle127): plant P5, a woman bishop whose title is typed as the dean's form, prints "Its keeping falls to the great
temple; Yax Koh, the senior priestess, presides." where the line printed "…; Yax Koh, the bishop, presides." (C dp-city-10, 2
sentences). The template's slot is `{title}`, so this is the DM's word printed as typed, not rewritten; but it fills a slot the line
filled with the face, which is what a 127 face's `role` holds (127-35 (1)). 127-36's test covers the door only. (b) The honorific
(`cardDoor.js :: cardHonorificOf` by `honorificSexOf`, the stored title's sex): any title that is not one of 127's women's forms prints
the MAN's honorific for her: P1 "Mother Superior", P4 emptied, P6a "The Senior Priestess", P6b "the senior  priestess", P7 "die
Oberpriesterin": "Connection: Senior Priest Lakin Tzuc" (3 surfaces each) where the line printed "Dean"; P5 "Chief Priest" where the
line printed "Bishop". (b) is NAMED by the builder (TIP-127: "A DM-edited woman dean prints 'Senior Priest'"); counted here.

[MORE FINDINGS PENDING: the gates, the builds, the mutants]

## (1) THE RULES READ WHAT THEY READ AT THE LINE (CONFIRMED)
- **Stored role leaves, my own diff** (`roleleaves5.mjs`: every key ending "role", a card by id, a tie by from>to#n): C+V (162,775
  leaves a side): 0 values differ; 596 one-side leaves, ALL in 39 of the 45 towns 127-11 re-dealt (298 ties); every person's own
  `role` equal by id in all 45. The soak 1,000: 0 values; 770 one-side leaves in 48 of its 56 re-dealt towns. H 528: 0. **Tip
  against forms-off: 0 of 162,775** (and 0 on the soak and H). (61c58ed56 against the tip: 5,471 leaves in 1,105 towns, her forms
  in `role`, 1,722 people: the old design.)
- **F1 seed for seed against the LINE** (`reroll5.jsx`, my seeds r5-edit-0..99, each tree its own births and code): women 144 x 100
  = 14,400 rerolls, men 125 x 100 = 12,500 (C/V/soak/H 77 + 81, H2 67 + 44): her landing, id, stored role, the office's holders, her
  house's cards and the whole rerolled record (127's words masked) IDENTICAL to the line on every seed (0 of 26,900); two holders
  23 (women) and 13 (men) at the line and at the tip on the same seeds: the line's own. (The tip's claim "8 of 7,700 / 8 of 8,100"
  is a different seed set; mine is the line's own count on mine.)
- **The title-role reroll** (`titleroll6.jsx`, the fourth seat's 60 towns x 20 of my seeds): duplicates 11 of 1,200 at the line and
  11 at the tip, town for town, 0 worse; masked record identical outside V dp-town-132 (one of the 45).
- **F2, the wound that must heal** (`hand5.jsx`): every holder (77 women, 81 men) linked, killed as a pillar, filled through the
  prompt: HEALS 77 of 77 and 81 of 81 at the line AND at the tip; the kill stamp the line's bytes ("Lost key staff member: Eadgyth
  Klein (Elder Priest)"); `pending.outgoingRole` "Elder Priest". Hand-over: site 1 (`transferRulingPower`, both directions), site 2
  (the pulse's successor), site 3 (the prompt to a man and to a woman) and a chain: 158 of 158 equal to the line, masked.
- **The twin through every consumer I could reach** (`twin5.jsx`, 36 arms, each output hashed with 127's words masked on both sides;
  489 towns): tip x tip against line x line: 0 differ outside the re-dealt towns on the people reroll, the history regeneration (the
  product's only two section regenerations), the rare deal (100 seeds), crisis casting and its hooks under each of 15 types, hooks /
  structured / clocks / origins, export -> import -> re-export, per person (archetype, role class, office test, `cardOfficeOf`, seat
  rank, stand-in, envoy identity, role facet), the envoy draw, the AI grounding, system and causal state, sovereign, the ruling chain,
  the name searches, the PDF model, Foundry, the World Book, Tonight. Differ by design: the word searches (forms indexed); the
  fingerprint 71 towns (`npc.fallback_title_count` only: FINAL 4's F5). **The advance** (`pulse5.jsx`: 18 campaigns of 8 towns, 50
  weekly ticks, every seat's holder ousted at tick 20, a succession forced): 900 ticks, 6,850 town updates, 0 roles written by the
  pulse; 850 ticks equal to the line; 50 differ, all in the campaign holding V dp-town-132 (one of the 45), from tick 0.
- Reached: all of the above. NOT reached: a real browser; Foundry inside Foundry; the react-pdf binary file and the World Book's
  PDF painter (their models and text were read); the edge functions running (no Deno); a model's narration.

## (2) THE PRINT DOOR EVERYWHERE IT MUST BE, NOWHERE IT MUST NOT (CONFIRMED by render; my own table from OWNER-VETO-127.md)
- **R1, the office, EVERY woman holder of my corpora (144**: C/V 8, soak 6, H 63, H2 67; all 11 cultures, thorp to village, 16 crisis
  settings): owner's page, players' share, DM's share (every tab walked), PDF model, PDF as rendered, Foundry draft and full, World
  Book DM and players, Tonight owner and players, the grounding, voices, search, the session: **10,486 surfaces, 1,726,003 lines,
  34,447 windows naming her: the man's word, the line's word or her form for a man 0; doubled 0**; her tie rows 445 of 445 as my
  table prints them (12 in the keeper's form "Acting Elder Priestess"). R1's extra surfaces (`surfaces5.jsx`): the jsPDF CAMPAIGN
  BOOK painted to a file and read back, the owner's Relationships tab, the quick guide, the template narrator, the persona slice, the
  event log ("Npc parish church took up Elder Priestess."; "Popular new Elder Priestess Eadgyth Klein is widely accepted."), the
  successor prompt ("Eadgyth Klein - Elder Priestess is gone."; its payload `outgoingRole` "Elder Priest"), the gallery, the names
  editor, the chronicle: 0 wrong; the players' Relationships tab: N4.
- **R2, the seat empty** (54 towns): "Acting Elder Priestess" in all 54 (680 lines), 0 wrong, 0 doubled.
- **R3, the title-roles** (368 C+V towns; 408 women and 78 men of the dean/bishop/priest, 101 holders of the sexless faces, 8 office
  women; pages every tab): 21,924 surfaces, 1,856,985 lines: wrong 0, doubled 0; tie rows 1,269 of 1,269. **R3all**, every C+V town
  holding a woman of the dean, bishop or priest (714 towns: 813 women, 146 men, 205 sexless-face holders; every surface): 8,568
  surfaces, 26,444,876 lines: wrong 0, doubled 0.
- **The seven hard cases:** H1 the players' partner prints the stored word (and N4); H2 `NeighbourLinkCard` (planted: no writer in
  src): the page's own woman her form, a neighbour's the stored "Elder Priest"; H3 the campaign PDF prints both forms (0 wrong); H4
  the herald and H5 the ledger person print what the road stored (N3: the envoy's form, the circulation's base); H6 the pulse's actor
  an archetype noun (`NPC_ROLE_NOUN`), never an office word; H7 the persona: the entity's form, the `npcState` fallback the base.
- **Nowhere it must not, by the syntax tree** (`doorcensus5.mjs`, the tip): 52 `officeAsHeld` + 9 `copiedRoleAsHeld` + 1
  `roleSearchWordsOf` calls and the table lookups. Output WRITTEN into the record at: the display-name qualifier
  (`npcDisplayNames.js`, the name), goal sentences (`goals.js`), second mentions (`personMention.js`), `narrativeGenerator.js`'s
  pressure sentence, `crossSettlementConflicts.js`, the contact sentence (`neighbourBackLink.js`, `SettlementDetail.jsx`), the
  event log's narration (`events/registry.js`), the "Popular new" legitimacy line (`entities/npcs.js:340`), the envoy identity (N3).
  Read by a rule: `relationshipArchetypes.tieKeyName` (maps back; births equal), the display-name grouping, the envoy regex (agrees;
  twin 0), the roster search. **By a plant:** the kill stamp and `pending.outgoingRole` keep the line's bytes (158 of 158); every
  rule arm of the twin equal. So: no rule misfires; 127-35 (3)'s letter ("never called where a string is written into the record")
  does not hold at those sites (N3 and the stored sentences), its purpose (no rule reads a printed word) does.

## (3) THE STORED-RECORD CLASS (CONFIRMED)
- **Saved at the LINE, opened at the tip** (R4, 80 towns, 917 named page-surfaces, 107 people): faults 0; she prints the line's pair
  (office: "Elder Priest" / "Priest" / "the priest"; the dean "the dean" / "Dean"; the bishop "the bishop" / "Bishop"): the builder's
  named limit ("8 women … print the man's word") is true; on my corpora 40 of 40 office women (V 8, soak 6, H 26). Rules: the twin
  (tip x line-saved, 489 towns) 0 on every arm; the reroll 15,800 office seeds and 1,200 title-role seeds identical to the line's own;
  the reeve/overseer searches 4 towns (U5's house label).
- **Saved at 61c58ed56, opened at the tip:** N2.
- **Saved at production master, opened at the tip** (R7, 40 towns, master's own people model with no 127 faces; and the twin, 120
  towns): 448 lines differ in 40 of 40 towns, ALL rows of the veto list (§3 Faith prose, §4 house labels by catalogue key, §5 the
  income rows); with those rows masked 0 lines in 0 towns; every rule arm 0 (the reeve/overseer searches 5).
- **Saved at the tip, opened at the line:** N1.
- **A card whose stored title and role disagree** (R5; plants P3, P11, P12, P13): she prints both as stored (P11: "the priestess and
  Elder Priestess" at the tip, "the priest and Elder Priestess" at the line: `cardHatsOf` the same at both); no rule misfires on a
  DM's title (twin of the plants not run: printed only).

## (4) THE DM'S OWN WORDS (CONFIRMED by 17 plants on each tree's own birth, every page and surface; NOTES-5 has each)
127-36's three (P1/P2 a free title for a woman and a man, P3 one of 127's forms on another face's card, P4 a title emptied) and mine
(P5 a form of ANOTHER face, P6a case, P6b spacing, P7 another language's form, P8 a man given her form, P9 a woman given the man's,
P10 gender changed after birth, P11 her printed office typed into her role, P12 the office woman with a free title, P13 the base office
typed into a woman dean's role) and three controls. In a role's place the door printed ONLY a pair 127 mints or the stored role: never
a free, re-cased, re-spaced, foreign or emptied title; it wrote nothing to the record. A typed title equal to 127's pair ON ITS OWN
FACE prints as a born holder's, whatever the sex (P8 "Klaus Ritter - the senior priestess"; P9 "the senior priest" for a woman; P10
her form for a card made male): the door reads the title, never `gender`, as 127-33 rules. The office prints her form for ANY of 127's
four women's titles (P3, P13: face-free by design and test), the base for a free title (P12). Outside the door: N5.

## (5) THE SEARCHES AND `titleWordKey` (CONFIRMED)
- Both searches, 975 towns (`search5.jsx`): every person whose printed role differs from her stored word, 1,303 people in 857 towns
  (Elder Priestess 144; the senior priestess 478; the senior priest 77; the chief priestess 177; the chief priest 68; the priestess
  132; the granary keeper 178; the peat-master 31; the keeper of the sick 18): the dossier search and the people list's box each find
  her by the printed form AND the stored word: misses 0 of 5,212; the control word 0. Where the base word is a prefix of the form
  ("Elder Priest", "priest") the stored-word search is met by the form's own letters; the dean, bishop and reeve rows discriminate.
- `titleWordKey` maps every printable form back: 38 of 38 of my table (forms, in sentences, possessives, capitalised, upper case,
  "Acting Elder Priestess" -> "Acting Elder Priest"; the bare "senior priestess" without its article as it stands, as at 61c58ed56).
- Mutants: see (7).

## (6) THE NARRATOR AND THE AI GROUNDING (CONFIRMED; no model called)
- The edge narrator's prompt source (`supabase/functions/generate-narrative/prompts.ts`, bundled; 20 tip-born towns): handed the
  STORED word for her in every pass (summary, npcs, frictionPoints, connectionsMap, dmCompass, tabNotes): 20 of the 25 people whose
  page prints a 127 form (5 are in no payload), in 19 of 20 towns; her form 0. So a narrated page would show the base word in the
  AI's sentences beside her form in the roster: 19 of 20 towns. The named limit is true as written.
- The edge's prebuilt grounding bundle (`_shared/aiGroundingBundle.js`, its meta 2026-11-19, 189 inputs) prints the base word for 20
  of 20; the client's `aiGrounding.js` door hands her form. The owner's rebuild gains `src/data/officeHolderForms.js` (and U6b's
  `governmentNameAliases.js`): the line's own closure is already 225 inputs (36 past the meta), the tip's 227.

## (7) THE TESTS AND THE GUARDS
[PENDING the mutant run]

## (8) NOTHING ELSE MOVED
- **Births C and V against the line, my own diff** (`bdiff5.mjs`): 1,115 differ = 45 re-dealt (2 by the name and 127's phrases only:
  V dp-town-134, -59; 43 beyond) + 1,070 by 19 word pairs only, every one on the veto list (dean => senior priestess 476 towns, dean
  => senior priest 379, reeve => keeper 263, bishop => chief priestess 176, priest => priestess 140, great cathedral => grand temple
  134, bishop => chief priest 129, peat-reeve => peat-master 54, …, monastery or friary => monastic house 27, hospitaller => keeper
  of the sick 22); 0 non-string leaves outside the 45; 685 equal. With the public-prose stamp: 1,138 (23 by the stamp alone); the
  stamp differs in 399 towns by 22 pairs (the 19, parish church(es) => house(s) of worship, the seven boat-master seat phrases).
  Tip against forms-off: 1,115 by 16 title-form pairs only. The builder's "1,115 move" is confirmed.
- [PENDING: safetyReaderBytes, the slice at tip and base, tests/lint whole, the typechecks]

## (9) THE COST
[PENDING the builds]

## (10) THE WORDS AND THE LIMITS
- Printed words, line against tip, 93 non-re-dealt towns (PDF model, Foundry, World Book, Tonight, grounding, voices; `printwords5`
  + `pwcmp5`): every changed word is on OWNER-VETO-127.md (forms, honorifics, "Priest => Priestess" inside the office, house labels,
  Faith words, Temple Tithes); none unlisted. Master-saved pages (R7): the same rows only.
- Named limits checked: the edge narrator's word (true, 19 of 20 towns); the stale edge bundle (true, 20 of 20); "8 women saved as
  Elder Priest … print the man's word" (true; 40 of 40 on my corpora); "a DM-edited woman dean prints Senior Priest" (true; 5 plants,
  and "Chief Priest" for a bishop); the players' partner (true, and N4); the hard cases H4/H5 "print the LINE's word" (FALSE for the
  envoy road: N3); 127-20's edge (true: P12). [PENDING: safetyReaderBytes, first paint, the title-door guard]

## (11) THE WHOLE WORD, AND THE CHAIR'S RULINGS 127-33 TO 127-38
**The print-time design holds where the mint did not.** The mint failed because the rules that read `role` are an open class and
a missed rule changes the TOWN (F1, F2). Measured here, every rule reads at the tip what it read at the line for every record born
or saved at the line, at master or at this tip: 0 stored role leaves outside the 45; 0 of 26,900 rerolls differ seed for seed; the
title-roles 11 = 11; the wound heals 158 of 158; the twin 0 on every rule arm; the pulse writes 0 roles in 900 ticks. And the print
side is enumerable and checkable: over every woman holder of my corpora and every surface I could render (about 30 million lines),
her form 0 wrong, 0 doubled. What the door's design does NOT reach: records that cross trees (N1 the roll-back, N2 the earlier tips),
a door output that a writer stores (N3 the ledger; the stored sentences), and readers of the TITLE outside the door (N5).
**What measurement would show it does not hold:** (a) any rule, now or later, that reads a string the door wrote into the record
(the ledger's `identityFacets.role`, a contact sentence, a qualified name): today none does (names only), so a guard that no rule
reads those leaves by their words would keep it so; (b) a release opened by a tree without the door (N1) or a record from a tree
that minted into `role` (N2): measured here, both misfire; (c) a narrated page: the AI is handed the base word (19 of 20 towns would
show both words) until the edge reads the door.

- **127-33 RIGHT, confirmed by measurement; BLIND to the stored title crossing trees** (N1: her form still sits in `title`, which
  the line's rules read by its words) and to records of the earlier 127 tips (N2: no migration).
- **127-34 RIGHT in kind; the builder's arm TOO NARROW for its own words** ("every woman holder"): 74 towns, 14 office holders and
  101 title-role women, its oracle in a tool (`tools/twin127/cmp35.mjs`, independent of `src`: no import) that counts a line holding
  both words as right. My arm over every woman holder (144 office, 813 title-role, 714 towns) finds 0 wrong and 0 doubled, so the gap
  is coverage, not outcome. "Guards made moot removed with their reason": right for every record this tip writes; the removed
  "127-27 (1) the office minted in her form misses no rule" block guarded exactly N2's class (lane-only). The fingerprint stated.
- **127-35** (1), (2), (4), (5), (6), (8) RIGHT and met. **(3) TOO WIDE as worded** ("the door is never called where a string is
  written into the record"): the tip calls it in nine writers (the stored contact sentence, goal sentences, second mentions, the
  pressure sentence, cross-town conflicts, the event narration, the legitimacy line, the qualified name, the envoy identity); its
  purpose (no rule reads a printed word) holds on measurement everywhere but the envoy road, where no rule reads it either (N3).
  **(7)**: the hard cases' "each prints the LINE's word" is false for the envoy road (N3).
- **127-36** (1) met by my own two measurements (0 and 0). (2) met for the door (P1-P13); **blind** to readers of the title outside
  the door (N5 (a) the tradition presider prints a DM's title where the line printed the face; (b) the honorific, named).
- **127-37 / 127-38:** [PENDING my builds]

## WHAT I DID NOT CHECK
A real browser (jsdom only); Foundry inside Foundry; the react-pdf binary and the World Book's PDF painter (models and text read; the
jsPDF campaign book painted and read back); a model's narration (payloads only); the edge functions running (no Deno); the hosted
gallery and any hosted record (no request); the card editor driven through its UI (its pool and fields read; the edits planted);
realm and world pages beyond the herald rows.
