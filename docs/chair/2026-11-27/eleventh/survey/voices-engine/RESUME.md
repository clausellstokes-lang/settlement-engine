# VOICES-ENGINE: HOW A FRESH SEAT RESUMES FROM THE BRANCH ALONE (written 05:25 UTC 2026-11-29, by `date -u`)

Branch `lane/survey-voices-wip-2026-11-28`. Chair: session_01ACmDYYKmPYRrgSezWjBisz (messages by
`mcp__claude-code-remote__send_message`, at most 300 words; hours from `date -u`, never typed). The rulings file is on the
chair's record, `lane/chair-2026-11-08`: `docs/chair/2026-11-27/eleventh/survey/RULINGS-VOICES-ENGINE.md`. Standing rules: no
pull request, no force-push, never `--no-verify`, never `master`; NO BIRTH MAY MOVE; goldens, size budgets, tuning values and
shrink-only registers are the owner's; a register moves only by its own door in its own commit; one heavy run at a time; red
first; each unit its own commit; push at every step (first `git fetch origin <branch>` and `git rev-list --count
FETCH_HEAD..HEAD`: a push of a tip the remote holds runs the whole check); never read a gate through a pipe
(`sh scripts/gate-tail.sh <cmd>`); never `npx vitest run` with no file named.

## BUILT AND PUSHED (V-9, the second reader's items)
- (1) 7ea229152, d4e37aa97: the power versions that presume a body declare 'an organised body' ({ body: true }, no kinds).
- (4)(a) 43204cf18: the no-speaker gap cards in V6A-FOR-A-WRITER.md.
- (2) 67aa65f8d: the seat card's `governments`; 'decides round a table'; TABLE_GOVERNMENTS / NOT_TABLE_GOVERNMENTS.
- (3) 7e51acb1b + door 0644fa715: the chair's crisis.rising.6 (C4-chair-lines.tsv).
- (4) ee144b7bb + door fb28eb1f8: the chair's inn-ordinary.9.
- (12) 3fad8a1c6: `couldSay` asks with the page's `taken`; `speak()` draws the line before it counts and spends; the plant
  re-pointed; the FEWEST table gone; V-6-b's chain names its links (mouth, cap, temper, line, floor).

## IN FLIGHT (saved as patches here, NOT in the source)
- V-9 (10) BOTH ROWS OF THE SEAT: `WIP-V9-10-split-seat.patch` (cardsOf: `seatNames`, `isSeat`; speakerAdmits 'depends' by
  the set; three red-first tests; the noLegacy row 382 -> 388). Applies on 3fad8a1c6 (`git apply`). Red 3 at 3fad8a1c6,
  green: voicePlan 102/102. Measured: (a) reproduced (418 | 369 split towns; seat card quoted 95 | 94, by the seat 95 | 93;
  'depends' by the seat 4 | 4). OWED: (b) the two cards side by side on the reader's four towns and ten more; (c) no-line /
  no-speaker by two cards on the seat pools; (d) the whole move, only on split-seat towns. Probe output for C at the build
  is in /tmp (lost); re-run: probes/planProbe10, planProbe, planProbe3 on plan-C and plan-V. WEIGHT: the governing row keeps
  its own weight (`ruler: isRuler`): not ruled; say it.
- The reader's items (7) and (9) heads: `WIP-items-7-9-heads.patch` (cardsOf head: the rename measure and its cause; the
  voicePlan head: a ruined house's card shows whole on the tab). Applies AFTER (10) (both touch cardsOf.js; re-check the
  noLegacy row by identity after).

## OWED, IN ORDER (the chair's 04:56 and 05:17)
1. (10): finish (b) (c) (d), one commit, the hash.
2. (11) the reader's four surviving mutants, one test each, red on its mutant (the reader's notes, section 23, on
   `lane/reader-voices-2-2026-11-29`): (a) the liar's live-house clause (`liarOf`'s `instByName.has`): a town of each corpus
   with the liar's house ruined hands the lie to a standing holder; (b) `couldSay(card, n, false)`: C dp-thorp-17's
   household_elder quote; (c) V-1 (a)'s exclude: C dp-thorp-95; (d) FAMILY_GROUPS.trade as data, and one town. The six
   equivalent survivors are listed in STATE.
3. (13) MEASURE AND PROPOSE (no build): the seat card's state from the page's own band (Secure / Holding / Contested ...),
   not the contender count; class each seat-secure and seat-contested version as true while nobody has moved or not;
   propose; red first after the ruling on C dp-town-60 and V dp-city-40.
4. The reader's items 5 to 9: (5) the pool-edit stability case restated as the true property, run on the 1,800; (6) done in
   (12)'s chain; (7) and (9) the patch above; (8) moot (the table is gone).

## THE PROBES (scratch, never committed as tests; copies in `probes/`, `.txt` so no gate reads them)
- A scratch worktree at `../scratch` (`git worktree add ../scratch <sha>`), its own node_modules (`npm ci`); the probe files go
  in `tests/zz/` there (drop the `.txt`). Each probe: `PLAN=<plan json> OUT=<jsonl> npx vitest run tests/zz/<probe>.test.js`.
  plan-C / plan-V (900 rows each, rmeasure's) and plan-R (this seat's 150 two-rising towns) are in `probes/`.
- planProbe: per town the quotes, outcomes, speakers, order, cards. planProbe3: no-speaker cards classified, seat
  governments, no-one-body cards. planProbe10: the split seat. Compare runs with `moved91.py` / `m12.py` (paths inside).
- The generator's inputs: `node scripts/gen-voices-lines.mjs <chair lines>/C-said-lines.tsv <chair lines>/D-liar-lines.tsv
  tsv/C2-said-lines-A.tsv tsv/C2-said-lines-B.tsv tsv/D2-liar-lines-B.tsv tsv/C3-infiltrated-A.tsv tsv/C3-said-lines-A.tsv
  tsv/C3-said-lines-B.tsv C4-chair-lines.tsv` (paths in this folder; the first two on the chair's record branch): writes the
  data byte for byte as committed (checked 05:25).
