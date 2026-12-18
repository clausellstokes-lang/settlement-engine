# TOWN PEOPLE 1: STATE

A builder of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy). Branch `lane/town-people-2026-12-18`, made at
`6a69553748aaf114db7a1b3745195acfa27b1fc9` (the tip of `lane/amend-2026-12-18`: the twelfth merge with AMEND 1's
measure). Start file: `docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-PEOPLE-1.txt` on `lane/chair-2026-11-08`
at `4724b1ed530e` (sha256 `1d68135b...c191`, matched). Domain and store work only: no page, no mark, no word on a
screen.

## Pushes

1. (P0) THE ONE DOOR: this push. Its full sha is sent to the chair the moment it lands (another builder is seated on it).

## THE DOOR AND THE DELTA, IN PLAIN WORDS (enough to add a kind of change from this file alone)

FILES: `src/domain/townEdit/door.js` (the door), `src/domain/townEdit/delta.js` (the delta's shape and its check),
`src/domain/townEdit/kindTable.js` (the table of kinds), `tests/helpers/townEditProof.js` (the proof of R1).

THE SAVED TOWN is a library row as the store holds it in `savedSettlements`: `{ id, settlement, ...the row's other
keys }`, the town's record under `settlement`. The door is handed the whole row so that canon is read where the
store keeps it (`phase`, `canonizedAt`, `campaignState`, or the same on the record).

THE DOOR: `applyTownChange(save, change)`, where `change` is `{ kind: '<word>', ...the kind's own fields }`. It
returns `{ ok: true, town, delta }` (town: the next row, `{ ...save, settlement: next }`, every other key of the row
carried as it was) or `{ ok: false, code }`. Its order: no record, `no_settlement`; a canon town (`isCanonSave`),
`canon_locked`, before any kind runs; not an object or no `kind` word, `bad_change`; a word no kind carries,
`unknown_kind`; then the kind runs on A COPY of the record and a copy of the change (`deepClone`), so what the door
was handed is never changed; a kind's refusal `{ ok: false, code }` is handed through with its code; a kind's delta
that is not a list of well-formed lines, `bad_delta` (with `detail: { index, fault }`). `runTownChange(kinds, save,
change)` is the same door with the table handed in (`kindsByWord(table)` builds it), for cases with kinds of their
own.

A KIND OF CHANGE is a module whose default export is `{ kind: '<word>', apply(settlement, change) }`. `apply` is handed
the copy and may change it in place; it returns `{ ok: true, settlement, delta }` or `{ ok: false, code }`. It may draw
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

THE PROOF OF R1: `unlistedDifferences(before, after, delta)` walks two records and returns every difference no line
lists; `expectOnlyListed(...)` throws naming them. It matches the lists of `COLLECTIONS` item by item by key (people
and ties by `id`, institutions by `name`, powers by `faction` inside `powerStructure`): an item only after is an add,
only before a remove, in both a change of each differing top key. The common items standing in another order is a
change of `{ kind: 'part', name: '<the list's path, dots between>' }` with `field: 'order'`. A list whose items lack
the key or repeat it is compared as a plain part. A key holding `undefined` is the same as no key. A line covers a
difference when it names the same thing with the same op; a change line without a field covers every field of the
thing.

## WHAT IS BUILT

(P0) the door, the delta, the table (empty: no kind yet), the proof.

## THE CASES

| Case | File | Red first on the base | Plant (taken out, sha256 equal) |
|---|---|---|---|
| T2: the input never changed (a deep-frozen row and change); every other key of the row carried | `tests/domain/townEdit/door.test.js` | the file does not load on `6a69553748aa` (no door) | the copy taken out (`apply(settlement, ...)`): 2 red; sha `dc20fe52c561644d` before and after |
| T2: the same town and change give the same result twice | same | as above | (held with the first) |
| T3: a canon town refused by row `phase`, row `canonizedAt`, `campaignState`, the record's `phase`; no kind runs; nothing changed | same | as above | the canon line taken out: 5 red; sha equal |
| the door's refusals; a malformed delta refused (seven shapes) | same | as above | the delta check taken out: 7 red; sha equal |
| the proof finds each unlisted difference by its thing (person, tie, institution, power, part, order) and passes a listed one | `tests/domain/townEdit/proof.test.js` (on a forged village, seed `amend-m2-2`) | the helper does not load on the base | every op covered alike: 1 red; the order check taken out: 1 red; sha `af9e298a90b556f8` before and after |

T1 and T4 to T9 come with the kinds of (P1) and after.

## CHOICES MADE, FOR STRIKING

1. The door takes the whole saved row, not the record alone, so that canon is read wherever the store keeps it.
2. The proof of R1 lives under `tests/helpers/` (only cases use it), not under `src/`.
3. A kind that throws is not caught by the door: the throw reaches the caller (no refusal code hides a fault).
4. The order of a list is a change of its own (`field: 'order'`); a person added at the end moves no order.

## FOR THE MERGER

- `src/domain/townEdit/kindTable.js`: each kind's builder adds ONE line; the lines join one by one, in any order.
- `src/domain/townEdit/delta.js :: THING_KINDS` and `tests/helpers/townEditProof.js :: COLLECTIONS`: a builder whose
  change touches a new list adds one row to each.

## SIGNED BY THE SEAT (N-96)

None.

## FOR THE OWNER'S SIGNING

None.

## RESUME PLAN

A successor on another account starts here alone.
1. `git fetch origin lane/town-people-2026-12-18` and stand at its tip; `npm ci`.
2. Run the cases by name: `sh scripts/gate-tail.sh npx vitest run tests/domain/townEdit/door.test.js
   tests/domain/townEdit/proof.test.js`.
3. Read the chair's file (`docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md` on
   `lane/chair-2026-11-08`) for entries newer than 19:20 UTC on 2026-12-18 that name TOWN PEOPLE.
4. Next unit: (P1) add and remove a person, per the start file: the new person on their own stream keyed by a new id
   from a counter in the town's record (D2); their tie by `drawTies` with them alone as source; memberships; goal on
   their own stream. Before building a removal that would leave a page printing an empty line, measure which pages
   assume the person and send the chair the list (that ends the turn). Then (P2) the working copy, then (P3).
