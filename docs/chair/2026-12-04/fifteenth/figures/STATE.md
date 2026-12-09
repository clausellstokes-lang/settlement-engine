# FIGURES: state (lane/figures-2026-12-05, from e32398b093)

The seat FIGURES 2 took the lane over at ecd1c64994d7 on 2026-12-05 (the predecessor's scratch is lost). CONFIRMED means
executed in this seat; UNVERIFIED otherwise. Every gate below was read through `sh scripts/gate-tail.sh`.

## FIGURES 15: UNIT 7d (i) AMENDED AGAIN (NO TWO THINGS HOLD ONE IDENTIFIER; NO SENDER REPEATS AN IDENTITY), from b7eabc449a on 2026-12-09 (opened 04:10 UTC)
HEAD taken: `git rev-parse HEAD` = b7eabc449a9873bd20280c8b1081e28db68ad50e (fast-forwarded from f1c9f785c9 to the expected tip).
THE GUARANTEE (the reader FIGURES CHECK 14's word FC AMEND, taken and split by the chair): (A) at the mint, whatever identity
a creating act carries, no two things in one record ever hold one identifier, in each of the four families and across them,
both tiers, including when one identity arrives twice; so no setting the owner made for one thing comes to apply to another
thing the record holds, on the record or on any served copy. (B) at the senders, on every road of the product that sends a
creating act, no two creating acts sent to one record carry one identity; with G1 this holds "an identifier the record once
gave is never given to another thing" across an undo, a revert and a removal on every product road. (C) every arm says in
its title what it reads. What stands keeps standing: G1, G4, G6, D4. The particulars of the reader's find reach this seat by
message only and go in no pushed file (rule 13).

### THE MEASURE (written 2026-12-09 04:15 UTC, by reading on this tip; UNVERIFIED until an arm below names its run)
(m1) Every sender of a creating act (adding a person, a power with its founder, a house; an assignment that creates a card):
| sender | where its identity is made, and when | what keeps it | can one identity go out for two acts |
|---|---|---|---|
| the composer, a fresh composition | `eventComposer/buildEvent.js :: mintComposeEventId`, once per composition; re-made after an apply that lands or queues, after add-to-batch, on a change of verb, on stopping an edit | the composer's own form state | no, by reading |
| the composer, an intention opened for edit (a queued act in a world on the clock) | the queued act's own identity is seeded into the form (`applyComposerIntent.js`), so the in-place update keeps it (the queue's entry is replaced, one act) | the form state, while editing | YES, by reading: when the in-place update does not land, edit mode ends but the seeded identity stays in the form, so the next send is a second act under the queued act's identity; and add-to-batch while editing stages a second act under it |
| the composer's batch | each staged act carries the identity it was staged with | the staged list, cleared when the batch commits | only through the edit road above, by reading |
| the queue of intentions | each queued act keeps the identity it was sent with; the drain applies it once | the campaign's queue | no, by reading (it repeats only what the composer sent it) |
| the assistant's command road | an op's params are spread into the event (`domain/intent/applyDispatch.js`) and an `id` among them is kept as authored (`canonEventApply.js`); otherwise the identity is derived from the command's identity (the interpretation, the proposal's index, the save's revision) | the command envelope; the session's journal replays a command already run instead of running it again | YES, by reading: two ops whose params carry one `id` are two acts under one identity. The same command run twice is one act (the journal replays it; a moved revision makes it stale) |
| other senders of the four types | none found: the deity helpers send other types; the projection that sends an add without an identity is imported by nothing (FIGURES 14) | | |
(m2) What reads a sent act's identity afterwards: the store's undo (the log entry's event identity, and the `createdByEventId` of
what the act made); the composer's staleness key over its preview (a new identity makes a preview stale, which is right for a new
act); the queue finds an intention by its own `queueId`, never by the act's identity; the command journal keys on the command's
identity, not the event's. A fresh identity at the send breaks none of these and stores nothing new (it lives in the composer's
form state, or is derived from the command).
(m3) Where the mint sees the identifiers the record holds: `mutateEntities.js` receives the whole record at each of the four
mints (`addInstitution`, `addNpc`, `foundingMemberFor`, `assignNpcMutation`): its people (`npcs`, living, dead and dropped from
office alike), its houses (`institutions`, a removed house keeps its row), and its powers (`powerStructure.factions`, `factions`).
A row dropped from the record is not seen (that is (B)'s ground, as the chair ruled).
(m4) In the chair's letter, not here (measure only).
(m5) Yes: the repository runs the real read's own text without the hosted database (`@electric-sql/pglite`, the migrations'
net-current functions, as `tests/security/*.pglite.test.js` do). The served-copies arms read through it: the real read's
per-person splice and its sanitizer, run in PGlite on the record, then the client's own fetch over what it returns.

### THE CURE AT THE MINT, PART (A) (written 2026-12-09 04:33 UTC)
`src/domain/events/mutateEntities.js :: actIdFor(s, event, kind, role, list)`: the identifier is made from the act's identity
and role as before (`<kind>.e<hash>`); where a thing the record holds (a person, a house or a power, read by `heldIdsOf`) already
holds it, the next free one is made from the same identity and role with a count beside them (`|2`, `|3`, ...), by the same rule
at every replay. It carries nothing typed and stores nothing. The four mints pass the record. The hash is unchanged (`actHash`), so
every identifier an act with an unrepeated identity received at b7eabc449a it receives again. The power row's own identifier
stays excepted; the stored share-time address is not touched.

### THE READER'S TABLE (every test this seat added or edited; `tests/security/addedThingIdentifier.test.js`; base b7eabc449a)
| test | the guarantee before | the guarantee after | base | tip | word |
|---|---|---|---|---|---|
| ARM (3) ON THE RECORD (the store's own act road) (added) | (none: the lane's arms sent fresh identities only) | two creating acts that carry one identity, sent through the store's own act road, make things of which no two hold one identifier, and the first keeps its identifier; for a person, a power's founder, the card an assignment creates and a house, and across the four families (one identity carried by an act of every family, twice, into one record); 2 tiers; beside a control of two identities | red (every one-identity row; controls clean) | green | CONFIRMED |
| ARM (3) ON THE SERVED COPIES (the real read's own text run in PGlite, then the product's own fetch) (added) | (none) | a setting the owner made for the first of two things sent under one identity (a person's own reveal; a house's description hidden) changes nothing the gallery read or the players' link shows of the second; 4 families, 2 tiers; beside a control | red (on both served copies, the link included) | green | CONFIRMED |
| FIGURES 14's ON THE SERVED COPIES (edited: its read) | "...changes nothing either served copy (the gallery read and the players' link, through the product's own fetch with the database answered in memory) shows of the thing added after..." | the same words, the served copies now read as the real read serves them: the migrations' own net-current functions (the sanitizer, the full projection, the per-person splice and the served setting) run in PGlite on the record and the setting, then the product's own fetch over their answer. Title: "ON THE SERVED COPIES (the real read's own text run in PGlite, then the product's own fetch): ..." | | green | CONFIRMED |
| the other eight tests of the file (D1, D3, G1 ON THE RECORD, G4, G6 and D4 A REPLAY) | unchanged, word for word | unchanged | | 8 of 8 green | CONFIRMED |
No arm pinned an identifier's exact text, so none was re-aimed. The helpers `shown`, `written` and `settingFor` moved from the
FIGURES 14 block to the file's scope, unchanged, so arm (3) reads with them.
- Plants (each against the file run whole, then restored; the mint's sha256 c7c232724476474d... equal after each): #182, the
  mint's check of the identifiers the record holds taken out: arm (3) ON THE RECORD and ON THE SERVED COPIES red, the rest green.
  #179 again (the count put back): FIGURES 14's ON THE RECORD and ON THE SERVED COPIES red, as its table says. #180 again (the
  identity made unrepeatable): A REPLAY red. #181 again (the house's identifier put back to its name): the D1 arm and ON THE
  RECORD red. CONFIRMED. The next free plant is #183.

### WHAT MOVED
No golden, fixture, census figure or stored reference figure: an identifier moves only where a record already holds the one the
act's identity gives, which no fixture or golden drives (FIGURES 14's search: none drives an add or an assign event). One test
file edited, none added (the census's file count unchanged). The push hook's three gates are read at the push below.
NOT RUN by this seat (context): the 65 test files that read `mutateEntities.js`, by name, as FIGURES 14 ran them. Owed.

### PART (B), THE SENDERS: NOT BUILT (FIGURES 15 STOP B: this seat's context will not carry it)
The finding, for the next seat, as a guarantee: on every product road that sends a creating act, no two creating acts sent to one
record carry one identity. The rows of (m1) that repeat, each a file no other lane of tonight has changed since the join (checked
against the five lanes of the prompt):
| file | sender's row of (m1) | the guarantee in one sentence |
|---|---|---|
| `src/components/settlement/EventComposer.jsx` | the composer, an intention opened for edit | when the in-place update of a queued intention does not land, and when an act is added to the batch while an intention is open for edit, the act sent takes a fresh identity, never the queued intention's |
| `src/domain/intent/applyDispatch.js` | the assistant's command road | an op's params never supply the event's identity; it is derived from the command's identity, which differs for every proposal |
Arm (4) owed: each road above sends twice and two identities go out (red at this tip by the reader's probe, green after), and a
command run twice is one act (a guard), with a plant each.

### WHAT IS NOT GUARANTEED (in plain words)
At the mint: an act built by hand that repeats, after an undo, a revert or a removal, the identity of an act whose thing the
record no longer holds gets that thing's identifier again (the mint stores nothing and cannot tell it from a replay, as ruled).
Until part (B) is built, two product roads can send such an act: the composer's intention opened for edit, and the assistant's op
whose params carry an identity. Living things never share an identifier (A) on any road.

### FIGURES 15 STOP B (closed 2026-12-09 04:40 UTC)
Part (A) is built at d7765a239a (the mint's cure, arm (3), the served-copies arms through the real read, this section), pushed
with the hook's three gates green (`typecheck:ratchet` 167 against 167, `typecheck:domain:strict` 1,113 against 1,113, `lint`
0 errors). Part (B), the senders, is not built: its table above moves it to the next seat; this lane holds the release until
it is built and read. Plants used: #182; the next free is #183.

## FIGURES 14: UNIT 7d (i) AMENDED (AN IDENTIFIER ONCE GIVEN IS NEVER GIVEN AGAIN), from 73287b047d on 2026-12-09 (opened 02:25 UTC)
HEAD taken: `git rev-parse HEAD` = 73287b047d0c5b4bae37ac90ad66091aaa37fc40 (fast-forwarded from f1c9f785c9 to the expected tip).
THE GUARANTEE (the reader's, taken by the chair): an identifier the record once gave to an added thing is never given to another
thing, across an undo, a revert or a removal; so nothing stored under it, in the record or outside it, comes to apply to another
thing without the owner's act. D1, D3 and D4 keep standing. The particulars of the reader's find reached this seat by its prompt
and go in no pushed file (rule 13).

### THE MEASURE (written 2026-12-09 02:29 UTC, by reading on this tip; CONFIRMED where a run is named, else UNVERIFIED)
| family | where it is minted | the creating act's identity at the mint | a replay supplies the same one (D4) |
|---|---|---|---|
| an added person | `src/domain/events/mutateEntities.js :: addNpc` (ADD_NPC) | the event's own `id` (already passed to `createNpc` as `_idSeed`, unread while an `id` is given) | yes: the log keeps each event whole, with its `id` |
| a power's founder | `:: foundingMemberFor`, called by `addFaction` (ADD_FACTION) | the same event's `id`, role `founder` (the power row itself is excepted) | yes |
| the card an assignment creates | `:: assignNpcMutation` (ASSIGN_NPC_TO_ROLE, when the target is no card) | the event's `id`, role `card` | yes |
| an added house | `:: addInstitution` (ADD_INSTITUTION, when no house of that name is there) | the event's `id` | yes |
- Where an event's `id` comes from, every product road that reaches these four: the composer mints `ev_<clock>_<random>` once per
  composition and again after each apply (`eventComposer/buildEvent.js :: mintComposeEventId`); a staged batch carries each
  event's own; a queued event in a bound campaign keeps its own; the canon command road keeps an authored `id` and derives a
  missing one from the command's own identity hash (`application/commands/adapters/canonEventApply.js`); the table road cannot
  author these types (`store/settlementPendingEditWriters.js`, its authorable set). None carries the typed name in its form.
  The one caller found that sends an add with no `id` is `src/domain/counterfactual.js` (a projection, not stored); nothing in
  `src/` imports it. The store's undo scrubs no record for an entry with no event `id`. So no creating act of the record lacks an identity:
  no stop on that ground.
- What reads an identifier's shape: `src/domain/explanation.js :: inferTypeFromId` (the prefixes `npc.` and `institution.`; the
  cure keeps both); the veil's address grammar (`display/galleryVeil.js :: parseVeilAddress`: an id may hold `:` only in a
  field address, read by its last segment; the cure's identifier holds none); `display/publicSafe.js :: galleryMemberKey` (the
  row's own `id` when it has one). No sort or pattern reads the ordinal part: a search for the ordinal's form in `src/` and
  `tests/` finds the minting function only.
- Tests and fixtures that pin an ordinal identifier of the unit: none (the same search). No golden or fixture drives an add or
  an assign event (FIGURES 13's gate, retaken by search here).
- The form, by the prompt's ruling: `<kind>.e<hash>`, the hash of the act's own `id` with its role (two independent 32-bit
  sums, the kind and role in the input), so the identifier depends on nothing the record holds and on nothing typed. Nothing new
  is stored. An add that reaches the mint with no `id` (no product road, above) keeps the count form, which holds no typed name.

### THE CURE (written 2026-12-09 02:47 UTC)
`src/domain/events/mutateEntities.js :: actIdFor(event, kind, role, list)`: the identifier is `<kind>.e<hash>`, the hash of the
kind, the role (`house`, `person`, `founder`, `card`) and the event's own `id`, as two independent 32-bit sums. `addInstitution`,
`addNpc`, `foundingMemberFor` and `assignNpcMutation` take it in place of the count. `ordinalIdFor` stays, only for an act with
no `id` (no product road sends one: the measure). The prefixes `npc.` and `institution.` are kept. Nothing new is stored; no
stored value is read differently; the power row's own identifier is excepted as ruled and untouched; the stored share-time
address is not touched (unit 7d (ii) withdrawn).

### THE READER'S TABLE (every test this seat added or edited; `tests/security/addedThingIdentifier.test.js`; base 73287b047d)
| test | the guarantee before | the guarantee after | base | tip | word |
|---|---|---|---|---|---|
| ON THE RECORD (added) | (none: no arm read the undo road) | an identifier the record once gave to an added thing is not given to the thing an owner's later act adds, under the same name or another, after an undo of the add (as the store undoes it), a revert to a snapshot taken before it, or a removal that drops the row; for a person, a power's founder, the card an assignment creates and a house; an act that makes no row gives no identifier; 2 tiers | red | green | CONFIRMED |
| ON THE SERVED COPIES (added) | (none) | a setting the owner made for the first thing (a person's own reveal; a house's description hidden), which changes what a served copy shows of it, changes nothing either served copy (the gallery read and the players' link, through the product's own fetch with the database answered in memory) shows of the thing added after the first left the record by any of the three roads; four families, 2 tiers | red | green | CONFIRMED |
| A REPLAY (added) | (none: the reader's D4 was its own probe) | the same chain of acts (one of each family) replayed from the birth gives the same identifiers; the birth is unchanged; a later act finds each thing by its identifier | green (a guard) | green | CONFIRMED |
| the file's header (edited) | "takes an identifier that holds no part of what was typed: an ordinal within its record" | "takes an identifier that holds no part of what was typed, made from the creating act's own identity" | | | words only |
| the five arms of FIGURES 13 (D1, D3) | unchanged, word for word | unchanged | arm 1 red, 2 to 5 green at 4515e8934 (FIGURES 13) | 5 of 5 green | CONFIRMED |
No arm of the file pinned the ordinal's shape, so none was re-aimed; the two count checks of the predecessors' arms are untouched.
- Plants (each run against the file, then restored; the planted file's sha256 equal after each): #179, the count put back in
  `actIdFor`: ON THE RECORD and ON THE SERVED COPIES red, the rest green. #180, the identity made unrepeatable: A REPLAY red.
  #181, FIGURES 13's #178 re-aimed at the new mint (the house's identifier put back to its name): the D1 arm and ON THE RECORD
  red. CONFIRMED.

### THE GATES (each through `sh scripts/gate-tail.sh`, by name)
- Every test file that reads `mutateEntities.js` or drives an add or assign event (65 named; 64 ran as test files): 63 passed,
  1,010 tests passed, 28 skipped, 1 red, `tests/lint/ruinFilterRoster.walker.test.js` (the roster's code scan), red alike at the
  base (below). `tests/generators/densityLaw.test.js` (the power row's pin) green. CONFIRMED.
- The walkers, one run per tree (the base in a scratch worktree, removed): `ruinFilterRoster`, `negativeAssertionAnchor`,
  `sovereigntyKindPools`, `sovereigntyLightingContract`: the same 4 failing tests at base and tip, their bodies equal line for line
  once timings are stripped; the census's estate file count 4,049 at both (no test file added). CONFIRMED.
- The push hook's gates, run before the commit: `typecheck:ratchet` 167 against its ceiling 167; `typecheck:domain:strict` 1,113
  against 1,113; eslint on both changed files clean. CONFIRMED.
- The first push of this seat (73083df46, STATE only) went before `npm ci` had installed the hooks, so no gate ran in its hook.

### WHAT MOVED
No golden, fixture, census figure or stored reference figure moves: none drives an add or an assign event (the measure), and
the census's file count is unchanged. Nothing to re-record and nothing for the joiner beyond the two changed files.

### FIGURES 14 BUILT bf2749351 (closed 2026-12-09 02:50 UTC)
Unit 7d (i) is amended at bf2749351 (the cure, the three arms and this section), pushed with the hook's three gates green
(`typecheck:ratchet` 167 against 167, `typecheck:domain:strict` 1,113 against 1,113, `lint` 0 errors and no warning in the two
changed files). Plants used: #179, #180, #181; the next free is #182. The reds alike at the base (`ruinFilterRoster`, the
anchor walker, the sovereignty census) stay named, not chased. The scratch worktree `../base14` is removed; the probe file was
never committed.

## FIGURES 13: UNIT 7d (THE IDENTIFIER OF AN ADDED OR RENAMED THING), from 4515e8934 on 2026-12-09 (opened 01:00 UTC)
HEAD taken: `git rev-parse HEAD` = 4515e89340f917f4f6613b56b5795d8d1a46984c (fast-forwarded from f1c9f785c9 to the expected tip).
Setup: `npm ci` (exit 0). The particulars of the unit reached this seat by its prompt and go to the chair by message (rule 13).

### THE MEASURE (written 2026-12-09 01:12 UTC)
THE GUARANTEE: the identifier on a players' row reads back no name the page does not print, before or after any rename, and
the link it serves still resolves. Tables (2), (3) and (5) were retaken on this tip and sent to the chair by message, with their
counts and roads; they are not written here. The run was a scratch file outside the tree (not pushed): births of two sizes, a
thing of each owner-added family added through the product's own event and renamed through the product's own rename writer, the
record walked whole, then walked again as the players' door cuts it. CONFIRMED.
- The stops, read against the measure: (1) does not hold for the mint (the mint is the record's own, written by the client; no
  server function or migration is needed for the record to carry the new form; copies stored at share time are the owner's and
  are named to the chair); (2) does not hold (the added thing's name already rides its own row's name field; the identifier is
  not the name's only road); (3) and (4) are read at each build below.
- The join with the server lane (its serve-time rewrite of a captured hidden power's identifiers): the families both touch are
  the power row's identifier and the identifiers recomputed from a power's name; named to the chair by message.
- Built in order: (i) the owner-added families' mint; then (ii) the rename. Plants from #178.

### UNIT 7d (i): THE MINT OF AN ADDED HOUSE, AN ADDED PERSON AND A POWER'S FOUNDER (written 2026-12-09 01:33 UTC)
THE CURE, AS RULED: `src/domain/events/mutateEntities.js :: ordinalIdFor` mints `<kind>.x<n>` (one past the highest ordinal of
that kind the record holds); `addInstitution` takes it for the house row, and `addNpc`, `foundingMemberFor` and the card
`assignNpcMutation` creates take it through `createNpc`'s existing `id` input (`createNpc` unchanged: its kernel callers mint
from names the generator wrote, form (iii)). No stored key added; the name rides the row's own name field as before.
HELD, NOT BUILT: the power row's own identifier (`addFaction`). The pin `tests/generators/densityLaw.test.js` "THE ID JOINS THE
EVENT LAYER'S" requires a power added by the verb and the same power minted by the density cadence to carry one identifier;
the ruled form parts them by design (old: both the name's slug; new: the verb's an ordinal, the cadence's the slug). Stop (4):
sent to the chair, nothing built for that part.
| arm (`tests/security/addedThingIdentifier.test.js`) | base b3a902673 | tip | word |
|---|---|---|---|
| an added house, an added person, a power's founder and every reference to them hold no part of the typed name (one letter, one word, several words), on the record and on the players' row | red | green | CONFIRMED |
| two things added with one name take two identifiers, each resolving to its own row | green | green | CONFIRMED |
| the link the players' row serves resolves to the added thing; a later event finds it by its identifier | green | green | CONFIRMED |
| the generator's own identifiers are untouched by an add | green | green | CONFIRMED |
- Plant #178 (the house mint put back to the name's slug): the first arm red; restored, sha256 equal. CONFIRMED.
THE GATES (each through `sh scripts/gate-tail.sh`): every test file that reads `mutateEntities.js` or drives an add or assign
event (66 files, one run, the tip): 65 passed, 1,036 tests passed, 1 red, `tests/lint/ruinFilterRoster.walker.test.js` (the
roster's count), red alike at b3a902673 (a scratch worktree): named, not chased. eslint on both files: clean. No golden or
fixture drives an add or assign event. A test file is added: the anchor and sovereignty walkers (`negativeAssertionAnchor`,
`sovereigntyKindPools`, `sovereigntyLightingContract`) hold the same 3 reds at the tip as at the base; the census's estate file
count reads 4,048 at the base and 4,049 at the tip against its stated 3,996: the owner's signing, named, not re-recorded.

### THE POWER ROW'S ID: EXCEPTED, AND WHY (the chair's ruling on stop (4), 2026-12-09)
RULED: the power row's own identifier is excepted from form (i) in this unit. `addFaction` mints as it did; the pin is not
touched. WHY: the players' door does not hand the power row's identifier on (the families it does hand on are the ones (i) is
for, and they are built); the pin guards a join that once failed in the product, and the readers that recompute a power's
identifier from its name have not been run against a power born with an ordinal; what is left of the power row's identifier
rides the stored record, which is the server lane's road (the chair has put it there).
THE THING NOT DONE, old beside new: the pin `tests/generators/densityLaw.test.js` "THE ID JOINS THE EVENT LAYER'S" holds the
verb's power and the cadence's power to one identifier (old: both the name's slug, green); with the ordinal it reads the verb's
`faction.x1` beside the cadence's slug (red).
NAMED, NOT BUILT: the pin re-aimed to what it protects (a verb-added power and a cadence-born power each resolve by its own
stored identifier and by its name, the founder of each belongs to its house), with the verb's identifier asserted to hold no part
of the name; then one line in `addFaction` (`ordinalIdFor` over both rosters). A later seat measures the readers that recompute a
power's identifier from its name against a power born with an ordinal first.
- The founder under (i) still belongs to its house, which keeps its own identifier: a fifth arm in the file ("a power's founder
  still belongs to its house ..."): the member list names the founder's card, each identifier finds its own row, the founder's
  membership links the house. Green at the tip (a guard: nothing held it before). CONFIRMED.

### UNIT 7d (ii): NOT STARTED (the seat's context will not carry it; rule 5)
Nothing of (ii) is built. Toward the successor, by reading on this tip (verify each before leaning on it): the rename writers are
`src/domain/factionRename.js :: applyFactionRenameToSettlement` (its header ledgers a power's stored identifier as deliberately
NOT cascaded, and its AI-copy pass reads `entity faction.` tokens), `:: applyNpcRenameToSettlement` / `:: applyPersonRename`,
and `src/domain/institutionRename.js :: applyInstitutionRenameToSettlement`. (ii) gives a renamed thing whose identifier holds
the old name a new identifier of the ruled form and moves every reference inside the record with it in the same act. Which
families (ii) must move, with the measured references, went to the chair by message. `src/domain/display/veilRename.js` keeps
a share's old address on a rename (fail-closed): that is a value stored at share time; say so to the chair before touching it.

### FIGURES 13 STOP 7d (ii) (closed 2026-12-09 01:35 UTC)
Unit 7d (i) is BUILT for the house, the person and the founder at eca5265c5 (the founder's arm added after); the power row's own
identifier is EXCEPTED by the chair's ruling. (ii) is not started: the seat's context will not carry it.
Plants used: #178; the next free is #179. The reds alike at the base (`ruinFilterRoster`, the sovereignty census) stay named, not
chased. Scratch worktree `../base7d` removed; the measure's scratch file was never in the tree.

## FIGURES 12: UNIT P (THE POWER TAB IN THE PLAYER VIEW) AND UNIT 7d (THE IDENTIFIER OF AN ADDED OR RENAMED THING), from 9d4b7500d on 2026-12-08 (opened 23:55 UTC)
HEAD taken: `git rev-parse HEAD` = 9d4b7500d2bba95d1c2dfdb6bcf71fbdf2cad2b4 (fast-forwarded from f1c9f785c9 to the expected tip).
Setup: `npm ci` (exit 0). The particulars of both units reached this seat by its prompt and go to the chair by message (rule 13).

### UNIT P: THE POWER TAB IN THE PLAYER VIEW (RULED: BUILD IT; written 2026-12-09 00:40 UTC)
THE GUARANTEE: in the owner's player view the Power tab prints nothing drawn from a key the share withholds: what it prints for a
record is what it prints for that record veiled. THE CURE, AS RULED: in the player view the tab's face reader is handed the
veiled record (`publicSafe.js :: publicVeiledRecordOf`) in place of the record itself: `PowerTab` passes `faceRecord` to
`PowerStrata`, which threads it through `TheFactions` to `FactionRow`, whose face reader (`leaderlessLineOf`) reads it. Where it
is not passed (the owner's own view, a share, the search mount) it is the record itself, so those pages are untouched by
construction. No stored value, no server function, no other tab's read; no cited line moves (each change sits on its line).
| arm (`tests/security/powerFaceOnShare.test.jsx`, the block "(V) widened: the player view's pages") | base 9d4b7500d | tip | word |
|---|---|---|---|
| every tab the player view mounts (19) prints the same page with every owner-only key stripped from the record the page reads; both sides fresh copies (132 records: 66 births and the same as their owner edits them; 2,508 pages a side) | red, 2 (Power, on two edited records; nothing else) | green | CONFIRMED |
| the file, whole | 7 passed (the arm new) | 8 passed | CONFIRMED |
- Plant #177 (the tab handed the record itself again: `faceRecord={s}`): red, the same 2; restored, sha256 equal. CONFIRMED.
- The fixture artifact FIGURES 11 found on Substrate does not red the arm: each side is a fresh copy.
THE PAGES (the harness, `FIGCMP_EDITED=1 FIGCMP_PLAYER=1 FIGCMP_PER_TIER=10`, 9d4b7500d beside the tip, each a scratch worktree):
9,120 pages compared (60 births, each as born and as its owner edits it; roads unstamped, stamped, full, player; 19 tabs);
**4 moved, every one the `player` road's Power tab of an edited record**, and on each the one thing gone is the face's line under a
power the owner renamed, which the page drew from an owner-only key: the expected class. No page of any other road or tab moved;
no page threw on either tree. The owner's own view (player view off) is not a harness road: it is untouched by construction (the
record itself is the default), and 7a's (F) arms, which render the owner's full share with the player view off, stay green.
THE GATES (each through `sh scripts/gate-tail.sh`, each to its own file): every test file that reads `PowerTab.jsx` or
`PowerStrata.jsx` (54 files, one run, the tip): 53 passed, 1,032 tests passed, 2 red, both in `dossierPhoneFloorAllViews` (the
desktop walk pinned to its baseline), red alike at 9d4b7500d (the same failures, 2 of 2): named, not chased. CONFIRMED.
- No test file is added (the arm joins 7a's file), so the estate's file count is as FIGURES 11 left it: named, not re-recorded.
- What changed: `src/components/new/tabs/PowerTab.jsx` (`faceRecord`, one import beside its neighbour), `src/components/new/tabs/
  power/PowerStrata.jsx` (`faceRecord` threaded to the face reader), `tests/security/powerFaceOnShare.test.jsx` (the arm).

### UNIT 7d: NOT STARTED (the seat's context will not carry it after unit P; rule 6)
Nothing is measured or built for 7d on this lane. The successor retakes FEED-CURE 11's tables (2), (3) and (5) on this lane's tip
(its STATE: `git fetch origin lane/feed-cure-d-2026-12-08 && git show FETCH_HEAD:docs/chair/2026-12-08/seventeenth/feed-cure-d/STATE.md`;
its table (1) stands here), sends them to the chair at once, then builds the ruled form (i) per family and (ii), plants from #178.
What this seat read toward table (3) went to the chair by message.

### FIGURES 12 STOP 7d (closed 2026-12-09 00:50 UTC)
Unit P is BUILT and pushed at 8c18789c0. Plants used: #177; the next free is #178. Unit 7d is not started. The reds alike at the
base on the files reading `publicSafe.js` and `printedFigures.js`, and `dossierPhoneFloorAllViews`, stay named, not chased. The
sovereignty census's count is the owner's signing: not re-recorded. Scratch worktrees removed.

## FIGURES 11: UNIT A (THE VOICES IN THE PLAYER VIEW, MEASURED) AND UNIT B (RULING 4, UNIT 7b, FORM (a)), from e9f84bc7d on 2026-12-08 (opened 22:45 UTC)
HEAD taken: `git rev-parse HEAD` = e9f84bc7d2f30be17027d6b58cb793537d63949d (fast-forwarded from f1c9f785c9 to the expected tip).
Setup: `npm ci` (exit 0). The particulars of unit A reached this seat by its prompt and went to the chair by message (rule 13).

### (i) UNIT A: THE GUARANTEE ON THE VOICES' ROAD, MEASURED BY RENDERING (written 2026-12-08 23:45 UTC)
THE GUARANTEE: in the owner's dossier with the player view on, nothing the voices say is drawn from an owner-only key; the
player view says no line. Measured on the `player` road, every owner-only key (the `dm` token's class, each such key alone)
and each key of ruling 3's table, alone and all together, stripped from the record the voices read; over the arm's 132 records
and over constructed rows where a reader's branch fires: **0 pages moved and 0 said lines moved, on every key** (2,508 pages
with every key stripped; 792 for each key alone; 1,548 on the constructed rows). No cure is needed, so none is built.
The desk value FIGURES 10 left UNVERIFIED is settled by reading, at its base: the value that moved is one no page of the
player view can print (both sides hand the page no sentence). CONFIRMED.
| arm (`tests/security/powerFaceOnShare.test.jsx`, the block "(V) widened: the player view's voices") | base | tip | word |
|---|---|---|---|
| the player view's pages and said lines are the same with every owner-only key stripped from the record the voices read, and the player view says no line (66 records, six tabs) | (new arm; the guarantee holds at the base: nothing is cured) | green, 7 of 7 in the file | CONFIRMED |
- Plant #174 (`CardVoice.jsx`: the voices' audience gate opened, so the player view's voices read the owner's record): red
  (the arm alone, by name: 734 said lines in the player view); restored, sha256 equal. CONFIRMED.
- A second measure stripped every owner-only key from the PAGE's record too (all 19 tabs, the `player` road; three of four
  shards ran, one worker exited). The measure is not blind: on constructed rows the owner's own page says a line an owner-only
  key decides (23 rows), and the player view says none. Substrate moved on 56 edited records: a FIXTURE ARTIFACT (the record
  beside a plain copy of itself moves the same; the stripped copy beside the plain copy moves on none), accepted by the chair,
  not chased. The Power tab moved on 2 edited records, through one owner-only key: the find below.
- THE POWER TAB, OFF THE VOICES' ROAD (measured, NOT BUILT; the chair rules it for the next seat). THE GUARANTEE NOT YET HELD:
  in the owner's player view the Power tab prints nothing drawn from a key the share withholds. Today the tab reads the
  owner's own record there, not the veiled record. The reader, the witness and the smallest cure went to the chair by message.

### (ii) UNIT B: RULING 4, UNIT 7b, FORM (a): THE NUMBER RULE'S ARM CAN RED (written 2026-12-08 23:55 UTC)
THE FORM, AS RULED: the arm's corpus gains CONSTRUCTED FAULT ROWS in its own fixture (never in product data): a real record with
one figure added under a key a players' row keeps (a power's kind), in each shape the rule walks (an object's own value; inside
a nested object; inside a list that is not a face's positions), each on two records, run on every road. The arm also holds the
exemption's edge: on the owner's opted-in full share the face's list of positions survives whole, and a list that is not a
face's positions is still emptied. Nothing in `src/` changes.
| arm (`tests/security/playersRowsCarryOnlyPrintedShare.test.js`) | base a85181584 | tip | word |
|---|---|---|---|
| every players' record the re-take returns, the fault rows among them: no row carries a figure but its printed share | (the fault rows are new) | green | CONFIRMED |
| the exemption's edge (new) | (new) | green | CONFIRMED |
| the file | 7 passed (read with plant #175 in; the file is unchanged since e9f84bc7d) | 8 passed (scratch worktree of the tip, the file copied in) | CONFIRMED |
- Plant #175 (`printedFigures.js`, the rule switched off inside a kept key: `out[k] = x`): GREEN on the arm without the fault rows
  (7 of 7, at the tip), RED with them (2: the arm and the edge); restored, sha256 equal. Plant #176 (the exemption widened to every
  list of the kind): red, 2 (the arm and the edge); restored, sha256 equal. Both run in a scratch worktree of the tip. CONFIRMED.
- No test file is added, so the estate's file count is as FIGURES 10 left it: named, not re-recorded.

### What changed, file by file (FIGURES 11)
- `tests/security/powerFaceOnShare.test.jsx`: the block "(V) widened: the player view's voices", one arm (unit A).
- `tests/security/playersRowsCarryOnlyPrintedShare.test.js`: the fault rows and the exemption's edge (unit B).

### FIGURES 11 BUILT 32ce413b1 (closed 2026-12-09 00:05 UTC)
Units A and B are built and pushed (unit A at a85181584, unit B at 32ce413b1); unit A and the artifact are ACCEPTED by the chair. Plants used: #174, #175, #176; the next free is #177. Not started, as ruled: unit 7d. The
reds alike at the base on the files reading `publicSafe.js` and `printedFigures.js` stay named, not chased. The Power tab
find is ruled for the next seat; scratch files deleted.

## FIGURES 10: THE CHAIR'S RULINGS 2, 3 AND 4 (THE VEILED RECORD BY ITS CLASS; A THIRD TABLE; 7b), from 5d9114c850 on 2026-12-08 (opened 21:10 UTC)
HEAD taken: `git rev-parse HEAD` = 5d9114c85035705f63a73e2accdd86068bb8b71c (fast-forwarded from f1c9f785c9, the expected tip).
Setup: `npm ci` (exit 0). Rulings 2, 3 and 4 reached this seat by its prompt; their particulars stay out of this file (rule 13).

### (i) RULING 2: IN THE PLAYER VIEW NOTHING IS DRAWN FROM AN OWNER-ONLY KEY (written 2026-12-08 21:40 UTC)
THE FORM, AS RULED: every key the owner-only token knows leaves the veiled record at any depth, by ONE rule on the key's token
(`publicSafe.js :: withoutOwnerKeys`, replacing 7a's one-key `withoutOwnerFace`); the token's test is `OWNER_ONLY_KEY_RE`, the
owner-only alternative taken out of `PRIVATE_KEY_RE` itself (one source; it throws at load if the expression loses it), so the
seed and the config, which the expression also takes and a reader draws by, stay. No list of keys is written. The full share
and the owner's own view never pass there. Nothing stored is written or read differently.
| arm (`tests/security/powerFaceOnShare.test.jsx`, the block "(V) widened") | base 5d9114c850 | tip | word |
|---|---|---|---|
| the owner-only key test is the owner-only alternative of the one private-key expression | (the export is new; the arm's copy at the base read the token literally: green) | green | CONFIRMED |
| the veiled record carries no owner-only key, at any depth (132 records) | red, 100 | green | CONFIRMED |
| the player view's prose drawn from the veiled record equals the prose drawn from it with every owner-only key gone | red, 38 | green | CONFIRMED |
| 7a's three arms | green | green | CONFIRMED |
- Plant #172 (the strip removed: the return line reads `withPrintedFigures(out)`): red, 3 arms (7a's (V) 346, the record 100,
  the prose 38); restored, sha256 equal. Plant #173 (the strip narrowed to the face's key alone, the rule by token replaced by
  one name): red, 2 arms (100, 38); restored, sha256 equal. CONFIRMED.
- THE KEYS WHERE NOTHING MOVED ON THE CORPUS, BY THEIR READERS: each reader was read and each key planted, constructed, on every
  non-ruling power of the 66 edited records (1,032 plants over the four keys), the veiled road's readers compared with and
  without the plant: no reader of the veiled record draws from any of them in the player view (0 of 1,032). What else was found
  went to the chair by message.

### (ii) RULING 2's GATES (each through `sh scripts/gate-tail.sh`, each to its own file; written 2026-12-08 22:05 UTC)
| gate | this tip | the reds | red at 5d9114c850 too? | word |
|---|---|---|---|---|
| `tests/security/powerFaceOnShare.test.jsx` | 6 passed | none | 2 red there (part i) | CONFIRMED |
| every test file importing `display/publicSafe` or `display/printedFigures` (130 files, one run) | 126 files passed; 2,469 tests passed, 5 red | `personRenameReachesSentences` (K12-S1), `ruinFilterRoster.walker`, `writerReach.walker` (the surfaceReach round trip), the anchor walker's two (the same two offenders, in two files neither of this lane) | yes: the three FIGURES 9 named red at its base, and the anchor walker's two it recorded there | CONFIRMED |
- No test file is added (the arms join 7a's file), so the estate's file count is as FIGURES 9 left it: named, not re-recorded.
THE PAGES (the harness, `FIGCMP_EDITED=1 FIGCMP_PLAYER=1 FIGCMP_PER_TIER=10`, 5d9114c850 beside this tip, each tree whole; the
harness gains a fourth road, `player`: the owner's own record with the player view on, whose prose draws live from the veiled
record): 9,120 pages compared (60 births, each as born and as its owner edits it; four roads; 19 tabs); **0 moved**; no page threw
on either tree; the `player` road renders (120 Power pages, about 238 entries each). So no page outside the ruled class moved:
no STOP. UNVERIFIED why the arm's prose moves on 38 of the arm's 132 records while no page of this sample moves: either the
value that moves is not printed in the player view, or this sample's 120 records do not carry it. The next seat can tell by
rendering the arm's own records on the `player` road.

### (iii) RULING 3: THE THIRD TABLE, MEASURE ONLY (written 2026-12-08 22:05 UTC)
The owner-only keys the veiled record serves that carry no owner-only token (their names and counts went to the chair by
message): each stripped ALONE from the veiled record, on the 132 records, every reader of the veiled record compared (the power
desk, with and without the host's readings, the governance account, the ring's structure, the defense desk's eight lenses):
**no reader's prose moves, for any of them (0 records, every key).** The seed and the config are not in the table, as ruled.
Measured at the readers, not as rendered pages. Nothing is built on it.

### What changed, file by file (FIGURES 10, ruling 2)
- `src/domain/display/publicSafe.js`: `OWNER_ONLY_KEY_RE` (the owner-only alternative of `PRIVATE_KEY_RE`) and `withoutOwnerKeys`,
  appended at the end in place of `withoutOwnerFace`; `publicVeiledRecordOf`'s return line reads it.
- `tests/security/powerFaceOnShare.test.jsx`: the block "(V) widened", three arms.
- `docs/chair/2026-12-04/fifteenth/figures/harness/{harness.jsx,README.md}`: the `player` road (`FIGCMP_PLAYER=1`).

### THE NEXT STEP (FIGURES 10 closes at its context line, 2026-12-08 22:25 UTC)
Ruling 2 is built and pushed; ruling 3's table is measured at the readers and sent (nothing built on it, as ruled). Ruling 4
(unit 7b, form (a)) is NOT started: the arm `playersRowsCarryOnlyPrintedShare` gains constructed fault rows in its own fixture
(a figure added under a kept key: an object's own value; inside a nested object; inside a list that is not a face's positions),
and holds the exemption's edge (the face's list whole on the full share; any other list still emptied); two plants in the sweep.
Plants used here: #172, #173; the next free is #174. Unit 7d is not this lane's next seat's start.

## FIGURES 9: UNITS 7a AND 7b (THE FACE OF A POWER ON A SHARE; THE NUMBER RULE'S ARM CAN RED), from f1c9f785c9 on 2026-12-08 (opened 19:30 UTC)
HEAD taken: `git rev-parse HEAD` = f1c9f785c964b97ca2f10faa0af5461b8297a508 (as the start file names). Setup: `npm ci` (exit 0), the
repository unshallowed, the chair's record in a read-only worktree at `../chair`.

### (i) THE MEASURE (written 2026-12-08 19:52 UTC, before any change to src)
Records: `tests/helpers/dmEditedRecords.js` (committed with the arms): births of the six sizes, each under one forced stress of
the faces table (eleven stresses, 66 births), and each as its owner edits it (every power but the ruler renamed with `storeKind`;
a power added in the draft, given a share, renamed; the ruler renamed). Roads read: the opted-in full share (`atRestDossier`,
`gallery_share_dm`), the veiled projection (`publicVeiledRecordOf`), the page at rest. The script stays in scratch (rule 13).
**Table (1): every key, other than the face's own list of positions, under which the number rule empties or changes a value
inside a key the full share keeps (income rows and power rows, served rows only):**
| key | count | what reads it | what prints differently |
|---|---|---|---|
| none, on births and on records the owner edited (66 + 66) | 0 | | nothing |
- The face's own list (the key the unit cures) is the only value the rule changes inside a kept key on this corpus. On births
  and campaign members the reader found no number inside a kept key at all (its guarantee 5); this corpus agrees for births.
**Table (2): every owner-only key the veiled projection serves today:** its rows (key, count, reader, what prints differently)
went to the chair by message (rule 13), five rows on this corpus; the face's key is one of them and is the only one this unit
strips. The chair rules the other rows; nothing is stripped for them here.

### (ii) 7a's ARMS, RED AT THE BASE (written 2026-12-08 20:05 UTC)
`tests/security/powerFaceOnShare.test.jsx`, on the edited records of `tests/helpers/dmEditedRecords.js` (66 births and the
same as their owner edits them), through `sh scripts/gate-tail.sh`, at f1c9f785c9's src:
| arm | the base (f1c9f785c9) | word |
|---|---|---|
| (F) the full share: every power answers to the face the owner's own page reads | red, 32 powers | CONFIRMED |
| (V) the veiled projection: every power answers to the face the page at rest reads, and the face's owner-only key is not served | red, 338 (324 rows serving the key, 14 faces) | CONFIRMED |
| (F) the witness: the full share's Power tab, in the view its page renders, prints the owner's line under a power with no one on its page | red, 14 of 14 | CONFIRMED |
THE HARNESS MENDED (`harness/harness.jsx`, `harness/README.md`): the committed harness rendered the page at rest alone, and the
lane's scratch variant (lost) rendered the full share in the player view. Now `FIGCMP_EDITED=1` renders edited records on
three roads, the full share as `PublicDossierView` renders it (`publicDossier`, `playerView={false}`). What moved: the full
share's tabs now take the DM's view, so its pages print what the owner's opted-in page prints (its DM sections).

### (iii) 7a's CURE OF THE ONE FACE, BOTH ROADS (written 2026-12-08 20:20 UTC)
THE FORM, AS RULED: on the full share the number rule does not descend into the list of a face's positions
(`printedFigures.js :: withFacePositions`, read in `rowsWithShares` for the key `kind`: the kind keeps the face's positions as
stored; the line `out[k] = withoutNumbers(x)` unchanged); on the veiled road the owner-only key leaves the served record
(`publicSafe.js :: withoutOwnerFace`, appended at the file's end; `publicVeiledRecordOf`'s return line reads it, no line above
it moves), so each power answers to the face the page at rest prints. Nothing stored is written or read differently:
`dmFaceOf` and `stressPowerRowOf` are unchanged.
| proof | result | word |
|---|---|---|
| the three arms at this tip | green, 3 of 3 | CONFIRMED |
| plant #169: the full share's face positions left to the number rule (the `withFacePositions` line removed) | (F) red 32, the witness red 14 of 14; (V) green; restored, sha256 equal | CONFIRMED |
| plant #170: the veiled projection's strip removed (the return line as at the base) | (V) red 346; the two (F) arms green; restored, sha256 equal | CONFIRMED |

### (v) THE GATES OF 7a (each through `sh scripts/gate-tail.sh`, each to its own file; written 2026-12-08 20:55 UTC)
| gate | this tip (a9029907c7's src) | the reds | red at f1c9f785c9 too? | word |
|---|---|---|---|---|
| `tests/security/powerFaceOnShare.test.jsx` | 3 passed | none | (red there, 3 of 3: part ii) | CONFIRMED |
| every existing test file importing `display/publicSafe` or `display/printedFigures` (127 files, by name in three runs) | 124 files passed; 2,427 tests passed, 3 red | `personRenameReachesSentences` (K12-S1), `ruinFilterRoster.walker` (119 against 118), `writerReach.walker` (the surfaceReach round trip) | yes, the same 3, the same figures | CONFIRMED |
| the anchor walker (`negativeAssertionAnchor.walker`) | 2 red, the same two offenders as the base; neither new file named | | yes, the same 2 | CONFIRMED |
| the sovereignty walkers (`sovereigntyLightingContract.walker`, `sovereigntyKindPools.walker`) | 1 red: the estate's file count, 4049 against its stated 3996 | | yes: 4047 there | CONFIRMED |
- THE ESTATE'S FILE COUNT, NAMED, NOT RE-RECORDED: 4047 at f1c9f785c9, 4049 here (the two files this unit adds:
  `tests/security/powerFaceOnShare.test.jsx`, `tests/helpers/dmEditedRecords.js`); the stated figure 3996 is the owner's to sign.
THE PAGES (the mended harness, `FIGCMP_EDITED=1 FIGCMP_PER_TIER=10`, f1c9f785c9 beside this tip, each tree whole): 6,840 pages
compared (60 births, each as born and as its owner edits it; at rest unstamped, stamped, and the full share in its page's view;
19 tabs); 4 moved, each the Power tab of the full share of a record its owner edited (expected): the line the owner's page
prints in place of a renamed power's people now prints there. No other page moved; no page threw on either tree.

### (iv) 7b: FIGURES 9 STOP 7b (written 2026-12-08 20:55 UTC)
With 7a's ruled form in place, the records the owner edited carry no number inside a kept key that the number rule should
remove: the face's positions ride the full share by ruling and leave the veiled record before the rule. Built in scratch (not
committed): the arm of the number rule (`playersRowsCarryOnlyPrintedShare`, "every players' record the re-take returns ...")
reading the edited records of `helpers/dmEditedRecords.js` beside its corpus, the face's positions spared as no figure: green at
this tip; plant #171 (`out[k] = withoutNumbers(x)` to `out[k] = x`, in `rowsWithShares`): GREEN (CONFIRMED), restored, sha256
equal. So the unit as written cannot red at the tip. Sent to the chair with the measure: a corpus that carries the fault needs
rows holding a figure inside a kept key (option (a)), or another form. Nothing of 7b is committed; the next step waits on the
chair's ruling.

### What changed, file by file (FIGURES 9)
- `src/domain/display/printedFigures.js`: `withFacePositions`, read by `rowsWithShares` for `kind`; the header's sentence.
- `src/domain/display/publicSafe.js`: `publicVeiledRecordOf`'s return line reads `withoutOwnerFace`, appended at the end.
- `tests/security/powerFaceOnShare.test.jsx` (new), `tests/helpers/dmEditedRecords.js` (new).
- `docs/chair/2026-12-04/fifteenth/figures/harness/{harness.jsx,README.md}`: edited records, the full share in its page's view.
### THE NEXT STEP (FIGURES 9 stops at its context line, 2026-12-08 21:00 UTC)
The chair's four rulings of 2026-12-08 (by message, queued 19:54 UTC; the next seat asks the chair for their text) are NOT
built: (V) widened to its class on the veiled road by one rule on the key's token (it replaces `withoutOwnerFace`'s one-key
strip; one commit, its first arm red at f1c9f785c9), with each reader of the keys read for a branch that could print in the
player view; a third table, measure only; then 7b by the ruled form (a) with its two plants. 7b's scratch (the arm with the
edited records, plant #171 green at the tip) is not committed. Plants used: #169, #170, #171; the next free is #172. To resume
the pages: README above, `FIGCMP_EDITED=1 FIGCMP_PER_TIER=10`, a detached worktree at f1c9f785c9 beside this tip.

## FIGURES 8: UNIT 6, PARTS 1-4 (`kind` MEASURED; THE GUARD'S ARM; THE GATES; THE PLANTS), from 5d927449cb on 2026-12-06 (opened 2026-12-06 21:17 UTC)
**FIGURES UNIT 6 BUILT** (written 2026-12-06 23:13 UTC): parts 1-4 done; no code changed by this seat.
HEAD taken: 5d927449cb6c (the lane's tip, FIGURES 7's STOP 6e-id), fast-forwarded from the local 71d10e28a8.

### Part 1, `kind` MEASURED (guarantee form; written 2026-12-06 21:23 UTC, before any change)
Records made: births of three sizes (village, town, city), each under one forced stress of the faces table's eleven
(`selectedStresses`, the generator's forced pool); on each, (a) the DM renames generated powers (`applyFactionRenameToSettlement`
with `storeKind`, as the store passes it): every non-ruling power whose old name the faces table answers to, and one other;
(b) the DM adds a power in the draft (`ADD_FACTION`), gives it a share and renames it. Each record taken through four players'
roads: the page at rest (`atRestDossier`, no full share), the veiled record (`publicVeiledRecordOf`), an unmarked share
(`projectShareVeil`), the opted-in full share (`atRestDossier`, `gallery_share_dm`). The same script (scratch, not pushed) ran
on this HEAD and on a4db7ce592, each the whole corpus; each row compared by name.
| on every road, every power row of every record | a4db7ce592 | this HEAD | word |
|---|---|---|---|
| what `kind` holds (the stored object, byte for byte) | the same | the same | CONFIRMED |
| what `powerKindOf` returns | the same | the same | CONFIRMED |
| the faces-table row the power answers to (`stressPowerRowOf`) | the same | the same | CONFIRMED |
| the leaderless line the Power tab prints (`leaderlessLineOf`) | the same | the same | CONFIRMED |
- **Nothing a players' page prints from `kind` differs from the parent.** The number rule (unit 6a, da3bc76e0) is already on the
  parent; this lane's later parts change no part of `kind`. So no cure is built in this part, and no plant (none was owed).
- What `kind` holds: the verdicts its one writer writes (`kindFromName`), strings and booleans, and one list of numbers,
  `dmFace` (positions in the faces table, owner-only by its `dm` mark: absent at rest and on an unmarked share). Inside a kept
  key every number leaves but the share, on the parent and here alike. A comparison against the tree before the number rule,
  and what it would take to change it, went to the chair by message (the guard's own rule is not this seat's to change).

### Part 2, THE GUARD'S ARM (written 2026-12-06 21:31 UTC)
| proof | result | word |
|---|---|---|
| `printedFiguresOnPlayersPage` "nothing on the players' path writes a share or a band word outside the helper", this HEAD | green (1 passed) | CONFIRMED |
| plant #168: the reader map's `'power'` key written unquoted (`power: 'the printed share ...'`) | red, the arm names the line (`printedFigures.js: power: 'the printed share: ...'`); restored, sha256 equal | CONFIRMED |
- The guard's own rule (its path, its allowed lines, its pattern) is unchanged. The map names its keys as quoted strings, which
  the pattern does not read as a write; the plant shows an unquoted key is read as one.

### Part 3, THE GATES (each whole, each to its own file through `scripts/gate-tail.sh`; written 2026-12-06 23:13 UTC)
| gate | this HEAD | the reds, by name | red on a4db7ce592 too? | word |
|---|---|---|---|---|
| `tests/security` | 184 files passed, 1 skipped; 2369 tests passed | none | | CONFIRMED |
| `tests/components` | 1 file red, 2 tests | `dossierPhoneFloorAllViews.test.jsx`: "desktop is untouched ... DESKTOP_BASELINE" and "every line in every tab clears its floor ... at phone width" (the two phone-floor baselines) | yes, the same 2 | CONFIRMED |
| every test file importing `printedFigures.js` (scan: `silentFamilyRenders`, `fractionalRosterPrints`, `ledgerLeakCriminalIncome`, `playersRowsCarryOnlyPrintedShare`, `printedFiguresOnPlayersPage`) | 5 files, 61 tests passed | none | | CONFIRMED |
| `tests/domain` shard 1/4 | 2 files red | `townCartographyCalibration.test.js` (its drift arm); `worldFactRederive.test.js` ("A7 - THE GOLDENS CANNOT SEE ANY OF IT ...") | yes, the same count each | CONFIRMED |
| `tests/domain` shard 2/4 | 1 file red | `personRenameReachesSentences.test.js` ("K12-S1: A NEW NAME THAT HOLDS THE OLD ONE ...") | yes, the same count | CONFIRMED |
| `tests/domain` shard 3/4 | 3 files red, 8 tests | `editWorldFactResources.test.js` (2), `faithObservationFloorWf0.test.js` (2), `mergeLadderHeldKeys.test.js` (4) | yes, the same count each | CONFIRMED |
| `tests/domain` shard 4/4 | 363 files passed | none | | CONFIRMED |
| `npm run build` | built | none | | CONFIRMED |
| `tests/build/vendorPdfLazy.test.js` (as the gate ran it, no `VERIFY_DIST`) | 41 passed, 14 skipped | none | | CONFIRMED |
| the same with `VERIFY_DIST=1` (each tree on its own build) | 4 red | "the engine chunk still exists (lazy) and remains large"; the three first-paint budgets (raw, gzip, Brotli) | yes, the same 4 | CONFIRMED |
- None of the red files imports `printedFigures.js`; each is red on the parent with the same count. The cause of each is not
  this lane's and was not chased.
- THE THREE FIRST-PAINT FIGURES, NAMED, NOT RE-RECORDED (each tree's own build): raw 1,217,051 on a4db7ce592 and 1,217,051 here;
  gzip 389,127 and 389,131; Brotli 326,530 and 326,488. `printedFigures.js` rides the lazy `publicSafe` chunk, not first paint
  (its reader strings are found there alone), so the raw figure does not move; the compressed figures' small moves are
  PLAUSIBLY the chunk names' hashes. All three stand above their signed budgets on the parent as here.

### Part 4, THE PLANTS FOR THE SWEEP (each planted, run, restored; sha256 of every planted file equal before and after)
| plant | what | the run | result | word |
|---|---|---|---|---|
| #162 | `id` taken off `POWER_ROW_KEYS_READ` | `playersRowsCarryOnlyPrintedShare` "a key a DM's edit writes ..." | red ("the added power's stored id"); restored | CONFIRMED |
| #163 | `kind` taken off `POWER_ROW_KEYS_READ` | the same arm | red ("the renamed power's kind"); restored | CONFIRMED |
| #164 | the criminal row never withheld (`galleryVeil.js`'s and `veilWithheld.js`'s removers off) | `ledgerLeakCriminalIncome` whole | red, 12 of 24 tests; restored | CONFIRMED |
| #165 | no record of a plant #165 on the lane (STATE or commits) | | the number is unused | CONFIRMED |
| #166 | a kept key not as born (`desc` emptied in `rowsWithShares`) | `ledgerLeakCriminalIncome` whole | red, 6 of 24; restored | CONFIRMED |
| #167 | a stored figure not returned (a point moved in `sharesOfPrinted`) | `printedFiguresOnPlayersPage` "where nothing is withheld ..." | red; restored | CONFIRMED |
| #168 | the reader map's `'power'` key unquoted | the guard's arm (part 2) | red, the line named; restored | CONFIRMED |

### PROOFS: the pages unmoved, parent against this HEAD
The FIGURES render harness (`harness/`, its scratch variant with DM edits and campaigns), every players' tab (19), every fold
opened, on three roads (the page at rest unstamped, stamped, and the opted-in full share), each tree run whole:
| records | a4db7ce592 against this HEAD | word |
|---|---|---|
| births: 10 a size, six sizes, half under a forced stress of the faces table | every page's entries equal | CONFIRMED |
| the same births as a DM has edited them (generated powers renamed with `storeKind`, a power added, given a share, renamed) | every page's entries equal | CONFIRMED |
| campaign records (two campaigns, three members, six months, the criminal dial high) | every page's entries equal | CONFIRMED |
| no page threw on either tree; the owner's records equal between trees | | CONFIRMED |
- The faces (`kind`, `powerKindOf`, the faces row, the leaderless line) unmoved: part 1. The PDF files were not rendered here
  (PLAUSIBLE: they read the same players' record).

### What changed, file by file
- This seat changed no source and no test. `docs/chair/2026-12-04/fifteenth/figures/STATE.md` alone.

### THE NEXT STEP
The chair: the comparison of `kind` against the tree before the number rule (by message); the server's twin copies the row's
rule (in the final message). Nothing is owed on this lane by this seat.

## FIGURES 7: UNIT 6, PARTS 1-5 (THE KEYS A DM'S EDIT WRITES), from 71d10e28a8 on 2026-12-06 (opened 2026-12-06 20:24 UTC)
**FIGURES STOP 6e-id** (written 2026-12-06 20:46 UTC). HEAD taken: 71d10e28a8 (the lane's tip, FIGURES 6's STOP). The id of a power the DM
adds has a players' reader, so by the rule it STAYS by name; what it holds after a rename went to the chair by message, and no
new id or word is built. Parts 1-4 are built; part 5's gates are NOT RUN (the seat reached its context stop). CONFIRMED means
executed in this seat; PLAUSIBLE is said where it stands.

### Part 1
| step | result | word |
|---|---|---|
| `git cherry-pick -x 2e49c8a96` | 01d6575d3, clean | CONFIRMED |
| `playersRowsCarryOnlyPrintedShare.test.js` on it | 6 of 6 | CONFIRMED |

### Part 2, THE MEASUREMENT (guarantee form)
Records made: three births (village, town, city) and, on each, every DM edit the event layer and the rename offer on a power
row: a power added in the draft (`ADD_FACTION`; drafts apply events), added then renamed (`applyFactionRenameToSettlement`,
`storeKind`, as the store's rename passes it), a born power renamed, the ruler renamed, impaired, restored, exposed
(`EXPOSE_CORRUPTION`), the ruler changed (`CHANGE_RULING_POWER`). No writer outside birth and the pulse writes an income row
(none of these edits moved one; the edit layer declares no income field), so the income list is unchanged.
| key a DM's edit writes on a power row | written by | players' reader | stays? |
|---|---|---|---|
| `faction`, `name`, `desc`, `contestsNiche`, `category`, `crisisNote`, `legitimacyCrisis`, `modifiers`, `power` | rename, change of ruler | already listed | stays |
| `kind` | the DM's rename | `facts/powerKind.js :: powerKindOf` (the tabs) | STAYS (listed) |
| `id` | the add | `entityLinks.js :: buildDossierEntityIndex` (its alias in `byId`): the players' page's link index (`useNavigateToEntity.js :: useDossierEntityNav`), its search (`dossierSearch.js :: enumerateDossierObjects`) and its mention scope (`linkMentions.js :: mentionScopeFor`) | STAYS (listed): **STOP 6e-id** |
| `status`, `impairments` | add, impair, restore, expose | none: the one counter of status (`deriveSystemState.js :: countByStatus`) counts institutions only | leaves |
| `internalSeats` | add | none: its one helper (`roles/roleCatalog.js :: rolesForFaction`) has no caller | leaves |
| `memberNpcIds` | add | none outside the generators, the pulse, the events and the edit layer | leaves |
| `createdByEventId` | add | none on a players' record: `boughtHallNames.js :: isUserAuthoredPower` is read by the ruler's change and the rename (DM writers); `canonStatus.js` by the DM's badge | leaves |
| `description` | add | none on a power row (read on relationship rows only) | leaves |
- An added power carries no share until the DM gives it one; until then every players' road prints the power family silent
  (6d's rule), which this seat did not change (NAMED).

### Parts 2 and 4, proofs
| proof | result | word |
|---|---|---|
| the new arm ("a key a DM's edit writes and a players' reader reads stays ...") on 01d6575d3 | red: "the added power's stored id" | CONFIRMED |
| the same arm on this tree | green | CONFIRMED |
| plant #162: `id` dropped from the list | red ("the added power's stored id"); restored, sha256 equal | CONFIRMED |
| plant #163: `kind` dropped from the list | red ("the renamed power's kind"); restored, sha256 equal | CONFIRMED |
| part 4: the reader map names its keys as quoted strings (19 keys; kept through the hook's eslint fix); the guard unchanged | the guard's arm NOT RUN here | PLAUSIBLE |

### Part 3, the pins re-cast (strength kept: every key that stays equal to birth key for key; every key that leaves absent, anchored)
| proof | the old arm (a4db7ce592's module) | the new arm (this tree) | word |
|---|---|---|---|
| `ledgerLeakCriminalIncome` unplanted | 24 of 24 | 24 of 24 | CONFIRMED |
| plant #164: the criminal row never withheld (both removers off) | red: 3 of the 4 arms (both at-rest arms; the opened arms pass, as that direction is the other plant's) | red: the same 3 | CONFIRMED |
| plant #166: a kept key not as born (`desc` emptied) | red: all 4 arms | red: all 4 | CONFIRMED |
| `printedFiguresOnPlayersPage` "where nothing is withheld ...", unplanted | green | green | CONFIRMED |
| plant #167: a stored figure not returned (a point moved) | red | red | CONFIRMED |
| restored: the module, `veilWithheld.js`, `galleryVeil.js` | sha256 equal | | CONFIRMED |
- Each arm was read on every record it reads; no arm dropped, no record taken out. The two at-rest arms of the found towns
  read the page's rows by `figureless` (every kept key but the share, equal to birth) and now also hold `keysLeft` empty.

### Part 5, the gates
NOT RUN by this seat (its context stop): `tests/security` whole, `tests/components` whole, `tests/domain` whole, every file
importing `printedFigures.js` (by scan: `silentFamilyRenders`, `fractionalRosterPrints`, `ledgerLeakCriminalIncome`,
`playersRowsCarryOnlyPrintedShare`, `printedFiguresOnPlayersPage`), the build and `tests/build/vendorPdfLazy.test.js`
(first paint: this seat adds two reader strings to `printedFigures.js`, which rides the entry closure: a RISE expected, to be
NAMED with the parent's figure, not re-recorded). The pages proof on DM-edited records was written but not run.

### What changed, file by file
- `src/domain/display/printedFigures.js`: `kind` and `id` listed in `POWER_ROW_KEYS_READ`, each with its reader; both maps name
  their keys as quoted strings (part 4).
- `tests/security/playersRowsCarryOnlyPrintedShare.test.js`: `kind`, `id` pinned; the arm on records the DM has edited.
- `tests/security/ledgerLeakCriminalIncome.test.js`: `asPrinted` keeps the kept keys as born; `keysLeft`; four arms re-cast.
- `tests/security/printedFiguresOnPlayersPage.test.js`: the arm "where nothing is withheld ..." re-cast.

### THE NEXT STEP (the successor)
Run part 5 whole (each to a file through `scripts/gate-tail.sh`, red files re-run on a4db7ce592), the build and the size test;
the chair rules 6e-id.

## FIGURES 6: UNIT 6, PARTS 6b (THE REST) AND 6e, from a4db7ce592 on 2026-12-06 (written 2026-12-06 19:54 UTC)
**FIGURES STOP 6e** (written 2026-12-06 20:12 UTC). 6b and 6e were built together in 2e49c8a96 (red on the parent, green,
plants, pages unmoved: the tables below) and REVERTED in the next commit, so this tip's code is a4db7ce592's: `tests/security`
whole on 2e49c8a96 read 7 red of 2,369 (3 files), each 6e's own by its cause (the file was not re-run on the parent here).
HEAD taken: a4db7ce592 (the checkout stood at 1e1fcce499, an ancestor; fast-forwarded). My commits: 2e49c8a96, its revert, this STATE.
CONFIRMED means executed in this seat; PLAUSIBLE is said where it stands:
| file | red | cause |
|---|---|---|
| `powerDmKindNeverServed.pglite` | "a DM share cannot hide a power whole ..." | THE STOP: the rename writes `kind` on a power row (`factionRename.js`), the tabs read it (`facts/powerKind.js :: powerKindOf`); my births rename nothing, so the measurement missed it. It STAYS by name. The rename also writes `id`; its reader on a players' record is NOT settled here, so by the brief it STAYS too |
| `ledgerLeakCriminalIncome` (4) | the rows served "exactly as born" | the pins compare a served income row to its birth with a key that now leaves; re-cast to the lists, strength kept |
| `printedFiguresOnPlayersPage` | "where nothing is withheld ... the printed figures are the stored ones" | the same comparison, read on every record (PLAUSIBLE: not read past its first lines) |
| `printedFiguresOnPlayersPage` | "nothing on the players' path writes a share or a band word outside the helper" | the reader map's bare keys `percentage`, `power`, `powerLabel` read as writes; quote them |
- THE NEXT STEP (the successor): cherry-pick 2e49c8a96 (`git cherry-pick -x`), add `kind` and `id` to `POWER_ROW_KEYS_READ` and
  the test's pinned list, quote the map's keys, re-cast the two pins, then re-measure the edit-written keys (every writer
  of a power row in `src/domain/edit`, `src/domain/events` and `factionRename.js`, with records that rename and edit) before
  calling the list whole; re-run `tests/security`, `tests/components`, `tests/domain`, the size test. 6b is ready inside it.
- NOT RUN (the chain was stopped at the STOP): `tests/components`, `tests/domain`, the build and the size test.

MY RECORDS (scratch, seeds of my own, the pin's shape): 60 births (six sizes at three criminal dials, half infiltrated; and
each size with the magic, military, religion and economy dial at 90, so the ruler is written an identifier of each family a
page can print) and the members of 8 campaigns of three, run twelve months at the criminal dial 92. Roads per record: the
party link at rest, stamped and unstamped; the owner's opted-in full share; an unmarked share; every single reveal; the
owner's player-view preview (`publicVeiledRecordOf`).

### 6e, THE MEASUREMENT (guarantee form; every key a players' row carries on any road, and who reads it)
Read on this tree and on the tip of `lane/feed-cure-2026-12-06` (d373a01bed, read by sha, nothing merged): the 19 tabs (the
predecessor's executed knock-out), the PDF and its view model, the briefs (`settlementQuickGuide`, `tonightSheet`,
`tonightAtTheTable`), the slices (`personaSlicer`, `stateSlicers`), the dossier search's player view and the mention index
(`dossierSearch`, `entityLinks`, `linkMentions`), the gallery's card and detail and the map share's panel, every export,
the owner's player-view preview, and the helpers they call (`rulingPower.js :: nameOf, governingFactionOf`,
`cardVeil.js :: isVeiledPower`, `stressPowerFaces.js`, `powerStrata.js :: crisisNoteFor`, `entities/status.js`,
`tableLedger.js`, `deriveSystemState.js`).
| row | key | stays? | its reader (on a players' record) |
|---|---|---|---|
| income | `source`, `desc`, `percentage` | stays | the Economics tab; the PDF section `EconomicsTrade.jsx` |
| income | `isCriminal` | stays | the Economics tab (its mark), `EconomicsTrade.jsx` (its tone), `economyStateProse.js` |
| income | every other key | LEAVES | none reads it on an income row (named to the chair by message) |
| power | `faction`, `category`, `desc`, `power`, `powerLabel`, `isGoverning`, `legitimacyCrisis`, `modifiers` | stays | the tabs (the knock-out), the PDF, the search index, `isVeiledPower`, `governingFactionOf` |
| power | `name` | stays | `rulingPower.js :: nameOf` (read where `faction` is missing) |
| power | `crisisNote` | stays | `powerStrata.js :: crisisNoteFor` (the Power tab, the PDF view model); `dossierSearch.js` |
| power | `contestsNiche` | stays | `stressPowerFaces.js :: stressPowerRowOf`, by `leaderlessLineOf` on the Power tab |
| power | `modifier` | stays, by 6b's rule | `governingModifierWordsOf` (the governing chip); `SummaryTab.jsx` reads it on a governing row |
| power | `hidden` | stays | `cardVeil.js :: isVeiledPower`; carried only by the owner's opted-in full share, whose page keeps a hidden power |
| power | every other key | LEAVES | none on a players' record: their readers are the world's pulse and the DM's own tools, on the owner's record (named to the chair by message) |
- THE OPTED-IN FULL SHARE keeps every key its page reads (the list above), the hidden mark included; nothing it reads leaves.
- Settled for every key; none stays for want of a reader that could not be read.
- NAMED (not mine): on this tree the world export's player file is made by `toPublicSafe` and `veilPublicPayload`, not from
  the players' record at rest, so this rule does not reach it here; on the feed lane's tip it is made from
  `playersRecordAtRest`, which ends in this rule.
- The server's twin (not built here): `public._gallery_sanitize_public_json` (latest in migration 214), and the functions that
  serve rows through it: `public._gallery_public_tile_rows` (212), `public.share_settlement_unlisted` (209),
  `public.share_map_unlisted` (168).

### Proofs, per part
| part | proof | result | word |
|---|---|---|---|
| 6b | the arm on the parent a4db7ce592 | red: an arcane identifier rides a thorp's ruler where no page prints its word | CONFIRMED |
| 6e | the arm on the parent | red: on campaign records, power rows and income rows carry words no players' reader reads | CONFIRMED |
| both | the file here | 6 of 6 | CONFIRMED |
| 6b | plant #158: the identifier kept wherever it is not crime or veiled | red (the 6b arm); restored, sha256 equal | CONFIRMED |
| 6e | plant #159: the list's filter removed | red on campaign records; restored | CONFIRMED |
| 6e | plant #160: a new key put on every power row | red, the key named; restored | CONFIRMED |
| 6e | plant #161: a key listed with no reader the chair ruled | red on campaign records; restored | CONFIRMED |
| 6e | a key a row gains tomorrow (a constructed witness on six records, every road) | leaves | CONFIRMED |

### Pages, files and faces, the parent (a4db7ce592) against this tree, 84 records, six roads each
| surface | compared | moved | threw |
|---|---|---|---|
| the 19 players' tabs, every fold open: unstamped, stamped, full share, unmarked share, the owner's player-view preview | 7,980 | 0 | 0 |
| the DM's face (the owner's record, 19 tabs) | 1,596 | 0 | 0 |
| the briefs (quick guide, tonight sheet, tonight at the table) and the faction slices, on all six roads | 2,016 | 0 | 0 |
| the PDF view model, the search enumeration, the mention index, on the five players' roads | 1,260 | 1,260 in JSON only | 0 |
- The 1,260: every difference is a leaving key absent from a row the structure carries whole (`.active`, `.raw`, the entity
  index's raw rows), or 6b's identifier read as null; no field a section, a search result or a mention reads moved
  (CONFIRMED by a path diff). No PDF is printed from a players' record today (`pdf/variants.js`: every variant is the
  owner's), so no players' PDF exists to compare; on the DM's road the view model is unmoved.
- The gallery's card and the map share's panel: read, not rendered (PLAUSIBLE): neither reads a leaving key.

### What changed, file by file
- `src/domain/display/printedFigures.js`: `INCOME_ROW_KEYS_READ`, `POWER_ROW_KEYS_READ` (each key with its reader), the
  filter in `rowsWithShares`, `keepModifierWherePrinted` (6b), the header.
- `tests/security/playersRowsCarryOnlyPrintedShare.test.js`: the family-dial births, the 6b arm, the 6e arm (keys pinned
  by name apart from the module's lists, the full share's hidden mark, the tomorrow witness).

## FIGURES 5: UNIT 6, from 3e4d60e69e on 2026-12-06 (written 2026-12-06 18:36 UTC)
**FIGURES STOP 6b** (the look's-rule part waits on the chair's choice below); 6-zero, 6a, 6c, 6d and 6b's withheld part BUILT.
HEAD taken: 3e4d60e69e (the checkout stood at 1e1fcce499, an ancestor; fast-forwarded to the pushed 3e4d60e69e). Tip:
bb9655b71 (the last code commit); this STATE commit on top.
CONFIRMED means executed in this seat; PLAUSIBLE is said where it stands. Gates read through `sh scripts/gate-tail.sh`.

### Part 6-zero (UNIT 5a(i), as ruled): DONE, 1d351c456
| proof | result | word |
|---|---|---|
| the arm on the parent 3e4d60e69e | red (1 failed, 4 skipped; "Cnocleigh, Yekegol, Mahapeth ...") | CONFIRMED |
| the change, as FIGURES 4 wrote it | the arm re-seated on Dunwell (21), Altburg (51), Uaxachuitz (146); `ONE` beside TWO and BROAD; the header's "104 of 600" made this tip's 14; body unchanged; nothing else of the file | CONFIRMED |
| green | 1 passed | CONFIRMED |
| mutant: the economics site composes from the owner's rows (`incomeFrom` dropped in `publicProseCompose.js`) | red on all three (Dunwell, Altburg, Uaxachuitz); restored, sha256 equal | CONFIRMED |
| the file whole | 5 of 5 | CONFIRMED |
| `tests/components` whole at 1d351c456 | 2 red of 3,597 (489 files), both `dossierPhoneFloorAllViews`: MOBILE_BASELINE and DESKTOP_BASELINE, the two FIGURES 4 named for the owner; stay red, not re-recorded | CONFIRMED |
- Named, not measured: the header's other figure, "31 of 600 at the defaults", is the base's; its corpus is not named in the file, so it was not re-measured here.

Commits (each its own red on its parent, green, plants red and restored byte for byte): 1d351c456 (6-zero), da3bc76e0 (6a),
531b8d69b (6b, the withheld part), 972308f70 (6d), 607495418 (6c), bb9655b71 (6b's follow-up: the guard's allowed line kept whole). Plants #147 to #157 at this lane's numbering.
MY RECORDS (scratch, rebuilt from the reader's generator's shape, seeds of my own): 264 births (thorp to metropolis; 144 at
three criminal dials, half under the infiltrated stress selected by `selectedStresses`, `selectedStressesRandom: false`;
120 at randomized priorities, half infiltrated) and 40 campaigns of three members at the criminal dial 88 to 98 (the first
member of every other one infiltrated), run twelve months. Roads per record: the party link at rest stamped and unstamped,
the owner's opted-in full share, an unmarked share, every single reveal, the veiled record (the preview's).

### 6a, A PLAYERS' ROW CARRIES NO NUMBER BUT ITS PRINTED SHARE: BUILT, da3bc76e0
THE MEASUREMENT, in guarantee form (every key at every depth of an income row and a power row on every road, on births and
on campaign records; which players' page prints it, by an EXECUTED knock-out: the key removed from the players' rows at the
projection's end, the 19 players' tabs rendered stamped and unstamped, every fold open, 8 records a key, compared):
| family | key | type | printed by (moved when removed) |
|---|---|---|---|
| income | `percentage` | number | the share: Economics |
| income | `source`, `desc` | string | Economics |
| income | `isCriminal` | boolean (only where the criminal row is served) | none |
| income | `priorityNote` | always null | none |
| power | `power` | number | the share, and the standing word `powerLabel` set from it here |
| power | `faction` | string | Substrate, Institutions, Services, Power, NPCs and more |
| power | `category` | string | Services, Power, Faith |
| power | `desc` | string | Power |
| power | `isGoverning` | boolean | Power, Faith |
| power | `legitimacyCrisis` | boolean | Power |
| power | `modifiers[]` | strings | Institutions, Power |
| power | `modifier` | identifier or null | the governing chip (Power tab, PDF), only where its word prints (6b) |
| power, campaign records | `legitimacy`, `updatedByPulse`, `_timePressure.{publicTrust,wealth,manpower}`, `impairments[].severity` | number | none: now leave |
| power | `contestsNiche`, `name`, `crisisNote`, `rivals[]`, `controlledInstitutions[]`, `momentumBand`, `status`, `impairments[].{type,description,status,appliedAt,causeEventId}`, `hidden` (only on the owner's opted-in full share) | words | none: NAMED for the chair (part 6b's guarantee), not cut |
- No number a players' page prints from a row but the share: none is kept by name. THE RULE (`printedFigures.js ::
  rowsWithShares`): each row is copied with every number left out at any depth (an object keeps its other keys, an array its
  other items), the printed share set at its own key, key order kept. Plant #147 (nested numbers kept) reds the pin.
- The pin reads the members of eight campaigns run twelve months at the criminal dial 92: red on the parent, green.

### 6b, A ROW CARRIES A WORD ONLY WHERE THE PAGE PRINTS IT: FIGURES STOP 6b (the withheld part BUILT, 531b8d69b)
THE MEASUREMENT (the identifier on the players' record at rest and on every road; why the page is silent):
| identifier's family | where a players' page prints its word | where it is silent, and why |
|---|---|---|
| crime | never, on any players' record or road | WITHHELD: the word is decided by the hall's hold, which no players' record carries (`publicSafe.js`: THE HALL'S HOLD IS DM-ONLY) |
| any, on a veiled power | never | WITHHELD: a reader's page prints nothing that classes a veiled power (AR-4m) |
| arcane, force, faith, commerce | where the town's own record bears it out | THE LOOK'S RULE (POWERS-13): the deciding fact (magic and an arcane house; a guard; a clergy house not answering to the seat; a market or guild) is on the players' record and agrees with the owner's on every record measured; the word is silent on the owner's face too; the page does not tell the same thing elsewhere |
- BUILT for the withheld rows: at the projection's end the identifier reads null (as a row with no modifier reads). Red on
  the parent; plants #148 (the crime clause removed) and #149 (the veiled clause removed, on constructed witnesses: a veiled
  power the page prints given another family's identifier) each red; restored.
- STOPPED for the look's rule, the choices: (A) the identifier rides only where the players' page prints its word, by
  rule (kept iff `governingModifierWordsOf(the players' record)` prints and the ruler is not veiled): pages unmoved by
  construction; (B) it rides as now, a NAMED LIMIT (drawn from the priority dials, names nothing withheld); a key of no
  family (none written today) follows the same choice. Recommended: (A), the guarantee as worded.

### 6c, THE PINS HOLD WHAT THEY GUARD: BUILT, 607495418
- A hidden power needs the infiltrated stress selected by `selectedStresses: ['infiltrated']` with
  `selectedStressesRandom: false`; the key the rows pin passed (`stressTypes`) selects none. The world's pulse can also make
  one in a campaign.
| pin | records that hide a power | records a campaign has run | rosters with a fractional figure |
|---|---|---|---|
| `playersRowsCarryOnlyPrintedShare` (36 births + 24 members) | 3 (0 on the parent corpus: its floor red there) | 23 | 6 |
| `fractionalRosterPrints` (96 members) | 11 (1 before, pulse-made) | 88 | 2 |
- Plants, each floor red and restored: #152 the old stress key (hidden), #153 no month run (campaign), #154 the campaigns at
  a low criminal dial (fractional); #155 no month run (campaign), #156 no stress and four campaigns (hidden), #157 four
  campaigns (fractional).

### 6d, A SUM THAT IS NOT FINITE READS AS SILENT: BUILT, 972308f70
- `sharesOfPrinted` reads a family as unreadable where its figures are each finite but their sum, or a figure's share of the
  whole, is not. `fractionalRosterPrints` (c): three constructed rosters (the sum not finite; a share not finite; each share
  finite and the sum not) read null, and a born town so planted gives, byte for byte, the players' page of the town with a
  missing figure. Red on the parent (shares that are not numbers); plants #150 (the sum clause) and #151 (the share clause)
  each red; restored.

### Pages and faces, parent (the src of ca2c0be11) against the tip (607495418; bb9655b71 changes no behaviour)
| comparison | pages compared | pages moved | threw |
|---|---|---|---|
| FIGURES 3's kept comparison, 600 births (`figcmp-<tier>-<i>`), 19 players' tabs, stamped and unstamped | 22,800 | 0 | 0 |
| my records (120 campaign members, 88 births): players' page unstamped / stamped / the DM's face / the owner's player-view preview, 19 tabs each | 3,952 each, 15,808 | 0 | 0 |

### The gates, by name (CONFIRMED)
| gate | result | red on the parent too? |
|---|---|---|
| `tests/security` whole at 607495418 | 1 red of 2,367 (185 files): `printedFiguresOnPlayersPage` "nothing on the players' path writes a share or a band word outside the helper" | no: 6b's own (a split line); cured in bb9655b71, that file and the rows pin 29 of 29 |
| every test file importing `printedFigures.js` (scan): `tests/security/printedFiguresOnPlayersPage`, `playersRowsCarryOnlyPrintedShare`, `fractionalRosterPrints`, `tests/components/silentFamilyRenders` | green (the first two at bb9655b71; the last two at 607495418, and bb9655b71 moves no behaviour) | - |
| `tests/components` whole at 1d351c456 | 2 red: MOBILE_BASELINE, DESKTOP_BASELINE (`dossierPhoneFloorAllViews`) | yes (FIGURES 4's two, named for the owner) |
| `tsc --noEmit` (domain) | 15 errors, all `src/domain/worldPulse/warTermination.js` | yes, the same 15 |
- NOT re-run after bb9655b71: `tests/security` whole (the one changed line is a line split back; both files that read it green).

### What changed, file by file
- `src/domain/display/printedFigures.js`: the rule (6a), the identifier at the projection's end (6b), the sum (6d).
- `tests/security/playersRowsCarryOnlyPrintedShare.test.js`: campaign records (6a), the identifier arm (6b), the stress key and
  the floors (6c). `tests/security/fractionalRosterPrints.test.js`: (c) (6d), the infiltrated member and the floors (6c).
  `tests/helpers/figuresCorpusKinds.js` (new, 6c). `tests/components/pdfCureIncomeMixServed.test.jsx` (6-zero).

### Stored figures this unit moves (NAMED, not re-recorded)
- First paint (entry static closure, `vendorPdfLazy`, already over): raw 1,217,042 -> 1,217,051 (+9), a fresh build of each
  tree, `VERIFY_DIST=1`. Other chunks not measured.
- The sovereignty lighting census's estate file count: +1 (`tests/helpers/figuresCorpusKinds.js`); the count not read here.
- The mutation sweep: plants #147 to #157 at this lane's numbering (the joiner renumbers); MUTATED_FILES unchanged.

## FIGURES 4: UNIT 5, from 2d8ba9c4ad on 2026-12-06 (written 2026-12-06 15:27 UTC)
**FIGURES STOP 5a**: 5a(i) is (B), a stale expectation, not a regression; it waits on the chair's ruling (the change is written
out below and is NOT applied). 5a(ii) is cured, 5b is measured and named, and a fifth red that 5a's run found is cured.
HEAD taken: 2d8ba9c4ad (the checkout stood at 1e1fcce499; fast-forwarded to the pushed 2d8ba9c4ad). Tip: 7149d1b89 (the last code commit); this STATE commit on top.
CONFIRMED means executed in this seat. Scratch tools (outside the tree): a per-birth measure of the owner's faces and the
players' rows on base e32398b093 and on 2d8ba9c4ad, and a dump of the phone walk's measured lines on both trees.

| item | result | word |
|---|---|---|
| the four reds at 2d8ba9c4ad | all 4 red (the two files run alone: 4 failed, 3 passed) | CONFIRMED |
| 5a(i) owner's face, 600 births (`rc-d13-0..599`, the criminal dial, the arm's own corpus), base e32398b093 against 2d8ba9c4ad | the owner's Economics tab (owner record, owner face, whole text) 0 moved; the owner's PDF prose (`buildPrintProse` on the owner's print record, whole) 0; the PDF view model (`buildViewModel`, `dmView`, whole) 0; the owner's desk income-mix sentence (DM and player view) 0; the owner's income rung 0 | **(B)**, CONFIRMED |
| 5a(i) what moved | the PLAYERS' page rows' rung: 94 of 600 (93 broad -> two or three, 1 two or three -> one source); the stamp follows the page in all 94. The arm's first check reads `incomeMixPoolKey(page.economicState.incomeSources)`; the page is `projectShareVeil`, which now ends in `withPrintedFigures` (the ruled re-take, ARM P), so the page's leading row prints its share over the printed rows and reaches the owner's rung (20 or more) on these three towns | CONFIRMED |
| 5a(ii) witnesses | births whose page rows give another rung than the owner's: 104 of 600 at base, 14 of 600 now; in the arm's corpus (0..29, 5, 16, 35) 1 (21 Dunwell). Cured in 13dbca557: + 51 Altburg, 99 Velikogorod, 146 Uaxachuitz, 597 Divoburg (three directions), 5 witnesses. Red on the parent, green; a mutant drawing the stamp's mix from the owner's rows reds all 5; restored byte for byte | CONFIRMED |
| 5b the one line | `PowerStrata.jsx :: TheFactions`, the Section title on a players' page: "The Powers (9): shares among the powers listed" (46 characters; "The Powers (9)" was under the 45-character bound and not measured). A SPAN at 15px (`FS.lg`) at the walk's phone width (375px) and at desk, classed prose: clears the 14px floor at both. No other measured line was added or removed on any tab: Economics' changed lines ("% of the income listed") replace their own lines, the count unmoved; "Income Sources: shares of the income listed" is 43 characters, not measured. One cause | CONFIRMED |
| `tests/components` whole at 7149d1b89 | 3 red of 3,597 (489 files): MOBILE_BASELINE, DESKTOP_BASELINE (5b's figures), and 5a(i)'s arm (held for the ruling). Against the joiner's list: its 4 less THE STANDING ARM (cured); none new | CONFIRMED |
| a fifth red, not on the joiner's list | `silentFamilyRenders` "income silent, and powers silent ...": green at acb416271b, red from 4f7e366398 (unit 3: a fractional figure now prints, so its +0.5 plant silenced nothing). Cured in 7149d1b89: the plants become not finite on every income row and below zero on every power, as unit 3 amended the parallel plants. Red on the parent, green; a mutant printing an unreadable family's rows reds it; restored | CONFIRMED |
| `tests/lint` whole | 36 red at 7149d1b89 and 36 at 2d8ba9c4ad (a worktree), the same 36 by name (17 files of 239): my two test edits move no walker | CONFIRMED |
| changed | `tests/components/pdfCureIncomeMixServed.test.jsx` (THE STANDING ARM's corpus, 13dbca557); `tests/components/silentFamilyRenders.test.jsx` (two plant lines, 7149d1b89); this file. No file under `src`: `tests/security` and the 600-birth comparison not re-run (not owed) | |

### 5a(i): the three towns, base e32398b093 against 2d8ba9c4ad (owner's view = the owner's own desk, DM and player view alike)
| town | owner's view, base = now | players' page stamp at base | players' page stamp now |
|---|---|---|---|
| Cnocleigh (5) | "Cnocleigh's biggest trade earns a real portion of its living, but none of its trades could carry the place alone." | "Cnocleigh lives on many trades, and no one of them carries the metropolis." | the owner's sentence, word for word |
| Yekegol (16) | "Ask what Yekegol lives on and you will hear more than one trade named." | "Yekegol would hardly notice losing one trade, but could not stand losing several at once." | the owner's sentence, word for word |
| Mahapeth (35) | "Mahapeth's biggest trade earns a real portion of its living, but none of its trades could carry the place alone." | "Mahapeth is not known for any one trade; it lives on many small ones." | the owner's sentence, word for word |

Why the arm is stale: its three checks are (1) the owner's rows and the page's rows give different rungs (non-vacuity), (2) the
stamp is the broad-spread draw, (3) the owner's player view is the two-or-three draw. (3) holds. (1) and (2) pin the page's
rows as the veil left them before the ruled re-take; the re-take gives these three pages the owner's rung, so the stamp is the
owner's sentence (the ruled consequence SENTENCE FOLLOWS THE FIGURE, here on the criminal-dial corpus).

THE SMALLEST HONEST CHANGE (for the chair's ruling; NOT applied): re-seat the arm on three births where the page's rows still
give another rung. Old:
```
// [index, the stamp's line before (pool, vid), the line now (pool, vid)]: Cnocleigh, Yekegol, Mahapeth
  [5, [TWO, 1], [BROAD, 1]],
  [16, [TWO, 2], [BROAD, 3]],
  [35, [TWO, 1], [BROAD, 2]],
  test('Cnocleigh, Yekegol, Mahapeth: the stamp reads the page\'s rows; the owner\'s own view is as before', () => {
```
New (and `const ONE = 'INCOME MIX: one source carries the town';` beside TWO and BROAD):
```
// [index, the owner's line (pool, vid), the page's line (pool, vid)]: Dunwell, Altburg, Uaxachuitz
  [21, [TWO, 2], [BROAD, 3]],
  [51, [TWO, 1], [BROAD, 2]],
  [146, [TWO, 1], [ONE, 4]],
  test('Dunwell, Altburg, Uaxachuitz: the stamp reads the page\'s rows; the owner\'s own view is as before', () => {
```
The body is unchanged. Why it still guards what it guarded: on each new birth the page's rows (as printed now) give another rung
than the owner's (non-vacuity, measured), the stamp is pinned to the page's draw by its annex id and the owner's player view to
the owner's draw by its id (each id matched to its sentence by a scratch run); a composer that counts the owner's rows reds all
three. Run in a scratch worktree whose `src` equals this tip's: green; with that mutant: red; CONFIRMED. The file's header
figure "104 of 600 births at the criminal dial" is base's; at this tip it is 14 of 600 (named, for the same ruling).

### Stored figures for the owner's signing (NAMED, not re-recorded), one cause: the 5b line
- `tests/components/dossierPhoneFloorAllViews.test.jsx :: MOBILE_BASELINE` "Systems/Power": prose 32 -> 33 (chrome 1, sub14 0,
  sub12 0 unmoved).
- `... :: DESKTOP_BASELINE` "Systems/Power": measured 33 -> 34 (sub14 32 unmoved).

### Noted, not a surface
- An Economics tab rendered from the OWNER's record with `playerView` set prints the lane's players' words ("Income Sources:
  shares of the income listed", "% of the income listed") on 600 of 600. No caller renders that: the one caller passing
  `playerView` to the dossier is `PublicDossierView.jsx`, with the served record (PLAUSIBLE, by grep of the callers).

## FIGURES 3: the AMEND (READER CLOSE 4's word), from 1e1fcce499 on 2026-12-06 (written 2026-12-06 13:33 UTC)
**FIGURES AMEND BUILT.** Next: the joiner merges this lane after the fourth join; the stored figures below go to the owner's signing.

**NOT DONE: UNIT 5 (the chair's message of 08:36 UTC, read at 13:37 UTC after the seat passed its context line; not started).**
Another seat takes it: 5a `tests/components/pdfCureIncomeMixServed` (2 red at 1e1fcce499: the owner's-view rung arm, measure
(A) owner's face moved against (B) the arm's comparison stale; THE STANDING ARM's witnesses), 5b
`tests/components/dossierPhoneFloorAllViews` (2 red: MOBILE Systems/Power prose 32 -> 33, DESKTOP 33 -> 34; name the one line).
`tests/components` was NOT RUN whole in this seat. (The owner's DM face and player-view preview over the 19 tabs were measured
identical before against the tip, below; that render does not cover the PDF.)

The seat FIGURES 3 took the lane over at 1e1fcce499 (FIGURES 2's scratch is lost). Each unit is its own commit; each test was
shown red on its parent and green on its commit; each plant was planted alone, shown red, and restored byte for byte. All
CONFIRMED (executed in this seat) unless marked PLAUSIBLE.

| unit | commit | red on the parent | green | plant shown red |
|---|---|---|---|---|
| 1 the manifest debt | bdc9cb2705 | TOTALITY named the lane's two files | the two leave TOTALITY's list (it still names the base's own five) | #143 the stamp's served record taken before the re-take: 15 of 600 births red; #144 a default weight for a figureless row: parts (a) to (c) red |
| 2 a players' row carries no figure but its printed share | acb416271b, 1e0a0bc4d8 | `playersRowsCarryOnlyPrintedShare` red (every road) | 2 of 2 | #145 the cut removed: red |
| 3 a roster with a fractional figure still prints | 4f7e366398, 36f3b98969 | `fractionalRosterPrints` 2 of 2 red (two members print no power) | 2 of 2 | #146 whole figures only again: 2 red; #144 re-anchored, red again |
| 4 (by the chair's message) the saved row's pinned shape | 1e9f0ff111 | `tests/lib/saves.smoke.test.js` "save shapes the row to the supabase schema" red | 16 of 16 | the stamp composed without `law`: red |

- Unit 2, the readers: no players' reader uses an income row's born figure or a power row's born figure (grep of every
  reader: page tabs, Table View, search (it indexes strings only), PDF (its view model copies the power's born figure into a
  field no section reads), Player Book, export, the stamp's composer). The power row's governing modifier is a WORD (an
  identifier such as a council's advisory key), not a figure, and three players' readers use it: the Power tab's chip
  (`PowerTab.jsx`), the Summary tab's chip (`SummaryTab.jsx`) and the PDF's power section (`pdf/sections/PowerStructure.jsx`),
  all through `governingModifierWords.js`; it is on every governing row (288 of 288 players' records of a 36-birth survey).
  It is NOT cut (the brief's STOP clause); the guarantee (no per-row figure but the printed share) holds without cutting it.
- Unit 3, the writer (traced, not changed): the non-whole figure is born in `src/domain/worldPulse/thievesGuild.js ::
  applyGuildToSettlement`, which lifts a guild row to its floor `powerFloorBase + strength × powerFloorRange` (30 + s × 55,
  `src/domain/corruption.js`) unrounded; checked on two members (35.900939... = 30 + 0.107289... × 55, and 35.758013... at the
  first month of the other, later moved by whole points). Who carries it on unrounded: PLAUSIBLE, a whole-point mover.
- Unit 3's pins of the old law, amended by this unit's guarantee (named): in `printedFiguresOnPlayersPage.test.js`, "a fraction:
  silent" now reads `[60.5, 39.5]` as `[61, 39]`, and a figure that is not finite reads silent; the helper arm's non-whole
  case reads `[45, 55]`, with a not-finite and a below-zero case added; the unreadable-family plants "income not whole" and
  "powers not whole" become "income not finite" and "powers below zero". Unit 2 amended RULE A's arm: the stored income row is
  read without the figure that now leaves the players' row.
- Unit 4: the diff was the one key `law: 1` and nothing else (the blocks are matched as any object).
- Follow-ups found by the whole gates (each its own commit, each the unit's own consequence):
  - 1e0a0bc4d8 (unit 2): `tests/security/ledgerLeakCriminalIncome.test.js`, 4 arms red at acb416271b (two "exactly as born",
    two at rest); each diff was the removed born figure and nothing else. They now compare with the born row as a players' page
    carries it; the two "exactly as born" arms stay red with the cut removed (they pin the new law too).
  - 36f3b98969 (unit 3): `tests/lint/contractTestAntiVacuity.walker.test.js` Rule 2 read the fractional test's
    `let MEMBER_RECORDS = []` (filled in beforeAll from births) as a literal behind an "every member" claim; now declared
    without the empty literal. Walker unchanged; red at 1e9f0ff111, green at 36f3b98969.

### The 600-birth comparison (`figcmp-<tier>-<i>`, the kept harness; 19 players' tabs, stamped and unstamped, every fold open)
| comparison | pages compared | pages moved | births equal | threw |
|---|---|---|---|---|
| before (bdc9cb2705, the src of 1e1fcce499) against unit 2 | 22,800 | 0 | 600 of 600 | 0 |
| unit 2 against unit 3 | 22,800 | 0 | 600 of 600 | 0 |
| the owner's DM face, before against the tip (the owner's record, `publicDossier: false`) | 22,800 | 0 | 600 of 600 | 0 |
| the owner's player-view preview, before against the tip (`playerView: true`) | 22,800 | 0 | 600 of 600 | 0 |

### The gates, each directory whole, by name (through `sh scripts/gate-tail.sh`; "before" = a worktree at bdc9cb2705, the src and tests of 1e1fcce499)
| directory | the tip | before | new by name | laid to |
|---|---|---|---|---|
| tests/security | 4 red at 1e9f0ff111 (2,358 passed, 1 skipped), all in `ledgerLeakCriminalIncome` | 0 (FIGURES 2's run) | 4 | unit 2; cured in 1e0a0bc4d8 (the file 24 of 24) |
| tests/lint | 37 red at 1e9f0ff111 | 36 | 1: `contractTestAntiVacuity` Rule 2 | unit 3's test; cured in 36f3b98969 |
| tests/lib | 0 red (1,896 passed) | the third join 675c51380d: 0 red (1,924 passed) | 0 | unit 4 cured the one red |
| tests/domain | 11 red | 11, the same 11 by name | 0 | (the base's) |
| tests/generators | 16 red | 16, the same 16 by name | 0 | (the base's) |
| final re-run at 36f3b98969 | `tests/security` 0 red (2,362 passed, 1 skipped); `tests/lint` 36 red, exactly the before list by name | | 0 | |

- `tests/lint`'s 36 shared reds are the lane's list (34 of the base's + the two tuning-register arms owed to the owner's
  signing). TOTALITY stays red, now by the base's own five files only (four `tests/generators` files and
  `tests/pdf/headlinesStanding.walker.test.js`).

### Stored figures this amend moves (NAMED, not re-recorded)
- The sovereignty lighting census's estate file count (already red on the base): 4,045 at bdc9cb2705 → 4,047 (the two new
  `tests/security` files). FIGURES 2 named 4,043; the two between were not traced here (UNVERIFIED).
- The mutation sweep: plants #143 to #146 at this lane's numbering (the joiner renumbers); MUTATED_FILES gains
  `src/components/new/publicProseCompose.js` and `src/domain/display/printedFigures.js`.
- A pinned shape (unit 4): `tests/lib/saves.smoke.test.js`, the saved row's `publicProse`: old `{ v, blocks, ownWords }`,
  new `{ v, law: 1, blocks, ownWords }`.
- No golden, ceiling, baseline or size re-recorded.

## Commits of FIGURES 2
- acc3c31471: the civility point measured; its WIP test leaves (item 2).
- 6bf34f4f3e: the 6i and 6h arms read the shares a players' page prints (the chair's seven `tests/security` reds).
- 2fa8e0a811: the players' figures read no retired grouping (`tests/lint/noLegacyFactionReaders` red on this lane only).
- 83b9266b91: the prose-numerics fall banked by its own door (183 -> 182).
- 0eda77a2b5: the two arms of the rulings (the income mix follows the printed shares; a figureless roster reads as empty).
- 709a316e7b: the 600-birth render comparison kept in the lane's folder.

## Item 1: the base-versus-cured render comparison (CONFIRMED; the one sentence ruled SENTENCE FOLLOWS THE FIGURE)
- 600 births (thorp, hamlet, village, town, city, metropolis × 100; seeds `figcmp-<tier>-<i>`), each players' page at rest
  (`lib/gallery.js :: atRestDossier`), stamped and unstamped, 19 players' tabs, every fold opened: 22,800 pages on the base
  e32398b093 and 22,800 on ecd1c64994d7. No page threw on either. The births are byte-equal on 600 of 600.
- Pages with a moved line: Economics 1,200 (every town, both states), Power 1,200 (every town, both states); the other 17
  tabs: none.
- Every moved line on Power, and all but 30 on Economics, pairs with a line that differs only in a figure, a standing word,
  or the three strings of `src/data/printedFigureWords.js`.
- The 30: one sentence in 15 towns, stamped Economics only. The income-mix rung of the stamp moves band ("a broad spread"
  to "two or three sources") because the leading share the page prints crosses 20 (16 to 19 on the base, 20 to 28 on the
  tip). On the tip that sentence agrees with the share the page prints. Sent to the chair as a STOP; ruled not a defect
  (below).
- Income Sources shares summing other than 100, read off the rendered Economics pages: 88 of 1,200 on the base, 0 of 1,200
  on the tip.
- The later commits move no rendered line: 2fa8e0a811 removes a read of a key the public projection never serves.

## Item 2: the civility point (CONFIRMED)
- `tests/lib/veilMarksThroughCivility.test.jsx` was green at the base e32398b093 and on ecd1c64994d7. It stated something
  true: the public projection runs the civility pass before the veil records its marks, so the payload's pass after it
  makes no second copy.
- Not kept: the guard lane's `tests/security/veilMarksOnPlayersPage.test.jsx` and `veilMarksPerProducer.test.js`
  (8498e3b822) pin the same order on every producer. A mutant that leaves the civility pass to the payload's boundary reds
  that file (6 of 6 towns) and 9 tests of those two (green, 47 of 47, without it). Removed in acc3c31471.

## Item 3: the gates, each directory whole, read by name against the PDFTIP lists (CONFIRMED)
| directory | red on the tip | of them on the base's list | new |
|---|---|---|---|
| tests/security (2fa8e0a811) | 0 (2,354 passed, 1 skipped) | 0 | 0 |
| tests/domain (6bf34f4f3e) | 11 | 11 | 0 |
| tests/lint (6bf34f4f3e) | 39 | 35 | 4 |
| tests/generators (2fa8e0a811) | 16 | 16 | 0 |

- `tests/security`: on acc3c31471, 7 red (none on the base's list), exactly the chair's seven (6i x5, 6h x2). The 6i arms asserted "no percentage
  recomputed"; the ruled law re-takes each share over the printed rows, so every row is still exactly the born row and the
  figures are now pinned as literals summing to 100 (a mutant skipping the re-take reds all five). The 6h fixture's one
  power carried no figure, so the players' page printed no power; it now carries one, and the LL-8 arm still reds with the
  composed-field withholding switched off.
- `tests/lint`, the four new: `noLegacyFactionReaders` (cured, 2fa8e0a811); `proseNumerics` "a regenerated exact baseline
  cannot make an executed +1 leak green"; `tuningRegister` "no file carries more unregistered named constants" and "the
  six ceilings never rise". The last three are stored figures, NAMED below.

## Stored figures this lane moves (NAMED, not re-recorded)
- Tuning register P2: `src/domain/display/printedFigures.js` 0 → 1 (`WHOLE = 100`), `src/domain/display/publicProse.js`
  0 → 1 (`PUBLIC_PROSE_LAW = 1`); `UNREGISTERED_NAMED_CEILING` 541 → 543.
- Prose numerics: live hits 183 → 182 (`EconomicsTab.jsx:246` percentToken: the "% of income" literal moved into
  `printedFigureWords.js`): BANKED by its own door in 83b9266b91 on the chair's term 4 (no longer only named).
- Writer reach (`writerReach.walker`, already red on the base): `incomeSources on economicState` gains `json-export=R` (the
  world export imports `publicSafe.js`, which now imports `printedFigures.js`; the export calls only `toPublicSafe`, so its
  output is unchanged).
- The sovereignty lighting census's estate file count (already red on the base): 4,037 → 4,043 (the lane's six new test
  files).
- First paint (entry static closure, `vendorPdfLazy :: CLOSURE_BUDGET_BYTES`, already over on the base): raw 1,216,551 →
  1,217,042 (+491), gzip 388,927 → 389,138 (+211), Brotli 326,503 → 326,531 (+28). The lazy engine chunk: 939,664 →
  939,332 raw (−332), gzip −125, Brotli −129 (its ceiling 909,928 already exceeded on the base). engine-core +491 raw.

## Not built, by order
The old save shape (`powerBands.js :: isOldPowerShape`) passes as stored: an open item with the owner.

## The chair's rulings SENTENCE FOLLOWS THE FIGURE (02:36 UTC) and NAME IT, PIN IT (03:00 UTC on 2026-12-06)
- Term 1 (the income-mix sentence): not a defect, nothing cured. A players' page states its mix from the shares it prints:
  15 of 600 towns, stamped Economics only, move band; a named consequence for the owner, not a new wording. Pinned by
  `tests/security/incomeMixFollowsPrintedShares.test.js` (0eda77a2b5): over the 600 births the stamp's income-mix rung is the
  rung of the leading share the page prints; with the stamp's served record taken before the re-take it reds on exactly the
  15 towns of item 1; restored byte for byte.
- Term 2 (a roster with no figure): NAMED LIMIT, for the owner's open item on the old save shape: "on a save whose roster
  carries no figures, the stamped page still names its powers as keepers of traditions while its roster prints none".
  Pinned by `tests/security/figurelessRosterReadsEmpty.test.js` (0eda77a2b5): (a) a minimal hand-built town, stamped and
  unstamped, byte for byte the empty-roster page; (b) a born town with every figure removed, unstamped, byte for byte the
  empty-roster page; (c) stamped, the only differing part is `publicProse.blocks.traditions`. A default share for a
  figureless row reds all three parts. PLAUSIBLE: no hosted save carries such a roster.
- Term 3 (the tuning ceiling): the two arms "no file carries more unregistered named constants than the inventory banked"
  and "the six ceilings never rise" stay RED BY NAME, owed to the owner's signing (541 -> 543):
  - `WHOLE = 100` in `src/domain/display/printedFigures.js`: not a tunable; it is the whole every printed family of shares
    sums to, a definition of a percentage, not a value anyone tunes.
  - `PUBLIC_PROSE_LAW = 1` in `src/domain/display/publicProse.js`: not a tunable; it is the stamp's law marker, an identity
    a save carries so the page knows which law composed it.
- Term 4 (the prose-numerics fall): banked by the baseline's own door in 83b9266b91: 183 -> 182, percentToken 43 -> 42,
  the one removed row reviewed, 15 pure line re-addresses (identical on e32398b093), none added; the +1 arm re-pointed
  (183 exceeds 182); a planted +1 leak in src reds three arms.
- Term 5: writerReach's export path, the estate file count and the first-paint bytes stay NAMED (above), for the join's
  list and the owner's signing.
- The 600-birth render comparison is kept in `docs/chair/2026-12-04/fifteenth/figures/harness/` (709a316e7b), with how to
  re-run it.

## FIGURES BUILT (the gates on 709a316e7b, whole, by name; CONFIRMED)
- `tests/security`: 0 red (2,358 passed, 1 skipped).
- `tests/lint`: 36 red = 34 of the base's 35 by name + the two tuning-register arms (owed to the owner's signing, 541 -> 543).
  The base's 35th, `proseNumerics` "path + line + category + snippet debt exactly matches the committed baseline", is
  green: the baseline was banked by its door (83b9266b91).
- `tests/domain` (11, all the base's) and `tests/generators` (16, all the base's) were run whole before; no file of either
  directory changed since, and the source changed only by 2fa8e0a811 (a read of a key the players' record never carries).
