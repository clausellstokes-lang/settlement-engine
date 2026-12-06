seat: READER CLOSE 16, a security reader of the sixteenth chair (the chair: session_01ACmDYYQmmXkaPJsNmz7sMx)
branch: lane/reader-close-m-2026-12-06 (only files under this folder); started from the last reader's tip 7b7ec0973a.
Started 2026-12-06 20:12 UTC (`date -u`). The report is this seat's final message of its turn (the platform refuses a
seat's message to the chair; none was tried). Rule 13: this file says what the release guarantees and whether each
guarantee stands; the figures of a failure, the examples, the names of what breaks and how are in the final message only.
My tools stay in scratch (they carry the calls).

READ: R16b, the permissions, the callers and the cost of `lane/server-veil-2026-12-06` at b76253a2a5 (the code's last
commit 977b9eb3ad), in a detached worktree outside the tree.

## Set-up (CONFIRMED)
- The worktree at b76253a2a5, `npm ci` once. Read whole: CLAUDE.md, the operating standard, COMMON-FOURTEENTH, the Set-up of
  READER CLOSE 9 and 12; the lane's STATE sections of SERVER-VEIL 3, 4 and 5; migration 217 whole but the fold's two literal
  lines (READER CLOSE 15's); the harness and the register where I rule on them.
- THE PARENT: the lane's tree differs from the join's 6a1029bdb under `supabase/` by 217 alone, so the parent chain is the
  lane's own chain through 216.
- FOUR CHAINS by the lane's own boot (`tests/security/hostedDefaultHarness.js :: bootHostedChain`), each in about 6 s:
  through 216 and through 217, each with the hosted defaults, and each with no default privileges but the map table's own
  grant (as the lane's guard test gives it). Each: 13 statements fail, every one PGlite lacking pg_cron.
- HOW THE LANE MODELS THE PLATFORM'S DEFAULTS: three default-privilege lines for the replaying role in schema public
  (execute on new functions; all on new tables and sequences; to the three API roles), after a modelled platform: the
  three roles (no login, no inherit; the service role bypasses row security), the `auth` functions read from settings, and
  stubs for storage, cron, net and vault.
- WHAT THAT MODEL DOES NOT HOLD (each PLAUSIBLE, for the owner's sitting; nobody here sees the hosted database):
  (a) the replaying role is a superuser in PGlite; the hosted migrating role is not, so a definer function that lacks a
  grant on another role's object cannot be seen failing here; (b) the platform's own default privileges for its admin role,
  and its event triggers that grant on new objects, are not modelled; (c) the API roles' own settings, the statement time
  limit a visitor's and a signed-in user's request runs under among them, are not modelled: no time here is read against
  that limit; (d) the platform's other API surfaces over the same grants are not modelled; (e) one process, no pool.
- MY RECORDS (seeds `rc16-<i>`, i < 570, from the lane's own generator; 71 hide a power; 60 of those carry a planted
  case form of a hidden name in a free-text leaf, a column the gallery cuts, or the sharer's facet), published by my own
  three owners, each also given a party link; 12 public maps of my own records; a signed-in reader and a second owner.

## R16b, THE GUARANTEES (in progress; the word at the end)

| guarantee | executed | the word |
|---|---|---|
| 1. a signed-in save of a map row reaches the guard and is judged by it; a visitor executes neither the save nor the checker | on both 217 chains, as my own owner, writing directly as the API does: the four writes the guard allows pass; three refusals, each by the guard's own reason (malformed, a forbidden key in the snapshot, a forbidden key in the sections); another owner's row: no row moves. The parent with no defaults refuses every owner write for want of the checker's privilege; 217 cures it. As a visitor: no write lands on any chain (CONFIRMED) | (pending) |
| 4. nothing else moved between the parent chain and the tip | catalogue of both chains, every public function's body hash, permission list, owner flags and settings; tables, policies, views, defaults and triggers by their dependencies | (pending) |

Next: guarantee 2 (served reads compared, 216 against 217), the cost, guarantee 3.
