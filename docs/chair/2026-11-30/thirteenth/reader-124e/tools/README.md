# READER 124e — the tools (as `.txt`; copy out of the record to run)

Every probe reads only. Each one is run by `run.sh <tree> <abs probe> <log> [node|jsdom]`. That script writes a vitest
config whose root is the tree, includes the one probe, and appends the exit code to the log. The trees used were worktrees
of 08bbea4e7 (base) and 47a15c909 (tip). A plant worktree of the tip held the mutants; each mutant was restored after its run.

| tool | what it does |
|---|---|
| `births.mjs`, `births.census.jsx` | the record's rmeasure births harness (docs/chair/2026-11-27/eleventh/rmeasure/tools), copied unchanged |
| `measure-voices.mjs` | per birth: the owner's plan (power cards keyed by roster position and label), the printed plan on the print record, the PDF power-card join |
| `cmp-births.mjs` | base against tip: records, quotes moved (page, printed, PDF), the every-3rd sample |
| `u1.template.js` | U1 through the REAL store (`useStore.renameFaction`), the AI copy on the save, 16 shapes + an oracle, rename and back |
| `u1dom.template.js` | U1 at scale through the store's own cascade (`applyFactionRenameToSettlement`, storeKind); hashes checked equal to the store probe's |
| `sum-u1.mjs`, `cmp-u1dom.mjs`, `equiv.mjs`, `stale.mjs` | summaries; tip against base rename for rename; store against cascade; stale leaves against the ledger |
| `narrated.test.jsx` | the narrated owner's page (showNarrative + a full aiSettlement) rendered after a rename |
| `aiback.test.js`, `neighbour.template.js`, `roster.test.js`, `inside.template.js`, `keyform.test.js` | AI copy's back; a neighbour's AI copy; the party roster; a name inside another; card keys after odd names |
| `u3.template.js`, `sum-u3.mjs` | every power renamed through the store (600 births), reloads, plants: remove, coup, conquest + liberation, add, add during an occupation, duplicate names |
| `u2render.test.jsx`, `sum-u2.mjs`, `scan-marks.test.js` | U2 by render: the Defense view, the players' page with the renamed power's card hidden, the tension |
| `pages.test.jsx`, `cmp-pages.mjs` | owner and players' pages rendered, born and every power renamed, base against tip |
| `w9.test.js`, `w9.sh` | ruling 9's witness under `variety-off` and `tier-order-off`, and the committed block |
| `mutants.py` | 23 mutants of the new rules, each with its killing test files |
| `sizes.mjs`, `run-build.sh` | fresh dists, first paint raw / gzip -9 / Brotli |
| `chain.sh`, `chain2.sh` | the order the runs were made in |
