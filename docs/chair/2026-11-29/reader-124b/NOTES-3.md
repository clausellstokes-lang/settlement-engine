# READER 124b 2, the third read: point 124b at the code of 3095329bd, for a landing against b340f50a0

This seat resumes READER 124b (NOTES.md, NOTES-2.md), which stopped for the account move with no FINAL sent. Its scratch is lost; its tools
are in `tools/`, `tools2/`, `tools3/`. This seat's tools are in `tools4/`, its results in `results4/`. STATE.md holds the state.

- **CONFIRMED** means I executed it in this container; **PLAUSIBLE** means I read it.
- Every hour comes from `date -u`.
- What NOTES-2 lists as CONFIRMED is not repeated, except where the chair's start message names it (the merge re-made).
- The trees, all outside the repository: the code judged, 3095329bd (`/home/user/wt-tip`); the line b340f50a0 (`/home/user/wt-line`); the
  merge of the survey 2b3267b21, which is the code before the stopper cures (`/home/user/wt-merge`); two scratch copies of the tip for
  plants (`/home/user/wt-plant`, `/home/user/wt-plant2`). Every plant is restored after its run and the tree checked clean.
- The page harness is the builder's (rename-tail's `build-k3.mjs`, `rboot-plain.mjs`, `rename-harness.jsx`, `plans/plan-{C,V}.json`, the
  same bytes as at baae9f1b7). Renames go through the real zustand + immer slice (`store.getState().renameFaction(i, name)`).
- THE NAMES ARE ORDER-FLIPPING in every run of this seat: the power whose current name sorts first (by code point, the order a `<`
  tie-break reads) gets the new name that sorts last ("The Alder Compact" … "The Yew Compact"). So every tie that is broken on the name
  flips; the result does not hang on the names chosen (the fault of the first coup arm, NOTES-2).

## S1. STOPPER, sent at 09:32 UTC: `rulingPowerCoup.js :: coupContenders` breaks a tie on the NAME, and is read at view time

**The site (PLAUSIBLE, by reading the tip).** `coupContenders` maps every power that is not the seat and not its holder to
`{ name, archetype, power, weight }`, drops the criminal and the powerless, sorts with `byWeightDescThenName` (weight, then power, then
`a.name < b.name`), and keeps the first three. Its readers at view time:
- `display/stateProse/powerStateProse.js`: the Power desk's challenger is `readings.contenders.challengers[0].name` (handed in by
  `components/new/powerDeskRead.js :: powerDeskReadings` and by `display/stateProse/printProse.js` for the PDF);
- `dossier/powerStrata.js :: derivePowerStrata`: the contenders "in the derivation's own order", the first three;
- `components/dossier/EngineSections.jsx`: the challengers listed in order.
It also runs at generation (`generators/power/factionStanding.js`, `generators/people/castPowers.js :: contendersOf`) and at pulse time
(`worldPulse/coup.js`, `stressorDynamics.js`, `stressorGates.js`, `convergence.js`, `irregularForce.js`).
The coercion table gives equal factors to government, civic, religious and occupation (1.0), to craft and labor (0.85), to outsider and
other (0.9): two such powers of equal `power` tie on weight and power, and the name decides.

**It is in no record (CONFIRMED by grep).** K8-INVENTORY.md (iv) lists six rows; `coupContenders` is not one. Neither the builder's rename
record, nor the chair's RULINGS-RENAME-BUILD.md, nor the decision queue, nor a test names its tie-break as decided. The module's head says
"sorts tiebreak on plain codepoint order (never localeCompare)": a rule against locale collation, not a ruling about renames.

**CONFIRMED BY PLANT** (`tools4/r124b-contplant.jsx`; `results4/CONTPLANT-summary.txt`, `CONTPLANT-moved-lines.txt`, `CONTPLANT-tip.jsonl.gz`).
On three C births the two leading challengers were made to tie (the second takes the first's category and power: a state a birth can
hold), then every power was renamed through the store:

| planted town | contenders, as born positions, before | after the rename | lines moved beyond the name |
|---|---|---|---|
| C dp-town-21 | 2, 3, 4 | 3, 2, 4 | none (the desk does not name the challenger there) |
| C dp-city-7 | 1, 3, 4 | 3, 1, 4 | none |
| C dp-metropolis-7 | 5, 3, 2 | 3, 5, 2 | owner's Systems/Power, PDF/printProse, and the SHARED Systems/Power |

C dp-metropolis-7, all three surfaces: "The office no longer shields the Royal Authority at Temürkum: against a move by **the Guard**,
holding the title will not be enough." becomes "The office no longer shields the Cedar Compact at Temürkum: against a move by **the Damson
Compact**, holding the title will not be enough." The Damson Compact is the renamed Religious Authorities (position 3); the Guard is
Military/Guard (position 5). The page now names another power.

**The reach, by THE ORDER PROBE on every birth** (`tools4/r124b-order.jsx`, `tools4/analyze-order.mjs`; no pages). Every reader that picks
or orders among powers is answered on the born town and on the town with every power renamed, names mapped to one token per born
position: `coupContenders` (the three, in order), `holderOf` on the owner's record and on the served record, `legitimateRemnantOf`,
`describeTraditions` (owner and reader), `derivePowerStrata`'s roles and roster. Then the same after the world pulse's coup.

| C, all 900 births (`results4/ORDER-tip-C-summary.txt`, `ORDER-tip-C.jsonl.gz`) | born | after the pulse's coup (647 towns) |
|---|---|---|
| coupContenders, holderOf (owner's and served), traditions, strata: a reader moves | 0 | 0 |
| `rulingPowerSeat.js :: legitimateRemnantOf` moves | 83 | 0 |
| births holding two powers of equal `power` | 199 | |
| a row out of its born position after the rename (in place: 900 of 900) | 0 | 0 |
| the roster's order through local save and reload, the cloud's admit, the JSON export and its import, normalizeSettlement | kept, 900 | kept, 647 |
| the gallery import (the served rows in the owner's relative order) | kept, 900 | kept, 647 |

So no C birth reaches the contenders' tie today. C does hold same-kind equal-power pairs (dp-city-39 and dp-city-127, two merchant
powers each); none stands among the first three challengers. V: see S6.

**`legitimateRemnantOf`** ("Codepoint tiebreak on the display name") is read only by `worldPulse/occupation.js` (the liberation's seating):
pulse time, the class of `warPoliticalLoop.js`. It is also absent from K8-INVENTORY (iv), and it moves on 83 of C's 900 births at birth.

**Why it is a stopper and not a note.** The chair's ruling of 05:20 UTC: "every view-time tie among powers breaks on [the stable key],
never on the name: powerFor, holderOf R3, and every other site that a scan finds sorting or comparing powers by `name` to pick", each
with a red-first plant; "only if NO stable key exists without W-10 does a site become a LIMIT"; "either way, every site goes into
K8-INVENTORY.md". holderOf R3 was routed on that ruling without ever being seen moving on a birth. This site is of the same standing,
is read by three page surfaces and the PDF, and is neither routed nor listed. A route also runs at birth (generation reads it), so births
must be compared again.

## S2. The six mutants at 3095329bd (CONFIRMED; `tools4/mutants2.py`, `tools4/mutants2.sh`; `results4/MUTANTS-3095329bd-six.txt`)
Each planted alone in the scratch tree; the kind test and the pglite test run (47 tests); the plant restored; the tree clean.

| mutant | where | the guard |
|---|---|---|
| (the clean tree) | | 47 of 47 |
| P4 | factionRename.js, `kind.occupiedBy =` | RED: (i4) and (i5) |
| M1b | a spread re-assignment of `record.kind` | RED: (i5) |
| M2 | an alias, `const k2 = kind; k2.occupiedBy =` | RED: (i5) |
| M3 | `Object.assign(kind, { occupiedBy })` | RED: (i5) |
| M4 | kindFromName's own spread return | RED: (i5) |
| M5 | formVerdicts returns `occupied` beside its eight | RED: (i5) |
| M6 (control) | GOVERNING_VERDICTS without `form` | RED: 10 tests ((i3), (i5), (d), (p), (q), (r), (t), (u), (v), (y)) |

P4 and M1b to M5 red as ruled.

## S3. The guard's reach past the eight (CONFIRMED; `results4/MUTANTS-3095329bd-per-verdict.txt`, `MUTANTS-3095329bd-wide.txt`, `NESTED-travels.txt`)
The ruling of 06:05 UTC: (i)'s every-key check "runs over births that together hold one power of EVERY kind the writer tells apart:
occupier, creditor, craft, guild, thieves' guild, claimant, crown and household", and "kind.form's nested keys are PINNED". Two families
of mutants of this seat test whether the eight are every kind, and whether the pin is the whole form.

**(a) One level below the pinned eight.** `kind.form` holds two objects, `faith` ({ law, mandate, rule }) and `pairs` (one entry per
holder kind). (i5) pins the form's eight keys and nothing inside them.

| mutant | where | kind test + pglite (47) | the lane's six test files (62) | reaches |
|---|---|---|---|---|
| N_faith | formVerdicts: `faith: { ...faithOfLabel(label), occupied: … }` | GREEN | GREEN | owner, public road, DM-full: 4 of 4 towns |
| N_pairs | formVerdicts: `pairs: { ...pairs, occupied: … }` | GREEN | GREEN | owner, public road, DM-full: 4 of 4 towns |
| N_faithName (control) | `faith: { ..., was: String(form) }` (the born form's name) | RED: (a), the old name nowhere in what travels | | |

**(b) A stray plain key written for ONE verdict's powers alone**, by the alias spelling (i4) and (i3) do not see
(`{ const k2 = kind; if (k2 && (<the verdict>)) k2.zzStray = 'x'; }` in factionRename.js). RED means some birth of (i) or (i5) holds a
power of that kind.

| the verdict the stray key is written for | the guard |
|---|---|
| estate; sovereign; archetype (a travelling one); a stress face (`dmFace` not empty); commerceGuild; dmGuild; families; the form's war pacifist; a power that does not govern | RED, each |
| `dmArchetype` (a "criminal" archetype the category does not say) | **GREEN** (47 and 62) |
| the form's order `lawful` | **GREEN** (47 and 62) |
| the form's order `anarchic` | **GREEN** (47 and 62) |
| the form's war `martial` | **GREEN** (47 and 62) |

The six lane files are the kind test, the pglite test, formVerdicts.test.js, powerKindNameReads.test.js, stressPowerFacesAppendOnly.test.js
and renameKeepsTheVeil.test.jsx; the clean tree is 62 of 62 on them.

**What this says.** The writer tells apart more kinds than the ruling's eight: a criminal archetype, and the form's `order`, `war` and
`faith` values. No birth of the guard holds a lawful, an anarchic or a martial government, or a power whose archetype is criminal against
its category, so a stray key written for those alone passes every guard and travels. The same class as M1b to M5, which the chair ruled
must red. A table-driven complement would close it without more births: `kindFromName(…)` and `formVerdicts(form)` called for each of the
61 forms and for a name of each word class, their keys held to `TRAVELLING_KIND_KEYS` and `dm`, `form` to its eight, `faith` to its three
and `pairs` to `HOLDER_KINDS`. (formVerdicts.test.js already walks the 61 forms; it compares readers, not keys.)

## S4. TCD-1 (CONFIRMED)
Both cites read `rulingPower.js:225 at eca65c8a` at 3095329bd: `tests/lint/observedShapeReaders.walker.test.js:57` and the manifest's
"It reported ALL THREE: TCD-1 at src/domain/rulingPower.js:225 at eca65c8a (faction?.id on shape `factions`)". At eca65c8a line 225 holds
`return ascensions > 0 ? [index, typeof faction?.id === 'string' ? faction.id : null, ascensions] : null;`. The line's own text at
b340f50a0 says `:225` with no sha; the :226 of b0df67792's lane and the :260 of 89830a326 are both gone. As ruled at 05:10.

## S5. The survey merge 2b3267b21, re-made (CONFIRMED again, in this container)
`git merge --no-commit 522ff930b + b340f50a0` in a scratch tree: the same three conflicts (docs/content/wiring-census.json,
scripts/.writer-reach-baseline.json, tests/lint/.lighting-census-baseline.json); every path that did not conflict equals 2b3267b21; each
of the three registers in 2b3267b21 is the line's copy (blob for blob). No evil merge.

(S6 onward: V's order probe, the R4 sample, the key order, the unseated house, the gates and the sizes, as each run is read.)

## A slip of mine, corrected the same minute (09:32 UTC)
Commit 91b09b12e was made with `-c core.hooksPath=.husky`, which I typed by mistake: the repository's hooks path is `.husky/_`, so git
ignored the pre-commit hook ("not set as executable"). I ran the hook's own program over that commit's files at once
(`npx lint-staged --diff="HEAD~1...HEAD"`, its exit code read with no pipe): exit 0, no file changed. No flag was passed on any other commit.
A second slip, harmless: I edited `tools4/mutants2.sh` while a batch was running from it; the shell read a torn line after the loop
("Syntax error"), after all thirteen mutants had run and been restored (the tree clean).
