# IDS-DESIGN: STATE (for a fresh seat resuming from this branch alone)

Branch `lane/ids-design-2026-11-29`. The design: `IDS-DESIGN.md` beside this file (sections 0 to 8 (i)). Probes:
`probes/` (each `.txt` is a runnable file renamed; the `zz_*.test.js.txt` ones go into `tests/domain/` of a SCRATCH
worktree, run with `PLAN=<plan-C.json|plan-V.json> OUT=<file.jsonl> npx vitest run tests/domain/<file>`). Results:
`results/` (summaries) and `results/raw/` (per-town rows: picks, people, voices, config, view seeds, the births' hashes,
the ids and the two shares). The corpora `plan-C.json`, `plan-V.json`: `git show origin/lane/chair-2026-11-08:docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-C.json`.
The page harness: `probes/cfg-harness.jsx.txt` with the record's `rename/tools/rename-harness.jsx` and `rboot-plain.mjs`
(chair branch) and `rename/build/tools/build-k3.mjs` (this branch). Nothing under `src` or `tests` was ever changed.
THE RULING READER's VERDICT: "THE DESIGN STANDS IF AMENDED" (`lane/reader-ids-design-2026-11-29` 8da4d46c6); the chair's
rulings R1 to R6 on it are met in the design's section 9 (the build order there is FINAL).

## SETTLED (by execution; the design says where)
- THE KEY is `eid` (not `id`: 51 dormant `id` reads in 28 files, and an existing name-derived `id` writer).
- THE VALUE: `h_`/`p_` + 16 hex of `sha256(K|eid|kind|n)`, `n` the row's roster index at the birth's close, written last
  in `generateSettlementPipeline`, no draw, no name. Opaque without K: 74,184 ids, 0 collisions, order concordance
  0.506 | 0.505, 0 hits in 1,248,534 tries. With K known: exactly what a plain counter leaks.
- NOTHING ELSE MOVES: 1,800 of 1,800 births equal with `eid` stripped DEEP (the Defense copies hold it by reference).
- `eid` passes all four roads out unchanged (SQL public, SQL DM-full, client default, client full).
- FIRST USES re-deal once: honorific 11,538 / 10,670 cards; conflict hook 5 / 5 towns; voices' power card 723 of 900 C.
  After the switch a rename re-deals no pick.
- INSTRUMENTS: the observed-shape gate needs no step (reader alone red, writer + reader exit 0); writer-reach needs eight
  DARK rows by its door; the fork census, the espionage fence and the COMMITTED engine bundle move (rebuild: the owner's).
- THE CHAIR's RULINGS of 04:51 UTC: (1) entropy raise `SEED_ENTROPY_LEN` 6 -> 13 NOW (red-first case written and run;
  1,800 of 1,800 fixed-seed births unchanged; three edge bundles go stale); (2) a new town's id from WebCrypto, stored;
  served seed-made values from a stretched key; (3) a typed seed cannot be made secret: two sentences drafted for the
  owner; (4) towns already public: no cure short of telling the owner (a shape-only count query drafted).
- FOUND ON THE LINE (not on master): served veiled faces count hidden houses (1,556 of 1,558 C, 1,361 of 1,361 V);
  six view seeders read `_seed ?? id` raw, so a reader's town map v1 equals the owner's on 0 of 360 towns (IDS-8).

## K: RULED (R1): THE STRETCHED KEY OF THE SEED (about 160 rounds suffice: the content floor is ~10 µs a guess, R2)
## MY ANSWER ON K, AS GIVEN (section 8 (i))
BUILD THE STRETCHED K (`sha256` iterated about 2,560 times over `"<seed>|ids"`; paid once per birth and once per old
town's first owner load; no page pays it). A seed-knowing reader regenerates every born row, so no K hides a born row; a
minted K only removes the `eid` as a cheap check of a TYPED seed, which the content check already loses in minutes to
hours. A minted per-town K costs a stored secret the DM-full roads serve (a migration); the better form of that idea is a
per-ROW random id minted beside the random town id in `kernel/prng.js`, at the cost of a door on every birth road (the
edge bundle), LL-5's free match on the JSON road, a governed step at two instruments, and old towns re-dealt per reload
until saved. Build it only if the owner rules that a typed seed must be no easier to guess through an id on any hardware.

## OPEN (section 7 of the design, each with its measure)
1 the window between the owner's load of an old town and his next save; 2 is the mint time readable by a reader;
3 lineage seeds; 4 a coup keeps the row's `eid`; 5 `mintClaimedId` can re-deal a removed newcomer's id; 6 a
re-derivation with a changed roster; 7 the stored veil deltas (the owner's database); 8 people's ids; 9 the residuals
under the id key (spellings; the voices' kind-from-name); 10 the committed engine bundle.

## SETTLED SINCE (section 9)
- R4: THE CARRY IN THIS RELEASE (IDS-2b): by index the honorific re-deals 2,265 | 2,995 cards across roster-changing
  re-derivations against 40 | 252 by name; carried by (kind, name, occurrence): 40 | 252, and 0 ids on another entity,
  0 duplicates, 0 removed ids reused in 540 + 540 runs. Q7: the veil's addresses and the door id stay on names.
- R5: IDS-8 for NEW towns only (`t_` random id): old towns' owner pages 0 of 1,260 views moved; the old-town mismatch is
  a named limit; an opt-in "match my players' map" after the release.
- R3: a coup keeps the seat row's `eid` (stated; goldens' signing the owner's).

## NEXT (if the seat resumes)
- Answer the ruling reader's findings as they come (the chair relays them).
- Measure Q4 (K3's 40 coups) and Q6 (`rederive` with each world-fact pin) by the probes' pattern: both are births-only.
- Re-run the voices and the hooks with the page's own spelling functions mapped (Q9).
- Size the writer and the stretch: `tools/sizes.mjs` on a fresh build of a scratch tree carrying them (for 5.3).
