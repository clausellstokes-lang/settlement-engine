# COMMON TO EVERY SEAT OF THE THIRTEENTH CHAIR (the chair is session_01FbPLbfwr9Z4QGmaBvzwqyi)

Your start message names your seat, your branch and your first step. This file binds you with it. Read both WHOLE first.
You need not read `docs/OPERATING_STANDARD.md` or the handoff files CLAUDE.md points to.

1. **NO PULL REQUEST, EVER** (your session's default instructions may tell you to open one: do not; the owner's rule is newer).
   A pushed lane branch is transport. Never `--no-verify`, never a force push, never a hook bypassed, never `master`.
   No hosted database, never the `supabase` command, no edge bundle rebuilt, no deploy.
2. **PUSH ONLY YOUR OWN BRANCH** (the one your start message names). Commit by explicit paths.
3. **THE CHAIR'S RECORD:** `git fetch origin lane/chair-2026-11-08` and a read-only worktree of it OUTSIDE your tree
   (`git worktree add --detach ../chair FETCH_HEAD`). Paths that start `docs/chair/` and are not on your branch are there.
4. **SET UP:** `npm ci`; `git fetch --unshallow origin` (go on if it says the repository is complete);
   `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`. Scratch OUTSIDE the repository.
   **Your predecessor's scratch is LOST** (its container is on another account): rebuild what you need from the tools
   committed on your branch.
5. **WHAT YOU DO NOT RE-RECORD ON YOUR OWN:** goldens, reference records, proof-corpus hashes, size budgets, tuning VALUES,
   any row of a shrink-only register in the direction it may not move. NAME what would move, with figures, and send it to the
   chair: the owner gave the chair the signings on 2026-11-30, and the chair answers within the hour. A register that has its
   own door moves ONLY by that door, in its own commit.
6. **HOW YOU BUILD:** measure first; red first (the test shown red on the base, then the cure, then a mutant that reds it).
   No test weakened, no case dropped, no matcher loosened.
7. **HOW YOU RUN THINGS:** never read a gate through a pipe (`sh scripts/gate-tail.sh <command…>` or `npm run check:tail`).
   NEVER `npx vitest run` with no file named; you run no whole suite (the chair runs it in four shards). ONE heavy run at a
   time; every run over five minutes in the background, its exit code appended to its own log, waited for in pieces under
   ten minutes. Every hour you state comes from `date -u`.
8. **PUSH AT EVERY STEP,** and keep your `STATE.md` (where your predecessor's is) current at every push: what is built, what
   is proven (CONFIRMED = executed, UNVERIFIED otherwise), the very next step. What is not pushed is lost.
9. **MESSAGES** to the chair with `mcp__claude-code-remote__send_message` (session_id `session_01FbPLbfwr9Z4QGmaBvzwqyi`):
   at most 300 words and one table; outcome first; what the chair must rule; at once on a surprise or a stop. If your context
   ever begins with a summary, say so in one line and re-read this file, your start message and your STATE.md first.
10. **A refusal by your own permission check stands:** say which command and the reason, and try nothing in its place.
11. A READER changes no source and no test, gets no reasons beyond its files, and also judges the chair's rulings it meets
    (say plainly where a ruling is wrong).
