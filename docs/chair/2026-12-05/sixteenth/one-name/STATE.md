# ONE-NAME-LIVE — state (a builder of the sixteenth chair; branch `lane/one-name-2026-12-06`)

Cut from the fourth join `lane/fourth-join-2026-12-06` at **4fcae2b914**. The cure: **ec172efbe3** (pushed 09:05Z); its seed-loop fix
**f8c01cac7d** (pushed); this file after. The lane hook green at each push (type ratchet, strict domain, lint). CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`.

THE ORDER (the owner, of a person's card): "Take celer for example you have his quote and his name twice on his card, remove
that redundancy". THE RULE (the chair): on a person's OWN card the byline under the quote does not print; anyone else's quote
keeps it.

## UNIT 1 — MEASURED (CONFIRMED, 08:53Z; 120 births of this seat's seeds `one-name-<size>-<1..20>`, six sizes, 20 each)
| surface | person-card quotes | spoken by the card's own person | by someone else |
|---|---|---|---|
| People tab (owner) | 160 | 160 | 0 |
| Session view | 97 | 97 | 0 |
| PDF, Notable NPCs full cards | 113 | 113 | 0 |
| PDF, Notable NPCs compact grid | 14 | 14 | 0 |
| the plan itself | 160 | 160 | 0 |
By size (person quotes): thorp 2, hamlet 4, village 22, town 42, city 42, metropolis 48; 43 births quote no person.
WHY 0 OTHER: the plan seats only the card's own person on a person card (`cardsOf.js`, the people block: `tiers: [[npc]]`), so
"its own people first, then anyone" has no "anyone" tier there. Other kinds' quotes (institution 132, power 146, tradition 97,
tension 42, crisis 23) are spoken by whoever; they are not person cards.
THE IDENTITY: the plan carries the speaker's id (`voicePlan.js :: speakerOf` → `speaker.id`, never empty on the 120), and a person
card's id is the person's id (`cardIds.js :: personCardId`). "Own" is `speaker.id === card id` on a person card
(`voicePlan.js :: spokenByOwnPerson`); no name is compared. The PDF's map did not carry the id, so `printedQuotesOf` now
stamps `own: true` on those entries (computed by the same predicate on the caller's thread).

## UNIT 2 — BUILT (ec172efbe3)
`voicePlan.js :: spokenByOwnPerson` (appended at the end: no cited line moves); `components/primitives/CardVoice.jsx` prints no
`card-voice-by` where it holds (People's two slots and the session's slot all go through it); `printedQuotesOf` stamps `own`;
`pdf/primitives/CardVoice.jsx` prints no caption where `own`. No other mark, word or spacing changes. Players' page: untouched
(it prints no quote).

### THE BYLINE CARRIED THE ONLY PRINTING OF A ROLE — FOR THE CHAIR'S RULING (CONFIRMED; nothing moved elsewhere)
The byline's role is `npc.title || officeAsHeld(npc)`. Where the People card has a house door, its head prints the house, the
power line and the house's honorific ("Guildmaster", "Captain", "Mine-Master"), not the title. Of the 160 own bylines on People:
the role is printed elsewhere on the card face 53 times (in another case or without its article, e.g. "Head shepherd"), and
NOT on the face 107 times; of those 107, 92 are nowhere on the card even with its fold opened, 15 are in the opened fold.
Session: 1 of 97 (hamlet-4, Snežana Bogdanov, "the mine captain"; that card prints "Elder"). PDF: 0 of 127 (the card prints
the title). The owner's own example is among them: "the senior craft-guild master" (26 cards) is printed by the byline alone.

| role the byline carried (People tab; not on the card face) | cards | of them, not even in the opened fold | the cards (seed: person, what the head printed instead) |
|---|---|---|---|
| the senior craft-guild master | 26 | 26 | town-1: Philipp Fischer; town-2: Chac Batab; town-3: Ananya Chatterjee; town-5: Mazin ibn Sina; town-7: Rakesh Goswami; town-10: Valerianus Tacitus; town-11: Uranchimeg Geniges; town-12: Sona Ghosh; town-16: Ermintrude Fischer; town-18: Yoshiko Liu; town-19: Yngvi Asgautsson; city-2: Olaf Gunnarsson; city-7: Eirenika Drimys; city-9: Anastasia Mosele; city-10: Pompeia Hostus; city-16: Bojana Nikolić; city-17: Walpurga Celer; city-18: Enkhbold Borjigin; city-20: Böðvildr Nidudsson; metropolis-2: Veronika Adler; metropolis-5: Ehecatl Paxbolon; metropolis-12: Anastasia Exazenos; metropolis-13: Sigmund Helgason; metropolis-14: Walpurga Volso; metropolis-16: Osterhild Dietrich; metropolis-20: Liesel Schulz |
| the senior guild master | 15 | 8 | town-4: Cordus Lepidus; town-11: Ughul Yorqin; town-17: Anuradha Patil; city-2: Eivor Bjarnarson; city-3: Plotina Paullus; city-6: Vidha al-Zahir; city-12: Lena Schubert; city-13: Enkhbold Yorqin; city-20: Amleth Ingvarsson; metropolis-2: Conrad Jung; metropolis-6: Nikomedissa Angelos; metropolis-11: Álfdís Bodvarsson; metropolis-17: Michail Limniotes; metropolis-18: Sawsan al-Halabi; metropolis-20: Ermintrude Waldmann |
| the company captain | 13 | 13 | city-1: Ilse Moser; city-2: Kari Bodvarsson; city-4: Maha al-Malik; city-12: Pilgrim Fischer; city-14: Vidha ibn Tufayl; city-20: Jormundr Nidudsson; metropolis-2: Peter Schäfer; metropolis-9: Scáthach O'Halloran; metropolis-12: Poulcheria Nestongos; metropolis-15: Burkhard Huber; metropolis-17: Sophia Nikerites; metropolis-19: Sumitra Rajan; metropolis-20: Franziska Weber |
| the garrison commander | 11 | 11 | town-14: Laevinus Severus; town-19: Jarl Svensson; city-1: Klaus Goldstein; city-11: Yellow Corn Chel; city-12: Waltraud Steiner; city-14: Alaa ibn Rashid; city-16: Dmytro Nikolić; metropolis-4: Egil Bjornsson; metropolis-13: Yngvi Froðason; metropolis-16: Xantippa Brauer; metropolis-19: Veerendra Sahni |
| the watch captain | 8 | 8 | town-2: Chimalli Kin; town-4: Drusilla Aquila; town-5: Zahra al-Rahman; town-8: Hemant Naidu; town-9: Sunita Choudhry; town-14: Valeria Piso; town-17: Hema Parekh; town-20: Keir Larkin |
| the mine captain | 7 | 5 | village-1: Zayn al-Mawsili; village-14: Eoghan Ward; town-7: Tara Reddy; city-4: Rashida ibn Ahmed; city-14: Maalik al-Masri; metropolis-5: Xib Ramillete; metropolis-18: Imad al-Jabbar |
| the guild archmage | 4 | 4 | city-3: Kaninia Metellus; metropolis-6: Irini Phakrases; metropolis-11: Hrafn Thorsson; metropolis-15: Conrad Schneider |
| the head shepherd | 3 | 1 | hamlet-16: Seianus Maximus; hamlet-18: Arslankhan Kiyad; village-16: Tserenpuntsag Merkit |
| the blade captain | 3 | 3 | city-1: Peppo Schäfer; city-3: Manlia Serranus; metropolis-16: Petra Pfeiffer |
| the master of the hunt | 2 | 1 | hamlet-5: Zhen Zhao; village-9: Inga Bjarnarson |
| the warehouse factor | 2 | 1 | town-6: Dietwald Vogel; city-9: Hypatia Dalassenos |
| the innkeeper | 2 | 2 | town-20: Moira Farrell; city-15: Tserenpuntsag Besud |
| the senior abbot | 2 | 2 | metropolis-7: Kieran Nolan; metropolis-18: Jabir al-Andalusi |
| the post's master | 1 | 1 | town-9: Vivek Bhatt |
| the master carpenter | 1 | 1 | city-9: Nikon Chrysoberges |
| the monarch | 1 | 1 | city-10: Kaninia Nasica |
| the smelt master | 1 | 0 | city-17: Zona Volso |
| the senior charter master | 1 | 1 | metropolis-1: Cornelia Caesar |
| the arena master | 1 | 1 | metropolis-4: Ragnar Magnusson |
| the house boss | 1 | 1 | metropolis-5: Chimalxochitl Moo |
| the college master | 1 | 1 | metropolis-17: Dionysios Attaleiates |
| the exchange master | 1 | 0 | metropolis-19: Subramanya Thakur |

SESSION: one-name-hamlet-4: Snežana Bogdanov, "the mine captain" (the card prints: Snežana BogdanovPWR 9ElderWants Collect what is owed to the ...)

## PROOFS (CONFIRMED unless marked)
| proof | result |
|---|---|
| red on the parent 4fcae2b914 | `tests/components/cardVoiceOwnName.test.jsx`: 5 of 5 red (People and session: "a person's own quote prints no byline", a byline found; PDF: the line and its byline printed; plan and identity arms: the predicate absent) |
| green after (ec172efbe3) | 5 of 5 |
| the sweep's plant #149 (manifest `meta:one-name-own-card-byline`) | the predicate off: 4 red, 1 passed, the expected title once; restored sha256-identical; clean 5 passed. Run by its own perl line with a copy-restore (the sweep's `git checkout` would have discarded uncommitted work) |
| plants by hand, each restored sha256-identical | screen guard dropped: People + session red (2); print guard dropped: PDF arm red (1); predicate name-blind: the identity arm red (1) |
| births whose person cards quote no one (43 of 120) | all twelve surfaces byte-identical before and after (People, session, the five other tabs; the five PDF chapters' executed trees) |
| what moves on the others, counted (77 births) | bylines GONE: People 160, session 97, PDF Notable NPCs 127 (= unit 1: 160, 97, 113 + 14). Every moved surface equals the parent's with exactly its own bylines removed (0 violations). Bylines KEPT, byte-identical: screen Institutions 132, Power 146, Traditions 97, History 42, Crisis 23 (440); PDF Institutions 93, Power 146, History 42, Traditions 0 (281) |
| the PDF's pages, three towns (whole document by `renderToBuffer`, the owner's print record and the caller's map) | town-1: 29 → 28 pages; words gone: its two own bylines ("Philipp Fischer, the senior craft-guild master", "Rainer Becker, the gaoler") and one page's running head; nothing new. city-1: 49 → 49; words gone: its three own bylines (Peppo Schäfer, Klaus Goldstein, Ilse Moser); nothing new. metropolis-1: 57 → 57, word for word identical (no own quote in its Notable NPCs) |
| pins the shift moves, re-pointed in the same commit (rule 40 (b)), red on the parent as re-pointed, green after | CardVoice.test.jsx "R3-8 …"; cardVoicePdf.test.jsx "prints on every card …", "PARITY …", "the map handed to the worker … custom traditions …"; cardVoicePdfSample.test.jsx "the sixty towns …", "C dp-city-4 with one custom rite …"; voicesOnlyInTheSlot.test.jsx "on every tab of the two towns" (signed by its byline or, on a person's own card, by the head printing the name; green on both sides, as it must be) |

## THE WHOLE DIRECTORIES AT f8c01cac7d's code (ec172efbe3 + the seed-loop fix), against the join's lists (CONFIRMED)
| directory | at the tip | laid |
|---|---|---|
| tests/pdf (09:10:59Z to 09:14:31Z) | 0 red: 97 files, 710 of 710 | = the join |
| tests/components (09:14:31Z to 09:29:47Z) | 4 red in 2 files of 3,633 | ALL the join's, by name: dossierPhoneFloorAllViews MOBILE_BASELINE and DESKTOP_BASELINE (the same rows: Systems/Power prose 32 -> 33, measured 33 -> 34; no People row moved) and pdfCureIncomeMixServed's two (figures'). None mine |
| tests/lint (09:29:47Z to 09:45:05Z) | at ec172efbe3: 23 red in 12 files of 3,473 | 22 = the join's 22 BY NAME with the join's figures (proseComposed A0b 1, proseCorpusBytes 2, siteCoherence C1 1, sovereigntyLighting 1, proseWiringCensus 9; tuningRegister 2, writerReach 1, TOTALITY 1 naming figures' two files alone; ruinFilterRoster 120 vs 119; observedShapeReaders 3, reads 2197 -> 2193, identities 1552 -> 1551). ONE WAS MINE: seedLoopTotality "no NEW bare seed loop" (my new file, 2 loops) — CURED in f8c01cac7d, the walker green after. `ledgerCitationIntegrity` errored as a file: the local ref `review-fixes-2026-07-08` was absent in this container (a setup fetch I had skipped); fetched, the file green (not code) |
| tests/domain (09:45:05Z to 10:25:37Z) | 8 red in 5 files of 21,182 | ALL the join's 8 by name (editWorldFactResources 2, mergeLadderHeldKeys 3, townCartographyCalibration 1, worldFactRederive 1, governmentNameClassifiers127 F3 with its one offender `institutionDescShown.js: 1 (listed 0)`). None mine |
I made no red that stands.

## STORED FIGURES THAT MOVE
NONE. No golden, size, byte count or pinned hash moved: the four directories' stored-figure reds are the join's own rows with the join's own figures. The PDF's page count is not a stored figure (town-1 29 -> 28 is recorded above). The pins this shift moved are behavioural (computed from the plan) and were re-pointed in the same commit, named above; none is a stored figure.

## UNIT 3 — MEASURED, NOT BUILT (CONFIRMED, 08:54Z; the same 120 births; People cards opened, Economics as the owner sees it)
| repeat | count | one real example | where it is printed |
|---|---|---|---|
| (a) standing in the head and again opening the Standing row | 424 Standing rows on 3,565 cards; all 424 repeat every "first of P" the head prints (0 partly, 0 not) | thorp-1, Gopal Bajaj: head "Shepherd collective · first of Household Council"; row "Standing first of Household Council, the only power here" | `npcComponents.jsx :: NPCInlineCard`: the head's `cardPowerTail` (`people/cardPowers.js :: cardPowerLine`); the row's `standingWord` (`display/cardStandingRead.js :: cardStandingLine`) |
| (b) "Temperament" and "Disposition" the same word | both on 2,122 cards: the same word on all 2,122, and the Disposition row is that word alone on all 2,122; they differ on 0; one without the other 0; neither 1,443 | thorp-1, Gopal Bajaj: chip "Temperament: tenacious"; row "Disposition tenacious" | the chip: `NPCInlineCard`'s `publicTraits` from `dossier/entityLinks.js :: normalizeNpcTraits` ('Temperament' ← `personality.dominant`); the row: `disposition` from `display/npcInteriorityRead.js` (`dedupe([personality.dominant ‖ temperament, loyalty, fear])`; the births carry no loyalty or fear there) |
| (c) a flow row's line names the row itself | 96 chain cards print "Contributes to"; 56 name the row itself (same words, any case), 1 one inside the other, 39 another share | town-2: "Iron & Metalwork" / "Contributes to Iron & Metalwork - 9% of income" (the sample's own: city-1 "Spellcasting Services" / "Contributes to Spellcasting Services - 4% of income") | `tabs/EconomicsTab.jsx :: EconomicFlowsSection`: the header's `shown.label` (`chainPrintName`); the line's `incomeDisplayName(incomeEntry)`, the share by `economicsCrisisMarks.js :: incomeShareOfChain` |

## HOW THINGS WERE READ
Read whole: CLAUDE.md, OPERATING_STANDARD.md, COMMON-FOURTEENTH.md, the join's STATE.md, and every source file changed
(`voicePlan.js`, both `CardVoice.jsx`). The look's c2a739296e read for the rule's shape; nothing changed there. NOT read whole
(said plainly): `scripts/mutation-coverage-manifest.json` (924 KB; its `_doc`, structure and neighbouring rows) and
`scripts/mutation-sweep.sh` (166 KB; its machinery, MUTATED_FILES and its last entries); `npcComponents.jsx`,
`SessionMode.jsx`, `NotableNPCs.jsx`, `cardsOf.js` read at the sites named (not changed). Measurement and capture scripts ran in
scratch worktrees outside the repository (lost with the container): the counts above are their outputs.

## NEXT
Nothing built remains. FOR THE CHAIR: (1) rule on the role-only cards above (107 People, 1 session, 0 PDF): the byline was their
one printing of the person's title; nothing was moved elsewhere. (2) Unit 3's three repeats, measured only, for the owner's
old-beside-new. Not mine and untouched: the look's sample pages, the players' page, any wording.
