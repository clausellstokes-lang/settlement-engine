# JOIN MEASURE 1: STATE (kept current at every push)

Seat: JOIN MEASURE 1, a measure seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB).
Lane: `lane/join-measure-2026-12-13`, made at the fourth join's tip `cdd43784ba505aab9a3b9dbe4c02002aa6e83abd`.
Start file: `docs/chair/2026-12-13/nineteenth/prompts/START-JOIN-MEASURE-1.txt` on the record at `bd6e1bb872d3`
(sha256 `53bd9cbbcec0f043ebdf2167e9308c41394c6f3d70f4afcc88cacc3f4530df3d`, checked at seating).
This lane joins nothing, rules nothing and changes no source: it pushes this folder alone. Every trial merge is made
in a scratch worktree outside the repository and pushed nowhere.

## Where it stands

STEP 1 (THE BASE): see REPORT.md, "Step 1". The three gates at the base: 167/167, 1,113/1,113, lint 0 errors
(exit 0 each). The whole suite does not end in half an hour (about seven hours by its pace): stopped at 15:58:30, its
partial read in `data/base-suite-partial.txt`; in its place, unit 4 runs one named set of test files at the base and
at each trial (REPORT.md, step 1).

UNIT 1 (THE INVENTORY): pushed with this STATE; its counts in REPORT.md, "Unit 1". Found for later units: the six
lanes of the economy and the cultures (engine step, staple, cultures, names, names' rows, name forms) share one trunk,
`c96026e7cf` (ENGINE STEP 5's commit, 226 commits past the base), which holds the supply lanes and the look's own lane
`lane/dossier-look-2026-12-05`; the look's four lanes hold that look lane too. `lane/doors-cures-2026-12-08` is
written today by DOORS 26 (commits from 15:39 UTC), a seat not in this seat's seating list.

UNIT 2 (THE RECORDS): pushed; of the 28 product lanes the records name (26 with product commits of their own, and
two whose product their readers' lanes also hold), by the record: FINISHED 2 (the look's lane f2; the people's, read
and signed), WAITING for the join 1 (the houses'), LAST 1 (the ground), WAITING for the ground 4, BUILT UNREAD 3
(sign-in, tabs, shared controls), IN FLIGHT 16 (nine written today, seven with a successor owed), the frame's state
not said in the four files 1. Twelve December product lanes are named by none. (Corrected after `ade64726bd`, whose
STATE said 14 and 26.)

UNIT 3 (THE OVERLAPS): pushed; the heaviest surface is the look's lanes (f2, the houses') against the six of the
trunk (20 to 32 differing product files a pair); the engine's x the staple's differ in 4 product files, among them
`computeActiveChains.js`; `src/config/pageBackgrounds.js` meets the sign-in lane in every rebuilt page of the site.

UNITS 4 AND 5: pushed, unit 4 cut down by the chair's order (REPORT.md). THE SEAT CLOSES with this push, by the
chair's order. NOT REACHED, for a successor if the chair orders it: the base's run of the trials' named test files
(so that the reds in `data/trials-with-tests.txt` are named added or held); the trials with tests of the other
lanes; the stack; the 140 older product heads (N-50 point 9 (e)).

## Units

| unit | state | pushed at |
|---|---|---|
| step 1, the base | measured | with unit 1 |
| 1, the inventory | PUSHED | (this push) |
| 2, the records | PUSHED (REPORT.md, "Unit 2") | `ade64726bd` |
| 3, the overlaps | PUSHED (REPORT.md, "Unit 3") | `a791a60c98` |
| 4, the trial merges | PUSHED, CUT DOWN by the chair's order of 16:53 UTC (N-54): the merge alone onto `9344ec0633` | (this push) |
| 5, the order proposed | PUSHED | (this push) |

## RESUME PLAN (a successor starts here alone)

1. Clone the repository whole (a shallow clone is unshallowed: `git fetch --unshallow origin`), `npm ci`, and make
   this lane's checkout at its remote tip. Read COMMON-NINETEENTH.md and the start file on the record, then this
   STATE and REPORT.md.
2. Run `node docs/chair/2026-12-13/nineteenth/join-measure/tools/inventory.mjs` (it fetches every head by one
   explicit refspec into `refs/jm/heads/*` and writes `data/inventory.tsv` and `data/inventory.json`); compare its
   counts with REPORT.md's unit 1. Tips move: every row says the tip it was read at.
3. Every unit is pushed. Take what the chair orders next; the tools run from a fresh clone as their first lines say
   (`tools/conflicts.mjs --start <the fifth join's tip>` for a fresh read of the merges alone).
