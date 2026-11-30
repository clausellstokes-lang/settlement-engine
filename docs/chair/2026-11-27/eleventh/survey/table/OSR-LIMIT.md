# THE OBSERVED-SHAPE REGISTER AT THE SURVEY'S JOIN: A DARKER REACH, NAMED (filed 22:27 UTC, 2026-11-29)

**The twelfth chair's ruling of 22:23 UTC on READER SURVEY JOIN's attack 4.**
- Accept the darker reach and name it. No resolver rung in this join.
- 8050d76d6 STANDS, with its record corrected here. Nothing already pushed is amended.

**WHY THE REGISTER ITSELF CANNOT CARRY THIS.** The register's own history is its `_doc`. That array is written by the detector
from a constant (`scripts/check-observed-shape-readers.mjs:3099`), and the detector is byte-frozen. The baseline is never
hand-edited ("never hand-edit this baseline"). So this note sits beside the survey's records, and JOIN-PROOF.md points to it.

## THE NINE READS (8 identities), all in `src/pdf/lib/viewModel.js`, folded by 8050d76d6

| identity | line | join |
|---|---|---|
| blurb on npcs | 2 | 1 |
| description on conflicts | 2 | 1 |
| dominantRace on settlement | 2 | 1 |
| governmentType on settlement | 3 | 2 |
| race on npcs | 2 | 1 |
| race on settlement | 2 | 1 |
| terrain on settlement | 3 | 1 |
| warnings on settlement | 2 | 1 |

**Not stale: unresolved since S-E-3-a; the reads stand byte-identical to the line.** The mechanism, AS OBSERVED HERE (not a
general law): S-E-3-a's `factsOf` call in `crisisHookFor`, met through two of its callers (below, THE LIMIT). `viewModel.js` is byte-identical on the line 45e4e1f93 and the join.

Commit 8050d76d6 called this "a SHRINK". It was not: the reads still stand, and the scanner stopped resolving them.

## THE PROBES (CONFIRMED: `--scan-only --scan-mode=legacy-leaf`)

Each probe was a local scratch commit in a git worktree, with the hooks run, never pushed. Each changes only S-E-3-a's call in
`src/domain/crisis/crisisHooks.js :: crisisHookFor`.

| probe | findings | resolved | viewModel.js |
|---|---|---|---|
| the join as it is (`facts: () => factsOf(s)`) | 2197 | 13354 | 97 |
| e1 facts through a module-level thunk `finalFactsThunk(s)` | 2197 | 13354 | 97 |
| e3 `factsOf(settlement)` (the raw parameter) | 2197 | 13354 | 97 |
| e6 the re-answer moved to its own module, `crisisHookOnFinal(s, text)`, one import hop away | 2197 | 13354 | 97 |
| e2 DIAGNOSTIC ONLY, behaviour changed: `facts: () => ({})`, no `factsOf` call | 2206 | 13426 | 106 |

The reader's bisect agrees: FINAL's 6c277c089 lost the nine, and its own probe (the line's `crisisHookFor` body) restores the
line's inventory identity for identity.

## THE LIMIT, STATED FOR THE INSTRUMENT

THE MEASUREMENT, not a wider rule (the twelfth chair's ruling of 22:52 UTC on READER SURVEY JOIN's notes at 650724b0e; the
read counts are the reader's, PLAUSIBLE here; the call sites CONFIRMED by grep on the join):
- `crisisHookFor` has three callers in `src/pdf/lib/viewModel.js`. **`summarySlice` (its call at 242) and `overviewSlice` (346)
  go dark. `viabilitySlice` (663) keeps all 32 of its reads.**
- **`OverviewTab.jsx`'s caller (378) loses nothing.**
- **`characterSentence` (944-948) is not a caller. It goes dark through `summarySlice`, which calls it at 273.**
- So the darkness OBSERVED is three scopes (222-275, 345-451, 944-948) and 60 reads, 9 of them findings (the section below).
  Whether another caller of `factsOf` would blind its function is not measured, and this note does not claim it.
- A later change that restores the resolution reds these nine as "growth" on a file it never touched. Read that red as the
  reach coming back, not as new debt.
- The cure is the instrument's own governed rung (a resolver that follows `factsOf`), not a join step. The chair adds a
  prerelease row for the instrument's seat.

## THE REACH LOST: 60 READS IN THREE SCOPES (READER SURVEY JOIN, 782f81ec1)

The reader replayed the byte-frozen scan with each tree's own resolver, and the chair ruled at 22:31 UTC. This is the reader's
count (PLAUSIBLE here: not re-executed by this seat).
- The REGISTER differs by exactly the nine identities above. The REACH lost is **60 reads, all in `src/pdf/lib/viewModel.js`,
  in three scopes:**
  - **`summarySlice`** (lines 222-275): its `s`, the sort comparator's `a`, and the top-4 map's `npc`;
  - **`overviewSlice`** (lines 345-451): its `s`, and the conflicts' `c` and institutions' `inst` callbacks;
  - **`characterSentence`** (lines 944-948): its `npc`.
- Nine of the 60 are findings. The other 51 read keys the corpus does write, so they are not findings today. But no future
  reader with no writer in those three scopes can be seen.
- **Nothing outside `viewModel.js` went dark, and no read changed shape.**
- The prerelease row for the instrument's seat names the three scopes.
