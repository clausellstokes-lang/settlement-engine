# VOICES-ENGINE: HOW A FRESH SEAT RESUMES FROM THE BRANCH ALONE (written 05:25 UTC 2026-11-29, brought to 07:02, by `date -u`)

Branch `lane/survey-voices-wip-2026-11-28`. Chair: session_01ACmDYYKmPYRrgSezWjBisz (messages by
`mcp__claude-code-remote__send_message`, at most 300 words; hours from `date -u`, never typed). The rulings file is on the
chair's record, `lane/chair-2026-11-08`: `docs/chair/2026-11-27/eleventh/survey/RULINGS-VOICES-ENGINE.md`. Standing rules: no
pull request, no force-push, never `--no-verify`, never `master`; NO BIRTH MAY MOVE; goldens, size budgets, tuning values and
shrink-only registers are the owner's; a register moves only by its own door in its own commit; one heavy run at a time; red
first; each unit its own commit; push at every step (first `git fetch origin <branch>` and `git rev-list --count
FETCH_HEAD..HEAD`: a push of a tip the remote holds runs the whole check); never read a gate through a pipe
(`sh scripts/gate-tail.sh <cmd>`); never `npx vitest run` with no file named.

## BUILT AND PUSHED (V-9, the second reader's items; brought to 07:02 UTC)
- (1) 7ea229152, d4e37aa97: the power versions that presume a body declare 'an organised body' ({ body: true }, no kinds).
- (4)(a) 43204cf18: the no-speaker gap cards in V6A-FOR-A-WRITER.md.
- (2) 67aa65f8d: the seat card's `governments`; 'decides round a table'; TABLE_GOVERNMENTS / NOT_TABLE_GOVERNMENTS.
- (3) 7e51acb1b + door 0644fa715: the chair's crisis.rising.6 (C4-chair-lines.tsv).
- (4) ee144b7bb + door fb28eb1f8: the chair's inn-ordinary.9.
- (12) 3fad8a1c6: `couldSay` asks with the page's `taken`; `speak()` draws the line before it counts and spends; the plant
  re-pointed; the FEWEST table gone; V-6-b's chain names its links. fe1f40009: its guard is unreachable (measured 0 | 0).
- (10) 9a8e6e450 + 69bf03f47: both rows of a split seat are the seat (`seatNames`); on a seat card 'member' = either row,
  'not-member' = neither, the tiers by the set.
- (11) 48955255a + cb3d8af5f: five pins, each red on the reader's mutant (the liar's live house; the tier-0 flag; V-1 (a)'s
  exclude; FAMILY_GROUPS as data; ruling 3's second half).
- (13)-a 0626c4255: the seat card's `band` (`coupRiskLabel(coupContenders(s))`, the prose's read) sets its state; Holding
  draws seat-secure; 'no rival for the seat' on seat-secure.1 W and .3 W.
- items 7, 9 8ff455b15 (leaf heads); item 5 24daf213e (the stability property, `tests/helpers/voicesStability.js`, on all
  1,800: outside every chain 0 | 0).

## OWED
- (13)-b and (13)-c: measured and proposed (STATE.md), awaiting the chair's rulings. Then the reader's next findings.

## THE PROBES (scratch, never committed as tests; copies in `probes/`, `.txt` so no gate reads them)
- A scratch worktree at `../scratch` (`git worktree add ../scratch <sha>`), its own node_modules (`npm ci`); the probe files go
  in `tests/zz/` there (drop the `.txt`). Each probe: `PLAN=<plan json> OUT=<jsonl> npx vitest run tests/zz/<probe>.test.js`.
  plan-C / plan-V (900 rows each, rmeasure's) and plan-R (this seat's 150 two-rising towns) are in `probes/`.
- planProbe: per town the quotes, outcomes, speakers, order, cards. planProbe3: no-speaker cards classified, seat
  governments, no-one-body cards. planProbe10: the split seat. planProbe13 / 13bc: the seat band, the legitimacy read, the
  chip. stabilityProbe (EDIT=added|copy): the stability property. guardProbe: needs the planner instrumented (see its
  commit). Compare runs with `moved91.py`, `m12.py`, `m10.py`, `st.py` (paths inside: /tmp/claude-0/sp/probe/).
- The generator's inputs: `node scripts/gen-voices-lines.mjs <chair lines>/C-said-lines.tsv <chair lines>/D-liar-lines.tsv
  tsv/C2-said-lines-A.tsv tsv/C2-said-lines-B.tsv tsv/D2-liar-lines-B.tsv tsv/C3-infiltrated-A.tsv tsv/C3-said-lines-A.tsv
  tsv/C3-said-lines-B.tsv C4-chair-lines.tsv` (paths in this folder; the first two on the chair's record branch): writes the
  data byte for byte as committed (checked 05:25).
