# READER 127 FINAL 5: [VERDICT PENDING] on c89b504dc

**Seat:** READER 127, fifth seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus at max.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly c89b504dc807e1eced8c7e6cf50a1eca0ea8b4e1 (fetched from origin 04:35 UTC
2026-12-02), the NEW design (127-33 to 127-38), against the line `lane/join-2026-11-14` at 08bbea4e7. Nothing from 61c58ed56 carried
over: every figure below was re-run on my own births (C 900 + V 900, the soak 1,000, the fourth seat's harvest H 528 and a second
harvest H2 528 of my own seeds; on the line, the tip, the tip with 127's forms switched off, 61c58ed56 and production's master) by my
own tools (`tools/`), results in `results/`, the run log `NOTES-5.md`. CONFIRMED = executed or rendered. Times from `date -u`.

**What decides it:** [PENDING]

## FINDINGS (most severe first; each CONFIRMED by execution or render unless marked)

**N1. THE ROLL-BACK: A TOWN SAVED AT THE TIP AND OPENED AT THE LINE IS MISREAD BY THE LINE'S OWN RULES. Named nowhere.**
127 stores its forms in `title` (U3, 127-15; untouched by 127-33). The line has no title door, so its rules read "the senior
priestess" / "the chief priestess" by their words. `domain/worldPulse/npcAgency.js :: inferRoleArchetype` at the line, on tip-born
records against the line's own births of the same seeds, card by card (all C 900 + V 900, 53,609 cards; `tools/rollback5.jsx`):
**1,199 cards in 900 towns change campaign archetype** (the dean civic -> religious 882; the bishop religious -> RULER 308 by
"chief"; the peat-reeve ruler -> civic 5; 4 others). Printed by the line on the same records (`cardPowers.js :: cardHatsOf`,
`seatKeeperDisplay.js :: connectionOf`): V dp-village-126 "the priestess and Elder Priest" (the seat phrase, 8 office women), and
"Connection: Elder Priest Eadgyth Klein, the priestess"; 10 qualified names "Alfhild Leidolfsson (the senior priestess)" beside "the
dean" (C dp-metropolis-101). The twin (line code x tip-saved record, 489 towns): every other rule arm equal; the people reroll of a
tip-saved town at the line equals the line's own (15,800 office seeds, 1,200 title-role seeds). Not a defect of the print door: any
release holding 127's titles has this roll-back hazard. FOR THE OWNER (a limit to name): a release rolled back to a tree without the
title door changes the campaign agency of every saved dean, bishop and peat-reeve and doubles the office woman's seat phrase.

**N2. A TOWN SAVED AT ANY EARLIER 127 TIP (her form stored IN `role`: 61c58ed56 and every tip from U3) MISFIRES AT THIS TIP.**
No load-time migration maps a stored 127 form in `role` back to the line's word. Opened at the tip (my 61c58ed56 births; 1,722 people
per C+V hold a form in `role`): **F1 RETURNS** (`regenerationPreservation.js :: chooseSlot`): the edited office woman misses the
office's slot on 7,700 of 7,700 rerolls and the town holds TWO holders on 811 (tip-born: 13); the edited dean/bishop duplicates her
house's face on 702 of 1,200 (tip-born 11), 36 towns worse (V dp-village-126: "npc_druid_circle" holds her, a fresh "Elder Priest"
holds the office). **The rare deal** (`rareSecrets.js`) deals another secret in 20 of 378 towns (V dp-village-127: 2 of 100 seeds).
**Printed:** the seat phrase doubles: "the priestess and Elder Priestess" (77 towns). Such records exist only where a lane tip was
run (no earlier 127 tip landed or deployed): the class is real only if any such save exists outside a reader's or builder's session.

**N3. THE ENVOY ROAD WRITES HER PRINTED FORM INTO THE STORED NPC LEDGER; ONE OFFICE IS STORED TWO WAYS BY ROAD.**
`worldPulse/envoyCasting.js :: rosterIdentity` now prints through the door (the line: `npc.role || npc.title`); the pulse dispatches
an envoy by `envoyCandidate` and graduates `candidate.identity` (`envoyDiplomacy.js:466`, from `applyWorldPulse.js:632`), so the
ledger's `identityFacets.role` STORES the printed form. Executed on 975 towns (`tools/ledger5.jsx`): the envoy draw picks a person
whose print differs from her stored role in 122; the stored ledger role differs from the line's in **122 of 122** (V dp-village-127:
line "Elder Priest", tip "Elder Priestess"); the circulation road (`npcCirculation.js:672`) stores the base word (0 differ). The
projection (`npcLedgerProjection.js :: projectRecord`, H5) and the herald (`heraldWanderers.js :: rowOf`, "former <role>", H4) print
whichever word the road stored: "Elder Priestess" for an envoy, "Elder Priest" for a circulated person. No rule reads the ledger's
role (names only): no rule misfires, but 127-35 (3)'s "the door is never called where a string is written into the record" is broken
on this road, and TIP-127's "(7) ... the herald's wanderers and a ledger person ... each prints the LINE's word" is false as written.

**N4. THE PLAYERS' PAGE PRINTS TWO WORDS FOR ONE LINKED WOMAN ON ONE CARD.** `components/new/tabs/RelationshipsTab.jsx` (the
inter-settlement rows): with the partner's town not in the viewer's saved towns (every players' page), the partner prints her stored
word, while the stored contact sentence on the same card (composed through the door by `neighbourBackLink.js ::
buildInterSettlementNPCs` / `SettlementDetail.jsx`) prints her form: rendered on 144 of 144 linked pairs, e.g. V dp-village-126
"Eadgyth Klein(Elder Priestess)↔Matrona Kamytzes(Elder Priest)" above "… with Matrona Kamytzes (Elder Priestess) in Athenadion."
The builder named the first half (NAMED (a)); not the two words on one card. The owner's page (saved towns in the store) prints her
form in both (0 wrong).

[MORE FINDINGS PENDING: R3 title-roles, the plants, the searches, the mutants, the gates]
