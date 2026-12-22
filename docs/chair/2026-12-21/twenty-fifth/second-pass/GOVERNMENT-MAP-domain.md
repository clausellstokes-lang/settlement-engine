# domain: every place that reads the governing row (filed by the chair, 2026-12-22, for the builders of the governments; read at cb1d721e76)

Letters: N wants the government's name, P the power, S the share, I its id or address, X must be rewritten, x small or Realm only. A row whose last column is empty is told by GOVERNMENT-PLAN.md.


## 0. The one decision everything hangs on


## 1. The heart: rulingPower*, seat, factions

| Place | What it does | Letter | What must change |
|---|---|---|---|
| rulingPower.js:64-110 | the shapes of a row and of powerStructure | N P | describe `government` and `governingName` as two things |
| rulingPower.js:158-172 | GOVERNMENT_DESCS, the form's own description, stamped on the council row's `desc` | N X | becomes the government's description; the merged row keeps the power's own `desc` |
| rulingPower.js:182 | governmentLabelFor, kind of power to the form's name | N | replaced by the grid (power times way) |
| rulingPower.js:202 | withoutGoverningVerdicts strips ruler, body, office, form from `kind` | N P | the four verdicts move with the government |
| rulingPower.js:214-220 | governingFactionOf, THE choke point: the flagged row, else the row named governingName | P | stays, and answers the power; every caller that prints its name is listed below as N |
| rulingPower.js:250-267 | authorityTransferEpochFor, keyed by the row's INDEX and "ascendant" count | x | key by the power's id or name; a fold reads as a false succession in a Realm |
| rulingPower.js:281 | previousGovernmentLabelsOf | N | none |
| rulingPower.js:423-454 | resolveGovernmentLabel mints "... Ascendant" where the name is taken by a row | N X | no clash can arise any more; the old suffix must still be read in saves |
| rulingPower.js:467-478 | keepsForm: does the change of holder keep the form | N P | by the grid: is the new holder's row allowed this way |
| rulingPower.js:539-807 | transferRulingPower, the change of ruler (parts below) | X | rewrite: move the flag to the winner, set `government`, leave the loser's own row |
| rulingPower.js:552-556 | refuses when the target already governs | P X | with one row the seat's own power is refused rightly |
| rulingPower.js:585-615 | renames and re-describes the council row; the winner gains 6 | N S X | no row is renamed; the gain lands on the merged row |
| rulingPower.js:630-636 | appends the deposed house as a new row named after the old FORM | X | the loser keeps the row it has; no row is born from a form's name |
| rulingPower.js:645-656 | settles the shares after the change | S X | the council's share no longer passes from holder to holder: say what the winner takes |
| rulingPower.js:683-717 | re-keys ties and pushes one tie [form, winner] | X | with one row that tie is the power with itself: drop it |
| rulingPower.js:718-726 | writes the loser's ties | P | by the power's name |
| rulingPower.js:728-731 | pushes to previousGovernments | N | none |
| rulingPower.js:753-767 | hands the office by membership in the form's name | P X | membership in the power |
| rulingPower.js:776-777 | writes governingName and government, both the form | N P X | the first the power, the second the form |
| rulingPower.js:794-801 | the sentences of recentConflict | N | hand both names |
| rulingPowerCoup.js:44 | COUP_COERCION: weight 1.0 for kind `government` | X | the weight of the holder's own kind applies; Elders and Officials keep 1.0 |
| rulingPowerCoup.js:97-107 | contenders: every row but the council and (law 2) the holder | P | simpler; under law 1 the seat's own power stops being offered as its own overthrower |
| rulingPowerCoup.js:133-137 | incumbentPower = the council row's share alone | S X | the added share raises every hold: coups get rarer. Re-tune or accept knowingly |
| rulingPowerCoup.js:145, 244-262 | the reasons, printed | N | the form's name where "the council" is meant |
| rulingPowerSeat.js:304-345 | legitimateRemnantOf, finds the deposed house after a conquest | P | simpler once the loser keeps its row |
| seat/holderOfSeat.js:107-110 | APPOINTED_SEAT_FORMS by name | N | read the WAY (OFFICE, STEWARD) from the stored government |
| seat/holderOfSeat.js:116 |  | P X |  |
| seat/holderOfSeat.js:131-138 | isCrownedForm: Royal Authority and its family only | N X | must know Wizard King or Queen, Merchant King, Priest King, Warrior King, Lord, Lady: read the WAY |
| seat/holderOfSeat.js:163-214 | the wordings of a change of holder and their matcher | N | kept for saves |
| seat/holderOfSeat.js:223-248 | transferTakerOf needs the FORM as a party of a tie's `pair` | X | for saves only: run it BEFORE the fold |
| seat/holderOfSeat.js:255 |  | P |  |
| seat/holderOfSeat.js:263-321 | holderOf: `form` = the council row's name; `f !== governing` at 275, 308, 314 | P X | new towns: the flagged row IS the holder. Saves: with `{audience:'owner'}` this decides which row the council folds into; R4 and R5 (nobody) give Elders or Officials |
| seat/seatTable.js:84-156 | SEAT_TABLE, kind of holder to allowed forms | N X | replaced by the grid; 123-124 still license Royal Authority and Ducal Governorship to merchants, against the promise; 109 a row for kind government |
| seat/seatTable.js:167-264 | lookups over that table (182, 197, 238) | N | follow the grid; 182 falls back to the government row for an unknown kind |
| seat/seatTable.js:280-306 |  | P X |  |
| seat/seatTable.js:325-328 | civic read as government; old names of forms | N | keep |
| seat/seatCircumstances.js:95-100 | openPowersOf: every open row but the governing one | P x | the seat's own power leaves the list of rivals (right) |
| seat/seatCircumstances.js:146-154 | the mandate, from the council row | N P | read `government` for the form, the row for the power |
| seat/seatCircumstances.js:168-173 | seatVacantOf, `vacant` on the row | N X | vacancy is a fact of the seat: keep it with the government |
| seat/seatLaw.js:6, 62-164 |  | X |  |
| seat/formPatterns.js:20-89 | word tests over the form's name (lawful, anarchic, martial, royal, faith) | N X | the new names mostly match nothing (see section 9); store power and way, do not read words |
| seat/formVerdicts.js:37-58 | the writer of the stored `kind.form` at the first rename | N X | renaming a POWER is no longer renaming the form |
| factions/rulerPlace.js:23-60 | the seat's place among the open powers, by share | S X | today the seat's own power pushes its own council down; after the sum the ruler is nearly always first |
| factions/rulerPlace.js:68 | cuts [0, 3, 6, 10, 15, 21] by place | S X | rarely bite any more: legitimacy rises town by town. Re-tune or accept knowingly |
| factions/legitimacyPlace.js:31-103 | lays the place cut on the score and in `breakdown.place` | S X | a folded save keeps the old cut until its first edit, then jumps: re-lay in the fold itself |
| factions/legitimacyPlace.js:113-128 | settleRulerPlace after a change | S | none beyond that |
| factions/powerBands.js:13-36 | the words Dominant, Strong, Significant, Minor; one Dominant only | S | re-read the merged row's word, then keepOneDominant |
| factions/clergyLines.js:22-55 | the clergy's "at the margins" and "with weight" lines, skipping the council row | P S X | a faith in the seat must lose both lines at the fold (today its own row keeps "at the margins" beside a temple government) |
| factions/factionCatalog.js:57 | names present, kept out of the offer | P N | add the government's name |

## 2. Dossier

| Place | What it does | Letter | What must change |
|---|---|---|---|
| dossier/powerStrata.js:68-77 | rulingHouseApartOf: the holder when it is not the council row | P X | always null: remove with its callers' branches |
| dossier/powerStrata.js:167-241 | derivePowerStrata, THE LIST of powers on the Power page; 201 `seatOf` = the form | N S X | one row; `seatOf` from `government`; 196 rulers by both names becomes one |
| dossier/powerStrata.js:346 | the live candidates for the seat | P | none |
| dossier/powerStrata.js:394-480 | rulingChainOf, the top of the page: 400-402 power.name = the form, 414 vacant, 416 claimants, 419-422 the house, 429-441 the person | N P S X | hand three things: government (N), seat (P), ruler |
| dossier/powerStrata.js:502-533 | outrankingRivalOf and powersAboveRulerOf | S X | the seat's own power stops being its own superior (cured); lines that say so fall silent |
| dossier/powerStrata.js:561-569 | deciderOf: who truly decides | P S X | silent when the occupier or creditor IS the seat |
| dossier/powerStrata.js:577-584 | whether a tie names the decider | P | by the power's name |
| dossier/powerStrata.js:595-605 | crisisNoteFor | N S | "the council" from `government` |
| dossier/powerStrata.js:617-656 | drops a power's line that claims the government's kind; 647 only on the flagged row | N X | the merged row's `desc` is the power's own: the claim test guards the government's description |
| dossier/powerStrata.js:664-679 | helpers of that | N | same |
| dossier/seatHolder.js:88-141 | seatCandidatesOf, by rank in the council row's name | P X | at the fold two people are "first" of one power: the seat's first must be dealt ahead, the other goes second |
| dossier/seatHolder.js:150-153 | seatHouseFaceOf | P | none |
| dossier/powerSupport.js:98, 154-157 | the seat's role line; civic read as government | P | say it of the merged row |
| dossier/powerSupport.js:168-201 | powerIndex: 170 the ruler; 183 the ruler is EXCLUDED from the leaders of its kind; 192 kind government goes to the ruler | P X | the merged row must lead its OWN kind and also take the government's part. As it stands the ruling Merchants would lose every merchant house |
| dossier/powerSupport.js:216-262 | houseBacksOf, whole points | S | none |
| dossier/powerSupport.js:270-309 | listedPowersOf (THE SLIDERS) and the base points | S X | one name; the council's points are added to the power's |
| dossier/powerSupport.js:319-440 | housePushesOf and readBacks: the stored `backs` lines, keyed by power NAME; 427 the backer | P S X | a push on the council's name must be added to the power's (section 6) |
| dossier/powerSupport.js:445-520 |  | P |  |
| dossier/powerSupport.js:532-554 | seatHouseName; RULER_KINDS | P | Elders and Officials added as kind government |
| dossier/powerSupport.js:587-640 | dealDoubledNiches: 600-615 the council and its own power are dealt houses ALTERNATELY | X | no doubling left there: membership and cast of a new town change |
| dossier/powerSupport.js:702-735 | backingLedger; 728 gives the ruler kind government | P S X | the merged row keeps its own kind |
| dossier/powerSupport.js:748-778 | deriveFactionSupport | S | follows |
| dossier/powerSupport.js:787-790 | institutionBackers, prints names | P | follows |
| dossier/faithReading.js:280-306 | the strongest religious row, 291 governs, 304 another governs | P S X | today a temple government has two religious rows and the stronger may read "contender" to itself: cured |
| dossier/entityLinks.js:408-425, 555, 594 | index of every row, id = slug of its name | P N X | the council's link target is gone: links stored to it, and the form's name in prose, need the government line or the seat's power as target |
| dossier/linkMentions.js:57 | the families a mention may open | N | follows the index; longest name first, so "Military Council" is only safe from the link "Military" while it is itself indexed |
| dossier/dossierSearch.js:328-343 | lists every row as a power; 370 quarrel parties | P N X | one entry; the government is found under the Power page's top, not as a power |
| dossier/dossierSearchWords.js:113 | search words of civic houses | - | none |
| dossier/realmEntityWeb.js:150-190, 359 | Realm ids by name and INDEX; 174-178 the governing entry by name | P x | the council's Realm id is lost: alias it at the fold |
| dossier/plotHooks.js:289, 420, 462, 556-564 | hooks from quarrels and tensions, by party name; 420 first power | P | the fold rewrites `parties` and `currentTensions[].factions[]`; a pair [council, its power] is dropped |
| dossier/hookLines.js:250 | the two parties of a quarrel | P | same |
| dossier/hookNames.js:70 | a sentence | - | none |

## 3. People, voices, roles, rumours

| Place | What it does | Letter | What must change |
|---|---|---|---|
| people/membership.js:92-98 | powerOrderOf, the governing name first | P | one name fewer; same order for the rest |
| people/membership.js:124 | the head = rank 1 in the governing row | P X | two rank 1 at the fold (see seatHolder) |
| people/patronage.js:104-113 | who leans on whom, and the ceiling = the ruler's share | P S X | today the ruler "lends" strength to its own power; that goes (cured); the ceiling rises |
| people/patronage.js:211 | hallOf | P N | "the hall" is the government's name |
| people/patronage.js:242 | the owner's view of a power, prints the ruler | P N | same |
| people/allegiance.js:179 |  | P |  |
| people/allegiance.js:205 | may a handler be named | P | also guard the seat |
| people/allegiance.js:225 |  | P X |  |
| people/hallCapture.js:94-122 |  | P X |  |
| people/hallCapture.js:160-172 | stamps `captureState` on the governing row | N X | a fact of the government; on the merged row it would read "the Military is captured" |
| people/seatKeeper.js:29-45 | vacancy, and who keeps the seat | P N | `vacant` read from the government |
| people/seatKeeper.js:47-55 | governmentOf = the governing row's name | N X | read `powerStructure.government` |
| people/seatKeeperDisplay.js:52-56 | the caretaker's office line, from governmentOf | N | follows seatKeeper |
| people/stressPowerFaces.js:38-52 | a crisis power's face; null when it governs | P X | an occupier or war council in the seat loses its face: keep it |
| people/cardPowers.js:45-49 | governingNameOf | P | right as the power |
| people/cardPowers.js:78-125 | "Reeve, first of Elected Reeve"; the caretaker's form; CROWN_OFFICES; Household Council | N P X | hand the GOVERNMENT's name for the seat and the power's for the rank; add Wizard King or Queen, Merchant King, Priest King, Warrior King, Lord, Lady |
| people/cardPowers.js:159-167, 235 | first power of a card; the groups of People | P | one group where there were two |
| people/cardVeil.js:69-131 |  | P X |  |
| voices/cardIds.js:28-41 | a power's card id is `power.<PLACE IN THE ROSTER>` | X | after a fold every later power moves one place and its stored quotes move. Key by name, or keep the old place |
| voices/cardIds.js:55 | old names of forms | N | none |
| voices/cardsOf.js:44, 209-222 | the ruler, the seat's names (both rows), the coup band | P N S | one power name, one government name |
| voices/cardsOf.js:316-350 | one card for each row; `governments`, vacant | P N X | one card; the words of "a council" come from the government |
| voices/cardWords.js:128, 146-191 | words fit for a body, a round table, by kind and by `governments` | N P X | `governments` holds old names only: the new names need their place there; kind `government` no longer describes the merged row |
| voices/roots.js:59, 146 | postings by the category of a person's power | P x | kind government comes only from stand-ins: posted officials lose this root |
| voices/personGrounds.js:155-171 | the seat's circle, favour to the seat, standing | P N | 160 and 166 print `[...seatNames][0]` as "the seat": hand the government's name |
| voices/houseFamily.js:52, 60, 100 | house names | - | none |
| roles/roleClass.js:111-120 | the seat's powers, by governingName and flag | P | right once governingName is the power |
| rumors/townRumors.js:154-157, 212-223, 273-316, 361-365 | the seat's names, the heads of the seat, pairs with the seat | P | one name; ties must be rewritten at the fold |
| rumors/whisper.js:47-59 | cold ties between two people's powers | P | same |
| npcProfile.js:40-55, 82, 152, 331, 377, 391, 586, 663 | the word government as a KIND OF PERSON; 586 the link to the first power | P | only 586: the id of the first power |
| npc/regenIdentityFold.js:306-321 | the Realm's ledger by power id | x | alias the council's id |
| npc/npcOps.js:197-237 | the word government as a kind of person | - | none |
| personRename.js:217, 229, 453 | another function that is also called holderOf | - | none |

## 4. Facts

| Place | What it does | Letter | What must change |
|---|---|---|---|
| facts/powerKind.js:58, 106-113, 145, 153, 176, 197 | the stored `kind` of a row, the four governing verdicts among it | N P X | the fold must carry the four to the government and leave the identity verdicts on the row |
| facts/rulerKind.js:26-30 | council, lord or priest: stored verdict, else from `government` | N | right; the label test needs the new names (section 9) |
| facts/rulerKindLabel.js:27-51 | the name test itself, default `council` | N X | new kinds for crown, office and steward, or read the WAY |
| facts/rulingBody.js:45-50 | does a body rule | N X | right field, wrong answer for the new crowns (section 9) |
| facts/seatHeld.js:26-30, 49-52 | is the seat held: compares `government` FIRST with memberships[].power | P X | ALWAYS FALSE the day `government` is no row's name: compare the power's name |
| facts/seatHeld.js:51 | leaves out people of kind government | P | none |
| facts/officialsInPay.js:34-66 |  | P |  |
| facts/officeForms.js:36-39, 69-73 |  | N X |  |
| facts/seatMembers.js:46-54 | two or more members in the seat | P X | the whole power counts now: "one headman" may read as many |
| facts/rivalRings.js:33-36 |  | P |  |
| facts/rivalPower.js:36-37 | a non-governing row Dominant or Strong | S X | cured: the seat's own power is no longer its rival |
| facts/seatOutranked.js:33-41 | a non-governing row above the seat | S X | cured, and far more rarely true |
| facts/crisisBody.js:48-49 | a crisis's body that does not govern | P | false where that body took the seat (true today of its own row) |
| facts/criminalStructureKey.js:111-140 |  | P S |  |
| facts/guild.js:50-52 | is there a guild power: a row's NAME says guild | N X | "Guild Council" was found as a row: read `government` too |
| facts/leaderLead.js:18-41 | the first power's lead over the second | S X | the lead grows |
| facts/magic.js:74 | mages govern | P | right |
| facts/sovereign.js:44, 89-92 | sovereign words in the government's name and governingName | N P | the power's name "Nobility" now also answers: Royal Authority held by another power must not |
| facts/factVocabulary.js:387-405, 507, 595-614 | the register of these facts | N P | re-word 598-603 (they name the row's read as the law) |
| facts/factsOf.js:166-205, 246, 291-302 | hands the facts, the maker handing `{government}` | N | works; the maker must hand the power's name as well for seatHeld |
| facts/factLayers.js:180-280 | the register of layers | - | a new key needs a row |
| facts/registeredWords.js:263, 357-370 | "three powers", counted from the roster | X | one fewer in every folded town whose stored prose says a number |
| facts/registeredWords.js:421-426 | the spread of shares | S X | wider |
| facts/registeredWords.js:441 | the known names of powers | N X | add the government's name, or a sentence that names the council is refused |
| facts/registeredWords.js:524-531 | the ruler's kind | N | none |
| facts/beneathTheWalls.js:76-77 |  | P |  |

## 5. Display and the reader's page

| Place | What it does | Letter | What must change |
|---|---|---|---|
| display/publicSafe.js:369-388 |  | P N |  |
| display/publicSafe.js:489-531 |  | P |  |
| display/publicSafe.js:539-583 |  | P N X |  |
| display/publicSafe.js:600-625, 698-704 |  | P |  |
| display/publicSafe.js:1186-1196 |  | P N X |  |
| display/galleryVeil.js:203-206 |  | P X |  |
| display/galleryVeil.js:237, 356-361, 528-535, 1174-1177, 1213-1214, 1357-1361, 1403-1413 |  | P X |  |
| display/unseenCaptureIds.js:291, 440-452, 517, 616-620 | tokens for unseen ids; by former names and by index | P x | fold before the tokens |
| display/keptEntityRefs.js:40-44 | ids of the powers kept | P x | references to the council's id are unwrapped |
| display/nameOnlyCard.js:68-72 | a name-only power card | P X | handed the government's name it finds no row |
| display/veilWithheld.js:234-243 |  | P |  |
| display/visibilityAudit.js:44 | a sample town with a row "Council" | I | re-shape the sample |
| display/playersFeedAtRest.js:57-62 |  | x |  |
| display/printedFigures.js:57-103 | printed shares over the powers shown | S X | fold BEFORE the figures, or the printed sum is wrong |
| display/powersStrongestFirst.js:18-21 | order by share | S | none |
| display/parityContract.js:77 | count of powers, page against record | x | both sides folded |
| display/dossierViewModel.js:623 | count of powers | X | one fewer |
| display/governanceAccount.js:212-245 | powers estranged from the ruler, by its name in `pair` | P X | ties are keyed by the form's name today |
| display/governanceAccount.js:271-285 | the blocs of a fracture: rows that do not govern | P X | blocs are no powers any more: read the movements |
| display/governanceAccount.js:317-370 | "{place} is governed by {ruler}", merits | N | from `government` |
| display/governingModifierWords.js:32, 60-116 | the chip "military-dominated", "merchant sway"; the faith's answer to the seat | N P X | the chip says of the merged Military that it is military-dominated: it belongs to the government |
| display/cardStandingRead.js:34-79 | "first of Military Council, the second strongest power here" | P S X | the power's name and the new place |
| display/institutionBackingFaction.js:16-48 | "Backed by": kind of house to the strongest row of that category; 21 `government` | P X | EMPTY for every civic house: civic goes to the seat's power |
| display/institutionProfile.js:270 | prints that | P X | follows |
| display/defenseDisplay.js:895-912 | gangs that do not govern | P | none |
| display/tensionCauseHolds.js:48-52 | trade governs, by the governing category | P | right, and truer |
| display/warResolve.js:213-237 | the war page's leadership: government, and the governing power with its share | N P S | right |
| display/warStatus.js:333-335 | the occupier's name | P | right once governingName is the power |
| display/tracePresentation.js:23 | a label | - | none |
| display/guardLineUnderTheLaw.js:221-243 | families of names, from the rows | N x | the form's name is no row's: add `government` |
| display/stateProse/powerStateProse.js:125-175 | shapes | - | none |
| display/stateProse/powerStateProse.js:379-402, 411 | the governing share against the rest: DOMINANT or NARROW | S X | nearly always DOMINANT: re-tune the thresholds |
| display/stateProse/powerStateProse.js:566-571 | the seat is vacant | N | from the government |
| display/stateProse/powerStateProse.js:999-1017 | fills {seat} and {faction}, both from governingName | N P X | {seat} the government, {faction} the power; "The {seat} is {faction}'s" is then true |
| display/stateProse/powerStateProse.js:1068, 1144-1147, 1179 | the governing title line; the pool "governing body name" | N | the government |
| display/stateProse/powerStateProse.js:1149-1155 | the one a tie advises: the name in `pair` that is not governingName | P X | right once ties hold the power's name |
| display/stateProse/defenseStateProse.js:1067-1141 | {seat} from `government` | N | right |
| display/stateProse/generalStateProse.js:1843, 2207 | {governing} from the caller | N X | the caller hands `government` |
| display/stateProse/generalStateProse.js:1928-1950 | the parties of a quarrel | P | rewritten parties |
| display/stateProse/magicFlagTruth.js:27-32 | a power's category by its name | P | none |
| display/stateProse/printProse.js:406-409 | the print's contenders and the seat's lens | P S | follow |
| display/institutionVocabulary.js:138, 375 | house names | - | none |
| display/institutionDisplayName.js:116 | a house name | - | none |
| display/verySafeLineShown.js:57 | key names | - | none |
| display/npcInteriorityRead.js:75, 185-207 | Realm; "took the governing seat" | - | none |
| display/cascadeBraid.js:421, 441 | Realm; ids | x | alias |
| summary/settlementQuickGuide.js:62, 107, 580-590 |  | N X |  |
| summary/settlementQuickGuide.js:965-995 | who holds authority, the same order | N P X | same; 990 names its source |
| summary/tonightSheet.js:550, 586, 605 | the vacant seat's keeper, the powers' order, the seat's person | P | follow |

## 6. Whom a house backs: the edits of a town

| Place | What it does | Letter | What must change |
|---|---|---|---|
| townEdit/backsFeed.js:42-122 | what the houses' support does to the shares | S P | one view, folded |
| townEdit/backsFeed.js:131-172 | writes shares and `backsShift` on each row; 165 the governing row | S P X | the council's `backsShift` is ADDED to the power's; else the next step takes the wrong shift back |
| townEdit/backsFeed.js:178-236 | which power moved and in what words | P S | none |
| townEdit/backsFeed.js:251 | the end of a step: before against after | X | both sides folded, or every first edit says "Military Council left" |
| townEdit/weightSeam.js:41-125 | carries shares by power NAME from the reworked town (44) to the record; 106-120 lists added and removed powers; 101 writes | S P X | record and reworked town must have the same shape: an old record not folded gets the council taken away, or the power listed as new |
| townEdit/houseBacks.js:53-95 | the sliders' save: the list of names, sum 100 | P S X | the form's name is refused as a power after the fold; an open page must be read anew |
| townEdit/crimeRule.js:44-57 |  | x |  |
| townEdit/townWeight.js:101-117 | the leader of a kind; 104 kind government = the governing row | P S | right; the seat's power also leads its own kind |
| townEdit/townWeight.js:190, 199 | civic weight to the seat | P S | none |
| townEdit/houseWorking.js:198-226 | a quarrel's key = its two parties; the roster is one whole unit | P X | a fold on one side only replaces the whole roster |
| townEdit/houseCrisis.js:259, 397 | the governing name; the empty seat's line | P N | 259 the power; 397 prints the government |
| townEdit/houseRemove.js:322 | the empty seat's line | N P | the government |
| townEdit/houseAdd.js:331 | the same | N P | the government |
| townEdit/addPerson.js:196, 322 | `_dominantFaction` = the FIRST row, `_government`; the ties | P N x | the first row is another one if the order moves; the rest is right |
| townEdit/personAttribute.js:725 | ties, with the government's name | N | right |
| townEdit/removePerson.js:149, 206 | the governing name; the ties | P N | 149 the power |
| townEdit/importFit.js:75 | imports wanted by each row | S x | today the council and its power both ask: demand moves in a saved town |
| townEdit/powerRename.js:72-126 | the list offered for renaming: every row | P N X | renaming the council is how the GOVERNMENT is renamed today; tomorrow nothing does it |
| institutions/backingBase.js:28, 58-74, 84-108 | the part each house owes the seat by the form of rule; the open kinds a crisis leans on, 67 leaves the ruler out | P N X | TWO breaks. 74 ruleFormOf reads the ROW's name: from "Military" it finds no form and no house owes the seat its part: read `government`. 67: the seat's kind is no longer open, so a war's lean to the military is lost exactly where the Military rules: count the merged row for its own kind |
| institutions/backingBase.js:41-50 | the family of rule by the form's name | N X | the new names give none (section 9): read the WAY (crown above, council one kind, assembly representation) |
| institutions/institutionTable.js:266, 395-411 | the known offices, the governing row's NAME among them | N X | add `government`; "Military" is no office |

## 7. Renaming, and how a hide on a power is kept

| Place | What it does | Letter | What must change |
|---|---|---|---|
| factionRename.js:364-365 | governingName and `government` as places a power's name stands | N P X | `government` leaves this list and gets its own |
| factionRename.js:397-411 | tensions and quarrel parties | P | none |
| factionRename.js:1064-1085 | kindOfRecordBefore: the row's kind before its first rename, by the form's name | N X | a power's kind is read from the power's name; the four governing verdicts are not touched |
| factionRename.js:1098-1113 | keepFormerName | P | also used by the fold |
| factionRename.js:1143-1161 | the governing row stores its verdicts; 1147-1158 rewrites the form's word in the old sentences | N X | not at a power's rename any more; only at the government's |
| factionRename.js:1187-1196 | `government` moves only while it equals the old name | N P | with two names it stays by itself: right |
| factionRename.js:1200-1216, 1271-1303 | ties, narratives, tensions, parties | P N X | narratives that say "Military Council" are struck by the rename of "Military" (next row). previousGovernments are not renamed |
| powerNameMatch.js:42-54, 87 | finds a power's name in prose | N X | **PROVED BY A RUN**: renaming "Military" to "City Guard" turns "The Military Council refused." into "The City Guard Council refused." The government's name must be held off first |
| powerNameHeld.js:69-81, 191-195, 209-244 | is a new name free | N X | the government's name must be on the list, or a power can be named "Military Council" |
| powerNameHidden.js:26-37 |  | P N |  |
| institutionRename.js:247-265 | places a house's rename must not touch: governingName, government, parties | N P | `government` gets its own owner. A house may bear a form's name ("Democratic assembly", "Merchant oligarchy") |
| townRename.js:115-137 | names a town's rename must not touch; 130 by key: any key ending in "Name" | N X | `government` does not end in "Name" and no row bears it: put it on the list |

## 8. The rest of src/domain

| Place | What it does | Letter | What must change |
|---|---|---|---|
| causalState.js:60, 218, 673-700 | the score of ruling authority: `(share - 30) * 0.5`; the row found by governingName, or by "begins with"; prints "{name} commands power N" | S P N X | the added share lifts the score by up to about 20; drop the "begins with" road |
| causalState.js:899-912 | order from the government's name | N X | new names are classed as none (section 9) |
| causalViews.js:99-111 | lists every power's profile (AI, inspector) | P X | one row |
| capacityModel.js:283-286, 525-528 | +6 where a power of kind GOVERNMENT has 30 or more | S X | never again: read the seat's share |
| simulationSpine.js:480-495 |  | N P |  |
| simulationSpine.js:497-525 | does the seat hold the real power: the governing name against the strongest | P S X | "aligned" far more often |
| dailyLife.js:569 | {gov} | N | right |
| factionProfile.js:44-52, 129, 250-275 | a power's kind and its legitimacy (the seat's own score to the governing row) | P | right; 129 kinds government, noble, civic |
| factionArchetypes.js:38, 57, 90 | the name tests of kinds | P N X | "Officials" reads OTHER (run), "Elders" government: add Officials |
| factionArchetypes.js:182-195 |  | P N X |  |
| arcaneIdentity.js | mages' kind by name | - | none |
| timeProgression.js:62-71, 275-299 | lays stored changes of share and legitimacy on a row by the slug of its name; governing by flag or name | P S X | changes saved on the council's slug miss: alias by former name |
| hookEscalation.js:553-563 | the clock `clock.legitimacy_crisis.<slug of governingName>` and its {governing} | N P X | print the government; keep the old clock's id for saves |
| crimeSignal.js:139 |  | P |  |
| crimeSignal.js:167-178 |  | P X |  |
| crimeSignal.js:195-199 |  | P X |  |
| corruption.js:692-700 | rival rings: the same test | P X | same |
| aiGrounding.js:93-94 | shape for the AI | P N | add `government` |
| ai/personaSlicer.js:143-147 | tells the AI the first 8 names of powers | P N X | the council is told as a power today: one row, and the government said apart |
| ai/suggestedQuestions.js:40-46 | "Which powers hold sway", if there are any | - | none |
| aiOverlayVerifier.js:386, 504-518 | compares the AI's rewritten powers with the record's by place | P X | an older AI text holds two rows: every later power is matched with the wrong one |
| userEdits.js:392-404, 445-455 | the owner's own edits, on rows by place | P N X | edits on the council row (its description) belong to the government: carry them, never drop them in silence |
| pendingEditsPreview.js:423-424 | count of powers | x | one fewer |
| editKit/regenerationReport.js:35 | the name of a quarrel | P | none |
| edit/recordInvariants.js:285-302 | the sum of legitimacy, the place cut in it | S | after the fold re-lays the cut |
| edit/recordInvariants.js:305-309 | THE LAW: governingName equals the flagged row's name | P X | keeps, and so settles what governingName means; add: `government` is no row's name |
| edit/recordInvariantMeta.js:74 | that law's paths | P N | add `government` |
| edit/fieldDeclarations.js:35-38, 122 | the seat's holder as an edited field | P N | a field for the government's name beside it |
| edit/operations.js:298 | sets the holder by moving the flag | P N X | must also set the government (the grid's row changes) |
| edit/pools.js:229 | the holders one may pick: every row | P X | lists the council as a holder today: cured |
| edit/guardRules.js:137-140, 268-293, 409-426 | the shares' sum | S | none |
| edit/recordRegister.js:217, 246, 285, 307 | the register; shares sum to 100 | S | the fold keeps 100 |
| edit/dmLayer.js:458-459 | a comment | - | none |
| events/affordanceManifest.js:226-232 | the powers that may take the seat: all but the governing row | P X | today it offers the seat's own power: cured |
| events/affordanceManifest.js:453-463 | the change of ruler | P | none |
| events/mutateWorld.js:738-762 | the change of ruler; "the government now sits as a {toGovernment}" | N P | say both names; `toGovernment` lower-cased would print "a wizard king" |
| events/mutateEntities.js:384-431 | adds a power | N | refuse the government's name |
| events/mutateHelpers.js:52-66, 153-171 | finds a row by id or name | P x | a stored event on the council's name finds nothing: former names |
| events/undoEvent.js:105-115 | undo puts the whole powerStructure back | X | an undo across the fold brings the two rows back: fold after undo |
| events/batch.js:398-399 | names an event may aim at | P x | former names |
| events/targetRosters.js:49 | the list of targets | P X | one row |
| events/factionResponses.js:35-38, 57-75 | an answer from each row of four kinds | P X | today a Military Council and Military both answer: one |
| factionRefs.js:81-111 | the one finder by id or name | P x | the place to teach `formerNames` |
| factionRelationshipUpdate.js:699 | a sentence | N | none |
| crisis/crisisCast.js:343-351 | a power raised by the crisis; isGov | P X | "not the governing one" tests: see 641 |
| crisis/crisisCast.js:407-409 | who suffers: kind GOVERNMENT or governing | P | governing carries it |
| crisis/crisisCast.js:535-552 | is there an occupier, does it hold the seat | P | right |
| crisis/crisisCast.js:616-661 | the stakes: 641 a non-governing GOVERNMENT row "gains the claim"; an occupier gains while the seat loses | P S X | one row both gains and loses becomes "split" (661): decide for an occupier or crisis council in the seat |
| crisis/crisisCast.js:688, 725 | who bears it; who began it, never the seat | P X | today the seat's own power could have begun a plot on its council: cured |
| crisis/crisisCast.js:866 | the governing row as a member of the cast | N P | print the government, key by the power |
| crisis/crisisCast.js (stored) | entry.cast and stakes keep `factionId` = "Military Council" | X | alias or rewrite at the fold |
| crisis/crisisPage.js:206-219, 262 | the quarrels of a power; the seat's effect line | P N | 262 prints the government |
| crisis/crisisHooks.js:141 | a person's first power | P | none |
| crisis/crisisSummaryVantage.js:159 | "No one council speaks for {name}" | - | a fixed sentence of a fracture; none |
| coherence/seatHolderFindings.js:60-115 | the seat's lines against the form row | N P X | rewrite over the government and the power |
| coherence/seatHolderFindings.js:118-166 | the seat is contested when two are rank 1 | P X | a careless fold makes exactly this |
| coherence/crisisFactFindings.js:193-258 | the plotter governs, by name on the page | N P X | lines begin with the government's name: test both |
| coherence/crisisCastFindings.js:61 | the order of powers | P | none |
| coherence/hookTruth.js:371-398 | a hook's parties must be on the roster | P X | **a stored hook or quarrel with "Military Council" as party is refused and vanishes** until the parties are rewritten |
| coherence/pageCensusFindings.js:275 | "three powers stand almost level", by shares | S | the line must be composed after the fold |
| coherence/recordBattery.js:72-81 | wiring | - | none |
| coherence/readerBattery.js:52 |  |  |  |
| coherence/coherenceBattery.js:18 | wiring | - | none |
| density/densityBands.js:124-129, 384 | how many powers a size may hold (thorp 1 to 1, hamlet 1 to 2, village 2 to 3, town 3 to 5, city 5 to 8, metropolis 7 to 10); the council counted | X | every bound means one more independent power than before: lower by one, or accept richer rosters |
| density/densityCadence.js:73-74, 171 | the count; which may be folded away (not the governing one) | P X | the count is one lower; the seat's power is now safe |
| density/factionLifecycle.js:140, 160, 186 | a governing power without people: an interregnum | P | right |
| state/deriveSystemState.js:199-206 | 5 or more powers "competing", 2 or fewer calm | X | one lower: a saved town's reading moves |
| districtProfile.js:225-275 | a quarter's leading power, by kind; 231 civic, 234 noble | P X | the civic quarter has no power: give it the seat's |
| spatial/cohesionWeave.js:275-320 | the strongest kind; the seat's kind | P S | better answers; mages still have none |
| spatial/cultureDistance.js:21, 59, 108, 183-184 | the same governingName = the same overlord (Realm) | P X | two towns held by "Military" would read as one overlord: use an id |
| roads/state.js:594-608 | a town's weight from the seat's share (Realm) | S X | rises |
| roads/thirdPartyRansom.js:131-138 | a predatory seat | P | right |
| townCartography/cartographyMorphology.js:116-128 | order of the plan from the leading share | S X | a saved town's MAP could move: keep the old figure for saves |
| townMap/ladderRead.js:65-80 | Realm ledger by id | x | alias |
| settlementId.js:58-66 | an old record without id or seed is named by counts, the powers among them | X | the count changes the id: take the id BEFORE the fold |
| settlementMigrations.js:126-175, 197-232 | memberships from old records, by name | P | before the fold; the fold's natural home is a next step here |
| settlement.schema.js:535-560, 744-755 | the shapes | N P | two fields described apart |
| generation/generationForkRegistry.js:277-278 | registry of the maker's writers | I | add `government` |
| trouble/troubleLaw.js:150-187 | counts economy rows on the maker's roster | x | a merchant seat counts 1, not 2: the chance of a guild quarrel moves |
| traditions/politics.js:141-165 | the seat's festivals belong to the governing row's name | P x | keys stored on the council's name: alias |
| traditions/traditionDescription.js:398-425 |  | N P X |  |
| undercity/colonization.js:318 |  | P S X |  |
| entities/successors.js:58-115, 149-152 |  | P x |  |
| entities/propagate.js:46, 327-519 | effects along the links; 417 a house of kind government to a row of that kind | P X | 417 finds none: civic houses to the seat's power |
| relationships/neighbourBackLink.js:201-205 | hands both rosters | P | both folded |
| counterfactual.js:125-146 | "what if this power fell", by id | P x | former names |
| explanation.js:408-450 | explains a power, by slug | P x | former names |
| regenerationMode.js:186-190 | a power by id | P x | former names |
| canonStatus.js:210 | collects rows | - | none |
| tableLedger.js:309-310 | names at the table | P | none |
| intent/opVocabulary.js:183 | protected ids | P x | former names |
| fieldManifest.js:164-168 | a declaration | - | none |
| fortune/fortuneMerits.js:47 | the place cut's key | S | follows rulerPlace |
| prose/holderTable.js:64, 131-135, 221, 699-705 |  | P |  |
| threatProfile.js:166 | a sentence | - | none |
| customCategories.js:82 | key names | - | none |
| customContent.js:212 | a kind | - | none |
| customContentSchema.js:53 | a kind | - | none |
| content/ (customContentManifest.generated, settlementContentProvenance 46 and 215, customContentVersioning, customContentCharset.generated, livingContentRoster 155, contentSampleCategoryFixtures 28 to 550, customContentAdmission.generated, livingContentLaw 153) | key names, samples; no seat read | - | none; a custom POWER still enters as a row |
| certification/ (subsystemRowsCompact 70, subsystemRowsCoin 76, subsystemRowsSeat 57, subsystemRowsPeople 517) | sentences of a register | - | none |
| compendium/searchIndex.js:80, 136 | search words | - | none |
| compendium/generated/compendiumData.generated.js:296 | the entry "Government" as a kind of power | N X | text for the people who write words: a government is no kind of power |

## 8b. src/lib

| Place | What it does | Letter | What must change |
|---|---|---|---|
| lib/galleryListingFacts.js:33 |  | N X |  |
| lib/shareImage.js:70-79 | the share picture's government line; the same fallback | N X | drop the fallback |
| lib/gallery.js:737-751 |  | N X |  |
| lib/structuralFingerprint.js:216, 261-265 | counts and kinds for research | x | one fewer: figures before and after do not compare |
| lib/editFingerprint.js:63 | a count | - | none |
| lib/generationTelemetry.js:145 | has powers | - | none |
| lib/regionalFingerprint.js:152 | an axis name | - | none |
| lib/spatialUsage.js:213 | an unlike use of the word | - | none |
| lib/seo.js:33, 74, 75 | sentences | - | none |
| lib/customContentArchiveContract.js:35 | key names | - | none |
| lib/customContentEmpty.js:15 | key names | - | none |
| lib/instantWorld/factionDedup.js | custom powers' names | - | none |
| lib/ai.js:245 | the path the AI may rewrite | - | `powerStructure.factions` only; the government's description gets no AI text unless a path is added |

## 9. The new names in today's word tests (run, not guessed)

| Name | Ruler's kind | Does a body rule | Family of rule | Order | Kind by the name |
|---|---|---|---|---|---|
| Military Council | council | yes | above | lawful | military |
| Merchant Council | council | yes | one kind, merchant | none | merchant |
| Arcane Council | council | yes | one kind, arcane | none | arcane |
| Wizard King, Wizard Queen | council (wrong) | yes (wrong) | none | none | arcane |
| Archmage | council (wrong) | yes (wrong) | none | none | arcane |
| Conclave of Mages | council | yes | none | none | arcane |
| Tower Steward | council (wrong) | yes (wrong) | none | none | government |
| Tower Stewardship | lord | no | none | none | government |
| Merchant King | council (wrong) | yes (wrong) | none | none | merchant |
| Merchant Governor | council (wrong) | yes (wrong) | none | none | merchant |
| Merchants' Assembly | council | yes | none | none | merchant |
| Company Steward | council (wrong) | yes (wrong) | none | none | government |
| Priest King | priest | no | none | none | religious |
| Warrior King | council (wrong) | yes (wrong) | none | none | other (wrong) |
| Lord | lord | no | none | none | noble |
| Lady | council (wrong) | yes (wrong) | none | none | other (wrong) |
| Elders | council | yes | none | none | government |
| Officials | council | yes | none | none | other (wrong) |
| Royal Authority | lord | no | above | none | noble |

## 10. Readers of "a power of kind government" that fall silent


## 12. What the fold of a saved town must do, from this reading

