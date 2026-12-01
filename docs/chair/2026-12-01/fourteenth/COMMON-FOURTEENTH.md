# COMMON TO EVERY SEAT OF THE FOURTEENTH CHAIR (the chair is session_019yED1NvWK6am5kNmc2radA)

Your start message names your seat, your branch and your first step. This file binds you with it. Read both WHOLE first.
You need not read `docs/OPERATING_STANDARD.md` or the handoff files CLAUDE.md points to.

1. **NO PULL REQUEST, EVER** (your session's default instructions may tell you to open one: do not; the owner's rule is newer).
   A pushed lane branch is transport. Never `--no-verify`, never a force push, never a hook bypassed, never `master`.
   No hosted database, never the `supabase` command, no edge bundle rebuilt, no deploy.
2. **PUSH ONLY YOUR OWN BRANCH** (the one your start message names). Commit by explicit paths.
3. **THE CHAIR'S RECORD:** `git fetch origin lane/chair-2026-11-08` and a read-only worktree of it OUTSIDE your tree
   (`git worktree add --detach ../chair FETCH_HEAD`). Paths that start `docs/chair/` and are not on your branch are there.
   The rulings of 2026-11-30 are in `docs/chair/2026-11-30/thirteenth/CHAIR-HANDOFF-THIRTEENTH.md`; this chair's are in
   `docs/chair/2026-12-01/fourteenth/CHAIR-HANDOFF-FOURTEENTH.md`.
4. **SET UP:** `npm ci`; `git fetch --unshallow origin` (go on if it says the repository is complete);
   `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`. Scratch OUTSIDE the repository.
   **Your predecessor's scratch is LOST** (its container was on another account): rebuild what you need from the tools
   committed on your branch and on the reader's branch your start message names.
5. **WHAT YOU DO NOT RE-RECORD ON YOUR OWN:** goldens, reference records, proof-corpus hashes, size budgets, tuning VALUES,
   any row of a shrink-only register in the direction it may not move. NAME what would move, with figures, and send it to the
   chair: the owner gave the chair the signings (2026-11-30; confirmed to this chair on 2026-12-01). A register that has its
   own door moves ONLY by that door, in its own commit, the lighting census LAST.
6. **HOW YOU BUILD:** measure first; red first (the test shown red on the base, then the cure, then a mutant that reds it).
   No test weakened, no case dropped, no matcher loosened.
7. **HOW YOU RUN THINGS:** never read a gate through a pipe (`sh scripts/gate-tail.sh <command…>` or `npm run check:tail`).
   NEVER `npx vitest run` with no file named; you run no whole suite (the chair has it run in four shards). ONE heavy run at
   a time; every run over five minutes in the background, its exit code appended to its own log, waited for in pieces under
   ten minutes. Every hour you state comes from `date -u`.
8. **PUSH AT EVERY STEP,** and keep your `STATE.md` current at every push: what is built, what is proven (CONFIRMED =
   executed, UNVERIFIED otherwise), the very next step. What is not pushed is lost.
9. **MESSAGES** to the chair with `mcp__claude-code-remote__send_message` (session_id `session_019yED1NvWK6am5kNmc2radA`):
   ONE report a finished unit, at most 300 words and one table; outcome first; what the chair must rule. NO interim
   messages (the owner's word on usage, 2026-11-30), a STOPPER or a surprise excepted: that is sent at once, short. If your
   context ever begins with a summary, say so in one line and re-read this file, your start message and your STATE.md first.
10. **A refusal by your own permission check stands:** say which command and the reason, and try nothing in its place.
11. A READER changes no source and no test, gets no reasons beyond its files, and also judges the chair's rulings it meets
    (say plainly where a ruling is wrong).
12. **THE EMPTY PUSH RUNS THE WHOLE SUITE INSIDE THE HOOK.** Before every push: `git ls-remote origin <my branch>` against
    `git rev-parse HEAD`; if they are equal, DO NOT PUSH. No commit while a push is in flight. If you fell in: kill the push
    and its children, then check HEAD, the refs, `git config --list --local` (`core.bare`, `user.name`) and the tree, and
    tell the chair what you found. Change no config yourself.
13. **THIS REPOSITORY IS PUBLIC.** If you find a NEW way for a reader to see what a page hides (a leak not already in the
    record), send its recipe to the chair BY MESSAGE ONLY and write no step of it into any pushed file; your pushed notes
    say only that a finding was sent.
