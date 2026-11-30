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

## S6. The order probe on V, and the two births that reach the contenders' tie (CONFIRMED; sent to the chair at 09:48 UTC)
`results4/ORDER-tip-V-summary.txt`, `ORDER-tip-V.jsonl.gz`; the two births with pages: `results4/TARGET-V34-V83-pages.jsonl.gz`.

| born against flip-renamed, names as born positions | C 900 | V 900 |
|---|---|---|
| `coupContenders`: the order of the first three hangs on the name | 0 | 2: dp-city-34, dp-metropolis-83, born AND after the pulse's coup |
| of which `challengers[0]` changes | 0 | 1: dp-city-34 after the coup |
| holderOf (owner's and served), the traditions (owner and reader) | 0 | 0 |
| `legitimateRemnantOf` (pulse time) | 83 | 27 |
| births holding two powers of equal `power` | 199 | 181 |
| towns the pulse's coup runs on | 647 | 630 |
| a row out of its born position after the rename, or after the coup | 0 | 0 |
| the roster's order kept through local save and reload, the cloud's admit, the JSON export and import, normalizeSettlement, the gallery import | 900, and 647 after the coup | 900, and 630 after the coup |

- **V dp-city-34:** Noble Families and The Highborn Circle, both noble, both power 23 (weight 25.3). Born, the contenders are positions
  0, 2, 3 and renamed 0, 3, 2. After the pulse's coup (the winner, Merchant Guilds, leaves the list as the holder) they are 2, 3 and
  renamed 3, 2: the first challenger changes.
- **V dp-metropolis-83:** a government-kind power and a religious power, both power 14, both coercion 1.0: second and third, swapped.
- **Both run with pages** (owner's and shared, the main arm and the coup arm, the R4 sample's harness): no line moves beyond the names.
  On dp-city-34's Power tab the two rows "Contender Noble Families Noble Minor" and "Contender The Highborn Circle Noble Minor" swap
  places; the page's lines are the same set, and no sentence names the first challenger in that state. dp-metropolis-83 moves only
  the name's own `stake: atOddsMany -> atOdds`.
- **So:** on today's corpora the page effect is a row order on one tab, on 2 of 1,800 births; the sentence that names another power
  (S1's plant) is CONFIRMED only on the planted town.

**THE KEY, "born position", attacked (the chair's question).** CONFIRMED on all 1,800: a rename through the store moves no row (the
names read back in the order assigned); the pulse's coup leaves every row at its born index (the re-formed seat stays in the governing
row's place); the coup on the renamed town takes the same rows as on the born one; the order survives each owner road and the gallery
import, on the renamed town and on the town renamed after the coup. PLAUSIBLE, by reading: `transferRulingPower` maps the roster in
place and APPENDS a demoted house as a new row (so under density law 2 the house that held the seat's row moves to the end: the same
on a born and a renamed town, so no pick hangs on the name); one generator step sorts the roster by power at birth
(`generators/steps/neighbourFactions.js`); a scan of `src/domain`, `src/store` and the generators' steps finds no other writer that
sorts, reverses, splices or unshifts a stored roster. NOT EXECUTED: a real tick of the world pulse on a born and a renamed town. The
pulse keys its powers by name-derived ids (`worldPulse/factionCompetition.js :: factionCompetitionId`, K8-INVENTORY (ii)), so a born and
a renamed town are not the same simulation there in any case: that is the ids point's ground, not a question the position key answers.

## S7. Stopper 2's own town, C dp-city-126, on the coup arm: the tip against the code before the cure (CONFIRMED)
The same harness (`tools4/r124b-s2.jsx`) and the same order-flipping names on both trees; `results4/TARGET-C126-moved-lines.txt`,
`TARGET-C126-tip-then-merge.jsonl.gz`. Coup, then every power renamed, then every power renamed again, against the coup-only town.

| | owner's page, coup arm | shared page, coup arm |
|---|---|---|
| 2b3267b21 (before 419fad84d) | World/Traditions: "…in the keeping of §P0." -> "…in the keeping of §P1." | the same line |
| 3095329bd | 0 lines | 0 lines |

So the flip names have teeth (the old code moves under them), and at the tip C dp-city-126 does not move. The second coup is the same
on both sides at the tip.

**A line of the MAIN arm on the same town, on both trees alike, and it is the name itself.** Shared World/Traditions: "…Its keeping falls
to the monasteries. It has been kept in memory of the great fire since then, 97 years ago." loses its last sentence. CONFIRMED by
`tools4/r124b-firprobe.jsx` (`results4/FIR-word-rule-C126.json`): my name for position 0 is "The Fir Compact"; the reader's dead-cause
word rule (`traditionDescription.js :: holdsAName`, TRAD-4 unit 7: "an event word that BEGINS WITH a held word counts as that word")
answers true for "the great fire" against "the fir compact" and false against every born name; with "Yew" in place of "Fir" the
sentence stays; the owner's page keeps it in all three. So a DM's new name that begins an event's word silences that rite's cause on the
shared page: the ruled word rule doing what it was ruled to do, read off the NEW name. It is not the kind's. I name it as a class of
R4 under order-flipping tree names ("THE NAME ITSELF: the new name's own word under TRAD-4's word rule"); the builder's names do not
hold it.

## S8. The unseated house: no governing verdict on a row that does not govern (CONFIRMED on C; V below when read)
`tools4/r124b-deposed2.jsx`, `tools4/analyze-deposed2.mjs`. Every power renamed through the store; then each road by which the seat
passes; after each, every row that does not govern and still holds a key of GOVERNING_VERDICTS (the list read from the tree's own
`facts/powerKind.js`: ruler, body, office, form), on the owner's record, the public road and the DM-full share.

| C, 900 births, 3,470 kinds, 647 towns with a rival | ran | the form kept | a house demoted | a row that does not govern holds a governing verdict (owner / public / DM-full) |
|---|---|---|---|---|
| the world pulse's coup | 647 | 381 | 0 | 0 / 0 / 0 |
| a coup with `demoteIncumbent: true` | 647 | 381 | 266 | 0 / 0 / 0 |
| succession under density law 2 | 647 | 381 | 266 | 0 / 0 / 0 |
| election under density law 2 | 647 | 381 | 266 | 0 / 0 / 0 |
| appointment under density law 2 | 647 | 381 | 266 | 0 / 0 / 0 |
| conquest under density law 2 (not a lawful passage) | 647 | 381 | 0 | 0 / 0 / 0 |

Each of the 266 x 4 demoted houses holds none of the four. The 266 is NOTES-2's own count of C's demoting elections, where every
deposed house then held `kind.form`.

| V, 900 births, 3,208 kinds, 630 towns with a rival | ran | the form kept | a house demoted | a row that does not govern holds a governing verdict (owner / public / DM-full) |
|---|---|---|---|---|
| the world pulse's coup | 630 | 279 | 0 | 0 / 0 / 0 |
| a coup with `demoteIncumbent: true`; succession, election, appointment under law 2 (each) | 630 | 279 | 351 | 0 / 0 / 0 |
| conquest under density law 2 | 630 | 279 | 0 | 0 / 0 / 0 |

So on all 1,800 births no row that does not govern holds ruler, body, office or form, on any of the three roads, after any of the six
passages (`results4/DEPOSED2-tip-summary.txt`, `DEPOSED2-tip-C-then-V.jsonl.gz`). No row holds one before a passage either (0 of 1,800).

## S9. THE R4 SAMPLE at the code of 3095329bd (CONFIRMED; the chair's ruling: "sized by you, and say what size you chose and why")
**The size: 600 births.** Every third birth of each size of C and of V (the plan's index divisible by 3: 50 thorps, 50 hamlets, 50
villages, 50 towns, 50 cities, 50 metropolises of each corpus); the coup arm on every ninth (100 + 100). **Why this size:**
- What it is for: a cross-check of the builder's census of all 1,800 by a second harness (the real store, a walker that reads a link
  as its own line, order-flipping names), not the census itself.
- What it can see: a class of moved line that touches 1 birth in 100 of a corpus is met with probability 95% (1 - 0.99^300), and 1
  in 200 of all births with 95% over the 600; every size is weighed alike. A class rarer than that is the builder's census's to find.
- What is not left to chance: the two cures act on known births. The new key order touches every renamed governing row, so each of the
  600 tests it, and the stored record is laid against the old code's on all 1,800 (S10). The tie-break acts only where a tie stands,
  which the order probe finds on all 1,800 (S1, S6); those births were run with pages one by one (S6, S7).
- Cost: about 80 minutes on three, then four, page workers (09:15 to 10:37 UTC), which left the machine for the gates before the builder's tip.

**The run** (`tools4/r124b-s2.jsx`; `results4/R4S-tip-{C,V}.jsonl.gz`, `R4S-summary-{C,V}.json`, `R4S-lines-C-V.tsv`, `R4S-classes.txt`):
born against every power renamed through the store, the owner's page and the shared page; on the coup rows, the pulse's coup, then
every power renamed, then renamed again, against the coup-only town, and a second coup on each.

| | C | V |
|---|---|---|
| births; errors | 300; 0 | 300; 0 |
| powers renamed through the store; not changed; a row out of place | 1,170; 0; 0 | 1,076; 0; 0 |
| lines beyond the name, owner's: lines on pages | 75 on 48 | 110 on 51 |
| lines beyond the name, shared | 20 on 17 | 23 on 18 |
| coup arms run (births with no rival) | 74 (26) | 67 (33) |
| coup arm, owner's: lines on pages | 21 on 14 | 36 on 16 |
| coup arm, shared | 5 on 5 | 6 on 6 |
| the second coup differs from the coup-only town's | 0 of 74 | 0 of 67 |
| a first-round name left on the record after the second round | 0 | 0 |
| **in no class** | **0** | **0** |

Counted apart, as in NOTES-2: agreement after a plural born name (owner 335 | 237, shared 35 | 20, coup arm owner 90 | 61, shared 8 | 7)
and the doubled article (owner 372 lines on 186 towns | 242 on 121; coup arm 120 | 76).

| class (every line is in exactly one) | C: lines (owner, shared, coup owner, coup shared); towns | V |
|---|---|---|
| the name itself: a plural born name's number or possessive; Foundry's escapes | 77 (59, 0, 18, 0); 40 | 79 (53, 1, 24, 1); 28 |
| THE IDENTITY CLASS: a power born with its house's name becomes a door once renamed | 22 (8, 8, 3, 3); 8 | 28 (10, 10, 4, 4); 10 |
| K8 A30, the honorific pick (LIMIT) | 12 (6, 6, 0, 0); 3 | 20 (10, 10, 0, 0); 5 |
| the shared page's leaderless line (ruled 05:37) | 7 (0, 5, 0, 2); 5 | 3 (0, 2, 0, 1); 2 |
| A5, the door id | 2 (2, 0, 0, 0); 1 | 24 (16, 0, 8, 0); 8 |
| K8 A15, the conflict-hook pick (LIMIT) | 0 | 10 (10, 0, 0, 0); 2 |
| the Tonight want's 18-word cap (the name itself), the Tonight sheet and Foundry's copy of it | 0 | 11 (11, 0, 0, 0); 3 |
| the new name's own word under TRAD-4's word rule (S7) | 1 (0, 1, 0, 0); 1 | 0 |

- **The identity class, by name:** C dp-town-33, -39, -144, dp-city-18, -21, -27, -48, -144; V dp-town-3, -21, -54, -120, -126,
  dp-city-21, -48, -132, -138, dp-metropolis-18. The born name is "Merchant oligarchy" on 16 and "Democratic assembly" on 2 (V
  dp-city-138, dp-metropolis-18). 18 towns of 600. (The chair's "16 C towns" is the partial run's figure; NOTES-2's complete C read has
  29 of 900.) The served record keeps the born name as the house's own name on these and on 13 more where no line shows.
- **The Tonight cap, checked by count** on its three V towns (dp-metropolis-27, dp-town-96, dp-city-117): the want is 18 words under
  the new names and one more under the born ones, so the born sheet prints the secret and the renamed one the want.
- **A15 on V dp-village-30** moves the hook on the Tonight sheet and Foundry's copy too (the same pick); the attributor reads the gone
  half of that pair as the name's possessive, so A15's line count is a floor.
- **The served record still holds a born power's name** on 21 | 25 towns: the houses' own names above, and "Thieves' Guild" inside the
  stored strings NOTES-2 routed to 124e (17 towns of the 600).
- **Nothing of the survey's.** The merge brought the surveyor's pages into both sides of every comparison; no class above is new but
  the word rule, and that one is the name's.

(S10 onward: the key order, the gates and the sizes, as each run is read.)

## A slip of mine, corrected the same minute (09:32 UTC)
Commit 91b09b12e was made with `-c core.hooksPath=.husky`, which I typed by mistake: the repository's hooks path is `.husky/_`, so git
ignored the pre-commit hook ("not set as executable"). I ran the hook's own program over that commit's files at once
(`npx lint-staged --diff="HEAD~1...HEAD"`, its exit code read with no pipe): exit 0, no file changed. No flag was passed on any other commit.
A second slip, harmless: I edited `tools4/mutants2.sh` while a batch was running from it; the shell read a torn line after the loop
("Syntax error"), after all thirteen mutants had run and been restored (the tree clean).
