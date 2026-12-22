# GOVERNMENT 3, STATE

Lane `lane/government-3-2026-12-22`, base cb1d721e76; the lanes of GOVERNMENT 1 (e23158df10) and GOVERNMENT 2 (11c394720d) are merged in.
What readers are given of a seat, in the browser and in SQL, and what the AI is told of a government.

## Built, by unit
- A (ONE 4, the browser's side), HELD for READER 4: `src/domain/seat/readerFace.js`; `display/publicSafe.js` (both roads and the log;
  the closed list `READER_SEAT_KEYS`), `traditions/traditionDescription.js`, `summary/settlementQuickGuide.js`.
- C (ONE 9, what leaves the site), in the same commit since the face is one door: `publicProseCompose.js` (every block is drawn from the
  face), `lib/shareImage.js`, `lib/gallery.js`, `lib/galleryListingFacts.js`, `components/ShareToGallery.jsx` (its own copy of the tags
  goes; it reads the one list), `og-image/index.ts` (the word "Government" for "Rule").

## For the other seats
- `readerFaceOf(settlement)` is the face; `readerGovernmentOf(settlement)` the government's name for a listing; `readerFaceOverridesOf`
  the maker's hides at the face's addresses; `closedSeat(seat)` the seat of a closed card.
- GOVERNMENT 4: `dossier/entityLinks.js` and `dossierSearch.js` are left to you (ONE 6): a player's index is built from the served record,
  which wears the face already.
- GOVERNMENT 1: a record that comes in from the Gallery has a `seat` without `folk`, `officePart` of the office, `standing`, `born`,
  `captureState` and `from`; the fold must lay them again.
- GOVERNMENT 6: `seat.why` on a reader's record is worked out from the rows a reader may weigh; `whyLineOf` may print it as it stands.

## Red and why
- Red on the base too: `goalNotCrossed`, `silentFamilyRenders`, `pdfCureTradeListRoutes`, `pdfCureIncomeMixServed`,
  `publicProseVeilInvariance` (soak1k-33), `ui/townPowersSaveFails`, `ui/lookPatternGuard`, `lifecycleRoundTrip`, `powerKindKeepsOnRename`,
  `samenessHideable.walker`, `negativeAssertionAnchor.walker`, `traditionDescriptionSharedPage`, `corpusEcoTailGuards`.

## FOR STRIKING (the order, then what was built)
- "the row is named Officials or Elders" -> so on a record with a `seat`; a record nobody has opened since keeps its shape, one row named
  by the plain council of its size, as an honest record of that shape has it.
- "the seat's name of one becomes the government" -> so on a new place; on a saved place "the Town Council" (the folk's government by its
  name), as an honest saved place's sentences read. "the officials" is printed "the Officials", as an honest page prints that power.
- One detail of the names in sentences: sent to the chair by message.
- "seat loses kind and officePart" -> the reader's seat holds the folk's (`government`, 1), as an honest one does; `from` is served to nobody.

## SIGNED BY THE SEAT, tests re-aimed
- `domain/seat/holderOfSeat`: two lines, `refused: true` to `refused: false` with no holder told (the served record wears the face).
- `components/partyPageSeatHolderAgrees`, arm 1: the players' seat row and paragraph name the ruler (were: nobody).
- `components/playersCardCategoryWithheld`, AR-4: the players' ruler row is no veiled power; its chip stays "Government".

## CHOICES NOT BUILT
- A government of several small words prints "Council Of Notables" on the shared picture (`titleCase`, as before).

## RESUME PLAN
1. B: migration 254 (merge `lane/fix-lists-2026-12-22` first), with `government` as a card kind in `galleryVeil.js` in the same commit.
2. The list of files under `tests/security` that must move, to the chair. 3. D: `prompts.ts` (not `stripGuidanceFences`: EDGE 2's) and
`entityRefWrapper.ts`. 4. Send READER 4 and READER 1 each finished sha.
