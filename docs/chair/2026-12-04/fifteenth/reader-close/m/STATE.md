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

## R16b, THE GUARANTEES (20:12-21:2x UTC; CONFIRMED = executed here as the role named; the rest PLAUSIBLE, said so)

| guarantee | executed | the word |
|---|---|---|
| 1. a signed-in save of a map row reaches the guard and is judged by it; a visitor executes neither the save nor the checker | on both 217 chains, as my own owner, writing directly as the API does: the four writes the guard allows pass; three refusals, each with the guard's own reason (malformed; a forbidden key in the snapshot; one in the sections); another owner's row: none moves. The parent without defaults refuses every owner write for want of the checker's privilege; 217 cures that. As a visitor: no write lands on any chain. One clause does not hold on the chain with the hosted defaults (CONFIRMED; named in the final message). The product's own save path: not driven (left) | AMEND: one revoke beside 217 (8) and one register row (final message); the guarantee it holds: a visitor executes neither the save nor the checker, on either chain |
| 2. every served reader still answers, and no helper is open | MY OWN SCAN of each chain's catalogue (every public function's callees, with triggers, policies, views, defaults and constraints by their dependencies): eight client-callable readers reach the sanitizer or the tile rows, every one a definer; no client role executes a helper or the tile rows' function (CONFIRMED by privilege on all four chains). THE CHAIR'S QUESTION: yes: on the chain with the hosted defaults a client role holds execute on a function this guarantee closes, and two functions that run as their caller call functions revoked from that caller (one of them executable by a client on every chain); no trigger, policy, view or default of the chain does (CONFIRMED by catalogue; named in the final message). The served answers: the dossier and the party link answered at 217 for 64 records of my own (24 hiding a power) as a visitor; the comparison with 216, call for call: NOT COMPLETED (left) | AMEND: two revokes and one register reason withdrawn (final message); the guarantee it holds: no client role executes the sanitizer, and no function that runs as a client calls a helper |
| 3. the pin changes no answer | the tile rows' function executes under its pinned path on every reader that calls it (CONFIRMED: a name that did not resolve would raise); its names are schema-qualified or built in (by reading). The 216-against-217 column comparison on 40 records that hide nothing: NOT COMPLETED (left) | not ruled (left) |
| 4. nothing else moved | the catalogue of both pairs of chains: 423 public functions at the parent, 427 at the tip: the four added are the four 217 names as new (the chair's line "the same count, none added" holds between the lane's own commits, not against the parent); five bodies moved, one setting (the tile rows' pin), and on the chain without defaults one permission list (the checker's grant): each one 217 names; no table, policy, view, default or trigger moved. The register at the parent and the tip: the open class 3 to 2, the signed-in class 82 to 83, and the no-client class 74 to 78 (the four new helpers; not in the chair's line); the register names every function of the chain and no other | STANDS |
| THE COST | the listing's read at 64 public rows, one read each (the parent's and the tip's chains, one machine): the tip about 2.4 times its parent; the dossier, a sharer's other works and the owner's list read the same rows and move alike (CONFIRMED, single reads, not the median the chair asked) | a finding over the quarter line, with one cheaper guard (final message) |

LEFT (not read): the served comparison 216 against 217 (guarantees 2 and 3) and the reruns that hold the tip's run; the listing's
median of 21 over 570 rows; the dossier's time at 216, at 29705f56b8 and at the tip; the product's own save path; the no-defaults
pair's served reads. A run of the tip's served reads did not finish in 31 minutes (the parent's: 224 s on the same calls); its
cause is in the final message if found, else left. Context at this close: about 148k tokens by my own count.
