# Pick up here: the last page of the twenty-seventh chair, for the twenty-eighth (07:38 UTC on 2026-12-26)

Read `docs/OPERATING_STANDARD.md` on master, then the last entry (AD-9) of `CHAIR-HANDOFF-TWENTY-SEVENTH.md` beside this file. What is private is with the owner and is never pushed. The page of
the chair before stands at `docs/chair/2026-12-23/twenty-sixth/PICK-UP-HERE.md`.

## The stop

On the owner's word of 07:21 UTC all work stopped. Every builder saved what it had, pushed it and ended. The STATE file of each lane begins with a part "STOPPED", written for somebody who knows
nothing of the work: what is finished and proved, what is half done, what comes next, what is red and why, the open questions with advice. Nothing stands outside the lanes. Fetch them first: a head
that is newer than this table means that somebody works there again.

THE OWNER'S WORDS AFTER THE STOP (07:47 UTC): the work goes on in the next chair's account. The readings for contradictions do NOT end with round 3: fresh settlements are read round after round, every fault
first taken as a kind, until a round finds nothing that matters at a table or the owner ends it.

## Where everything stands

THE JOINED COPY: `lane/join-7-2026-12-25`, b2d019e56c. Its own page `docs/chair/2026-12-25/join-7/STATE.md` says what is in, what clashed, how it was settled, what is red and why. The tip the older lanes
are cut from: `lane/coherence-2026-12-24` (= `lane/join-6-2026-12-24`, e604dbd5d4).

Every lane is `lane/<name>-2026-12-25` unless its date is named.

| Lane | What it does | Head | State, and what comes next |
|---|---|---|---|
| `reads-2026-12-26` | reads finished work and clears it for the join: `docs/chair/2026-12-26/reads/BOARD.md` | 1e6374c713 | no lane is cleared; the board says what to read next, and a file for each lane holds what was found, "certain" or "not yet checked" |
| `conflict-people` | conflicts and the people behind them | 69f10e0014 | read at da6070c42d: three must points, a matter of lines each (`reads/conflict-people.md`) |
| `r2-persons` | ties, splits, one event told twice | d03461598d | all thirteen kinds cured (294b141953); half read, five must points, most of them a mark or a line (`reads/persons.md`) |
| `r2-force` | who keeps order, and the threats | 275099837b | its fifth pass is written; the last sweep over all sizes, some folders of tests, the build and the boot are open; then "R2 FORCE END A FIFTH TIME:" |
| `slips-defence` | defence | 0b291034ef | ended (aecfbed100); half read by its differences, nothing found so far (`reads/defence.md`) |
| `slips-power` | who rules | 6a29bdb5db | ended (a93d365d23); read ahead of its end, seven must points to be asked first at the end head (`reads/power.md`) |
| `r2-after` | what a change must ask again | a39952f28c | ended (e7def957aa); read, two must points, both cured in `reads/after-cure.patch`, which is not laid on the lane yet; one new case is still red |
| `r1-ties` | ties, wants, votes and debts | 8a46ab81bb | ended (e1901f71ff); half read, one must point that weighs most, since slips-people waits for this lane (`reads/ties.md`). An older fault stands in AD-9, point 7 |
| `r1-voices` | rumours, quotes, what powers say | 3b7780e524 | cured (8bbaccb9); the comparison with the joined copy is half done, the files still to compare are listed on the lane; then it is read |
| `slips-people` | the one lane on people lines: takes in r2-after, r1-voices and r1-ties | 3fcbd7919b | whole, holds older heads of its three lanes; takes their newer ones when they are cleared (its STATE names the files that clash), then "R1 PEOPLE END A SECOND TIME:" |
| `r1-wealth` | money, food, incomes | 1f6833d96a | round 3 of its reading is cured (1f6833d96a holds it); a third of the near tests, the build, the boot and the fence are open, and tests/generators/needListOnce.test.js is red by it (the list of wants is worked out twice); then "R1 WEALTH END A THIRD TIME:" |
| `r2-trade` | incomes, exports and services that stopped | 47514b8448 | written to its end (11983dd69a); build and boot once more, its end line, then it is read |
| `slips-economy` | the one lane on trade: takes in r1-wealth and r2-trade | 7bef3721d2 | holds r1-wealth and r2-trade; its last wide run is a little over half done and its reds are not compared yet; then "R1 ECONOMY END A SECOND TIME:" |
| `r3-crises-2026-12-26` | round 3: the crises not read before, two at once | 28376989e1 | the list and the cures of its kinds 1 to 43 stand; the named tests, the fence and the build are not run |
| `r3-lands-2026-12-26` | round 3: rare lands, no magic, the smallest and the largest | 8f8e8670ba | the list stands, a part of its cures is laid; what people say of the land, two kinds of place lines and one kind are open |
| `r3-copies-2026-12-26` | round 3: saved before, shared, exported, on a phone | a1102b533f | the list stands, most cures are laid; the proof is not finished and one kind is in doubt: look at it first (its STATE, "Half done") |
| `pdf-frame-2026-12-26` | the printed dossier in the look of the site: frame, covers, paper | 5024463ae2 | everything of its own is done; it takes in pdf-sections (one clash, named there) and the newest pdf-choices, prints every state again, runs the gates and ends "FRAME END:" |
| `pdf-sections-2026-12-26` | the same: every page of the print | f7c86e10ca | every page stands in the new look; its named tests on the merged tree are half run |
| `pdf-choices-2026-12-26` | the same: size, paper, pictures, Magic and Traditions, one worker for each export | 3e0f56bbf8 | whole; next, ten settlements printed through the real button and looked at |
| `front` | the look of the site; the chair keeps it | ddcceed445 | whole; the two cards of AD-9, point 3, are to be built here |

In the joined copy, seen at its head: every other lane of 2026-12-24 and 2026-12-25, `r1-magic` b4c925180c, `r2-road` 41754ee835, `r1-crisis` 0c94015961 and `slips-place` db851423fe among them. `dark`,
`edges` and `seal` are whole inside `front` and are never merged by themselves; `reports` and `old-reds-pages` have a last commit each that changes a record page and the names in two tests.
Waiting for the forge's last change: `lane/dial-5-2026-12-23`, `lane/dial-6-2026-12-23`, `lane/dial-7-2026-12-23`. The release's head (merge request 75, open, a draft): `lane/join-2026-11-14`.

## In this order

1. READING COMES FIRST: finished work waited longest there. The order of the readings and of the merges stands on the board and in AD-9, point 5. A lane is joined when the board says CLEARED, at that id.
2. At the same time: the three lanes of the print come together in `pdf-frame` (their STATE files say what is left), and round 3 is cured to its end.
3. On `front`: the card of a shared settlement on the model of the site's own card, and the dark card for a link that somebody shares in the dark look (AD-9, point 3).
4. `front` goes into the joined copy last of all the lanes on the site, in place of `dark`, `edges` and `seal`; the print's lane after it, by hand. Then fresh births are read page against page again, round
   after round ("The stop", above); steps 5 to 8 wait for the last of these rounds, steps 2 and 3 do not.
5. The ranks of the powers are measured once more on the joined forge. Then the three example settlements and the film's village are forged again, their prose enhanced without changing a fact, and the
   home page's record with them.
6. Nothing new is built. The server's bundles, the example settlements, the landing fixture, the goldens, the closed lists and the size ceilings are made once (`scripts/close/oldRedsLists.sh`, the
   "For the close" part of each lane's page, `docs/chair/2026-12-26/reads/FOR-THE-CLOSE.md`); one full run; what it finds is cured.
7. The lines on money, sign-in, consent and law that changed since bc09b96a62 are read by the chair; the Privacy policy's version is raised once; the three signings, a commit each, last.
8. The opening-day page for the owner; the merge of request 75; the push and the deploy on the owner's own computer, the list of database changes shown first (205 to 270).

No other pull request is opened. Never master, never forced, never past the hooks. No session touches the live database or the live site.
