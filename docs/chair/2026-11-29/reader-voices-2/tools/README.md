# READER VOICES 2: the tools, and how a fresh reader runs them

These are SCRATCH tools of a reader seat. They build nothing in `src`, write nothing in the repository, and were never
gated: read each before trusting its number. Every one was run by me; the notes (`../reader-notes.md`) say what each gave.
They hold absolute paths of my container. Keep the layout below and they run as they are.

## The layout they expect

| path | what |
|---|---|
| `/home/user/settlement-engine` | the main checkout (only its `node_modules` and `package.json` are used: esbuild, jsdom, vitest) |
| `/home/user/rv2` | the scratch root (mine was a symlink into the session's scratchpad) |
| `/home/user/rv2/tools` | THIS directory, copied |
| `/home/user/rv2/trees/<sha>` | one exported source tree a commit: `git archive <sha> src tests/components/pageCensusWalk.shared.mjs package.json \| tar -x -C trees/<sha>` |
| `/home/user/rv2/trees/plant/src/data/voices/{saidLines,liarLines}.js` | the two wrappers of `plant-wrappers/` (they let a probe swap the pools between two plans); `mk-tip.sh` copies them into `trees/plant-<sha>` |
| `/home/user/rv2/plan-C.json`, `plan-V.json` | the two corpora, 900 rows each (`seed`, `size`, `config`): `git show origin/lane/chair-2026-11-08:docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-C.json` (and `plan-V.json`) |
| `/home/user/rv2/sample-C.json`, `sample-V.json` | every tenth row of each (the 90 + 90 I rendered): in `../data/` |
| `/home/user/rv2/out/records-C`, `records-V` | each town's STAMPED record, gzipped, written by the plan probe's first run (below). Every later tool plans from these |
| `/home/user/rv2/out`, `/home/user/rv2/logs` | every output and log |
| `/home/user/wt/tip`, `/home/user/wt/mut`, `/home/user/wt/b003` | scratch git worktrees (the tip for the gates, the tip for the mutants, 003fd3b07 for the base line), each with `node_modules` symlinked to the main checkout's |

Rules I kept: never a gate through a pipe (`sh scripts/gate-tail.sh <command>`); never `npx vitest run` without a file;
no register moved; every hour from `date -u` in the command.

## From nothing to a re-read of a new tip `<sha>`

```sh
cd /home/user/settlement-engine && git fetch origin lane/survey-voices-wip-2026-11-28
# once: the first delta's thirteen trees, d9fcec972 and the cures (final-plans.sh exports any that are missing)
# once: the saved records (births by the generator of the tree named first; about 15 minutes a corpus)
cd /home/user/rv2/tools && node gen-plans-entry.mjs plans.entry.jsx f29c9bb6b 732fd8451 f29c9bb6b && node build.mjs plans.entry.jsx ../out/plans.bundle.mjs
cd /home/user/rv2 && node tools/run-plans.mjs out/plans.bundle.mjs plan-C.json out/plans-C.0.jsonl 0 900 out/records-C
node tools/run-plans.mjs out/plans.bundle.mjs plan-V.json out/plans-V.0.jsonl 0 900 out/records-V
# each new tip
sh tools/recheck-plan.sh <sha>     # mk-tip.sh (three bundles), then replan d9fcec972 -> <sha>, the no-one-body cards, seat-secure.9, the gap cards, my 150 x 3 two-crisis towns
sh tools/final-plans.sh <sha>      # the whole chain 732fd8451 .. <sha> by commit: out/an-plansF-{C,V}.txt, out/detailF-{C,V}.json
sh tools/final-gates.sh <sha>      # /home/user/wt/tip: build, every voices test file alone, the dist tests, tests/lint whole
git -C /home/user/wt/mut checkout --detach <sha> && python3 -I tools/mutants.py out/mutants.<sha>.tsv   # 54 mutants, each alone
sh tools/run-pages.sh finC <sha> sample-C.json owner,pshare,dshare,vshare,vdshare,pview   # then finV with sample-V.json
RV2_TIP_LABEL=fin RV2_DETAIL=detailF node tools/an-pages.mjs C out/read-C.txt             # the base pages are label `base` (732fd8451)
```

A NEW COMMIT IN THE CHAIN: add its sha to `CHAIN` in `final-plans.sh` (or pass it as an argument) and name its ruling in
`an-pages.mjs :: RULING` (or `RV2_RULINGS_EXTRA='{"<a>..<b>":"V-9 (10)"}'`). A NEW RULE: add a mutant to `mutants.py` (name,
file, old text occurring exactly once, new text); `mut-plan.py` + `mut-compare.mjs` say whether a survivor moves the plan.

## The tools, one line each

THE BUNDLER AND THE ENTRIES
- `build.mjs <entry> <out.mjs>`: esbuild against exported trees (`TREE:<sha>/src/...`), the store, supabase, the AI layer and analytics mocked. Paths are made real (two module copies of one file gave me a wrong page once).
- `plans.lib.jsx`, `gen-plans-entry.mjs`: the plan probe's library (`compactPlan`, `measure`: my own counts) and the generator of a many-tree entry.
- `plant.entry.jsx`: the plant probe's library: `planOf`, `classify` (my chain checker), `chainByTest` (the BUILDER's V-6-b (ii) chain re-made for any pool), `couldSayWith`.
- `pages.tpl.jsx`, `boot-pages.mjs`, `run-pages.sh`: the page harness (jsdom; the tree's real `OutputContainer` walked: every group, sub-tab and disclosure) in six views: owner, player share, DM share, each share again with a MARKED default veil, the in-app player view. Env `RV2_MUT=rename|ruin|ruin-status` plants a rename or a ruined house.
- `share.tpl.jsx`, `strata.tpl.jsx`, `replan.entry.jsx`, `twoplant.entry.jsx`, `dbg.tpl.jsx`: small entries (`sed s#@@TREE@@#TREE:<sha>#` then `build.mjs`).

THE PLAN, BY COMMIT
- `run-plans.mjs` (births; saves the records), `run-plans-saved.mjs` (from the saved records), `an-plans.mjs` (the per-commit table and every pair's moves), `final-plans.sh`.
- `replan2.mjs <plans.<sha>.bundle> <from> <to>`: what one tip moves against another, listed.
- `town.mjs <plant bundle> <C|V> <seed> [kind|all]`: one town's cards: state, pools, outcome, quote.

THE FINDINGS' PROBES (each prints its own head; the lists are in `../data/`)
- `splitseat2.mjs <plans bundle> <tree key> <out.json>`: V-9 (10): the governing body's own card where the ruler holds the seat of another power. `splitseat3.mjs`: V-4 (B) on the ruler's card there. `splitseat4.mjs <plans bundle> <tree key> <out.json>`: the TWO cards of a split seat (the body's, the ruling faction's), before or after V-9 (10): state, quote, the line's rule, who signs.
- `seatmouth.mjs <plans bundle> <tree key> [out.json]`: EVERY card that takes a seat state on all 1,800: the page's risk word against the state (V-9 (13)), and an outsider's rule signed by a member of the seat's other row (finding 17), with my reading's version lists in its head. `seatlines.mjs <plans bundle> <tree key>`: the four seat pools, line by line. `pairmoves.mjs <plans bundle> <from key> <to key> <out.json>`: every card two trees print differently, with the quote on each side. `read-v910.py <C|V> <before sha> <after sha>`: the reader's sheet of rendered split-seat towns (the page's own words, both cards before and after, each signer's tag from the People tab).
- `holding.mjs <plans bundle> <tree key> [list.json]`: V-9 (13): the page's own risk word against the seat card's state and quote. `risklabel.mjs <power.generated.js> <pages label>`: the same on rendered pages. `contested.mjs <strata bundle>`: the roster's "Could contest the seat".
- `nobody.mjs`, `seat9.mjs`, `govs.mjs`: V-9 (1) and (2). `gaps.mjs`, `gapcards.mjs`: V-6-a and V-9 (4). `margin.mjs`: how near each quote is to having no free line.
- `twocrises.mjs <plans bundle> <n> [pair]` (env `TREE`, `RV2_SET=builder` for the builder's own seeds): two crises on one pool. `natural.mjs` (env `RV2_TREE`): 3,000 fresh births outside the corpora.
- `run-plant.mjs` (modes `seat|allpools|remove|words|everypool`), `show-plant.mjs`: V-6-b by my own chain checker. `chain-attack.mjs` (env `RV2_MODE=remove`), `cure-chain.mjs`, `copy-test.mjs`: V-9 (12)'s coupling asked of the builder's own chain and of its own test (i).
- `share.mjs <share bundle>`: what a served record plans, and what its seat card would read. `rename-ruin.mjs`: the rename by the product's writer and the ruin plant on all 1,800.
- `onemember.mjs`, `tensions.mjs`, `crises.mjs`, `byline.mjs`, `sample-read.mjs`, `repeat-tabs.mjs`, `twins.mjs`: the readings (by type, by house, a sample, the temper repeats, near-twin sentences).

THE GATES AND THE MUTANTS
- `final-gates.sh <sha>`, `queue.sh` (the same for d9fcec972, as I ran it), `sizes.mjs <dist>...` (first paint and chunks), `cmp-reds.mjs <tip gate log> <base gate log>...` (are the red bodies the base line's).
- `mutants.py <out.tsv> [name...]`: each mutant alone in `/home/user/wt/mut`, the 17 voices test files in two stages, restored by git. `../mutants/NN-<name>.patch` is each one as a patch against 9a8e6e450 (`git apply`; all 54 pass `git apply --check` there). `mk-patches.py <out dir>` re-cuts them against the HEAD of `/home/user/wt/mut`.
- `mut-plan.py <name...>` (env `RV2_BASE`), `mut-compare.mjs <bundle> <m_key> [ruin-liar|ruin-person]`: a surviving mutant as its own tree, planned beside the tip: does it change what prints?
