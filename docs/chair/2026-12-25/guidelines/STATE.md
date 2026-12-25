# The style guide lane: where it stands

Branch `lane/guidelines-2026-12-24`, on the ground of e604dbd5d4 (merged in at ac08b49b60).

## What stands

- `docs/BRAND_AND_STYLE.md`, its half on the look, and the cures of the site that go with it (ten commits).
- The guide read whole. Added: the words it uses, how a page is begun, which page is narrow and which is wide.
  Put right: the fourth word for health, the notice, what a red button is for, how a question answers, the bar at a phone's
  foot, where the paper of a long page ends. Said once: the ring, black and grey.
- Two places in the guide stand open on purpose, each marked "To be filled": how wide the paper of a page is, and where the
  paper of a settlement's page ends (another lane is changing both).
- The pages at 1440 by 900, signed out and signed in, against the start state.

## What is next

1. The test comparison, still running.
2. The pages at 390 by 844.
3. `npm run lint`, the type gates, the push, the closing commit.

## What is red and why

Not yet fully compared.

## How to run it again

`git worktree add --detach <folder> e604dbd5d4`, link `node_modules` into it, then the same list of tests in both trees:
`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <files>`.
The pages: `npx vite --mode e2e --port 5173` in each tree (another port, and another `cacheDir`, in the second), then
the same addresses in Chromium, the measures and the pictures compared.
