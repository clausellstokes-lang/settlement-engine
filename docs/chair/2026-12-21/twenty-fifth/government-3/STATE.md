# GOVERNMENT 3, STATE

Lane `lane/government-3-2026-12-22`, base cb1d721e76; the lanes of GOVERNMENT 1 (e23158df10) and GOVERNMENT 2 (11c394720d) are merged in.
What readers are given of a seat, in the browser and in SQL, and what the AI is told of a government.

## Built, by unit
- A (ONE 4, the browser's side), HELD for READER 4: 0da22468ed and d92fcf67bc: `src/domain/seat/readerFace.js`, `display/publicSafe.js`,
  `traditions/traditionDescription.js`, `summary/settlementQuickGuide.js`.
- B (the twin in SQL), HELD for READER 1 and READER 4: c4e0e615e9, then the links and d92fcf67bc:
  `supabase/migrations/254_the_seat_wears_one_face.sql`, one new file on the chain 225 to 242; `display/governmentCard.js`, `galleryVeil.js`,
  `unseenCaptureIds.js`. Eight functions keep their bodies under a second name and are wrapped; `_eye_press` (228) and `get_gallery_map`
  (225) are restated, their lines marked 254.
- C (ONE 9, what leaves the site), in A's first commit: `publicProseCompose.js`, `lib/shareImage.js`, `lib/gallery.js`,
  `lib/galleryListingFacts.js`, `components/ShareToGallery.jsx`, `og-image/index.ts`.
- D, as the chair set it on 2026-12-22: the reader's page of a place reads word for word as an honest place's:
  `security/readersFaceTwoPages` compares the two pages whole on 17 pairs (`readersFacePair.js` forges them under law 3).
- The four copies made for readers, laid together at 55d5bcb03a: `security/readersFace.pglite`, "the reader's face in every copy made for readers".
- The lanes merged in: `lane/fix-lists-2026-12-22` (d9964c425a), `lane/governments-2026-12-22` (55d5bcb03a).

## For the other seats
- `readerFaceOf(settlement)` is the face; `readerGovernmentOf(settlement)` the government's name for a listing; `readerFaceOverridesOf`
  the maker's hides at the face's addresses; `closedSeat(seat)` the seat of a closed card.
- GOVERNMENT 4: `dossier/entityLinks.js` and `dossierSearch.js` are left to you (ONE 6): a player's index is built from the served record,
  which wears the face already.
- GOVERNMENT 1: a record that comes in from the Gallery has a `seat` without `folk`, `officePart` of the office, `standing`, `born`,
  `captureState` and `from`; the fold must lay them again.
- GOVERNMENT 6: `seat.why` on a reader's record is worked out from the rows a reader may weigh; `whyLineOf` may print it as it stands.

## Red on the base too (before the merges)
- `goalNotCrossed`, `silentFamilyRenders`, `pdfCureTradeListRoutes`, `pdfCureIncomeMixServed`, `ui/townPowersSaveFails`, `ui/lookPatternGuard`,
  `lifecycleRoundTrip`, `powerKindKeepsOnRename`, `samenessHideable.walker`, `negativeAssertionAnchor.walker`, `corpusEcoTailGuards`.

## RED, NOT SORTED (the red does not read what this lane changed)
- `publicProseVeilInvariance` (soak1k-33), `traditionDescriptionSharedPage` (1), `ui/servicesBillProves`, `ui/dossierWordsHold`,
  `ui/institutionsRollProves`, `design/organicHousesTowns` (2), `domain/faultsBirth`.
- `security/servedVeilAddresses.pglite`: stopped by the clock at 900 seconds beside other runs, no case red; not judged.

## FOR STRIKING (the order, then what was built)
- "the row is named Officials or Elders" -> so on a record with a `seat`; a record nobody has opened since keeps its shape, one row named
  by the plain council of its size, as an honest record of that shape has it.
- The sentences of the reader's face, on a born place and on a saved one: as sent to the chair.
- the reasons: the mapping of 04:05 gave way to the rule of the seat (R-17): the key an honest place with the same rows would have stored.
- One detail of the names in sentences: sent to the chair by message.
- "seat loses kind and officePart" -> the reader's seat holds what an honest one does (`government`; 0 where born, 1 where folded); `from` is served to nobody.

## SIGNED BY THE SEAT, tests re-aimed
- `domain/seat/holderOfSeat`: two lines, `refused: true` to `refused: false` with no holder told (the served record wears the face).
- `components/partyPageSeatHolderAgrees`, arm 1: the players' seat row and paragraph name the ruler (were: nobody).
- `components/playersCardCategoryWithheld`, AR-4: the players' ruler row is no veiled power; its chip stays "Government".

- By the chair's word of 2026-12-22, each a commit of its own, HELD for READER 4: `closeHead214.pglite` D-10b(i) (550c3aed46),
  `hiddenPowerAnyCase.pglite` B1 (a39f9c452c), `servedVeilWhole.pglite` H5b (c85e7a76c2), `functionGrantClasses.js`, 37 rows (27835b7aa7),
  `hostedDefaultGrants.pglite`, 59 to 60 (47bee8360a). `hideGoesFirst.pglite` taken as it stands at 8882977bfd (a600c7dc13).

## CHOICES NOT BUILT
- A government of several small words prints "Council Of Notables" on the shared picture (`titleCase`, as before).

## SEEN (left by the chair's word: nothing beside the two)
- ONE 10, what the AI is told, is not built: `generate-narrative/prompts.ts`, `entityRefWrapper.ts`, `generators/aiLayer.js`,
  `domain/aiGrounding.js`. What each needs: "type" is the government and "governingFaction" the power, one line that says which is which; the
  government's name as a link to the power in the seat (GOVERNMENT 4's `governmentNames.js` has the names).
- Under law 3 a place forged with crime high can stand with one power alone in a town or a city (six of eight seen): GOVERNMENT 2's.

## RESUME PLAN
1. READER 4 and READER 1 read A, B and the five re-aims. 2. When 253 stands, `get_gallery_map` is taken from there with its lines marked 254.
3. GOVERNMENT 1 merges this tip into `lane/governments-2026-12-22`. The lane is closed.
