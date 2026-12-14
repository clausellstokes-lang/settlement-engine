# PEOPLE VOICES 1: STATE

Seat: PEOPLE VOICES 1, a builder seat of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB). Lane:
`lane/people-voices-2026-12-13`, cut at the fifth join's tip `739d33936a9d26600a18f8fdbccc1af6ecf67aa5`.

## FOR THE JOINER

- Commit 1, `9d1c9ad04a884ac7c514b3f616a8b89dcfb62657`: the merge of `lane/tabs-build-2026-12-13` at
  `24ade437cb5b8ae2c0528929d21be0539f32df2a` (the joiner's merge 9), clean. The lanes met in five files:
  `src/components/dossier/DossierSearchResults.jsx`, `src/components/new/tabs/EconomicsTab.jsx`,
  `src/components/new/tabs/RumorsTab.jsx`, `src/components/new/tabs/WarTab.jsx`,
  `tests/components/dossierDepthTabs.test.jsx`.
- The lane's tip: the last push named in the log below.

## THE BASE (STEP 1, 23:46 UTC)

npm ci exit 0. Push gates at `9d1c9ad0`: type ratchet 167 of 167; domain strict 1113 of 1113; lint 0 errors, 40
warnings. The voices' tests by name, 12 files (cardWordsMore, powerCardIdRoads, powerCardKeyStable, voicePlan,
voicesIneligible, voicesLiarKind, voicesNoLineLimit, voicesRuinFilter, voicesRulesHeld, data/voicesLines,
security/voicesVeil, components/voicesShareSilent): 11 green, 1 red, 193 of 194 tests. THE RED, CLASSED THE BASE'S OWN
(red the same at `739d33936a9d` run alone in a scratch worktree, 122 of 123): `tests/domain/voices/voicePlan.test.js`,
"dp-metropolis-10: the liar speaks an office line: expected LIE.front.other.1". Not cured; made no worse.

## UNIT 1: THE MEASURE (23:51 UTC)

The set: 150 towns born by the lane's own tools (`generateSettlementPipeline(birthConfig({ settType, tradeRouteAccess
}))`), seeds `pv-<tier>-<0..29>`, 30 a tier of thorp, hamlet, village, town and city, the routes cycled road, river,
port, isolated, crossroads. A card is a LAWFUL person card (`cardsOf.js :: isLawfulSpeaker`).

### (1) The grounds by count

| tier | cards | 1 debt | 2 of head | 3 of members | 4 tie | 5 self | 6 ruler | 7 favour | 8 own power | 9 economy | 10 stressor | 11 roots | 12 memory | none of 1-4, 6-8, 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| thorp | 32 | 3 | 2 | 2 | 6 | 32 | 0 | 0 | 32 | 32 | 9 | 32 | 12 | 0 |
| hamlet | 82 | 15 | 31 | 16 | 69 | 82 | 36 | 2 | 65 | 82 | 23 | 82 | 49 | 0 |
| village | 234 | 73 | 139 | 35 | 223 | 234 | 174 | 74 | 205 | 234 | 49 | 232 | 99 | 0 |
| town | 690 | 247 | 573 | 79 | 613 | 690 | 630 | 261 | 670 | 690 | 103 | 684 | 393 | 0 |
| city | 1588 | 478 | 1363 | 144 | 1445 | 1588 | 1528 | 657 | 1520 | 1588 | 678 | 1571 | 868 | 0 |

Every card has at least one ground beyond the self and the economy. A thorp's few speakers are all of the seat's inner
circle, so none speaks of the ruler there.

### (2) The facts behind each ground

| ground | stored fields read | door |
|---|---|---|
| 1 debt | `relationships[]` of type `debtor_creditor`: `from` the debtor, `to` the creditor (`goalFamilies.js :: TIE_TYPE_TO_GOAL_SUBKIND`, the record's own reading) | the ground's own eligibility; the other's name by the slot |
| 2, 3 head and members | `npcs[].memberships[]` (power, rank); `membership.js` | the same |
| 4 tie | `relationships[]` by `type`, grouped: ally (ally, respect, patron_client), rival (rival, enemy, political), mentor (mentor_student) | the same |
| 5 self | `personality.dominant`, `.flaw`, `.modifier` through `PERSONALITY_CLUSTER_OF`; `goal.intent.short.family` | the same |
| 6 ruler | the seat card's stored state (the four the power's pools know: secure, doubted, contested, captured); not for the seat's head or inner circle (rank 1 or 2 in the seat) | the same |
| 7 favour | `powerStructure.factionRelationships[]` holding the seat and the speaker's own first power: types dependent, symbiotic, subordinate (close), competitive, tense (cold); none said where none is stored | the same |
| 8 own power | `powerStructure.factions[].powerLabel`: Dominant, Strong (high); Significant (middle); Minor, Suppressed (low) | the same |
| 9 economy | `economicState.prosperity`: Prosperous, Comfortable (good); Moderate (middling); Struggling, Poor (hard) | the same |
| 10 stressor | `stress[].type` (the crisis kinds); "touches the speaker's own house" read as the house's family against the kind (a famine and the grain and field houses; a sickness and care) | the door's own crisis atoms |
| 11 roots | way (A), below | none owed |
| 12 memory | `history.eventsTimeline[]` (`type`, `name`, `yearsAgo`) against the speaker's age band and roots | none owed |

NO NEW NEEDS WORD IS OWED: every ground is decided by the plan from the record before a line is asked, and a line's
nouns are still declared through the one door as today.

### (3) The families

- Temperament, six: DRIVE (greed, hunger_for_status), WARY (fear, caution, forbidden_patron), STEADY (duty, mastery),
  WARM (kindness), FIRM (conviction, sway), HOT (grudge, impulse).
- Want, four: STANDING (RANK, POWER), TRADE (INSTITUTION, SUPPLY), PEOPLE (TIES, ALLEGIANCE), SELF (PERSONALITY,
  UNCANNY).
- Stress kinds, five: SICKNESS (plague_onset), HUNGER (famine), MONEY (indebted), FIGHTING (wartime, under_siege,
  insurgency, slave_revolt, occupied), UNSETTLED (succession_void, politically_fractured, mass_migration,
  religious_conversion). Recently_betrayed and infiltrated are no subject (what the town does not know is not said).
- Tie kinds: ally, rival, mentor; the debt is ground 1; family and lover are unreachable at birth.

### (4) The pools (each five lines, four versions)

`person.debt.creditor`, `person.debt.debtor`, `person.member.head`, `person.head.member`, `person.tie.{ally,rival,mentor}`,
`person.self.{drive,wary,steady,warm,firm,hot}`, `person.want.{standing,trade,people,self}`, `person.ruler.{secure,doubted,contested,captured}`,
`person.favour.{close,cold}`, `person.standing.{high,middle,low}`, `person.economy.{good,middling,hard}`,
`person.stress.{sickness,hunger,money,fighting,unsettled}`, `person.roots.{old-family,born-here,came-child,founding}`,
`person.roots.came.{work,fresh-start,after-someone,posted,trouble}`, `person.roots.missing-home`,
`person.memory.{seen,told,town}`: 48 pools, 240 lines, 960 versions. Today's pools of a person's card (the house's
pools and `person.powerface`) stay whole as the card's thirteenth ground, its work.

### (5) The plan's change

A person's card carries its GROUNDS, each a pool with its fill, read from the record (`domain/voices/personGrounds.js`).
After the speaker (the card's own person, as today) the plan picks ONE GROUND: of the grounds with a free line the person
can say, first those no card on the page has spoken on and whose tie no card has spoken of, ranked on the town's key and
the card's id; then the line is drawn from that ground's pool through the door, as every line. The other person fills
`{other}` through one name door (`personGrounds.js :: spokenNameOf`). The tuning does not move.

### (6) What moves

No birth moves (view time, nothing stored). Moves: which line a person's card speaks, so any test that pins a person
card's line id; named as they red.

### (7) The reader's page

`tests/components/voicesShareSilent.test.jsx` and `tests/security/voicesVeil.test.js`: green at the base.

### (8) Roots, held by way (A)

Way (A) keeps the guarantee: one keyed function over the whole town (`domain/voices/roots.js :: rootsOf`) from facts
fixed at birth (age, tier, route, each person's age band, name and powers); the family draws once on the town's key and
the family's name, so the same person always has the same roots and kin agree; no birth moves and nothing is stored. Way
(B) would move every birth and store a new shape: not needed, not built.

THE MIX (share of lawful cards, per cent):

| | cards | old family | born here | came as a child | came with the founding | came grown | none told (past is a secret) |
|---|---|---|---|---|---|---|---|
| thorp | 32 | 53 | 22 | 0 | 19 | 6 | 0 |
| hamlet | 82 | 18 | 41 | 0 | 20 | 21 | 0 |
| village | 234 | 32 | 32 | 1 | 8 | 26 | 1 |
| town | 690 | 29 | 30 | 3 | 3 | 34 | 1 |
| city | 1588 | 28 | 25 | 6 | 0 | 41 | 1 |
| road | 511 | 28 | 25 | 5 | 3 | 38 | 1 |
| river | 476 | 21 | 27 | 4 | 1 | 46 | 0 |
| port | 517 | 24 | 27 | 4 | 1 | 43 | 1 |
| isolated | 521 | 50 | 39 | 1 | 4 | 4 | 2 |
| crossroads | 601 | 21 | 20 | 6 | 1 | 50 | 1 |
| town under 50 years | 61 | 0 | 25 | 0 | 56 | 20 | 0 |
| 50 to 149 years | 692 | 27 | 31 | 3 | 4 | 36 | 0 |
| 150 years and over | 1873 | 30 | 26 | 5 | 0 | 38 | 1 |

The tuning (the owner's to sign, `roots.js :: ROOTS_TUNING`): families that came, by tier, thorp 10, hamlet 15, village
25, town 40, city 55, metropolis 65 per cent; by route, isolated times 0.1, crossroads and port 1.25, river 1.1; of those
who stayed, half old family where the town is fifty years or more; a noble power's bearers 85 per cent old family; why
one came: work 35, a fresh start 25, after someone 15, posted 15 (only one whose power posts people), trouble 10.

### (10) The roots as one line of a person's card

Where: on the card's face, straight above its quote, on the owner's page alone (the same audience gate as the quote;
the function rides the quote's own lazy import, so the first paint carries nothing more). Wordings, two or three a kind
(`roots.js :: ROOTS_WORDINGS`): "Of an old family here." / "Family here for generations." / "Old family in the
place."; "Born here." / "Born and raised here." / "Local born."; "Came here as a child, six years ago." / "Brought here
young, six years ago." / "Grew up here; came as a child."; "Came with the founding, forty years ago." / "One of the first
settlers, forty years ago." / "Here since the founding."; "Came by the river for work, fourteen years ago." / "Arrived
by the river fourteen years ago, for work.". The years: drawn once a family, at least one, at most the town's years and
at most the eldest's lower year less sixteen; a member is "came grown" only where their own lower year less the years is
sixteen or more, else "came as a child", else born here.

THE PRINTED DOSSIER: NAMED, NOT BUILT. Its quotes reach the render worker as plain data built on the caller's thread
(`printedQuotesOf`); the line would need a second carrier and a row in the worker, more than one line.

SIX SAMPLE CARDS:

| town | person | age | the line |
|---|---|---|---|
| pv-village-3 (190 years, isolated) | Chandrasekhar Bakshi, the master of the hunt | late twenties | Of an old family here. |
| pv-village-3 | Satyajit Bajaj, the priest | mid-thirties | Born and raised here. |
| pv-town-1 (79 years, river) | Oleg Tarasov, the mine captain | early fifties | Came by the river for work, fourteen years ago. |
| pv-town-1 | Slavica Saveliev, the smelt master | early twenties | Came here as a child, six years ago. |
| pv-city-2 (382 years, port) | Euphrosyne Kataphloron, the senior guild master | early fifties | Came by sea for a fresh start, eleven years ago. |
| pv-city-2 | Sebastiane Mosele, the lady | late fifties | Of an old family here. |

### (9) Memory

| | towns | with an event in a living person's years | people | could say "I remember" |
|---|---|---|---|---|
| thorp | 30 | 12 | 32 | 12 |
| hamlet | 30 | 25 | 82 | 49 |
| village | 30 | 27 | 234 | 99 |
| town | 30 | 28 | 690 | 393 |
| city | 30 | 27 | 1588 | 868 |

Event kinds spoken aloud: economic, demographic, religious, political, disaster, exile_return. NO SUBJECT:
occupation_infiltration (a hidden hand), magical (left to the arcane tension's own lines).

## UNITS 2 AND 3, AND THE FIRST GROUNDS' LINES (00:40 UTC)

- UNIT 2, the plan's change: `src/domain/voices/personGrounds.js` (a person card's grounds, each a pool with its fill,
  from the record; THE ONE NAME DOOR of the voices, `spokenNameOf`), `cardsOf.js` (a person card carries its grounds;
  a card of no house speaks where the record gives it a ground), `voicePlan.js` (the card picks ONE ground: of the
  grounds with a free admitted line, first those no card of the page has spoken on, ranked on the town's key and the
  card's id; a tie spoken of once a page; missing home once a page). POOL NAMES: `person.<ground>-<family>` (the
  data's id form `SAID.<kind>.<state>.<n>` holds one state word).
- UNIT 3, the card's roots line: `CardVoice.jsx :: CardRoots` (the owner's audience alone; through the quote's own lazy
  module, `voicePlan.js` re-exports `rootsLineOf`), on the live card (`npcComponents.jsx`, both sites, straight above
  the quote) and on its proving twin (`organic/proving/PeopleRoll.jsx`, whose guard holds the twin to the live card).
- THE LINES: `P1-person-lines.tsv` beside this file, written into `src/data/voices/saidLines.js` by
  `convert-person-lines.mjs` beside it (each version's nouns declared by the generator's own reader): ROOTS 50 lines in
  10 pools, MEMORY 15 in 3. No version names a registered thing.
- TESTS, red first at `e4616ec179a7` (scratch worktree), green after: `tests/domain/voices/voicesPersonGrounds.test.js`,
  `tests/components/cardRootsOwnerOnly.test.jsx` (THE READER'S PAGE: no roots line under a reader's audience or none).
- RUNS at the commit: the voices' 15 files by name 205 of 206 (the base's red alone); `stablePickIds.walker`,
  `voicesLinesImporters`, `presumptionClasses.walker`, `voicesOnlyInTheSlot`, `CardVoice`, `cardVoiceSites`,
  `cardVoiceSession`, `cardVoiceSessionPlan`, `voicesFollowRiteEdit`, `pdf/cardVoicePdf`, `pdf/cardVoicePdfSample`,
  `security/voicesVeil` green. CLASSED, NOT MINE: `negativeAssertionAnchor.walker` (its rows are the base's and the
  tabs' lane's files; my one bare negative anchored); `ui/peopleRollProves` one case, "the live card reads the store's
  town: expected 0" (red the same at `e4616ec179a7`, where no card code of mine stands: the base's own).

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/data/voicesLines.test.js` | 328 lines in 54 pools | 393 in 67 (`+ 65`, `54 + 13`) | the 65 rows of roots and memory this unit adds |
| `tests/lint/stablePickIds.baseline.json` | | 65 ids added by the door | the same 65 rows, banked by `scripts/stable-pick-ids-door.mjs --write` (+65, 0 retired, 0 re-worded) |
| `tests/domain/voices/voicePlan.test.js` V-9 (4) | the person card's line pinned to `inn-ordinary.9` | the card's pools hold the inn pool; the line pinned where the card speaks on its trade | a person card now picks one of its grounds (N-96 point 2 (a): a pin re-aimed) |
| `tests/domain/voices/voicesNoLineLimit.test.js` | 4 towns | 5, C's `dp-city-32` added; the floor of four unchanged | a person card passes to another ground where its trade's line is taken, so fewer cards are passed over (N-96 point 2 (b): the cheaper of two honest cures; the floor not lowered) |

## FOR THE OWNER'S SIGNING

- `roots.js :: ROOTS_TUNING`, new tuning values (the mix above).

## LOG

- 23:45 UTC `9d1c9ad0` merge 9's lanes, pushed alone.
- 23:53 UTC `e2bdda29` unit 1; 23:58 UTC `e4616ec1` roots.js strict-clean (the first push's hook refused six strict errors).

## RESUME PLAN

Unit 2 (the plan's change, red first), unit 3 (the card's roots line, red first, one test that no reader's page prints
it), then the lines ground by ground. See the start file on the record.
