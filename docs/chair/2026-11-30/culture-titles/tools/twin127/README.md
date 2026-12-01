# THE EXECUTED TWIN (CULTURE-TITLES 3, rulings 127-31 and 127-32): how to re-run it

Scratch outside the repository, `S=/tmp/twin` (the paths inside the copied scripts point at `/tmp/claude-0/rb`: change them to `$S`).
READER 127's own tools are used for births and rendering (`lane/reader-127-2026-11-30`, `reader-127/tools/`: bundle.mjs, births.jsx,
births-run.mjs, boot127.mjs, harness127.jsx, surfaces.jsx, diffbirths2.mjs).

1. Births C 900 + V 900 on the tree: `node bundle.mjs <tree> births.jsx births.<name>.mjs`, then `sh births-tree.sh <name>` (this folder).
2. The soak's six holder towns: `node bundle.mjs <tree> soak.jsx soak.mjs`; `node soak-run.mjs soak.mjs 0 1000 $S/soak` (writes each town
   holding a minted office form, and lists them).
3. The twins: `node make-twins.mjs $S <births name>` (the born record and its twin: her minted office word put back in its three homes).
4. THE RULES: `node rules-twin.mjs` (the tip's code on born and twin: every declared crisis holder row, the rare rows standing, the
   campaign archetype, the role class, the office test, the role category, the hook origin, sovereignOf, and `dealRareSecrets` over
   1,000 seeds a town). Expect `differ: 0, dealt: 0`.
5. THE PAGES AND SURFACES: `node bundle.mjs <tree> harness127.jsx h.mjs` and `surfaces.jsx s.mjs`; `node boot127.mjs <tree> h.mjs
   $S/twin/plan-born.json $S/twin/harness127.born.jsonl` and the same for `plan-twin` and for `s.mjs`; then `node cmp.mjs` (every
   tab of the owner's and the players' page, Foundry, the PDF, Tonight, the grounding, voices, the session, search; the office word
   folded). Expect `differ: 0, errors: 0`.
