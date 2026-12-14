# RUMORS 1: STATE

Seat: RUMORS 1, a builder of the nineteenth chair (THE TOWN'S OWN RUMORS, N-108 point 2; start file
`prompts/START-RUMORS-1.txt` on the record, sha256 `9d24d5c0...b3b96`, matched at seating). Branch
`lane/rumors-2026-12-14`, cut at `0d66a34b710461685c9a1481e874a1d380e4a368` (the fifth join's tip after merge 15),
read by name at seating, clean.

## STEP 1, THE BASE (03:16 UTC on 2026-12-14)

- The tip read by name: `0d66a34b7104` exactly; the checkout deepened; `npm ci` exit 0.
- The three gates once: `typecheck:ratchet` exit 0; `typecheck:domain:strict` exit 0; `lint` exit 0.
- By name, 20 files (the eleven voices' tests; the Rumors tab's tests `doorsCuresTeasers`, `tabSentencesOnce`,
  `launchTeasers`, `dossierWordsHold`, `dossierDepthTabs`, `settlementRumors`; the holders `playerFilesAtRest`,
  `houseChosenClausesOnPlayersPage`; the style walker): 290 green, 4 red, each the base's, classed and left:
  1. `voicePlan.test.js` V-4 (H): one metropolis's liar speaks a front line where an office line is pinned (the voices).
  2. `styleLaw.walker.test.js`, the ratchet: `src/data/voices/saidLines.js` "a stranger" 0 to 2 (the voices' lines).
  3. `playerFilesAtRest.test.js` (f): red on purpose, held with the Realm's door (N-110 point 3 (a)).
  4. `dossierWordsHold.test.jsx`: 671 rows of words by tab and audience moved at the base (a stored figure, not mine).

## UNIT 1, THE MEASURE (sent to the chair by message)

Over 120 births (`hxd-<tier>-<i>`, 20 a tier, the census's seed form), the mean stored facts a town holds, [min-max]:

| tier | people | secrets | crime houses (kind held) | troubles (who gains) | cold ties | cold powers (to the seat) | debts | wants |
|---|---|---|---|---|---|---|---|---|
| thorp | 1.3 [1-3] | 1.1 | 0.1 (0.0) | 0.2 (0.1) | 0.1 | 0.0 (0.0) | 0.0 | 0.0 |
| hamlet | 3.8 [1-7] | 3.6 | 0.1 (0.1) | 0.5 (0.1) | 1.4 | 0.1 (0.1) | 0.9 | 0.0 |
| village | 7.7 [2-14] | 7.6 | 0.0 (0.0) | 0.4 (0.1) | 2.0 | 0.6 (0.6) | 1.9 | 1.0 |
| town | 24.6 [10-36] | 24.6 | 0.8 (0.7) | 0.3 (0.1) | 7.8 | 1.3 (0.4) | 5.3 | 2.0 |
| city | 59.8 [27-78] | 59.8 | 3.6 (2.8) | 0.3 (0.3) | 21.5 | 0.6 (0.4) | 11.6 | 3.0 |
| metropolis | 83.7 [73-90] | 83.7 | 5.8 (4.8) | 0.3 (0.4) | 31.2 | 1.2 (0.7) | 17.0 | 3.6 |

A THORP CANNOT REACH TWO in most births: one person, one secret, and almost never a reason to distrust anyone, so it
holds what it can (one, sometimes two) and no rumor is made up to fill the count. From the hamlet up every tier holds
its count.

The tab today, at this release (no rumor ledger; the Realm's door closed): the maker's face prints "What <name> has
heard from the rest of the realm, true or not, as the news reaches it. Beside each telling, what the DM knows to be
true." and the closed door's mark; the player view and the shared page print the first sentence and the mark.

## UNIT 2, THE SET (red first)

- `src/domain/rumors/townRumors.js`: `townRumorsOf(settlement)`, one keyed set a town read at view time, memoised on the
  record; `rumorAdmitted` (the guard, every limit; every drawn rumor passes it); `deadWrongDrawOf` (the dead wrong
  targets, drawn from cold ties, powers cold to the seat's and those who came grown, reading no secret, debt or house of
  crime); `rumorFactsOf`. `src/domain/rumors/rumorsTuning.js`: `RUMORS_TUNING`.
- `tests/domain/rumors/townRumors.test.js`, 10 cases over 18 births (`rm-<tier>-<i>`, three a tier): RED at the base
  (the module absent), then 10 of 10 green. FOUR PLANTS, each in the code, each reds the test, each taken out and the
  file's sha256 shown equal: the seat's head let through as a false rumor's target; a violent matter let through for a
  rumor that accuses; the houses of crime with no kind and the entries holding `slave` let through; the dead wrong draw
  made to read the secrets.
- The tuning register walker (`tuningRegister.walker.test.js`) is red at the base on five counts (`ROOTS_TUNING`
  unregistered; bare decimals and named constants in `roots.js`, `personGrounds.js`, `listEntryGoods.js`,
  `printedFigures.js`, `publicProse.js`; the inventory not refrozen). Mine adds one row to the register (signed below)
  and one line to the inventory's red: `RUMORS_TUNING: measured, not in the inventory`. The inventory is refrozen by its
  ritual on the joined tree, not by this seat: FOR THE JOINER.

READINGS TAKEN (N-96 (b)), each the cheaper honest one:
1. "The powers' wants" is `economicState.factionWants` (goods; no power named on it): a want's rumor is true alone, its
   card the town's trade. A want whose goods are none, or hold an id with `slave` or `enslaved`, is no source.
2. "Who gains by a trouble" is read from the trouble's stored stakes (`stress.cast.stakes`, a power that gains), the
   stored fact that says so; the table of a house's trade against a trouble's kind is not built.
3. A trouble is a source where the voices count it known (`personGrounds.js :: STRESS_FAMILY`), less the change of
   faith (it would name a faith).
4. The violent matter (`crime.killing`) is told TRUE ALONE: no half right rumor sets it on a wrong house.
5. A person of a house the set never draws from is out of every rumor, as teller's place, subject or target.
6. A dead wrong rumor's note: "something" where the one named holds a secret or owes a debt, else "nothing".

## UNIT 3, THE WORDS AND THE TAB

- THE TABLE: `docs/chair/2026-12-13/nineteenth/rumors/R1-rumor-lines.tsv`, every line the owner reads; THE CONVERTER:
  `scripts/gen-rumor-lines.mjs` (a slot its pool does not hold, a short pool, a long dash or a line without its stop is
  refused; `--check` compares); THE DATA: `src/data/rumors/rumorLines.js`, GENERATED, 68 pools, 188 lines (19 rumor pools
  of five; where it is heard; tellers by the house's family; the nouns; the maker's labels). THE WORDS:
  `src/domain/rumors/rumorWords.js :: townRumorWordsOf`. A half right rumor is told in the true pool's words with its one
  wrong thing in place, so no kind shows in its words.
- THE TAB (`src/components/new/tabs/RumorsTab.jsx`): on the maker's own page alone (`includeGroundTruth`), one section
  above the realm's part, "Rumors in <name>", a card a rumor drawn as the tab's own card is (the telling; where it is
  heard; the fold "DM truth" holding the kind, what is so, and "<tab>: <name>" of the card that holds the matter). The
  realm's part stands below it. The tab's own sentence about the realm's news is gone from every face, and the DM's
  sentence beside it: the teaser holds the closed door's mark alone. The two lines `playerFilesAtRest` holds are
  unchanged letter for letter; the new import and the two new components stand at the file's end, so no cited line
  moves.
- THE TEST OF FACES, red first: `tests/components/rumorsTabFaces.test.jsx`, 3 cases, RED at the base's `RumorsTab.jsx`
  (3 of 3), green with mine. ONE PLANT (the section drawn on every face) reds the two readers' faces; taken out, the
  sha256 equal. `tests/domain/rumors/rumorWords.test.js`, 4 cases, green (words: no red first owed).
- Every security holder of the tab as at the base: `houseChosenClausesOnPlayersPage` green; `playerFilesAtRest` red on
  (f) alone, the base's.
- By name after the unit, against the base read in a scratch worktree: the reds that stand are the base's
  (`styleLaw` "a stranger" in the voices' lines; `sourceCitationIntegrity` two citations of another lane's STATE;
  `presumedThings` ARM 2 and `proseNumerics`, no row of mine; `tuningRegister`, as unit 2 says; `playerFilesAtRest` (f);
  `dossierWordsHold`) BUT ONE, which is mine and a kept stop: THE DEVICE CEILING, below. The style walker shows no count of
  mine; my lines were reworded until `presumedThings` ARM 1 named none of them, and until no sentence repeats on a tab.

THE KEPT STOP, RULED BY THE CHAIR AT 04:02 UTC: (b) in part, then (a). BUILT: the fold keeps no border and no ground of
its own, and its summary and body are set in the size of the "heard" line; the rumor's own card stays. RE-MEASURED:
look-city / owner / rumors: boxes 1 to 8, no size rise; look-thorp / owner / rumors: no rise. No size or box beyond the
ruling's foresight. The remaining rise STANDS FOR THE OWNER'S SIGNING, not re-recorded. As first sent at 03:49 UTC: `tests/design/dossierDeviceCeilings.test.jsx` (the dossier's devices only
ever fall) rises on the maker's Rumors tab: look-city / owner / rumors: boxes 1 to 16, sizes 2 to 3, new sizes under 12px
10; look-thorp / owner / rumors: boxes 1 to 2, sizes 2 to 3, new sizes under 12px 10. The cause: the ruled cards, drawn
as the tab's own card is (a box and a fold each). The readers' faces fall (players stamped at rest / rumors: boxes 1 to 0,
sizes 2 to 1, both towns). Not re-recorded.

OLD BESIDE NEW, every visible line changed (the owner's to strike):
- The Rumors teaser, every face: "What <name> has heard from the rest of the realm, true or not, as the news reaches it."
  CUT; on the maker's face also " Beside each telling, what the DM knows to be true." CUT. The mark stands alone.
- Added, the maker's face alone: the heading "Rumors in <name>"; each card's telling, where it is heard, the fold
  "DM truth" (as the tab's card has it), the kind ("True", "Half right", "False"), what is so, "<tab>: <name>". Every line
  is in the table; FOUR SAMPLE TOWNS follow at the close in `RUMORS.md`.

## N-112 POINT 1, BUILT (the chair's message of 03:35 UTC; the owner's word on repetition)

- THE CUT LEADS WITH WHAT FEW TOWNS HOLD: a place of the set tries, in a keyed order, a trouble and the power that gains
  by it, a cold power, a house of crime, a debt (`townRumors.js :: RARE_SOURCES`); then a cold tie and a want; a secret
  last. Each source keeps its share's cap, and the mix of the three kinds stands as ruled. So where the set is cut to
  its count the rare matters come first, and two towns of one size draw different sources in different orders.
- EVERY TELLING NAMES WHAT IS THE TOWN'S OWN: the 35 tellings of a house of crime, which named nothing, now name the
  place by its kind (`{where}`: the house where the rumor is heard, else the town by its name); every other pool
  already names a person, a power, a good or a house.
- WITHIN ONE TOWN NO TELLING AND NO HEARING PRINTS TWICE: a line already said in the town is passed for the pool's next.
  No repeat across towns is a defect, and nothing is built to avoid one.
- RED FIRST: two tests (`townRumors.test.js`, the cut's order; `rumorWords.test.js`, the town's own names) red before the
  change, green after; one plant (the old keyed order of sources) reds the first, taken out, the sha256 equal. The test
  of no repeat was green at the base's births and holds the guarantee now built.

## UNIT 4, THE WHISPER (after the chair named PEOPLE VOICES 2's close at 04:05 UTC)

- MERGED ONCE: `lane/people-voices-2-2026-12-14` at its named close `337d9c77847f` (`a7377ebaf6`), no conflict. The lane's
  remote tip stood one commit later (`c648ca694a`, its STATE's resume plan alone): not merged, as the chair named the
  close.
- THE BONDS through their one door (`bonds.js :: bondsOf`): an open bond between two of the roster is a source of the set
  (true talk alone; the tab's pool `true.bond`, five lines; its note `so.true.bond`).
- THE GROUND `whisper` (`src/domain/rumors/whisper.js :: whisperGroundOf`, added last to a person card's grounds in
  `cardsOf.js`): one of the town's rumors in one person's mouth, a dead wrong one worded as a suspicion or true talk of an
  open bond; never of its speaker; its speaker's reason a cold tie to one named, a power cold to theirs, or the rumor's
  place is the speaker's house; THE BAR HOLDS THE TOP ALONE (the head of each power of the seat holds none). A suspicion's
  quote carries the tab's own "what is so" in the liar's note's form ("In truth, ..."), on the maker's page alone, as the
  card already prints it; true talk of a bond none. The plan carries the note through its line (`voicePlan.js`, two lines
  changed in place). The caps stand; no reader's page gains a quote.
- THE LINES: `R2-whisper-lines.tsv` beside this file, 30 lines in 6 pools (the five small matters and the bond), four
  versions each, written into the voices' block by the voices' own converter (its list of tables gains this one), the
  ids banked by the door (+30).
- RED FIRST: `tests/domain/voices/voicesWhisper.test.js`, 5 cases, red at the base (no module), green after. ONE PLANT
  (the bar taken out) reds the bar's case; taken out, the sha256 equal.
- MEASURED over 56 births (`hxd-<village to metropolis>-<0..13>`): the ground on 203 of 2,435 person cards (0.083, one in
  twelve) at `whisperOdds` 0.35; a whisper is QUOTED on about one person quote in a hundred (1 of 110), since the plan
  ranks a card's grounds. NAMED, NOT BUILT: a lean to speak it first, as the hearth has; the owner's to ask.
- THE CHAIR'S CAUTION (04:05 UTC), the scan: 12 places in 11 of my lines set "the" before a house's slot (half.crime 5,
  heard 5, the two notes of a house of crime); each slot is now filled with its own article (`rumorWords.js ::
  houseNamed`) and the line holds none. No article or adjective stands before a power's slot in any line; the whisper's
  lines hold no power or house slot.
- By name after the unit: the voices' eleven files, the rumors' three, `voicesLines`, `cardBondOwnerOnly`,
  `stablePickIds`, `styleLaw`, `presumptionClasses`, `tabSentencesOnce` green but the base's reds (`voicePlan` V-4;
  `styleLaw` "a stranger"); `presumedThings` ARM 1 names one line of the merged lane ("There's no law worth the name
  here.", not mine) and ARM 2 is the base's. Four of my rumor lines that `presumptionClasses` caught were reworded.

## UNIT 5: MEASURED BY MESSAGE; A KEPT STOP TWICE OVER; NOT BUILT

## FOR THE OWNER'S SIGNING

- `RUMORS_TUNING` (new, draft): countByTier thorp 2, hamlet 3, village 4, town 6, city 8, metropolis 10 (default 4);
  kindWeights true 0.4, half 0.3, false 0.3; sourceShare 0.3; whisperOdds 0.35. Held by `tests/domain/rumors/townRumors.test.js`.
- HELD FIGURES, `tests/design/dossierDeviceCeilings.test.jsx`, as ruled at 04:02 UTC: look-city / owner / rumors boxes
  1 to 8 (one card a rumor); look-thorp / owner / rumors no rise. The readers' rows fall (boxes 1 to 0, sizes 2 to 1).
- `tests/ui/dossierWordsHold.test.jsx` (red at the base, 671 rows), its Rumors rows move by this unit: every reader's
  face 20 words to 2 (the sentence cut); the owner's face 30 to the rumors' words (thorp-0 33, hamlet-0 96, village-0
  123, and so on). Not re-recorded.

## SIGNED BY THE SEAT (N-96)

- `tests/lint/.tuning-register.json`: no row, then one DRAFT row for `src/domain/rumors/rumorsTuning.js#RUMORS_TUNING`
  (the table my unit adds; its units and note).
- `tests/lint/nameListColumns.walker.test.js` RULED: no row, then `RumorsTab.jsx :: words` ruled `card` (a list site my
  unit adds; its rows are cards with a fold).
- `tests/components/doorsCuresTeasers.test.jsx`, the three Rumors rows: the words pinned (the sentence, and on the
  owner's row the DM's sentence) re-aimed to none, the mark alone (N-110 point 5 (b)); its two unused constants out.
- `tests/data/voicesLines.test.js`: the said lines 818 to 848 and their ids 818 to 848 (+30, the whisper's lines), the
  pools 152 to 158 (+6).
- `tests/lint/stablePickIds.baseline.json`: +30 ids, banked by the door (`scripts/stable-pick-ids-door.mjs --write`).
- `docs/chair/2026-12-13/nineteenth/people-voices/convert-person-lines.mjs`: its list of tables gains `R2-whisper-lines.tsv`.
- `tests/lint/.tuning-register.json`, the RUMORS_TUNING row: one unit more (`whisperOdds`) and its figure in the note.
- `tests/components/dossierDepthTabs.test.jsx`, the Rumors teaser case: the sentence and the DM's sentence it pinned
  re-aimed to the teaser holding the mark alone on every face.

## THE CLOSE

- `RUMORS.md` beside this file, FOR THE OWNER: the tuning values old beside new; every line of every pool (the tab's and
  the whisper's four versions); four sample towns with every rumor, its kind, what is so and its card; six cards that
  whisper; every visible line changed, old beside new; FOR THE JOINER; what was not built, by name.
- At the close the crime nouns were made one trade each ("the trade in stolen goods", "the trade in protection", "the
  traffic underground") and the house of crime's notes reworded ("The town holds <house>."), so no verb agrees with a
  house's name; one half right crime line reworded ("is run from"). The table holds the words as they stand.
- HOW THE CUT ORDERS THEM (N-112 point 1 (e)): each place of the set, in a keyed order of kinds held to the mix, tries a
  trouble and who gains, a cold power, a house of crime and a debt first (keyed among them), then a cold tie, a want and
  an open bond, a secret last; each source capped at its share.
- By name at the close: the rumors' three tests, the faces, the whisper, `presumptionClasses`, `styleLaw`,
  `tabSentencesOnce`: 64 of 64 green.

## RESUME PLAN

Every ruled unit is built. A successor starts from this STATE alone:
1. Fetch the record; read the chair's entries newer than 04:30 UTC on 2026-12-14 naming RUMORS 1 and build what they rule.
2. THE LIFTING is the chair's to rule after the veil stands (N-108 point 2 (i)); its measure went by message at 03:59 UTC.
   Built only on the chair's word: a told-list keyed on the matter, the two strings on the share's projection, a guard
   refusing the four withheld kinds, a test of faces.
3. Named, not built (in `RUMORS.md`): a printed chapter; the whisper's "speak it first" lean; the house's trade against a
   trouble's kind; a filter of places named for a trade's person.
4. The samples are made again by `src/domain/rumors/rumorWords.js :: townRumorWordsOf` over births `hxd-<tier>-<i>`.
