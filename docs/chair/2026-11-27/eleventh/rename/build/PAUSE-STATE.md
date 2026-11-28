# PAUSE-STATE: RENAME-BUILD, paused for the account move (the owner's word through the chair, 20:22 UTC, 2026-11-28)

The same file is on both branches. Paused at about 20:45 UTC (`date -u`). Every figure here is CONFIRMED by execution unless marked.

## The two branches

### `lane/stack-124-cure2-2026-11-28`: POINT 124's JOIN (cut from 91a2a825f; the line 14f4acfd7 merged in)
- **The last finished step:** the commit that holds this file (JOIN.md, the results and this file), on top of **edc9dae70**. The steps are in `JOIN.md`:
  - 9bccdbe4b, K2-4;
  - d15169715, K2-6 (with the vite.config.js pin, accepted);
  - 9e06e5832, the merge;
  - c540f4e62, K2-5;
  - a1e52d761, K2-7;
  - c5bf2d887, 06e333035 and 0b7ddf8c0, the three doors (accepted);
  - edc9dae70, K-REG-2 (1): the OC1-form re-record of the news-voice, news-headline and prose-family contracts and the OSR walker's producers arm.
- **Done and recorded in JOIN.md, not yet sent to the chair as a TIP:**
  - K-REG-2 (2), the title-fall trace: 77 titles, none a finding;
  - `tests/build` under VERIFY_DIST=1 on a FRESH dist of 0b7ddf8c0: exactly the base's 13 reds;
  - the sizes against the line 14f4acfd7 and against 5ad631588.
- **Half-done:** nothing in code. The last gate is the RE-RUN of `tests/lint` whole on edc9dae70, to show the line's four reds only. Its result is in the "What was running" section below.
- **Next, in order:**
  1. If `tests/lint` whole on the tip shows anything beyond the line's four (proseCorpusBytes ×2, proseComposed, siteCoherenceRatchet C1), attribute it by name.
  2. Send "TIP? 124 (join) <sha>" with JOIN.md: the sizes table, the title list, tests/build's 13.
  3. The chair shards the suite and READER 124 reads the join's delta.
  4. Then MERGE this branch into `lane/stack-124-rename-wip-2026-11-28` (a merge, never a rebase).

### `lane/stack-124-rename-wip-2026-11-28`: POINT 124b (K4 and K3), last finished at **43fb7823e**
- **Done:**
  - K4: red 439e9a91b, cure dd57dfc54, proven at scale (`K4-MEASURE.md` § K4 PROOF).
  - K3-2: red 96741a230, cure 952b66bd9 (the leaf `domain/facts/powerKind.js`, the readers, the coup drop, the walker `tests/architecture/powerKindNameReads.test.js`).
  - The K3 proof on 300 + 300 thorps, hamlets and villages (`K3-PROOF.md`, 05adfdae4).
  - The 124b registers named (`K-REGISTERS.md`, 43fb7823e).
- **Half-done:** nothing committed half-done. NOT YET STARTED: everything below.
- **Next, in order (the chair's rulings file on `lane/chair-2026-11-08`, `rename/RULINGS-RENAME-BUILD.md`):**
  1. Merge the join branch in (above), once its TIP is accepted.
  2. **K3-2's five build judgements (ruled 17:16 UTC):**
     - (1) `kind.body` is accepted. It needs its own red-first case: an Elder Council renamed The Ashen Compact.
     - (2) The face is stored as positions, accepted WITH A PIN. A test makes `data/stressPowerFaces.js` APPEND-ONLY: it pins each row's position and a digest of its names, so a removal or a re-order reds and an append passes. Name the hazard in the leaf's head too (the head already names it; the pin test is not built).
     - (3) A REAL BUILD before and after K3: first paint raw, gzip and Brotli; the generation worker; the leaf's chunk. Use `tools/sizes.mjs` on fresh dists of dd57dfc54 and of the K3 tip. PLAUSIBLE is not a size.
     - (4) The eight unrouted classifiers are measured, not exempted on "plausible": crimeSignal, allegiance, thievesGuild, seatTable, powerSupport, seatCircumstances, powerStrata, crisisCast.
       - Rename EVERY power of each town, not only the seat, and count each classifier's verdicts that differ from the never-renamed town.
       - Add towns and cities to the 300 + 300 until each classifier fires on at least 30 renamed powers.
       - One that moves on ANY renamed power is routed through the leaf in this point (category, then the stored kind, then the name). A new verdict goes in only where none answers; name it to the chair first.
       - One that moves on none is EXEMPT, with its measured count as the reason.
       - The generators' exemption takes the page proof as its measure: any line a renamed power moves, beyond its own name and the kind's verdicts, is a finding traced to its site.
     - (5) A5's named limit stands.
  3. **K3-3 (ruled 18:39):** BUILD `kind.office`.
     - (a) The office keys the old name held, under the other verdicts' rules.
     - (b) `officesOf` reads the governing row's `kind.office`, else the name. `seatTable.js :: formKindOf` is measured; route it if any holder-law line moves.
     - (c) The walker learns the whole-match-key form; a plant of `officesOf`'s read reds it, or the gap is named.
     - (d) Red first with the proof's seven thorps. The proof then attributes every moved line; expect 0 beyond the name.
  4. **K3-4 (ruled 19:29):** the seat table's FORM moves an NPC title on 5 V towns. K3-3's verdict also holds the form's KIND, which is `formKindOf`'s answer and NEVER the form's name. The title's reader reads it where it is stored. Red first with those five V towns.
     - NAMED, not built: A15 (2 V towns), and the rename-back article (33 | 27, pre-existing).
  5. The 124b registers, by K-REG; then "TIP? 124b".

## What was running at the pause

- `tests/lint` whole on the join tip edc9dae70. Command: `cd <join checkout> && sh scripts/gate-tail.sh npx vitest run tests/lint`. Expected: the line's four reds only. RESULT: see the last section.
- Nothing else. The K3 proof, K4's proof, the bytes proof, the builds and the dumps are all finished and recorded.

## Scratch that is lost with this container (the tools that matter are copied under `tools/`)

- `/home/user/scratch/work/`: every raw jsonl (K3P-*, K3B-*, K4P-*, K4C-*, K24-*, K3R-*), the logs, the bundles (`*.mjs`) and the plans (`/home/user/scratch/tools/plan-{C,V}*.json`).
  - The plans come from the record: `rmeasure/tools/plan-C.json` and `plan-V.json` on the chair's branch.
  - `plan-*-small.json` = rows 0-99, 150-249 and 300-399 of each plan; `plan-*-stride3.json` = every third row.
- The worktrees, each with a `node_modules` symlink to the main checkout's: `/home/user/wtJoin` (the join), `/home/user/wtLine` (14f4acfd7), `/home/user/wt91` (91a2a825f), `/home/user/wtK26` (d15169715), `/home/user/wtK3base` (dd57dfc54), `/home/user/basewt` (5ad631588), `/home/user/wtK1`, `/home/user/wtK2`.
- The harness runner: `rboot-plain.mjs <tree> <bundle> <plan> <out> [from to]`, with ABSOLUTE paths. The bundler: `build-rename.mjs <tree> <out> <harness>`. The chunked, resumable driver: `run-e2.sh`. All three are in `/home/user/scratch/tools/` and also in the record's `rename/tools/` (RENAME-MEASURE's).

## What a new seat must NOT repeat (and the traps already hit)

- Do not re-run K4's proof, the K3 proof, the bytes proof, the title trace, the fresh-dist builds or the editCorpusRatchet bisect. Their results are recorded:
  - `editCorpusRatchet` A3, A4 and A7 are red identically on 5ad631588, dd57dfc54 and the K3 cure: pre-existing, on the line's list.
- A worktree with a `node_modules` SYMLINK reads as DIRTY. `.gitignore`'s `node_modules/` does not match a symlink, and the lighting census's refreeze REFUSES a dirty tree. Add `node_modules` to `$(git rev-parse --git-common-dir)/info/exclude` (local only).
- The OC1 re-record: the voice library throws on drift at its first call. Disable the throw only in an untracked scratch copy (`tools/oc1-measure.mjs` does this and deletes the copy).
- `check-observed-shape-readers.mjs --scan-only --json` ran out of memory here. To see which reads it counts, wrap `run()`'s `scanLegacyReaders` override; the default mode is the legacy scanner.
- Rollup folds an unassigned import INTO a manual chunk. A leaf meant to stay eager needs its own `manualChunks` pin.
- `applyUserEdit` stamps `editedAt` from the clock: hold it out of any byte comparison.
- End the turn at least hourly so the chair's messages arrive. Nine chair notes once waited behind long turns.

## The result of the run in progress (finished 20:46 UTC, inside the pause's window)

`tests/lint` whole on edc9dae70: **3 files red, 4 tests: exactly the line's four** (proseCorpusBytes ×2, proseComposed, siteCoherenceRatchet C1); 228 files passed. Every point-124 register is re-taken. The join is ready for "TIP? 124 (join)": the next seat sends it, with JOIN.md, at this branch's tip.
