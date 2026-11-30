# READER VOICES 3: scratch tools (each a `.txt` copy, so no gate reads them; drop the suffix to run)

They sit beside READER VOICES 2's tools (`lane/reader-voices-2-2026-11-29`, `docs/chair/2026-11-29/reader-voices-2/tools/`), in
the same layout (`/home/user/rv2/tools` theirs, `/home/user/rv2/tools3` mine; trees under `/home/user/rv2/trees/<sha>`; bundled
by their `build.mjs`). Nothing here builds in `src` or `tests`.

- `band.tpl.jsx` + `run-band.mjs` + `an-band.mjs`: the band on six views of every saved record (chip, succession sentence, seat cards).
- `attr.mjs`: every card each src commit of 3fad8a1c6..528efe8cd moves, with its state before and after and the split-seat mark.
- `birthhash.tpl.jsx` + `run-birthhash.mjs`: the born and stamped record's sha256 by one tree's pipeline.
- `stampdiff.entry.jsx`: what the line's stamp changes against the base's, by path.
- `linestamp.tpl.jsx`: born and stamped by the line, saved, for a re-plan by the tip's voices.
- `mutants3.py`: READER VOICES 2's 54 mutants plus mine for the tip's rulings, each alone in `/home/user/wt/mut`.
- `printpool.mjs`: a pool's lines, speakers and versions with their declarations.
- `pages3.tpl.jsx`: READER VOICES 2's page harness, also recording each panel's coup chips.
- `judge-next.sh`: the lint-cure tip against d9a411639: the diff, the plan on all 1,800, the voices files alone, `tests/lint` whole.
- `mutants3d.py`: R3-4's six survivors and the lint cure's own mutants (the Holding seat card's pool emptied; the Holding chip's
  colour moved) at 7b4c92f1e in `/home/user/wt/mut3`, the two new ones also at d9a411639 in `/home/user/wt/mut2`.
- `bandcmp.mjs`: the band probe's rows with the chip's colour (`band.tpl.jsx` plus `chipColor`), d9a411639 against 7b4c92f1e.
- `joinplan6.mjs`, `joinmeasure6.mjs`: `joinplan2.mjs` and `joinmeasure.mjs` on the trial join tree at the final tip
  (`trees/join6`: 45e4e1f93's `src` with 6d8ce6472's 28 voices files laid over it).
- THE JOIN (9acd8ae1f): `joinplanJ.mjs` (its plans against `trees/join6`), `movedtj.mjs` and `samejoin.mjs` (MEASURE-JOIN.md's rows
  by my own run), `sample60.mjs` (the owner's sample re-drawn by its rule), `customcensus.mjs` and `v4fprobe.mjs` (V-4 (F)'s rite,
  on the corpus and on the test's own births), `mutants3e.py` and `mutants3f.py` (R3-4, its precondition, V-4 (F)'s plumbing).
- `classifywatch.sh`: every file a live run reports red, run ALONE on the line as it appears (the sweep, section 19).
- THE JOIN ae67d51a5: `mutants3g.py` (the cures, the PDF record, R3-5), `planjt2.mjs` (no voice moves, three ways), `pdfrec.entry.jsx`
  (the PDF record on 1,800), `run-linestamp.mjs` (records born and stamped by one tree), `run-consumers2.txt` (the wide group's 182).
