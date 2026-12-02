# READER 124e (second seat): tools

Every probe is a vitest file kept as `.txt`. To run one: copy it out of the repository (it names the worktrees by absolute path:
`/home/user/tip` = 3e0d0a95d, `/home/user/base` = 08bbea4e7, `/home/user/chair` = the chair's record) and run
`run.sh <tree> <abs probe> <log> [node|jsdom]` (`run.sh.txt`): a vitest config rooted at the tree, the probe's exit code appended
to its log. Environment variables: `OUT` (the rows), `TOWNS` (the walk's towns: `[[K, seed, [power indices], Q index|null], ...]`,
K one of C, V, soak), `MAXLEN` (the walk's longest chain).

- `quick-bare.test.js.txt`: the first look at chains through a bare word, tip and line, domain level.
- `store-bare.test.js.txt`: the same chains through the real store (`useStore.renameFaction`), AI copy from the server's passes.
- `walk.test.js.txt`: THE WALK (see its head comment).
