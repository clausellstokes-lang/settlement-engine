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

## 127-33 (the print door): how the measures were run

The mint into `role` is dropped; the same tools, plus these (paths inside point at `/tmp/claude-0/rb`: change them to `$S`):

1. Births C 900 + V 900 on the tip (`births.jsx`, `births-tree.sh tip6`); every stored role leaf against 1ef21e695's and the line's:
   `node roleleaves.mjs <births A> <births B>`; the line's differences classified: `node roleclass.mjs <line> <tip> forms.json`
   (forms.json = `holderTitleForms.js :: HOLDER_TITLE_FORMS` as JSON). Whole births: READER 127's `diffbirths2.mjs`.
2. The soak 1,000 (`soak33.jsx`, bundled per tree; `soak33.sh <name>`): every town's role leaves hashed, every woman holder whose
   office prints her form through the door listed and written for the harnesses (`soak33nodoor.jsx` for a tree with no door: the
   same with `const door = null`).
3. The reader's reroll case (`reroll33.jsx`, bundled per tree; `node reroll33.<name>.mjs plan-V.json out.json`): V dp-village-126,
   Eadgyth Klein edited (kept), five people rerolls; the holders of the office and the whole record's hash per seed.
4. The pages and surfaces of the 14 holder towns on the tip (harness127.jsx and surfaces.jsx, `boot127.mjs` with ABSOLUTE bundle
   paths) against 61c58ed56's own output on its births: `node cmp33.mjs <old harness> <old surfaces> <new harness> <new surfaces>`
   (exact, no folding; every line printing the man's office word counted).

## 127-34 to 127-36: the bars and the plants

- THE OFFICE BAR: `office35.jsx` (bundled per tree) over READER 127's 158 holders (`holders-158.json`, its C/V, soak and H corpus),
  each born on the tree, the holder edited, 100 rerolls `r4-edit-<s>`: holders of the office per reroll and whether she is one.
  Run on 61c58ed56 (red), on the tip, and on 1ef21e695 and the line for the seeds where two hold it (`twoSeeds`).
- THE TITLE-ROLE BAR: `titleroll35.jsx` = READER 127's `titleroll5.jsx` with ONE change, the selection (a woman of the dean, the
  bishop or the priest whose role is her title OR her face, as 127-35 births her), over its 60 towns, 20 seeds: against its line row.
- THE STORED ROLES: `roleleaves.mjs`, `roletowns.mjs` (the towns that differ, inside or outside the re-dealt ones), `soakroles.mjs`
  and `soakgov.jsx` (the soak's), against the line and against the tip with 127's forms switched off (`holderTitleForms.js` without
  its 127 rows, one line, never committed).
- THE OLDER FORMS: `oldforms.mjs` (every card of an older form, printed as stored).
- THE PLANTS (127-36 (2)): five copies of V dp-town-0 (born; free titles; another face's form; her own face's other form; emptied
  titles), each rendered by harness127.jsx and surfaces.jsx on the tip and on 1ef21e695 (no door): `plants36-cmp.mjs`.
- THE RENDER ARM: `cmp35.mjs` (the office's and the title-roles' forms WRITTEN IN IT) over the 14 office towns and the 60 title towns.
