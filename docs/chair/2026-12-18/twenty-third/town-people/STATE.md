# TOWN PEOPLE 1: STATE

A builder of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy). Branch `lane/town-people-2026-12-18`, made at
`6a69553748aaf114db7a1b3745195acfa27b1fc9` (the tip of `lane/amend-2026-12-18`: the twelfth merge with AMEND 1's
measure). Start file: `docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-PEOPLE-1.txt` on `lane/chair-2026-11-08`
at `4724b1ed530e` (sha256 `1d68135b...c191`, matched). Domain and store work only: no page, no mark, no word on a
screen.

## Pushes

1. (P0) THE ONE DOOR: `d21a268f1ff7062e42d137421792aea62271eee1`, sent to the chair (another builder is seated on it).
2. (P1), first half, ADD A PERSON: `af9d3a80276e0e65ca45b2812ad78174952a3eae`.
3. The measure before the removal: `650e57ebc1a28517b1529063af8cc2ffef91d90f`. RULED by the chair at 21:02 UTC: the add
   stands with A1 to A4; the removal ruled (R-1 to R-10); the door's two changes D-1 and D-2 first.
4. D-1 AND D-2, the door's two changes: `8093fd6356009c2da51f7ef6d8a0bc82bd659006`, alone, sent to the chair.
5. A2 and R-7's measure, with a STOP on R-7 (below): `8168816ea0cbde427ac439171b543b2fd4a6f53f`.
6. A4, as the chair ruled at 21:32 UTC (the site held no bound): `f277fca8d5093adca8c5928bb650969489e50457`.
7. The close: the chair's rulings of 21:36 UTC written into the RESUME PLAN: this push. A successor is seated on it.

## THE DOOR AND THE DELTA, IN PLAIN WORDS (enough to add a kind of change from this file alone)

FILES: `src/domain/townEdit/door.js` (the door), `src/domain/townEdit/delta.js` (the delta's shape and its check),
`src/domain/townEdit/kindTable.js` (the table of kinds), `tests/helpers/townEditProof.js` (the proof of R1).

THE SAVED TOWN is a library row as the store holds it in `savedSettlements`: `{ id, settlement, ...the row's other
keys }`, the town's record under `settlement`. The door is handed the whole row so that canon is read where the
store keeps it (`phase`, `canonizedAt`, `campaignState`, or the same on the record).

THE DOOR: `applyTownChange(save, change)`, where `change` is `{ kind: '<word>', ...the kind's own fields }`. It
returns `{ ok: true, town, delta, left }` (town: the next row, `{ ...save, settlement: next }`, every other key of the
row carried as it was; `left`: what the change leaves for the maker, below) or `{ ok: false, code }`. Its order: no record, `no_settlement`; a canon town (`isCanonSave`),
`canon_locked`, before any kind runs; not an object or no `kind` word, `bad_change`; a word no kind carries,
`unknown_kind`; then the kind runs on A COPY of the record and a copy of the change (`deepClone`), so what the door
was handed is never changed; a kind that THROWS is caught (D-1): `kind_failed`, with `detail` the fault's message, and nothing the door was handed
is changed; a kind's refusal `{ ok: false, code }` is handed through with its code; a kind's delta that is not a list
of well-formed lines, `bad_delta` (with `detail: { index, fault }`); a kind's `left` that is not a list of well-formed
lines, `bad_left`. `runTownChange(kinds, save,
change)` is the same door with the table handed in (`kindsByWord(table)` builds it), for cases with kinds of their
own.

A KIND OF CHANGE is a module whose default export is `{ kind: '<word>', apply(settlement, change) }`. `apply` is handed
the copy and may change it in place; it returns `{ ok: true, settlement, delta, left? }` or `{ ok: false, code }`. It may draw
only from streams keyed by what it is handed (the same town and change must give the same result): never a clock,
never `Math.random`, never the store, the browser or the network. TO ADD ONE: write the module under
`src/domain/townEdit/` and add ONE line to `kindTable.js`: `export { default as <name> } from './<file>.js';`. Two
kinds of one word make the table throw at the first call.

THE DELTA: a list of lines `{ op, thing, field?, cause }`. `op` is `add`, `change` or `remove`. `thing` names the
thing, never by its place in a list: `{ kind: 'person', id }`, `{ kind: 'tie', id }`, `{ kind: 'institution', name }`,
`{ kind: 'power', name }` (a power's name is its `faction` word), or `{ kind: 'part', name }` for any other top-level
key of the record (`pressureSentence`, `economicState`, ...). `field` only on a `change`: the one top key of the thing
that changed (for a part, its second-level key); absent, the line covers the whole thing. `cause` is a short code,
never a sentence. The kinds of thing are `THING_KINDS` in `delta.js`; a builder whose change touches a list not named
there (the crises, for one) adds it there and in the proof's `COLLECTIONS`.

WHAT A CHANGE LEAVES (D-2): `left`, a list beside the delta of what the change leaves for the maker: an institution
with no one to speak for it, a role no one could take, the maker's own words on a removed person, a line that still
names a removed person. It is NOT a difference of the record, so it is never a delta line and the proof of R1 never
reads it. One line is `{ thing, cause, where? }`: `thing` in the delta's own shape, `cause` a short code, `where` (a
short address in words) only where the cause needs one; no `op`. `delta.js :: leftFault` checks it. A kind that leaves
nothing returns no `left`, and the door hands an empty list.

THE PROOF OF R1: `unlistedDifferences(before, after, delta)` walks two records and returns every difference no line
lists; `expectOnlyListed(...)` throws naming them. It matches the lists of `COLLECTIONS` item by item by key (people
and ties by `id`, institutions by `name`, powers by `faction` inside `powerStructure`): an item only after is an add,
only before a remove, in both a change of each differing top key. The common items standing in another order is a
change of `{ kind: 'part', name: '<the list's path, dots between>' }` with `field: 'order'`. A list whose items lack
the key or repeat it is compared as a plain part. A key holding `undefined` is the same as no key. A line covers a
difference when it names the same thing with the same op; a change line without a field covers every field of the
thing.

## WHAT IS BUILT

(P0) the door, the delta, the table, the proof.

(P1) ADD A PERSON, `src/domain/townEdit/addPerson.js`, the kind `add-person`, one line in `kindTable.js`. THE CHANGE:
`{ kind: 'add-person', role, institution, name? }`. `role` is a face the simulator knows (a key of
`src/generators/people/poolMap.js :: POOL_BY_TITLE`; `addablePersonRoles()` lists them for the page) or the face of
the chosen institution; `institution` is the name of one of the town's institutions or null; `name` is the maker's
typed name, or absent for one drawn from the town's culture. THE CIVILITY GUARD IS ASKED HERE, in `addPerson.js`,
before anything is stored (`src/lib/civility.js :: checkCivility`; refusal `name_refused`). WHAT IT DOES, as the
forge does it for a born face: the id `npc_added_<n>` from the record's counter `townEditCounters.person` (D2); the
body by the forge's own birth of one face (`generateSingleNPC`, the title's lines settled, the one hook, the
holder's form of the title), reading the lines the town's people hold so none is used twice, a drawn name another
person carries drawn again; the memberships from the institution's backing, rank not dealt; the standing by the
structural pass, the newcomer's card alone kept; the one tie by `drawTies` with the newcomer alone as source; the
goal by `dealGoals` with every other person kept. Streams: the town's seed forked `town-edit`, `person`, the new id,
then one label per step. THE DELTA: the person added, their tie added, the counter changed. Refusals:
`unknown_role`, `unknown_institution`, `name_refused`, `name_taken`, `name_too_long` (detail: the bound), `bad_name`
(a line break or a control character), `no_seed`. A4: a typed name is trimmed, a run of spaces folded into one, and
held to 1 to `TYPED_NAME_MAX` (60, exported from `addPerson.js` for the adding page's field); empty after trimming is
no name, and the simulator names the person. The door now hands a kind's refusal `detail` through. About 12 ms a change on a village.

## THE CASES

| Case | File | Red first on the base | Plant (taken out, sha256 equal) |
|---|---|---|---|
| T2: the input never changed (a deep-frozen row and change); every other key of the row carried | `tests/domain/townEdit/door.test.js` | the file does not load on `6a69553748aa` (no door) | the copy taken out (`apply(settlement, ...)`): 2 red; sha `dc20fe52c561644d` before and after |
| T2: the same town and change give the same result twice | same | as above | (held with the first) |
| T3: a canon town refused by row `phase`, row `canonizedAt`, `campaignState`, the record's `phase`; no kind runs; nothing changed | same | as above | the canon line taken out: 5 red; sha equal |
| the door's refusals; a malformed delta refused (seven shapes) | same | as above | the delta check taken out: 7 red; sha equal |
| the proof finds each unlisted difference by its thing (person, tie, institution, power, part, order) and passes a listed one | `tests/domain/townEdit/proof.test.js` (on a forged village, seed `amend-m2-2`) | the helper does not load on the base | every op covered alike: 1 red; the order check taken out: 1 red; sha `af9e298a90b556f8` before and after |

| T1, T8: on the fourteen towns of AMEND 1's scripts (every size from a thorp to a metropolis), adding a person with an institution and one with none changes only what the delta lists; the newcomer has a goal, one hook, one tie as source, and no line another person holds (a tell or speech only where the town holds every line of its pool, as the forge) | `tests/domain/townEdit/addPerson.test.js` (towns in `tests/domain/townEdit/townEditTowns.js`) | the file does not load on the base (no kind) | `sources` taken out of the tie draw: red; the held lines emptied: red; every other card touched on the way out: red; sha `7e316afc8c6f09e6` before and after (taken before the one type cast added after; the cast changes no behaviour) |
| T2: the town deep-frozen and unchanged; the same change gives the same town twice | same | as above | (the door's plants hold it) |
| T5: the id from the counter, never one the town has used, after a removal too, an id on the roster stepped over | same | as above | the counter not stored: red; sha equal |
| T6: the maker's words and hides (`_userEdits`, `userCanon`) the same after; no line names them | same | as above | (held by T1: any write there is an unlisted difference) |
| T7: a change carrying looks, a tell or speech sets none of them | same | as above | (the kind reads no such field) |
| refusals, canon included | same | as above | |
| A4: trim and fold; 60 passes, 61 is `name_too_long` with the bound; a line break and a control character are `bad_name`; empty is the drawn name | `tests/domain/townEdit/addPerson.test.js` | 1 of 7 red at `8168816e` with the new case | the bound, the fold, the refusal each taken out: 1 red each; sha `245b8c425357fb59` before and after (the last plant; the first two at the regex form, `9e66e0396607b1c3`, before lint asked for a code-point check) |
| D-1: a kind that throws is `kind_failed` with its message, the town unchanged | `tests/domain/townEdit/door.test.js` | 7 of 23 red at `650e57eb` with the new cases | the catch rethrowing: 1 red; sha `80d68a9cf38601b7` before and after |
| D-2: `left` handed through; none given is `[]`; five malformed shapes are `bad_left` | same | as above | the check taken out: 5 red; no empty list given: 2 red; sha equal |

T9, THE FORGE UNTOUCHED: no file under `src/generators/`, `src/data/` or `src/kernel/` changes on this lane
(`git diff --stat 6a69553748aa -- src/generators src/data src/kernel` is empty); the kind calls the forge's own
functions and changes none. T4 comes with the removal.

GATES BY NAME, red on the base and not this lane's (COMMON: no repair of unrelated gate failures):
`tests/lint/domainAnyCastBaseline.test.js` and `tests/lint/domainStrictBaseline.test.js`, 4 red on
`6a69553748aa` and the same 4 here; no file of this lane is named in them.

## R-7's MEASURE: THE SEAT'S HOLDER REMOVED (a STOP sent to the chair)

`node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-seat.mjs`: on the fourteen towns, the seat's holder
(`seatHolder.js :: seatCandidatesOf`, first) removed with their ties, and the ranks below them closed up by one (R-6).

| town | holder removed | the readers read next | how | vacant modifier / keeper |
|---|---|---|---|---|
| thorp/plains/road | the head shepherd (rank 1) |  | no one | false/false |
| hamlet/forest/isolated | the steward (rank 1) |  | no one | false/false |
| village/hills/river | the boat-master (rank 1) | the fishmonger | the power's next first | false/false |
| village/coastal/port | the boat-headman (rank 1) | the salt master | the power's next first | false/false |
| town/riverside/road | the senior guild master (rank 1) | the granary keeper | the power's next first | false/false |
| town/mountain/mountain_pass | the master smith (rank 1) | the customs collector | the power's next first | false/false |
| town/desert/crossroads | the senior guild master (rank 1) | the customs collector | the power's next first | false/false |
| city/plains/crossroads | the senior guild master (rank 1) | the mint master | the power's next first | false/false |
| city/coastal/port | the monarch (rank 1) | the chief magistrate | the power's next first | false/false |
| city/forest/river | the senior guild master (rank 1) | the chief magistrate | the power's next first | false/false |
| metropolis/riverside/port | the exchange master (rank 1) | the master of granaries | the power's next first | false/false |
| metropolis/hills/road | the senior guild master (rank 1) | the master of granaries | the power's next first | false/false |
| village/mountain/isolated | the master of the hunt (rank 1) | the alewife | the power's next first | false/false |
| town/plains/port | the senior guild master (rank 1) | the wharfinger | the power's next first | false/false |

So the seat PASSES in 12 towns (the governing power's next first, by R-6's close-up) and stands EMPTY in 2 (the thorp
and the hamlet, where the holder was the governing power's only member). THE STOP: the simulator's one writer of the
empty-seat state is the `succession_void` crisis's branch in `src/generators/power/stressFactions.js` (near line 161):
it adds `vacant` to the governing power AND halves its power, multiplies the noble powers' by 1.8 and appends to their
descriptions "The succession crisis has transformed latent noble power into active leverage. Every claimant needs their
backing." Run for a removal, that writer would print a succession crisis that did not happen and move the worked-out
power figures. The `vacant` modifier alone (with no keeper, as no member stands) is read by `seatKeeper.js`, whose
keeper line is then empty. Not built; the chair's word asked. The readers' pages (Overview, Power, Summary) and the
record's battery are not yet measured for this table.

## THE MEASURE BEFORE THE REMOVAL (sent to the chair; the removal waits on its word)

`node docs/chair/2026-12-18/twenty-third/town-people/scripts/m-remove.mjs`, on the fourteen towns (492 people): what
names a person outside their own card and their own ties, by id or by name in words, summed over every person.

| Where | By id | By name | Towns | Read by |
|---|---|---|---|---|
| another person's goal, its intent's target (`npcs[].goal.intent.short/long.target.id`) and its words (`goal.short/long`) | 306 | 304 | 13 | the People tab (goal lines) |
| another person's secret (`npcs[].secret.what/stakes`) | 0 | 56 | 12 | the People tab, the secrets |
| the prominent tie (`prominentRelationship`) | 0 | 20 to each of its five fields | 10 | Overview, Summary |
| a handler (`npcs[].allegiance.handler`) | 19 | 0 | 4 | the People tab, Who runs this town (the maker's own pages) |
| the pressure line (`pressureSentence`) | 0 | 12 | 6 | Overview, Summary, the map's inspector |
| a crisis's cast role (`stress.cast.roles[]`, and the same in `stressors`) | 8 | 8 | 4 | the Crisis tab |
| a crisis's lever holder (`stress.cast.levers[].holderId/holderName`, and `stressors`) | 7 | 7 | 2 | the Crisis tab |

LEFT WITHOUT A PERSON by a removal: an institution whose only face they are (477 of 492 people); a power's first
(74); the seat (14, one a town). The Power tab already prints a line for a power with no member and prints the
ranks it finds; the Institutions tab carries a house with no face as `face: null`.

## CHOICES MADE, FOR STRIKING

1. The door takes the whole saved row, not the record alone, so that canon is read wherever the store keeps it.
2. The proof of R1 lives under `tests/helpers/` (only cases use it), not under `src/`.
3. STRUCK by the chair (D-1): a kind that throws is now caught as `kind_failed`.
4. The order of a list is a change of its own (`field: 'order'`); a person added at the end moves no order.
5. An added person's memberships carry no rank: the ranks the town's people hold are not dealt again (dealing them
   would move other people's cards).
6. An added person is dealt no hidden allegiance, no very rare secret, and no political overlay of the forge's
   whole-cast enrichment; the "How they deal" pass of the pairs is not run for them. Each could be added as its own
   step on the newcomer's stream.
7. A person with no institution carries `institution: null` and no memberships.
8. A drawn name another person carries is drawn again (up to eight times, then `name_taken`), never disambiguated:
   the forge's display-name pass would rename the other person too.
9. The tie's words are drawn without the town's other ties' words held (the tie writer holds only the words of the
   ties it draws in one call): a newcomer's tie may repeat another tie's sentence.
10. An added person's power band reads the record's stored config, not the regeneration's seat law.
11. A2 BUILT (its find RULED at 21:36 UTC: build the settle's hold, see RESUME PLAN 5c): the add hands the town's people's "How they deal" lines as `heldDealing`, as the forge's reroll does
    (`regenerationPreservation.js :: keptDealingOf`). FOUND: that option reaches only a titled face's first draw
    (`presentationOnce`); the title's draw-free settle step that follows (`poolMap.js :: settleTitleLines`) takes the
    next ADMITTED line without holding the town's lines, so a held line can still come back. On `amend-m2-7` (a city)
    an added "the master fishmonger" takes the fish market's face's line. The forge's reroll does the same. So no T1
    assertion on it; told to the chair.

## FOR THE MERGER

- `src/domain/townEdit/kindTable.js`: each kind's builder adds ONE line; the lines join one by one, in any order.
  This lane's line: `export { default as addPerson } from './addPerson.js';`.
- `tests/lint/entropyRootCensus.walker.test.js`, the `createPRNG(` counts (lines near 830 and 850): every lane that
  adds a root moves them; the merger adds the moves.
- `src/domain/townEdit/delta.js :: THING_KINDS` and `tests/helpers/townEditProof.js :: COLLECTIONS`: a builder whose
  change touches a new list adds one row to each.

## SIGNED BY THE SEAT (N-96)

- `tests/lint/entropyRootCensus.walker.test.js`: the `createPRNG(` count 35 -> 36 in src/domain and 47 -> 48
  whole-src, one site: `src/domain/townEdit/addPerson.js`, the root of an added person's own streams.

## NEW STORED KEY (D2, ruled by the chair; the owner's to strike)

- `townEditCounters` on the town's record: `{ person: <the next number> }`, the counter of D2. Nothing else is
  added to the record's shape.

## FOR THE OWNER'S SIGNING

None.

## RESUME PLAN

A successor on another account starts here alone.
1. `git fetch origin lane/town-people-2026-12-18` and stand at its tip; `npm ci`.
2. Run the cases by name: `sh scripts/gate-tail.sh npx vitest run tests/domain/townEdit/door.test.js
   tests/domain/townEdit/proof.test.js tests/domain/townEdit/addPerson.test.js` (37 green).
3. Read the chair's file (`docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md` on `lane/chair-2026-11-08`)
   for entries after Z-9 naming TOWN PEOPLE; the chair's message of 21:02 UTC on 2026-12-18 (the removal's rules R-1 to
   R-10, A1 to A4, the order) should stand there. Its words govern this plan.
4. THE ORDER THE CHAIR GAVE: D-1 and D-2 (DONE), the removal with R-7's measure inside it and A2 (A2 DONE; the measure
   DONE, its STOP sent: wait for the chair's word on the empty seat), then (P2) the working copy, then A1 with A3, then
   (P3).
5. THE REMOVAL, as ruled: `src/domain/townEdit/removePerson.js`, kind `remove-person`, `{ kind, id }`, refusal
   `unknown_person`; one line in `kindTable.js`. Streams: the town's seed forked 'town-edit', 'remove-person', the
   removed id, then a label per step and per person written. Rule: no name left hanging, nothing refused; whatever
   named the person is made again by the function that made it on the town as it now stands, everything else held;
   what cannot be is emptied and put in `left`. R-1 goals (`people/goals.js :: dealGoals`, keep every card but those
   whose goal names the person) and secrets (their writer) that name them, the simulator's line under a maker's words
   too; R-2 ties from and to removed, a person whose own tie pointed at them draws a new one (`drawTies`, sources that
   person); R-3 the prominent tie (`narrativeGenerator.js :: genRelNarrative` over the ties now) and the pressure line
   (its writer); R-4 a handler by the allegiance's own rule (`domain/people/allegiance.js`), else none and `left`
   `handler_none`; R-5 a crisis's cast role and a lever's holder by `src/domain/crisis/crisisCast.js` on the town now,
   the least that leaves the cast true, `stress` and `stressors` together, a role no one can take dropped and `left`
   `role_empty`; R-6 a power's ranks close up (no draw), each a change line; R-7 the seat per the chair's word on the
   STOP above (`seat_passed` / `seat_empty`); R-8 `no_face`; R-9 the maker's words and hides on the removed person
   untouched, each in `left` by its address (`makers_words_on_removed`, `hide_on_removed`), the maker's words elsewhere
   naming them in `left` (`makers_words_name_removed`); R-10 a last walk (the name as whole words) putting whatever
   still names them in `left` (`still_names`, with where), and a word in STATE on what `simulationTrace` and
   `generationCoherenceReceipt` hold of a person and whether any page prints from them. CASES: T4 for every person
   anything names on the fourteen towns; T1 on every removal; the chain (the smallest town emptied one by one, and a
   town with a crisis cast); the record's battery (`src/domain/coherence/recordBattery.js`, called as the forge's
   receipt calls it) finds nothing new after an add and after a removal; render cases of the People, Power,
   Institutions, Crisis, Overview and Summary tabs after each kind of removal, no throw and no hole; a page that
   prints a hole NAMED for the pages' builder. The measure `scripts/m-remove.mjs` lists what names a person.
5a. R-7 RULED BY THE CHAIR AT 21:36 UTC: option (ii). The seat is left with NO HOLDER AND NO MODIFIER (never the
   `vacant` mark: it is the succession crisis's, and its one writer moves figures and prints a crisis that did not
   happen), and the door lists it: `left` `seat_empty`. The seat's own reader already knows that state
   (`seatHolder.js`: nobody qualifies, null). Where the seat passes to the governing power's next first (12 of the
   fourteen towns, `scripts/m-seat.mjs`), `left` `seat_passed` with both names. STILL TO MEASURE, AS CASES, on the two
   towns where it stands empty (thorp `amend-m2-0`, hamlet `amend-m2-1`) and on two where it passes: the lines the
   Overview, the Power tab and the Summary print for the seat, quoted in the message to the chair, and the record's
   own battery. STOP only if a printed line says something that did not happen (a succession, a crisis, a keeper who
   is not there) or the battery goes red by the removal; then name the line and its writer. WHO FILLS AN EMPTY SEAT:
   an add into the governing power takes rank 1 there (A3), so the seat is held again by the people's own rule; one
   case.
5c. A2's FIND RULED: BUILD IT. `src/generators/people/poolMap.js :: settleTitleLines` takes one more OPTIONAL
   argument, the lines it must hold off (the town's "How they deal" lines), used by the add alone; with it absent
   every forged town is byte for byte as before, proved by the forge's own stored copies and gates, run by name and
   read with the gate reader (T9). The forge's reroll is NOT changed: name it under CHOICES for the list of things to
   fix. Then the T1 assertion in `addPerson.test.js`: an added person repeats no line the town holds (the "How they
   deal" line included).
5b. R-9's PIN (the chair, 21:32 UTC): a case that after a removal and a later add, no person answers to the removed
   person's key (an added id is never reused, a born id never reissued by a removal); the share's hides and the
   secret's own writing on the removed person left as they are and listed (`hide_on_removed`).
6. (P2) THE WORKING COPY, per the start file; then A1 (the full-detail table first, pushed; then each printed line
   dealt to the newcomer by its writer; the security case on the reader's page, a find BY MESSAGE ONLY) with A3 (the
   newcomer's rank after the last held where the forge ranks every member); then (P3).
