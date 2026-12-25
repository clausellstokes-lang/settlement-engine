# Red tests to settle: people

51 red cases in 36 files, as the full run over the joined copy of 2026-12-25 (bc09b96a62) printed them. "Old" was red the day before too.

## tests/generators/people/boundCardLines.test.js

- (old) E8b  the bound card lines every bound card line of the births reads its card's own reflexive; all twelve rows met; a rare row is still known by its words
  `AssertionError: expected [ +0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11 ] to deeply equal [ +0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ...(2) ]`

## tests/generators/people/castMembersBeforeBase.test.js

- (old) a town's people are cast by their houses' own rows, before the base a town under one ruling kind does not cast nearly everyone into the ruling power
  `AssertionError: expected { 'Merchant oligarchy': 8, ...(5) } to deeply equal { 'Merchant oligarchy': 8, ...(5) }`

## tests/generators/people/councilSeatsOfTheKind.test.js

- (old) D-4 (b): a one-kind governing power seats its own members of that kind where its three hold fewer than two one seat changes where one is needed; a three already mostly of the kind is untouched
  `AssertionError: expected { '1': 'Visellia', ...(2) } to deeply equal { '1': 'Visellia', ...(2) }`
- (old) D-4 (b): a one-kind governing power seats its own members of that kind where its three hold fewer than two the fixtures: each governing line claims one kind
  `AssertionError: expected [ 'Ruba Emni', 'Castrumorium', ...(1) ] to deeply equal [ 'Endagebeya', 'Castrumorium', ...(1) ]`
- (old) D-4 (b): a one-kind governing power seats its own members of that kind where its three hold fewer than two the scholar town: the third seat goes to a mage by category, not to the librarian the house table would count
  `AssertionError: expected { ...(3) } to deeply equal { ...(3) }`

## tests/generators/people/goalSentencesOnceInTown.test.js

- (old) the gate's count: no goal sentence printed twice in one town (p) (u) bites: a planted repeat and a planted refusal are each named (on the towns just born)
  `AssertionError: (i) lit: expected [ ...(3) ] to deeply equal [ StringContaining{...} ]`
- (old) the gate's count: no goal sentence printed twice in one town (p) (u) on every one of the 300 towns, under both laws, a goal with no mark of a repeat or a refusal is the line its card drew
  `AssertionError: (u) town, lit: only repeats and refused cards move: expected [ Array(1) ] to deeply equal []`

## tests/generators/people/goals.test.js

- (old) I-13: keyed determinism GOALS-I13 (CLOSE-8 cure 3a): Endagebeya by name, where pass two rotated a card whose receipt named none it read
  `AssertionError: anti-vacuity: the slice holds Endagebeya: expected undefined to be truthy`

## tests/generators/people/goalsNoRepeatedWording.test.js

- (old) GR1 for goals: the real reserve lowers the repeats (f) (f) gr1-city-1: the template repeats fall below the base's count, and (a)'s law holds
  `AssertionError: a reserve line is taken: expected false to be true // Object.is equality`

## tests/generators/people/handlerPoolAdmits.test.js

- (old) D-2: a new town deals no handler who leads or sits in another independent criminal power the re-deals, by name: each network is handled by its own people
  `AssertionError: expected { 'Four Flower': 'Seven Eagle', ...(3) } to deeply equal { 'Four Flower': 'Seven Eagle', ...(4) }`

## tests/generators/people/holderTitleForms.test.js

- (old) TAIL-TITLES K-C  a title in its holder's form, on births KEEP: a holder of the face's own sex, the owner's veto and an office keep their word
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/generators/people/mintedFaceUnderworld.test.js

- (old) COHERENCE-POWERS-7 leftover 1  the four minted faces of the census's 720 every minted face of the four towns reads "the local underworld", and no minted face names a guild the town lacks
  `AssertionError: every minted face of the four towns reads "the local underworld", and no minted face names a guild the town lacks  -  3 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have repor`

## tests/generators/people/mintedLordKeepsLines.test.js

- (old) COHERENCE-POWERS-6 item 3: a minted lord pushes no true line off a card the review's six true house lines are on their cards again
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/generators/people/nobleFaces.test.js

- (old) COHERENCE-POWERS-6 item 1: a noble power is faced by a noble the face of the lord's own house stays where its largest loyalty lands (the governor of Noble Families, rvw-city-20)
  `AssertionError: expected undefined to be 'the lord' // Object.is equality`

## tests/generators/people/powerTextFinalRoster.test.js

- (old) under the governments' own law, each power ends its description with the sentence the final list gives it, once a power that left the list and was raised again by its houses
  `AssertionError: expected 0 to be greater than 0`

## tests/generators/people/powersDualHat.test.js

- (old) COHERENCE-POWERS guard  -  the dual hat a ruler of a kind has a house of its kind in the town
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/generators/people/reflexiveSlot.test.js

- (old) E8  the reflexive slot every bound line of the births agrees with its card's own gender (the wants and the tie), both genders met
  `AssertionError: expected 0 to be greater than 0`

## tests/generators/people/seatHolderCard.test.js

- (old) COHERENCE-POWERS-5  -  the seat-holder's card (REVIEW-POWERS-2 N1-N3) N2: the review's two towns  -  the city's Lord Burgomaster and the arcane seat's Archmage read high
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/generators/people/seatKeeperContender.test.js

- (old) COHERENCE-POWERS-6 item 2: the keeper of a vacant seat heads no contender the contender keeps its people: the keeper of r2s-succession_void-city-2 stays a member of the Merchants and heads them no longer; a lord leads the Gentry that contests
  `AssertionError: expected 'the senior guild master' to be 'the mine captain' // Object.is equality`

## tests/generators/power/claimRungsCommanding.test.js

- (old) POWERS-12  the guard towns (the census's 720 shape) one town of each claim's cells reads its rung where the claim printed, and no power of the five prints a claim beside Minor or Suppressed
  `AssertionError: the five guard towns  -  1 of 5 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["r2s-famine-town-10","town","famine","Merchants","Me`

## tests/generators/power/seatNamedAsItSits.test.js

- (old) TAIL-POWERS-B batch 2  a council is named only where one sits r2r-town-117: not "council access"
  `AssertionError: prints instead: The established merchants fund civic works.: expected 'A mayor runs the town\'s day-to-day b...' to contain 'The established merchants fund civic ...'`
- (old) TAIL-POWERS-B batch 2  a council is named only where one sits the thieves' charity
  `AssertionError: prints instead: the guild gives openly to the poor: expected 'Behind the governing council by too m...' to contain 'the guild gives openly to the poor'`

## tests/generators/power/standingAgainstFigure.test.js

- (old) (b) a rival of the density law carries its own standing, never its host's rw3-metropolis-calm-167: The Merchant Bloc (a rival of Craft Guilds) does not read its host's standing sentence
  `AssertionError: premise: the bloc is the density law's rival: expected undefined to be 'Artisans' // Object.is equality`

## tests/generators/seat/seatHolderLines.test.js

- (old) U6 (6): THE FINAL-RECORD PASS (E65): the holder known only on the final record (R2) it draws nothing from the stream (E65 (a)): a lit birth with the pass off differs only in the rows it rewrites
  `AssertionError: the pass moved the record: expected 0 to be greater than 0`
- (old) U6 (6): THE FINAL-RECORD PASS (E65): the holder known only on the final record (R2) u6p-village-4 (a village): the Merchant Guilds hold the Elder Council by R2; W1 and W3 land, and the pass runs after the cast and before the conflicts read the row
  `AssertionError: the holder is the person's first power (R2): expected 'R4' to be 'R2' // Object.is equality`
- (old) U6 (9): A NAMED GAP (E70 (b)): regenSection("npcs") re-runs no final-record pass u6p-village-4 (a village, R2): the people regenerated, the holder stands, and its lines are the birth's, carried, not re-derived
  `AssertionError: the regenerated people seat the same holder: expected [ 'R4', null ] to deeply equal [ 'R2', 'Merchants' ]`
- (old) VACANT (10): RED FIRST, the re-count's ten seeds: an empty seat's holder says it held the seat on each, the page says the seat is empty, no W3 or W1 prints, the holder row carries W3v and the form<- holder row W1v
  `AssertionError: the empty seat's holder lines  -  4 of 10 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [4] ["metropolis","vh-metropolis-4"]  -  vh-met`
- (old) VACANT (11): THE TOOTH, a census of lit births: the holder's lines agree with the page's seat no empty seat carries W1 or W3, no held seat W1v or W3v, and seatHolderFindings returns neither new code
  `AssertionError: LIVENESS: empty seats with a holder apart: expected 7 to be greater than or equal to 10`
- (old) VACANT (15): THE WRITER'S LINES ON LIT BIRTHS: each found by its own pool and no other, on the premises the patterns rest on over arm (11)'s census: every holder line written is found by a pattern of its own pool in the text that carries it and by no pattern o
  `AssertionError: LIVENESS: W3v lines read: expected 7 to be greater than or equal to 10`

## tests/property/editCorpusRatchet.test.js

- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A3 no merged object mixes a taken leaf with a settled leaf outside a declared consistency group
  `AssertionError: the instrument is not idle: expected 334 to be 329 // Object.is equality`
- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A4 the town keeps its invariants, the layer channel escalates nothing, and the config channel is named
  `AssertionError: expected { E7: 40, E8: 5 } to deeply equal { E7: 36, E8: 4 }`
- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A5 a chain is deterministic, undo then re-edit reproduces the town, and the ordered pairs are counted
  `AssertionError: expected { 'E1|E6': 25, 'E2|E6': 25, ...(6) } to deeply equal { 'E1|E6': 24, 'E2|E6': 24, ...(6) }`
- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A6 the order rule second arm is zero on the layer channel and counted on the config channel
  `AssertionError: a counted diagnostic with a LIVE population, so the branch is not asserted on nothing: expected 45 to be 46 // Object.is equality`
- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A7 the honesty figures are re-measured and the ride-along has its first population in the chain
  `AssertionError: the edits that DO reach a reading: expected [ 704, 776, 1859 ] to deeply equal [ 649, 820, 1839 ]`
- (old) the edit corpus ratchet: the re-entry seam and the merge over the 63-row corpus A8 the family declared instruments hold at this seam
  `AssertionError: the scores are WITNESSED, not assumed: expected [ 26, 32 ] to deeply equal [ 26, 33 ]`

## tests/security/dmEditDefenseCopies.test.jsx

- (old) S-A-5: a house's copy is the same house: the DM's words print as typed on every surface NOT VACUOUS: the town holds no gate, the watch has a Defense copy, and the unedited town prints the twin
  `AssertionError: expected 'Part-time guards who walk the night a...' to contain 'Part-time guards who walk the night a...'`

## tests/security/dossierSearchPages.test.jsx

- (NEW) no word tells a reader that something is held back (3) a word that is neither served to the reader nor printed for them finds nothing but what the table names there
  `AssertionError: expected [ ...(3) ] to deeply equal []`

## tests/security/editKitCarryFold.test.js

- (old) the people regenerated: the fold carries the share's hides and showings a kept person who moves is hidden after, and the old place too; a showing follows them; a showing on a replaced person is gone
  `AssertionError: expected 'npc_bowyers_fletchers_guild' not to be 'npc_bowyers_fletchers_guild' // Object.is equality`

## tests/security/fractionalRosterPrints.test.js

- (old) a roster with a fractional figure still prints (b) campaigns advanced twelve months: every member's players' page prints its powers, whole shares summing to 100, and no stamped sentence says the seat has no rival while its page reads one
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/security/houseDescEyeClosed.test.jsx

- (old) the Descriptions eye, closed, on the players' page at rest and with the eye open, the entry a house's links reach prints the house's own line
  `AssertionError: a shown description leaves each entry its line  -  2 of 66 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [32] desc-eye-village-10  -  d`

## tests/security/pendingChainHeads.pglite.test.js

- (NEW) every head of the pending chain holds the public sanitizer's guarantee the road reaches every pending head, each file applying whole
  `AssertionError: head 268: expected 3 to be +0 // Object.is equality`

## tests/security/playerBookFeedAtRest.test.js

- (old) a file made for players is made from the same record as the players' page at rest real campaigns: the lines a players' book drops are the accepted ones
  `AssertionError: expected 1 to be 3 // Object.is equality`

## tests/security/playerExportFeedAtRest.test.js

- (NEW) the player export's realm snapshot reads the feed as a file made for players does real campaigns from births: no hidden house by its exact name and no hidden power by its real name in the player export
  `AssertionError: expected { listed: [ ...(2) ], ...(2) } to deeply equal { listed: [ ...(2) ], ...(2) }`

## tests/security/readersFace.pglite.test.js

- (old) 254: the server's face is the browser's places born with another power in the seat, by every way of ruling: the same record and the same ids, word for word
  `AssertionError: expected [ 'npc_seat', 'npc_royal_seat', ...(6) ] to deeply equal [ 'npc_seat', 'npc_royal_seat', ...(6) ]`

## tests/security/readersFaceHides.pglite.test.js

- (old) 254: a hide holds at the card's true address every card closed at its true address: no whole card on the listed read, the page's own copy and the private link (the towns born with a hidden power)
  `AssertionError: the towns are read, and their people are told by their names: expected [ false, true ] to deeply equal [ true, true ]`

## tests/security/readersFaceWhole1.test.js

- (NEW) the reader's face, whole (places 0 to 99) the reader's face of a record nobody has opened since
  `AssertionError: expected [ ...(8) ] to deeply equal []`

## tests/security/readersFaceWhole2.test.js

- (old) the reader's face, whole (places 100 to 199) the reader's face has the honest twin's keys
  `AssertionError: expected [ Array(1) ] to deeply equal []`
- (NEW) the reader's face, whole (places 100 to 199) the reader's face of a record nobody has opened since
  `AssertionError: expected [ ...(13) ] to deeply equal []`

## tests/security/readersFaceWhole3.test.js

- (NEW) the reader's face, whole (places 200 to 299) the reader's face of a record nobody has opened since
  `AssertionError: expected [ ...(11) ] to deeply equal []`

## tests/security/servedFormerNames.pglite.test.jsx

- (old) (i) a name a power carried before its maker renamed it is hidden with it no leaf or key served carries a form of an earlier name, on every road and through the door, held copies included; the control carries one
  `AssertionError: born, then the store: the case has forms of its own: expected 0 to be greater than 0`

## tests/security/tieTextNamesNoWithheldTitle.test.jsx

- (old) a tie's text on the players' record at rest names no role or title the record withholds from its own people CONTROL: a shown person's title prints by name, on the card and in the tie's text (veil-cure-2-town-plain, Gauraka from Hosahatta, "the boatwright")
  `AssertionError: expected false to be true // Object.is equality`
