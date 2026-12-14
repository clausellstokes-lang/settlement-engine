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

## FOR THE OWNER'S SIGNING

- `RUMORS_TUNING` (new, draft): countByTier thorp 2, hamlet 3, village 4, town 6, city 8, metropolis 10 (default 4);
  kindWeights true 0.4, half 0.3, false 0.3; sourceShare 0.3. Held by `tests/domain/rumors/townRumors.test.js`.

## SIGNED BY THE SEAT (N-96)

- `tests/lint/.tuning-register.json`: no row, then one DRAFT row for `src/domain/rumors/rumorsTuning.js#RUMORS_TUNING`
  (the table my unit adds; its units and note).

## RESUME PLAN

Unit 3 (the words and the tab), 4 (the whisper, after PEOPLE VOICES 2's close is named),
5 (the lifting's measure, by message), then the close, as the start file lists them.
