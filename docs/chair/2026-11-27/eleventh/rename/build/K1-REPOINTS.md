# K1 re-points (test, what changed, why the meaning is kept)
- fortuneLastingSentence, fortuneMeritSentence: the tests' own "keyed pick" re-derivation spelled the old key `${name}::...`; now `${pickKeyOf(record, name)}::...` (the product's key). The "each wording is reached" arms varied the NAME to reach every row; a rename no longer moves the pick (the point), so they vary the ID. Meaning: every printed sentence is the keyed pick; every row is reachable by the key.
- dailyLifeNoRepeat, dailyLifeOutsiderUnspokenRecent, dailyLifeFoodResentments: the same re-derivation for Daily Life (`<pickKeyOf>::dailyLife.<slot>::<branch>`).
- defenseTabFlow, faultsWatch (internalKey), defenseWordsFindings (both opts), fortuneMeritSentence (desk opts), statePrintParity (OPTS): the tests' mirror of the desk reader's seed (`_seed ?? id`) now `pickKeyOf(record, <same>)`, i.e. the reader's own spelling.
- defenseWordsFindings G6 #9: V dp-hamlet-126's beasts row no longer draws a no-wall line under the id key; dp-hamlet-121 does (probe over dp-hamlet-100..159: 114 115 121 137 141 147 150 152), so it stands in. Meaning: three V hamlets whose beasts row says no wall, and the wall line yields.
- faultsWatch FR19 item 6 NEGATIVE: DS-GEN-17 ADMINISTERED drew v1 (court sits + prison); under the id key it draws v2 (court sits + prison, the same declaration); the expected vid re-pointed 1 -> 2. Meaning: the unruined town keeps the full chain.
- corpusEcoTailGuards: 85 rows of 137 moved (43 GONE, 42 KEEP); by the file's own door practice, RE-KEYED BY IDENTITY with a comment each: a GONE row's `prints` names the vid now drawn (probed: in all 43 the cured words are still not drawn); a KEEP row moves to the first town of its case where the sibling draws (36 in the same stem, 4 further in the same stem 60..199, r2r-hamlet-11 -> r2r-village-7 and r2r-village-50 -> r2s-plague_onset-thorp-0 across sizes, as the file did before).
- generalDeskTabFlow: hand-built fixtures pinned their draws by `_seed` beside `id: 'steinmark'`; id now set to the seed string (no reader looks up 'steinmark'), so every draw is the seed's; every anchor's `seed:` is now `pickKeyOf(fixture, fixture._seed)` (FALLEN keeps id 'ashfall', which SteadingsSection's ledger reads, and its anchors are drawn on that key).
- governanceAccount (condition (e)): the seeded arm varies `_seed` with a fixed id; it now sets id = the seed too (the key the arrangement reads).
- traditionDescription THE DRAW KEY: its premise "a save stamps an id" is false (measure (i): the id is minted at birth, a save keeps it); the arm now holds a born town with its id through save and reload; the id-less records still key on their seeds.
- close7Mirror: K1_PLACES re-measured under the id (C dp-hamlet-117, C dp-village-51, V dp-hamlet-100, V dp-hamlet-139); the stated NAME rows become stated IDS found by the key's hash (frostdale-36; ashfield-18); dp-village-52's own id draws F6.
- crisisSummaryVantage, tailCrisisBatch1/2/5/6, tonightFamineLineReadsGrain, r3cRekeyedLinesTrue, r3c10FoodLinesTrue: the tests' own vantage line now hands the key every surface hands (`pickKeyOf(s, s.name)`); 5 of them PASSED on K1 while checking a column no surface prints any more, and are re-pointed so they check what prints. Their seed-pinned rows re-keyed by identity within the stem (probed), r2r-thorp-52/25 -> r2r-thorp-75 (stem 0..99), r2r-city-33 KEEP -> r2r-thorp-25 (the first town where the sibling prints); one scope-line row's text re-pointed to the frame the id draws (same clause); r3c10's nine towns held under STATED IDS (`<seed>#<k>`) so the same towns and facts are read.
- dailyLife.test (C dp-thorp-24): the in-force plague line is now K1 of the same pool (it was K2); the no-imminent assertion unchanged.
- viabilityTruePage: dp-thorp-4 draws SS5 (gate `paysItsWay`, as SS1's), pinned exactly; dp-town-120 no longer draws DS-ECO-1 C3 v2: dp-town-99 (an old Debt Crisis 178 years ago, no hook) is the first C town of the case that does (probed dp-town-0..149).
- occupiedSeatReads, bar3PowersLines, tailDisplayCivicBatch3, tailDisplayCivicBatch1: the governance arrangement (A21) keys on the id: the same fact in the arrangement the id draws (each pair re-pointed together so the exclusion stays live).
- tailDisplayCivic3V1: r2r-village-50's two-power sentence takes the power-as-subject arrangement (pair re-pointed together); r2r-town-27 and r2r-hamlet-128 swapped DS-POW-6's two forms, so each row keeps its own form and moves to the town that prints it.
- defenseRingNoteProjection: soak1k-41 now draws RING-1 as soak1k-10 does; soak1k-35 is the lowest of the sweep (0..199, probed) drawing a third vantage (RING-4), owner and shared. The unstamped-share arm's title no longer says "the original sentence" (the share keeps the id, so it renders the owner's own vantage).
- publicProseVeilInvariance: soak1k-15's DM paragraph no longer opens on its seat-holder; soak1k-12 is the lowest of the sweep (0..199) whose paragraph does and whose veiled face is still named.
- smallPlaceTierNoun: the HEADER_KEYS walk re-run from i = 0 under the id: diag118b-village-1307, -village-1661, -thorp-1692 (were thorps 690, 720, 942).
- economicsTabFlow: the anchors are drawn on `pickKeyOf(SPEAKING, SPEAKING._seed)` (the desk's own key; SPEAKING keeps id forge_town for the ledgers).
- bar4SafetyKinds: Tonight's vantage: bar0-city-under_siege+famine-rand-21 -> -2 (Evangeopolis), bar0-hamlet-under_siege-rand-23 -> -0 (Madinatkot), the lowest of each family (0..79) where the siege advances and the advancing twin prints.
- tailDefeconDisplayLines: six rows re-keyed by identity in their stems (probed); B11428 r2s-plague_onset-village-3 keeps its town (RING-2 still heads its rank and is refused) and its "instead" is the next in rank under the id, RING-1.
- servicesImpairedHouseLine (found by the wider run of 345 files that render the sites): the drawn pair's anchor is drawn on the desk's own key, `pickKeyOf(s, SEED)` (the fixture keeps id `settlement.impairburg`).
- NAMED, NOT RE-RECORDED: tests/ui/safetyReaderBytes.test.jsx (a byte record with its own door, SAFETY_READER_BYTES_RECORD=1): red on the base 5ad631588 by 3,139 rows; K1 moves 35 more (3,174). Re-taking it would re-record the base's own drift; the owner's / the stack's door. Also red on the base and unchanged by K1 (same failures): pipelinePinnedChoosers, powerEconomyFreshness, espionageDormancyFence, generatorGoldenMaster, hookThemeDraws, proseWiringCensus.walker, dossierProseManifest (a golden: K1 would move its desk cells too, PLAUSIBLE).

## The mutants (CONFIRMED, each run on a scratch copy, never committed)
- M0, K1 reverted (the base sites, 5ad631588, with the leaf): the 36 re-pointed files: 29 red, 128 tests. The 7 that stay green are the mirrors and arms whose claim does not hang on WHICH key draws: below.
- MA, the vantage ignores the handed key: no kill (the mirrors then agree with the product on the name column, as before K1). MD, the column key shifted (`key + '#mutant'`): crisisSummaryVantage, r3c10FoodLinesTrue red. ME, the PDF cover and the Tonight sheet stop handing the key: crisisSummaryVantage, tonightFamineLineReadsGrain red.
- MB, the tradition draws key on the town's name: traditionDescription red. MC, the governance arrangement on a constant key: governanceAccount red.
- Survive every key mutant, by their claim: r3cRekeyedLinesTrue (every vantage line a surface prints is true: it holds on every column), smallPlaceTierNoun (the screen and the PDF say the same tier noun where the header draws: the walk only finds places that draw it). Their own red-first mutants (a false line; a mismatched noun) are unchanged.

## At the join (the chair's ruling K2-7: the line's case, re-pointed by meaning)
- **viabilityTruePage** :: "the edge: … (nothing laid by alone) still prints MODERATE v1" (the line's ruling 122-B-2 case). Under K1's id key (`dossierViewModel.js :: viabilitySeed` -> `pickKeyOf`), C dp-thorp-19 draws MODERATE **v4**, so it no longer shows the edge. Re-pinning to 4 would lose the meaning.
  - **Re-pointed to C dp-thorp-13**: the first C town (thorps, then hamlets, from 0) that under the id key holds "nothing laid by" alone (`owesDebtShown` false, `nothingLaidByShown` true) and prints MODERATE v1. Found by a probe of thorps, hamlets and villages; the first twelve: dp-thorp-13, 24, 36, 52, 73, 82, 95, 121, 126, 137, dp-hamlet-7, 14.
  - **The mutant** (CONFIRMED, never committed): `economyStateProse.js :: SOLVENT_LINES`'s DS-ECO-8 MODERATE v1 row widened from `['owes']` to `['owes', 'nothingLaidBy']`. The case reds (it prints v4); reverted, it is green.

## At the join (the chair's rulings K1b-5 and K1b-6: the security file's draw-over-the-floor cases made able to fail)
- **K1b-5 (42b662dd2), a new arm, not a re-point:** "0.10.0 TWIN, THE FLOOR ARM" in the CTR9 describe. It plants on the twin's own town (trad-shared-ctr9) a criminal "Weekly market" as its only market. Green on the join; red under READER 124's mutant M4 (`genesis.js :: heldBy` over `factsOf(settlement)`, the full record).
- **K1b-6, `tests/security/traditionDescriptionSharedPage.test.js` :: "RULING 122-T-2: at 0.10.0 THE DRAW ASKS THE FLOOR …"**:
  - **Why.** Under K1b's id key, trad-plant2-town-latin-0 draws no market rite, so M4 left the block green: it could not fail.
  - **The re-point.** The town becomes trad-plant2-town-latin-1, the first of its series from 0 where both groups hold on the join and break under M4. Probed 0-15: -1, -3, -5, -6, -7, -9, -10, -13 and -15 break under M4; the rest do not. It is also the town UNIT 4b at 0.10.0 uses.
  - **Kept.** The block's titles, its two plants and every expect, word for word.
  - **Added.** The premise gains "the plant reaches the draw": a non-hideable catalogue market in the plant's place draws a rite on the market.
  - **The mutants** (CONFIRMED, scratch worktrees, never committed):
    - M4: the file is 4 red, 60 green: PLANT 2 0.10.0, 4b 0.10.0, the floor arm and this block's property;
    - the join: 64 of 64 green.
- **The sweep** (the rest of the file and `tests/security`, once; nothing else is an M4 case):
  - The only other "RED FIRST … over the full record" case is RULING 122-T-5 (the rite of the fields). Its read is a different line, `genesis.js:218`, `fieldRiteRefused`'s farmland atom.
  - Its own mutant M5 (that line over the full record) reds THE PROPERTY: it can fail. Unchanged.
- **K1b-8, `tests/security/traditionDescriptionSharedPage.test.js` :: "TRAD-3 UNIT 4, THE SET (the chair's cure B) …" > "the drawn rows are byte-identical with the house's tags present, hidden by applyVeil, and removed by hand"**:
  - **Why.** READER 124 found it: RED under M4 at the line, GREEN under M4 at the join. Its block stands on trad-plant2-town-latin-0, which under the id key draws no market rite. My K1b-6 sweep missed it: it went by the comments' words.
  - **The re-point.** The SECOND case alone takes its own 0.10.0 town, trad-plant2-town-latin-1, as K1b-6 did, with the same plant (The Lantern Exchange, tagged market).
  - **Kept.** Its title and its two expects word for word. The FIRST case is untouched: it pins the OLD draw's motifs on -0.
  - **Added.** The premise asserts that the plant reaches the draw:
    - the full record holds the market and the floor does not;
    - a non-hideable catalogue market in its place draws a rite on the market.
  - **The run** (CONFIRMED, never committed: scratch worktrees):
    - the join: 64 of 64;
    - M4 on the join: 5 red (the floor arm, PLANT 2 0.10.0, this case, 4b 0.10.0, 122-T-2);
    - M4 on the line 14f4acfd7: 4 red of 61;
    - RED ON THE LINE AND NOT ON THE JOIN: **0** (`results/K1b8-M4-compare.txt`, from the two JSON reports beside it).
  - The lighting walker is green (the title unchanged).
