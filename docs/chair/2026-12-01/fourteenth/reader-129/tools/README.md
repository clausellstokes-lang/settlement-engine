# READER 129's tools (the shareable ones)

Run against the e2e dev servers (`npx vite --mode e2e --port 5173` in a tip worktree, `--port 5174` in a line worktree).
- `town_census.cjs OUT BASE N DEEP TAG`: N towns through the hero, saved; every tab, the edit mode, Session Mode, Tonight, the export
  dialog's three files (PDFs through `pdftotext`, the Foundry zip unpacked), the Library, /screen, /create, /account, /realm, /,
  each scanned (`scanlib.cjs`) for every town's seed so far: full, its 6-character tail and its 12-character prefix, in text nodes,
  attribute values, input values, the title and the URL. `summarize.cjs` reads the result.
- `roads.cjs`: a seed in the query, the hash, a legacy view link or a config parameter; the Advanced panel's inputs.
- `oldlink.cjs`, `oldlink2.cjs`: an old `/world/` address and unknown addresses on both trees.
- `legit.cjs`: generate, regenerate, save, reload, a section reroll, Surprise me with a pinned knob, the showcase town on both trees.
- `r129births.probe.js` (copy it into a tree as `zz-reader129/r129births.test.js`): births on C and V (1,800) and 100 saved towns rerolled with fixed reroll seeds, hashed per town;
  and run it with `R129_BIRTHS_OUT=<file> npx vitest run zz-reader129/r129births.test.js` on each tree.
- `cp_stack.sh`: master + the cut's cherry-pickable units with `-n` picks (no commits), U3 resolved for master.
Probes that carry a finding sent by message (rule 13) are not here.
