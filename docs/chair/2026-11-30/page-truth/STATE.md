# PAGE-TRUTH 128: STATE (PAGE-TRUTH 2, seated 07:56 UTC on 2026-11-30; this file updated 08:20 UTC, `date -u`)

The predecessor's STATE at the stop is at 82e20ba4e (`git show 82e20ba4e:docs/chair/2026-11-30/page-truth/STATE.md`): the
rulings it built under, the units' design, and the measure-first finding for U4. This file carries the seat's state now.

## Rulings since the takeover (the thirteenth chair)
- **128-S1 (07:59 UTC): option (a).** The WIP 82e20ba4e STAYS the code commit of U1, U2 and U4. The seat's permission check
  refused the revert in the tree; the refusal stands, and nothing is tried in its place. Each unit is proven alone on scratch
  archives into `UNIT-PROOFS.md`. Goldens are attributed per cause (U1 alone, U4 alone), and a file moved by both causes gets
  ONE commit carrying the two-cause table. Registers still go one door a commit.
- **128b-1 (08:10 UTC): the wording, ACCEPTED,** with F3 and F13 amended (see `INBOX-128b-WORDING.md` and the chair's text):
  - F3 → "A cleric is quietly offering evidence of similar corruption inside the temple itself.";
  - F13 → "A guild contact is looking for someone to make sure a specific candidate becomes the next watch captain.".
  128b is built AFTER `128 U1 U2 U4 BUILT`, as its own commit:
  - measure first that no birth moves (900 + 900), and STOP if one does;
  - the OWED list shrinks 28 → 2 by its own door, and a mutant reds it;
  - `OWNER-VETO-128b.md` holds the 26 wordings as they print.
- From the start message: the OWED list is 28 (the arrival scene stays in it). Sizes: +300 B raw at first paint is signed;
  report past it.

## Commits on the branch since 82e20ba4e
- cdcff24f3 `INBOX-128b-WORDING.md` (docs).
- a85fd9412 the mutation-coverage manifest's two rationale rows (register, its door; 10 of 10).

## Proven (CONFIRMED, executed): see UNIT-PROOFS.md
- Each unit: red first, green, mutant red, U4's mutant included.
- eslint clean on the 14 files.
- The manifest at 10/10.
- proseCorpusBytes is already red on the base (the line's); no row of mine to lower.
- The measure is deterministic against the predecessor's partial run (679 of 679 equal).

## Running / next (UNVERIFIED until done)
1. The base measure, whole (1,800; started 07:58 UTC, `$SCRATCH/m-base`). Cities take ~13 s each, so it runs to ~09:30 UTC.
   Then one run per unit archive (u2, u1, u4), one at a time.
2. Then the governing suites. The set is every test naming a changed module, plus the golden / byte-identity readers: 833
   files. Run on base and on the tip, then the tip's new reds on each unit archive, to attribute them.
3. Both typechecks; the sizes (build + `tests/build` under VERIFY_DIST=1, base and tip).
4. The goldens table per cause to the chair. Re-record on the chair's signature only.
5. The registers by their doors, the lighting census last; `tests/lint` whole once; `128 U1 U2 U4 BUILT <sha>`.
6. Then 128b, per 128b-1.

The scratch trees are rebuilt by `mktree.sh` (b340f50a0 archive + named files from 82e20ba4e); the lists are in
UNIT-PROOFS.md.
