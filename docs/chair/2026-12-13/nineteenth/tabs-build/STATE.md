`git rev-parse HEAD` at seating: cdd43784ba505aab9a3b9dbe4c02002aa6e83abd, the tip of `lane/fourth-join-2026-12-06` read by name at seating, my checkout equal to it letter for letter; `lane/tabs-build-2026-12-13` absent on the remote then; the record at 3f4320c1a5.

# TABS BUILD 1 (the nineteenth chair; a builder seat; its STATE)

Seated by the chair's message; start file `prompts/START-TABS-BUILD-1.txt` on the record (sha256 0057cb7e...5a76, equal), read whole
with `COMMON-NINETEENTH.md`. Every time here is UTC, from `date -u`, on 2026-12-13. Every particular of a find, a case or a measure
went to the chair by message; none is written here.

THE GUARANTEES this seat cures to, in the record's public words: A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE
(E-83 point 9 (c)); A CARD'S TIES ARE READ FROM THE PAGE'S OWN TOWN, THE RECORD THE PAGE IS HANDED, AND PRINTED ON THE OWNER'S PAGE
ALONE; ON A PLAYERS' PAGE A CARD PRINTS NO TIES, in every state of the app's own store (E-70 point 7 (f)); ON A READER'S PAGE EVERY
PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the maker's own page, not a shared one, a part
reads as today (N-16 point 4 (a)).

## STEP 1, THE BASE (06:25 to 06:38 UTC)
- `npm ci` exit 0. The three push gates through gate-tail: type ratchet exit 0 (167, ceiling 167); domain strict exit 0 (1113,
  ceiling 1113); lint exit 0.
- The tests that hold the live card and the People tab, found by search: 38 files, by name, 369 of 371, exit 1. RED AT THE BASE, two,
  neither naming the card's file and neither this seat's to sign: `phoneChromeFloor.census.test.js` (the route registry rows) and
  `proseNumerics.test.js` (the committed baseline). Both are unchanged at this seat's tip, compared line for line with the base's.

## UNIT 1, THE LIVE CARD ON EVERY SURFACE THAT MOUNTS IT
- THE MEASURE went to the chair by message at 06:40 UTC (one table). The chair's ruling of the parts reached this seat by message.
- THE SURFACES, by the code's own mounting: the People tab (`NPCsTab` through `NPCCategoryGroup`, the person card); the dossier
  search's person result (`DossierSearchResults`, the person card); the Relationships tab and the search's tie result (the tie card,
  `NPCRelCard2`). `ConflictCard` and `NPCCategoryGroup` read their own record only.
- THE ARM, `tests/security/liveCardReadsItsPage.test.jsx`, named by its guarantees: on both faces of a shared page and on the
  owner's own page, each surface, in several states of the app's own store, each with its control. RED AT THE BASE: 15 of 17 red
  (06:47 UTC); the two that stood green there were the tie card's, red once the case set was widened, after which every
  surface was red (06:52 UTC). GREEN AT THE TIP: 19 of 19 (07:00 UTC).
- THE CURE, in the fewest lines, no line of any file moved: the person card's town is the page's own record on the owner's page and
  none on a reader's page, never the store's; the tie card takes the page's audience and reads its town the same way; the
  Relationships tab and the search hand the card the page's audience, and the search hands the person card the page's own record
  on the owner's page; the card reads no roster of places on a reader's page and never prints a raw place id; the card hands its
  quote the page's own record.
- ONE READ KEPT ON THE STORE, named to the chair: the index the secret's editor writes through. The edit layer writes the store's
  record, so its index is resolved there (pinned by `npcLifecycleControls.test.jsx`, "prose authoring resolves the live NPC by
  stable id after roster reordering"); nothing of it prints, and it is reached only where the owner may author.
- THE PLANTS, each RED against the arm and each taken out with the file's sha256 shown equal (npcComponents.jsx 4e1c58188cdbf65e,
  RelationshipsTab.jsx 50ea6730aad3c459, DossierSearchResults.jsx af088b31901d47fa): the person card's town read from the store
  (6 red); the tie card's town read from the store (6 red); the roster read on a reader's page (1 red); the quote handed no record
  (1 red); the Relationships tab handing no audience (1 red); the search handing the person card the page's record on a reader's
  page (1 red); the search handing the tie card no audience (2 red).
- TWO TESTS' MOUNTS GIVEN THE PAGE'S RECORD, old beside new; each mounted the card bare with its town in the store, which no live
  surface does now; the assertion of each is unchanged:
  - `tests/components/houseLabelMachinery.test.jsx`: old `<NPCInlineCard npc={npc} />`, new `<NPCInlineCard npc={npc}
    settlement={SETTLEMENT} />` (inside `<Dossier settlement={SETTLEMENT}>`).
  - `tests/components/people6InstitutionFaceLinks.test.jsx`: old `<NPCInlineCard npc={MILLER} />`, new `<NPCInlineCard
    npc={MILLER} settlement={SETTLEMENT} />` (inside `<Dossier settlement={SETTLEMENT} ...>`).
- THE NAMED RUN AT THE TIP (07:02 UTC): the 38 files, the arm and `searchCardAudience.test.jsx`: 390 of 392; the two reds are the
  base's two, unchanged.

### VISIBLE LINES THAT MOVE, old beside new (the owner's to veto)
- A whereabouts line whose place has no name to resolve, on any face: old `Held in <the place's raw id>.` (and the Away, Returning
  and Traveling forms of it), new `Held in another settlement.` (the same forms). Words ruled by the chair.
- On a reader's page, what stops printing is the guarantees': a card prints no ties, and reads no town but the record its page is
  handed. A visitor's page as printed with nothing in the app's own store does not move: measured on every surface and both faces.
- On the owner's own page the card reads the page's own record, as the chair ruled. Measured base beside tip over 144 renders
  (three towns, four surfaces, three faces, four states of the store); which lines moved, and where, went to the chair by message.

## FOR THE JOINER
`src/components/new/npcComponents.jsx` (SOUTH ASIAN BUILD 2 also changes lines of this file). Seven lines, each changed in place:
- 132: old `export function NPCRelCard2({rel, style={...}, settlement=null}) {`, new the same with `, reader=false` after
  `settlement=null`.
- 136: old `const keeperSettlement = useStore(s => s.settlement);`, new `const keeperSettlement = reader ? null : settlement;` and
  its comment.
- 252: old `const settlement           = useStore(s => s.settlement);`, new `const settlement           = reader ? null :
  placeSettlement;` and its comment.
- 260: old `return (id) => map.get(String(id)) || null;`, new `return (id) => (id ? (reader ? null : map.get(String(id))) ||
  'another settlement' : null);` and its comment.
- 261: old `}, [savedSettlements]);`, new `}, [savedSettlements, reader]);`.
- 269: old `const resolveNpcIndex = () => uniqueNpcIndex(settlement?.npcs, npcId);`, new `const editSettlement = useStore(s =>
  s.settlement); const resolveNpcIndex = () => uniqueNpcIndex(editSettlement?.npcs, npcId);` and its comment.
- 469 and 472: each `<CardVoice kind="person" id={personCardId(npc)} ... />` gains `settlement={placeSettlement}`.
`src/components/new/tabs/RelationshipsTab.jsx` 244: the tie card gains `reader={playerView||publicDossier}`.
`src/components/dossier/DossierSearchResults.jsx` 77 and 120: the person card gains `settlement: ctx.reader ? null : ctx.settlement`,
the tie card gains `reader: !!ctx.reader`.

## FOR THE OWNER'S SIGNING
Nothing. No figure, golden, census or pin is moved by this seat.

## SENT TO THE CHAIR, NOT BUILT
- A part of a tab outside the cards that reads beyond the handed record on a reader's page (named by message).
- The search's person result on a reader's page prints fewer lines than the People tab's card, today and at this tip, as the ruling
  that nothing an empty store's visitor sees may move requires; whether it is handed the page's record is the chair's word.

## RESUME PLAN (a successor, on any account, starts here with the guarantees alone)
1. Fetch the record; read the chair's entries newer than N-16 that name this seat, the dossier's tabs or the People page. A ruling
   there binds before anything else.
2. Check the branch's remote tip equals HEAD. Run the arm by name (`sh scripts/gate-tail.sh npx vitest run
   tests/security/liveCardReadsItsPage.test.jsx`): 19 of 19 expected.
3. UNIT 2 (P9, the People page's part outside the cards): on a reader's page the part draws nothing the record does not carry; on
   the owner's own page it reads as today. Red first on a reader's page with the owner's page as the control; a commit of its own.
   The particulars come from the chair by message, or are found from the guarantee's sentence by execution and sent before a cure.
4. UNIT 3 AND AFTER: what TABS CHECK 1 finds, as the chair rules it, in the chair's order, each a commit of its own, red first.
