# READER 124e (second seat): tools

Every probe is a vitest file kept as `.txt`. To run one: copy it out of the repository (it names the worktrees by absolute path:
`/home/user/tip` = 3e0d0a95d, `/home/user/base` = 08bbea4e7, `/home/user/chair` = the chair's record) and run
`run.sh <tree> <abs probe> <log> [node|jsdom]` (`run.sh.txt`): a vitest config rooted at the tree, the probe's exit code appended
to its log. Environment variables: `OUT` (the rows), `TOWNS` (the walk's towns: `[[K, seed, [power indices], Q index|null], ...]`,
K one of C, V, soak), `MAXLEN` (the walk's longest chain).

- `quick-bare.test.js.txt`: the first look at chains through a bare word, tip and line, domain level.
- `store-bare.test.js.txt`: the same chains through the real store (`useStore.renameFaction`), AI copy from the server's passes.
- `walk.test.js.txt`: THE WALK (see its head comment).

After the interim (06:00 UTC on):
- `g19table.test.js.txt`: the chair's 124e-19 guard EMULATED (the tip's own arms built verbatim from `substituteCore`, the token
  rule, the lower-case form, 124e-17's derived id), over record and copy: every walk act's name at the born door, and the put-back
  at the door after P > N and P > N > X. `ana-g19.py.txt` applies it to the walk's failing chains (closed / residual).
- `bornarms.test.js.txt`: every power of every birth of C and V (1,800 towns): the born name's arms inside another entity's NAME;
  case-folded only; a fresh rename's effect on other entities' name fields; the rename back byte for byte; the emulated 124e-19 at
  the put-back door. `ana-born.py.txt`.
- `saidpos.test.js.txt`: the record's own prose, every born power: said-form positions by class; "The Iron Hand" and "Wardens /
  Scouts" renamed and back. `ana-saidpos.py.txt`.
- `freshcopy.test.js.txt` (fresh names of every shape put back, record and the walk's copy, tip and line), `thefresh.test.js.txt`
  (the same on records only), `store-the.test.js.txt` (STOPPER 4 through the real store; TREE = tip or base).
- `tokens.test.js.txt`: (5), every power of C and V renamed "Zyx Quorum" and back, the copy's tokens counted (resumable).
  `ana-tokens.py.txt`.
- `moved.template.js.txt`: (6), town and person renames, reroll, a 50-tick advance, the world export, tip against line.
- `mutants.json.txt` + `mutants.py.txt`: the 25 mutants and their runner (the plant worktree of the tip, the point's 16 files).
- `u3.first-reader.template.js.txt`: the first reader's own U3 probe, as run; `sum-u3-2.mjs.txt`, `cmp-u1-2.mjs.txt`,
  `cmp-u1dom-2.mjs.txt`: its summaries, unchanged but for reading one file per tree.
- `gatesA.sh.txt`, `gatesB.sh.txt`: typechecks; builds of line, tip and pre-guard tip with first-paint sizes (`sizes.mjs.txt`, the
  first reader's); the slice and tests/lint at tip and line, one step at a time. `frows2.sh.txt`: the first reader's tools in turn.
