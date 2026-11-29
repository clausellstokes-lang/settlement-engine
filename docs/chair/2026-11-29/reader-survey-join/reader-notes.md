# READER SURVEY JOIN: running notes (the independent reader of the survey's join onto the line)

**Seat:** READER SURVEY JOIN, started by the twelfth chair. **Branch:** `lane/reader-survey-join-2026-11-29`. Notes only; nothing
under `src` or `tests` is changed by this seat. **Judged:** the builder's "JOIN TIP? f8cec9bd8" on `lane/survey-table-wip-2026-11-28`
(code at 98b8a2923; f8cec9bd8 is docs), for the line `lane/join-2026-11-14` at 45e4e1f93.
**Labels:** CONFIRMED = executed here, this session; PLAUSIBLE = read, not executed. Every hour is from `date -u` in the same command.

## SETUP (written 20:42 UTC by `date -u`)

- Installed 20:33 UTC; the installed line sent to the chair. `npm ci` exit 0 and `npx husky` exit 0 in the checkout.
- The clone was SHALLOW (139 commits). `git fetch --unshallow` took 13 s; history is whole now (the merge bases below need it).
- THE STRUCTURE (CONFIRMED by `git merge-base`): the line at points 122 and 123, **14f4acfd7**, is the common base of all three
  sides: TABLE's pre-join tip b232f0dfc, FINAL's tip 6c277c089 and the line 45e4e1f93 (point 124 = 62 commits, 33 `src` files on
  top of 14f4acfd7). So the join's page against the line = TABLE's units + FINAL's units; against FINAL alone = TABLE's units +
  point 124 + the join's own steps.
- Five scratch worktrees, one shared `node_modules` (package.json and package-lock.json are the same blob on all five):
  B 14f4acfd7 (the common base), L 45e4e1f93 (the line), T b232f0dfc (TABLE before the join), F 6c277c089 (FINAL), J 98b8a2923
  (the join's code tip).
- THE FIRST READER's "PART 1 OF THE LAST READ" IS NOT ON ITS BRANCH: `lane/reader-survey-1b-2026-11-28` ends at f9e44e3be, its
  note of 04:39 UTC ("run nothing; one last read when the join's hash exists"). Its scratch tools (`/home/user/rs`) were in its own
  container and are not here. So this read starts from its pushed notes and rebuilds its instruments (small, as its notes
  describe them).

## ATTACK 1: `tests/ui/economicsTabFlow.test.js`, THE ONE HAND MERGE (read so far; execution follows)

- READ (PLAUSIBLE until run): `git show --cc 16870c52a` shows the conflict on two adjacent lines of one `drawnMembers` call: the
  line's `seed: pickKeyOf(SPEAKING, SPEAKING._seed)` (point 124) and the survey's `facts: deskFactsOf(SPEAKING)` (S-B,
  f48d6ed9b). The merge keeps both. The line's two other hunks (a comment on `SPEAKING`; the `pickKey.js` import) and the survey's
  import of `deskFactsOf` and its `GROUND_LINES` hunk came in without conflict. The file is unchanged from 16870c52a to 98b8a2923.
