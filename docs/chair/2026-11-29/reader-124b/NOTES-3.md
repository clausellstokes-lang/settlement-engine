# READER 124b 2, the third read: point 124b at the code of 3095329bd, for a landing against b340f50a0

This seat resumes READER 124b (NOTES.md, NOTES-2.md), which stopped for the account move with no FINAL sent. Its scratch is lost; its tools
are in `tools/`, `tools2/`, `tools3/`. This seat's tools are in `tools4/`, its results in `results4/`. STATE.md holds the state.

**WHERE IT STANDS (14:09 UTC on 2026-11-30): THE FINAL IS "124b STANDS" at the last land tip 2277c2281 (S24).** S1 to S13 judge the
code of 3095329bd. The lane then moved four times on this seat's findings: the pre-merge tip 662ef9394 (K8-13, K8-14: S14), the
merge of the voices 76bce5285 and the merged tip b203990cb (S15 to S20), the land tip eff69dc72 (K8-17: S21, S22), and the last
land tip 2277c2281 (K8-18, tests only: S23). The verdict, the open limits and what was not run are in S24.

- **CONFIRMED** means I executed it in this container; **PLAUSIBLE** means I read it.
- Every hour comes from `date -u`.
- Since S14 more trees stand outside the repository: 662ef9394 (`/home/user/wt-pm`), b203990cb (`/home/user/wt-new`), the new line
  fce944924 (`/home/user/wt-line2`); the scratch copies for plants are at 662ef9394 and b203990cb.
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

### S9b. THE IDENTITY CLASS, counted over all 1,800 by name (CONFIRMED; `results4/IDENTITY-class-1800.tsv`, `R4IDC-tip-C-then-V.jsonl.gz`)
Only a birth where a power shares its born name with a house can hold the class: C 62, V 54, counted at the tip on all 1,800
(`tools4/r124b-idcand.jsx`: a power's born name equal to an institution's). 31 of them fall in the sample; the other 85 were run with
pages (main arm), with the sample's harness, and V dp-city-32 with them (a stale stored string of NOTES-2's census; it shows no door).

| | C | V |
|---|---|---|
| births where a power is born with a house's name | 62 | 54 |
| **of which the renamed power's name becomes a door (one owner's line and one shared line each)** | **29** | **33** |
| the born name: Merchant oligarchy / Democratic assembly | 27 / 2 | 25 / 8 |
| other lines of the 86 births run outside a class | 0 | 0 |

- **C, 29:** dp-town-10, -11, -33, -39, -46, -58, -61, -68, -91, -116, -127, -137, -143, -144, -148; dp-city-17, -18, -21, -23, -27,
  -48, -50, -95, -98, -107, -130, -142, -144; dp-metropolis-31.
- **V, 33:** dp-town-3, -16, -21, -54, -65, -120, -126, -143, -149; dp-city-5, -21, -28, -38, -44, -48, -50, -52, -55, -56, -61, -67,
  -89, -98, -100, -107, -119, -132, -137, -138; dp-metropolis-18, -40, -55, -103.
- C's 29 is NOTES-2's own count at b0df67792 under other names: the class does not hang on the names chosen. 62 towns of 1,800.

## S10. The new key order of a stored governing kind moves no page and no stored or served value
71c9d87b2 writes a governing kind as ruler, body, office, form, families, ... where it was ruler, body, families, dmFace, [archetype],
office, form, .... The tip is laid against 2b3267b21, which is the same code less the stopper cures (c4c30f90b, 71c9d87b2, 419fad84d).

**The pages (CONFIRMED; `results4/KEYORDER-pages-68.txt`, `R4K27-merge.jsonl.gz`; `tools4/compare-pv.mjs`).** Every 27th birth of C and
V (34 + 34) with the coup arm, the sample's harness and names on both trees; every view of every page as a fingerprint.

| page | births compared | pages that differ |
|---|---|---|
| born, owner's and shared | 68 | 0 |
| every power renamed, owner's and shared | 68 | 0 |
| the coup-only town, owner's | 47 | 0 |
| the coup-only town, shared | 47 | 1: C dp-city-21, World/Traditions |
| coup, renamed, renamed again: owner's and shared | 47 | 0 |
| the renamed record as stored (raw bytes) | 68, and 47 on the coup arm | all: the key order |
| the renamed record, the served record and the DM-full share with every object's keys sorted | 68, and 47 | 0 |

The one page is the tie-break cure itself, on a town NOT renamed: after the coup the seat (Merchant oligarchy, position 0, power 23)
and Merchant Guilds (position 1, 17 + 6 = 23) tie; the shared rite read "it falls to the Merchant Guilds" by name order and reads "it
falls to the Merchant oligarchy" by born position (`tools4/r124b-c1pages.jsx`, both trees). The builder counts 11 such picks on 1,800.
No born page differs, as the builder measured.

**The records, all 1,800:** see S10c, when 2b3267b21's fingerprints are read.

### S10b. Births, all 1,800 (CONFIRMED)
- The tip against THE LINE b340f50a0, the born record's sha1 on each tree (`tools4/r124b-bornsha.jsx` at the line,
  `results4/BORNSHA-line-b340f50a0.tsv`; `tools4/r124b-recfp.jsx` at the tip): 0 of 900 C and 0 of 900 V differ. No born power holds a
  kind at the line.
- The tip against b0df67792 (NOTES-2's saved `bornSha`, `results2/S5-keys-tip-{C,V}.jsonl.gz`): 0 of 1,800 differ. So neither the
  merge of the survey nor the three cures moves a birth, the tie-break's read at birth included (`holderOf` runs in
  `generators/factionDynamics.js`).

### S10c. The records, all 1,800: the tip against 2b3267b21 (CONFIRMED; `tools4/r124b-recfp.jsx`, `tools4/compare-recfp.mjs`; `results4/KEYORDER-records-1800.txt`, `RECFP-{tip,merge}-C-then-V.jsonl.gz`)
Per birth, on each tree: R = every power renamed through the store; K = the pulse's coup on R; D = a coup on R with
`demoteIncumbent: true`. Each as stored (raw), with every object's keys sorted (canon), and the served record and the DM-full share
with keys sorted; and again with every `form` of a row that does not govern removed.

| | C | V |
|---|---|---|
| births; born record differs | 900; 0 | 900; 0 |
| R: the raw bytes differ (the key order) | 900 | 900 |
| R: stored, served or DM-full differs once keys are sorted | 0 | 0 |
| K (647 | 630 towns): the raw bytes differ (the kept seats keep their kind) | 381 | 279 |
| K: stored, served or DM-full differs once keys are sorted | 0 | 0 |
| D: stored, served and DM-full differ once keys are sorted | 266 | 351 |
| D: still differ once the form of a row that does not govern is removed | 0 | 0 |

- The governing row's keys, in stored order, on every one of the 1,800: `ruler, body, office, form, families, dmFace, [archetype,] …`
  at the tip, where 2b3267b21 stored `ruler, body, families, dmFace, [archetype,] office, form, …`; the tail is the same on both
  (`occupier, craftPower, dmCreditor, commerceGuild, estate, sovereign, claimant, dmGuild, dmThievesGuild`), so the two guild verdicts
  the one writer now writes stand where the rename wrote them. A stored `archetype` on the governing row: 64 | 28 births.
- D's 266 | 351 are exactly the demoted houses of S8: the one stored difference there is the unseated house's `kind.form`, shed.
- **So the three cures change a stored, a served or a DM-full record in two ways only: the order of a governing kind's keys, and the
  unseated house's form.** A scan of `src` finds no reader that walks a stored kind's keys in order (PLAUSIBLE); the pages agree (S10).

## S11. THE SIZE: the signed raw figure does not hold at 3095329bd (CONFIRMED; sent to the chair at 11:07 UTC)
Fresh dists (the tree's own `npm run build`, `dist` removed first) of the line b340f50a0, of 2b3267b21 and of the tip
(`tools4/builds.sh`, `tools4/fp-sizes2.mjs`; `results4/SIZES-fresh-dists.txt`). First paint is the entry and its 7 modulepreloads; gzip
-9; Brotli q11: the builder's `sizes.mjs` measure.

| first paint | raw | gzip | Brotli |
|---|---|---|---|
| the line b340f50a0 (equal to the builder's record) | 1,205,770 | 384,763 | 322,918 |
| 2b3267b21, the merge of the survey, before the stopper cures | 1,211,491 | 386,793 | 324,705 |
| 3095329bd | 1,211,806 | 386,906 | 324,741 |
| 2b3267b21 over the line: the SIGNED figure, reproduced | +5,721 | +2,030 | +1,787 |
| **3095329bd over the line** | **+6,036** | **+2,143** | **+1,823** |
| the cures (c4c30f90b, 71c9d87b2, 419fad84d) | +315 | +113 | +36 |

- Per chunk, the tip over the line: `index` +997 (as signed); `engine-core` +5,039 (signed at +4,724; 329,356 at the merge, 329,671 at
  the tip); `data` byte-equal (sha1 cd94ea76be66 on all three); `vendor-react`, `vendor-state`, `kernel`, `content-identity`,
  `vendor-icons` equal.
- The cause: the builder took +5,721 at 216b4be53, before the cures. 71c9d87b2 put GOVERNING_VERDICTS, governingVerdictsOf and
  withoutGoverningVerdictsOf into `facts/powerKind.js`, an eager module, and `rulingPower.js` imports the stripper.
- **Against the chair's standing rule** ("when the raw bytes a lane adds are byte-identical to the signed build, a change in compressed
  size caused only by its neighbours' bytes is inside the signature, up to 10% ...; anything raw, or past 10%, is a new signing"): the
  raw bytes are NOT those of the signed build, so the packing rule does not reach this, and (8) is not the tip's figure. What would be
  signed is +6,036 / +2,143 / +1,823 against b340f50a0. It is the chair's to sign (T-1); I name it and move nothing.
- Red at the line already, and moved by 124b: the engine chunk 937,894 -> 938,024 (ceiling 909,928; equal at the merge and the tip);
  the generation worker 2,746,240 -> 2,752,638 at the merge -> 2,752,782 at the tip (ceiling 2,579,708).

**On the rule itself.** It is sound in what it says (the same raw bytes compress differently beside other neighbours: the merge shows
it, gzip +7 and Brotli +153 on equal raw bytes). Its bound was set the day it was needed: 153 B is 9.4% of the signed 1,634, under a
10% bound adopted in the same decision. One measured case is its whole basis.

## S12. tests/build under VERIFY_DIST=1, each tree on its own fresh dist (CONFIRMED)
`results4/BUILDS-and-testsbuild-summary.txt`, `TESTSBUILD-{tip,line}-13.txt`, `TESTSBUILD-{tip,line}-messages.txt`.

| | test files | tests |
|---|---|---|
| the line b340f50a0 | 5 failed, 64 passed | 13 failed, 609 passed, 6 skipped |
| 3095329bd | 5 failed, 64 passed | 13 failed, 609 passed, 6 skipped |

- The 13 names are the same (and the same as NOTES-2's list at 8b450f0a5): engineBundleReplay x3, engineServiceCore x1,
  engineServiceStoreParity x4, generationWorkerLazy x1, vendorPdfLazy x4.
- The messages too (`tools4/fails-of.py`): the eight that compare the committed edge bundle with the in-process pipeline read the same
  on both trees, counts included (525 of 525 rows, 360 of 360 fence settlements, 3 of 3 and 3 of 3 cases, 2 seeds); the five size reds
  differ in their measured figures alone (S11's).

## S13. The gates at 3095329bd, each alone, each read by its own exit code through the tree's gate-tail (CONFIRMED; `tools4/gates.sh`, `results4/GATES-3095329bd.txt`)
| gate | exit |
|---|---|
| typecheck:ratchet (167 errors, ceiling 167) | 0 |
| typecheck:domain:strict (1,113, ceiling 1,113) | 0 |
| check-observed-shape-readers (on the unshallowed history) | 0 |
| check-writer-reach (cohort 1,365; judged 12,726) | 0 |
| wiring-census --check | 0 |
| eslint over the 54 js files the lane changes against b340f50a0 | 0 |
| the lane's own ten test files (the kind test 42 of 42, the pglite test 5 of 5, the walker 3 of 3, formVerdicts 8 of 8, and six more) | 0, each |
| the lint walkers its registers and cites feed: observedShapeReaders, mutationCoverageManifest, writerReach, proseWiringCensus, negativeAssertionAnchor, netCurrentExtractorAnchor, ledgerCitationIntegrity, stablePickIds, seedLoopTotality | 0, each |
| the 17 other test files that name traditionDescription.js or holderOfSeat.js | 0, each |
| sovereigntyLightingContract.walker | **1**: "expected 32419 to be 32415", the live title count |

42 lines exit 0. The one red is the lighting census, stale at 3095329bd by the four titles of (i5) and (z2), and re-frozen by the
builder's next commit, 95052b19d (which changes that register and nothing else in src, tests or scripts).

**The registers, each by its own door, re-run by me in a scratch tree at 3095329bd (CONFIRMED):**
- **the lighting census:** the door (`LIGHTING_CENSUS_REFREEZE=… LIGHTING_CENSUS_NOTE=…` on the walker, with 95052b19d's own two strings)
  reports "files 3875 -> 3875, parked 512 -> 512, credited 3363 -> 3363, titles 32415 -> 32419, suiteTitles 9055 -> 9057" and writes
  a file BYTE-EQUAL to the one committed at 95052b19d. With that file on 3095329bd's tree the walker is 34 of 34, exit 0.
- **writer-reach:** `check-writer-reach.mjs --write` reports "cohort 1365 -> 1365; 0 stale folded out; 0 registered rows now lit" and
  moves one line, the stamp `frozenAtSha` (89830a326 -> the sha it runs at). Every row is the committed one.
- **the wiring census:** `wiring-census.mjs --dry` reports "the committed register is CURRENT … sections that would move: (none) …
  ROWS that would move: 0".
- **the mutation-coverage manifest and the walker's comment (TCD-1):** S4; mutationCoverageManifest.test.js exit 0.
- Each register commit of the lane after the merge (05d0ed999, 216b4be53, 32bd6a707, 4dc332743, fbd71b462, 95052b19d) touches its own
  register and the builder's record of the run, nothing else (PLAUSIBLE, by `git show --stat`).

NOT RUN by this seat: the whole suite (the chair's shards); `tests/lint` whole (the builder's step; I ran the ten walkers above).

## S14. THE PRE-MERGE TIP 662ef9394: K8-13's cure and K8-14's tests, judged (CONFIRMED unless marked)

The chair ruled my stopper at 09:38 UTC (K8-13: `coupContenders` routed on born position; `legitimateRemnantOf` a named limit) and
K8-14 at 10:48 UTC (my two guard findings as tests). I read those four messages late: see "A fourth slip" at the foot.

**The delta read whole.** `git diff 3095329bd 662ef9394 -- src` is two files: `src/domain/rulingPowerCoup.js` (15752960f: the
comparator `byWeightDescThenName` now ends `return a.at - b.at;`, each contender carries `at: factions.indexOf(f)`, and after
`.slice(0, 3)` the key is dropped again by `.map(({ at: _at, ...c }) => c)`, so the returned rows have the shape they had) and
`src/domain/seat/holderOfSeat.js` (1bc22278d: a comment's sentence corrected, no code). The tests: (z3) 16550e2f4, red first, on my
plant's town; (i6) and the nested pins 206610300. The registers: 95052b19d, 5f614133d, 295e66d9f, each the lighting census alone.

| what I ran at 662ef9394 | result | file |
|---|---|---|
| my plant (S1's three towns: C dp-town-21, dp-city-7, dp-metropolis-7; two contenders tied in weight, then renamed so the name order flips) | the contenders are the same before and after the rename on all three ([2,3,4], [1,3,4], [3,5,2] by born position; at 3095329bd the rename turned them to [3,2,4], [3,1,4], and [5,3,2] to [3,5,2]); owner lines 2, both the plural name's own (`atOddsMany` to `atOdds`, PDF/crisis); shared 0 | `results4/CONTPLANT-662ef9394-summary.txt` |
| the order probe, all 1,800, order-flipping names, every road | `coupContenders`, `derivePowerStrata`, `holderOf` (owner and served), `describeTraditions`: 0 births on C and on V, born and after the coup (the two V births of S6 are cured); `legitimateRemnantOf` still C 83, V 27 (the named limit); born position in place on every road, 900 and 900 | `results4/ORDER-662ef9394-{C,V}-summary.txt`, `.jsonl.gz` |
| fifteen mutants against the lane's six test files (clean: 65 of 65) | ALL RED: P4 (3 failed), M1b, M2, M3, M4, M5 (2 each), M6 (12), N_faith (2), N_pairs (2), K_dmArchetype, K_anarchic, K_lawful, K_martial (1 each: the new (i6)), Z3name (the cure's tie put back on the name: 2) | `results4/MUTANTS-662ef9394-fifteen.txt` |
| first paint from a fresh dist, against b340f50a0 | 1,211,806 / 386,883 / 324,612 = +6,036 / +2,120 / +1,694: K8-13 adds 0 raw to the first paint (`rulingPowerCoup.js` rides a lazy chunk) | `results4/SIZES-662ef9394-b203990cb-fresh-dists.txt` |

So the four mutants that passed 62 of 62 at 3095329bd (S3) and the two nested ones are red now, and the cure has a mutant of its own.

**THE CHAIR'S RULINGS OF 09:38 AND 10:59 UTC, JUDGED.**
- **K8-13 (1), the cure: STANDS.** The plant, the probe on 1,800 and the mutant above.
- **K8-13 (2), the split (`legitimateRemnantOf` not routed, a named limit): STANDS, but not on the ground given.** The ground given
  ("routing it would re-deal played worlds on every tie town, renamed or not") is as true of the cure the chair ordered:
  `coupContenders` is read at pulse time too (`worldPulse/coup.js`, `stressorDynamics.js:878` takes `contest.challengers[0]`,
  `stressorGates.js`, `convergence.js`, `irregularForce.js`), so on a played world where two contenders tie and their born order is
  not their name order, the pulse now takes the other one. At birth that is 0 of 1,800 (the two V tie births have born order equal
  to name order: the builder's births, and my S10b at the cure's tree by the order probe). The ground that does divide the two:
  `coupContenders` is read by PAGES, the shared one among them (S1), and `legitimateRemnantOf` by no page: its one reader is
  `worldPulse/occupation.js:1042`, behind `rules.foreignSeatEnabled === true`, a rule a campaign opts into. A DM sees it only in such
  a campaign, at an occupation, on a tie: the count where the name decides the tie at birth is C 83, V 27 of 900 and 900. I do not
  hold that it must be routed before the ids point.
- **K8-13 (4), the inference ("R4 in flight stands for the new code where the order probe shows 0 towns reaching the changed
  tie"): HOLDS for the pages.** The order-flipping names reverse the name order of every pair of powers. So wherever a tie in weight
  touches the first three or the cut, the old code's output differs between the born and the renamed record, and the probe sees it:
  that is V dp-city-34 and V dp-metropolis-83 and no other birth, born or after the coup. On the other 1,798 births the comparator's
  last key is never consulted with two different answers, so the old and the new code return the same rows for every record R4
  walks. The cure's commit changes nothing else. (It is also shown directly: S16's page sample at the merged tip, which holds the cure.)
- **K8-15 (`brokeragePatronage.js :: genesisPatronOf / capturedPatronOf` a named limit): STANDS as a limit; READ, not run.** The key
  there is the name's slug itself (`factionStateKey`), an identity of the ids point's own kind; the builder's count is "prints
  nowhere today: HousesBlock has no importer; 0 of 1,800" (its K8-INVENTORY (v); PLAUSIBLE, by its grep, which I did not repeat).
- **My own scan for a third site (the chair's ask of 09:53):** one more view-time pick by name, NOT in the builder's 54-row scan
  (`results/K8-13-name-picks-scan.tsv`): `src/components/new/deskHostArgs.js :: impairedInstitutionOf` takes the codepoint-first
  impaired HOUSE name (read by `ServicesTab.jsx` and `publicProseCompose.js`). It is a house's name, not a power's; no house rename
  is wired in src, and a power's rename leaves house names. A NOTE for K8-INVENTORY (iv), not a finding against 124b.

## S15. THE MERGE OF THE VOICES 76bce5285, re-made (CONFIRMED)

`git merge-tree --write-tree 662ef9394 fce944924` (no worktree touched; merge base b340f50a0) gives tree 570a5856a and three
conflicts, all registers: `docs/content/wiring-census.json`, `scripts/.writer-reach-baseline.json`,
`tests/lint/.lighting-census-baseline.json`. `git diff 570a5856a 76bce5285` is those three files and nothing else: no evil merge.
Each was resolved to the line's side (blob equal to fce944924's), then re-taken by its own door in its own commit (6ce271f0c the
wiring census, stamp only; 5f9c58a7f the lighting census; cd4a07f19 writer-reach). Files touched on BOTH sides since b340f50a0:
those three, plus `scripts/mutation-coverage-manifest.json` and `vite.config.js`, both merged by git with no conflict. **No src
file and no test file is touched on both sides.** `git diff 76bce5285 b203990cb -- src tests scripts vite.config.js package.json`:
the two re-taken registers only. So `git diff 3095329bd b203990cb -- src` is S14's two files plus the line's 27 (the voices).

**First paint at the merged tip, fresh dists (CONFIRMED; `results4/SIZES-662ef9394-b203990cb-fresh-dists.txt`):** the line
fce944924 1,205,772 / 384,748 / 323,068; b203990cb 1,211,785 / 386,877 / 324,763 = **+6,013 / +2,129 / +1,695** (index +992 /
+323 / +284; engine-core +5,021 / +1,806 / +1,411). The builder's figures of 32ae5a0f1 are the same to the byte. It is 23 raw
bytes UNDER the signed +6,036, not "exactly +6,036 plus K8-13's raw" as the chair's 11:13 message expected: the same 124b source
costs 5 B less in index and 18 B less in engine-core beside the voices. Inside the signature; said so the figure is not misread.

## S16. THE R4 PAGE SAMPLE AT THE MERGED TIP b203990cb (the cure and the voices in it)

**Size and why.** Every 9th birth of C and of V (100 + 100, the sizes equal), the coup arm on ALL 200, the order-flipping names,
the owner's page and the shared page: the births of S9's coup arm, so each town compares with its own run at 3095329bd. Not the 600
of S9: against 3095329bd this tip's src differs by the tie cure (measured on all 1,800 by the order probe, S14) and by the voices
(the line's code; what a rename does to them is a property of the PLAN, measured without pages on 600 births and under a control
on all 1,800, S17). The pages are needed for two things only: that what the plan says moved is what the page prints, and that
nothing else moves. A second tranche (400 more births, main arm) was cut and not run, for the machine: the doors and the gates.

**The figures (CONFIRMED; `results4/R4N-b203990cb-summary.txt`, `R4N-b203990cb-lines-C-V.tsv` every moved line with its class,
`R4N-b203990cb-C-then-V.jsonl.gz` the run).** 200 births, 0 errors, 743 powers renamed (C 390, V 353), 0 unchanged, 0 not in place;
the coup arm ran on C 74 and V 67 (no coup could run on 26 and 33); the SECOND coup re-forms the same seat on 141 of 141.

| lines moved beyond the names | C owner | C shared | C coup owner | C coup shared | V owner | V shared | V coup owner | V coup shared |
|---|---|---|---|---|---|---|---|---|
| all | 481 (77 pages) | 9 (7) | 407 (62) | 5 (5) | 517 (78) | 13 (10) | 432 (59) | 6 (6) |
| the name itself (a plural name's number and possessive) | 22 | 0 | 18 | 0 | 26 | 1 | 25 | 1 |
| the identity class (S9b) | 3 | 3 | 3 | 3 | 5 | 5 | 4 | 4 |
| A30 the honorific pick | 4 | 4 | 0 | 0 | 6 | 6 | 0 | 0 |
| the leaderless line (ruled 05:37) | 0 | 2 | 0 | 2 | 0 | 1 | 0 | 1 |
| A5 the door id | 0 | 0 | 0 | 0 | 8 | 0 | 8 | 0 |
| **THE VOICES: a quote or a byline the plan prints, same town, same arm** | **452** | **0** | **386** | **0** | **472** | **0** | **395** | **0** |
| in no class | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- **Every line outside the old classes is one the voices print:** 1,705 lines (C 838, V 867), each found, after the analyser's own
  folding of the names, among the quotes (“text”) and bylines ("Name, role") of `voicePlanOf` for the born or the renamed record of
  the SAME town in the SAME arm. 0 left over. By view: Systems/Power 1,421, World/NPCs 130, World/History 100, World/Traditions 40,
  Summary/Crisis 12, Systems/Institutions 2. Towns: C 76 of 100 (coup arm 62 of 74), V 76 of 100 (59 of 67).
- **A FAULT OF MY HARNESS IN THOSE FIGURES, found and re-run (`results4/R4N-lazy-first-row-artifact.txt`).** `CardVoice` loads the
  plan lazily, and my runner starts a fresh process every five rows: the first town a process renders has its born Summary/Crisis
  view captured before the plan arrives, so its crisis quote reads as a line that CAME with the rename. Five towns (C dp-thorp-0,
  dp-village-78; V dp-thorp-0, dp-city-120, dp-town-99), each the first row of its chunk, 10 lines. Re-run as rows that are not
  first, none of the five moves a Summary/Crisis line; V dp-hamlet-30, the sixth town with such a line, does (the thorp's floor,
  as the plan says). So the true figures are 1,695 lines on C 75 and V 75 towns, which are exactly the towns whose PLAN moves
  (below): plan-only 0, page-only 0 once the five are struck; the coup arm 62 and 59 by both. The same fault can HIDE a crisis
  quote LOST by a rename on a first row's first view (40 of the 200 rows are first rows); the plan probe, which renders nothing,
  covers every card of all 600. The answers to (1) and (2) do not rest on those 10 lines.
- **Owner-only: TRUE.** No shared line is in the voices' class, in either arm, on either corpus.
- **Nothing else moved against 3095329bd.** For these same 200 births the moved lines outside the voices are 164 at 3095329bd (S9)
  and 165 here: every one of the 164 is here, word for word, page, view and direction; the one more is V dp-metropolis-87's coup
  arm, "Leupold Steiner, §P4' broker", a voices byline whose role holds the power's plural name (the name itself, new with the
  voices). So the tie cure and the merge move no line of 124b's own on the sample: the direct form of K8-13 (4)'s inference.
- NOT WALKED: the PDF's chapters. The print twin (`pdf/primitives/CardVoice.jsx`) takes the same plan through
  `voicePlan.js :: printedQuotesOf` and keys the power card by `powerCardId(f.name)` as the screen does (`pdf/sections/PowerStructure.jsx:274`),
  so the class reaches the owner's printed document too (PLAUSIBLE, by reading; the line's own test holds "the PDF's quotes are the
  screen's" on sixty towns).

## S17. THE VOICES UNDER A POWER's RENAME (K8-16), judged: TWO causes, and the second is not the card id

The chair's ruling of 11:39 UTC: the builder's R4 sample at the merge has 0 residual "once ONE class is added: THE VOICES' POWER
CARD ID"; a named limit of 126b (V-8 (5)); its cure the second unit of 124e. Asked of me: (1) is every moved line outside the old
classes one the voices print; (2) is "owner-only, shared 0" true on my sample; (3) may 124b land with the limit open.

**The plan, without pages (`tools4/r124b-voices.jsx`, `analyze-voices.mjs`; `results4/VOICES-plan-tip-and-control-600.txt`).** For
each of the 600 births of S9 (every third), the owner's plan (`voices/voicePlan.js :: voicePlanOf`, the record stamped as the page
stamps it) of the born town and of the town with every power renamed through the real store; on the 200 coup rows, of the coup-only
town and of the town renamed twice after it. Power cards are paired by roster position, every other card by its key.

| b203990cb, every power renamed | C 300 | V 300 | C coup arms 74 | V coup arms 67 |
|---|---|---|---|---|
| towns whose plan moves | **240** | **228** | 62 | 59 |
| power cards: quote gained / lost / other words / other speaker / same | 184 / 167 / 156 / 3 / 17 | 171 / 170 / 147 / 2 / 12 | 60 / 59 / 32 / 1 / 3 | 47 / 48 / 38 / 8 / 2 |
| towns where ANOTHER kind of card moves: person / tension / tradition / crisis / institution | 32 / 27 / 15 / 2 / 0 | 36 / 25 / 12 / 1 / 1 | 8 / 5 / 1 / 0 / 0 | 16 / 5 / 4 / 0 / 0 |
| quotes on the SERVED record read as a reader; on the owner's record read as a reader | 0; 0 | 0; 0 | | |

So a rename re-deals nearly every power card (of C's 527 power-card events 17 keep their quote), and through the page's shared
state (one quote a person, one use a line, a temper not yet heard on the tab, the tab's cap, the thorp's floor) it moves other
cards too: a person's, a tension's, a rite's, on about one town in six. V dp-hamlet-30's crisis card GAINS a quote by the floor.

**THE CONTROL (a scratch plant in a scratch tree, restored; the plant is in `tools4/r124b-voices.jsx`'s record, S17's foot).** One
line of `voices/cardsOf.js`: the power card's `id` taken from the power's born position (`faction.at<i>`) and not from
`powerCardId(name)`. Same births, same names:

| the control: a card key a rename does not move | C 300 | V 300 | C coup 74 | V coup 67 |
|---|---|---|---|---|
| towns whose plan moves | **2** | **0** | 0 | 0 |
| what moves | the `crisis.indebted` card's words, the same speaker: dp-town-60, dp-metropolis-0 | | | |

So the card key IS the cause of every other move, on all 600 and on the 141 coup arms: V-8 (5)'s reading is right as far as it goes.

**THE SECOND CAUSE (CONFIRMED by a second plant; `tools4/r124b-vcause.jsx`; `results4/VCAUSE-two-towns.txt`).** On the two towns
the crisis card's key, speaker, tiers, excluded people and pools are the same born and renamed; ONE fact differs:
`crisis body: indebted` is true born and false renamed. `src/domain/facts/crisisBody.js :: crisisBodyOf(record, 'indebted')` finds
the debt crisis's own power by `stressPowerRowOf` (which answers by the stored `kind.dmFace` after a rename) or, for a power with
no face row, BY ITS BORN NAME in a constant table: `NO_FACE.indebted = ["Creditor's Representative"]`,
`named.includes(String(f.faction ?? ''))`. Rename the creditor and the roster "holds no creditor". The voices ask that fact at view
time (`data/voices/saidLines.js`: SAID.crisis.debt.1 (cautious, welcoming), .2 (welcoming), .3 (dismissive) need it), so the card
passes to a line that does not need it: dp-town-60 "People hide what they can before the collectors come round." becomes "People
wonder who agreed to the debt in the first place."; dp-metropolis-0 "People share what they have left after the collectors go."
becomes "Parents still find a treat for the children, somehow." With one clause more in `crisisBodyOf`
(`|| (kind === 'indebted' && powerKindOf(f)?.dmCreditor === true)`, the verdict 124b already stores) both towns keep their line.
- **Why 124b's own guard does not hold it.** The K3 walker (`tests/architecture/powerKindNameReads.test.js`) exempts
  `src/domain/facts/crisisBody.js` as `IDENTITY (the crisis names its powers)`, and its IDENTITY means "a set or join of names the
  rename moves on both sides". That is untrue of this row: one side is a constant table of born names. It is a verdict about a
  power's nature read off its name, the class K3 routes; and `kind.dmCreditor` exists for exactly this power
  (`seatCircumstances.js`'s creditor read is routed to it).
- **Why no R4 before the merge met it.** Before the voices the atom was asked at birth only: its other declarers are
  `generators/narrativeText.js` and `data/powerSiblings.js :: CRISIS_BODY_SIBLINGS`, resolved once in
  `generators/steps/assembleSettlement.js` and stored. The voices made it a view-time read; the merge joined the two.
- **The other atom of that home, `crisis body: religious_conversion`** (SAID.crisis.faith.2): its powers hold a face row, so the
  stored `dmFace` answers on the owner's record: true born and true renamed on the 2 births of 1,800 that hold it.
- **Owner-only:** the voices print on the owner's page alone, and `dmCreditor` is owner-only by K3-2 (7); no shared surface asks.

**THE CONTROL ON THE WHOLE CORPUS (CONFIRMED; `tools4/r124b-voices2.jsx`, `analyze-voices2.mjs`; `results4/VOICES-control-1800.txt`,
`VOICES-control-1800-C-then-V.jsonl.gz`).** All 1,800 births, the main arm, the card key held still, every power renamed:

| the control, all 1,800 | C 900 | V 900 |
|---|---|---|
| towns whose plan moves | 2: dp-town-60, dp-metropolis-0 | 1: dp-city-86 (and dp-city-32's byline, the name itself: "the head of Council of Syndics" to "the head of The Elm Compact") |
| what moves | the `crisis.indebted` card's words | the `crisis.indebted` card's words |
| births where `crisis body: indebted` turns from true to false | 5 (dp-village-39, dp-town-60, dp-city-42, dp-metropolis-0, dp-metropolis-18) | 14 |
| births holding a power `NO_FACE` names | Creditor's Representative 5, Newcomers' Settlement 3, The Inquiry 1 | Creditor's Representative 14, The Inquiry 7, Reform Movement 4, Newcomers' Settlement 2 |
| births where it stays true (a face row, `dmFace`) | 1 | 0 |

So over 1,800 births the two causes are ALL the causes with these names: once the card key holds, 3 towns move a quote, all three by
the creditor's fact, which flips on 19 births (every born "Creditor's Representative", C 5 and V 14). The other `NO_FACE` names
(The Inquiry, Newcomers' Settlement, Reform Movement and the rest) are behind crisis kinds the vocabulary gives no `crisis body:`
key to (`factVocabulary.js`: keys `indebted`, `religious_conversion` alone), so no line can ask them today.

**EVERY FACT THE VOICES ASK, born against renamed, all 1,800 (CONFIRMED; `tools4/r124b-vatoms.jsx`;
`results4/VATOMS-b203990cb-1800.txt`, `.jsonl.gz`).** The voices draw at view time, so every atom a said or a liar line declares
(`needs`, `excludes`, the line's and each version's: 24 atoms) and every crisis declaration (7) is now asked of the record as it
stands after a rename. Asked of each born record and of the same record with every power renamed: ONE atom differs anywhere,
`crisis body: indebted`, true to false, on C 5 and V 14 births (the same 19). So among the facts, K8-17's clause is the whole cure;
no other fact the voices ask hangs on a power's name on these 1,800. (The card-level words, `cardWords.js`'s house and power-kind
words, are not atoms; the control above covers them by result: nothing else moves.)

**THE CHAIR RULED IT AT 12:19 UTC, K8-17:** `crisisBodyOf` is routed now, before the landing (the stored `kind.dmCreditor` first,
the name only where no kind is stored; red first; a mutant; the walker's row corrected by its door; the walker's other IDENTITY
exemptions re-read for the same error). I judge that ruling RIGHT: it is 124b's own class and its own stored verdict; the cure
is one clause; and the alternative, a second named limit that 124e's card key would not cure, would have left the TIP saying
"the card id" of lines the card id does not explain. Owed by me at the LAND TIP: the clause read, the two C towns and V dp-city-86
re-run, a mutant of my own, births.
- **For that re-read, one more row whose reason is not true as written:** `src/domain/spatial/cultureDistance.js:184`
  (`sameOverlord`: `String(va.governingName) === String(vb.governingName)`), exempt as "IDENTITY (two towns under one governing
  name)". The two sides are two TOWNS; a DM's rename moves one. It is read at pulse time (`worldPulse/migrationKernel.js:171` builds
  the vector from `powerStructure.governingName`; the supply, sacred-claim, migration and smuggling kernels read the distance), not
  by a page. Two generated towns that both happen to be governed by a "Town Council" count as one overlord until one is renamed.
  It is the ids point's class (a pulse-time read keyed on a name), like `warPoliticalLoop.js`; I name it, I did not measure it.
- The other IDENTITY rows I read line by line (`crisisCast.js:701`, `defenseDisplay.js:928`, `governanceAccount.js:139, 285`,
  `magicFlagTruth.js:32-36`, `publicSafe.js:328, 418`, `powerSupport.js` 236 to 508, `events/batch.js:459-463`,
  `roles/roleClass.js:121`): each joins the roster's name to a name the record stores or derives from the roster at the same
  time (stakes, `contestsNiche`, the backing lists, the hidden set, the event namespace), which the cascade moves with it
  (PLAUSIBLE, by reading; S9's page sample of 600 found no line of theirs).

**THE LINE ALONE AGAINST 124b's TIP (CONFIRMED; `tools4/compare-voices.mjs`; `results4/VOICES-line-against-tip-600.txt`,
`VOICES-plan-{line2,new,ctl}-C-then-V.jsonl.gz`).** The same probe at the line fce944924 (the voices landed, no 124b), the same
births and names. This is the test I gave the chair for question 3 ("right if the line alone moves no less").

| every power renamed, plan level | C main 300 | C coup 74 | V main 300 | V coup 67 |
|---|---|---|---|---|
| towns whose plan moves: the line / 124b's tip | 240 / 240 | 66 / 62 | 228 / 228 | 62 / 59 |
| towns moving under the tip only | 0 | 0 | 0 | 0 |
| cards that move: the line / the tip | 598 / 594 | 204 / 168 | 579 / 579 | 189 / 171 |
| towns where the tip moves more cards than the line / fewer | 0 / 3 | 4 / 26 | 0 / 0 | 6 / 16 |
| born plans that differ between the two trees | 0 | 0 | 0 | 0 |

- 124b moves no born voice (741 born plans equal), and no town that the line does not move.
- In sum the line alone moves no less on any count. Town by town, the main arm never moves more under the tip; the coup arm does
  on 10 of 141 arms (C dp-town-18, dp-town-27, dp-town-108, dp-city-138 and six of V), one card each, and moves fewer on 42. Read
  on the four of C: a renamed card draws afresh under either tree, and under 124b the renamed seat keeps its kind, so its card can
  win a quote where the line's stays silent. Sent to the chair at once, as it asked (12:34 UTC).

**THE CHAIR'S THREE QUESTIONS.**

**THE CHAIR'S THREE QUESTIONS.**
1. *Is every moved line outside the old classes one the voices print?* YES on my sample (S16). But the builder's class is named for
   a cause its matcher does not test: `classify-r4v.mjs` puts in "the voices' power card id" ANY moved owner line that equals a
   line the plan prints on the born or the renamed record. The second cause's lines are in it under the wrong name.
2. *Owner-only, shared 0?* YES: S16 (shared lines in the class 0, both arms) and the table above (a reader's plan is empty).
3. *May 124b land with the limit open ("a rename keeps the page")?* **YES, in my judgement.** The limit is the line's own, whole,
   today: at fce944924, with no 124b, the same rename moves the same 240 and 228 towns. 124b does not make it and does not widen it
   in sum; with the card key held still 124b's tip moves 3 towns of 1,800 and 0 of 141 coup arms, and those 3 are K8-17's, routed
   before the landing. Holding 124b back for the card key would keep, meanwhile, every re-class of a renamed power that 124b cures,
   on the shared page too, to spare the owner's page nothing. What the landing owes the promise is the plain statement: after 124b
   a DM's rename of a power still re-deals the quotes of the owner's page (and of the owner's printed document) on about four towns
   in five, until 124e's second unit; the TIP should carry these counts and not only "the card id".


**The two plants, word for word (a scratch worktree at b203990cb outside the repository; each file copied aside first and copied
back; the tree read clean after; no source of the lane or of my branch was changed):**
```js
// src/domain/voices/cardsOf.js, the power card's key (in place of `const id = powerCardId(name);`): THE CONTROL
const id = `faction.at${(Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions : []).findIndex((f) => String(f?.faction ?? f?.name ?? '') === name)}`;
// src/domain/facts/crisisBody.js :: crisisBodyOf, the last line's test: THE SECOND PLANT (with `import { powerKindOf } from './powerKind.js'`)
!!f && f.isGoverning !== true && (!!stressPowerRowOf(alone, f) || named.includes(String(f.faction ?? '')) || (kind === 'indebted' && powerKindOf(f)?.dmCreditor === true))
```
The control is a measuring key, not a proposal: 124e's builder chooses the key (the chair: "born position, or the stored kind's
key; measured first"). It changes which cards speak at birth (the key is in the draw), so its born plans are not the tip's.

## S18. THE BUILDER's R4 CLASSES AGAINST MINE (CONFIRMED; `results4/CLASSES-builder-against-mine.txt`)

The builder's R4 at 3095329bd is all 1,800 births under its own word names (`results/R4-tip-moved-C-V.jsonl.gz`, 4,295 lines, seven
classes, 0 residual); mine is S9's 600 under order-flipping names. On my 600 births, main arm:

| class | the builder's towns | mine | in both |
|---|---|---|---|
| the shared page's leaderless line (ruled 05:37) | 7 | 7 | 7 |
| A5 the door id stays on the name | 9 | 9 | 9 |
| A15 the conflict-hook pick | 2 | 2 | 2 |
| the Tonight want's 18-word cap | 4 | 3 | 3 |
| A30 the honorific pick | 10 | 8 | 1 |
| the name itself; the doubled article | 688 and 933 of its 1,800 | 68 of my 600 (the article and the name's own number folded first) | one family |
| THE IDENTITY CLASS | none: its views flatten a link into the line's text (its own note) | 18 of 600; **C 29, V 33 of 1,800, by name** (S9b) | the count is this seat's |
| a new name's own word under TRAD-4's word rule | none (its names hold no such word) | 1 (C dp-city-126) | named by the chair, K8-14 (5) |

Where a class does not hang on the letters of the new name, the two runs name the SAME towns. Where it does (A30's pick is keyed
on the name; the Tonight cap counts the name's words), each run's names re-deal other towns, which is what a pick keyed on a name
must do, and is why those are limits until the ids point. No class of the builder's is missing from mine, and mine adds two that
its views or its names cannot meet.

**At the merge: the builder's count of the voices' class holds the same first-row fault as mine, and K8-17's lines under the wrong
name (CONFIRMED on its own file, `results/MERGE-voices-R4-sample-moved.jsonl.gz`).** Its 1,309 voices lines hold 24 on
Summary/Crisis, on 12 towns. Ten of the twelve are the FIRST ROW of one of its chunks of ten (a fresh process each) and show only
lines that CAME, a quote and its byline: the lazy plan's signature (S16). Four of its 216 towns hold nothing else in the class
(C dp-thorp-0, V dp-thorp-0, V dp-thorp-120, V dp-hamlet-90). The other two towns are C dp-town-60 and C dp-metropolis-0, a quote
GONE and a quote CAME on the crisis card: K8-17's two towns, counted as "the voices' power card id". So "1,309 lines on 216 towns"
is over by up to 20 lines and 4 towns (its own plans, `tools/voiceset-harness.jsx`, can say which), and 4 of its lines belong to
the cause now routed. No ruling hangs on those figures; the TIP should not carry them unqualified.

## S19. Births at the merged tip (CONFIRMED; `results4/BORNSHA-b203990cb-against-fce944924.tsv`)

All 1,800 born records, sha1 of the whole record: b203990cb against the new line fce944924, 0 differ (C 900, V 900, 0 errors). The
new line's against the old line's (S10b's file): 0 of 1,800 differ too, so the voices moved no birth and 124b moves none on top.

## S20. The gates at the merged tip b203990cb: ONE RED, a red of the merge (CONFIRMED; sent to the chair at 12:55 UTC)

`tools4/gates.sh` at b203990cb against fce944924, each gate alone through the tree's `gate-tail` (`/home/user/s/g-new`; the land
tip's run, S22, supersedes it in the record): 42 lines exit 0 (typecheck:ratchet, typecheck:domain:strict, observed-shape-readers,
writer-reach, wiring-census --check, eslint on the changed files, 36 test files: powerKindKeepsOnRename 45 of 45, the lighting
walker 34 of 34, writerReach's walker 52 of 52, proseWiringCensus's 79 of 79, and the rest). ONE exit 1:

`tests/architecture/powerKindNameReads.test.js`, 1 failed | 2 passed: **"src/domain/voices/cardsOf.js: 1 read(s), not listed"**.

- It is a red of the MERGE: the line holds no such walker, the lane held no `cardsOf.js`; at 3095329bd the walker was green.
- The line it counts, found with the walker's own first shape on the code-only source: `src/domain/voices/cardsOf.js:354`,
  `body: !/\bno one body\b/i.test(str(stressPowerRowOf(s, r.faction)?.leaderless)),` (a regex `.test(` with `.faction` inside 80
  characters). The regex tests the face row's `leaderless` TEXT; the row comes through `stressPowerRowOf`, which K3-2 (7) routed
  (`kind.dmFace` first). So it is not a kind read off a name; the walker's rule is "listed with its reason, or red".
- The lane's push gate (typecheck, strict, eslint) does not run `tests/architecture`, so a push of the merge was green with it.
- **The builder had met it on its own by then, after b203990cb:** 8a147b654 (a test commit: the walker lists `cardsOf.js`, count 1,
  "routed (K3-2 (7)) — a power card's body by its stress face row's leaderless text (354): stressPowerRowOf reads kind.dmFace
  first"; its measure, `tools/cardbody-harness.jsx`: 6,678 power cards on 1,800 births, 0 change their body, 14 are not a body).
  The chair's word of 12:59 said "routed and listed"; the commit changes no src: the read was routed already, it is LISTED. I judge
  the row's reason TRUE (it is what I read at :354), and my own whole-card probe (S22) is the check of "inert".

## S21. THE LAND TIP: eff69dc72 (received 12:59 UTC; the chair's messages of 12:49, 12:52 and 12:59)

"LAND TIP? 124b 71b7c451f"; the builder's last tip eff69dc72 is 71b7c451f plus docs.
- **`git diff 71b7c451f eff69dc72`: two files, both docs** (`K8-INVENTORY.md`, `TIP-124b.md`); nothing outside `docs/` (CONFIRMED).
- **`git diff --stat 3095329bd eff69dc72 -- src`: 30 files.** 27 are byte for byte the line's own blobs at fce944924 (the voices).
  Three are the lane's: `rulingPowerCoup.js` and `seat/holderOfSeat.js`, unchanged since 662ef9394 (S14, read whole), and
  `facts/crisisBody.js` (K8-17, f4f71a655, read whole):
  ```js
  const creditor = (f) => { const k = kind === 'indebted' ? powerKindOf(f) : null; return k && typeof k.dmCreditor === 'boolean' ? k.dmCreditor : null; };
  … (!!stressPowerRowOf(alone, f) || (creditor(f) ?? named.includes(String(f.faction ?? ''))))
  ```
  The stored verdict answers where a kind is stored (true or false); the name only where none is. That is 124b's own rule, and
  stricter than my plant (which let the new name answer too). 44 src files differ between the line and the tip, as the chair counted.
- Since b203990cb the tests moved in three files: the walker's table (8a147b654 the `cardsOf.js` row; 4d15c91ef `crisisBody.js`
  "routed (K8-17)", `cultureDistance.js` "identity ACROSS TWO RECORDS … a limit for the ids point"), (z4) in
  `powerKindKeepsOnRename.test.js` (c3769f9ab, two tests), and the lighting census by its door (1b31b80a2: titles 32,509 to 32,511,
  suiteTitles 9,104 to 9,105: (z4)'s two tests and one suite, the arithmetic exact).
- **One note on K8-17's verdict (READ; no birth reaches it):** `kind.dmCreditor` is the old name's answer to `/creditor/i`
  (`powerKind.js :: CREDITOR_NAMED`, written for `seatCircumstances.js`), while `crisisBodyOf`'s own born classifier is the exact
  table `NO_FACE.indebted` or a face row. The generator mints two creditor names (`power/stressFactions.js:125`): "Creditor's
  Representative" (in `NO_FACE`) and "Crown Creditors (Noble Coalition)" (a face row, `data/stressPowerFaces.js:75`), so for every
  born power the two classifiers agree. They would part only for a power the generator does not mint whose own name holds
  "creditor" and is neither: false born, true once renamed. Named; the atoms probe below is the measure (0 of 1,800).

## S22. THE RUNS AT THE LAND TIP eff69dc72 (CONFIRMED, each my own; a clean worktree `/home/user/wt-land`, a scratch one for plants)

| what | result | record |
|---|---|---|
| births, all 1,800, against the line fce944924 | 0 differ, 0 errors | `results4/BORNSHA-eff69dc72-against-fce944924.tsv` |
| every fact the voices ask (24 atoms, 7 crisis declarations), born against renamed, all 1,800 | NONE differs (at b203990cb: `crisis body: indebted` on 19 births) | `results4/VATOMS-eff69dc72-1800.txt` |
| K8-17 on the PAGES: C dp-town-60, C dp-metropolis-0, V dp-city-86, each not the first row of its process | at b203990cb the owner's Summary/Crisis quote is GONE and another CAME on all three; at the land tip no Summary/Crisis line moves on any | `results4/K17-three-towns-pages.txt` |
| the voices' plans, 600 births and 141 coup arms, against b203990cb's | equal card for card, born and renamed, on every town and arm but two: the RENAMED plans of C dp-town-60 and C dp-metropolis-0, whose crisis card keeps its born quote now | `results4/VOICES-land-against-b203990cb-and-line.txt` |
| the line alone against the land tip (S17's test) | towns whose plan moves, the line / the tip: C 240 / 240, V 228 / 228; coup arms 66 / 62 and 62 / 59; cards 598 / 592, 579 / 579, 204 / 168, 189 / 171; under the tip only 0; the tip moves more cards on 10 of 141 coup arms, as before | same |
| first paint, a fresh dist, against fce944924 | 1,211,785 / 386,830 / 324,619 = **+6,013 / +2,082 / +1,551** (the builder's to the byte; under the signed +6,036 / +2,143 / +1,823). Against b203990cb: raw 0; the index chunk has the same length and other bytes (the hashed names it carries), so gzip -47, Brotli -144 | `results4/SIZES-662ef9394-b203990cb-fresh-dists.txt` |
| tests/build under `VERIFY_DIST=1`, the tip on its fresh dist, then the line on its own | both exit 1: 5 files, **13 failed | 618 passed | 6 skipped**; the SAME 13 names; the messages equal with digits masked, one hashed file name apart | `results4/TESTSBUILD-eff69dc72-and-fce944924.txt` |
| the registers' doors, re-run in a scratch tree | `wiring-census --dry`: "the committed register is CURRENT … ROWS that would move: 0"; `check-writer-reach --write`: "cohort 1365 → 1365; 0 stale folded out; 0 registered rows now lit", and one line moves, the stamp `frozenAtSha`; the lighting census: its walker in the gates below | `results4/DOORS-eff69dc72.txt` |

- The figures inside tests/build's own reds agree with my measure: first paint 1,211,785 / 386,830 / 324,619 at the tip, 1,205,772 /
  384,748 / 323,068 at the line. **The generation worker, over its ceiling at the line already (2,746,240 against 2,579,708), is
  2,752,903 at the tip: +6,663 B over the line; it was 2,752,782 at 3095329bd (the chair's K-SIZE-2 note), so K8-13 and K8-17 add
  121 B there.** The engine chunk is 938,024, as at 3095329bd. Named for the chair with the figures; no budget is mine to move.
- S14's probes at 662ef9394 (my plant, the order probe on 1,800) are not re-run: between 662ef9394 and the land tip the engine
  (`src/domain`, `generators`, `store`, `lib`, `kernel`, `data`) differs in `facts/crisisBody.js` and the voices' new files alone
  (CONFIRMED by `git diff --stat`), so those probes ran the code the tip holds. Z3name, the cure's mutant, is red at the tip (below).

**MY MUTANTS AT THE LAND TIP (`tools4/mutants2.py`, the scratch tree, each alone, restored, the tree checked clean; against the
lane's six test files and `tests/domain/crisisNamesWhatItHolds.test.js`; clean: 77 of 77; `results4/MUTANTS-eff69dc72.txt`).**

| mutant | result |
|---|---|
| K17name: `crisisBodyOf` by the name alone again | **RED**, 1 failed: (z4), C dp-town-60 |
| **K17or**: `creditor(f) ?? named.includes(…)` to `creditor(f) \|\| named.includes(…)` | **PASSES 77 of 77** |
| **K17anykind**: `kind === 'indebted' ? powerKindOf(f) : null` to `powerKindOf(f)` | **PASSES 77 of 77** |
| Z3name: the coup field's tie back on the name | RED, 2 failed |
| P4 (3 failed); M1bspread, M2alias, M3assign, M4return, M5nested (2 each); M6list (12) | RED, all seven |
| N_faith, N_pairs (2 each); K_dmArchetype, K_anarchic, K_lawful, K_martial (1 each) | RED, all six |

**TWO HOLES IN K8-17's GUARD (sent to the chair at 13:18 UTC).** The clause holds two rules that no test holds: "the name only
where no kind is stored", and "the debt crisis alone". K17or lets a power whose stored kind says it is NOT the creditor become the
debt crisis's body once it is named "Creditor's Representative"; K17anykind lets a renamed creditor answer
`crisis body: religious_conversion` as well. The code at the tip is right on both, shown on two records (`crisisBodyOf` run at the
tip): a stored `dmCreditor: false` under the born creditor's name answers `indebted` false; a stored `dmCreditor: true` asked of
`religious_conversion` answers false (and `indebted` true). Those two records are the two missing cases. By the chair's K8-14
precedent (holes in the guard ruled as tests before the landing) I put it to the chair: tests now, or named.

**RULED BY THE CHAIR AT 13:29 UTC, K8-18:** the two holes are tests NOW, before the landing (a stored `dmCreditor: false` under the
born creditor's name is not the body; a stored `true` asked of `religious_conversion` does not answer); tests only, the census by
its door, `src` equal to eff69dc72's; the builder's new tip comes for the delta, and my FINAL is on it. I judge the ruling right.

**THE GATES AT THE LAND TIP (CONFIRMED; `results4/GATES-eff69dc72.txt`).** `tools4/gates.sh` against fce944924, each gate alone,
its own exit code: **43 of 43 exit 0.** typecheck:ratchet 167 (ceiling 167); typecheck:domain:strict 1113 (ceiling 1113);
observed-shape-readers; writer-reach; wiring-census --check; eslint on the 56 changed js files; 37 test files, among them
powerKindKeepsOnRename 47 of 47, the kind walker 3 of 3 (S20's red is gone), the lighting walker 34 of 34 (the census of
1b31b80a2 is the live one), writerReach's walker 52 of 52, proseWiringCensus's walker. And `tests/architecture`, the directory in
one run: 24 files, 355 of 355, exit 0. NOT RUN by this seat: the whole suite (the chair's four shards, on 71b7c451f, whose code
is the tip's) and `tests/lint` whole (the builder's run at the merge: the line's three files, the line's messages).

**THE VOICES' CARDS THEMSELVES, born against renamed, all 1,800 (CONFIRMED; `tools4/r124b-vcards.jsx`;
`results4/VCARDS-eff69dc72-1800.txt`, `.jsonl.gz`).** Not the draw but its inputs: every card `cardsOf` builds for the born record
and for the record with every power renamed, paired by roster position (a power card) or by its key (every other): state, pools,
silent, weight, body, archetype, governments, band, the tiers and the excluded people (ids, in order), house, catalogId,
keeperTier0, the slots and the label with the names folded. **137,043 cards (C 69,899, V 67,144); 6,678 power cards, 14 of them
not a body; NO field of any card differs.** So at the land tip a DM's rename changes two things of a card and no third: the power
card's key, and the name itself.
- That is my check of 8a147b654 (the chair's ask of 12:59): the walker's row for `cardsOf.js` says the true reason, and the read is
  inert: 6,678 power cards, 0 change their body, 14 are not a body, the builder's own three figures, found again by another tool.
- And it is K8-16 said exactly: the key is the whole of the limit.

**THE CONTROL AT THE LAND TIP (the card key held still in the scratch tree; `results4/VOICES-control-eff69dc72-1800.txt`).** C, all
900: towns whose plan moves 0; the debt fact true born and true renamed on its 6 births, 0 flips. V, all 900: no quote moves; one
byline holds the renamed power's own name (dp-city-32, "the head of Council of Syndics"); the debt fact true and true on its 14
births. **So with the card key held still, the land tip keeps every quote of the owner's page under an every-power rename, on all
1,800:** K8-17 was the last of what is 124b's own in the voices, and K8-16's key is all that is left.

## S23. THE LAST LAND TIP: 2277c2281 (received 13:42 UTC; K8-18, tests only)

- **The delta over eff69dc72 (CONFIRMED):** three commits (0b332b221 the test; c1e0a3889 the lighting census by its door; 2277c2281
  the TIP and STATE), seven files: `tests/domain/powerKindKeepsOnRename.test.js` (+12), `tests/lint/.lighting-census-baseline.json`,
  five docs. `git diff --stat eff69dc72 2277c2281 -- src`: EMPTY. Nothing outside `docs/` and `tests/`. So every run of S21 and S22
  that reads `src` (births, the atoms, the pages, the plans, the cards, the control, the sizes, tests/build, the doors) is of this
  tip's code.
- **The two cases, read:** (1) a record whose second power is named "Creditor's Representative" and holds
  `kind: { families: false, dmCreditor: false }`: `crisisBodyOf(s, 'indebted')` is false; (2) a power named "The Ashen Compact"
  holding `dmCreditor: true`: `crisisBodyOf(s, 'religious_conversion')` is false AND `crisisBodyOf(s, 'indebted')` is true, so the
  case is not vacuous. They are the two records of S22.
- **My mutants at 2277c2281 (CONFIRMED; the scratch tree, each alone, restored, clean; `results4/MUTANTS-2277c2281-K17.txt`):**
  clean 79 of 79; **K17or RED** (1 failed: case 1); **K17anykind RED** (1 failed: case 2); K17name RED (3 failed: dp-town-60 and
  both new cases). With S22's fourteen (their files are unchanged since eff69dc72): seventeen mutants of this seat, seventeen red.
- **The lighting census by its door:** titles 32,511 to 32,513, suiteTitles 9,105 unchanged: two tests more in a describe that
  stood, the arithmetic exact; the walker at this tip is in the run below.

- **The gates the delta can move, at 2277c2281, each alone through gate-tail (CONFIRMED; `results4/GATES-2277c2281.txt`):**
  typecheck:ratchet 167 (ceiling 167), exit 0; typecheck:domain:strict 1113 (ceiling 1113), exit 0; eslint on the test file,
  exit 0; powerKindKeepsOnRename 49 of 49; crisisNamesWhatItHolds 10 of 10; `tests/architecture`, the directory, 355 of 355.
- **`tests/lint` WHOLE, ONCE, at 2277c2281** (the chair's four shards run on 71b7c451f and do not read these twelve lines, and the
  walkers of `tests/lint` read test files): exit 1, **3 files failed | 234 passed (237); 4 tests failed | 3,458 passed.** The four:
  proseComposed's A0b ("expected 20 to be less than or equal to 19"), proseCorpusBytes' RAW and GZIP, siteCoherenceRatchet's C1.
  **They are the line's.** The same three files run at fce944924 (one run, the three named): 3 failed, 4 failed | 110 passed; and
  the fourteen lines after each FAIL (the name, the message, its figures, the diff's own lines), compared as lists, are EQUAL
  between the tip and the line. So 124b moves none of the three, by a figure or by a word. The lighting walker, the negative-anchor
  walker, the seed-loop walker and the mutation-coverage manifest are among the 234 green.

## S24. THE VERDICT (the FINAL sent to the chair is its short form)

**124b STANDS at 2277c2281**, by what this seat ran and read. In one place:

| | at the last land tip (its `src` is 71b7c451f's and eff69dc72's) |
|---|---|
| the delta | `src` since 3095329bd: the line's 27 files, byte for byte, and three of the lane's (`rulingPowerCoup.js`, `holderOfSeat.js`, `facts/crisisBody.js`), each read whole; the merge re-made, no evil merge, no src or test file touched on both sides |
| births, all 1,800 | 0 differ from the line's |
| first paint | +6,013 / +2,082 / +1,551 against fce944924; signed +6,036 / +2,143 / +1,823 |
| tests/build, `VERIFY_DIST=1` | 13 failed on the tip and on the line, the same names and messages |
| the gates | 43 of 43 exit 0 at eff69dc72; at 2277c2281 the ones its delta can move, and tests/lint whole: the line's three files, the line's figures; tests/architecture 355 of 355 |
| my mutants | seventeen, seventeen red |
| R4 | 600 births at 3095329bd, 0 lines in no class; 200 at the merge, the voices' class alone added, shared 0; the 164 lines of 124b's own word for word the same |
| a rename and the voices, all 1,800 | of the 24 atoms the lines ask, none turns; of 137,043 cards no field differs; the card key held still, no quote moves |

**What this seat found, and how each ended:** K8-13 (a tie broken on the name, read by the shared page: routed, red first); K8-14
(two holes in the guard: tests); the size (+315 B past the owner's signed raw: signed anew by the chair); K8-17 (the debt crisis's
power read by its born name, woken by the voices: routed, red first); K8-18 (two holes in that cure's guard: tests); and the one
red of the merge, the kind walker on the voices' `cardsOf.js`, which the builder met and listed on its own.

**What stays open, named, and why I hold each rightly left:**
- **K8-16, the voices' power card key.** A DM's rename of a power re-deals the quotes of the owner's page on about four towns in
  five (C 240, V 228 of 300), shared 0; the printed document too (read, not run). It is the line's own limit, whole, with or
  without 124b; the key is all of it (S22); its cure is 124e's second unit. 124's promise, "a rename keeps the page", is not kept
  for the owner's quotes until then, and the TIP says so.
- `rulingPowerSeat.js :: legitimateRemnantOf` (C 83, V 27 births hold a tie the name decides; pulse time, behind a rule a campaign
  opts into; no page); `warPoliticalLoop.js` (pulse; a stable key exists, the chair's choice); K8-15, `brokeragePatronage.js` (its
  view-time pick prints nowhere: `HousesBlock.jsx` has no importer, my grep at the tip; its other readers are the pulse's);
  `spatial/cultureDistance.js:184` (two towns' governing names, pulse time).
- **The other `NO_FACE` kinds: inert.** The builder's row says "asked at birth only"; NO reader asks them. `crisisBodyOf` has one
  caller, the fact's getter, reached only through the atom `crisis body:`, and the vocabulary admits two keys, `indebted` and
  `religious_conversion`; every declaration in src is one of the two (`powerSiblings.js` 6, `saidLines.js` 7, `narrativeText.js` 2).
  So no view-time, print-time or share-time reader exists, and no birth-time one either. It wakes only if the vocabulary gains a key.
- A30 and A15 (picks keyed on a name), A5 (the door id), the identity class (C 29, V 33 towns, by name, S9b), a new name's own
  word under TRAD-4's word rule, the doubled article: the ids point's, or the name itself.
- A note, not 124b's: `components/new/deskHostArgs.js :: impairedInstitutionOf` picks by a HOUSE's name (S14).

**What this seat did not run:** the whole suite (the chair's four shards, on 71b7c451f); the PDF's chapters by execution; the
world pulse on a renamed world.

**Two figures the TIP carries that should be read with a caution:** its "1,309 voices lines on 216 of 300 towns" holds the page
harness's first-row fault (S18: up to 20 lines and 4 towns), as my own first count did; and the generation worker, over its ceiling
at the line already, is 2,752,903 B at the tip, +6,663 over the line and +121 since 3095329bd.

**The chair's rulings this seat met, judged:** the V remainder not wanted: right. The size's 10% packing rule: sound, its bound
fitted to its first case. `warPoliticalLoop` a named limit: right as scope; a key exists. K8-13 (1) the cure: right; (2) the split:
right, on another ground than the one given (S14); (4) the inference: holds. K8-14, K8-17, K8-18 (holes and causes as tests and
cures before the landing): right each time. K8-15: right. K8-16 a named limit and 124b landing with it open: right (S17). The
chair's "8a147b654 routed and listed": it listed; nothing was routed there (S20).

## A slip of mine, corrected the same minute (09:32 UTC)
Commit 91b09b12e was made with `-c core.hooksPath=.husky`, which I typed by mistake: the repository's hooks path is `.husky/_`, so git
ignored the pre-commit hook ("not set as executable"). I ran the hook's own program over that commit's files at once
(`npx lint-staged --diff="HEAD~1...HEAD"`, its exit code read with no pipe): exit 0, no file changed. No flag was passed on any other commit.
A second slip, harmless: I edited `tools4/mutants2.sh` while a batch was running from it; the shell read a torn line after the loop
("Syntax error"), after all thirteen mutants had run and been restored (the tree clean).
A third, on the clock: the hours I wrote into my three messages to the chair were the last `date -u` reading plus my estimate, not
a reading taken in the same command. By the commits beside them: the STOPPER's "09:32" was sent at 09:31; the addendum's "09:48" at
09:47 to 09:48; the INTERIM's "10:41" at 10:40. From here on each hour in a message is read first.
A fourth, the costliest: the chair's messages of 09:38, 09:53, 10:59 and 11:13 UTC waited behind one long turn of mine and were
read at 11:31. For two hours I worked on 3095329bd while the stopper was ruled, cured and re-tested. Nothing was run against a
ruling, and nothing had to be redone; but the chair's "judge the cure now" was answered late. Since then the queue is read at
every step.
A fifth, in my own measure: S16's first-row fault (the lazy plan), found by setting the pages against the plan town by town.
