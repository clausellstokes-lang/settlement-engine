# The style guide lane: where it stands

Branch `lane/guidelines-2026-12-24`, on the ground of e604dbd5d4 (merged in at ac08b49b60).

## What stands

- `docs/BRAND_AND_STYLE.md`, its half on the look, and the cures of the site that go with it (ten commits).

## What is next

1. The test comparison: every test that names a touched file, class, token or word, here and over e604dbd5d4.
2. The pages in a real browser, at 1440 by 900 and at 390 by 844.
3. The guide read whole, thirty rules held against the code.
4. The buttons of the sample settlements, "Visit Cnocby" and so on, in the guide.
5. `npm run lint`, the type gates, the push, the closing commit.

## What is red and why

Not yet compared.

## How to run it again

`git worktree add --detach <folder> e604dbd5d4`, link `node_modules` into it, then the same list of tests in both trees:
`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <files>`.
