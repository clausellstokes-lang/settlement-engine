# READER 124b, the second read: "TIP? 124b b0df67792" (lane/stack-124-rename-wip-2026-11-28)

The chair's message was read at 04:27 UTC on 2026-11-30. The TIP's record is
`docs/chair/2026-11-27/eleventh/rename/build/TIP-124b.md` at b0df67792, with `R2-SWEEP.md` and `results/` beside it.

- **CONFIRMED** means I executed it; **PLAUSIBLE** means I read it.
- Every hour comes from `date -u`.
- The trees are the tip b0df67792 (`/home/user/wt-tip`), the line 8b450f0a5 (`/home/user/wt-line2`) and 912d98302 (`/home/user/wt-plant`).
- Plants go in a scratch copy of the tip (`/home/user/wt-plant2`). Each plant is restored after its run.
- My harnesses are in `tools2/`. They bundle with the builder's `build-k3.mjs`, run under `rboot-plain.mjs` (jsdom), and use `rename-harness.jsx` as the page walker (`tools/README.md`).
- The renames go through the real zustand + immer slice (`store.getState().renameFaction(i, name)`). The names are my own digit-free word names, "The <Adj> [Second] Compact".
- The builder's R4 used a hand-rolled immer store over `renameFactionImpl`, with "The <Adj> <Noun>" names, at ec7609175.

## Ancestry (CONFIRMED, 04:30 UTC)
8b450f0a5 (the line), 912d98302, 12f70f4ca (the merge), 6d050bd79 and 252d2e985 are all ancestors of b0df67792. The chair's five
conditions are at 98816f59e, on the chair's branch.

## STOPPER sent at 04:47 UTC (two findings)

### (1) The guard's reach (my stands-if 4): CONFIRMED by plant at b0df67792
The writer writes kind keys at two sites:
- `facts/powerKind.js :: kindFromName`;
- `factionRename.js:982`, which sets `kind.dmGuild` and `kind.dmThievesGuild` after the leaf has run.

A search of `src` for writes into a kind finds no third site (PLAUSIBLE). The guard (i3) reads `kindFromName`'s source only.

| plant | where | what it adds | the guard: kind test + pglite test (40 tests) |
|---|---|---|---|
| P2 | kindFromName | `if (kind.occupier) kind.occupiedBy = 'occupier'` | **RED**: (i3) "each key kindFromName can write..." |
| P4 | factionRename.js:982 | `if (kind && kind.occupier) kind.occupiedBy = 'occupier'` | **GREEN, 40 of 40** |
| P5 | formVerdicts.js | `label: String(form)` (the born form inside kind.form) | RED: (a) "the old name nowhere in what travels", on 18 births |
| P6 | factionRename.js:982 | `kind.bornName = oldName` | RED: (j) "only travelling keys served", 4 tests |

Under P4, the key reaches every road (`results2/S3-P4-travels.jsonl`). On 4 of 4 occupier towns, the owner's record, the public road
(`toPublicSafe` default, then `projectShareVeil`) and the DM-full share all hold `occupiedBy`. The towns are C dp-thorp-1, -81, -87 and
dp-hamlet-12. The SQL twin keeps any key without the `dm` prefix: PLAUSIBLE today, CONFIRMED for P2 at 912d98302 in the first read.

The logs are in `results2/S3-plants.txt`; the plant scripts are `tools2/plant.py` and `tools2/restore.py`.

### (2) A governing verdict on a house that no longer governs: CONFIRMED
`rulingPower.js :: withoutGoverningVerdicts` strips `ruler`, `body` and `office`, but not `form`. The kind test's (m) checks those three only.

I took towns with every power renamed through the store and ran two transfers on each:
- an election under density law 2 (`config._densityLawVersion = 2`; `demotesIncumbent` demotes for the lawful passages under register VII);
- a coup with `demoteIncumbent: true`, (m)'s own road.

In both, the deposed house (modifier `fell_from_power`, not governing) keeps `kind.form`. It is served on the public road and the DM-full
share. This held on 10 of the 20 sampled births that have a rival (C every 30th; `results2/S4-deposed-sample30-C.jsonl`,
`results2/S5-keys-sample30-C.jsonl`).

The road is dormant under law 1: no caller passes `demoteIncumbent`, and no world is minted at law 2 today (PLAUSIBLE, by reading
`densityLaw.js` and the callers).

The same class was ruled for ruler, body and office (K3-2 (7), 06:28 UTC): "no governing verdict on a power that does not govern". The
20:14 ruling makes `kind.form` "on the governing power only".

## Holding so far (CONFIRMED on the 30-birth sample; the full 1,800 is running)
My key probe is `tools2/r124b-keys.jsx`. It found:
- **The stored keys** equal 912d98302's own name readers. The oracle is the patterns copied from 912's source, not from `formPatterns.js`:
  `form.row = formKindOf(old)`, `form.family = officeFamilyOfForm(old)`, `order`, `war`, `faith` from the label, the crown at all six
  sizes, `sovereign = SOVEREIGN_WORDS`, `claimant = /claimant/i`. There is no `form` on a non-governing power at rename time.
- **The routed readers** answer the same on the born and the renamed town, on the owner's and the served record. The readers are:
  - holderOf for the owner and the reader (rule, kind, holder, person rule, refused, person);
  - law_order (the score and its contributors);
  - war will (facets and contributors);
  - divineMandateStatus and applyDivineMandate;
  - governmentLawAffinity and governmentLawFit, through governmentFaithOf;
  - sovereignOf;
  - the claimants, also with the seat planted vacant;
  - keeperFormOf, and caretakerFormOf with governmentOf;
  - guildOf;
  - isCrownedForm at every size.
- **Partial renames** (the governing power alone; every power but the governing one) give 0 differences.
- **After the world pulse's coup** (born vs renamed): 0 reader differences.

## Running (04:34 UTC on)
- **R4 at the tip** on all 1,800 births. Owner and shared pages, born vs every power renamed. Three workers (`tools2/worker.sh`),
  `r124b-r4.jsx`.
- **The key probe** on all 1,800 (`tools2/keys-worker.sh`).

## Still to do
- **R7 and R8** where they hit at 912d98302.
- **The per-form probe** through the real store, on all 61 forms.
- **The coup arm with pages:** coup, rename, rename again; then a second coup.
- **The kind's reach:** the hidden card on a DM share; the SQL twin on every renamed record.
- **The merge 12f70f4ca:** the conflicts re-made; R4 on the 300 births 124c reaches; proseWiringCensus at 12f70f4ca and at 6d050bd79.
- **The vite row 252d2e985** against the chair's five conditions, from fresh dists.
- **The gates.**
- **The builder's citation re-point commit.**
